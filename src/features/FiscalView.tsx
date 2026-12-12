import { useState } from 'react';
import { fiscalApi } from '../api';
import { Badge, GlassCard, Modal } from '../components/ui/SharedUI';
import type { InvoiceItem } from '../data/mockEnterpriseData';
import { executeApi } from '../services/apiBridge';

export function FiscalView({
  tab,
  invoices,
  setInvoices,
  onNotify,
  dark,
}: {
  tab: number;
  invoices: InvoiceItem[];
  setInvoices: React.Dispatch<React.SetStateAction<InvoiceItem[]>>;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [declarations, setDeclarations] = useState([
    { period: 'Q4-2025', type: 'TVA', baseHt: '622 900 MAD', amount: '124 580 MAD', status: 'En attente', due: '2026-01-31' },
    { period: 'Q3-2025', type: 'TVA', baseHt: '591 000 MAD', amount: '118 200 MAD', status: 'Soumise', due: '2025-10-31' },
    { period: 'Annuel 2025', type: 'IS', baseHt: '1 620 000 MAD', amount: '486 000 MAD', status: 'Validée', due: '2026-03-31' },
  ]);
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [newInv, setNewInv] = useState({ customer: '', ice: '001548921000045', ht: '25000', vatRate: '20%' });
  const [tpiResult, setTpiResult] = useState<string>('Connecté — Certificat FAE valide jusqu’au 2027-06-30');

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const ht = Number(newInv.ht) || 0;
    const rate = parseInt(newInv.vatRate, 10) / 100;
    const vat = Math.round(ht * rate);
    const created: InvoiceItem = {
      id: `inv-${Date.now()}`,
      number: `FA-2026-00${850 + invoices.length}`,
      customer: newInv.customer || 'Client Entreprise Maroc',
      ice: newInv.ice,
      date: new Date().toISOString().slice(0, 10),
      ht,
      vatRate: newInv.vatRate,
      vat,
      ttc: ht + vat,
      status: 'draft',
    };

    await executeApi(
      'POST',
      '/api/v1/fiscal/invoices',
      () => fiscalApi.createInvoice(created as unknown as Record<string, unknown>),
      created,
      'fiscal.invoice.created',
    );
    setInvoices((prev) => [created, ...prev]);
    setInvoiceModal(false);
    setNewInv({ customer: '', ice: '001548921000045', ht: '25000', vatRate: '20%' });
    onNotify(`Facture ${created.number} créée en brouillon.`, 'green');
  };

  const handleValidateDgi = async (inv: InvoiceItem) => {
    const icv = `ICV-DGI-${Math.floor(100000 + Math.random() * 899999)}`;
    await executeApi(
      'POST',
      `/api/v1/fiscal/invoices/${inv.id}/validate`,
      () => fiscalApi.validateInvoice(inv.id),
      { id: inv.id, validationStatus: 'validated', icv },
      'fiscal.invoice.validated',
    );
    setInvoices((prev) => prev.map((x) => (x.id === inv.id ? { ...x, status: 'validated', icv } : x)));
    onNotify(`Facture ${inv.number} validée DGI (ICV: ${icv}).`, 'teal');
  };

  const handleSubmitTpi = async (inv: InvoiceItem) => {
    const tpiRef = `TPI-MA-${Math.floor(10000 + Math.random() * 89999)}`;
    await executeApi(
      'POST',
      `/api/v1/fiscal/invoices/${inv.id}/submit`,
      () => fiscalApi.submitInvoiceToTPI(inv.id),
      { id: inv.id, tpiRef },
      'fiscal.invoice.submitted',
    );
    setInvoices((prev) => prev.map((x) => (x.id === inv.id ? { ...x, status: 'submitted', tpiRef } : x)));
    onNotify(`Facture ${inv.number} transmise au TPI (${tpiRef}).`, 'green');
  };

  const handleGenerateVat = async () => {
    const period = 'M01-2026';
    await executeApi(
      'POST',
      '/api/v1/fiscal/vat-declarations',
      () => fiscalApi.generateVatDeclaration(period),
      { period },
      'fiscal.vat-declaration.created',
    );
    setDeclarations((prev) => [
      { period, type: 'TVA', baseHt: '712 400 MAD', amount: '142 480 MAD', status: 'Générée', due: '2026-02-20' },
      ...prev,
    ]);
    onNotify(`Déclaration TVA ${period} générée et prête pour télé-déclaration DGI.`, 'teal');
  };

  return (
    <div className="space-y-4">
      {(tab === 0 || tab === 4) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-black">Déclarations TVA & IS — Simpl-TVA / DGI Maroc</h3>
              <p className="text-[12px] font-semibold text-slate-400">GET & POST /api/v1/fiscal/vat-declarations — Taux 0%, 7%, 10%, 14%, 20%</p>
            </div>
            <button onClick={handleGenerateVat} className="rounded-full bg-[#1FA7A0] px-4 py-2 text-[11px] font-extrabold text-white">
              + Générer déclaration M01-2026
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {declarations.map((d) => (
              <div key={`${d.period}-${d.type}`} className="rounded-[20px] border border-slate-100 bg-white p-4 text-slate-900 shadow-sm">
                <div className="flex items-center justify-between">
                  <Badge tone={d.status === 'En attente' ? 'amber' : d.status === 'Soumise' ? 'cyan' : 'green'}>{d.status}</Badge>
                  <span className="text-[11px] font-bold text-slate-400">{d.type}</span>
                </div>
                <p className="mt-3 text-[13px] font-extrabold">{d.period}</p>
                <p className="mt-1 text-[20px] font-black tabular-nums">{d.amount}</p>
                <p className="mt-1 text-[11px] text-slate-500">Base HT : {d.baseHt}</p>
                <p className="mt-2 text-[11px] font-bold text-slate-400">Échéance : {d.due}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 1 || tab === 2 || tab === 0) && (
        <GlassCard dark={dark} className="overflow-hidden" hover={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h3 className="text-[15px] font-black">Facturation Électronique & Validation DGI (ICV / TPI)</h3>
              <p className="text-[12px] font-semibold text-slate-400">POST /api/v1/fiscal/invoices → /:id/validate → /:id/submit</p>
            </div>
            <button onClick={() => setInvoiceModal(true)} className="rounded-full bg-[#1FA7A0] px-4 py-2 text-[11px] font-extrabold text-white">
              + Nouvelle facture DGI
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-extrabold">N° Facture</th>
                  <th className="px-4 py-3 font-extrabold">Client & ICE</th>
                  <th className="px-4 py-3 font-extrabold">Date</th>
                  <th className="px-4 py-3 text-right font-extrabold">Montant HT</th>
                  <th className="px-4 py-3 text-right font-extrabold">TVA</th>
                  <th className="px-4 py-3 text-right font-extrabold">Total TTC</th>
                  <th className="px-4 py-3 font-extrabold">ICV / TPI</th>
                  <th className="px-4 py-3 font-extrabold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-black text-[#1FA7A0]">{inv.number}</td>
                    <td className="px-4 py-3">
                      <p className="font-extrabold">{inv.customer}</p>
                      <p className="text-[10px] font-mono text-slate-400">ICE: {inv.ice}</p>
                    </td>
                    <td className="px-4 py-3">{inv.date}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{inv.ht.toLocaleString('fr-FR')} MAD</td>
                    <td className="px-4 py-3 text-right tabular-nums">{inv.vat.toLocaleString('fr-FR')} ({inv.vatRate})</td>
                    <td className="px-4 py-3 text-right tabular-nums font-black">{inv.ttc.toLocaleString('fr-FR')} MAD</td>
                    <td className="px-4 py-3 text-[11px]">
                      {inv.icv && <p className="font-bold text-emerald-600">{inv.icv}</p>}
                      {inv.tpiRef && <p className="font-bold text-cyan-600">{inv.tpiRef}</p>}
                      {!inv.icv && <span className="text-slate-400">Non signée</span>}
                    </td>
                    <td className="px-4 py-3">
                      {inv.status === 'draft' && (
                        <button onClick={() => handleValidateDgi(inv)} className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-extrabold text-amber-600 hover:bg-[#1FA7A0] hover:text-white">
                          Valider DGI
                        </button>
                      )}
                      {inv.status === 'validated' && (
                        <button onClick={() => handleSubmitTpi(inv)} className="rounded-full bg-cyan-50 px-3 py-1 text-[11px] font-extrabold text-cyan-600 hover:bg-[#1FA7A0] hover:text-white">
                          Soumettre TPI
                        </button>
                      )}
                      {inv.status === 'submitted' && <Badge tone="green">✓ Certifiée TPI</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {tab === 3 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-black">Passerelle TPI & Signature électronique FAE</h3>
              <p className="text-[12px] font-semibold text-slate-400">GET /api/v1/fiscal/tpi-status • POST /api/v1/fae/sign • GET /api/v1/fae/test</p>
            </div>
            <button
              onClick={() => {
                setTpiResult(`Test réussi à ${new Date().toLocaleTimeString('fr-FR')} — Latence DGI 48ms — Certificat X.509 actif`);
                onNotify('Connexion TPI / FAE vérifiée avec succès.', 'green');
              }}
              className="rounded-full bg-[#1FA7A0] px-4 py-2 text-[11px] font-extrabold text-white"
            >
              Tester connexion FAE
            </button>
          </div>
          <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">{tpiResult}</div>
        </GlassCard>
      )}

      {tab === 5 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Archives fiscales légales (10 ans — Code Général des Impôts)</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {['Liasse fiscale 2025 (XML/PDF)', 'Journaux TVA Q1-Q4 2025', 'Grand Livre scellé FAE 2025'].map((arch) => (
              <div key={arch} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <span className="text-xs font-extrabold">{arch}</span>
                <button onClick={() => onNotify(`Archive "${arch}" prête au téléchargement.`, 'teal')} className="text-xs font-black text-[#1FA7A0]">
                  Exporter PDF
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <Modal open={invoiceModal} title="Créer une facture électronique DGI" subtitle="POST /api/v1/fiscal/invoices" onClose={() => setInvoiceModal(false)}>
        <form onSubmit={handleCreateInvoice} className="grid gap-3">
          <label className="text-xs font-bold text-slate-600">
            Raison sociale client
            <input
              value={newInv.customer}
              onChange={(e) => setNewInv({ ...newInv, customer: e.target.value })}
              placeholder="Ex: Hypermarché Rabat Centre"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              required
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            ICE Client (15 chiffres)
            <input
              value={newInv.ice}
              onChange={(e) => setNewInv({ ...newInv, ice: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-mono"
              required
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-bold text-slate-600">
              Montant HT (MAD)
              <input
                type="number"
                value={newInv.ht}
                onChange={(e) => setNewInv({ ...newInv, ht: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                required
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Taux TVA
              <select value={newInv.vatRate} onChange={(e) => setNewInv({ ...newInv, vatRate: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm">
                {['0%', '7%', '10%', '14%', '20%'].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setInvoiceModal(false)} className="rounded-full bg-slate-100 px-4 py-2 text-xs font-extrabold text-slate-600">
              Annuler
            </button>
            <button type="submit" className="rounded-full bg-[#1FA7A0] px-5 py-2 text-xs font-extrabold text-white">
              Émettre la facture
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
