import { useMemo, useState } from 'react';
import { posApi } from '../api';
import { Badge, GlassCard, Modal } from '../components/ui/SharedUI';
import type { ProductItem } from '../data/mockEnterpriseData';
import { executeApi } from '../services/apiBridge';

type CartItem = { sku: string; name: string; price: number; vatRate: number; qty: number };
type TicketRecord = { id: string; time: string; items: number; total: number; method: string; customer: string };

export function PosView({
  tab,
  products,
  onSaleCompleted,
  onNotify,
  dark,
}: {
  tab: number;
  products: ProductItem[];
  onSaleCompleted: (items: { sku: string; qty: number }[], total: number) => void;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('Toutes');
  const [cart, setCart] = useState<CartItem[]>([
    { sku: 'SKU-4588', name: 'Lait UHT 1L', price: 8.9, vatRate: 0.1, qty: 3 },
    { sku: 'SKU-7781', name: 'Eau minérale 1.5L', price: 5.5, vatRate: 0.2, qty: 2 },
    { sku: 'SKU-9024', name: 'Détergent 3L', price: 39.9, vatRate: 0.2, qty: 1 },
  ]);
  const [customerName, setCustomerName] = useState('Client Passage (Fidélité #KSF-882)');
  const [loyaltyDiscount, setLoyaltyDiscount] = useState(8);
  const [promoPct, setPromoPct] = useState(0);
  const [receiptModal, setReceiptModal] = useState<TicketRecord | null>(null);
  const [sessions, setSessions] = useState([
    { id: 'SES-143', register: 'Caisse #3 — Casablanca', cashier: 'Amina L.', status: 'open', openingCash: 2500, salesTotal: 18420 },
    { id: 'SES-142', register: 'Caisse #2 — Casablanca', cashier: 'Hamza K.', status: 'closed', openingCash: 2000, salesTotal: 34910 },
  ]);
  const [tickets, setTickets] = useState<TicketRecord[]>([
    { id: 'TK-2026-1248', time: '14:35', items: 6, total: 69.6, method: 'Carte', customer: 'Nadia Benali' },
    { id: 'TK-2026-1247', time: '14:31', items: 12, total: 312.4, method: 'Espèces', customer: 'Client Passage' },
  ]);

  const categories = useMemo(() => ['Toutes', ...Array.from(new Set(products.map((p) => p.category)))], [products]);

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        const okCat = cat === 'Toutes' || p.category === cat;
        const q = search.trim().toLowerCase();
        const okQ = !q || p.name.toLowerCase().includes(q) || p.barcode.includes(q) || p.sku.toLowerCase().includes(q);
        return okCat && okQ;
      }),
    [products, cat, search],
  );

  const subtotalTtc = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const discountTotal = subtotalTtc * (promoPct / 100) + (cart.length > 0 ? loyaltyDiscount : 0);
  const netTtc = Math.max(0, subtotalTtc - discountTotal);
  const vatAmount = cart.reduce((s, c) => s + (c.price * c.qty * c.vatRate) / (1 + c.vatRate), 0);
  const subtotalHt = Math.max(0, netTtc - vatAmount);

  const addToCart = (p: ProductItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.sku === p.sku);
      if (existing) return prev.map((i) => (i.sku === p.sku ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { sku: p.sku, name: p.name, price: p.price, vatRate: parseInt(p.vat, 10) / 100, qty: 1 }];
    });
  };

  const updateQty = (sku: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.sku === sku ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const handleCheckout = async (method: string) => {
    if (cart.length === 0) {
      onNotify('Le panier est vide.', 'amber');
      return;
    }
    const ticket: TicketRecord = {
      id: `TK-2026-${1249 + tickets.length}`,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      items: cart.reduce((s, i) => s + i.qty, 0),
      total: Number(netTtc.toFixed(2)),
      method,
      customer: customerName,
    };

    await executeApi(
      'POST',
      '/api/v1/pos/sales',
      () => posApi.createSale({ sessionId: 'SES-143', paymentMethod: method, items: cart, total: ticket.total }),
      ticket,
      'pos.sale.created',
    );

    setTickets((prev) => [ticket, ...prev]);
    onSaleCompleted(
      cart.map((c) => ({ sku: c.sku, qty: c.qty })),
      ticket.total,
    );
    setReceiptModal(ticket);
    setCart([]);
    onNotify(`Vente ${ticket.id} encaissée (${method} — ${ticket.total.toFixed(2)} MAD).`, 'green');
  };

  return (
    <div className="space-y-4">
      {tab === 0 && (
        <div className="grid gap-4 xl:grid-cols-[1.05fr_1.15fr_0.85fr]">
          {/* Left: Catalogue tactile */}
          <GlassCard dark={dark} className="p-5" hover={false}>
            <h3 className="text-[14px] font-black">Catalogue tactile hypermarché</h3>
            <p className="mb-3 text-[11px] font-semibold text-slate-400">GET /api/v1/pos/products — Scan code-barres rapide</p>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none focus:border-[#1FA7A0]"
              placeholder="Scanner code-barres ou rechercher..."
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
                    cat === c ? 'bg-[#1FA7A0] text-white' : 'bg-[#E8F7F6] text-[#1FA7A0]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {filtered.map((p) => (
                <button
                  key={p.sku}
                  onClick={() => addToCart(p)}
                  className="min-h-[82px] rounded-2xl border border-slate-100 bg-white p-3 text-left text-slate-800 shadow-sm transition hover:bg-[#1FA7A0] hover:text-white active:scale-95"
                >
                  <p className="text-[12px] font-black leading-snug">{p.name}</p>
                  <p className="mt-1 text-[13px] font-black tabular-nums">{p.price.toFixed(2)} MAD</p>
                  <span className="mt-0.5 block text-[10px] font-bold opacity-65">Stock: {p.stock} • TVA {p.vat}</span>
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Center: Panier */}
          <GlassCard dark={dark} className="flex flex-col p-5" hover={false}>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-[14px] font-black">Panier — Caisse #3 (Session SES-143)</h3>
                <p className="text-[11px] font-semibold text-slate-400">Client : {customerName}</p>
              </div>
              {cart.length > 0 && (
                <button onClick={() => setCart([])} className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-extrabold text-red-600">
                  Vider
                </button>
              )}
            </div>
            <div className="flex-1 space-y-2.5">
              {cart.length === 0 ? (
                <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-slate-200 text-xs font-bold text-slate-400">
                  Sélectionnez ou scannez un produit à gauche
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.sku} className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 p-3.5 text-slate-900">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold">{item.name}</p>
                      <p className="text-[11px] font-bold text-slate-400">{item.price.toFixed(2)} MAD / unité</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQty(item.sku, -1)} className="h-8 w-8 rounded-full bg-white font-black shadow-sm">−</button>
                      <span className="w-6 text-center text-sm font-black">{item.qty}</span>
                      <button onClick={() => updateQty(item.sku, 1)} className="h-8 w-8 rounded-full bg-white font-black shadow-sm">+</button>
                    </div>
                    <p className="w-20 text-right text-[14px] font-black tabular-nums">{(item.price * item.qty).toFixed(2)}</p>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <select
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
              >
                <option>Client Passage (Fidélité #KSF-882)</option>
                <option>Nadia Benali — Gold (2 450 pts)</option>
                <option>Restaurant Le Petit Atlas (ICE)</option>
              </select>
              <button
                onClick={() => setPromoPct((p) => (p === 0 ? 10 : 0))}
                className={`h-10 rounded-xl text-xs font-extrabold ${promoPct > 0 ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700'}`}
              >
                {promoPct > 0 ? 'Remise -10% activée' : 'Appliquer remise -10%'}
              </button>
            </div>
          </GlassCard>

          {/* Right: Paiement */}
          <div className="rounded-[28px] bg-slate-950 p-5 text-white shadow-[0_20px_60px_rgba(29,41,57,0.25)]">
            <h3 className="text-[14px] font-black">Encaissement</h3>
            <p className="mb-4 text-[11px] font-semibold text-slate-400">POST /api/v1/pos/sales • POST /api/v1/pos/payments</p>
            <div className="space-y-2.5 text-[13px] font-bold text-slate-300">
              <p className="flex justify-between">Total HT <span className="tabular-nums">{subtotalHt.toFixed(2)} MAD</span></p>
              <p className="flex justify-between">TVA incluse <span className="tabular-nums">{vatAmount.toFixed(2)} MAD</span></p>
              <p className="flex justify-between text-amber-300">Réduction promo <span>-{(subtotalTtc * (promoPct / 100)).toFixed(2)} MAD</span></p>
              <p className="flex justify-between text-emerald-300">
                Fidélité
                <button onClick={() => setLoyaltyDiscount((d) => (d === 0 ? 8 : 0))} className="underline">
                  -{cart.length > 0 ? loyaltyDiscount.toFixed(2) : '0.00'} MAD
                </button>
              </p>
            </div>
            <p className="mt-5 text-[36px] font-black tracking-tight tabular-nums">
              {netTtc.toFixed(2)} <span className="text-lg">MAD</span>
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {['Espèces', 'Carte', 'Crédit', 'Bon achat', 'Retour', 'Facture'].map((pay) => (
                <button
                  key={pay}
                  onClick={() => handleCheckout(pay)}
                  className="min-h-[54px] rounded-2xl bg-white/10 px-3 py-3 text-[12px] font-extrabold transition hover:bg-[#1FA7A0] active:scale-95"
                >
                  {pay}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 1 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[15px] font-black">Sessions de caisse (GET /api/v1/pos/sessions)</h3>
            <button
              onClick={() => {
                const id = `SES-${144 + sessions.length}`;
                setSessions((prev) => [{ id, register: 'Caisse #4 — Casablanca', cashier: 'Youssef', status: 'open', openingCash: 3000, salesTotal: 0 }, ...prev]);
                onNotify(`Session ${id} ouverte avec fond de caisse 3 000 MAD.`, 'green');
              }}
              className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white"
            >
              + Ouvrir session
            </button>
          </div>
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black text-[#1FA7A0]">{s.id} • {s.register}</p>
                  <p className="text-xs text-slate-500">Caissier : {s.cashier} • Fond : {s.openingCash} MAD • Ventes : {s.salesTotal.toLocaleString('fr-FR')} MAD</p>
                </div>
                {s.status === 'open' ? (
                  <button
                    onClick={() => {
                      setSessions((prev) => prev.map((x) => (x.id === s.id ? { ...x, status: 'closed' } : x)));
                      onNotify(`Session ${s.id} clôturée (Z-Ticket généré).`, 'teal');
                    }}
                    className="rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-extrabold text-amber-700"
                  >
                    Clôturer session
                  </button>
                ) : (
                  <Badge tone="slate">Fermée</Badge>
                )}
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 2 || tab === 3) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">{tab === 2 ? 'Tickets de vente récents' : 'Remboursements & Avoirs POS'}</h3>
          <div className="mt-4 space-y-2.5">
            {tickets.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black text-[#1FA7A0]">{t.id} — {t.customer}</p>
                  <p className="text-xs text-slate-500">{t.time} • {t.items} articles • Paiement : {t.method}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black tabular-nums">{t.total.toFixed(2)} MAD</span>
                  {tab === 3 ? (
                    <button
                      onClick={() => onNotify(`Avoir/Remboursement émis pour ${t.id} (${t.total.toFixed(2)} MAD).`, 'amber')}
                      className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-extrabold text-red-600"
                    >
                      Rembourser
                    </button>
                  ) : (
                    <button onClick={() => setReceiptModal(t)} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-700">
                      Ticket
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 4 || tab === 5 || tab === 6) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">
            {tab === 4 ? 'Promotions actives en caisse' : tab === 5 ? 'Programme Fidélité KESSEF Club' : 'Clôture journalière — Rapport Z'}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['Promo Boissons Weekend', '-15% dès 6 bouteilles Sidi Ali', 'Actif'],
              ['Points Fidélité x2', 'Rayon Produits Frais Jaouda', 'Actif'],
              ['Ticket Z — Caisse #3', 'Espèces: 12 400 MAD | Carte: 28 940 MAD', 'Prêt'],
            ].map(([title, desc, status]) => (
              <div key={title} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <Badge tone="teal">{status}</Badge>
                <p className="mt-2 text-sm font-black">{title}</p>
                <p className="mt-1 text-xs text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <Modal open={Boolean(receiptModal)} title="Ticket de caisse thermique KESSEF" subtitle="Imprimante ESC/POS 80mm" onClose={() => setReceiptModal(null)}>
        {receiptModal && (
          <div className="mx-auto max-w-sm space-y-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 font-mono text-xs text-slate-800">
            <div className="text-center">
              <p className="text-sm font-black">KESSEF HYPERMARCHÉ CASABLANCA</p>
              <p>ICE: 001548921000045 • IF: 40291820</p>
              <p>Ticket : {receiptModal.id} • {receiptModal.time}</p>
            </div>
            <hr className="border-dashed border-slate-300" />
            <p>Client : {receiptModal.customer}</p>
            <p>Articles : {receiptModal.items}</p>
            <p>Mode de paiement : {receiptModal.method}</p>
            <p className="text-base font-black">TOTAL TTC : {receiptModal.total.toFixed(2)} MAD</p>
            <button onClick={() => setReceiptModal(null)} className="w-full rounded-xl bg-[#1FA7A0] py-2.5 font-sans text-xs font-extrabold text-white">
              Fermer & Imprimer
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
