import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi, wmsApi } from './api';
import { Badge, ICONS, Icon, Modal } from './components/ui/SharedUI';
import {
  BRANCHES,
  FRANCHISES,
  INITIAL_INVOICES,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_PRODUCTS,
  INITIAL_REALTIME_EVENTS,
  INITIAL_ZONES,
  WAREHOUSES,
  type InvoiceItem,
  type JournalEntryItem,
  type ProductItem,
  type RealtimeEventItem,
} from './data/mockEnterpriseData';
import { AccountingView } from './features/AccountingView';
import { AdminView, AiView, AnalyticsView, SettingsView } from './features/AiAnalyticsAdminSettingsViews';
import { CrmView, HrView, ProcurementView } from './features/CrmProcurementHrViews';
import { DashboardView } from './features/DashboardView';
import { FiscalView } from './features/FiscalView';
import { InventoryView } from './features/InventoryView';
import { PosView } from './features/PosView';
import { RoutesArchitectureView } from './features/RoutesArchitectureView';
import { WmsView } from './features/WmsView';
import { executeApi, subscribeApiTraces, type ApiTrace } from './services/apiBridge';

type ModuleKey =
  | 'dashboard'
  | 'comptabilite'
  | 'fiscalite'
  | 'inventaire'
  | 'wms'
  | 'pos'
  | 'crm'
  | 'achats'
  | 'rh'
  | 'ia'
  | 'analytics'
  | 'admin'
  | 'settings'
  | 'routes';

const MODULES: Array<{
  key: ModuleKey;
  label: string;
  route: string;
  icon: string;
  apiPrefix: string;
  description: string;
  tabs: string[];
}> = [
  { key: 'dashboard', label: 'Tableau de bord', route: '/dashboard', icon: ICONS.dashboard, apiPrefix: '', description: 'Cockpit exécutif, opérations, finance et logistique temps réel.', tabs: ['Exécutif', 'Opérations', 'Finance', 'Logistique'] },
  { key: 'comptabilite', label: 'Comptabilité', route: '/comptabilite', icon: ICONS.comptabilite, apiPrefix: 'accounting', description: 'Plan comptable PCG marocain, écritures, grand livre, bilan et TVA.', tabs: ['Plan comptable', 'Écritures', 'Grand livre', 'Balance', 'Bilan', 'Résultat', 'TVA', 'Rapprochement', 'Immobilisations'] },
  { key: 'fiscalite', label: 'Fiscalité', route: '/fiscalite', icon: ICONS.fiscalite, apiPrefix: 'fiscal', description: 'Déclarations DGI, facturation électronique, TPI, TVA et archives.', tabs: ['TVA', 'DGI', 'E-facture', 'TPI', 'Déclarations', 'Archives'] },
  { key: 'inventaire', label: 'Inventaire', route: '/inventaire', icon: ICONS.inventaire, apiPrefix: 'inventory', description: 'Produits, catégories, transferts, valorisation FIFO/LIFO/CMUP.', tabs: ['Produits', 'Catégories', 'Transferts', 'Ajustements', 'Valorisation', 'Stock faible'] },
  { key: 'wms', label: 'WMS Entrepôt', route: '/wms', icon: ICONS.wms, apiPrefix: 'wms', description: 'Réception, mise en stock, picking, packing, expédition, carte spatiale et scanner PDA.', tabs: ['Réception', 'Mise en stock', 'Picking', 'Packing', 'Expédition', 'Retours', 'Carte entrepôt', 'Scanner'] },
  { key: 'pos', label: 'POS Caisse', route: '/pos', icon: ICONS.pos, apiPrefix: 'pos', description: 'Caisse tactile ultra-rapide, sessions, ventes, paiements et clôture Z.', tabs: ['Caisse', 'Sessions', 'Ventes', 'Remboursements', 'Promotions', 'Fidélité', 'Clôture'] },
  { key: 'crm', label: 'CRM Clients', route: '/crm', icon: ICONS.crm, apiPrefix: 'crm', description: 'Clients ICE/IF, programme fidélité, campagnes et support SAV.', tabs: ['Clients', 'Fidélité', 'Campagnes', 'Support'] },
  { key: 'achats', label: 'Achats Fournisseurs', route: '/achats', icon: ICONS.achats, apiPrefix: 'procurement', description: 'Fournisseurs, bons de commande, réceptions et contrats RFA.', tabs: ['Fournisseurs', 'Commandes', 'Réceptions', 'Contrats'] },
  { key: 'rh', label: 'RH & Paie', route: '/rh', icon: ICONS.rh, apiPrefix: 'hr', description: 'Employés, présence, paie marocaine CNSS/AMO/IR et congés.', tabs: ['Employés', 'Présence', 'Paie', 'Congés'] },
  { key: 'ia', label: 'IA Opérationnelle', route: '/ia', icon: ICONS.ia, apiPrefix: 'ai', description: 'Prévisions, anomalies fiscales, recommandations et entraînement modèles.', tabs: ['Insights', 'Prédictions', 'Anomalies', 'Recommandations', 'Modèles'] },
  { key: 'analytics', label: 'Analytics BI', route: '/analytics', icon: ICONS.analytics, apiPrefix: 'analytics', description: 'Ventes, logistique, financier et comparaison multi-franchises.', tabs: ['Ventes', 'Logistique', 'Financier', 'Franchises'] },
  { key: 'admin', label: 'Administration', route: '/admin', icon: ICONS.admin, apiPrefix: 'users', description: 'Utilisateurs, rôles, matrice RBAC, traces API et sécurité.', tabs: ['Utilisateurs', 'Rôles', 'Permissions', 'API', 'Sécurité', 'Logs'] },
  { key: 'settings', label: 'Paramètres', route: '/settings', icon: ICONS.settings, apiPrefix: 'settings', description: 'Société, branches, devise, langue FR/AR RTL et thème.', tabs: ['Société', 'Branches', 'Devise & langue', 'Thème', 'Notifications'] },
  { key: 'routes', label: 'Routes & Architecture', route: '/routes', icon: ICONS.routes, apiPrefix: '', description: 'Cartographie complète API Gateway, NestJS, Kafka, Supabase et Docker/K8s.', tabs: ['API Gateway', 'NestJS', 'Kafka Events', 'Supabase', 'Infrastructure'] },
];

