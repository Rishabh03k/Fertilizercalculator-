import { useEffect, useState } from 'react';
import { Sprout, FlaskConical, Users, Plus, Pencil, Trash2, Save, X, ShieldAlert } from 'lucide-react';
import { supabase, type Crop, type Fertilizer, type Profile } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/Toast';
import { AppLayout, PageHeader } from '../components/Layout';
import { Card, Skeleton, EmptyState, Badge } from '../components/ui';
import { Modal } from '../components/Modal';

type Tab = 'crops' | 'fertilizers' | 'users';

export function Admin() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('crops');
  const [crops, setCrops] = useState<Crop[]>([]);
  const [fertilizers, setFertilizers] = useState<Fertilizer[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async (which?: Tab) => {
    const tasks: Promise<void>[] = [];
    const push = (p: PromiseLike<void>) => tasks.push(Promise.resolve(p));
    if (!which || which === 'crops') push(supabase.from('crops').select('*').order('name').then(({ data }) => { if (data) setCrops(data as Crop[]); }));
    if (!which || which === 'fertilizers') push(supabase.from('fertilizers').select('*').order('name').then(({ data }) => { if (data) setFertilizers(data as Fertilizer[]); }));
    if (!which || which === 'users') push(supabase.from('profiles').select('id, full_name, role, phone, location, created_at').order('created_at', { ascending: false }).then(({ data }) => { if (data) setUsers(data as Profile[]); }));
    await Promise.all(tasks);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  if (profile?.role !== 'admin') {
    return (
      <AppLayout>
        <Card>
          <EmptyState
            icon={<ShieldAlert className="w-7 h-7" />}
            title="Access restricted"
            subtitle="The admin panel is only available to admin users."
          />
        </Card>
      </AppLayout>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof Sprout; count: number }[] = [
    { id: 'crops', label: 'Crops', icon: Sprout, count: crops.length },
    { id: 'fertilizers', label: 'Fertilizers', icon: FlaskConical, count: fertilizers.length },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
  ];

  return (
    <AppLayout>
      <PageHeader title="Admin Panel" subtitle="Manage crops, fertilizers, prices, and users." />

      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${tab === t.id ? 'bg-brand-600 text-white' : 'bg-white text-brand-700 border border-brand-200 hover:bg-brand-50'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
            <span className={`badge ${tab === t.id ? 'bg-white/20 text-white' : 'bg-brand-100 text-brand-700'}`}>{t.count}</span>
          </button>
        ))}
      </div>

      {loading ? <Card><div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div></Card> : (
        <>
          {tab === 'crops' && <CropsManager crops={crops} reload={() => load('crops')} toast={toast} />}
          {tab === 'fertilizers' && <FertilizersManager fertilizers={fertilizers} reload={() => load('fertilizers')} toast={toast} />}
          {tab === 'users' && <UsersManager users={users} reload={() => load('users')} toast={toast} />}
        </>
      )}
    </AppLayout>
  );
}

function useToastFn() { return useToast(); }

