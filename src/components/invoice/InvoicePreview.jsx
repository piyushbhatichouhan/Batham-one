import React from 'react';
import {
  calculateInvoiceTotals,
  calculateLineAmount,
  getPaymentStatus,
} from '../../utils/invoiceCalculations';
import {
  formatCurrency,
  formatDateIndian,
  numberToIndianWords,
} from '../../utils/formatters';
import './InvoicePreview.css';

const MIN_VISIBLE_ROWS = 8;

export function InvoicePreview({ invoice }) {
  const seller = invoice?.seller || {};
  const buyer = invoice?.buyer || {};
  const rawItems = Array.isArray(invoice?.items) ? invoice.items : [];

  // Keep rows that have at least some entered product data for clean document rendering
  const activeItems = rawItems.filter(
    (item) =>
      String(item.product || '').trim() !== '' ||
      Number(item.qty) > 0 ||
      Number(item.rate) > 0 ||
      Number(item.mrp) > 0
  );

  const totals = calculateInvoiceTotals({
    items: activeItems,
    discountPercent: invoice?.discountPercent,
    roundOff: invoice?.roundOff,
    autoRoundOff: invoice?.autoRoundOff,
    paidAmount: invoice?.paidAmount,
  });

  const paymentStatus = getPaymentStatus(totals.grandTotal, totals.paidAmount);
  const amountInWords = numberToIndianWords(totals.grandTotal);
  const fillerCount = Math.max(0, MIN_VISIBLE_ROWS - activeItems.length);
  const terms = Array.isArray(invoice?.terms) ? invoice.terms.filter((t) => t.trim()) : [];

  const firmName = seller.firmName?.trim() || 'Batham Enterprises';

  return (
    <div className="sale-bill-sheet" id="printable-sale-bill">
      <div className="sale-bill-frame">
        {/* Top Banner */}
        <div className="sb-title-bar">SALE BILL</div>

        {/* Seller (Left) & Buyer (Right) */}
        <div className="sb-parties-grid">
          <div className="sb-seller-box">
            <div className="sb-firm-name">{firmName}</div>
            {seller.address && <div className="sb-seller-line">{seller.address}</div>}
            <div className="sb-seller-line">
              State Code : {seller.stateCode || '—'}
            </div>
            <div className="sb-seller-line">Phone : {seller.phone || '—'}</div>
            <div className="sb-seller-line">E-Mail Id : {seller.email || '—'}</div>
            <div className="sb-seller-line">GSTIN : {seller.gstin || '—'}</div>
            <div className="sb-dl-highlight">DL No. : {seller.dlNo || '—'}</div>
          </div>

          <div className="sb-buyer-box">
            <div className="sb-buyer-row sb-buyer-name-row">
              <span className="sb-buyer-label">Bill To :</span>
              <span className="sb-buyer-val">{buyer.name || '—'}</span>
            </div>
            <div className="sb-buyer-row">
              <span className="sb-buyer-label">Address :</span>
              <span className="sb-buyer-val">{buyer.address || '—'}</span>
            </div>
            <div className="sb-buyer-row">
              <span className="sb-buyer-label">State Code :</span>
              <span className="sb-buyer-val">{buyer.stateCode || '—'}</span>
            </div>
            <div className="sb-buyer-row">
              <span className="sb-buyer-label">PIN Code :</span>
              <span className="sb-buyer-val">{buyer.pinCode || '—'}</span>
            </div>
            <div className="sb-buyer-row">
              <span className="sb-buyer-label">Phone No. :</span>
              <span className="sb-buyer-val">{buyer.phone || '—'}</span>
            </div>
            <div className="sb-buyer-row">
              <span className="sb-buyer-label">GSTIN :</span>
              <span className="sb-buyer-val">{buyer.gstin || '—'}</span>
            </div>
            <div className="sb-buyer-row sb-dl-highlight" style={{ marginTop: '2px' }}>
              <span className="sb-buyer-label" style={{ fontWeight: 700, color: '#000000' }}>
                DL No. :
              </span>
              <span className="sb-buyer-val" style={{ fontWeight: 700 }}>
                {buyer.dlNo || '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Invoice Metadata Strip */}
        <div className="sb-meta-bar">
          <div>GSTIN : {seller.gstin || '—'}</div>
          <div className="sb-meta-center">
            Invoice No. : {invoice?.invoiceNumber || '—'}
          </div>
          <div className="sb-meta-right">
            Invoice Date : {formatDateIndian(invoice?.invoiceDate) || '—'}
          </div>
        </div>

        {/* Product Table (No SGST / CGST columns) */}
        <div className="sb-table-container">
          <div className="sb-watermark" aria-hidden="true">
            <span>{firmName}</span>
          </div>

          <table className="sale-bill-table">
            <colgroup>
              <col style={{ width: '5%' }} />
              <col style={{ width: '5.5%' }} />
              <col style={{ width: '5.5%' }} />
              <col style={{ width: '29%' }} />
              <col style={{ width: '11.5%' }} />
              <col style={{ width: '8.5%' }} />
              <col style={{ width: '9.5%' }} />
              <col style={{ width: '9.5%' }} />
              <col style={{ width: '6%' }} />
              <col style={{ width: '10%' }} />
            </colgroup>
            <thead>
              <tr>
                <th className="col-center">S.No.</th>
                <th>Qty.</th>
                <th>Free</th>
                <th className="col-left">Product</th>
                <th className="col-left">Batch</th>
                <th className="col-center">Expiry</th>
                <th>MRP</th>
                <th>Rate</th>
                <th>GST %</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {activeItems.map((item, idx) => {
                const amount = calculateLineAmount(item.qty, item.rate);
                return (
                  <tr key={item.id || idx} className="sb-item-row">
                    <td className="sb-center tabular-nums">{idx + 1}</td>
                    <td className="sb-num">{item.qty !== '' ? item.qty : '0'}</td>
                    <td className="sb-num">{item.free !== '' ? item.free : '0'}</td>
                    <td className="sb-left sb-product-name">{item.product}</td>
                    <td className="sb-left">{item.batch || '—'}</td>
                    <td className="sb-center">{item.expiry || '—'}</td>
                    <td className="sb-num">
                      {item.mrp !== '' && item.mrp !== undefined
                        ? formatCurrency(item.mrp, { showSymbol: true })
                        : '—'}
                    </td>
                    <td className="sb-num">
                      {formatCurrency(item.rate || 0, { showSymbol: true })}
                    </td>
                    <td className="sb-num">
                      {Number(item.gstPercent || 0)}%
                    </td>
                    <td className="sb-num" style={{ fontWeight: 600 }}>
                      {formatCurrency(amount, { showSymbol: true })}
                    </td>
                  </tr>
                );
              })}
              {Array.from({ length: fillerCount }).map((_, idx) => (
                <tr key={`filler-${idx}`} className="sb-filler-row" aria-hidden="true">
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                  <td>&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sub Total Strip */}
        <div className="sb-subtotal-strip">
          <div className="sb-subtotal-info" style={{ flexWrap: 'wrap' }}>
            <span>Items: {activeItems.length}</span>
            <span>Total Qty: {totals.totalQty}</span>
            {totals.totalFree > 0 && <span>Free Qty: {totals.totalFree}</span>}
            {totals.gstBreakdown
              .filter((b) => b.gst > 0)
              .map((b) => (
                <span key={b.rate}>
                  GST {b.rate}% on {formatCurrency(b.taxable)} = {formatCurrency(b.gst)}
                </span>
              ))}
          </div>
          <div className="sb-subtotal-val-box">
            <span>Sub Total</span>
            <span className="tabular-nums">{formatCurrency(totals.subTotal)}</span>
          </div>
        </div>

        {/* Bottom Split: Terms + Signatory | 7-Item Calculation Summary */}
        <div className="sb-bottom-grid sb-bottom">
          <div className="sb-terms-sign-col">
            <div>
              <div className="sb-terms-heading">Terms &amp; Conditions:</div>
              {terms.length > 0 ? (
                <ol className="sb-terms-list">
                  {terms.map((term, i) => (
                    <li key={i}>{term}</li>
                  ))}
                </ol>
              ) : (
                <p style={{ fontSize: '10px', color: '#444444' }}>—</p>
              )}
            </div>

            <div className="sb-signatory-box">
              <div className="sb-for-firm">For {firmName}</div>
              <div className="sb-auth-sign">Authorised Signatory</div>
            </div>
          </div>

          <div className="sb-calc-col">
            <div className="sb-calc-rows">
              <div className="sb-calc-row">
                <span>Sub Total</span>
                <span className="tabular-nums">{formatCurrency(totals.subTotal)}</span>
              </div>
              <div className="sb-calc-row">
                <span>Bill Discount ({totals.discountPercent.toFixed(2)}%)</span>
                <span className="tabular-nums">
                  {totals.discountAmount > 0
                    ? `- ${formatCurrency(totals.discountAmount)}`
                    : formatCurrency(0)}
                </span>
              </div>
              <div className="sb-calc-row">
                <span>Taxable Amount</span>
                <span className="tabular-nums">{formatCurrency(totals.taxableAmount)}</span>
              </div>
              <div className="sb-calc-row">
                <span>Total GST</span>
                <span className="tabular-nums">
                  {totals.gstAmount > 0
                    ? `+ ${formatCurrency(totals.gstAmount)}`
                    : formatCurrency(0)}
                </span>
              </div>
              <div className="sb-calc-row">
                <span>Round Off</span>
                <span className="tabular-nums">
                  {totals.roundOff > 0 ? `+${formatCurrency(totals.roundOff)}` : formatCurrency(totals.roundOff)}
                </span>
              </div>
            </div>

            <div>
              <div className="sb-grand-total-bar">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatCurrency(totals.grandTotal)}</span>
              </div>
              <div className="sb-payment-rows">
                <div className="sb-calc-row">
                  <span>Paid Amount</span>
                  <span className="tabular-nums">{formatCurrency(totals.paidAmount)}</span>
                </div>
                <div className="sb-calc-row is-bold">
                  <span>Due Amount</span>
                  <span className="tabular-nums">{formatCurrency(totals.dueAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer: Amount in Words & Payment Status */}
        <div className="sb-footer-row">
          <div className="sb-words-box">{amountInWords}</div>
          <div className="sb-status-box">
            <span>Status</span>
            <span>{paymentStatus}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