type ToastItem = { id: string; message: string; tone: 'teal' | 'green' | 'amber' | 'red' };

export default function App() {
  const [active, setActive] = useState<ModuleKey>('dashboard');
  const [tab, setTab] = useState(0);
  const [dark, setDark] = useState(false);
  const [locale, setLocale] = useState<'fr' | 'ar' | 'en'>('fr');
  const [backendLive, setBackendLive] = useState(false);

  // Active Tenant / Branch / Warehouse context
  const [franchiseId, setFranchiseId] = useState(FRANCHISES[0].id);
  const [branchId, setBranchId] = useState(BRANCHES[0].id);
  const [warehouseId, setWarehouseId] = useState(WAREHOUSES[0].id);

  // Global interactive state shared across modules
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [entries, setEntries] = useState<JournalEntryItem[]>(INITIAL_JOURNAL_ENTRIES);
  const [invoices, setInvoices] = useState<InvoiceItem[]>(INITIAL_INVOICES);
  const [realtimeEvents, setRealtimeEvents] = useState<RealtimeEventItem[]>(INITIAL_REALTIME_EVENTS);
  const [traces, setTraces] = useState<ApiTrace[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Live revenue & ticket counters updated by POS sales
  const [revenueBonus, setRevenueBonus] = useState(0);
  const [ticketBonus, setTicketBonus] = useState(0);

  // Search & Modals
  const [globalQuery, setGlobalQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickActionOpen, setQuickActionOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('y.elamrani@kessef.ma');
  const [loginPassword, setLoginPassword] = useState('kessef-2026');
  const [currentUser, setCurrentUser] = useState({ name: 'Youssef El Amrani', role: 'Directeur Exécutif' });

  const currentModule = useMemo(() => MODULES.find((m) => m.key === active) ?? MODULES[0], [active]);
  const currentWarehouseName = useMemo(() => WAREHOUSES.find((w) => w.id === warehouseId)?.name ?? 'Casablanca', [warehouseId]);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'teal') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [{ id, message, tone }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  useEffect(() => {
    localStorage.setItem('kessef.tenantId', franchiseId);
    localStorage.setItem('kessef.branchId', branchId);
    localStorage.setItem('kessef.warehouseId', warehouseId);
    localStorage.setItem('kessef.locale', locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-US' : 'fr-MA');
  }, [franchiseId, branchId, warehouseId, locale]);

  useEffect(() => {
    const unsub = subscribeApiTraces((trace) => {
      setTraces((prev) => [trace, ...prev].slice(0, 30));
      if (trace.kafkaTopic) {
        setRealtimeEvents((prev) => [
          {
            id: `ev-${Date.now()}`,
            title: `${trace.method} ${trace.endpoint.replace('/api/v1', '')}`,
            topic: trace.kafkaTopic!,
            time: "à l'instant",
            sev: trace.mode === 'live' ? 'success' : 'ai',
          },
          ...prev,
        ]);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    fetch('/health')
      .then((res) => setBackendLive(res.ok))
      .catch(() => setBackendLive(false));
  }, []);

  const selectModule = useCallback((k: ModuleKey, targetTab = 0) => {
    setActive(k);
    setTab(targetTab);
  }, []);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const prodMatches = products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q))
      .slice(0, 4)
      .map((p) => ({ label: `${p.name} (${p.sku})`, meta: `Inventaire • ${p.price.toFixed(2)} MAD`, action: () => selectModule('inventaire', 0) }));
    const invMatches = invoices
      .filter((i) => i.number.toLowerCase().includes(q) || i.customer.toLowerCase().includes(q))
      .slice(0, 3)
      .map((i) => ({ label: `${i.number} — ${i.customer}`, meta: `Fiscalité • ${i.ttc.toLocaleString('fr-FR')} MAD`, action: () => selectModule('fiscalite', 2) }));
    const modMatches = MODULES.filter((m) => m.label.toLowerCase().includes(q))
      .slice(0, 3)
      .map((m) => ({ label: m.label, meta: `Module • ${m.route}`, action: () => selectModule(m.key, 0) }));
    return [...prodMatches, ...invMatches, ...modMatches];
  }, [globalQuery, products, invoices, selectModule]);

  const handleSyncAll = async () => {
    const res = await executeApi('POST', '/api/v1/wms/sync', () => wmsApi.syncWithPCM(), { status: 'synced' }, 'sync.wms-pcm.completed');
    notify(`Synchronisation WMS ↔ PCM ↔ Kafka terminée (${res.mode === 'live' ? 'NestJS Live' : 'Simulation'}).`, 'green');
  };

  const handleExportReport = () => {
    const csvRows = [
      ['SKU', 'Désignation', 'Stock', 'Prix_MAD', 'Entrepôt'].join(';'),
      ...products.map((p) => [p.sku, p.name, p.stock, p.price, p.warehouse].join(';')),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kessef-rapport-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Rapport CSV exporté avec succès.', 'teal');
  };

  const handlePosSaleCompleted = (soldItems: { sku: string; qty: number }[], total: number) => {
    setRevenueBonus((r) => r + total);
    setTicketBonus((t) => t + 1);
    setProducts((prev) =>
      prev.map((p) => {
        const hit = soldItems.find((s) => s.sku === p.sku);
        return hit ? { ...p, stock: Math.max(0, p.stock - hit.qty) } : p;
      }),
    );
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await executeApi(
      'POST',
      '/api/v1/auth/login',
      () => authApi.login({ email: loginEmail, password: loginPassword }),
      { accessToken: 'demo-jwt-token', user: { email: loginEmail, role: 'Directeur Exécutif' } },
    );
    const token = (res.data as { accessToken?: string })?.accessToken ?? 'demo-jwt-token';
    localStorage.setItem('kessef.jwt', token);
    setCurrentUser({ name: loginEmail.split('@')[0], role: 'Directeur Exécutif' });
    setAuthModalOpen(false);
    notify(`Authentifié JWT (${res.mode === 'live' ? 'Backend NestJS' : 'Session locale'}).`, 'green');
  };

  return (
    <div
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`min-h-screen transition-colors duration-300 selection:bg-[#1FA7A0] selection:text-white ${
        dark ? 'bg-slate-950 text-slate-100' : 'bg-[#F7F8F5] text-[#1D2939]'
      }`}
    >
      {/* Ambient gradient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className={`absolute -left-32 top-8 h-[28rem] w-[28rem] rounded-full blur-[100px] ${dark ? 'bg-teal-900/25' : 'bg-[#E8F7F6] opacity-80'}`} />
        <div className={`absolute right-0 top-32 h-[32rem] w-[32rem] rounded-full blur-[120px] ${dark ? 'bg-amber-900/15' : 'bg-amber-100/40'}`} />
        <div className={`absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full blur-[100px] ${dark ? 'bg-violet-900/20' : 'bg-violet-100/40'}`} />
      </div>

      {/* TOP NAVBAR — 80px */}
      <header
        className={`sticky top-0 z-50 flex h-20 items-center border-b px-3 backdrop-blur-2xl sm:px-5 ${
          dark ? 'border-slate-800 bg-slate-900/85 shadow-xl' : 'border-white/60 bg-white/80 shadow-[0_12px_48px_rgba(29,41,57,0.08)]'
        }`}
      >
        <div className="mx-auto flex h-full w-full max-w-[1920px] items-center gap-2.5">
          {/* Logo */}
          <button
            onClick={() => selectModule('dashboard', 0)}
            className={`flex items-center gap-2.5 rounded-[24px] px-3.5 py-2 shadow-sm ${dark ? 'bg-slate-800' : 'bg-white/95'}`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#1FA7A0] to-[#178F89] text-base font-black text-white shadow-lg">
              K
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-[13px] font-black tracking-tight">KESSEF</p>
              <p className="text-[9px] font-bold uppercase tracking-[.2em] text-slate-400">Enterprise</p>
            </div>
          </button>

          {/* Selectors: Franchise / Magasin / Entrepôt */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <select
              value={franchiseId}
              onChange={(e) => {
                setFranchiseId(e.target.value);
                notify('Franchise active mise à jour.', 'teal');
              }}
              aria-label="Sélecteur franchise"
              className="rounded-full bg-[#E8F7F6] px-3 py-2 text-[11px] font-extrabold text-[#1FA7A0] outline-none"
            >
              {FRANCHISES.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
            <select
              value={branchId}
              onChange={(e) => {
                setBranchId(e.target.value);
                notify('Magasin actif mis à jour.', 'teal');
              }}
              aria-label="Sélecteur magasin"
              className="rounded-full bg-white px-3 py-2 text-[11px] font-bold text-slate-600 shadow-sm outline-none"
            >
              {BRANCHES.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <select
              value={warehouseId}
              onChange={(e) => {
                setWarehouseId(e.target.value);
                notify('Entrepôt actif mis à jour.', 'teal');
              }}
              aria-label="Sélecteur entrepôt"
              className="hidden rounded-full bg-white px-3 py-2 text-[11px] font-bold text-slate-600 shadow-sm outline-none xl:block"
            >
              {WAREHOUSES.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>

          {/* Global Search */}
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Icon path={ICONS.search} className="h-4 w-4" />
            </span>
            <input
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              className="h-11 w-full rounded-full border border-slate-200/70 bg-white/90 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1FA7A0] focus:ring-4 focus:ring-teal-100/60"
              placeholder="Rechercher produit, facture, client, commande..."
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-13 z-50 rounded-2xl border border-slate-100 bg-white p-2 text-slate-900 shadow-2xl">
                {searchResults.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      r.action();
                      setGlobalQuery('');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs hover:bg-[#E8F7F6]"
                  >
                    <span className="font-extrabold">{r.label}</span>
                    <span className="font-semibold text-slate-400">{r.meta}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="hidden items-center gap-1.5 md:flex">
            {[
              { label: 'Scanner PDA', icon: ICONS.scan, action: () => selectModule('wms', 7) },
              { label: 'Assistant IA', icon: ICONS.ia, action: () => selectModule('ia', 0) },
              { label: 'Notifications', icon: ICONS.bell, badge: true, action: () => setNotifOpen(true) },
              { label: 'Synchronisation', icon: ICONS.sync, action: handleSyncAll },
              { label: 'Rapports', icon: ICONS.report, action: handleExportReport },
              { label: 'Alertes critiques', icon: ICONS.alert, badge: true, action: () => selectModule('inventaire', 5) },
              { label: 'Tickets SAV', icon: ICONS.ticket, action: () => selectModule('crm', 3) },
            ].map((q) => (
              <button
                key={q.label}
                onClick={q.action}
                title={q.label}
                aria-label={q.label}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:-translate-y-0.5 hover:text-[#1FA7A0]"
              >
                <Icon path={q.icon} className="h-4 w-4" />
                {q.badge && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />}
              </button>
            ))}
          </div>

          {/* Dark toggle + FR/AR */}
          <button
            onClick={() => setDark((d) => !d)}
            aria-label="Mode sombre"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm xl:flex"
          >
            <Icon path={dark ? ICONS.sun : ICONS.moon} className="h-4 w-4" />
          </button>
          <button
            onClick={() => setLocale((l) => (l === 'fr' ? 'ar' : l === 'ar' ? 'en' : 'fr'))}
            className="hidden h-10 rounded-full bg-white px-3 text-[11px] font-extrabold text-slate-700 shadow-sm xl:block"
          >
            {locale.toUpperCase()}
          </button>

          {/* User Profile */}
          <button
            onClick={() => setAuthModalOpen(true)}
            className="flex items-center gap-2.5 rounded-[20px] bg-white px-3 py-1.5 text-left text-slate-900 shadow-sm transition hover:shadow-md"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#1FA7A0] to-[#178F89] text-[11px] font-black text-white">
              YE
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="text-[12px] font-extrabold">{currentUser.name}</p>
              <p className="text-[10px] font-bold text-slate-400">{currentUser.role}</p>
            </div>
          </button>
        </div>
      </header>

      {/* FLOATING ROUNDED SIDEBAR */}
      <aside
        className={`fixed top-[5.5rem] z-40 hidden h-[calc(100vh-6.5rem)] w-[72px] flex-col items-center rounded-[28px] border py-3 backdrop-blur-2xl lg:flex ${
          locale === 'ar' ? 'right-3' : 'left-3'
        } ${dark ? 'border-slate-700 bg-slate-900/85' : 'border-white/60 bg-white/85 shadow-[0_20px_64px_rgba(29,41,57,0.12)]'}`}
      >
        <nav className="flex flex-1 flex-col items-center gap-1 overflow-y-auto px-1.5" aria-label="Menu principal">
          {MODULES.map((m) => (
            <button
              key={m.key}
              onClick={() => selectModule(m.key, 0)}
              className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-200 ${
                active === m.key
                  ? 'bg-gradient-to-br from-[#1FA7A0] to-[#178F89] text-white shadow-lg'
                  : 'text-slate-400 hover:bg-[#E8F7F6] hover:text-[#1FA7A0]'
              }`}
              aria-label={m.label}
            >
              <Icon path={m.icon} className="h-5 w-5" />
              <span
                className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-xl bg-slate-900 px-3 py-2 text-[11px] font-bold text-white opacity-0 shadow-xl transition group-hover:opacity-100 ${
                  locale === 'ar' ? 'right-14' : 'left-14'
                }`}
              >
                {m.label}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className={`relative mx-auto max-w-[1920px] px-3 py-5 sm:px-5 ${locale === 'ar' ? 'lg:pr-[6rem] lg:pl-5' : 'lg:pl-[6rem] lg:pr-5'}`}>
        {/* Mobile Nav */}
        <nav className="mb-4 flex gap-1.5 overflow-x-auto rounded-full bg-white/60 p-1.5 shadow-inner lg:hidden" aria-label="Modules">
          {MODULES.map((m) => (
            <button
              key={m.key}
              onClick={() => selectModule(m.key, 0)}
              className={`flex min-w-fit items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-extrabold ${
                active === m.key ? 'bg-[#1FA7A0] text-white shadow' : 'bg-white text-slate-600'
              }`}
            >
              <Icon path={m.icon} className="h-3.5 w-3.5" />
              {m.label}
            </button>
          ))}
        </nav>

        {/* Breadcrumb & Live Status */}
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] font-extrabold text-slate-400">
          <span>KESSEF Enterprise</span>
          <span>/</span>
          <span>{currentModule.route}</span>
          {currentModule.apiPrefix && (
            <>
              <span>→</span>
              <span className="text-[#1FA7A0]">/api/v1/{currentModule.apiPrefix}</span>
            </>
          )}
          <span className="ml-auto flex items-center gap-2">
            <Badge tone={backendLive ? 'green' : 'teal'}>
              {backendLive ? '● Backend NestJS connecté' : '● Temps réel actif (Mode Démo + API prête)'}
            </Badge>
          </span>
        </div>

        {/* Module Sub-Tabs */}
        {currentModule.tabs.length > 1 && (
          <div className="mb-5 flex flex-wrap gap-1.5">
            {currentModule.tabs.map((t, i) => (
              <button
                key={t}
                onClick={() => setTab(i)}
                className={`rounded-full px-4 py-2 text-[11px] font-extrabold transition ${
                  tab === i ? 'bg-[#1FA7A0] text-white shadow-lg shadow-teal-200/50' : 'bg-white text-slate-600 shadow-sm hover:text-[#1FA7A0]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {/* Active Module Workspace */}
        {active === 'dashboard' && (
          <DashboardView
            dark={dark}
            tab={tab}
            zones={INITIAL_ZONES}
            warehouseName={currentWarehouseName}
            realtimeEvents={realtimeEvents}
            revenueBonus={revenueBonus}
            ticketBonus={ticketBonus}
            onNavigate={(key) => selectModule(key, 0)}
            onOpenNewAction={() => setQuickActionOpen(true)}
            onExportReport={handleExportReport}
          />
        )}
        {active === 'comptabilite' && <AccountingView dark={dark} tab={tab} entries={entries} setEntries={setEntries} onNotify={notify} />}
        {active === 'fiscalite' && <FiscalView dark={dark} tab={tab} invoices={invoices} setInvoices={setInvoices} onNotify={notify} />}
        {active === 'inventaire' && <InventoryView dark={dark} tab={tab} products={products} setProducts={setProducts} onNotify={notify} />}
        {active === 'wms' && <WmsView dark={dark} tab={tab} zones={INITIAL_ZONES} warehouseName={currentWarehouseName} onNotify={notify} />}
        {active === 'pos' && <PosView dark={dark} tab={tab} products={products} onSaleCompleted={handlePosSaleCompleted} onNotify={notify} />}
        {active === 'crm' && <CrmView dark={dark} tab={tab} onNotify={notify} />}
        {active === 'achats' && <ProcurementView dark={dark} tab={tab} onNotify={notify} />}
        {active === 'rh' && <HrView dark={dark} tab={tab} onNotify={notify} />}
        {active === 'ia' && <AiView dark={dark} tab={tab} onNotify={notify} />}
        {active === 'analytics' && <AnalyticsView dark={dark} tab={tab} />}
        {active === 'admin' && <AdminView dark={dark} tab={tab} traces={traces} onNotify={notify} />}
        {active === 'settings' && <SettingsView tab={tab} locale={locale} setLocale={setLocale} dark={dark} setDark={setDark} onNotify={notify} />}
        {active === 'routes' && <RoutesArchitectureView dark={dark} tab={tab} />}

        {/* Footer */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-white/60 px-5 py-4 text-[11px] font-bold text-slate-400">
          <p>© 2026 KESSEF Enterprise v1.1.3 — NexoriaIntelligence — ERP/WMS/POS Hypermarché Marocain</p>
          <div className="flex flex-wrap items-center gap-3">
            <span>NestJS</span>
            <span>Express Gateway</span>
            <span>PostgreSQL 14</span>
            <span>Redis 7</span>
            <span>Kafka 3</span>
            <span>Supabase</span>
            <span>Elasticsearch 8</span>
          </div>
        </footer>
      </main>

      {/* TOAST STACK */}
      <div className="fixed bottom-5 right-5 z-[110] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-2xl px-4 py-3 text-xs font-extrabold text-white shadow-xl ${
              t.tone === 'green' ? 'bg-emerald-600' : t.tone === 'amber' ? 'bg-amber-500' : t.tone === 'red' ? 'bg-red-600' : 'bg-[#1FA7A0]'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>

      {/* NOTIFICATIONS MODAL */}
      <Modal open={notifOpen} title="Centre de notifications temps réel" subtitle="Flux Kafka + Supabase Realtime" onClose={() => setNotifOpen(false)}>
        <div className="space-y-2.5">
          {realtimeEvents.slice(0, 6).map((e) => (
            <div key={e.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3.5 text-xs">
              <div>
                <p className="font-black text-slate-800">{e.title}</p>
                <p className="text-[11px] text-slate-400">{e.topic} • {e.time}</p>
              </div>
              <Badge tone="teal">Reçu</Badge>
            </div>
          ))}
        </div>
      </Modal>

      {/* QUICK ACTION MODAL */}
      <Modal open={quickActionOpen} title="Nouvelle action rapide" subtitle="Créer une opération ERP / WMS / POS" onClose={() => setQuickActionOpen(false)}>
        <div className="grid grid-cols-2 gap-3">
          {[
            ['Ouvrir Caisse POS', () => selectModule('pos', 0)],
            ['Créer Écriture PCG', () => selectModule('comptabilite', 1)],
            ['Émettre Facture DGI', () => selectModule('fiscalite', 2)],
            ['Ajouter Produit Stock', () => selectModule('inventaire', 0)],
            ['Scanner PDA Zebra', () => selectModule('wms', 7)],
            ['Analyse IA Brain', () => selectModule('ia', 0)],
          ].map(([label, fn]) => (
            <button
              key={String(label)}
              onClick={() => {
                (fn as () => void)();
                setQuickActionOpen(false);
              }}
              className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left text-xs font-black text-slate-800 transition hover:bg-[#1FA7A0] hover:text-white"
            >
              {label as string}
            </button>
          ))}
        </div>
      </Modal>

      {/* JWT AUTH / PROFILE MODAL */}
      <Modal open={authModalOpen} title="Session Utilisateur & Connexion JWT" subtitle="POST /api/v1/auth/login" onClose={() => setAuthModalOpen(false)}>
        <form onSubmit={handleLoginSubmit} className="space-y-3">
          <label className="block text-xs font-bold text-slate-600">
            Email
            <input value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" required />
          </label>
          <label className="block text-xs font-bold text-slate-600">
            Mot de passe
            <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" required />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAuthModalOpen(false)} className="rounded-full bg-slate-100 px-4 py-2 text-xs font-extrabold text-slate-600">
              Fermer
            </button>
            <button type="submit" className="rounded-full bg-[#1FA7A0] px-5 py-2 text-xs font-extrabold text-white">
              Authentifier JWT
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
