import { useState } from 'react';
import { adminApi, aiApi } from '../api';
import { Badge, GlassCard, Modal, type Tone } from '../components/ui/SharedUI';
import { executeApi, type ApiTrace } from '../services/apiBridge';

export function AiView({
  tab,
  onNotify,
  dark,
}: {
  tab: number;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [models, setModels] = useState([
    { id: 'demand-forecast-v1', name: 'Prévision Demande Retail (30j)', status: 'Actif', accuracy: 92, lastTrained: '2026-01-15' },
    { id: 'anomaly-detect-v1', name: 'Détection Anomalies Fiscales & POS', status: 'Actif', accuracy: 88, lastTrained: '2026-01-14' },
    { id: 'pricing-opt-v1', name: 'Optimisation Marges & Réappro WMS', status: 'Actif', accuracy: 85, lastTrained: '2026-01-12' },
  ]);
  const [analysisPrompt, setAnalysisPrompt] = useState('Boissons & Produits frais — Weekend +35%');
  const [analysisOutput, setAnalysisOutput] = useState<string | null>(null);

  const insights = [
    { title: 'Rupture de stock imminente', detail: 'SKU-4588 (Lait UHT 1L) — rupture prévue dans 2h30 au rythme actuel. Commander 500 unités.', conf: 94, urg: 'Critique', tone: 'red' as Tone, ep: 'GET /api/v1/ai/predictions?model=stock' },
    { title: 'Anomalie fiscale détectée', detail: 'Écart de 2,3% entre TVA déclarée et collectée Q4-2025. Vérifier les écritures 4455.', conf: 87, urg: 'Urgent', tone: 'amber' as Tone, ep: 'GET /api/v1/ai/anomalies' },
    { title: 'Optimisation logistique WMS', detail: 'Réorganisation des pick-lists réduit le temps moyen de préparation de 18% à Casablanca.', conf: 91, urg: 'Action', tone: 'green' as Tone, ep: 'GET /api/v1/ai/recommendations' },
    { title: 'Prévision demande Boissons', detail: 'Pic de ventes +35% prévu ce weekend selon météo et historique multi-magasins.', conf: 78, urg: 'Prévoir achat', tone: 'purple' as Tone, ep: 'GET /api/v1/ai/insights' },
  ];

  const handleTrain = async (id: string) => {
    await executeApi('POST', `/api/v1/ai/models/${id}/train`, () => aiApi.trainModel(id), { id, status: 'training' }, 'ai.forecast.ready');
    setModels((prev) => prev.map((m) => (m.id === id ? { ...m, accuracy: Math.min(99, m.accuracy + 1), lastTrained: new Date().toISOString().slice(0, 10) } : m)));
    onNotify(`Modèle ${id} ré-entraîné avec succès (précision améliorée).`, 'green');
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeApi('POST', '/api/v1/ai/analyze', () => aiApi.analyzeData('demand', { query: analysisPrompt }), { ok: true }, 'ai.insight.generated');
    setAnalysisOutput(`KESSEF Brain : Pour "${analysisPrompt}", le modèle recommande +420 palettes sur Casablanca Nord et +180 sur Marrakech Sud (confiance 93%).`);
    onNotify('Analyse IA exécutée via /api/v1/ai/analyze.', 'teal');
  };

  return (
    <div className="space-y-4">
      <GlassCard dark={dark} className="border-violet-100/60 p-5" hover={false}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-black">Centre IA Opérationnelle — KESSEF Brain</h2>
            <p className="text-[12px] font-semibold text-slate-400">packages/ai-operational-brain • GET/POST /api/v1/ai/*</p>
          </div>
          <Badge tone="purple">Confiance globale 92%</Badge>
        </div>

        <form onSubmit={handleAnalyze} className="mb-5 flex flex-wrap gap-2">
          <input
            value={analysisPrompt}
            onChange={(e) => setAnalysisPrompt(e.target.value)}
            className="h-11 flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none focus:border-violet-500"
            placeholder="Poser une question ou lancer une simulation IA..."
          />
          <button type="submit" className="rounded-full bg-violet-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg">
            Lancer analyse IA
          </button>
        </form>
        {analysisOutput && <div className="mb-5 rounded-2xl bg-violet-50 p-4 text-xs font-bold text-violet-800">{analysisOutput}</div>}

        {tab !== 4 && (
          <div className="grid gap-3.5 md:grid-cols-2">
            {insights.map((i) => (
              <div key={i.title} className="rounded-[22px] border border-slate-100 bg-white p-5 text-slate-900 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-extrabold">{i.title}</p>
                  <Badge tone={i.tone}>{i.conf}%</Badge>
                </div>
                <p className="mt-2 text-[12px] font-semibold leading-5 text-slate-500">{i.detail}</p>
                <div className="mt-4 flex items-center justify-between text-[11px] font-extrabold">
                  <span className="text-slate-400">Urgence : {i.urg}</span>
                  <button onClick={() => onNotify(`Action IA "${i.title}" appliquée au workflow.`, 'green')} className="text-[#1FA7A0] hover:underline">
                    Exécuter action →
                  </button>
                </div>
                <p className="mt-2 rounded-lg bg-slate-50 px-2 py-1 text-[9px] font-bold text-slate-400">{i.ep}</p>
              </div>
            ))}
          </div>
        )}

        {(tab === 4 || tab === 0) && (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {models.map((m) => (
              <div key={m.id} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div className="flex items-center justify-between">
                  <Badge tone="green">{m.status}</Badge>
                  <span className="text-xs font-black text-violet-600">{m.accuracy}%</span>
                </div>
                <p className="mt-2 text-sm font-black">{m.name}</p>
                <p className="mt-1 text-[11px] text-slate-400">Entraîné le {m.lastTrained}</p>
                <button
                  onClick={() => handleTrain(m.id)}
                  className="mt-3 w-full rounded-xl bg-violet-50 py-2 text-xs font-extrabold text-violet-700 hover:bg-violet-600 hover:text-white"
                >
                  Ré-entraîner modèle
                </button>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}

export function AnalyticsView({ tab, dark }: { tab: number; dark?: boolean }) {
  const branches = [
    { name: 'Casablanca — Anfa', sales: 184500, margin: 33.4, rotation: 94, fill: 92 },
    { name: 'Rabat — Hay Riad', sales: 112300, margin: 32.1, rotation: 89, fill: 78 },
    { name: 'Marrakech — Guéliz', sales: 84200, margin: 34.0, rotation: 86, fill: 68 },
    { name: 'Tanger — Malabata', sales: 47540, margin: 30.8, rotation: 81, fill: 54 },
  ];

  return (
    <div className="space-y-4">
      <GlassCard dark={dark} className="p-5" hover={false}>
        <h3 className="text-[15px] font-black">
          {tab === 0 ? 'Performance Ventes par Magasin' : tab === 1 ? 'KPI Logistiques & Rotation Stock' : tab === 2 ? 'Analyse Financière & Marges' : 'Comparaison Multi-Franchises Maroc'}
        </h3>
        <p className="mb-4 text-[12px] font-semibold text-slate-400">GET /api/v1/analytics/*</p>
        <div className="space-y-3">
          {branches.map((b) => (
            <div key={b.name} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                <span>{b.name}</span>
                <span className="tabular-nums text-[#1FA7A0]">
                  {b.sales.toLocaleString('fr-FR')} MAD • Marge {b.margin}% • Rotation {b.rotation}%
                </span>
              </div>
              <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-[#1FA7A0] to-emerald-400" style={{ width: `${b.fill}%` }} />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

export function AdminView({
  tab,
  traces,
  onNotify,
  dark,
}: {
  tab: number;
  traces: ApiTrace[];
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [users, setUsers] = useState([
    { id: 'u-1', name: 'Youssef El Amrani', email: 'y.elamrani@kessef.ma', role: 'Directeur Exécutif', branch: 'Siège Casa', status: 'active' },
    { id: 'u-2', name: 'Salma Mourad', email: 's.mourad@kessef.ma', role: 'Chef Comptable PCG', branch: 'Siège Casa', status: 'active' },
    { id: 'u-3', name: 'Karim Bennani', email: 'k.bennani@kessef.ma', role: 'Responsable WMS', branch: 'Casablanca Nord', status: 'active' },
  ]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'Manager Magasin', branch: 'Casablanca' });
  const [perms, setPerms] = useState<Record<string, boolean>>({
    'dashboard.read': true,
    'accounting.write': true,
    'fiscal.submit': true,
    'inventory.manage': true,
    'wms.operate': true,
    'pos.checkout': true,
    'ai.execute': true,
    'admin.manage': false,
  });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = { id: `u-${Date.now()}`, ...form, status: 'active' };
    await executeApi('POST', '/api/v1/users', () => adminApi.createUser(u), u);
    setUsers((prev) => [u, ...prev]);
    setModal(false);
    setForm({ name: '', email: '', role: 'Manager Magasin', branch: 'Casablanca' });
    onNotify(`Utilisateur ${u.name} créé.`, 'green');
  };

  const handleDeleteUser = async (id: string, name: string) => {
    await executeApi('DELETE', `/api/v1/users/${id}`, () => adminApi.deleteUser(id), { ok: true });
    setUsers((prev) => prev.filter((u) => u.id !== id));
    onNotify(`Utilisateur ${name} supprimé.`, 'amber');
  };

  return (
    <div className="space-y-4">
      {(tab === 0 || tab === 1) && (
        <GlassCard dark={dark} className="overflow-hidden" hover={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h3 className="text-[15px] font-black">Utilisateurs & Rôles (GET/POST/PUT/DELETE /api/v1/users)</h3>
              <p className="text-[12px] font-semibold text-slate-400">Contrôle d’accès JWT + Tenant-ID</p>
            </div>
            <button onClick={() => setModal(true)} className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white">
              + Nouvel utilisateur
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Nom</th>
                  <th className="px-4 py-3 font-extrabold">Email</th>
                  <th className="px-4 py-3 font-extrabold">Rôle</th>
                  <th className="px-4 py-3 font-extrabold">Branche</th>
                  <th className="px-4 py-3 font-extrabold">Statut</th>
                  <th className="px-4 py-3 font-extrabold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-black">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3"><Badge tone="teal">{u.role}</Badge></td>
                    <td className="px-4 py-3">{u.branch}</td>
                    <td className="px-4 py-3"><Badge tone="green">Actif</Badge></td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDeleteUser(u.id, u.name)} className="text-xs font-extrabold text-red-500 hover:underline">
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {tab === 2 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Matrice RBAC Permissions</h3>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(perms).map(([key, enabled]) => (
              <button
                key={key}
                onClick={() => {
                  setPerms((prev) => ({ ...prev, [key]: !prev[key] }));
                  onNotify(`Permission ${key} ${!enabled ? 'activée' : 'désactivée'}.`, 'teal');
                }}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left text-xs font-extrabold ${
                  enabled ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800' : 'border-slate-200 bg-white text-slate-500'
                }`}
              >
                <span>{key}</span>
                <span>{enabled ? '✓ ON' : 'OFF'}</span>
              </button>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 3 || tab === 4 || tab === 5) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Journal API & Observabilité (Loki / Prometheus / Kafka)</h3>
          <p className="mb-4 text-[12px] font-semibold text-slate-400">Appels réseau exécutés en direct depuis le cockpit</p>
          <div className="space-y-2">
            {traces.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs font-bold text-slate-500">
                Effectuez une action (écriture, facture, vente POS, sync WMS, analyse IA) pour voir la trace API ici.
              </p>
            ) : (
              traces.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-4 py-2.5 text-xs text-slate-800">
                  <div className="flex items-center gap-2">
                    <Badge tone={t.mode === 'live' ? 'green' : 'teal'}>{t.method}</Badge>
                    <code className="font-bold">{t.endpoint}</code>
                    {t.kafkaTopic && <span className="rounded bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-600">{t.kafkaTopic}</span>}
                  </div>
                  <span className="text-[11px] font-bold text-slate-400">
                    {t.mode === 'live' ? 'NestJS Live' : 'Mode Démo'} • {t.durationMs}ms • {t.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      )}

      <Modal open={modal} title="Créer un utilisateur" subtitle="POST /api/v1/users" onClose={() => setModal(false)}>
        <form onSubmit={handleCreateUser} className="grid gap-3">
          <input placeholder="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" required />
          <input type="email" placeholder="Email professionnel" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" required />
          <input placeholder="Rôle" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" required />
          <div className="flex justify-end gap-2">
            <button type="submit" className="rounded-full bg-[#1FA7A0] px-5 py-2 text-xs font-extrabold text-white">Créer</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function SettingsView({
  tab,
  locale,
  setLocale,
  dark,
  setDark,
  onNotify,
}: {
  tab: number;
  locale: 'fr' | 'ar' | 'en';
  setLocale: (l: 'fr' | 'ar' | 'en') => void;
  dark: boolean;
  setDark: (d: boolean) => void;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
}) {
  const [company, setCompany] = useState({ name: 'KESSEF Hyper SA', ice: '001548921000045', ifNum: '40291820', rc: '384910 Casablanca', currency: 'MAD' });

  return (
    <GlassCard dark={dark} className="p-6" hover={false}>
      <h3 className="text-[16px] font-black">
        {tab === 0 ? 'Identité Société (ICE / IF / RC)' : tab === 1 ? 'Branches & Magasins' : tab === 2 ? 'Devise & Langue (FR / AR RTL / EN)' : tab === 3 ? 'Apparence & Mode Sombre' : 'Préférences Notifications'}
      </h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-400">
            Raison sociale
            <input value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900" />
          </label>
          <label className="block text-xs font-bold text-slate-400">
            ICE Maroc
            <input value={company.ice} onChange={(e) => setCompany({ ...company, ice: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-mono text-slate-900" />
          </label>
          <button onClick={() => onNotify('Paramètres société enregistrés.', 'green')} className="rounded-full bg-[#1FA7A0] px-5 py-2.5 text-xs font-extrabold text-white">
            Enregistrer
          </button>
        </div>
        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-400">Langue & Direction (Support RTL Arabe)</p>
          <div className="flex gap-2">
            {(['fr', 'ar', 'en'] as const).map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLocale(l);
                  onNotify(`Langue basculée sur ${l.toUpperCase()}${l === 'ar' ? ' (RTL activé)' : ''}.`, 'teal');
                }}
                className={`rounded-full px-4 py-2 text-xs font-black uppercase ${locale === l ? 'bg-[#1FA7A0] text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                {l === 'ar' ? 'AR (RTL)' : l}
              </button>
            ))}
          </div>
          <p className="pt-2 text-xs font-bold text-slate-400">Thème Cockpit</p>
          <button
            onClick={() => setDark(!dark)}
            className="rounded-full bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white"
          >
            {dark ? '☀ Passer en mode clair' : '☾ Activer mode sombre'}
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
