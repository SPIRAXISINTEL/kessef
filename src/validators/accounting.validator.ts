export const accountingFields = ["compte", "libelle", "debit", "credit", "tva", "devise", "reference", "centreCout", "pieceJointe", "validation"] as const;

export function validateBalancedEntry(debit: number, credit: number) {
  return Math.abs(debit - credit) < 0.01;
}