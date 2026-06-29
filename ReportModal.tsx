import { Modal } from './Modal';
import { NPKDonut } from './Charts';
import { Badge } from './ui';
import { IndianRupee, Package, Scale, Printer, Share2 } from 'lucide-react';
import type { Calculation } from '../lib/supabase';
import { useToast } from './Toast';

export function ReportModal({ calc, onClose }: { calc: Calculation | null; onClose: () => void }) {
  const { toast } = useToast();
  if (!calc) return null;
  const r = calc.result;
  const cheapest = r.plans.find((p) => p.planName === r.cheapestPlanName) ?? r.plans[0];

  const share = async () => {
    const text = `Fertilizer recommendation for ${r.cropName} (${r.areaValue} ${r.areaUnit}):\nCheapest plan: ${r.cheapestPlanName} — ₹${cheapest.totalCost.toLocaleString('en-IN')}`;
    try {
      if (navigator.share) await navigator.share({ title: 'SmartFert Report', text });
      else { await navigator.clipboard.writeText(text); toast('Copied to clipboard!', 'success'); }
    } catch { /* cancelled */ }
  };

  return (
    <Modal open={!!calc} onClose={onClose} title={`Report · ${r.cropName}`} size="lg">
      <div className="print-area space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-brand-900 text-lg">{r.cropName} · {r.areaValue} {r.areaUnit}</h3>
            <p className="text-sm text-brand-600">{new Date(calc.created_at).toLocaleString('en-IN')} · {r.mode} mode</p>
          </div>
          <div className="flex gap-2 no-print">
            <button onClick={() => window.print()} className="btn-ghost text-sm py-2"><Printer className="w-4 h-4" /> Print</button>
            <button onClick={share} className="btn-ghost text-sm py-2"><Share2 className="w-4 h-4" /> Share</button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-brand-50 p-4 border border-brand-100">
            <p className="text-xs text-brand-500 font-medium uppercase mb-2">Required Nutrients</p>
            <NPKDonut n={r.requiredN} p={r.requiredP} k={r.requiredK} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl border border-brand-100 p-3">
              <IndianRupee className="w-4 h-4 text-gold-600" />
              <div><p className="text-xs text-brand-500">Cheapest</p><p className="text-sm font-bold text-brand-900">₹{cheapest.totalCost.toLocaleString('en-IN')}</p><p className="text-[11px] text-brand-500">{r.cheapestPlanName}</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-brand-100 p-3">
              <Package className="w-4 h-4 text-brand-600" />
              <div><p className="text-xs text-brand-500">Fewest bags</p><p className="text-sm font-bold text-brand-900">{cheapest.totalBags} bags</p><p className="text-[11px] text-brand-500">{r.leastBagsPlanName}</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-brand-100 p-3">
              <Scale className="w-4 h-4 text-earth-600" />
              <div><p className="text-xs text-brand-500">Most balanced</p><p className="text-sm font-bold text-brand-900">{cheapest.balancedScore}/100</p><p className="text-[11px] text-brand-500">{r.balancedPlanName}</p></div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-brand-900 mb-2">Recommended Plan — {cheapest.planName}</h4>
          <div className="overflow-x-auto rounded-xl border border-brand-100">
            <table className="w-full text-sm">
              <thead className="bg-brand-50">
                <tr className="text-left text-xs text-brand-500">
                  <th className="px-4 py-2 font-medium">Fertilizer</th>
                  <th className="px-2 py-2 font-medium text-right">NPK %</th>
                  <th className="px-2 py-2 font-medium text-right">Qty (kg)</th>
                  <th className="px-2 py-2 font-medium text-right">Bags</th>
                  <th className="px-4 py-2 font-medium text-right">Cost</th>
                </tr>
              </thead>
              <tbody>
                {cheapest.lines.map((l) => (
                  <tr key={l.fertilizerName} className="border-t border-brand-50">
                    <td className="px-4 py-2.5 font-medium text-brand-900">{l.fertilizerName}</td>
                    <td className="px-2 py-2.5 text-right text-brand-600 tabular-nums">{l.nutrientPercents.n}-{l.nutrientPercents.p}-{l.nutrientPercents.k}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums">{l.quantityKg}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums">{l.bags}</td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums">₹{l.cost.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
                <tr className="bg-brand-50/50 border-t">
                  <td className="px-4 py-2.5 font-bold text-brand-900" colSpan={2}>Total</td>
                  <td className="px-2 py-2.5 text-right font-bold tabular-nums">{cheapest.totalKg} kg</td>
                  <td className="px-2 py-2.5 text-right font-bold tabular-nums">{cheapest.totalBags}</td>
                  <td className="px-4 py-2.5 text-right font-bold text-brand-700 tabular-nums">₹{cheapest.totalCost.toLocaleString('en-IN')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-brand-900 mb-2">All Plans</h4>
          <div className="space-y-2">
            {r.plans.map((p) => (
              <div key={p.planName} className="flex items-center justify-between rounded-xl border border-brand-100 p-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-brand-900">{p.planName}</span>
                  {p.planName === r.cheapestPlanName && <Badge color="gold">Cheapest</Badge>}
                  {p.planName === r.leastBagsPlanName && <Badge color="brand">Fewest</Badge>}
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-brand-900">₹{p.totalCost.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-brand-500">{p.totalBags} bags · {p.balancedScore}/100</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
