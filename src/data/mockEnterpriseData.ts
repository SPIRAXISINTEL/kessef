import type { Tone } from '../components/ui/SharedUI';

export const FRANCHISES = [
  { id: 'tenant-kessef-ma', name: 'KESSEF Hyper SA', code: 'KSF-MA' },
  { id: 'tenant-atlas-dist', name: 'Atlas Distribution', code: 'ATL-02' },
  { id: 'tenant-maroc-fresh', name: 'Maroc Frais Franchise', code: 'MFF-03' },
];

export const BRANCHES = [
  { id: 'branch-casablanca', name: 'Casablanca — Anfa', city: 'Casablanca' },
  { id: 'branch-rabat', name: 'Rabat — Hay Riad', city: 'Rabat' },
  { id: 'branch-marrakech', name: 'Marrakech — Guéliz', city: 'Marrakech' },
  { id: 'branch-tanger', name: 'Tanger — Malabata', city: 'Tanger' },
  { id: 'branch-agadir', name: 'Agadir — Talborjt', city: 'Agadir' },
];

export const WAREHOUSES = [
  { id: 'wh-casa-nord', name: 'Entrepôt Casablanca Nord', city: 'Casablanca' },
  { id: 'wh-tanger-med', name: 'Hub Tanger Med', city: 'Tanger' },
  { id: 'wh-marrakech-sud', name: 'Entrepôt Marrakech Sud', city: 'Marrakech' },
];

export const KPI_DATA: Array<{
  label: string;
  value: string;
  unit?: string;
  delta: string;
  status: string;
  tone: Tone;
  data: number[];
}> = [
  { label: "Chiffre d'affaires du jour", value: '428 540', unit: 'MAD', delta: '+12.4%', status: 'POS temps réel', tone: 'teal', data: [28, 32, 24, 38, 42, 36, 48, 52, 44, 58, 62, 68] },
  { label: 'Marge brute', value: '32,8', unit: '%', delta: '+2.1%', status: 'Toutes franchises', tone: 'green', data: [30, 29, 31, 32, 30, 33, 31, 34, 32, 33, 34, 33] },
  { label: 'Commandes ouvertes', value: '184', delta: '+6.7%', status: '12 urgentes', tone: 'cyan', data: [160, 172, 168, 180, 175, 190, 182, 195, 188, 192, 184, 184] },
  { label: 'Stock critique', value: '27', unit: 'SKU', delta: '-4.3%', status: 'Seuil franchi', tone: 'amber', data: [35, 32, 30, 28, 31, 29, 26, 28, 25, 27, 28, 27] },
  { label: 'Alertes fiscales DGI', value: '3', delta: '-25.0%', status: 'TVA Q4 à déclarer', tone: 'red', data: [6, 5, 4, 5, 3, 4, 3, 2, 4, 3, 3, 3] },
  { label: 'Performance entrepôt', value: '94,2', unit: '%', delta: '+1.8%', status: 'WMS Casablanca', tone: 'cyan', data: [88, 90, 89, 92, 91, 93, 92, 94, 93, 95, 94, 94] },
  { label: 'Ventes POS temps réel', value: '1 248', unit: 'tickets', delta: '+8.9%', status: '8 caisses actives', tone: 'green', data: [800, 920, 980, 1050, 1100, 1180, 1200, 1250, 1280, 1300, 1280, 1248] },
  { label: 'Prévisions IA', value: '+18,3', unit: '%', delta: 'Conf. 92%', status: 'Modèle v3.2', tone: 'purple', data: [10, 12, 14, 13, 15, 16, 17, 18, 17, 19, 18, 18] },
];

export type ZoneItem = {
  id: string;
  aisle: string;
  name: string;
  floor: number;
  occ: number;
  sku: number;
  capacity: number;
  slots: number;
  temp: string;
  status: 'normal' | 'alerte' | 'critique';
  gradient: string;
  ring: string;
};

