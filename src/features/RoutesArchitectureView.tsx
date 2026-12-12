import { GlassCard } from '../components/ui/SharedUI';

const authRoutes = [
  { method: 'POST', path: '/auth/login', desc: 'Connexion — accessToken + refreshToken + user' },
  { method: 'POST', path: '/auth/register', desc: 'Inscription utilisateur' },
  { method: 'POST', path: '/auth/refresh', desc: 'Renouvellement JWT' },
  { method: 'GET', path: '/auth/me', desc: 'Profil utilisateur courant' },
  { method: 'POST', path: '/auth/change-password', desc: 'Modification mot de passe' },
  { method: 'POST', path: '/auth/logout', desc: 'Déconnexion & révocation Redis' },
];

const routeGroups = [
  { group: 'Auth', prefix: '/api/v1/auth', routes: authRoutes },
  {
    group: 'Accounting (PCG)',
    prefix: '/api/v1/accounting',
    routes: [
      { method: 'GET', path: '/accounting/accounts', desc: 'Plan comptable PCG classes 1-7' },
      { method: 'GET', path: '/accounting/journal-entries', desc: 'Lister écritures' },
      { method: 'POST', path: '/accounting/journal-entries', desc: 'Créer écriture' },
      { method: 'POST', path: '/accounting/journal-entries/:id/post', desc: 'Valider écriture' },
      { method: 'GET', path: '/accounting/reports/trial-balance', desc: 'Balance générale' },
      { method: 'GET', path: '/accounting/reports/balance-sheet', desc: 'Bilan comptable' },
      { method: 'GET', path: '/accounting/reports/income-statement', desc: 'Compte de résultat' },
    ],
  },
  {
    group: 'Fiscal (DGI / TPI / FAE)',
    prefix: '/api/v1/fiscal',
    routes: [
      { method: 'GET', path: '/fiscal/fiscal-years', desc: 'Exercices fiscaux' },
      { method: 'GET', path: '/fiscal/invoices', desc: 'Lister factures' },
      { method: 'POST', path: '/fiscal/invoices', desc: 'Créer facture' },
      { method: 'POST', path: '/fiscal/invoices/:id/validate', desc: 'Validation DGI (ICV)' },
      { method: 'POST', path: '/fiscal/invoices/:id/submit', desc: 'Soumission TPI' },
      { method: 'GET', path: '/fiscal/vat-declarations', desc: 'Déclarations TVA' },
      { method: 'POST', path: '/fiscal/vat-declarations', desc: 'Générer déclaration TVA' },
      { method: 'GET', path: '/fae/test', desc: 'Test signature FAE' },
    ],
  },
  {
    group: 'Inventory & WMS',
    prefix: '/api/v1/inventory | /wms',
    routes: [
      { method: 'GET', path: '/inventory/products', desc: 'Catalogue produits' },
      { method: 'POST', path: '/inventory/products', desc: 'Créer produit' },
      { method: 'GET', path: '/inventory/valuation', desc: 'FIFO / LIFO / CMUP / Standard' },
      { method: 'POST', path: '/inventory/transfers', desc: 'Transfert inter-entrepôts' },
      { method: 'GET', path: '/wms/dashboard', desc: 'Dashboard WMS' },
      { method: 'POST', path: '/wms/inbound', desc: 'Réception quai' },
      { method: 'POST', path: '/wms/picking', desc: 'Vague picking' },
      { method: 'POST', path: '/wms/sync', desc: 'Sync WMS ↔ PCM' },
    ],
  },
  {
    group: 'POS & AI',
    prefix: '/api/v1/pos | /ai',
    routes: [
      { method: 'GET', path: '/pos/sessions', desc: 'Sessions caisse' },
      { method: 'POST', path: '/pos/sales', desc: 'Encaissement ticket' },
      { method: 'GET', path: '/ai/insights', desc: 'Insights opérationnels' },
      { method: 'GET', path: '/ai/predictions', desc: 'Prévisions demande 30j' },
      { method: 'POST', path: '/ai/analyze', desc: 'Analyse IA personnalisée' },
      { method: 'POST', path: '/ai/models/:id/train', desc: 'Ré-entraînement modèle' },
    ],
  },
];