function CropsManager({ crops, reload, toast }: { crops: Crop[]; reload: () => void; toast: ReturnType<typeof useToastFn>['toast'] }) {
  const [editing, setEditing] = useState<Crop | null>(null);
  const [creating, setCreating] = useState(false);

  const blank: Partial<Crop> = { name: '', scientific_name: '', n_per_acre: 0, p_per_acre: 0, k_per_acre: 0, category: 'cereal', icon: '🌾', is_active: true };
  const [form, setForm] = useState<Partial<Crop>>(blank);

  const openNew = () => { setForm(blank); setCreating(true); };
  const openEdit = (c: Crop) => { setForm(c); setEditing(c); };
  const close = () => { setEditing(null); setCreating(false); };

  const save = async () => {
    const payload = { name: form.name, scientific_name: form.scientific_name, n_per_acre: Number(form.n_per_acre), p_per_acre: Number(form.p_per_acre), k_per_acre: Number(form.k_per_acre), category: form.category, icon: form.icon, is_active: form.is_active };
    if (!payload.name) { toast('Name is required', 'error'); return; }
    let error;
    if (editing) ({ error } = await supabase.from('crops').update(payload).eq('id', editing.id));
    else ({ error } = await supabase.from('crops').insert(payload));
    if (error) toast(error.message, 'error');
    else { toast(editing ? 'Crop updated.' : 'Crop added.', 'success'); close(); reload(); }
  };

  const del = async (c: Crop) => {
    if (!confirm(`Delete ${c.name}?`)) return;
    const { error } = await supabase.from('crops').delete().eq('id', c.id);
    toast(error ? error.message : 'Crop deleted.', error ? 'error' : 'success');
    if (!error) reload();
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-brand-900">Crops ({crops.length})</h2>
        <button onClick={openNew} className="btn-primary text-sm"><Plus className="w-4 h-4" /> Add Crop</button>
      </div>
      {crops.length === 0 ? <EmptyState icon={<Sprout className="w-7 h-7" />} title="No crops" /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-brand-500 border-b border-brand-100">
              <th className="px-3 py-2 font-medium">Crop</th><th className="px-3 py-2 font-medium text-right">N</th><th className="px-3 py-2 font-medium text-right">P</th><th className="px-3 py-2 font-medium text-right">K</th><th className="px-3 py-2 font-medium">Category</th><th className="px-3 py-2 font-medium">Status</th><th className="px-3 py-2 font-medium text-right">Actions</th>
            </tr></thead>
            <tbody>
              {crops.map((c) => (
                <tr key={c.id} className="border-b border-brand-50 hover:bg-brand-50/40">
                  <td className="px-3 py-2.5 font-medium text-brand-900">{c.icon} {c.name}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{c.n_per_acre}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{c.p_per_acre}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{c.k_per_acre}</td>
                  <td className="px-3 py-2.5 text-brand-600 capitalize">{c.category}</td>
                  <td className="px-3 py-2.5"><Badge color={c.is_active ? 'brand' : 'gray'}>{c.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-3 py-2.5"><div className="flex justify-end gap-1">
                    <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-brand-600 hover:bg-brand-100"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => del(c)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing || creating} onClose={close} title={editing ? 'Edit Crop' : 'Add Crop'}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Name</label><input className="input" value={form.name ?? ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
            <div><label className="label">Icon (emoji)</label><input className="input" value={form.icon ?? ''} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} /></div>
          </div>
          <div><label className="label">Scientific name</label><input className="input" value={form.scientific_name ?? ''} onChange={(e) => setForm((f) => ({ ...f, scientific_name: e.target.value }))} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">N /acre</label><input type="number" className="input" value={form.n_per_acre ?? 0} onChange={(e) => setForm((f) => ({ ...f, n_per_acre: Number(e.target.value) }))} /></div>
            <div><label className="label">P /acre</label><input type="number" className="input" value={form.p_per_acre ?? 0} onChange={(e) => setForm((f) => ({ ...f, p_per_acre: Number(e.target.value) }))} /></div>
            <div><label className="label">K /acre</label><input type="number" className="input" value={form.k_per_acre ?? 0} onChange={(e) => setForm((f) => ({ ...f, k_per_acre: Number(e.target.value) }))} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Category</label><select className="input" value={form.category ?? 'cereal'} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}><option value="cereal">cereal</option><option value="cash">cash</option><option value="oilseed">oilseed</option><option value="vegetable">vegetable</option></select></div>
            <div><label className="label">Status</label><select className="input" value={form.is_active ? '1' : '0'} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.value === '1' }))}><option value="1">Active</option><option value="0">Inactive</option></select></div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={save} className="btn-primary flex-1"><Save className="w-4 h-4" /> Save</button>
            <button onClick={close} className="btn-ghost"><X className="w-4 h-4" /> Cancel</button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}

