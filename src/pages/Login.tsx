import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useToast } from '../components/Toast';

export function Login() {
  const { signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signIn(email.trim(), password);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    toast('Welcome back!', 'success');
    navigate('/app');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-brand-50">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-brand-700 to-brand-900 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <p className="font-display font-bold">SmartFert</p>
              <p className="text-xs text-brand-200">Coromandel MVP</p>
            </div>
          </div>
        </div>
        <div className="relative text-white">
          <h2 className="text-3xl font-bold leading-tight">Precision fertilizer decisions, in seconds.</h2>
          <p className="mt-4 text-brand-100 max-w-md">Sign in to access your dashboard, saved reports, and the recommendation engine.</p>
          <div className="mt-8 flex gap-6">
            {[['8', 'Crops'], ['10+', 'Fertilizers'], ['4', 'Plans']].map(([v, l]) => (
              <div key={l}>
                <p className="text-2xl font-bold font-display">{v}</p>
                <p className="text-xs text-brand-200">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-brand-300">© Coromandel MVP — demonstration build</p>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <p className="font-display font-bold text-brand-900">SmartFert</p>
          </div>
          <h1 className="text-2xl font-bold text-brand-950">Welcome back</h1>
          <p className="text-sm text-brand-600 mt-1">Sign in to your account to continue.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input pl-10" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input pl-10" placeholder="••••••••" />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in…' : <>Sign in <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-sm text-brand-600 mt-6 text-center">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-900">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