export function RoutesArchitectureView({ tab, dark }: { tab: number; dark?: boolean }) {
  return (
    <GlassCard dark={dark} className="p-5" hover={false}>
      <h3 className="text-lg font-black">
        {tab === 0
          ? 'API Gateway Express + NestJS Backend (/api/v1/*)'
          : tab === 1
            ? 'NestJS Modules, Guards & Entités PostgreSQL 14'
            : tab === 2
              ? 'Apache Kafka 7.5 — 24 Topics & Outbox Pattern'
              : tab === 3
                ? 'Supabase — Edge Functions & RLS Migrations'
                : 'Docker Compose (16 services), Kubernetes & Monitoring'}
      </h3>
      <p className="mb-5 text-[12px] font-semibold text-slate-400">
        github.com/NexoriaIntelligence/KESSEF-Enterprise-v1.1.3 (branch: main)
      </p>

      {(tab === 0 || tab === 1) && (
        <div className="space-y-5">
          {routeGroups.map((g) => (
            <div key={g.group}>
              <h4 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#1FA7A0]">
                {g.group} — {g.prefix}
              </h4>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {g.routes.map((r) => (
                  <div key={r.path} className="rounded-xl border border-slate-100 bg-white p-3 text-slate-900 shadow-sm">
                    <span
                      className={`mr-2 inline-block rounded px-1.5 py-0.5 text-[9px] font-extrabold ${
                        r.method === 'POST' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {r.method}
                    </span>
                    <code className="text-[11px] font-bold">{r.path}</code>
                    <p className="mt-1 text-[10px] text-slate-400">{r.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 2 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Accounting', ['accounting.journal-entry.created', 'accounting.journal-entry.posted', 'accounting.balance.updated']],
            ['Fiscal', ['fiscal.invoice.created', 'fiscal.invoice.validated', 'fiscal.invoice.submitted']],
            ['Inventory & WMS', ['inventory.stock.updated', 'inventory.stock.low-alert', 'wms.shipment.received']],
            ['POS', ['pos.sale.created', 'pos.session.opened', 'pos.session.closed']],
            ['AI Brain', ['ai.insight.generated', 'ai.anomaly.detected', 'ai.forecast.ready']],
            ['Sync', ['sync.wms-pcm.requested', 'sync.wms-pcm.completed']],
          ].map(([domain, topics]) => (
            <div key={String(domain)} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
              <p className="text-xs font-black text-[#1FA7A0]">{domain}</p>
              <div className="mt-2 space-y-1">
                {(topics as string[]).map((t) => (
                  <p key={t} className="font-mono text-[11px] text-slate-600">
                    • {t}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 3 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            '001_initial_schema.sql — tenants, users, branches, warehouses, products, accounts, invoices, pos_sessions',
            '002_outbox_pattern.sql — table outbox pour publication Kafka garantie',
            '003_partitioning.sql — partitionnement tables ventes et mouvements stock',
            '004_functions_triggers.sql — calcul automatique TVA et mise à jour stocks',
            '005_rls_policies.sql — isolation multi-tenant Row Level Security',
          ].map((m) => (
            <div key={m} className="rounded-xl border border-slate-100 bg-white p-3 text-xs font-bold text-slate-700">
              {m}
            </div>
          ))}
        </div>
      )}

      {tab >= 4 && (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['API Gateway (Express)', ':3000'],
            ['NestJS Backend', ':4000'],
            ['PostgreSQL 14', ':5432'],
            ['Redis 7', ':6379'],
            ['Apache Kafka', ':9092'],
            ['Elasticsearch 8', ':9200'],
            ['Prometheus', ':9090'],
            ['Grafana', ':3001'],
          ].map(([s, p]) => (
            <div key={s} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-4 py-3 text-xs font-extrabold text-slate-700">
              <span>{s}</span>
              <span className="text-[#1FA7A0]">{p}</span>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
