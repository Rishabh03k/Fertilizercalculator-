import type { Fertilizer, PlanResult, FertilizerLine, CalculationResult } from './supabase';

// 1 hectare = 2.471 acres
export const HECTARE_TO_ACRE = 2.47105;

export function toAcres(value: number, unit: 'acre' | 'hectare'): number {
  return unit === 'hectare' ? value * HECTARE_TO_ACRE : value;
}

/**
 * Required Fertilizer (kg) = Required Nutrient (kg) ÷ Nutrient Percentage (as fraction)
 * Bags = quantityKg ÷ bagWeightKg (rounded up)
 * Cost = bags × pricePerBag
 * Supplied nutrient = quantityKg × nutrientPercent
 */
function fertilizerQuantity(requiredNutrientKg: number, nutrientPercent: number): number {
  if (nutrientPercent <= 0 || requiredNutrientKg <= 0) return 0;
  return requiredNutrientKg / (nutrientPercent / 100);
}

function bagsFor(kg: number, bagWeightKg: number): number {
  if (kg <= 0 || bagWeightKg <= 0) return 0;
  return Math.ceil(kg / bagWeightKg);
}

function round(n: number, dp = 2): number {
  const f = Math.pow(10, dp);
  return Math.round((n + Number.EPSILON) * f) / f;
}

/**
 * Build a single plan from a base complex fertilizer (supplies N+P, sometimes K)
 * plus Urea (top-up N) and MOP (top-up K).
 *
 * Strategy: apply the base fertilizer to meet the P requirement first (P is the
 * least flexible since Urea/MOP carry no P), then top up N with Urea and K with MOP.
 * If the base also carries K, account for it.
 */
function buildPlan(
  planName: string,
  base: Fertilizer,
  urea: Fertilizer,
  mop: Fertilizer,
  reqN: number,
  reqP: number,
  reqK: number,
): PlanResult {
  // Step 1: base fertilizer quantity driven by P requirement.
  let baseKg = 0;
  if (reqP > 0 && base.p_percent > 0) {
    baseKg = fertilizerQuantity(reqP, base.p_percent);
  } else if (reqP <= 0 && reqN > 0 && base.n_percent > 0) {
    // No P needed — use base to supply part of N.
    baseKg = Math.min(fertilizerQuantity(reqN, base.n_percent), 0);
  }

  // Nutrients supplied by base
  const baseN = (baseKg * base.n_percent) / 100;
  const baseP = (baseKg * base.p_percent) / 100;
  const baseK = (baseKg * base.k_percent) / 100;

  // Step 2: top up N with Urea
  const remN = Math.max(0, reqN - baseN);
  const ureaKg = fertilizerQuantity(remN, urea.n_percent);
  const ureaN = (ureaKg * urea.n_percent) / 100;

  // Step 3: top up K with MOP
  const remK = Math.max(0, reqK - baseK);
  const mopKg = fertilizerQuantity(remK, mop.k_percent);
  const mopK = (mopKg * mop.k_percent) / 100;

  const lines: FertilizerLine[] = [];
  if (baseKg > 0) {
    lines.push({
      fertilizerName: base.name,
      nutrientPercents: { n: base.n_percent, p: base.p_percent, k: base.k_percent },
      quantityKg: round(baseKg),
      bags: bagsFor(baseKg, base.bag_weight_kg),
      cost: round(bagsFor(baseKg, base.bag_weight_kg) * base.price_per_bag),
      suppliedN: round(baseN),
      suppliedP: round(baseP),
      suppliedK: round(baseK),
    });
  }
  if (ureaKg > 0) {
    lines.push({
      fertilizerName: urea.name,
      nutrientPercents: { n: urea.n_percent, p: urea.p_percent, k: urea.k_percent },
      quantityKg: round(ureaKg),
      bags: bagsFor(ureaKg, urea.bag_weight_kg),
      cost: round(bagsFor(ureaKg, urea.bag_weight_kg) * urea.price_per_bag),
      suppliedN: round(ureaN),
      suppliedP: 0,
      suppliedK: 0,
    });
  }
  if (mopKg > 0) {
    lines.push({
      fertilizerName: mop.name,
      nutrientPercents: { n: mop.n_percent, p: mop.p_percent, k: mop.k_percent },
      quantityKg: round(mopKg),
      bags: bagsFor(mopKg, mop.bag_weight_kg),
      cost: round(bagsFor(mopKg, mop.bag_weight_kg) * mop.price_per_bag),
      suppliedN: 0,
      suppliedP: 0,
      suppliedK: round(mopK),
    });
  }

  const totalKg = round(lines.reduce((s, l) => s + l.quantityKg, 0));
  const totalBags = lines.reduce((s, l) => s + l.bags, 0);
  const totalCost = round(lines.reduce((s, l) => s + l.cost, 0));
  const suppliedN = round(lines.reduce((s, l) => s + l.suppliedN, 0));
  const suppliedP = round(lines.reduce((s, l) => s + l.suppliedP, 0));
  const suppliedK = round(lines.reduce((s, l) => s + l.suppliedK, 0));

  const remainingN = round(Math.max(0, reqN - suppliedN));
  const remainingP = round(Math.max(0, reqP - suppliedP));
  const remainingK = round(Math.max(0, reqK - suppliedK));

  // Balanced score: how close supplied nutrients are to required (100 = perfect).
  const nRatio = reqN > 0 ? Math.min(suppliedN, reqN) / reqN : 1;
  const pRatio = reqP > 0 ? Math.min(suppliedP, reqP) / reqP : 1;
  const kRatio = reqK > 0 ? Math.min(suppliedK, reqK) / reqK : 1;
  const balancedScore = round(((nRatio + pRatio + kRatio) / 3) * 100, 0);

  return {
    planName,
    baseFertilizer: base.name,
    lines,
    totalKg,
    totalBags,
    totalCost,
    remainingN,
    remainingP,
    remainingK,
    balancedScore,
  };
}

