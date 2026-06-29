import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={`w-5 h-5 animate-spin ${className}`} />;
}

export function FullPageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-brand-50">
      <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center animate-float">
        <span className="text-2xl">🌱</span>
      </div>
      <div className="flex items-center gap-2 text-brand-700">
        <Spinner />
        <span className="text-sm font-medium">{label}</span>
      </div>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}

export function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <h2 className="text-lg font-bold text-brand-900">{title}</h2>
        {subtitle && <p className="text-sm text-brand-600 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, color = 'brand' }: { children: ReactNode; color?: 'brand' | 'gold' | 'red' | 'gray' }) {
  const colors = {
    brand: 'bg-brand-100 text-brand-700',
    gold: 'bg-gold-100 text-gold-800',
    red: 'bg-red-100 text-red-700',
    gray: 'bg-brand-100/60 text-brand-700',
  };
  return <span className={`badge ${colors[color]}`}>{children}</span>;
}

export function EmptyState({ icon, title, subtitle, action }: { icon?: ReactNode; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {icon && <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-500 mb-4">{icon}</div>}
      <h3 className="text-base font-semibold text-brand-900">{title}</h3>
      {subtitle && <p className="text-sm text-brand-600 mt-1 max-w-sm">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton h-4 w-full ${className}`} />;
}
