// ═══════════════════════════════════════════════════════════════
// KESSEF Enterprise — Complete Route Registry
// Maps frontend routes to backend API Gateway + NestJS endpoints
// ═══════════════════════════════════════════════════════════════
// API Gateway:  http://localhost:3000/api/v1/  (Express + JWT)
// NestJS API:   http://localhost:4000/api/v1/  (NestJS + TypeORM)
// Swagger Docs: http://localhost:4000/docs
// Nginx Proxy:  http://localhost:80  → /api → gateway
// ═══════════════════════════════════════════════════════════════

// ── AUTH /api/v1/auth ────────────────────────────────────────
export const authRoutes = {
  POST: ['/auth/login', '/auth/register', '/auth/refresh', '/auth/change-password', '/auth/logout'],
  GET: ['/auth/me'],
} as const;

// ── ACCOUNTING /api/v1/accounting ────────────────────────────
export const accountingRoutes = {
  GET: [
    '/accounting/accounts',            // PCG Chart of Accounts
    '/accounting/journal-entries',     // List entries (page, limit, startDate, endDate)
    '/accounting/trial-balance',       // Generate trial balance (startDate, endDate)
    '/accounting/balance-sheet',       // Generate balance sheet (asOfDate)
    '/accounting/income-statement',    // Generate income statement (startDate, endDate)
  ],
  POST: [
    '/accounting/journal-entries',     // Create journal entry
    '/accounting/journal-entries/:id/post', // Post entry
  ],
} as const;

// ── FISCAL /api/v1/fiscal ────────────────────────────────────
export const fiscalRoutes = {
  GET: [
    '/fiscal/fiscal-years',            // List fiscal years
    '/fiscal/invoices',                // List invoices (status, page, limit)
    '/fiscal/vat-declarations',        // Get VAT declarations
    '/fiscal/is-declarations',         // Get IS declarations (fiscalYear)
    '/fiscal/tpi-status',              // TPI integration status
  ],
  POST: [
    '/fiscal/invoices',                // Create invoice
    '/fiscal/invoices/:id/validate',   // Validate with DGI → returns ICV
    '/fiscal/invoices/:id/submit',     // Submit to TPI
    '/fiscal/vat-declarations',        // Generate VAT declaration (period)
  ],
} as const;

// ── INVENTORY /api/v1/inventory ──────────────────────────────
export const inventoryRoutes = {
  GET: [
    '/inventory/warehouses',           // List warehouses
    '/inventory/products',             // List products (category, search, page, limit)
    '/inventory/stock',                // Stock levels (warehouseId, productId)
    '/inventory/movements',            // List movements (type, startDate, endDate)
    '/inventory/transfers',            // List transfers
    '/inventory/valuation',            // Stock valuation (method=fifo|lifo|average|standard, warehouseId)
  ],
  POST: [
    '/inventory/products',             // Create product
    '/inventory/movements',            // Create stock movement
    '/inventory/transfers',            // Create transfer
  ],
} as const;

// ── WMS /api/v1/wms ──────────────────────────────────────────
export const wmsRoutes = {
  GET: [
    '/wms/dashboard',                  // WMS dashboard summary
    '/wms/inbound',                    // List inbound shipments
    '/wms/outbound',                   // List outbound shipments
    '/wms/picking',                    // List picking tasks
    '/wms/counts',                     // List inventory counts
  ],
  POST: [
    '/wms/inbound',                    // Create inbound shipment
    '/wms/outbound',                   // Create outbound shipment
    '/wms/picking',                    // Create picking task
    '/wms/counts',                     // Create inventory count
    '/wms/sync',                       // Sync WMS ↔ PCM
  ],
} as const;

// ── POS /api/v1/pos ──────────────────────────────────────────
export const posRoutes = {
  GET: [
    '/pos/sessions',                   // List POS sessions
    '/pos/sales',                      // List sales (sessionId, date)
    '/pos/products',                   // POS products (search, category)
    '/pos/customers',                  // POS customers (search)
  ],
  POST: [
    '/pos/sessions',                   // Open POS session (userId, warehouseId)
    '/pos/sessions/:id/close',         // Close session (closingCash, notes)
    '/pos/sales',                      // Create sale
    '/pos/payments',                   // Process payment
  ],
} as const;

