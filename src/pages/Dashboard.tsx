import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, FileText, History, TrendingUp, Sprout, IndianRupee, Package, ArrowRight, Plus } from 'lucide-react';
import { supabase, type Calculation } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { AppLayout, PageHeader } from '../components/Layout';
import { Card, Skeleton, EmptyState } from '../components/ui';

export function Dashboard() {
  const { profile } = useAuth();
  const [calcs, setCalcs] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('calculations')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      if (!error && data) setCalcs(data as Calculation[]);
      setLoading(false);
    })();
  }, []);

  const totalCost = calcs.reduce((s, c) => {
    const cheapest = c.result?.plans?.reduce((min: number, p: { totalCost: number }) => Math.min(min, p.totalCost), Infinity);
    return s + (cheapest === Infinity ? 0 : cheapest);
  }, 0);
  const totalBags = calcs.reduce((s, c) => {
    const least = c.result?.plans?.reduce((min: number, p: { totalBags: number }) => Math.min(min, p.totalBags), Infinity);
    return s + (least === Infinity ? 0 : least);
  }, 0);

  // Crop frequency for analytics
  const cropCounts: Record<string, number> = {};
  calcs.forEach((c) => { cropCounts[c.crop_name] = (cropCounts[c.crop_name] ?? 0) + 1; });
  const topCrops = Object.entries(cropCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const cards = [
    { label: 'Total Calculations', value: calcs.length, icon: Calculator, color: 'bg-brand-600' },
    { label: 'Total Est. Cost', value: `₹${totalCost.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-gold-500' },
    { label: 'Total Bags Used', value: totalBags, icon: Package, color: 'bg-earth-500' },
    { label: 'Crops Analyzed', value: Object.keys(cropCounts).length, icon: Sprout, color: 'bg-brand-500' },
  ];

  const quickActions = [
    { to: '/app/calculator', label: 'New Calculation', desc: 'Run a fresh fertilizer recommendation', icon: Plus, color: 'bg-brand-600' },
    { to: '/app/reports', label: 'Saved Reports', desc: 'View and export your saved reports', icon: FileText, color: 'bg-gold-500' },
    { to: '/app/history', label: 'History', desc: 'Browse all past calculations', icon: History, color: 'bg-earth-500' },
  ];

  return (
    <AppLayout>
      <PageHeader
        title={`Welcome, ${profile?.full_name?.split(' ')[0] ?? 'Farmer'}`}
        subtitle={`${profile?.role ? profile.role[0].toUpperCase() + profile.role.slice(1) : ''} dashboard · here's your fertilizer activity overview.`}
        action={<Link to="/app/calculator" className="btn-primary"><Plus className="w-4 h-4" /> New Calculation</Link>}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-brand-500 font-medium uppercase tracking-wide">{c.label}</p>
                {loading ? <Skeleton className="h-7 w-20 mt-2" /> : <p className="text-2xl font-bold text-brand-950 mt-1 font-display">{c.value}</p>}
              </div>
              <div className={`w-10 h-10 rounded-xl ${c.color} flex items-center justify-center`}>
                <c.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {quickActions.map((a) => (
          <Link key={a.to} to={a.to} className="card p-5 hover:shadow-card-hover transition-all hover:-translate-y-0.5 group">
            <div className={`w-11 h-11 rounded-xl ${a.color} flex items-center justify-center mb-3`}>
              <a.icon className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-brand-900">{a.label}</p>
                <p className="text-xs text-brand-600 mt-0.5">{a.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-brand-400 group-hover:text-brand-700 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent calculations */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-brand-900">Recent Calculations</h2>
            <Link to="/app/history" className="text-sm font-medium text-brand-600 hover:text-brand-900">View all</Link>
          </div>
          {loading ? (
            <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : calcs.length === 0 ? (
            <EmptyState
              icon={<Calculator className="w-7 h-7" />}
              title="No calculations yet"
              subtitle="Run your first fertilizer recommendation to see it here."
              action={<Link to="/app/calculator" className="btn-primary text-sm">Start calculating</Link>}
            />
          ) : (
            <div className="space-y-2">
              {calcs.slice(0, 6).map((c) => {
                const cheapest = c.result?.plans?.reduce((min: number, p: { totalCost: number }) => Math.min(min, p.totalCost), Infinity) ?? 0;
                return (
                  <Link key={c.id} to="/app/reports" className="flex items-center justify-between rounded-xl border border-brand-100 p-3 hover:border-brand-300 hover:bg-brand-50/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-brand-100 flex items-center justify-center text-lg flex-shrink-0">🌾</div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-900 truncate">{c.crop_name} · {c.area_value} {c.area_unit}</p>
                        <p className="text-xs text-brand-500">{new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {c.mode}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-brand-700">₹{cheapest.toLocaleString('en-IN')}</p>
                      <p className="text-[11px] text-brand-500">{c.result?.plans?.length ?? 0} plans</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        {/* Analytics */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-brand-600" />
            <h2 className="text-lg font-bold text-brand-900">Top Crops</h2>
          </div>
          {loading ? (
            <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8" />)}</div>
          ) : topCrops.length === 0 ? (
            <EmptyState icon={<Sprout className="w-7 h-7" />} title="No data yet" subtitle="Your crop analytics will appear here." />
          ) : (
            <div className="space-y-3">
              {topCrops.map(([name, count]) => {
                const max = topCrops[0][1];
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-brand-800">{name}</span>
                      <span className="font-semibold text-brand-900">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-brand-100 overflow-hidden">
                      <div className="h-full bg-brand-500 rounded-full transition-all duration-700" style={{ width: `${(count / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