export interface CalcInput {
  cropName: string;
  areaValue: number;
  areaUnit: 'acre' | 'hectare';
  mode: 'manual' | 'automatic';
  nPerAcre: number;
  pPerAcre: number;
  kPerAcre: number;
  fertilizers: Fertilizer[];
  // For manual mode: the specific base fertilizer the user picked.
  manualBaseName?: string;
}

export function runCalculation(input: CalcInput): CalculationResult {
  const acres = toAcres(input.areaValue, input.areaUnit);
  const reqN = round(input.nPerAcre * acres);
  const reqP = round(input.pPerAcre * acres);
  const reqK = round(input.kPerAcre * acres);

  const byName = (n: string) => input.fertilizers.find((f) => f.name === n);
  const urea = byName('Urea');
  const mop = byName('MOP');
  if (!urea || !mop) {
    throw new Error('Urea and MOP fertilizers are required in the catalog.');
  }

  const baseNames =
    input.mode === 'manual' && input.manualBaseName
      ? [input.manualBaseName]
      : ['DAP', '28-28-0', '20-20-0', '14-35-14'];

  const plans: PlanResult[] = [];
  for (const baseName of baseNames) {
    const base = byName(baseName);
    if (!base) continue;
    const plan = buildPlan(`${baseName} + Urea + MOP`, base, urea, mop, reqN, reqP, reqK);
    if (plan.lines.length > 0) plans.push(plan);
  }

  if (plans.length === 0) {
    throw new Error('No valid fertilizer plans could be generated.');
  }

  const cheapest = [...plans].sort((a, b) => a.totalCost - b.totalCost)[0];
  const leastBags = [...plans].sort((a, b) => a.totalBags - b.totalBags)[0];
  const balanced = [...plans].sort((a, b) => b.balancedScore - a.balancedScore)[0];

  return {
    cropName: input.cropName,
    areaValue: input.areaValue,
    areaUnit: input.areaUnit,
    mode: input.mode,
    requiredN: reqN,
    requiredP: reqP,
    requiredK: reqK,
    plans,
    cheapestPlanName: cheapest.planName,
    leastBagsPlanName: leastBags.planName,
    balancedPlanName: balanced.planName,
  };
}
