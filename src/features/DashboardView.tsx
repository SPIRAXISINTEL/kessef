import { Badge, GlassCard, Sparkline } from '../components/ui/SharedUI';
import { KPI_DATA, type RealtimeEventItem, type ZoneItem } from '../data/mockEnterpriseData';
import { WarehouseMapWidget } from './WmsView';

export function DashboardView({
  tab,
  zones,
  warehouseName,
  realtimeEvents,
  revenueBonus,
  ticketBonus,
  onNavigate,
  onOpenNewAction,
  onExportReport,
  dark,
}: {
  tab: number;
  zones: ZoneItem[];
  warehouseName: string;
  realtimeEvents: RealtimeEventItem[];
  revenueBonus: number;
  ticketBonus: number;
  onNavigate: (moduleKey: 'comptabilite' | 'fiscalite' | 'inventaire' | 'wms' | 'pos' | 'ia') => void;
  onOpenNewAction: () => void;
  onExportReport: () => void;
  dark?: boolean;
}) {
  const kpis = KPI_DATA.map((k, idx) => {
    if (idx === 0 && revenueBonus > 0) {
      return { ...k, value: Math.round(428540 + revenueBonus).toLocaleString('fr-FR') };
    }
    if (idx === 6 && ticketBonus > 0) {
      return { ...k, value: (1248 + ticketBonus).toLocaleString('fr-FR') };
    }
    return k;
  });

  const dotColor = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    info: 'bg-blue-400',
    ai: 'bg-violet-500',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[.28em] text-slate-400">
            Cockpit exécutif — {tab === 0 ? 'Exécutif' : tab === 1 ? 'Opérations' : tab === 2 ? 'Finance' : 'Logistique'}
          </p>
          <h1 className="mt-2 text-[34px] font-black tracking-tight sm:text-[38px]">Bonjour Youssef</h1>
          <p className="mt-1 text-[14px] font-semibold text-slate-400">
            Le système d'exploitation opérationnel intelligent pour hypermarchés marocains.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={onExportReport}
            className="rounded-full bg-white px-5 py-3 text-[12px] font-extrabold text-slate-700 shadow-[0_8px_24px_rgba(29,41,57,0.06)] transition hover:-translate-y-0.5"
          >
            Exporter rapport
          </button>
          <button
            onClick={onOpenNewAction}
            className="rounded-full bg-gradient-to-r from-[#1FA7A0] to-[#178F89] px-5 py-3 text-[12px] font-extrabold text-white shadow-[0_12px_28px_rgba(31,167,160,0.30)] transition hover:-translate-y-0.5"
          >
            Nouvelle action
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="KPIs exécutifs">
        {kpis.map((k, i) => (
          <GlassCard dark={dark} key={k.label} className="animate-float p-5" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-start justify-between">
              <Badge tone={k.tone}>{k.delta}</Badge>
              <Sparkline data={k.data} tone={k.tone} />
            </div>
            <p className="mt-4 text-[13px] font-bold text-slate-400">{k.label}</p>
            <p className="mt-1 flex items-end gap-1.5">
              <span className="text-[30px] font-black leading-none tracking-tight tabular-nums">{k.value}</span>
              {k.unit && <span className="pb-1 text-sm font-extrabold text-slate-400">{k.unit}</span>}
            </p>
            <p className="mt-3 flex items-center gap-2 text-[11px] font-bold text-slate-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              {k.status}
            </p>
          </GlassCard>
        ))}
      </section>

      {tab === 2 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-black">Synthèse Financière & Fiscale Maroc (PCG / DGI)</h3>
              <p className="text-xs font-semibold text-slate-400">Trésorerie nette : 2 890 000 MAD • TVA nette Q4 : 124 580 MAD</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onNavigate('comptabilite')} className="rounded-full bg-[#E8F7F6] px-4 py-2 text-xs font-extrabold text-[#1FA7A0]">
                Ouvrir Comptabilité →
              </button>
              <button onClick={() => onNavigate('fiscalite')} className="rounded-full bg-amber-50 px-4 py-2 text-xs font-extrabold text-amber-700">
                Ouvrir Fiscalité DGI →
              </button>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Main Spatial Warehouse + Realtime Kafka Feed */}
      <div className="grid gap-5 2xl:grid-cols-[1.8fr_0.7fr]">
        <WarehouseMapWidget
          dark={dark}
          zones={zones}
          warehouseName={warehouseName}
          onSelectZone={() => onNavigate('wms')}
        />

        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-black">Activité temps réel</h2>
            <span className="flex items-center gap-2 text-[11px] font-extrabold text-emerald-500">
              <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400" />
              En direct
            </span>
          </div>
          <div className="space-y-3">
            {realtimeEvents.slice(0, 8).map((e) => (
              <div key={e.id} className="flex gap-3 rounded-2xl p-2 transition hover:bg-slate-50/60">
                <span className={`mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ${dotColor[e.sev]}`} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-extrabold">{e.title}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="font-bold">{e.time}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">{e.topic}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Quick Operational Bar */}
      <GlassCard dark={dark} className="p-4" hover={false}>
        <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Réception WMS', 'wms'],
            ['Transfert Stock', 'inventaire'],
            ['Nouvelle Vente POS', 'pos'],
            ['Écriture PCG', 'comptabilite'],
            ['Déclaration TVA', 'fiscalite'],
            ['Centre IA Brain', 'ia'],
          ].map(([label, target]) => (
            <button
              key={label}
              onClick={() => onNavigate(target as 'wms')}
              className="rounded-2xl border border-slate-100 bg-white px-4 py-3 text-xs font-black text-slate-700 shadow-sm transition hover:border-[#1FA7A0] hover:text-[#1FA7A0]"
            >
              {label} →
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
