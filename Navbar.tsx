import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sprout, Menu, X, LayoutDashboard, Calculator, FileText, History, Shield, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../lib/auth';

export function Navbar() {
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { to: '/app', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/app/calculator', label: 'Calculator', icon: Calculator },
    { to: '/app/reports', label: 'Saved Reports', icon: FileText },
    { to: '/app/history', label: 'History', icon: History },
  ];
  if (profile?.role === 'admin') {
    links.push({ to: '/app/admin', label: 'Admin', icon: Shield });
  }

  const isActive = (to: string) => location.pathname === to || (to !== '/app' && location.pathname.startsWith(to));

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-brand-100 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/app" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <p className="font-display font-bold text-brand-900 text-sm">SmartFert</p>
              <p className="text-[10px] text-brand-500 -mt-0.5">Coromandel MVP</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(l.to) ? 'bg-brand-100 text-brand-800' : 'text-brand-600 hover:bg-brand-50 hover:text-brand-800'
                }`}
              >
                <l.icon className="w-4 h-4" />
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:block relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-brand-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-semibold">
                {profile?.full_name?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className="text-left leading-tight">
                <p className="text-sm font-semibold text-brand-900 max-w-[120px] truncate">{profile?.full_name || 'User'}</p>
                <p className="text-[10px] text-brand-500 capitalize">{profile?.role}</p>
              </div>
              <ChevronDown className="w-4 h-4 text-brand-500" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-48 card p-1.5 z-20 animate-scale-in">
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" /> Sign out
                  </button>
                </div>
              </>
            )}
          </div>

          <button className="md:hidden p-2 text-brand-700" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-brand-100 bg-white animate-fade-in">
          <nav className="px-4 py-3 space-y-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive(l.to) ? 'bg-brand-100 text-brand-800' : 'text-brand-700 hover:bg-brand-50'
                }`}
              >
                <l.icon className="w-5 h-5" />
                {l.label}
              </Link>
            ))}
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-5 h-5" /> Sign out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
