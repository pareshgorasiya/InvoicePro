import { Card, CardContent } from "@/components/ui/card";
import type { InsertInvoice, LineItem } from "@shared/schema";

interface InvoicePreviewProps {
  formData: InsertInvoice;
  lineItems: LineItem[];
}

export default function InvoicePreview({ formData, lineItems }: InvoicePreviewProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '$0.00' : `$${num.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  };

  return (
    <Card className="invoice-preview">
      <CardContent className="p-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">INVOICE</h1>
            <p className="text-primary font-medium">#{formData.invoiceNumber}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Invoice Date</p>
            <p className="font-medium">{formatDate(formData.invoiceDate)}</p>
            <p className="text-sm text-muted-foreground mt-2">Due Date</p>
            <p className="font-medium">{formatDate(formData.dueDate)}</p>
          </div>
        </div>

        {/* Sender and Client Info */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              From
            </h3>
            <div className="text-sm space-y-1">
              <p className="font-semibold text-foreground">{formData.senderCompany}</p>
              {formData.senderAddress && (
                <p className="text-muted-foreground whitespace-pre-line">
                  {formData.senderAddress}
                </p>
              )}
              <p className="text-muted-foreground">{formData.senderEmail}</p>
              {formData.senderPhone && (
                <p className="text-muted-foreground">{formData.senderPhone}</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              To
            </h3>
            <div className="text-sm space-y-1">
              <p className="font-semibold text-foreground">{formData.clientName}</p>
              {formData.clientCompany && (
                <p className="text-muted-foreground">{formData.clientCompany}</p>
              )}
              {formData.clientAddress && (
                <p className="text-muted-foreground whitespace-pre-line">
                  {formData.clientAddress}
                </p>
              )}
              <p className="text-muted-foreground">{formData.clientEmail}</p>
              {formData.clientPhone && (
                <p className="text-muted-foreground">{formData.clientPhone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="mb-8">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-sm font-semibold text-muted-foreground uppercase tracking-wide pb-3">
                  Description
                </th>
                <th className="text-right text-sm font-semibold text-muted-foreground uppercase tracking-wide pb-3">
                  Qty
                </th>
                <th className="text-right text-sm font-semibold text-muted-foreground uppercase tracking-wide pb-3">
                  Rate
                </th>
                <th className="text-right text-sm font-semibold text-muted-foreground uppercase tracking-wide pb-3">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {lineItems.filter(item => item.description.trim()).map((item) => (
                <tr key={item.id} className="border-b border-border">
                  <td className="py-3 text-foreground">{item.description}</td>
                  <td className="py-3 text-right text-muted-foreground">{item.quantity}</td>
                  <td className="py-3 text-right text-muted-foreground">
                    {formatCurrency(item.rate)}
                  </td>
                  <td className="py-3 text-right font-medium">
                    {formatCurrency(item.total)}
                  </td>
                </tr>
              ))}
              {lineItems.filter(item => item.description.trim()).length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted-foreground">
                    No line items added yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64">
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{formatCurrency(formData.subtotal)}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">
                Tax ({formData.taxRate || 0}%)
              </span>
              <span className="font-medium">{formatCurrency(formData.taxAmount)}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">
                Discount ({formData.discountRate || 0}%)
              </span>
              <span className="font-medium">{formatCurrency(formData.discountAmount)}</span>
            </div>
            <div className="border-t border-border pt-2">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-foreground">Total</span>
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(formData.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {formData.notes && (
          <div className="mt-8 pt-8 border-t border-border">
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Notes
            </h4>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
              {formData.notes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
