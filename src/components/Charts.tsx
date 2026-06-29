import type { PlanResult } from '../lib/supabase';

export function BarChart({ plans, metric }: { plans: PlanResult[]; metric: 'totalCost' | 'totalBags' | 'balancedScore' }) {
  const values = plans.map((p) => p[metric]);
  const max = Math.max(...values, 1);
  const labels = { totalCost: 'Cost (₹)', totalBags: 'Bags', balancedScore: 'Balance Score' };
  const colors = { totalCost: 'bg-gold-500', totalBags: 'bg-brand-500', balancedScore: 'bg-earth-500' };

  return (
    <div className="space-y-3">
      {plans.map((p) => {
        const v = p[metric];
        const pct = (v / max) * 100;
        return (
          <div key={p.planName}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-brand-800 truncate pr-2">{p.planName}</span>
              <span className="font-semibold text-brand-900 tabular-nums">
                {metric === 'totalCost' ? `₹${v.toLocaleString('en-IN')}` : v}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-brand-100 overflow-hidden">
              <div
                className={`h-full ${colors[metric]} rounded-full transition-all duration-700 ease-out`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
      <p className="text-xs text-brand-500 pt-1">{labels[metric]}</p>
    </div>
  );
}

export function NPKDonut({ n, p, k }: { n: number; p: number; k: number }) {
  const total = n + p + k || 1;
  const nPct = (n / total) * 100;
  const pPct = (p / total) * 100;
  const kPct = (k / total) * 100;
  const r = 60;
  const c = 2 * Math.PI * r;

  return (
    <div className="flex items-center gap-5">
      <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e3f0e3" strokeWidth="18" />
        <circle cx="70" cy="70" r={r} fill="none" stroke="#2f8d3a" strokeWidth="18" strokeDasharray={`${(nPct / 100) * c} ${c}`} />
        <circle cx="70" cy="70" r={r} fill="none" stroke="#eab308" strokeWidth="18" strokeDasharray={`${(pPct / 100) * c} ${c}`} strokeDashoffset={-(nPct / 100) * c} />
        <circle cx="70" cy="70" r={r} fill="none" stroke="#a87152" strokeWidth="18" strokeDasharray={`${(kPct / 100) * c} ${c}`} strokeDashoffset={-((nPct + pPct) / 100) * c} />
      </svg>
      <div className="space-y-1.5 text-sm">
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-brand-500" /> N: <b>{n} kg</b></div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-gold-500" /> P: <b>{p} kg</b></div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-earth-500" /> K: <b>{k} kg</b></div>
      </div>
    </div>
  );
}
