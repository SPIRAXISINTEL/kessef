import { useState } from 'react';
import { accountingApi } from '../api';
import { Badge, GlassCard, Modal } from '../components/ui/SharedUI';
import { PCG_CLASSES, type JournalEntryItem } from '../data/mockEnterpriseData';
import { executeApi } from '../services/apiBridge';

export function AccountingView({
  tab,
  entries,
  setEntries,
  onNotify,
  dark,
}: {
  tab: number;
  entries: JournalEntryItem[];
  setEntries: React.Dispatch<React.SetStateAction<JournalEntryItem[]>>;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    account: '6111',
    libelle: '',
    debit: '12500',
    credit: '12500',
    tva: '20%',
    currency: 'MAD',
    reference: 'REF-2026-',
    costCenter: 'CC-CASA-01',
    attachment: 'piece_comptable.pdf',
  });
  const [reconciledIds, setReconciledIds] = useState<string[]>(['rap-1']);

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const debit = Number(form.debit) || 0;
    const credit = Number(form.credit) || 0;
    if (Math.abs(debit - credit) > 0.01) {
      onNotify('Écriture déséquilibrée : Débit doit être égal au Crédit.', 'red');
      return;
    }
    const newEntry: JournalEntryItem = {
      id: `je-${Date.now()}`,
      num: `EC-${4525 + entries.length}`,
      date: new Date().toISOString().slice(0, 10),
      account: form.account,
      libelle: form.libelle || 'Écriture manuelle PCG',
      debit,
      credit,
      tva: form.tva,
      currency: form.currency,
      reference: form.reference,
      costCenter: form.costCenter,
      attachment: form.attachment,
      status: 'draft',
    };

    const res = await executeApi(
      'POST',
      '/api/v1/accounting/journal-entries',
      () =>
        accountingApi.createJournalEntry({
          date: newEntry.date,
          reference: newEntry.reference,
          libelle: newEntry.libelle,
          lines: [{ accountId: form.account, debit, credit, label: newEntry.libelle }],
        }),
      newEntry,
      'accounting.journal-entry.created',
    );

    setEntries((prev) => [newEntry, ...prev]);
    setModalOpen(false);
    setForm((f) => ({ ...f, libelle: '' }));
    onNotify(`Écriture ${newEntry.num} créée (${res.mode === 'live' ? 'API NestJS' : 'sync locale'}).`, 'green');
  };

  const handlePostEntry = async (entry: JournalEntryItem) => {
    await executeApi(
      'POST',
      `/api/v1/accounting/journal-entries/${entry.id}/post`,
      () => accountingApi.postJournalEntry(entry.id),
      { ...entry, status: 'posted' },
      'accounting.journal-entry.posted',
    );
    setEntries((prev) => prev.map((item) => (item.id === entry.id ? { ...item, status: 'posted' } : item)));
    onNotify(`Écriture ${entry.num} validée et postée au Grand Livre.`, 'teal');
  };

  const bankLines = [
    { id: 'rap-1', date: '2026-01-15', bank: 'Attijariwafa Bank — Casa', label: 'Virement TPE POS #3', amount: '+128 450 MAD', match: 'EC-4522' },
    { id: 'rap-2', date: '2026-01-16', bank: 'BMCE Bank of Africa', label: 'Prélèvement Jaouda BL-441', amount: '-48 200 MAD', match: 'EC-4521' },
    { id: 'rap-3', date: '2026-01-16', bank: 'Attijariwafa Bank — Casa', label: 'Commission CMI cartes', amount: '-1 420 MAD', match: 'À affecter' },
  ];

  const assets = [
    { code: 'IMM-001', label: 'Chambre froide industrielle 450m²', account: '2332', acqDate: '2024-03-10', gross: 980000, amort: 196000, net: 784000, rate: '10%' },
    { code: 'IMM-002', label: 'Flotte 6 camions frigorifiques', account: '2340', acqDate: '2025-01-05', gross: 2400000, amort: 480000, net: 1920000, rate: '20%' },
    { code: 'IMM-003', label: '24 Terminaux POS + PDA Zebra', account: '2355', acqDate: '2025-06-20', gross: 310000, amort: 51666, net: 258334, rate: '25%' },
  ];

  const filteredClasses = selectedClass === 'All' ? PCG_CLASSES : PCG_CLASSES.filter((c) => c.code === selectedClass);

  return (
    <div className="space-y-4">
      {tab === 0 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-black">Plan comptable général marocain (PCG)</h3>
              <p className="text-[12px] font-semibold text-slate-400">GET /api/v1/accounting/accounts — 7 classes normalisées CGNC</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', '1', '2', '3', '4', '5', '6', '7'].map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedClass(c)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
                    selectedClass === c ? 'bg-[#1FA7A0] text-white' : 'bg-slate-100 text-slate-600 hover:text-[#1FA7A0]'
                  }`}
                >
                  {c === 'All' ? 'Toutes' : `Classe ${c}`}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {filteredClasses.map((c) => (
              <div key={c.code} className="rounded-[20px] border border-slate-100 bg-white p-4 text-slate-900 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F7F6] text-[16px] font-black text-[#1FA7A0]">
                    {c.code}
                  </span>
                  <div>
                    <p className="text-[12px] font-extrabold text-slate-800">{c.label}</p>
                    <p className="text-[11px] font-bold text-slate-400">{c.count} comptes actifs</p>
                  </div>
                </div>
                <p className="mt-3 text-[15px] font-black text-slate-900 tabular-nums">{c.balance}</p>
                <div className="mt-3 space-y-1 border-t border-slate-100 pt-2">
                  {c.accounts.map((acc) => (
                    <p key={acc} className="text-[11px] font-semibold text-slate-500">
                      • {acc}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 0 || tab === 1) && (
        <GlassCard dark={dark} className="overflow-hidden" hover={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h3 className="text-[15px] font-black">Écritures comptables</h3>
              <p className="text-[12px] font-semibold text-slate-400">
                Champs PCG complets : compte, libellé, débit, crédit, TVA, devise, référence, centre coût, pièce jointe, validation
              </p>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="rounded-full bg-[#1FA7A0] px-4 py-2.5 text-[11px] font-extrabold text-white shadow-lg shadow-teal-200/50"
            >
              + Nouvelle écriture
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[1050px] w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-extrabold">N°</th>
                  <th className="px-4 py-3 font-extrabold">Compte</th>
                  <th className="px-4 py-3 font-extrabold">Libellé</th>
                  <th className="px-4 py-3 text-right font-extrabold">Débit</th>
                  <th className="px-4 py-3 text-right font-extrabold">Crédit</th>
                  <th className="px-4 py-3 font-extrabold">TVA</th>
                  <th className="px-4 py-3 font-extrabold">Devise</th>
                  <th className="px-4 py-3 font-extrabold">Référence</th>
                  <th className="px-4 py-3 font-extrabold">Centre coût</th>
                  <th className="px-4 py-3 font-extrabold">Pièce</th>
                  <th className="px-4 py-3 font-extrabold">Validation</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} className="border-t border-slate-100 hover:bg-[#E8F7F6]/30">
                    <td className="px-4 py-3.5 font-extrabold text-[#1FA7A0]">{e.num}</td>
                    <td className="px-4 py-3.5 font-mono font-bold">{e.account}</td>
                    <td className="px-4 py-3.5 font-extrabold">{e.libelle}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-semibold">{e.debit.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-semibold">{e.credit.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3.5">{e.tva}</td>
                    <td className="px-4 py-3.5">{e.currency}</td>
                    <td className="px-4 py-3.5 text-[11px]">{e.reference}</td>
                    <td className="px-4 py-3.5 text-[11px]">{e.costCenter}</td>
                    <td className="px-4 py-3.5 text-[11px] text-[#1FA7A0]">{e.attachment}</td>
                    <td className="px-4 py-3.5">
                      {e.status === 'posted' ? (
                        <Badge tone="green">Validée</Badge>
                      ) : (
                        <button
                          onClick={() => handlePostEntry(e)}
                          className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-extrabold text-amber-600 transition hover:bg-[#1FA7A0] hover:text-white"
                        >
                          Valider →
                        </button>
                      )}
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
          <h3 className="text-[15px] font-black">Grand Livre général</h3>
          <p className="mb-4 text-[12px] font-semibold text-slate-400">Mouvements cumulés par compte général</p>
          <div className="space-y-3">
            {entries.map((e) => (
              <div key={e.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <span className="rounded bg-[#E8F7F6] px-2 py-0.5 text-[11px] font-black text-[#1FA7A0]">{e.account}</span>
                  <span className="ml-2 text-[13px] font-extrabold">{e.libelle}</span>
                  <p className="mt-1 text-[11px] text-slate-400">{e.date} • Réf: {e.reference} • {e.costCenter}</p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-[13px] font-black text-slate-900">{e.debit.toLocaleString('fr-FR')} {e.currency}</p>
                  <p className="text-[11px] font-bold text-slate-400">{e.status === 'posted' ? 'Imputé' : 'En attente'}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 3 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Balance générale — Exercice 2026</h3>
          <p className="mb-4 text-[12px] font-semibold text-slate-400">GET /api/v1/accounting/reports/trial-balance</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Compte</th>
                  <th className="px-4 py-3 font-extrabold">Intitulé</th>
                  <th className="px-4 py-3 text-right font-extrabold">Total Débit</th>
                  <th className="px-4 py-3 text-right font-extrabold">Total Crédit</th>
                  <th className="px-4 py-3 text-right font-extrabold">Solde</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['3421', 'Clients & comptes rattachés', 4280000, 3810000],
                  ['4411', 'Fournisseurs', 2940000, 3590000],
                  ['5141', 'Banques (soldes débiteurs)', 6840000, 4120000],
                  ['6111', 'Achats de marchandises', 14210000, 120000],
                  ['7111', 'Ventes de marchandises', 85000, 21450000],
                ].map(([code, name, d, c]) => (
                  <tr key={String(code)} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-mono font-black text-[#1FA7A0]">{code}</td>
                    <td className="px-4 py-3 font-bold">{name}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{Number(d).toLocaleString('fr-FR')} MAD</td>
                    <td className="px-4 py-3 text-right tabular-nums">{Number(c).toLocaleString('fr-FR')} MAD</td>
                    <td className="px-4 py-3 text-right tabular-nums font-black">{(Number(d) - Number(c)).toLocaleString('fr-FR')} MAD</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {tab === 4 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <GlassCard dark={dark} className="p-5" hover={false}>
            <h3 className="text-[15px] font-black">Bilan — ACTIF (GET /accounting/reports/balance-sheet)</h3>
            <div className="mt-4 space-y-2.5 text-[13px]">
              {[
                ['Actif immobilisé (Classe 2)', '8 230 000 MAD'],
                ['Stocks marchandises (Classe 3)', '4 780 000 MAD'],
                ['Créances clients & État', '1 640 000 MAD'],
                ['Trésorerie Actif (Classe 5)', '2 890 000 MAD'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-xl bg-slate-50/80 px-4 py-3 font-bold text-slate-700">
                  <span>{k}</span>
                  <span className="tabular-nums font-black text-slate-950">{v}</span>
                </div>
              ))}
              <div className="flex justify-between rounded-xl bg-[#E8F7F6] px-4 py-3 font-black text-[#1FA7A0]">
                <span>TOTAL ACTIF</span>
                <span className="tabular-nums">17 540 000 MAD</span>
              </div>
            </div>
          </GlassCard>
          <GlassCard dark={dark} className="p-5" hover={false}>
            <h3 className="text-[15px] font-black">Bilan — PASSIF</h3>
            <div className="mt-4 space-y-2.5 text-[13px]">
              {[
                ['Capitaux propres (Classe 1)', '10 450 000 MAD'],
                ['Dettes de financement', '2 000 000 MAD'],
                ['Dettes fournisseurs & fiscales (Classe 4)', '4 120 000 MAD'],
                ['Trésorerie Passif', '970 000 MAD'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-xl bg-slate-50/80 px-4 py-3 font-bold text-slate-700">
                  <span>{k}</span>
                  <span className="tabular-nums font-black text-slate-950">{v}</span>
                </div>
              ))}
              <div className="flex justify-between rounded-xl bg-[#E8F7F6] px-4 py-3 font-black text-[#1FA7A0]">
                <span>TOTAL PASSIF</span>
                <span className="tabular-nums">17 540 000 MAD</span>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 5 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Compte de Produits et Charges (CPC) — GET /accounting/reports/income-statement</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[
              ['Chiffre d’affaires HT', '24 120 000 MAD', 'teal'],
              ['Achats revendus & charges', '18 640 000 MAD', 'amber'],
              ['Résultat d’exploitation', '5 480 000 MAD', 'green'],
              ['Résultat net après IS', '4 110 000 MAD', 'purple'],
            ].map(([l, v, t]) => (
              <div key={l} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <Badge tone={t as 'teal'}>{l}</Badge>
                <p className="mt-3 text-xl font-black tabular-nums">{v}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 6 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Synthèse TVA comptable (Maroc : 0%, 7%, 10%, 14%, 20%)</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['TVA Collectée (4455)', '1 284 500 MAD'],
              ['TVA Récupérable (3455)', '942 180 MAD'],
              ['TVA Nette à décaisser (4456)', '342 320 MAD'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-slate-50 p-4 text-slate-900">
                <p className="text-xs font-bold text-slate-500">{k}</p>
                <p className="mt-2 text-2xl font-black tabular-nums">{v}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 7 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Rapprochement bancaire automatique</h3>
          <p className="mb-4 text-[12px] font-semibold text-slate-400">Pointage des relevés bancaires vs écritures PCG 5141</p>
          <div className="space-y-2.5">
            {bankLines.map((b) => {
              const done = reconciledIds.includes(b.id);
              return (
                <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                  <div>
                    <p className="text-[13px] font-black">{b.label}</p>
                    <p className="text-[11px] font-semibold text-slate-400">{b.date} • {b.bank} • Correspondance : {b.match}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-black tabular-nums">{b.amount}</span>
                    <button
                      onClick={() => {
                        setReconciledIds((prev) => (prev.includes(b.id) ? prev : [...prev, b.id]));
                        onNotify(`Ligne "${b.label}" rapprochée.`, 'green');
                      }}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold ${
                        done ? 'bg-emerald-50 text-emerald-600' : 'bg-[#1FA7A0] text-white'
                      }`}
                    >
                      {done ? '✓ Rapprochée' : 'Rapprocher'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {tab === 8 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Registre des immobilisations & amortissements (Classe 2)</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Code</th>
                  <th className="px-4 py-3 font-extrabold">Désignation</th>
                  <th className="px-4 py-3 font-extrabold">Compte</th>
                  <th className="px-4 py-3 font-extrabold">Acquisition</th>
                  <th className="px-4 py-3 text-right font-extrabold">Brut</th>
                  <th className="px-4 py-3 text-right font-extrabold">Amortissement</th>
                  <th className="px-4 py-3 text-right font-extrabold">VNA</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a.code} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-black text-[#1FA7A0]">{a.code}</td>
                    <td className="px-4 py-3 font-bold">{a.label}</td>
                    <td className="px-4 py-3 font-mono">{a.account}</td>
                    <td className="px-4 py-3">{a.acqDate} ({a.rate})</td>
                    <td className="px-4 py-3 text-right tabular-nums">{a.gross.toLocaleString('fr-FR')} MAD</td>
                    <td className="px-4 py-3 text-right tabular-nums text-amber-600">{a.amort.toLocaleString('fr-FR')} MAD</td>
                    <td className="px-4 py-3 text-right tabular-nums font-black">{a.net.toLocaleString('fr-FR')} MAD</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      <Modal
        open={modalOpen}
        title="Nouvelle écriture comptable PCG"
        subtitle="POST /api/v1/accounting/journal-entries"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreateEntry} className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-600">
            Compte PCG
            <input
              value={form.account}
              onChange={(e) => setForm({ ...form, account: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              required
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Libellé
            <input
              value={form.libelle}
              onChange={(e) => setForm({ ...form, libelle: e.target.value })}
              placeholder="Ex: Achat fournisseur Centrale"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              required
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Débit (MAD)
            <input
              type="number"
              value={form.debit}
              onChange={(e) => setForm({ ...form, debit: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              required
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Crédit (MAD)
            <input
              type="number"
              value={form.credit}
              onChange={(e) => setForm({ ...form, credit: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              required
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            TVA
            <select
              value={form.tva}
              onChange={(e) => setForm({ ...form, tva: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            >
              {['0%', '7%', '10%', '14%', '20%'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            Centre de coût
            <input
              value={form.costCenter}
              onChange={(e) => setForm({ ...form, costCenter: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Référence pièce
            <input
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Pièce jointe
            <input
              value={form.attachment}
              onChange={(e) => setForm({ ...form, attachment: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
          </label>
          <div className="sm:col-span-2 mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-slate-100 px-5 py-2.5 text-xs font-extrabold text-slate-600">
              Annuler
            </button>
            <button type="submit" className="rounded-full bg-[#1FA7A0] px-5 py-2.5 text-xs font-extrabold text-white">
              Enregistrer l'écriture
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
