import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, FileText, Eye, Trash2, Plus, Filter } from 'lucide-react';
import { useCalculations } from '../lib/useCalculations';
import { useToast } from '../components/Toast';
import { AppLayout, PageHeader, Pagination } from '../components/Layout';
import { Card, Skeleton, EmptyState, Badge } from '../components/ui';
import { ReportModal } from '../components/ReportModal';
import type { Calculation } from '../lib/supabase';

const PAGE_SIZE = 6;

export function Reports() {
  const { calcs, loading, remove } = useCalculations();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'manual' | 'automatic'>('all');
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<Calculation | null>(null);

  const filtered = useMemo(() => {
    return calcs.filter((c) => {
      const matchesQuery = !query || c.crop_name.toLowerCase().includes(query.toLowerCase()) || (c.label ?? '').toLowerCase().includes(query.toLowerCase());
      const matchesMode = modeFilter === 'all' || c.mode === modeFilter;
      return matchesQuery && matchesMode;
    });
  }, [calcs, query, modeFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const onDelete = async (id: string) => {
    const ok = await remove(id);
    toast(ok ? 'Report deleted.' : 'Failed to delete.', ok ? 'success' : 'error');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Saved Reports"
        subtitle="View, print, and share your saved fertilizer recommendations."
        action={<Link to="/app/calculator" className="btn-primary"><Plus className="w-4 h-4" /> New Calculation</Link>}
      />

      <Card className="mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search by crop or label…" className="input pl-10" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-brand-400" />
            <div className="flex rounded-xl border border-brand-200 overflow-hidden">
              {(['all', 'automatic', 'manual'] as const).map((m) => (
                <button key={m} onClick={() => { setModeFilter(m); setPage(1); }} className={`px-3 py-2.5 text-sm font-medium capitalize transition-colors ${modeFilter === m ? 'bg-brand-600 text-white' : 'bg-white text-brand-700 hover:bg-brand-50'}`}>{m}</button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : paged.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FileText className="w-7 h-7" />}
            title={filtered.length === 0 && calcs.length > 0 ? 'No matching reports' : 'No saved reports yet'}
            subtitle={calcs.length === 0 ? 'Run a calculation and save it to see it here.' : 'Try adjusting your search or filters.'}
            action={calcs.length === 0 ? <Link to="/app/calculator" className="btn-primary text-sm">Go to Calculator</Link> : undefined}
          />
        </Card>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            {paged.map((c) => {
              const cheapest = c.result?.plans?.reduce((min: number, p: { totalCost: number }) => Math.min(min, p.totalCost), Infinity) ?? 0;
              return (
                <Card key={c.id} className="hover:shadow-card-hover transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-brand-100 flex items-center justify-center text-xl flex-shrink-0">🌾</div>
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-900 truncate">{c.crop_name}</p>
                        <p className="text-xs text-brand-500">{c.area_value} {c.area_unit} · {new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </div>
                    <Badge color={c.mode === 'automatic' ? 'brand' : 'gold'}>{c.mode}</Badge>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-brand-50 py-2"><p className="text-[10px] text-brand-500 uppercase">Cost</p><p className="text-sm font-bold text-brand-900">₹{cheapest.toLocaleString('en-IN')}</p></div>
                    <div className="rounded-lg bg-brand-50 py-2"><p className="text-[10px] text-brand-500 uppercase">Plans</p><p className="text-sm font-bold text-brand-900">{c.result?.plans?.length ?? 0}</p></div>
                    <div className="rounded-lg bg-brand-50 py-2"><p className="text-[10px] text-brand-500 uppercase">NPK</p><p className="text-sm font-bold text-brand-900">{c.input_n}/{c.input_p}/{c.input_k}</p></div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => setActive(c)} className="btn-ghost text-sm flex-1 py-2"><Eye className="w-4 h-4" /> View</button>
                    <button onClick={() => onDelete(c.id)} className="btn-ghost text-sm py-2 px-3 text-red-600 hover:bg-red-50 hover:border-red-200"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </Card>
              );
            })}
          </div>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}

      <ReportModal calc={active} onClose={() => setActive(null)} />
    </AppLayout>
  );
}