// ── PCM /api/v1/pcm ──────────────────────────────────────────
export const pcmRoutes = {
  GET: [
    '/pcm/dashboard',                  // PCM dashboard
    '/pcm/entries',                    // List accounting entries (startDate, endDate, type)
    '/pcm/reconciliation',             // Reconciliation status
    '/pcm/reports',                    // PCM reports (type, startDate, endDate)
  ],
  POST: [
    '/pcm/entries',                    // Create accounting entry
    '/pcm/sync',                       // Sync PCM ↔ WMS
  ],
} as const;

// ── FAE /api/v1/fae ──────────────────────────────────────────
export const faeRoutes = {
  GET: [
    '/fae/config',                     // FAE configuration
    '/fae/test',                       // Test FAE connection
  ],
  POST: [
    '/fae/sign',                       // Sign document (documentHash, documentType)
    '/fae/verify',                     // Verify signature (signature, documentHash)
    '/fae/icc',                        // Generate ICC (invoiceData)
  ],
  PUT: [
    '/fae/config',                     // Update FAE config
  ],
} as const;

// ── AI /api/v1/ai ────────────────────────────────────────────
export const aiRoutes = {
  GET: [
    '/ai/insights',                    // AI insights (type, startDate, endDate)
    '/ai/predictions',                 // Predictions (model, entityId)
    '/ai/anomalies',                   // Anomalies (startDate, endDate, severity)
    '/ai/recommendations',             // Recommendations (category)
    '/ai/models',                      // Model status
  ],
  POST: [
    '/ai/analyze',                     // Analyze data (dataType, parameters)
    '/ai/models/:id/train',            // Train model
  ],
} as const;

// ── USERS /api/v1/users ──────────────────────────────────────
export const userRoutes = {
  GET: ['/users', '/users/:id'],
  POST: ['/users'],
  PUT: ['/users/:id'],
  DELETE: ['/users/:id'],
} as const;

// ── ALL FRONTEND ROUTES ──────────────────────────────────────
export const allRoutes = [
  '/dashboard',
  '/dashboard/executif',
  '/dashboard/operations',
  '/dashboard/finance',
  '/dashboard/logistique',
  '/comptabilite',
  '/comptabilite/plan-comptable',
  '/comptabilite/ecritures',
  '/comptabilite/grand-livre',
  '/comptabilite/balance',
  '/comptabilite/bilan',
  '/comptabilite/resultat',
  '/comptabilite/tva',
  '/comptabilite/rapprochement',
  '/comptabilite/immobilisations',
  '/fiscalite',
  '/fiscalite/tva',
  '/fiscalite/dgi',
  '/fiscalite/e-facture',
  '/fiscalite/tpi',
  '/fiscalite/declarations',
  '/fiscalite/archives',
  '/inventaire',
  '/inventaire/produits',
  '/inventaire/categories',
  '/inventaire/transferts',
  '/inventaire/ajustements',
  '/inventaire/valorisation',
  '/inventaire/stock-faible',
  '/wms',
  '/wms/reception',
  '/wms/mise-en-stock',
  '/wms/picking',
  '/wms/packing',
  '/wms/expedition',
  '/wms/retours',
  '/wms/carte-entrepot',
  '/wms/scanner',
  '/pos',
  '/pos/caisse',
  '/pos/sessions',
  '/pos/ventes',
  '/pos/remboursements',
  '/pos/promotions',
  '/pos/fidelite',
  '/pos/cloture',
  '/crm',
  '/crm/clients',
  '/crm/fidelite',
  '/crm/campagnes',
  '/crm/support',
  '/achats',
  '/achats/fournisseurs',
  '/achats/commandes',
  '/achats/receptions',
  '/achats/contrats',
  '/rh',
  '/rh/employes',
  '/rh/presence',
  '/rh/paie',
  '/rh/conges',
  '/ia',
  '/ia/insights',
  '/ia/predictions',
  '/ia/anomalies',
  '/ia/recommandations',
  '/ia/modeles',
  '/analytics',
  '/analytics/ventes',
  '/analytics/logistique',
  '/analytics/financier',
  '/analytics/franchises',
  '/admin',
  '/admin/utilisateurs',
  '/admin/roles',
  '/admin/permissions',
  '/admin/api',
  '/admin/securite',
  '/admin/logs',
  '/settings',
  '/settings/societe',
  '/settings/branches',
  '/settings/devise',
  '/settings/theme',
  '/settings/notifications',
] as const;

