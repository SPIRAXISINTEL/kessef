// Mapped from packages/shared-types/src/index.ts in KESSEF backend

export interface Tenant {
  id: string;
  name: string;
  code: string;
  settings: Record<string, unknown>;
}

export interface User {
  id: string;
  email: string;
  name: string;
  tenantId: string;
  role: string;
  status: 'active' | 'inactive';
}

export interface Product {
  id: string;
  code: string;
  name: string;
  nameAr?: string;
  barcode?: string;
  categoryId: string;
  purchasePrice: number;
  salePrice: number;
  vatRate: VatRate;
  unit: string;
  isActive: boolean;
  tenantId: string;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  branchId: string;
  isActive: boolean;
  tenantId: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: 'invoice' | 'credit_note' | 'debit_note';
  date: string;
  customerId: string;
  customerName: string;
  subtotalHt: number;
  vatAmount: number;
  totalTtc: number;
  status: InvoiceStatus;
  validationStatus: 'pending' | 'validated' | 'rejected';
  tenantId: string;
}

export interface JournalEntry {
  id: string;
  entryNumber: string;
  date: string;
  libelle: string;
  status: JournalEntryStatus;
  totalDebit: number;
  totalCredit: number;
  tenantId: string;
}

export interface JournalLine {
  accountId: string;
  debit?: number;
  credit?: number;
  label?: string;
  partnerId?: string;
}

export interface CreateJournalEntryDto {
  date: string;
  reference?: string;
  libelle: string;
  lines: JournalLine[];
}

export interface StockMovement {
  id: string;
  reference: string;
  type: StockMovementType;
  status: StockMovementStatus;
  warehouseId: string;
  tenantId: string;
}

export interface PosSession {
  id: string;
  userId: string;
  warehouseId: string;
  status: 'open' | 'closed';
  openedAt: string;
  closedAt?: string;
  openingCash: number;
  closingCash?: number;
  tenantId: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export type VatRate = '0' | '7' | '10' | '14' | '20';
export type PaymentMethod = 'cash' | 'card' | 'mobile' | 'mixed';
export type InvoiceStatus = 'draft' | 'validated' | 'submitted' | 'cancelled';
export type JournalEntryStatus = 'draft' | 'posted' | 'cancelled';
export type StockMovementType = 'inbound' | 'outbound' | 'transfer' | 'adjustment';
export type StockMovementStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

// Kafka event topics from packages/kafka-events
export const KAFKA_TOPICS = {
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