export const INITIAL_ZONES: ZoneItem[] = [
  { id: 'Z-A1', aisle: 'Allée A1-A8', name: 'Produits frais', floor: 0, occ: 78, sku: 4200, capacity: 550, slots: 120, temp: '4°C', status: 'normal', gradient: 'from-emerald-400/20 to-teal-400/10', ring: 'ring-emerald-200' },
  { id: 'Z-B1', aisle: 'Allée B1-B4', name: 'Surgelés', floor: 3, occ: 92, sku: 1800, capacity: 300, slots: 24, temp: '-18°C', status: 'critique', gradient: 'from-cyan-400/20 to-sky-400/10', ring: 'ring-cyan-200' },
  { id: 'Z-C1', aisle: 'Allée C1-C6', name: 'Boissons', floor: 0, occ: 64, sku: 3100, capacity: 790, slots: 285, temp: '18°C', status: 'normal', gradient: 'from-amber-400/20 to-yellow-400/10', ring: 'ring-amber-200' },
  { id: 'Z-D1', aisle: 'Allée D1-D3', name: 'Électronique', floor: 1, occ: 41, sku: 950, capacity: 695, slots: 410, temp: '21°C', status: 'normal', gradient: 'from-violet-400/20 to-purple-400/10', ring: 'ring-violet-200' },
  { id: 'Z-E1', aisle: 'Allée E1-E5', name: 'Hygiène beauté', floor: 0, occ: 86, sku: 2600, capacity: 550, slots: 77, temp: '20°C', status: 'alerte', gradient: 'from-rose-400/20 to-pink-400/10', ring: 'ring-rose-200' },
  { id: 'Z-F1', aisle: 'Allée F1-F4', name: 'Fournitures bureau', floor: 2, occ: 33, sku: 740, capacity: 790, slots: 530, temp: '20°C', status: 'normal', gradient: 'from-slate-400/15 to-gray-400/10', ring: 'ring-slate-200' },
  { id: 'Z-G1', aisle: 'Allée G1-G6', name: 'Textile', floor: 1, occ: 71, sku: 2200, capacity: 720, slots: 210, temp: '19°C', status: 'normal', gradient: 'from-lime-400/20 to-green-400/10', ring: 'ring-lime-200' },
  { id: 'Z-H1', aisle: 'Allée H1-H4', name: 'Automobile', floor: 2, occ: 58, sku: 1260, capacity: 810, slots: 340, temp: '22°C', status: 'normal', gradient: 'from-blue-400/20 to-indigo-400/10', ring: 'ring-blue-200' },
];

export type RealtimeEventItem = {
  id: string;
  title: string;
  topic: string;
  time: string;
  sev: 'success' | 'warning' | 'danger' | 'info' | 'ai';
};

export const INITIAL_REALTIME_EVENTS: RealtimeEventItem[] = [
  { id: 'ev-1', title: 'Réception validée — Entrepôt Casablanca', topic: 'wms.shipment.received', time: '2 min', sev: 'success' },
  { id: 'ev-2', title: 'Alerte TVA Q4 — Écart détecté par IA', topic: 'ai.anomaly.detected', time: '8 min', sev: 'warning' },
  { id: 'ev-3', title: 'POS Agadir — Session #142 fermée', topic: 'pos.session.closed', time: '14 min', sev: 'info' },
  { id: 'ev-4', title: 'Stock critique SKU-4588 Lait UHT 1L', topic: 'inventory.stock.low-alert', time: '22 min', sev: 'danger' },
  { id: 'ev-5', title: 'Sync WMS↔PCM Marrakech terminée', topic: 'sync.wms-pcm.completed', time: '31 min', sev: 'success' },
  { id: 'ev-6', title: 'Facture #FA-2026-00847 validée DGI', topic: 'fiscal.invoice.validated', time: '38 min', sev: 'success' },
  { id: 'ev-7', title: 'IA : Prévision +35% Boissons weekend', topic: 'ai.forecast.ready', time: '45 min', sev: 'ai' },
  { id: 'ev-8', title: 'Écriture #EC-4521 postée — PCG classe 6', topic: 'accounting.journal-entry.posted', time: '52 min', sev: 'info' },
];

