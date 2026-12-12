import { useMemo, useState } from 'react';
import { inventoryApi } from '../api';
import { Badge, GlassCard, Modal } from '../components/ui/SharedUI';
import type { ProductItem } from '../data/mockEnterpriseData';
import { executeApi } from '../services/apiBridge';

export function InventoryView({
  tab,
  products,
  setProducts,
  onNotify,
  dark,
}: {
  tab: number;
  products: ProductItem[];
  setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [valuationMethod, setValuationMethod] = useState<'fifo' | 'lifo' | 'average' | 'standard'>('fifo');
  const [modalOpen, setModalOpen] = useState(false);
  const [transfers, setTransfers] = useState([
    { id: 'TR-2026-019', from: 'Casablanca Nord', to: 'Rabat Hay Riad', sku: 'SKU-7781 (Eau 1.5L)', qty: 600, status: 'En transit' },
    { id: 'TR-2026-020', from: 'Hub Tanger Med', to: 'Marrakech Sud', sku: 'SKU-5567 (Café 250g)', qty: 240, status: 'Validé' },
  ]);
  const [newProd, setNewProd] = useState({
    sku: '',
    barcode: '6111245000999',
    name: '',
    category: 'Produits frais',
    brand: 'Kessef Select',
    cost: '15.00',
    price: '22.50',
    vat: '20%' as ProductItem['vat'],
    stock: '150',
    warehouse: 'Casablanca',
    threshold: '50',
  });

  const categories = useMemo(() => ['Toutes', ...Array.from(new Set(products.map((p) => p.category)))], [products]);

  const filteredProducts = useMemo(
    () =>
      products.filter((p) => {
        const matchCat = categoryFilter === 'Toutes' || p.category === categoryFilter;
        const q = search.trim().toLowerCase();
        const matchSearch = !q || p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.barcode.includes(q);
        return matchCat && matchSearch;
      }),
    [products, categoryFilter, search],
  );

  const lowStockItems = useMemo(() => products.filter((p) => p.stock <= p.threshold), [products]);

  const valuationMultiplier = { fifo: 1.0, lifo: 1.04, average: 1.018, standard: 0.985 }[valuationMethod];
  const totalValuation = useMemo(
    () => products.reduce((acc, p) => acc + p.stock * p.cost * valuationMultiplier, 0),
    [products, valuationMultiplier],
  );

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const item: ProductItem = {
      sku: newProd.sku || `SKU-${Math.floor(1000 + Math.random() * 8999)}`,
      barcode: newProd.barcode,
      name: newProd.name || 'Nouveau produit',
      category: newProd.category,
      brand: newProd.brand,
      cost: Number(newProd.cost) || 0,
      price: Number(newProd.price) || 0,
      vat: newProd.vat,
      stock: Number(newProd.stock) || 0,
      batch: 'B-2026-NEW',
      expiry: '2027-12-31',
      supplier: 'Centrale KESSEF',
      warehouse: newProd.warehouse,
      threshold: Number(newProd.threshold) || 20,
    };

    await executeApi(
      'POST',
      '/api/v1/inventory/products',
      () => inventoryApi.createProduct(item as unknown as Record<string, unknown>),
      item,
      'inventory.product.created',
    );
    setProducts((prev) => [item, ...prev]);
    setModalOpen(false);
    setNewProd((s) => ({ ...s, sku: '', name: '' }));
    onNotify(`Produit ${item.sku} (${item.name}) ajouté au catalogue.`, 'green');
  };

  const handleQuickAdjust = async (sku: string, delta: number) => {
    await executeApi(
      'POST',
      '/api/v1/inventory/movements',
      () => inventoryApi.createStockMovement({ sku, quantity: delta, type: delta > 0 ? 'inbound' : 'adjustment' }),
      { sku, delta },
      'inventory.stock.updated',
    );
    setProducts((prev) => prev.map((p) => (p.sku === sku ? { ...p, stock: Math.max(0, p.stock + delta) } : p)));
    onNotify(`Stock ${sku} ajusté (${delta > 0 ? `+${delta}` : delta} unités).`, 'teal');
  };

  const headers = ['SKU', 'Code-barres', 'Désignation', 'Catégorie', 'Marque', 'Coût', 'Prix vente', 'TVA', 'Stock', 'Batch', 'Expiration', 'Fournisseur', 'Entrepôt', 'Seuil'];

  return (
    <div className="space-y-4">
      {tab === 0 && (
        <GlassCard dark={dark} className="overflow-hidden" hover={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="text-[15px] font-black">Catalogue produits & Niveaux de stock</h2>
              <p className="text-[12px] font-semibold text-slate-400">GET /api/v1/inventory/products — POST /api/v1/inventory/products</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrer SKU, code-barres, nom..."
                className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs text-slate-800 outline-none focus:border-[#1FA7A0]"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-10 rounded-full border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button onClick={() => setModalOpen(true)} className="rounded-full bg-[#1FA7A0] px-4 py-2.5 text-[11px] font-extrabold text-white shadow-lg">
                + Nouveau produit
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[1300px] w-full text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wide text-slate-400">
                <tr>
                  {headers.map((h) => (
                    <th key={h} className="px-3.5 py-3 font-extrabold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.sku} className={`border-t border-slate-100 font-semibold transition hover:bg-[#E8F7F6]/30 ${p.stock <= p.threshold ? 'bg-red-50/30' : ''}`}>
                    <td className="px-3.5 py-3.5 font-extrabold text-[#1FA7A0]">{p.sku}</td>
                    <td className="px-3.5 py-3.5 font-mono text-[11px]">{p.barcode}</td>
                    <td className="px-3.5 py-3.5 font-extrabold">{p.name}</td>
                    <td className="px-3.5 py-3.5">{p.category}</td>
                    <td className="px-3.5 py-3.5">{p.brand}</td>
                    <td className="px-3.5 py-3.5 tabular-nums">{p.cost.toFixed(2)} MAD</td>
                    <td className="px-3.5 py-3.5 tabular-nums font-extrabold">{p.price.toFixed(2)} MAD</td>
                    <td className="px-3.5 py-3.5">{p.vat}</td>
                    <td className="px-3.5 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${p.stock <= p.threshold ? 'bg-red-100 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {p.stock.toLocaleString('fr-FR')}
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5 text-[11px]">{p.batch}</td>
                    <td className="px-3.5 py-3.5 text-[11px]">{p.expiry}</td>
                    <td className="px-3.5 py-3.5">{p.supplier}</td>
                    <td className="px-3.5 py-3.5">{p.warehouse}</td>
                    <td className="px-3.5 py-3.5 tabular-nums">{p.threshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {tab === 1 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Catégories produits hypermarché</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.filter((c) => c !== 'Toutes').map((cat) => {
              const items = products.filter((p) => p.category === cat);
              const totalUnits = items.reduce((s, p) => s + p.stock, 0);
              return (
                <div key={cat} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                  <p className="text-sm font-black">{cat}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-400">{items.length} références actives</p>
                  <p className="mt-3 text-xl font-black text-[#1FA7A0] tabular-nums">{totalUnits.toLocaleString('fr-FR')} unités</p>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {tab === 2 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-black">Transferts inter-entrepôts</h3>
              <p className="text-[12px] font-semibold text-slate-400">GET & POST /api/v1/inventory/transfers</p>
            </div>
            <button
              onClick={() => {
                const next = { id: `TR-2026-0${21 + transfers.length}`, from: 'Casablanca Nord', to: 'Agadir Sud', sku: 'SKU-4588 (Lait UHT 1L)', qty: 200, status: 'Planifié' };
                setTransfers((prev) => [next, ...prev]);
                onNotify(`Transfert ${next.id} planifié vers Agadir Sud.`, 'teal');
              }}
              className="rounded-full bg-[#1FA7A0] px-4 py-2 text-[11px] font-extrabold text-white"
            >
              + Nouveau transfert
            </button>
          </div>
          <div className="space-y-2.5">
            {transfers.map((tr) => (
              <div key={tr.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-xs font-black text-[#1FA7A0]">{tr.id} • {tr.sku}</p>
                  <p className="text-xs font-bold text-slate-500">{tr.from} → {tr.to} ({tr.qty} unités)</p>
                </div>
                <Badge tone={tr.status === 'Validé' ? 'green' : 'amber'}>{tr.status}</Badge>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 3 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Ajustements rapides de stock (POST /api/v1/inventory/movements)</h3>
          <div className="mt-4 space-y-2.5">
            {products.slice(0, 6).map((p) => (
              <div key={p.sku} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black">{p.name} <span className="text-xs text-[#1FA7A0]">({p.sku})</span></p>
                  <p className="text-xs text-slate-400">Stock actuel : {p.stock} unités • Entrepôt {p.warehouse}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleQuickAdjust(p.sku, -10)} className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-black text-red-600">-10</button>
                  <button onClick={() => handleQuickAdjust(p.sku, 50)} className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-600">+50</button>
                  <button onClick={() => handleQuickAdjust(p.sku, 250)} className="rounded-full bg-[#E8F7F6] px-3 py-1.5 text-xs font-black text-[#1FA7A0]">+250 Réception</button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 4 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-black">Moteur de valorisation des stocks (stock-valuation-engines)</h3>
              <p className="text-[12px] font-semibold text-slate-400">GET /api/v1/inventory/valuation?method={valuationMethod}</p>
            </div>
            <div className="flex gap-1.5">
              {(['fifo', 'lifo', 'average', 'standard'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setValuationMethod(m)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-black uppercase ${
                    valuationMethod === m ? 'bg-[#1FA7A0] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {m === 'average' ? 'CMUP' : m}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-[#E8F7F6] p-5 text-slate-900">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1FA7A0]">Valeur totale du stock ({valuationMethod.toUpperCase()})</p>
            <p className="mt-1 text-3xl font-black tabular-nums">{totalValuation.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} MAD</p>
          </div>
        </GlassCard>
      )}

      {tab === 5 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Alertes stock faible ({lowStockItems.length} SKU critiques)</h3>
          <div className="mt-4 space-y-2.5">
            {lowStockItems.map((p) => (
              <div key={p.sku} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/40 p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black text-red-700">{p.name} ({p.sku})</p>
                  <p className="text-xs font-bold text-slate-600">Stock : {p.stock} / Seuil d’alerte : {p.threshold} • Fournisseur : {p.supplier}</p>
                </div>
                <button
                  onClick={() => handleQuickAdjust(p.sku, p.threshold * 2)}
                  className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white"
                >
                  Réapprovisionner +{p.threshold * 2}
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      <Modal open={modalOpen} title="Nouveau produit inventaire" subtitle="POST /api/v1/inventory/products" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreateProduct} className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-600">
            Désignation
            <input value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" required />
          </label>
          <label className="text-xs font-bold text-slate-600">
            SKU (auto si vide)
            <input value={newProd.sku} onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })} placeholder="SKU-9920" className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Catégorie
            <select value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm">
              {['Produits frais', 'Surgelés', 'Boissons', 'Hygiène beauté', 'Électronique', 'Automobile'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            Stock initial
            <input type="number" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" required />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Coût d’achat (MAD)
            <input type="number" step="0.01" value={newProd.cost} onChange={(e) => setNewProd({ ...newProd, cost: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" required />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Prix de vente (MAD)
            <input type="number" step="0.01" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm" required />
          </label>
          <div className="sm:col-span-2 mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-slate-100 px-4 py-2 text-xs font-extrabold text-slate-600">
              Annuler
            </button>
            <button type="submit" className="rounded-full bg-[#1FA7A0] px-5 py-2 text-xs font-extrabold text-white">
              Enregistrer le produit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
