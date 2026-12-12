export const supabaseStorage = {
  bucket: "kessef-enterprise",
  invoicePath: (invoiceId: string) => `invoices/${invoiceId}.pdf`,
  productImagePath: (sku: string) => `products/${sku}.webp`,
};