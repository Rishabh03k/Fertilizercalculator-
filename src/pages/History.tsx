import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, History as HistoryIcon, Plus, Eye, Trash2 } from 'lucide-react';
import { useCalculations } from '../lib/useCalculations';
import { useToast } from '../components/Toast';
import { AppLayout, PageHeader, Pagination } from '../components/Layout';
import { Card, Skeleton, EmptyState, Badge } from '../components/ui';
import { ReportModal } from '../components/ReportModal';
import type { Calculation } from '../lib/supabase';

const PAGE_SIZE = 10;

export function History() {
  const { calcs, loading, remove } = useCalculations();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<Calculation | null>(null);

  const filtered = useMemo(() => {
    return calcs.filter((c) => !query || c.crop_name.toLowerCase().includes(query.toLowerCase()));
  }, [calcs, query]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const onDelete = async (id: string) => {
    const ok = await remove(id);
    toast(ok ? 'Calculation deleted.' : 'Failed to delete.', ok ? 'success' : 'error');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Calculation History"
        subtitle="A chronological log of every calculation you've run."
        action={<Link to="/app/calculator" className="btn-primary"><Plus className="w-4 h-4" /> New Calculation</Link>}
      />

      <Card className="mb-5">
        <div className="relative">
          <Search className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search by crop…" className="input pl-10" />
        </div>
      </Card>

      {loading ? (
        <Card><div className="space-y-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div></Card>
      ) : paged.length === 0 ? (
        <Card>
          <EmptyState
            icon={<HistoryIcon className="w-7 h-7" />}
            title="No history yet"
            subtitle="Your past calculations will appear here once you run them."
            action={<Link to="/app/calculator" className="btn-primary text-sm">Go to Calculator</Link>}
          />
        </Card>
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-brand-500 border-b border-brand-100">
                  <th className="px-4 py-3 font-medium">Crop</th>
                  <th className="px-4 py-3 font-medium">Area</th>
                  <th className="px-4 py-3 font-medium">Mode</th>
                  <th className="px-4 py-3 font-medium text-right">NPK (kg)</th>
                  <th className="px-4 py-3 font-medium text-right">Plans</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((c) => (
                  <tr key={c.id} className="border-b border-brand-50 hover:bg-brand-50/40 transition-colors">
                    <td className="px-4 py-3 font-medium text-brand-900">{c.crop_name}</td>
                    <td className="px-4 py-3 text-brand-700">{c.area_value} {c.area_unit}</td>
                    <td className="px-4 py-3"><Badge color={c.mode === 'automatic' ? 'brand' : 'gold'}>{c.mode}</Badge></td>
                    <td className="px-4 py-3 text-right tabular-nums text-brand-700">{c.input_n}/{c.input_p}/{c.input_k}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-brand-700">{c.result?.plans?.length ?? 0}</td>
                    <td className="px-4 py-3 text-brand-600 whitespace-nowrap">{new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setActive(c)} className="p-1.5 rounded-lg text-brand-600 hover:bg-brand-100"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => onDelete(c.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}

      <ReportModal calc={active} onClose={() => setActive(null)} />
    </AppLayout>
  );
}
