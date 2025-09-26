import type { LineItem } from "@shared/schema";

export interface InvoiceTotals {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
}

export function calculateInvoiceTotals(
  lineItems: LineItem[],
  taxRate: number = 0,
  discountRate: number = 0
): InvoiceTotals {
  // Calculate subtotal from line items
  const subtotal = lineItems.reduce((sum, item) => {
    const itemTotal = item.quantity * item.rate;
    return sum + itemTotal;
  }, 0);

  // Calculate tax and discount amounts
  const taxAmount = subtotal * (taxRate / 100);
  const discountAmount = subtotal * (discountRate / 100);
  
  // Calculate final total
  const total = subtotal + taxAmount - discountAmount;

  return {
    subtotal: Number(subtotal.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    total: Number(total.toFixed(2)),
  };
}
