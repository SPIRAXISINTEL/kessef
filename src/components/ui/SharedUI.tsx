import React from 'react';

export type Tone = 'teal' | 'green' | 'amber' | 'red' | 'purple' | 'cyan' | 'slate';

export function Icon({ path, className = 'h-5 w-5' }: { path: string; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export const ICONS = {
  dashboard: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  comptabilite: 'M6 3h12v18H6z M9 7h6 M9 11h6 M9 15h2 M14 15h1',
  fiscalite: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z M8 8h8 M8 12h8 M8 16h5',
  inventaire: 'M4 7l8-4 8 4-8 4z M4 7v10l8 4 8-4V7 M12 11v10',
  wms: 'M3 10l9-6 9 6v9H3z M7 19v-6h10v6',
  pos: 'M4 5h16v9H4z M7 19h10 M12 14v5 M8 9h4',
  crm: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M3 21a6 6 0 0 1 12 0 M16 8a3 3 0 1 0 0-6 M15 21a5 5 0 0 1 6-4.5',
  achats: 'M6 6h15l-2 8H8z M6 6 5 3H2 M9 20a1 1 0 1 0 0-2 M18 20a1 1 0 1 0 0-2',
  rh: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  ia: 'M12 3v3 M12 18v3 M4.2 7.5l2.6 1.5 M17.2 15l2.6 1.5 M4.2 16.5l2.6-1.5 M17.2 9l2.6-1.5 M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0z',
  analytics: 'M5 19V11 M12 19V5 M19 19v-8',
  admin: 'M12 3l8 4v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7z',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 12h2 M18 12h2 M12 4v2 M12 18v2 M6.3 6.3l1.4 1.4 M16.3 16.3l1.4 1.4 M17.7 6.3l-1.4 1.4 M7.7 16.3l-1.4 1.4',
  routes: 'M4 6h6v6H4z M14 12h6v6h-6z M10 9h4v6',
  scan: 'M4 7V4h3 M17 4h3v3 M20 17v3h-3 M7 20H4v-3 M7 12h10',
  bell: 'M6 8a6 6 0 1 1 12 0c0 5 2 7 2 7H4s2-2 2-7 M10 19a2 2 0 0 0 4 0',
  sync: 'M3 12a9 9 0 0 1 15-6.7L21 8 M21 3v5h-5 M21 12a9 9 0 0 1-15 6.7L3 16 M3 21v-5h5',
  report: 'M6 3h9l5 5v13H6z M15 3v5h5 M9 13h6 M9 17h6',
  alert: 'M12 4L3 20h18z M12 10v4 M12 17h.01',
  ticket: 'M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.35-4.35',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  sun: 'M12 3v2 M12 19v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M3 12h2 M19 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
};

export function GlassCard({
  children,
  className = '',
  hover = true,
  style,
  dark = false,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  style?: React.CSSProperties;
  dark?: boolean;
}) {
  return (
    <div
      style={style}
      className={`rounded-[28px] border transition-all duration-300 backdrop-blur-2xl ${
        dark
          ? 'border-slate-700/60 bg-slate-900/75 text-slate-100 shadow-[0_16px_48px_rgba(0,0,0,0.35)]'
          : 'border-white/60 bg-white/[.78] shadow-[0_16px_48px_rgba(29,41,57,0.08)]'
      } ${hover ? 'hover:-translate-y-0.5 hover:shadow-[0_24px_64px_rgba(31,167,160,0.14)]' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone = 'teal' as Tone }: { children: React.ReactNode; tone?: Tone }) {
  const m: Record<Tone, string> = {
    teal: 'bg-[#E8F7F6] text-[#1FA7A0]',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-500',
    purple: 'bg-violet-50 text-violet-600',
    cyan: 'bg-cyan-50 text-cyan-600',
    slate: 'bg-slate-100 text-slate-600',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${m[tone]}`}>
      {children}
    </span>
  );
}

export function Sparkline({ data, tone, w = 96, h = 36 }: { data: number[]; tone: Tone; w?: number; h?: number }) {
  const c: Record<Tone, string> = {
    teal: '#1FA7A0',
    green: '#12B76A',
    amber: '#F79009',
    red: '#F04438',
    purple: '#7F56D9',
    cyan: '#06AED4',
    slate: '#64748B',
  };
  const mn = Math.min(...data);
  const mx = Math.max(...data) || 1;
  const rng = mx - mn || 1;
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * w},${h - ((v - mn) / rng) * h}`).join(' ');
  return (
    <svg width={w} height={h} className="overflow-visible" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={c[tone]} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-white/70 bg-white p-6 text-slate-900 shadow-[0_32px_90px_rgba(15,23,42,0.28)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-black text-slate-950">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs font-semibold text-slate-400">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-black text-slate-500 transition hover:bg-slate-200"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