// ── KAFKA TOPICS (from packages/kafka-events) ────────────────
export const kafkaTopics = {
  ACCOUNTING: {
    JOURNAL_ENTRY_CREATED: 'accounting.journal-entry.created',
    JOURNAL_ENTRY_POSTED: 'accounting.journal-entry.posted',
    ACCOUNT_CREATED: 'accounting.account.created',
    BALANCE_UPDATED: 'accounting.balance.updated',
  },
  FISCAL: {
    INVOICE_CREATED: 'fiscal.invoice.created',
    INVOICE_VALIDATED: 'fiscal.invoice.validated',
    INVOICE_SUBMITTED: 'fiscal.invoice.submitted',
    VAT_DECLARATION_CREATED: 'fiscal.vat-declaration.created',
  },
  INVENTORY: {
    STOCK_UPDATED: 'inventory.stock.updated',
    STOCK_LOW_ALERT: 'inventory.stock.low-alert',
    MOVEMENT_CREATED: 'inventory.movement.created',
    TRANSFER_CREATED: 'inventory.transfer.created',
    PRODUCT_CREATED: 'inventory.product.created',
  },
  POS: {
    SALE_CREATED: 'pos.sale.created',
    SESSION_OPENED: 'pos.session.opened',
    SESSION_CLOSED: 'pos.session.closed',
    PAYMENT_PROCESSED: 'pos.payment.processed',
  },
  WMS: {
    SHIPMENT_RECEIVED: 'wms.shipment.received',
    SHIPMENT_DISPATCHED: 'wms.shipment.dispatched',
    COUNT_COMPLETED: 'wms.count.completed',
  },
  AI: {
    INSIGHT_GENERATED: 'ai.insight.generated',
    ANOMALY_DETECTED: 'ai.anomaly.detected',
    FORECAST_READY: 'ai.forecast.ready',
    RECOMMENDATION_GENERATED: 'ai.recommendation.generated',
  },
  SYNC: {
    WMS_PCM_SYNC_REQUESTED: 'sync.wms-pcm.requested',
    WMS_PCM_SYNC_COMPLETED: 'sync.wms-pcm.completed',
    ACCOUNTING_SYNC_REQUESTED: 'sync.accounting.requested',
  },
} as const;

// ── BACKEND SERVICES MAP ─────────────────────────────────────
export const backendServices = {
  apiGateway: { port: 3000, url: '/api/v1/' },
  nestjs: { port: 4000, url: '/api/v1/' },
  swagger: { port: 4000, url: '/docs' },
  nginx: { port: 80, routes: ['/api', '/dashboard', '/pcm', '/pos', '/wms'] },
  postgres: { port: 5432, version: '14-alpine' },
  redis: { port: 6379, version: '7-alpine' },
  kafka: { port: 9092, version: '7.5.0' },
  elasticsearch: { port: 9200, version: '8.10.0' },
  prometheus: { port: 9090, version: '2.47.0' },
  grafana: { port: 3001, version: '10.1.0' },
  frontend: {
    dashboardAdmin: 5173,
    pcm: 5174,
    pos: 5175,
    wms: 5176,
  },
} as const;

// ── AUTH MIDDLEWARE ─────────────────────────────────────────
export const authHeaders = {
  required: ['Authorization: Bearer <token>', 'X-Tenant-ID: <tenant-id>'],
  optional: ['Accept-Language: fr-MA | ar-MA | en-US'],
  tokenExpiry: '24h',
  refreshExpiry: '7d',
  corsOrigins: ['http://localhost:3000', 'http://localhost:5173'],
  rateLimit: { windowMs: 900000, max: 100 },
} as const;

// ── PCG CLASSES (Maroc-accounting-pcm) ───────────────────────
export const pcgClasses = {
  '1': 'Capitaux propres et passif non courant',
  '2': 'Immobilisations',
  '3': 'Stocks et en-cours',
  '4': 'Comptes de tiers',
  '5': 'Comptes financiers',
  '6': 'Comptes de charges',
  '7': 'Comptes de produits',
} as const;

// ── VAT RATES ────────────────────────────────────────────────
export const vatRates = ['0%', '7%', '10%', '14%', '20%'] as const;
