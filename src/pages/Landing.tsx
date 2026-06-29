import { Link } from 'react-router-dom';
import {
  Sprout, Calculator, BarChart3, ShieldCheck, Leaf, Users, MapPin, Mic, CloudSun,
  Database, ArrowRight, CheckCircle2, Mail, Phone, MapPinned,
} from 'lucide-react';

const features = [
  { icon: Calculator, title: 'Smart NPK Calculator', desc: 'Compute exact fertilizer quantities per acre or hectare using the Required Nutrient ÷ Nutrient % formula.' },
  { icon: BarChart3, title: 'Cost Comparison', desc: 'Compare multiple fertilizer plans side-by-side — cheapest, least bags, and most balanced nutrition.' },
  { icon: ShieldCheck, title: 'Role-Based Access', desc: 'Tailored dashboards for Farmers, Retailers, Field Officers, and Admins with JWT-secured sessions.' },
  { icon: Leaf, title: 'Preloaded Crop Library', desc: '8 crops with editable NPK recommendations — Paddy, Wheat, Maize, Cotton, Sugarcane and more.' },
  { icon: Database, title: 'Saved Reports & History', desc: 'Persist calculations, generate PDF reports, print, and share with your agronomy network.' },
  { icon: Users, title: 'Admin Management', desc: 'Manage crops, fertilizers, prices, and users from a centralized admin panel.' },
];

const future = [
  { icon: BarChart3, label: 'AI Recommendations' },
  { icon: MapPin, label: 'Soil Test Integration' },
  { icon: CloudSun, label: 'Weather API' },
  { icon: Database, label: 'Coromandel Product Catalog' },
  { icon: Users, label: 'Retailer Inventory' },
  { icon: Mic, label: 'Voice Assistant' },
  { icon: MapPinned, label: 'GPS Farm Location' },
  { icon: Sprout, label: 'Multilingual (EN/Telugu)' },
];

