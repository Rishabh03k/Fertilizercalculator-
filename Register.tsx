import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Mail, Lock, User, Phone, MapPin, ArrowRight, AlertCircle, Tractor, Store, ShieldCheck, UserCog } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/Toast';
import type { Role } from '../lib/supabase';

const roles: { value: Role; label: string; icon: typeof Tractor; desc: string }[] = [
  { value: 'farmer', label: 'Farmer', icon: Tractor, desc: 'Calculate & save reports' },
  { value: 'retailer', label: 'Retailer', icon: Store, desc: 'Manage inventory & pricing' },
  { value: 'officer', label: 'Field Officer', icon: ShieldCheck, desc: 'Advise farmers' },
  { value: 'admin', label: 'Admin', icon: UserCog, desc: 'Full system control' },
];

export function Register() {
  const { signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '', location: '' });
  const [role, setRole] = useState<Role>('farmer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const { error } = await signUp(form.email.trim(), form.password, form.fullName.trim(), role, form.phone.trim() || undefined, form.location.trim() || undefined);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    toast('Account created! Please sign in.', 'success');
    navigate('/login');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-brand-50">
      <div className="flex items-center justify-center p-6 sm:p-12 order-2 lg:order-1">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <p className="font-display font-bold text-brand-900">SmartFert</p>
          </div>
          <h1 className="text-2xl font-bold text-brand-950">Create your account</h1>
          <p className="text-sm text-brand-600 mt-1">Join the SmartFert platform in under a minute.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">I am a…</label>
              <div className="grid grid-cols-2 gap-2.5">
                {roles.map((r) => (
                  <button
                    type="button"
                    key={r.value}
                    onClick={() => setRole(r.value)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                      role === r.value ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200' : 'border-brand-200 hover:border-brand-300'
                    }`}
                  >
                    <r.icon className={`w-5 h-5 flex-shrink-0 ${role === r.value ? 'text-brand-600' : 'text-brand-400'}`} />
                    <div>
                      <p className="text-sm font-semibold text-brand-900">{r.label}</p>
                      <p className="text-[11px] text-brand-500 leading-tight">{r.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <User className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input required value={form.fullName} onChange={set('fullName')} className="input pl-10" placeholder="Ramesh Kumar" />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="email" required value={form.email} onChange={set('email')} className="input pl-10" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="password" required value={form.password} onChange={set('password')} className="input pl-10" placeholder="Min. 6 characters" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Phone <span className="text-brand-400">(optional)</span></label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input value={form.phone} onChange={set('phone')} className="input pl-10" placeholder="90000 00000" />
                </div>
              </div>
              <div>
                <label className="label">Location <span className="text-brand-400">(optional)</span></label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input value={form.location} onChange={set('location')} className="input pl-10" placeholder="Chennai" />
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Creating account…' : <>Create account <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-sm text-brand-600 mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-900">Sign in</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-700 to-brand-900 relative overflow-hidden order-1 lg:order-2">
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="relative flex items-center gap-2.5 text-white justify-end">
          <div className="leading-tight text-right">
            <p className="font-display font-bold">SmartFert</p>
            <p className="text-xs text-brand-200">Coromandel MVP</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
        </div>
        <div className="relative text-white">
          <h2 className="text-3xl font-bold leading-tight">Join thousands optimizing their fertilizer strategy.</h2>
          <p className="mt-4 text-brand-100 max-w-md">Get role-based access to calculators, reports, and analytics — tailored for farmers, retailers, officers, and admins.</p>
          <div className="mt-8 space-y-3">
            {['Free account, no credit card', 'Save unlimited calculations', 'Generate & share PDF reports'].map((t) => (
              <div key={t} className="flex items-center gap-2.5 text-brand-100">
                <div className="w-5 h-5 rounded-full bg-gold-400/20 flex items-center justify-center text-gold-300 text-xs">✓</div>
                {t}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-brand-300">© Coromandel MVP — demonstration build</p>
      </div>
    </div>
  );
}
