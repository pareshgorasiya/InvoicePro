import type { InsertInvoice, LineItem } from "@shared/schema";

export function generatePDF(invoiceData: InsertInvoice, lineItems: LineItem[]) {
  // This is a simplified implementation using the browser's print functionality
  // In a real application, you would use a library like jsPDF or react-pdf
  
  // Create a new window with the invoice content
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    alert('Please allow popups to download PDF');
    return;
  }

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '$0.00' : `$${num.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice ${invoiceData.invoiceNumber}</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 20px;
            color: #333;
          }
          .invoice-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 40px;
          }
          .invoice-title {
            font-size: 36px;
            font-weight: bold;
            margin-bottom: 8px;
          }
          .invoice-number {
            color: #3b82f6;
            font-weight: 600;
          }
          .invoice-info {
            text-align: right;
          }
          .invoice-info p {
            margin: 4px 0;
          }
          .parties {
            display: flex;
            justify-content: space-between;
            margin-bottom: 40px;
          }
          .party {
            flex: 1;
          }
          .party-title {
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 12px;
            letter-spacing: 0.05em;
          }
          .party-details p {
            margin: 4px 0;
            font-size: 14px;
          }
          .company-name {
            font-weight: 600;
            color: #111;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
          }
          .items-table th {
            text-align: left;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            color: #6b7280;
            padding-bottom: 12px;
            border-bottom: 1px solid #e5e7eb;
            letter-spacing: 0.05em;
          }
          .items-table th:not(:first-child) {
            text-align: right;
          }
          .items-table td {
            padding: 12px 0;
            border-bottom: 1px solid #e5e7eb;
            font-size: 14px;
          }
          .items-table td:not(:first-child) {
            text-align: right;
          }
          .totals {
            display: flex;
            justify-content: flex-end;
          }
          .totals-table {
            width: 250px;
          }
          .totals-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
          }
          .totals-row.total {
            font-weight: bold;
            font-size: 18px;
            color: #3b82f6;
            border-top: 1px solid #e5e7eb;
            padding-top: 8px;
            margin-top: 8px;
          }
          .notes {
            margin-top: 40px;
            border-top: 1px solid #e5e7eb;
            padding-top: 40px;
          }
          .notes-title {
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 12px;
            letter-spacing: 0.05em;
          }
          .notes-content {
            font-size: 14px;
            color: #6b7280;
            white-space: pre-line;
          }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <div>
            <h1 class="invoice-title">INVOICE</h1>
            <p class="invoice-number">#${invoiceData.invoiceNumber}</p>
          </div>
          <div class="invoice-info">
            <p><strong>Invoice Date</strong></p>
            <p>${formatDate(invoiceData.invoiceDate)}</p>
            <p style="margin-top: 16px;"><strong>Due Date</strong></p>
            <p>${formatDate(invoiceData.dueDate)}</p>
          </div>
        </div>

        <div class="parties">
          <div class="party">
            <h3 class="party-title">From</h3>
            <div class="party-details">
              <p class="company-name">${invoiceData.senderCompany}</p>
              ${invoiceData.senderAddress ? `<p>${invoiceData.senderAddress.replace(/\n/g, '<br>')}</p>` : ''}
              <p>${invoiceData.senderEmail}</p>
              ${invoiceData.senderPhone ? `<p>${invoiceData.senderPhone}</p>` : ''}
            </div>
          </div>
          <div class="party">
            <h3 class="party-title">To</h3>
            <div class="party-details">
              <p class="company-name">${invoiceData.clientName}</p>
              ${invoiceData.clientCompany ? `<p>${invoiceData.clientCompany}</p>` : ''}
              ${invoiceData.clientAddress ? `<p>${invoiceData.clientAddress.replace(/\n/g, '<br>')}</p>` : ''}
              <p>${invoiceData.clientEmail}</p>
              ${invoiceData.clientPhone ? `<p>${invoiceData.clientPhone}</p>` : ''}
            </div>
          </div>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${lineItems.filter(item => item.description.trim()).map(item => `
              <tr>
                <td>${item.description}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.rate)}</td>
                <td><strong>${formatCurrency(item.total)}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-table">
            <div class="totals-row">
              <span>Subtotal</span>
              <span>${formatCurrency(invoiceData.subtotal)}</span>
            </div>
            <div class="totals-row">
              <span>Tax (${invoiceData.taxRate || 0}%)</span>
              <span>${formatCurrency(invoiceData.taxAmount)}</span>
            </div>
            <div class="totals-row">
              <span>Discount (${invoiceData.discountRate || 0}%)</span>
              <span>${formatCurrency(invoiceData.discountAmount)}</span>
            </div>
            <div class="totals-row total">
              <span>Total</span>
              <span>${formatCurrency(invoiceData.total)}</span>
            </div>
          </div>
        </div>

        ${invoiceData.notes ? `
          <div class="notes">
            <h4 class="notes-title">Notes</h4>
            <p class="notes-content">${invoiceData.notes}</p>
          </div>
        ` : ''}
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  
  // Wait for content to load, then print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };
}