const stats = [
  { value: '8', label: 'Preloaded Crops' },
  { value: '10+', label: 'Fertilizer Products' },
  { value: '4', label: 'Fertilizer Plans' },
  { value: '4', label: 'User Roles' },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-brand-50">
      {/* Nav */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-brand-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <p className="font-display font-bold text-brand-900 text-sm">SmartFert</p>
              <p className="text-[10px] text-brand-500 -mt-0.5">Coromandel MVP</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-brand-700">
            <a href="#features" className="hover:text-brand-900">Features</a>
            <a href="#about" className="hover:text-brand-900">About</a>
            <a href="#contact" className="hover:text-brand-900">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-100 via-brand-50 to-gold-50" />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-gold-200/30 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-slide-up">
            <span className="badge bg-brand-100 text-brand-700 mb-4">
              <Leaf className="w-3.5 h-3.5" /> Built for Coromandel
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-brand-950 leading-[1.1]">
              Smart Fertilizer <span className="text-brand-600">Recommendation</span> System
            </h1>
            <p className="mt-5 text-lg text-brand-700 max-w-xl leading-relaxed">
              Calculate precise NPK fertilizer plans, compare costs across multiple products, and generate
              shareable reports — all in one polished, mobile-first platform.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/register" className="btn-primary text-base px-6 py-3">
                Start Calculating <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-ghost text-base px-6 py-3">Sign in</Link>
            </div>
            <div className="mt-10 grid grid-cols-4 gap-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl sm:text-3xl font-bold text-brand-700 font-display">{s.value}</p>
                  <p className="text-xs text-brand-600 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-fade-in">
            <div className="card p-6 shadow-card-hover">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center"><Calculator className="w-4 h-4 text-brand-600" /></div>
                  <span className="font-semibold text-brand-900 text-sm">Sample Recommendation</span>
                </div>
                <span className="badge bg-gold-100 text-gold-800">Auto</span>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'DAP + Urea + MOP', cost: '₹4,820', bags: '7 bags', tag: 'Cheapest' },
                  { name: '28-28-0 + Urea + MOP', cost: '₹5,140', bags: '6 bags', tag: 'Least bags' },
                  { name: '14-35-14 + Urea + MOP', cost: '₹5,610', bags: '7 bags', tag: 'Balanced' },
                ].map((r) => (
                  <div key={r.name} className="flex items-center justify-between rounded-xl border border-brand-100 p-3 hover:border-brand-300 transition-colors">
                    <div>
                      <p className="text-sm font-semibold text-brand-900">{r.name}</p>
                      <p className="text-xs text-brand-500">{r.bags} · 1 acre Paddy</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-brand-700">{r.cost}</p>
                      <span className="badge bg-brand-100 text-brand-700 text-[10px]">{r.tag}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -top-4 -right-4 w-20 h-20 rounded-2xl bg-gold-400 flex items-center justify-center text-3xl animate-float shadow-lg">
              🌾
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="badge bg-brand-100 text-brand-700 mb-3">Features</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-950">Everything you need to optimize fertilizer use</h2>
            <p className="mt-3 text-brand-600">A complete toolkit for precision nutrient management, from calculation to reporting.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="card p-6 hover:shadow-card-hover transition-all hover:-translate-y-0.5">
                <div className="w-11 h-11 rounded-xl bg-brand-100 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-brand-600" />
                </div>
                <h3 className="font-semibold text-brand-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-brand-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-16 sm:py-24 bg-brand-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="badge bg-gold-100 text-gold-800 mb-3">About</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-950">Built for Coromandel's agronomy mission</h2>
            <p className="mt-4 text-brand-700 leading-relaxed">
              This MVP demonstrates a production-ready platform that helps farmers and field officers make
              data-driven fertilizer decisions. The architecture is designed to scale from a calculator to a
              full agronomy ecosystem.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'Automatic recommendation engine generating 4 fertilizer plans per calculation',
                'Nutrient formula: Required Fertilizer = Required Nutrient ÷ Nutrient Percentage',
                'Secure JWT authentication with role-based access control',
                'PostgreSQL-backed persistence with row-level security',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm text-brand-800">
                  <CheckCircle2 className="w-5 h-5 text-brand-600 flex-shrink-0 mt-0.5" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold text-brand-900 mb-4">Roadmap — future-ready architecture</h3>
            <div className="grid grid-cols-2 gap-3">
              {future.map((f) => (
                <div key={f.label} className="flex items-center gap-2.5 rounded-xl bg-brand-50 p-3 border border-brand-100">
                  <f.icon className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  <span className="text-xs font-medium text-brand-800">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-brand-700 to-brand-900 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Ready to optimize your fertilizer strategy?</h2>
          <p className="mt-3 text-brand-100">Create a free account and run your first recommendation in under a minute.</p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="btn-gold text-base px-6 py-3">Get started free</Link>
            <Link to="/login" className="btn-ghost text-base px-6 py-3 bg-white/10 text-white border-white/20 hover:bg-white/20">Sign in</Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 sm:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="badge bg-brand-100 text-brand-700 mb-3">Contact</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-950">Get in touch</h2>
            <p className="mt-3 text-brand-600">Questions about the platform or a demo for your team? Reach out.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { icon: Mail, label: 'Email', value: 'agronomy@coromandel.example' },
              { icon: Phone, label: 'Phone', value: '+91 90000 00000' },
              { icon: MapPinned, label: 'Location', value: 'Chennai, Tamil Nadu, India' },
            ].map((c) => (
              <div key={c.label} className="card p-6 text-center">
                <div className="w-11 h-11 rounded-xl bg-brand-100 flex items-center justify-center mx-auto mb-3">
                  <c.icon className="w-5 h-5 text-brand-600" />
                </div>
                <p className="text-xs text-brand-500 uppercase tracking-wide">{c.label}</p>
                <p className="text-sm font-semibold text-brand-900 mt-1">{c.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-brand-100 bg-brand-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-xs text-brand-500">
          Smart Fertilizer Recommendation System · Coromandel MVP · Built for demonstration
        </div>
      </footer>
    </div>
  );
}
