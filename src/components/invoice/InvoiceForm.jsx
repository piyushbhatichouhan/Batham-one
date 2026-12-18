import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { InvoiceItemsTable } from './InvoiceItemsTable';
import { StatusBadge } from '../common/StatusBadge';
import { calculateInvoiceTotals, getPaymentStatus } from '../../utils/invoiceCalculations';
import { formatCurrency, numberToIndianWords, toInputDateISO } from '../../utils/formatters';
import './InvoiceForm.css';

export function InvoiceForm({ invoice, fieldErrors = {}, onChange, onAddRow, onRemoveRow }) {
  const [sellerExpanded, setSellerExpanded] = useState(false);

  const totals = calculateInvoiceTotals({
    items: invoice.items,
    discountPercent: invoice.discountPercent,
    roundOff: invoice.roundOff,
    autoRoundOff: invoice.autoRoundOff,
    paidAmount: invoice.paidAmount,
  });

  const paymentStatus = getPaymentStatus(totals.grandTotal, totals.paidAmount);

  const updateSeller = (field, value) => {
    onChange({
      ...invoice,
      seller: { ...invoice.seller, [field]: value },
    });
  };

  const updateBuyer = (field, value) => {
    onChange({
      ...invoice,
      buyer: { ...invoice.buyer, [field]: value },
    });
  };

  const updateRow = (index, field, value) => {
    const nextItems = invoice.items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    onChange({ ...invoice, items: nextItems });
  };

  const handleDiscountChange = (raw) => {
    if (raw === '') {
      onChange({ ...invoice, discountPercent: '' });
      return;
    }
    const num = Number(raw);
    if (Number.isNaN(num) || num < 0 || num > 100) return;
    onChange({ ...invoice, discountPercent: raw });
  };

  const handlePaidChange = (raw) => {
    if (raw === '') {
      onChange({ ...invoice, paidAmount: '' });
      return;
    }
    const num = Number(raw);
    if (Number.isNaN(num) || num < 0) return;
    onChange({ ...invoice, paidAmount: raw });
  };

  return (
    <div className="invoice-editor-pane">
      {/* Invoice Metadata & Seller Profile */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Invoice Details</span>
          <StatusBadge status={paymentStatus} />
        </div>
        <div className="card-body">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="inv-number">
                Invoice Number <span className="required-mark">*</span>
              </label>
              <input
                id="inv-number"
                type="text"
                className={`form-input mono ${fieldErrors.invoiceNumber ? 'form-input-error' : ''}`}
                value={invoice.invoiceNumber}
                onChange={(e) => onChange({ ...invoice, invoiceNumber: e.target.value })}
                placeholder="0000001"
              />
              {fieldErrors.invoiceNumber && (
                <span className="form-error-text">{fieldErrors.invoiceNumber}</span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="inv-date">
                Invoice Date <span className="required-mark">*</span>
              </label>
              <input
                id="inv-date"
                type="date"
                className={`form-input ${fieldErrors.invoiceDate ? 'form-input-error' : ''}`}
                value={toInputDateISO(invoice.invoiceDate)}
                onChange={(e) => onChange({ ...invoice, invoiceDate: e.target.value })}
              />
              {fieldErrors.invoiceDate && (
                <span className="form-error-text">{fieldErrors.invoiceDate}</span>
              )}
            </div>
          </div>

          <div
            style={{
              marginTop: '16px',
              paddingTop: '14px',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <button
              type="button"
              className="seller-toggle-btn"
              onClick={() => setSellerExpanded((prev) => !prev)}
            >
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>
                  Seller Details: {invoice.seller?.firmName || 'Batham Enterprises'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  DL: {invoice.seller?.dlNo || 'Not set'} • GSTIN:{' '}
                  {invoice.seller?.gstin || 'Not set'} • Phone: {invoice.seller?.phone || '—'}
                </div>
              </div>
              <span className="btn btn-ghost btn-sm">
                {sellerExpanded ? (
                  <>
                    <span>Hide</span>
                    <ChevronUp size={15} />
                  </>
                ) : (
                  <>
                    <span>Edit Seller</span>
                    <ChevronDown size={15} />
                  </>
                )}
              </span>
            </button>

            {sellerExpanded && (
              <div className="form-grid" style={{ marginTop: '14px' }}>
                <div className="form-field">
                  <label className="form-label">
                    Firm Name <span className="required-mark">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-input ${fieldErrors.sellerFirmName ? 'form-input-error' : ''}`}
                    value={invoice.seller?.firmName || ''}
                    onChange={(e) => updateSeller('firmName', e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Drug Licence No. (DL No.)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. MP-IND-123456"
                    value={invoice.seller?.dlNo || ''}
                    onChange={(e) => updateSeller('dlNo', e.target.value)}
                  />
                </div>
                <div className="form-field form-field-full">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoice.seller?.address || ''}
                    onChange={(e) => updateSeller('address', e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">State Code</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoice.seller?.stateCode || ''}
                    onChange={(e) => updateSeller('stateCode', e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoice.seller?.phone || ''}
                    onChange={(e) => updateSeller('phone', e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Email ID</label>
                  <input
                    type="email"
                    className="form-input"
                    value={invoice.seller?.email || ''}
                    onChange={(e) => updateSeller('email', e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">GSTIN</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoice.seller?.gstin || ''}
                    onChange={(e) => updateSeller('gstin', e.target.value.toUpperCase())}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Buyer / Bill To Details */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Bill To (Customer / Medical Store)</span>
        </div>
        <div className="card-body">
          <div className="form-grid">
            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="buyer-name">
                Medical Store / Customer Name <span className="required-mark">*</span>
              </label>
              <input
                id="buyer-name"
                type="text"
                className={`form-input ${fieldErrors.buyerName ? 'form-input-error' : ''}`}
                placeholder="e.g. Shree Mangal Murti Medicose"
                value={invoice.buyer?.name || ''}
                onChange={(e) => updateBuyer('name', e.target.value)}
              />
              {fieldErrors.buyerName && (
                <span className="form-error-text">{fieldErrors.buyerName}</span>
              )}
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="buyer-address">
                Address
              </label>
              <input
                id="buyer-address"
                type="text"
                className="form-input"
                placeholder="e.g. Hasalpur"
                value={invoice.buyer?.address || ''}
                onChange={(e) => updateBuyer('address', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="buyer-state">
                State Code
              </label>
              <input
                id="buyer-state"
                type="text"
                className="form-input"
                placeholder="e.g. 23- Madhya Pradesh"
                value={invoice.buyer?.stateCode || ''}
                onChange={(e) => updateBuyer('stateCode', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="buyer-pin">
                PIN Code
              </label>
              <input
                id="buyer-pin"
                type="text"
                className="form-input"
                placeholder="e.g. 453661"
                value={invoice.buyer?.pinCode || ''}
                onChange={(e) => updateBuyer('pinCode', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="buyer-phone">
                Phone Number
              </label>
              <input
                id="buyer-phone"
                type="text"
                className="form-input"
                placeholder="10-digit mobile / landline"
                value={invoice.buyer?.phone || ''}
                onChange={(e) => updateBuyer('phone', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="buyer-gstin">
                GSTIN (if applicable)
              </label>
              <input
                id="buyer-gstin"
                type="text"
                className="form-input"
                placeholder="Optional"
                value={invoice.buyer?.gstin || ''}
                onChange={(e) => updateBuyer('gstin', e.target.value.toUpperCase())}
              />
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="buyer-dl">
                Drug Licence Number (DL No.)
              </label>
              <input
                id="buyer-dl"
                type="text"
                className="form-input"
                placeholder="Customer DL Number"
                value={invoice.buyer?.dlNo || ''}
                onChange={(e) => updateBuyer('dlNo', e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Medicine Table */}
      <div className="card">
        <div className="card-body">
          <InvoiceItemsTable
            items={invoice.items}
            onChangeRow={updateRow}
            onAddRow={onAddRow}
            onRemoveRow={onRemoveRow}
          />
          {fieldErrors.items && (
            <div className="form-error-text" style={{ marginTop: '8px' }}>
              {fieldErrors.items}
            </div>
          )}
        </div>
      </div>

      {/* Discount, Round Off & Payment */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Discount, Round Off &amp; Payment</span>
        </div>
        <div className="card-body">
          <div className="summary-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="bill-discount">
                  Bill Discount (%)
                </label>
                <input
                  id="bill-discount"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className={`form-input ${fieldErrors.discountPercent ? 'form-input-error' : ''}`}
                  value={invoice.discountPercent}
                  onChange={(e) => handleDiscountChange(e.target.value)}
                />
                {fieldErrors.discountPercent && (
                  <span className="form-error-text">{fieldErrors.discountPercent}</span>
                )}
              </div>

              <div className="form-field">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '4px',
                  }}
                >
                  <label className="form-label" htmlFor="round-off-input">
                    Round Off (₹)
                  </label>
                  <label className="inline-checkbox">
                    <input
                      type="checkbox"
                      checked={Boolean(invoice.autoRoundOff)}
                      onChange={(e) =>
                        onChange({
                          ...invoice,
                          autoRoundOff: e.target.checked,
                        })
                      }
                    />
                    <span>Auto nearest ₹</span>
                  </label>
                </div>
                <input
                  id="round-off-input"
                  type="number"
                  step="0.01"
                  className="form-input"
                  disabled={Boolean(invoice.autoRoundOff)}
                  value={invoice.autoRoundOff ? totals.roundOff : invoice.roundOff}
                  onChange={(e) => onChange({ ...invoice, roundOff: e.target.value })}
                />
              </div>

              <div className="form-field">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <label className="form-label" htmlFor="paid-amount-input">
                    Paid Amount (₹)
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '2px 6px', fontSize: '11.5px' }}
                    onClick={() => onChange({ ...invoice, paidAmount: totals.grandTotal })}
                  >
                    <CheckCircle2 size={12} />
                    <span>Mark Full Paid</span>
                  </button>
                </div>
                <input
                  id="paid-amount-input"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`form-input ${fieldErrors.paidAmount ? 'form-input-error' : ''}`}
                  value={invoice.paidAmount}
                  onChange={(e) => handlePaidChange(e.target.value)}
                />
                {fieldErrors.paidAmount && (
                  <span className="form-error-text">{fieldErrors.paidAmount}</span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="summary-box">
                <div className="summary-row">
                  <span>Sub Total</span>
                  <strong>{formatCurrency(totals.subTotal)}</strong>
                </div>
                <div className="summary-row">
                  <span>Bill Discount ({totals.discountPercent.toFixed(2)}%)</span>
                  <strong>- {formatCurrency(totals.discountAmount)}</strong>
                </div>
                <div className="summary-row">
                  <span>Taxable Amount</span>
                  <strong>{formatCurrency(totals.taxableAmount)}</strong>
                </div>
                <div className="summary-row">
                  <span>Total GST</span>
                  <strong>+ {formatCurrency(totals.gstAmount)}</strong>
                </div>
                {totals.gstBreakdown.some((b) => b.gst > 0) && (
                  <div
                    style={{
                      fontSize: '11.5px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      justifyContent: 'flex-end',
                    }}
                  >
                    {totals.gstBreakdown
                      .filter((b) => b.gst > 0)
                      .map((b) => (
                        <span key={b.rate}>
                          {b.rate}%: {formatCurrency(b.gst)}
                        </span>
                      ))}
                  </div>
                )}
                <div className="summary-row">
                  <span>Round Off</span>
                  <strong>
                    {totals.roundOff > 0
                      ? `+${formatCurrency(totals.roundOff)}`
                      : formatCurrency(totals.roundOff)}
                  </strong>
                </div>
                <div className="summary-divider" />
                <div className="summary-grand-row">
                  <span>Grand Total</span>
                  <span className="tabular-nums">{formatCurrency(totals.grandTotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Paid Amount</span>
                  <strong>{formatCurrency(totals.paidAmount)}</strong>
                </div>
                <div className="summary-due-row">
                  <span>Due Amount</span>
                  <span
                    className="tabular-nums"
                    style={{
                      color:
                        totals.dueAmount > 0
                          ? 'var(--status-warning-text)'
                          : 'var(--status-success-text)',
                    }}
                  >
                    {formatCurrency(totals.dueAmount)}
                  </span>
                </div>
              </div>

              <div className="words-preview">
                <strong>Amount in Words:</strong> {numberToIndianWords(totals.grandTotal)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