function FertilizersManager({ fertilizers, reload, toast }: { fertilizers: Fertilizer[]; reload: () => void; toast: ReturnType<typeof useToastFn>['toast'] }) {
  const [editing, setEditing] = useState<Fertilizer | null>(null);
  const [creating, setCreating] = useState(false);
  const blank: Partial<Fertilizer> = { name: '', n_percent: 0, p_percent: 0, k_percent: 0, bag_weight_kg: 50, price_per_bag: 0, is_custom: false, is_active: true };
  const [form, setForm] = useState<Partial<Fertilizer>>(blank);

  const openNew = () => { setForm(blank); setCreating(true); };
  const openEdit = (f: Fertilizer) => { setForm(f); setEditing(f); };
  const close = () => { setEditing(null); setCreating(false); };

  const save = async () => {
    const payload = { name: form.name, n_percent: Number(form.n_percent), p_percent: Number(form.p_percent), k_percent: Number(form.k_percent), bag_weight_kg: Number(form.bag_weight_kg), price_per_bag: Number(form.price_per_bag), is_custom: !!form.is_custom, is_active: !!form.is_active };
    if (!payload.name) { toast('Name is required', 'error'); return; }
    let error;
    if (editing) ({ error } = await supabase.from('fertilizers').update(payload).eq('id', editing.id));
    else ({ error } = await supabase.from('fertilizers').insert(payload));
    if (error) toast(error.message, 'error');
    else { toast(editing ? 'Fertilizer updated.' : 'Fertilizer added.', 'success'); close(); reload(); }
  };

  const del = async (f: Fertilizer) => {
    if (!confirm(`Delete ${f.name}?`)) return;
    const { error } = await supabase.from('fertilizers').delete().eq('id', f.id);
    toast(error ? error.message : 'Fertilizer deleted.', error ? 'error' : 'success');
    if (!error) reload();
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-brand-900">Fertilizers ({fertilizers.length})</h2>
        <button onClick={openNew} className="btn-primary text-sm"><Plus className="w-4 h-4" /> Add Fertilizer</button>
      </div>
      {fertilizers.length === 0 ? <EmptyState icon={<FlaskConical className="w-7 h-7" />} title="No fertilizers" /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-brand-500 border-b border-brand-100">
              <th className="px-3 py-2 font-medium">Name</th><th className="px-3 py-2 font-medium text-right">NPK %</th><th className="px-3 py-2 font-medium text-right">Bag (kg)</th><th className="px-3 py-2 font-medium text-right">Price/Bag</th><th className="px-3 py-2 font-medium">Type</th><th className="px-3 py-2 font-medium text-right">Actions</th>
            </tr></thead>
            <tbody>
              {fertilizers.map((f) => (
                <tr key={f.id} className="border-b border-brand-50 hover:bg-brand-50/40">
                  <td className="px-3 py-2.5 font-medium text-brand-900">{f.name}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-brand-700">{f.n_percent}-{f.p_percent}-{f.k_percent}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{f.bag_weight_kg}</td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums">₹{f.price_per_bag.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5"><Badge color={f.is_custom ? 'gold' : 'gray'}>{f.is_custom ? 'Custom' : 'Standard'}</Badge></td>
                  <td className="px-3 py-2.5"><div className="flex justify-end gap-1">
                    <button onClick={() => openEdit(f)} className="p-1.5 rounded-lg text-brand-600 hover:bg-brand-100"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => del(f)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing || creating} onClose={close} title={editing ? 'Edit Fertilizer' : 'Add Fertilizer'}>
        <div className="space-y-3">
          <div><label className="label">Name</label><input className="input" value={form.name ?? ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">N %</label><input type="number" className="input" value={form.n_percent ?? 0} onChange={(e) => setForm((f) => ({ ...f, n_percent: Number(e.target.value) }))} /></div>
            <div><label className="label">P %</label><input type="number" className="input" value={form.p_percent ?? 0} onChange={(e) => setForm((f) => ({ ...f, p_percent: Number(e.target.value) }))} /></div>
            <div><label className="label">K %</label><input type="number" className="input" value={form.k_percent ?? 0} onChange={(e) => setForm((f) => ({ ...f, k_percent: Number(e.target.value) }))} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Bag weight (kg)</label><input type="number" className="input" value={form.bag_weight_kg ?? 50} onChange={(e) => setForm((f) => ({ ...f, bag_weight_kg: Number(e.target.value) }))} /></div>
            <div><label className="label">Price / bag (₹)</label><input type="number" className="input" value={form.price_per_bag ?? 0} onChange={(e) => setForm((f) => ({ ...f, price_per_bag: Number(e.target.value) }))} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Type</label><select className="input" value={form.is_custom ? '1' : '0'} onChange={(e) => setForm((f) => ({ ...f, is_custom: e.target.value === '1' }))}><option value="0">Standard</option><option value="1">Custom</option></select></div>
            <div><label className="label">Status</label><select className="input" value={form.is_active ? '1' : '0'} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.value === '1' }))}><option value="1">Active</option><option value="0">Inactive</option></select></div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={save} className="btn-primary flex-1"><Save className="w-4 h-4" /> Save</button>
            <button onClick={close} className="btn-ghost"><X className="w-4 h-4" /> Cancel</button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}

function UsersManager({ users, reload, toast }: { users: Profile[]; reload: () => void; toast: ReturnType<typeof useToastFn>['toast'] }) {
  const updateRole = async (id: string, role: string) => {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', id);
    toast(error ? error.message : 'User role updated.', error ? 'error' : 'success');
    if (!error) reload();
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-brand-900">Users ({users.length})</h2>
      </div>
      {users.length === 0 ? <EmptyState icon={<Users className="w-7 h-7" />} title="No users" /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-brand-500 border-b border-brand-100">
              <th className="px-3 py-2 font-medium">Name</th><th className="px-3 py-2 font-medium">Role</th><th className="px-3 py-2 font-medium">Phone</th><th className="px-3 py-2 font-medium">Location</th><th className="px-3 py-2 font-medium">Joined</th>
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-brand-50 hover:bg-brand-50/40">
                  <td className="px-3 py-2.5 font-medium text-brand-900">{u.full_name || '—'}</td>
                  <td className="px-3 py-2.5">
                    <select defaultValue={u.role} onChange={(e) => updateRole(u.id, e.target.value)} className="rounded-lg border border-brand-200 px-2 py-1 text-xs font-medium capitalize">
                      <option value="farmer">farmer</option><option value="retailer">retailer</option><option value="officer">officer</option><option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-3 py-2.5 text-brand-600">{u.phone || '—'}</td>
                  <td className="px-3 py-2.5 text-brand-600">{u.location || '—'}</td>
                  <td className="px-3 py-2.5 text-brand-600 whitespace-nowrap">{new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