export type ProductItem = {
  sku: string;
  barcode: string;
  name: string;
  category: string;
  brand: string;
  cost: number;
  price: number;
  vat: '0%' | '7%' | '10%' | '14%' | '20%';
  stock: number;
  batch: string;
  expiry: string;
  supplier: string;
  warehouse: string;
  threshold: number;
};

export const INITIAL_PRODUCTS: ProductItem[] = [
  { sku: 'SKU-4588', barcode: '6111245000102', name: 'Lait UHT 1L', category: 'Produits frais', brand: 'Jaouda', cost: 6.20, price: 8.90, vat: '10%', stock: 27, batch: 'B-2026-05', expiry: '2026-07-12', supplier: 'Fournisseur Casa', warehouse: 'Casablanca', threshold: 120 },
  { sku: 'SKU-7781', barcode: '6111245000188', name: 'Eau minérale 1.5L', category: 'Boissons', brand: 'Sidi Ali', cost: 3.40, price: 5.50, vat: '20%', stock: 3420, batch: 'B-2026-04', expiry: '2027-01-02', supplier: 'Atlas Drinks', warehouse: 'Rabat', threshold: 600 },
  { sku: 'SKU-9024', barcode: '6111245000301', name: 'Détergent 3L', category: 'Hygiène beauté', brand: 'Klean', cost: 24.00, price: 39.90, vat: '20%', stock: 420, batch: 'B-2026-02', expiry: '2028-02-20', supplier: 'Casa Chimie', warehouse: 'Marrakech', threshold: 180 },
  { sku: 'SKU-3312', barcode: '6111245000415', name: 'Huile olive 1L', category: 'Produits frais', brand: 'Olea', cost: 48.00, price: 69.90, vat: '7%', stock: 890, batch: 'B-2026-01', expiry: '2027-06-30', supplier: 'Coopérative Fès', warehouse: 'Casablanca', threshold: 200 },
  { sku: 'SKU-5567', barcode: '6111245000528', name: 'Café moulu 250g', category: 'Boissons', brand: 'Dubois', cost: 32.50, price: 45.90, vat: '14%', stock: 1560, batch: 'B-2026-03', expiry: '2027-03-15', supplier: 'Import EU', warehouse: 'Tanger', threshold: 300 },
  { sku: 'SKU-6110', barcode: '6111245000634', name: 'Filet saumon surgelé 1kg', category: 'Surgelés', brand: 'NordicSea', cost: 88.00, price: 129.00, vat: '20%', stock: 42, batch: 'B-2026-08', expiry: '2026-11-20', supplier: 'Maroc Cold', warehouse: 'Casablanca', threshold: 80 },
  { sku: 'SKU-8122', barcode: '6111245000791', name: 'Téléviseur Smart 50"', category: 'Électronique', brand: 'VisioTech', cost: 2850.00, price: 3690.00, vat: '20%', stock: 64, batch: 'B-2026-01', expiry: '2030-01-01', supplier: 'TechMaghreb', warehouse: 'Casablanca', threshold: 15 },
  { sku: 'SKU-2290', barcode: '6111245000844', name: 'Huile moteur 5W40 5L', category: 'Automobile', brand: 'AutoPlus', cost: 185.00, price: 259.00, vat: '20%', stock: 310, batch: 'B-2026-02', expiry: '2029-12-31', supplier: 'LubMaroc', warehouse: 'Tanger', threshold: 60 },
];

export type JournalEntryItem = {
  id: string;
  num: string;
  date: string;
  account: string;
  libelle: string;
  debit: number;
  credit: number;
  tva: string;
  currency: string;
  reference: string;
  costCenter: string;
  attachment: string;
  status: 'posted' | 'draft';
};

