import { useState } from 'react';
import { Badge, GlassCard, Modal } from '../components/ui/SharedUI';

export function CrmView({
  tab,
  onNotify,
  dark,
}: {
  tab: number;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [customers, setCustomers] = useState([
    { id: 'CL-101', name: 'Nadia Benali', phone: '+212 661-428910', ice: 'Particulier', ifNum: '—', city: 'Casablanca', points: 2450, totalSpent: 48200, tier: 'Gold' },
    { id: 'CL-102', name: 'Hôtel Atlas Palace SARL', phone: '+212 524-889120', ice: '001827364000019', ifNum: '40281911', city: 'Marrakech', points: 14800, totalSpent: 412900, tier: 'VIP B2B' },
    { id: 'CL-103', name: 'Karim Tazi', phone: '+212 662-119044', ice: 'Particulier', ifNum: '—', city: 'Rabat', points: 890, totalSpent: 12450, tier: 'Silver' },
  ]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '+212 6', ice: '001', ifNum: '', city: 'Casablanca' });
  const [tickets, setTickets] = useState([
    { id: 'SAV-412', customer: 'Hôtel Atlas Palace SARL', subject: 'Livraison palette boissons retardée 2h', priority: 'Urgent', status: 'Ouvert' },
    { id: 'SAV-411', customer: 'Nadia Benali', subject: 'Crédit points fidélité manquant', priority: 'Normal', status: 'Résolu' },
  ]);

  return (
    <div className="space-y-4">
      {tab === 0 && (
        <GlassCard dark={dark} className="overflow-hidden" hover={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h3 className="text-[15px] font-black">Clients CRM & Identification fiscale (ICE / IF)</h3>
              <p className="text-[12px] font-semibold text-slate-400">GET /api/v1/crm/customers</p>
            </div>
            <button onClick={() => setModal(true)} className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white">
              + Nouveau client
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Client</th>
                  <th className="px-4 py-3 font-extrabold">Téléphone</th>
                  <th className="px-4 py-3 font-extrabold">ICE</th>
                  <th className="px-4 py-3 font-extrabold">IF</th>
                  <th className="px-4 py-3 font-extrabold">Ville</th>
                  <th className="px-4 py-3 font-extrabold">Fidélité</th>
                  <th className="px-4 py-3 text-right font-extrabold">Historique achats</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-black">{c.name}</td>
                    <td className="px-4 py-3">{c.phone}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">{c.ice}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">{c.ifNum}</td>
                    <td className="px-4 py-3">{c.city}</td>
                    <td className="px-4 py-3"><Badge tone="teal">{c.tier} • {c.points} pts</Badge></td>
                    <td className="px-4 py-3 text-right font-black tabular-nums">{c.totalSpent.toLocaleString('fr-FR')} MAD</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {tab === 1 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Programme Fidélité KESSEF Club</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {customers.map((c) => (
              <div key={c.id} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <Badge tone="purple">{c.tier}</Badge>
                <p className="mt-2 text-sm font-black">{c.name}</p>
                <p className="mt-1 text-2xl font-black text-[#1FA7A0]">{c.points.toLocaleString('fr-FR')} pts</p>
                <button
                  onClick={() => {
                    setCustomers((prev) => prev.map((x) => (x.id === c.id ? { ...x, points: x.points + 250 } : x)));
                    onNotify(`+250 points bonus attribués à ${c.name}.`, 'green');
                  }}
                  className="mt-3 rounded-full bg-[#E8F7F6] px-3 py-1.5 text-xs font-extrabold text-[#1FA7A0]"
                >
                  +250 pts bonus
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 2 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Campagnes Omnicanal (SMS / WhatsApp / Email)</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ['Promo Ramadan Anticipée', '42 800 clients ciblés • Taux ouverture 38%'],
              ['Réactivation Panier Moyen > 500 MAD', '8 400 clients VIP • Coupon -50 MAD'],
            ].map(([name, meta]) => (
              <div key={name} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black">{name}</p>
                  <p className="text-xs text-slate-500">{meta}</p>
                </div>
                <button onClick={() => onNotify(`Campagne "${name}" déclenchée.`, 'teal')} className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white">
                  Lancer
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 3 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Tickets Support SAV</h3>
          <div className="mt-4 space-y-2.5">
            {tickets.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black text-[#1FA7A0]">{t.id} — {t.customer}</p>
                  <p className="text-xs text-slate-600">{t.subject}</p>
                </div>
                {t.status === 'Résolu' ? (
                  <Badge tone="green">Résolu</Badge>
                ) : (
                  <button
                    onClick={() => {
                      setTickets((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: 'Résolu' } : x)));
                      onNotify(`Ticket ${t.id} clôturé.`, 'green');
                    }}
                    className="rounded-full bg-[#1FA7A0] px-3.5 py-1.5 text-xs font-extrabold text-white"
                  >
                    Marquer résolu
                  </button>
                )}
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <Modal open={modal} title="Ajouter un client CRM" onClose={() => setModal(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCustomers((prev) => [
              { id: `CL-${104 + prev.length}`, name: form.name, phone: form.phone, ice: form.ice, ifNum: form.ifNum || '—', city: form.city, points: 100, totalSpent: 0, tier: 'Silver' },
              ...prev,
            ]);
            setModal(false);
            onNotify(`Client ${form.name} créé.`, 'green');
          }}
          className="grid gap-3 sm:grid-cols-2"
        >
          <input placeholder="Nom / Raison sociale" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" required />
          <input placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" required />
          <input placeholder="ICE" value={form.ice} onChange={(e) => setForm({ ...form, ice: e.target.value })} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
          <input placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="submit" className="rounded-full bg-[#1FA7A0] px-5 py-2 text-xs font-extrabold text-white">Enregistrer</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function ProcurementView({
  tab,
  onNotify,
  dark,
}: {
  tab: number;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [orders, setOrders] = useState([
    { id: 'BC-2026-310', supplier: 'Centrale Laitière Jaouda', items: 'Lait UHT 1L × 1200', total: '7 440 MAD', status: 'Envoyée' },
    { id: 'BC-2026-311', supplier: 'Atlas Drinks (Sidi Ali)', items: 'Eau 1.5L × 2400', total: '8 160 MAD', status: 'Réceptionnée' },
  ]);

  return (
    <div className="space-y-4">
      {tab === 0 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Fournisseurs référencés — Centrale d'achats</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['Centrale Laitière Jaouda', 'Produits frais • Délai 24h • Note 98%'],
              ['Atlas Drinks (Sidi Ali)', 'Boissons • Délai 48h • Note 95%'],
              ['Casa Chimie Pro', 'Hygiène • Délai 72h • Note 91%'],
            ].map(([name, meta]) => (
              <div key={name} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <p className="text-sm font-black">{name}</p>
                <p className="mt-1 text-xs text-slate-500">{meta}</p>
                <button
                  onClick={() => {
                    const id = `BC-2026-${312 + orders.length}`;
                    setOrders((prev) => [{ id, supplier: name, items: 'Réapprovisionnement standard', total: '14 500 MAD', status: 'Envoyée' }, ...prev]);
                    onNotify(`Bon de commande ${id} créé pour ${name}.`, 'green');
                  }}
                  className="mt-3 rounded-full bg-[#E8F7F6] px-3.5 py-1.5 text-xs font-extrabold text-[#1FA7A0]"
                >
                  + Commander
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 1 || tab === 0) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Commandes fournisseurs (GET /api/v1/procurement/orders)</h3>
          <div className="mt-4 space-y-2.5">
            {orders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black text-[#1FA7A0]">{o.id} — {o.supplier}</p>
                  <p className="text-xs text-slate-500">{o.items} • {o.total}</p>
                </div>
                {o.status === 'Réceptionnée' ? (
                  <Badge tone="green">Réceptionnée</Badge>
                ) : (
                  <button
                    onClick={() => {
                      setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, status: 'Réceptionnée' } : x)));
                      onNotify(`Commande ${o.id} marquée réceptionnée en entrepôt.`, 'teal');
                    }}
                    className="rounded-full bg-[#1FA7A0] px-3.5 py-1.5 text-xs font-extrabold text-white"
                  >
                    Réceptionner
                  </button>
                )}
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 2 || tab === 3) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">{tab === 2 ? 'Réceptions marchandises & écarts BL' : 'Contrats cadres & remises de fin d’année (RFA)'}</h3>
          <p className="mt-2 text-xs font-semibold text-slate-500">Suivi automatique des RFA fournisseurs (+3,5% sur volume annuel) et conformité délais.</p>
        </GlassCard>
      )}
    </div>
  );
}

export function HrView({
  tab,
  onNotify,
  dark,
}: {
  tab: number;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const employees = [
    { id: 'EMP-01', name: 'Amina Lahlou', role: 'Chef de Caisse', branch: 'Casablanca', gross: 9500, status: 'Présente' },
    { id: 'EMP-02', name: 'Karim Bennani', role: 'Chef d’équipe WMS', branch: 'Casablanca', gross: 12800, status: 'Présent' },
    { id: 'EMP-03', name: 'Salma Mourad', role: 'Comptable PCG', branch: 'Siège Casa', gross: 14500, status: 'En congé' },
  ];

  const [leaves, setLeaves] = useState([
    { id: 'CG-21', employee: 'Salma Mourad', period: '18/01 → 22/01/2026', days: 5, status: 'En attente' },
    { id: 'CG-22', employee: 'Omar Tazi', period: '02/02 → 06/02/2026', days: 5, status: 'Approuvé' },
  ]);

  return (
    <div className="space-y-4">
      {(tab === 0 || tab === 1) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">{tab === 0 ? 'Effectifs & Contrats Maroc' : 'Pointage & Présence temps réel'}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {employees.map((e) => (
              <div key={e.id} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <Badge tone={e.status === 'En congé' ? 'amber' : 'green'}>{e.status}</Badge>
                <p className="mt-2 text-sm font-black">{e.name}</p>
                <p className="text-xs text-slate-500">{e.role} • {e.branch}</p>
                <p className="mt-2 text-xs font-black text-[#1FA7A0]">Salaire brut : {e.gross.toLocaleString('fr-FR')} MAD</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 2 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-black">Paie Marocaine (CNSS 4,48% • AMO 2,26% • IR)</h3>
              <p className="text-[12px] font-semibold text-slate-400">Calcul automatique des bulletins et virement masse salariale</p>
            </div>
            <button onClick={() => onNotify('Bulletins de paie janvier 2026 générés et transmis en comptabilité (6171).', 'green')} className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white">
              Générer paie du mois
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Employé</th>
                  <th className="px-4 py-3 text-right font-extrabold">Brut</th>
                  <th className="px-4 py-3 text-right font-extrabold">CNSS + AMO</th>
                  <th className="px-4 py-3 text-right font-extrabold">IR</th>
                  <th className="px-4 py-3 text-right font-extrabold">Net à payer</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => {
                  const cnssAmo = Math.round(e.gross * 0.0674);
                  const ir = Math.round(Math.max(0, (e.gross - cnssAmo - 2500) * 0.14));
                  const net = e.gross - cnssAmo - ir;
                  return (
                    <tr key={e.id} className="border-t border-slate-100">
                      <td className="px-4 py-3 font-black">{e.name}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{e.gross.toLocaleString('fr-FR')} MAD</td>
                      <td className="px-4 py-3 text-right tabular-nums text-amber-600">{cnssAmo.toLocaleString('fr-FR')} MAD</td>
                      <td className="px-4 py-3 text-right tabular-nums text-red-500">{ir.toLocaleString('fr-FR')} MAD</td>
                      <td className="px-4 py-3 text-right tabular-nums font-black text-emerald-600">{net.toLocaleString('fr-FR')} MAD</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {tab === 3 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Demandes de congés</h3>
          <div className="mt-4 space-y-2.5">
            {leaves.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black">{l.employee} ({l.days} jours)</p>
                  <p className="text-xs text-slate-500">{l.period}</p>
                </div>
                {l.status === 'Approuvé' ? (
                  <Badge tone="green">Approuvé</Badge>
                ) : (
                  <button
                    onClick={() => {
                      setLeaves((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: 'Approuvé' } : x)));
                      onNotify(`Congé de ${l.employee} approuvé.`, 'green');
                    }}
                    className="rounded-full bg-[#1FA7A0] px-3.5 py-1.5 text-xs font-extrabold text-white"
                  >
                    Approuver
                  </button>
                )}
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
