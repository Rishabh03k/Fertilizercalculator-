import type { ReactNode } from 'react';
import { Navbar } from './Navbar';

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">{children}</main>
      <footer className="border-t border-brand-100 bg-white mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-brand-500">
          Smart Fertilizer Recommendation System · Coromandel MVP · Built for demonstration
        </div>
      </footer>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-900">{title}</h1>
        {subtitle && <p className="text-sm text-brand-600 mt-1">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const window = pages.filter((p) => Math.abs(p - page) <= 1 || p === 1 || p === totalPages);
  const deduped = [...new Set(window)].sort((a, b) => a - b);

  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      <button
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="px-3 py-1.5 rounded-lg text-sm font-medium text-brand-700 border border-brand-200 hover:bg-brand-50 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Prev
      </button>
      {deduped.map((p, i) => {
        const showGap = i > 0 && p - deduped[i - 1] > 1;
        return (
          <span key={p} className="flex items-center">
            {showGap && <span className="px-1 text-brand-400">…</span>}
            <button
              onClick={() => onPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                p === page ? 'bg-brand-600 text-white' : 'text-brand-700 hover:bg-brand-100'
              }`}
            >
              {p}
            </button>
          </span>
        );
      })}
      <button
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className="px-3 py-1.5 rounded-lg text-sm font-medium text-brand-700 border border-brand-200 hover:bg-brand-50 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  );
}
