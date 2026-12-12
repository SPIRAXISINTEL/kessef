import { useState } from 'react';
import { wmsApi } from '../api';
import { Badge, GlassCard, Modal } from '../components/ui/SharedUI';
import type { ZoneItem } from '../data/mockEnterpriseData';
import { executeApi } from '../services/apiBridge';

export function WarehouseMapWidget({
  zones,
  warehouseName,
  onSelectZone,
  dark,
}: {
  zones: ZoneItem[];
  warehouseName: string;
  onSelectZone?: (z: ZoneItem) => void;
  dark?: boolean;
}) {
  const [floor, setFloor] = useState<number>(-1);
  const [heatmap, setHeatmap] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  const floors = [
    { label: 'Tous', id: -1 },
    { label: 'RDC', id: 0 },
    { label: '1er étage', id: 1 },
    { label: '2e étage', id: 2 },
    { label: 'Zone froide', id: 3 },
  ];

  const visibleZones = floor === -1 ? zones : zones.filter((z) => z.floor === floor);

  return (
    <GlassCard dark={dark} className={`p-5 ${fullscreen ? 'fixed inset-4 z-[90] overflow-y-auto' : ''}`} hover={false}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black tracking-tight">Carte entrepôt — {warehouseName}</h2>
          <p className="text-[12px] font-semibold text-slate-400">
            GET /api/v1/wms/dashboard • Navigation allées • Occupation temps réel
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {floors.map((f) => (
            <button
              key={f.label}
              onClick={() => setFloor(f.id)}
              className={`rounded-full px-3.5 py-2 text-[11px] font-extrabold transition ${
                floor === f.id ? 'bg-[#1FA7A0] text-white shadow-lg' : 'bg-white text-slate-500 hover:text-[#1FA7A0]'
              }`}
            >
              {f.label}
            </button>
          ))}
          <button
            onClick={() => setHeatmap((h) => !h)}
            className={`rounded-full px-3.5 py-2 text-[11px] font-extrabold transition ${
              heatmap ? 'bg-violet-600 text-white' : 'bg-white text-slate-500'
            }`}
          >
            Heatmap
          </button>
          <button
            onClick={() => setZoom((z) => (z >= 1.12 ? 1 : 1.06))}
            className="h-9 w-9 rounded-full bg-white text-xs font-black text-slate-600 shadow-sm"
            title="Zoom"
          >
            {zoom > 1 ? '1×' : '🔍'}
          </button>
          <button
            onClick={() => setFullscreen((f) => !f)}
            className="h-9 w-9 rounded-full bg-white text-xs font-black text-slate-600 shadow-sm"
            title="Plein écran"
          >
            {fullscreen ? '✕' : '⤢'}
          </button>
        </div>
      </div>

      <div
        className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4 transition-transform duration-300"
        style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
      >
        {visibleZones.map((z) => {
          const heatBg = heatmap
            ? z.occ >= 85
              ? 'from-red-500/25 to-orange-400/15 ring-red-300'
              : z.occ >= 65
                ? 'from-amber-400/25 to-yellow-300/15 ring-amber-300'
                : 'from-emerald-400/20 to-teal-400/10 ring-emerald-200'
            : `${z.gradient} ${z.ring}`;
          return (
            <button
              key={z.id}
              onClick={() => onSelectZone?.(z)}
              className={`group relative overflow-hidden rounded-[24px] bg-gradient-to-br ${heatBg} p-5 text-left ring-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-slate-500">{z.aisle}</p>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    z.status === 'critique' ? 'bg-red-500 animate-ping' : z.status === 'alerte' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
              </div>
              <h3 className="mt-1 text-[15px] font-black text-slate-900">{z.name}</h3>
              <div
                className="absolute inset-x-0 bottom-0 bg-[#1FA7A0]/[.08] transition-all duration-700 group-hover:bg-[#1FA7A0]/[.15]"
                style={{ height: `${z.occ}%` }}
              />
              <div className="relative mt-12 flex items-end justify-between">
                <div>
                  <p className="text-[36px] font-black leading-none tracking-tight text-slate-900">{z.occ}%</p>
                  <p className="text-[11px] font-bold text-slate-500">occupé</p>
                </div>
                <div className="space-y-0.5 text-right text-[11px] font-bold text-slate-600">
                  <p>{z.sku.toLocaleString('fr-FR')} SKU</p>
                  <p>{z.slots} slots libres</p>
                  <p>{z.temp}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}

export function WmsView({
  tab,
  zones,
  warehouseName,
  onNotify,
  dark,
}: {
  tab: number;
  zones: ZoneItem[];
  warehouseName: string;
  onNotify: (msg: string, tone?: 'teal' | 'green' | 'amber' | 'red') => void;
  dark?: boolean;
}) {
  const [selectedZone, setSelectedZone] = useState<ZoneItem | null>(null);
  const [pickingTasks, setPickingTasks] = useState([
    { id: 'PK-2847', zone: 'Produits frais (A3)', items: 24, operator: 'Karim B.', priority: 'Urgent', status: 'En cours' },
    { id: 'PK-2848', zone: 'Boissons (C2)', items: 48, operator: 'Salma M.', priority: 'Normal', status: 'En attente' },
    { id: 'PK-2849', zone: 'Surgelés (B1)', items: 16, operator: 'Omar T.', priority: 'Urgent', status: 'Terminé' },
  ]);
  const [inboundList, setInboundList] = useState([
    { id: 'INB-904', supplier: 'Centrale Laitière Jaouda', dock: 'Quai #2', pallets: 18, status: 'Contrôle qualité' },
    { id: 'INB-905', supplier: 'Atlas Drinks Sidi Ali', dock: 'Quai #4', pallets: 32, status: 'Réceptionné' },
  ]);
  const [pdaScanInput, setPdaScanInput] = useState('6111245000102');
  const [pdaLog, setPdaLog] = useState<string[]>([
    '14:32:10 — Scan 6111245000102 → Lait UHT 1L (+24 col. Quai #2)',
    '14:29:04 — Put-away confirmé Allée A3-Slot 14',
  ]);

  const handleCompletePicking = async (id: string) => {
    await executeApi('POST', '/api/v1/wms/picking', () => wmsApi.createPickingTask({ id, status: 'completed' }), { id }, 'wms.count.completed');
    setPickingTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'Terminé' } : t)));
    onNotify(`Picking ${id} validé et synchronisé.`, 'green');
  };

  const handleReceiveInbound = async (id: string) => {
    await executeApi('POST', '/api/v1/wms/inbound', () => wmsApi.createInboundShipment({ id }), { id }, 'wms.shipment.received');
    setInboundList((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'Réceptionné' } : x)));
    onNotify(`Réception ${id} validée sur quai.`, 'teal');
  };

  const handlePdaScan = async (action: string) => {
    const line = `${new Date().toLocaleTimeString('fr-FR')} — [${action}] Code-barres ${pdaScanInput}`;
    await executeApi('POST', '/api/v1/wms/sync', () => wmsApi.syncWithPCM(), { action, barcode: pdaScanInput }, 'sync.wms-pcm.completed');
    setPdaLog((prev) => [line, ...prev]);
    onNotify(`PDA Zebra : ${action} enregistré (${pdaScanInput}).`, 'green');
  };

  return (
    <div className="space-y-4">
      {(tab === 6 || tab === 0) && (
        <WarehouseMapWidget zones={zones} warehouseName={warehouseName} onSelectZone={setSelectedZone} dark={dark} />
      )}

      {tab === 0 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-black">Réceptions quais (GET /api/v1/wms/inbound)</h3>
              <p className="text-[12px] font-semibold text-slate-400">Contrôle palettes, lots et températures à l’arrivée</p>
            </div>
            <button
              onClick={() => handleReceiveInbound('INB-904')}
              className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white"
            >
              Valider Quai #2
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {inboundList.map((inb) => (
              <div key={inb.id} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black text-[#1FA7A0]">{inb.id} — {inb.dock}</p>
                  <p className="text-xs font-bold text-slate-600">{inb.supplier} • {inb.pallets} palettes</p>
                </div>
                <Badge tone={inb.status === 'Réceptionné' ? 'green' : 'amber'}>{inb.status}</Badge>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 1 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Put-away — Mise en stock intelligente</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['Palette #PAL-412', 'Lait UHT 1L', 'Recommandé : Zone A3-12 (4°C)'],
              ['Palette #PAL-413', 'Sidi Ali 1.5L', 'Recommandé : Zone C1-08 (18°C)'],
              ['Palette #PAL-414', 'Saumon surgelé', 'Recommandé : Zone B2-01 (-18°C)'],
            ].map(([pal, prod, slot]) => (
              <div key={pal} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <p className="text-xs font-black text-[#1FA7A0]">{pal}</p>
                <p className="mt-1 text-sm font-extrabold">{prod}</p>
                <p className="mt-1 text-xs text-slate-500">{slot}</p>
                <button
                  onClick={() => onNotify(`${pal} rangée dans ${slot.replace('Recommandé : ', '')}.`, 'green')}
                  className="mt-3 w-full rounded-xl bg-[#E8F7F6] py-2 text-xs font-black text-[#1FA7A0]"
                >
                  Confirmer rangement
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 2 && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">Vagues de Picking (GET /api/v1/wms/picking)</h3>
          <div className="mt-4 space-y-2.5">
            {pickingTasks.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <div>
                  <p className="text-sm font-black text-[#1FA7A0]">{t.id} • {t.zone}</p>
                  <p className="text-xs font-semibold text-slate-500">{t.items} lignes • Préparateur : {t.operator} • {t.priority}</p>
                </div>
                {t.status === 'Terminé' ? (
                  <Badge tone="green">✓ Terminé</Badge>
                ) : (
                  <button
                    onClick={() => handleCompletePicking(t.id)}
                    className="rounded-full bg-[#1FA7A0] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Clôturer picking
                  </button>
                )}
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {(tab === 3 || tab === 4 || tab === 5) && (
        <GlassCard dark={dark} className="p-5" hover={false}>
          <h3 className="text-[15px] font-black">
            {tab === 3 ? 'Station Packing & Colisage' : tab === 4 ? 'Expéditions & Quais de départ (POST /wms/outbound)' : 'Gestion des Retours & SAV Logistique'}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['EXP-882', 'Hypermarché Marrakech', '14 rolls • Camion #04'],
              ['EXP-883', 'Franchise Rabat Hay Riad', '22 rolls • Camion #02'],
              ['EXP-884', 'Aswak Tanger', '19 rolls • Camion #07'],
            ].map(([code, dest, meta]) => (
              <div key={code} className="rounded-2xl border border-slate-100 bg-white p-4 text-slate-900">
                <p className="text-xs font-black text-[#1FA7A0]">{code}</p>
                <p className="mt-1 text-sm font-extrabold">{dest}</p>
                <p className="mt-1 text-xs text-slate-500">{meta}</p>
                <button
                  onClick={() => onNotify(`Bon d'expédition ${code} validé et transmis au transporteur.`, 'teal')}
                  className="mt-3 rounded-full bg-slate-900 px-3.5 py-1.5 text-[11px] font-extrabold text-white"
                >
                  Imprimer BL / Étiquette
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {tab === 7 && (
        <div className="mx-auto max-w-md rounded-[36px] border-4 border-slate-800 bg-slate-950 p-5 text-white shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-[#1FA7A0]">PDA Zebra TC52 — Offline Ready</span>
            <Badge tone="green">Sync Kafka</Badge>
          </div>
          <input
            value={pdaScanInput}
            onChange={(e) => setPdaScanInput(e.target.value)}
            className="h-14 w-full rounded-2xl bg-slate-900 px-4 font-mono text-lg font-black text-emerald-300 outline-none ring-1 ring-slate-700"
            placeholder="Scanner code-barres..."
          />
          <div className="mt-4 grid grid-cols-2 gap-3">
            {['Réception', 'Put-away', 'Picking', 'Inventaire'].map((action) => (
              <button
                key={action}
                onClick={() => handlePdaScan(action)}
                className="min-h-[68px] rounded-2xl bg-[#1FA7A0] text-sm font-black text-white shadow-lg active:scale-95"
              >
                {action}
              </button>
            ))}
          </div>
          <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-900 p-3 text-[11px] font-mono text-slate-300">
            {pdaLog.map((l, idx) => (
              <p key={idx}>{l}</p>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selectedZone)}
        title={selectedZone ? `Zone : ${selectedZone.name} (${selectedZone.aisle})` : ''}
        subtitle={selectedZone ? `Capacité ${selectedZone.capacity} emplacements • Température ${selectedZone.temp}` : ''}
        onClose={() => setSelectedZone(null)}
      >
        {selectedZone && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-400">Occupation</p>
                <p className="text-2xl font-black text-[#1FA7A0]">{selectedZone.occ}%</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-400">SKU actifs</p>
                <p className="text-2xl font-black">{selectedZone.sku.toLocaleString('fr-FR')}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-400">Slots libres</p>
                <p className="text-2xl font-black text-emerald-600">{selectedZone.slots}</p>
              </div>
            </div>
            <button
              onClick={() => {
                onNotify(`Mission de réapprovisionnement créée pour ${selectedZone.name}.`, 'teal');
                setSelectedZone(null);
              }}
              className="w-full rounded-full bg-[#1FA7A0] py-3 text-xs font-extrabold text-white"
            >
              Lancer une vague de picking / contrôle
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
