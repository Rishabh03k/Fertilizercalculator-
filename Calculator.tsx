import { useEffect, useMemo, useState } from 'react';
import { Calculator as CalcIcon, Sprout, Ruler, Settings2, Play, Save, Printer, Share2, IndianRupee, Package, Scale, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase, type Crop, type Fertilizer, type CalculationResult, type PlanResult } from '../lib/supabase';
import { runCalculation } from '../lib/calc';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/Toast';
import { AppLayout, PageHeader } from '../components/Layout';
import { Card, Skeleton, Badge } from '../components/ui';
import { BarChart, NPKDonut } from '../components/Charts';

type Mode = 'manual' | 'automatic';
type Unit = 'acre' | 'hectare';

export function CalculatorPage() {
  const { session } = useAuth();
  const { toast } = useToast();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [fertilizers, setFertilizers] = useState<Fertilizer[]>([]);
  const [loading, setLoading] = useState(true);

  const [cropName, setCropName] = useState('');
  const [areaValue, setAreaValue] = useState('1');
  const [areaUnit, setAreaUnit] = useState<Unit>('acre');
  const [mode, setMode] = useState<Mode>('automatic');
  const [manualBase, setManualBase] = useState('DAP');
  const [nPerAcre, setNPerAcre] = useState('0');
  const [pPerAcre, setPPerAcre] = useState('0');
  const [kPerAcre, setKPerAcre] = useState('0');
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [calcError, setCalcError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const [{ data: c }, { data: f }] = await Promise.all([
        supabase.from('crops').select('*').eq('is_active', true).order('name'),
        supabase.from('fertilizers').select('*').eq('is_active', true).order('name'),
      ]);
      if (c) setCrops(c as Crop[]);
      if (f) setFertilizers(f as Fertilizer[]);
      if (c && c.length > 0) {
        setCropName(c[0].name);
        setNPerAcre(String(c[0].n_per_acre));
        setPPerAcre(String(c[0].p_per_acre));
        setKPerAcre(String(c[0].k_per_acre));
      }
      setLoading(false);
    })();
  }, []);

  const onCropChange = (name: string) => {
    setCropName(name);
    const crop = crops.find((c) => c.name === name);
    if (crop) {
      setNPerAcre(String(crop.n_per_acre));
      setPPerAcre(String(crop.p_per_acre));
      setKPerAcre(String(crop.k_per_acre));
    }
  };

  const baseOptions = useMemo(() => fertilizers.filter((f) => f.p_percent > 0), [fertilizers]);

  const calculate = () => {
    setCalcError('');
    const area = parseFloat(areaValue);
    if (!area || area <= 0) {
      setCalcError('Please enter a valid area greater than 0.');
      return;
    }
    try {
      const res = runCalculation({
        cropName,
        areaValue: area,
        areaUnit,
        mode,
        nPerAcre: parseFloat(nPerAcre) || 0,
        pPerAcre: parseFloat(pPerAcre) || 0,
        kPerAcre: parseFloat(kPerAcre) || 0,
        fertilizers,
        manualBaseName: mode === 'manual' ? manualBase : undefined,
      });
      setResult(res);
      toast('Recommendation generated!', 'success');
    } catch (e) {
      setCalcError((e as Error).message);
    }
  };

  const save = async () => {
    if (!result || !session) return;
    setSaving(true);
    const { error } = await supabase.from('calculations').insert({
      crop_name: result.cropName,
      area_value: result.areaValue,
      area_unit: result.areaUnit,
      mode: result.mode,
      input_n: result.requiredN,
      input_p: result.requiredP,
      input_k: result.requiredK,
      result: result,
      label: `${result.cropName} · ${result.areaValue} ${result.areaUnit}`,
    });
    setSaving(false);
    if (error) toast(error.message, 'error');
    else toast('Calculation saved to reports.', 'success');
  };

  const share = async () => {
    if (!result) return;
    const text = `Fertilizer recommendation for ${result.cropName} (${result.areaValue} ${result.areaUnit}):\nCheapest plan: ${result.cheapestPlanName}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'SmartFert Recommendation', text });
      } else {
        await navigator.clipboard.writeText(text);
        toast('Copied to clipboard!', 'success');
      }
    } catch {
      // user cancelled share
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Fertilizer Calculator" subtitle="Select your crop, area, and recommendation mode to generate optimized NPK plans." />

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Input form */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Sprout className="w-5 h-5 text-brand-600" />
              <h2 className="font-bold text-brand-900">Crop & Area</h2>
            </div>
            {loading ? <Skeleton className="h-10" /> : (
              <div className="space-y-4">
                <div>
                  <label className="label">Crop</label>
                  <select value={cropName} onChange={(e) => onCropChange(e.target.value)} className="input">
                    {crops.map((c) => <option key={c.id} value={c.name}>{c.icon} {c.name} ({c.category})</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Area</label>
                    <div className="relative">
                      <Ruler className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input type="number" min="0" step="0.1" value={areaValue} onChange={(e) => setAreaValue(e.target.value)} className="input pl-10" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Unit</label>
                    <div className="flex rounded-xl border border-brand-200 overflow-hidden">
                      {(['acre', 'hectare'] as Unit[]).map((u) => (
                        <button key={u} type="button" onClick={() => setAreaUnit(u)} className={`flex-1 py-2.5 text-sm font-medium capitalize transition-colors ${areaUnit === u ? 'bg-brand-600 text-white' : 'bg-white text-brand-700 hover:bg-brand-50'}`}>{u}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Settings2 className="w-5 h-5 text-brand-600" />
              <h2 className="font-bold text-brand-900">Recommendation Mode</h2>
            </div>
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {([['automatic', 'Automatic', 'Generate all 4 plans'], ['manual', 'Manual', 'Pick base fertilizer']] as const).map(([val, label, desc]) => (
                <button key={val} type="button" onClick={() => setMode(val)} className={`rounded-xl border p-3 text-left transition-all ${mode === val ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200' : 'border-brand-200 hover:border-brand-300'}`}>
                  <p className="text-sm font-semibold text-brand-900">{label}</p>
                  <p className="text-[11px] text-brand-500">{desc}</p>
                </button>
              ))}
            </div>
            {mode === 'manual' && (
              <div className="mb-4">
                <label className="label">Base Fertilizer</label>
                <select value={manualBase} onChange={(e) => setManualBase(e.target.value)} className="input">
                  {baseOptions.map((f) => <option key={f.id} value={f.name}>{f.name} ({f.n_percent}-{f.p_percent}-{f.k_percent})</option>)}
                </select>
              </div>
            )}
            <p className="text-xs text-brand-500 mb-3">NPK recommendations (kg per acre) — editable:</p>
            <div className="grid grid-cols-3 gap-3">
              {([['N', nPerAcre, setNPerAcre, 'text-brand-600'], ['P', pPerAcre, setPPerAcre, 'text-gold-600'], ['K', kPerAcre, setKPerAcre, 'text-earth-600']] as const).map(([label, val, setVal, color]) => (
                <div key={label}>
                  <label className={`label ${color} font-bold`}>{label}</label>
                  <input type="number" min="0" value={val} onChange={(e) => setVal(e.target.value)} className="input" />
                </div>
              ))}
            </div>
          </Card>

          {calcError && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{calcError}
            </div>
          )}
          <button onClick={calculate} disabled={loading} className="btn-primary w-full py-3 text-base">
            <Play className="w-4 h-4" /> Generate Recommendation
          </button>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {!result ? (
            <Card className="h-full flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center mx-auto mb-4 animate-float">
                  <CalcIcon className="w-8 h-8 text-brand-500" />
                </div>
                <h3 className="font-semibold text-brand-900">No recommendation yet</h3>
                <p className="text-sm text-brand-600 mt-1 max-w-xs">Fill in your crop and area, then click Generate Recommendation to see optimized fertilizer plans.</p>
              </div>
            </Card>
          ) : (
            <div className="space-y-4 animate-fade-in">
              {/* Summary */}
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-bold text-brand-900 text-lg">{result.cropName} · {result.areaValue} {result.areaUnit}</h2>
                    <p className="text-sm text-brand-600">{result.mode} mode · {result.plans.length} plans generated</p>
                  </div>
                  <div className="flex gap-2 no-print">
                    <button onClick={save} disabled={saving} className="btn-ghost text-sm py-2"><Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save'}</button>
                    <button onClick={() => window.print()} className="btn-ghost text-sm py-2"><Printer className="w-4 h-4" /> Print</button>
                    <button onClick={share} className="btn-ghost text-sm py-2"><Share2 className="w-4 h-4" /> Share</button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-brand-50 p-4 border border-brand-100">
                    <p className="text-xs text-brand-500 font-medium uppercase mb-2">Required Nutrients</p>
                    <NPKDonut n={result.requiredN} p={result.requiredP} k={result.requiredK} />
                  </div>
                  <div className="space-y-2">
                    <HighlightRow icon={IndianRupee} label="Cheapest plan" value={`₹${Math.min(...result.plans.map(p => p.totalCost)).toLocaleString('en-IN')}`} sub={result.cheapestPlanName} color="text-gold-600" />
                    <HighlightRow icon={Package} label="Fewest bags" value={`${Math.min(...result.plans.map(p => p.totalBags))} bags`} sub={result.leastBagsPlanName} color="text-brand-600" />
                    <HighlightRow icon={Scale} label="Most balanced" value={`${Math.max(...result.plans.map(p => p.balancedScore))}/100`} sub={result.balancedPlanName} color="text-earth-600" />
                  </div>
                </div>
              </Card>

              {/* Charts */}
              <Card>
                <h3 className="font-bold text-brand-900 mb-4">Plan Comparison</h3>
                <div className="grid sm:grid-cols-3 gap-6">
                  <BarChart plans={result.plans} metric="totalCost" />
                  <BarChart plans={result.plans} metric="totalBags" />
                  <BarChart plans={result.plans} metric="balancedScore" />
                </div>
              </Card>

              {/* Plans detail */}
              <div className="space-y-4">
                {result.plans.map((plan) => <PlanCard key={plan.planName} plan={plan} result={result} />)}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function HighlightRow({ icon: Icon, label, value, sub, color }: { icon: typeof IndianRupee; label: string; value: string; sub: string; color: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-brand-100 p-3">
      <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center"><Icon className={`w-4 h-4 ${color}`} /></div>
      <div className="min-w-0">
        <p className="text-xs text-brand-500">{label}</p>
        <p className="text-sm font-bold text-brand-900">{value}</p>
        <p className="text-[11px] text-brand-500 truncate">{sub}</p>
      </div>
    </div>
  );
}

function PlanCard({ plan, result }: { plan: PlanResult; result: CalculationResult }) {
  const isCheapest = plan.planName === result.cheapestPlanName;
  const isLeastBags = plan.planName === result.leastBagsPlanName;
  const isBalanced = plan.planName === result.balancedPlanName;
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="font-bold text-brand-900">{plan.planName}</h3>
        <div className="flex flex-wrap gap-1.5">
          {isCheapest && <Badge color="gold"><CheckCircle2 className="w-3 h-3" /> Cheapest</Badge>}
          {isLeastBags && <Badge color="brand"><Package className="w-3 h-3" /> Fewest bags</Badge>}
          {isBalanced && <Badge color="gray"><Scale className="w-3 h-3" /> Balanced</Badge>}
        </div>
      </div>
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-brand-500 border-b border-brand-100">
              <th className="px-5 py-2 font-medium">Fertilizer</th>
              <th className="px-2 py-2 font-medium text-right">NPK %</th>
              <th className="px-2 py-2 font-medium text-right">Qty (kg)</th>
              <th className="px-2 py-2 font-medium text-right">Bags</th>
              <th className="px-5 py-2 font-medium text-right">Cost</th>
            </tr>
          </thead>
          <tbody>
            {plan.lines.map((l) => (
              <tr key={l.fertilizerName} className="border-b border-brand-50">
                <td className="px-5 py-2.5 font-medium text-brand-900">{l.fertilizerName}</td>
                <td className="px-2 py-2.5 text-right text-brand-600 tabular-nums">{l.nutrientPercents.n}-{l.nutrientPercents.p}-{l.nutrientPercents.k}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{l.quantityKg}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{l.bags}</td>
                <td className="px-5 py-2.5 text-right font-semibold tabular-nums">₹{l.cost.toLocaleString('en-IN')}</td>
              </tr>
            ))}
            <tr className="bg-brand-50/50">
              <td className="px-5 py-2.5 font-bold text-brand-900" colSpan={2}>Total</td>
              <td className="px-2 py-2.5 text-right font-bold tabular-nums">{plan.totalKg} kg</td>
              <td className="px-2 py-2.5 text-right font-bold tabular-nums">{plan.totalBags}</td>
              <td className="px-5 py-2.5 text-right font-bold text-brand-700 tabular-nums">₹{plan.totalCost.toLocaleString('en-IN')}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-brand-600 px-5">
        <span>Supplied: N {plan.lines.reduce((s, l) => s + l.suppliedN, 0)} · P {plan.lines.reduce((s, l) => s + l.suppliedP, 0)} · K {plan.lines.reduce((s, l) => s + l.suppliedK, 0)} kg</span>
        <span>Remaining: N {plan.remainingN} · P {plan.remainingP} · K {plan.remainingK} kg</span>
        <span>Balance score: <b className="text-brand-800">{plan.balancedScore}/100</b></span>
      </div>
    </Card>
  );
}