export const INITIAL_JOURNAL_ENTRIES: JournalEntryItem[] = [
  { id: 'je-1', num: 'EC-4521', date: '2026-01-15', account: '6111', libelle: 'Achat marchandises Jaouda', debit: 48200, credit: 48200, tva: '10%', currency: 'MAD', reference: 'BL-2026-441', costCenter: 'CC-CASA-01', attachment: 'facture_jaouda.pdf', status: 'posted' },
  { id: 'je-2', num: 'EC-4522', date: '2026-01-15', account: '7111', libelle: 'Vente POS Session #138', debit: 12890, credit: 12890, tva: '20%', currency: 'MAD', reference: 'Z-138', costCenter: 'CC-POS-03', attachment: 'ticket_z138.pdf', status: 'posted' },
  { id: 'je-3', num: 'EC-4523', date: '2026-01-16', account: '6171', libelle: 'Salaires janvier 2026 + CNSS', debit: 186500, credit: 186500, tva: '0%', currency: 'MAD', reference: 'PAIE-0126', costCenter: 'CC-RH-01', attachment: 'journal_paie.xlsx', status: 'draft' },
  { id: 'je-4', num: 'EC-4524', date: '2026-01-16', account: '4455', libelle: 'TVA collectée S1-Janvier', debit: 32450, credit: 32450, tva: '20%', currency: 'MAD', reference: 'TVA-0126', costCenter: 'CC-FISC-01', attachment: 'etat_tva.pdf', status: 'draft' },
];

export const PCG_CLASSES = [
  { code: '1', label: 'Financement permanent', count: 42, balance: '12 450 000 MAD', accounts: ['1111 Capital social', '1140 Réserve légale', '1481 Emprunts'] },
  { code: '2', label: 'Actif immobilisé', count: 87, balance: '8 230 000 MAD', accounts: ['2321 Bâtiments', '2332 Matériel et outillage', '2355 Matériel informatique'] },
  { code: '3', label: 'Actif circulant (Stocks & Créances)', count: 156, balance: '4 780 000 MAD', accounts: ['3111 Marchandises', '3421 Clients', '3455 État TVA récupérable'] },
  { code: '4', label: 'Passif circulant (Fournisseurs & État)', count: 234, balance: '3 120 000 MAD', accounts: ['4411 Fournisseurs', '4441 CNSS', '4455 État TVA facturée'] },
  { code: '5', label: 'Trésorerie', count: 28, balance: '2 890 000 MAD', accounts: ['5141 Banques', '5161 Caisses', '5541 Crédits escompte'] },
  { code: '6', label: 'Comptes de charges', count: 312, balance: '18 640 000 MAD', accounts: ['6111 Achats de marchandises', '6131 Locations', '6171 Rémunérations personnel'] },
  { code: '7', label: 'Comptes de produits', count: 198, balance: '24 120 000 MAD', accounts: ['7111 Ventes de marchandises', '7121 Ventes biens produits', '7381 Intérêts perçus'] },
];

export type InvoiceItem = {
  id: string;
  number: string;
  customer: string;
  ice: string;
  date: string;
  ht: number;
  vatRate: string;
  vat: number;
  ttc: number;
  status: 'draft' | 'validated' | 'submitted';
  icv?: string;
  tpiRef?: string;
};

export const INITIAL_INVOICES: InvoiceItem[] = [
  { id: 'inv-1', number: 'FA-2026-00847', customer: 'Marjane Holding SA', ice: '001548921000045', date: '2026-01-15', ht: 120000, vatRate: '20%', vat: 24000, ttc: 144000, status: 'submitted', icv: 'ICV-DGI-948271', tpiRef: 'TPI-MA-88412' },
  { id: 'inv-2', number: 'FA-2026-00848', customer: 'Aswak Franchise Rabat', ice: '002310489000012', date: '2026-01-16', ht: 45500, vatRate: '20%', vat: '20%' === '20%' ? 9100 : 0, ttc: 54600, status: 'validated', icv: 'ICV-DGI-948305' },
  { id: 'inv-3', number: 'FA-2026-00849', customer: 'Boucherie Atlas SARL', ice: '001988234000088', date: '2026-01-16', ht: 18900, vatRate: '10%', vat: 1890, ttc: 20790, status: 'draft' },
];
