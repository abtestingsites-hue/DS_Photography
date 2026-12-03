import type { Quotation } from '../types/database';

function escapeHtml(value: string | number | undefined | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildQuotationDocumentHtml(quotation: Quotation, approvalUrl?: string): string {
  const rowsHtml = quotation.line_items
    .map(
      (item, index) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e0d5;color:#555;">${index + 1}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e0d5;">
          <div style="font-weight:600;color:#141414;">${escapeHtml(item.title)}</div>
          ${item.description ? `<div style="font-size:12px;color:#666;margin-top:2px;">${escapeHtml(item.description)}</div>` : ''}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e0d5;text-align:center;">${Number(item.quantity || 1)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e0d5;text-align:right;font-family:monospace;">₹${Number(item.unit_price || 0).toLocaleString('en-IN')}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e0d5;text-align:right;font-weight:600;font-family:monospace;">₹${Number(item.total || 0).toLocaleString('en-IN')}</td>
      </tr>`
    )
    .join('');

  const discountRow =
    Number(quotation.discount_amount || 0) > 0
      ? `
      <tr>
        <td colspan="4" style="padding:8px 12px;text-align:right;color:#0f766e;">
          Privilege Discount${quotation.discount_reason ? ` (${escapeHtml(quotation.discount_reason)})` : ''}
        </td>
        <td style="padding:8px 12px;text-align:right;color:#0f766e;font-family:monospace;">
          - ₹${Number(quotation.discount_amount).toLocaleString('en-IN')}
        </td>
      </tr>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>DS Photography Studio — Quotation ${escapeHtml(quotation.quotation_number)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: Georgia, 'Times New Roman', serif; color: #1c1917; background: #ffffff; margin: 0; padding: 28px; }
    .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .header { border-bottom: 2px solid #c59b43; padding-bottom: 16px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-start; }
    .brand { font-size: 24px; letter-spacing: 2px; color: #111; margin: 0; }
    .sub { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #9a7424; margin-top: 4px; }
    .meta-grid { width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #faf8f3; border: 1px solid #e7dec8; }
    .meta-grid td { padding: 12px 16px; vertical-align: top; font-size: 13px; }
    .items-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    .items-table th { background: #141414; color: #f6e7c1; padding: 10px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; }
    .total-row td { background: #faf6eb; border-top: 2px solid #c59b43; padding: 12px; font-size: 16px; font-weight: 700; }
    .notes { margin-top: 20px; padding: 14px 16px; border-left: 3px solid #c59b43; background: #faf8f3; font-size: 12px; color: #444; }
    .footer { margin-top: 28px; padding-top: 14px; border-top: 1px solid #e5e0d5; font-size: 11px; color: #666; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand">DS PHOTOGRAPHY STUDIO</h1>
      <div class="sub sans">Fine Art Wedding Photography & 4K Cinematography • Trichy</div>
    </div>
    <div style="text-align:right;" class="sans">
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#9a7424;">Official Quotation</div>
      <div style="font-size:15px;font-weight:700;font-family:monospace;margin-top:2px;">${escapeHtml(quotation.quotation_number)}</div>
      <div style="font-size:11px;color:#666;margin-top:2px;">Status: ${escapeHtml(quotation.status)}</div>
      ${quotation.valid_until ? `<div style="font-size:11px;color:#666;">Valid Until: ${escapeHtml(quotation.valid_until)}</div>` : ''}
    </div>
  </div>

  <table class="meta-grid sans">
    <tr>
      <td style="width:50%;">
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#9a7424;margin-bottom:4px;">Prepared For</div>
        <div style="font-size:16px;font-weight:700;color:#111;">${escapeHtml(quotation.customer_name)}</div>
        ${quotation.customer_phone ? `<div style="margin-top:3px;">Phone: ${escapeHtml(quotation.customer_phone)}</div>` : ''}
        ${quotation.customer_email ? `<div>Email: ${escapeHtml(quotation.customer_email)}</div>` : ''}
      </td>
      <td style="width:50%;">
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#9a7424;margin-bottom:4px;">Celebration Details</div>
        <div style="font-weight:600;color:#111;">${escapeHtml(quotation.event_type)}</div>
        <div style="margin-top:3px;">Date: ${escapeHtml(quotation.event_date || 'To be finalized')}</div>
        <div>Venue: ${escapeHtml(quotation.venue || 'To be finalized')}</div>
      </td>
    </tr>
  </table>

  <table class="items-table sans">
    <thead>
      <tr>
        <th style="width:40px;">#</th>
        <th>Service & Deliverables</th>
        <th style="width:60px;text-align:center;">Qty</th>
        <th style="width:120px;text-align:right;">Rate</th>
        <th style="width:130px;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
      <tr>
        <td colspan="4" style="padding:10px 12px;text-align:right;color:#555;">Subtotal</td>
        <td style="padding:10px 12px;text-align:right;font-family:monospace;">₹${Number(quotation.subtotal || 0).toLocaleString('en-IN')}</td>
      </tr>
      ${discountRow}
      <tr class="total-row">
        <td colspan="4" style="text-align:right;">Total Package Investment</td>
        <td style="text-align:right;font-family:monospace;color:#8a6417;">₹${Number(quotation.final_amount || 0).toLocaleString('en-IN')}</td>
      </tr>
    </tbody>
  </table>

  ${
    quotation.notes
      ? `<div class="notes sans">
           <div style="font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#9a7424;font-weight:700;margin-bottom:4px;">Notes & Inclusions</div>
           <div>${escapeHtml(quotation.notes)}</div>
         </div>`
      : ''
  }

  <div class="footer sans">
    <div><strong>DS Photography Studio</strong> • Kattur, Tiruchirappalli • Concierge / WhatsApp: +91 99426 19744</div>
    ${approvalUrl ? `<div style="margin-top:4px;">Online Approval Link: ${escapeHtml(approvalUrl)}</div>` : ''}
  </div>
</body>
</html>`;
}

export function downloadQuotationDocument(quotation: Quotation, approvalUrl?: string): void {
  const html = buildQuotationDocumentHtml(quotation, approvalUrl);
  const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `DS_Quotation_${quotation.quotation_number}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function openQuotationPdfPrint(quotation: Quotation, approvalUrl?: string): void {
  const html = buildQuotationDocumentHtml(quotation, approvalUrl);
  const printWin = window.open('', '_blank', 'width=900,height=700');
  if (!printWin) {
    // Fallback to document download if browser blocks popups
    downloadQuotationDocument(quotation, approvalUrl);
    return;
  }
  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => {
    printWin.print();
  }, 250);
}
