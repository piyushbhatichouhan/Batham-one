import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { calculateLineAmount } from '../../utils/invoiceCalculations';
import { formatCurrency } from '../../utils/formatters';

export function InvoiceItemsTable({ items, onChangeRow, onAddRow, onRemoveRow }) {
  const handleNumericChange = (index, field, rawValue, maxVal = null) => {
    if (rawValue === '') {
      onChangeRow(index, field, '');
      return;
    }
    const num = Number(rawValue);
    if (Number.isNaN(num) || num < 0) return;
    if (maxVal !== null && num > maxVal) return;
    onChangeRow(index, field, rawValue);
  };

  return (
    <div className="invoice-items-section">
      <div className="invoice-section-header">
        <h3 className="invoice-section-title">Medicines / Products</h3>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onAddRow}>
          <Plus size={14} />
          <span>Add Row</span>
        </button>
      </div>

      <div className="items-editor-wrap">
        <table className="items-editor-table">
          <thead>
            <tr>
              <th style={{ width: '44px' }} className="text-center">
                S.No
              </th>
              <th style={{ width: '74px' }}>Qty.</th>
              <th style={{ width: '70px' }}>Free</th>
              <th style={{ minWidth: '185px' }}>Product</th>
              <th style={{ width: '112px' }}>Batch</th>
              <th style={{ width: '96px' }}>Expiry</th>
              <th style={{ width: '92px' }}>MRP (₹)</th>
              <th style={{ width: '92px' }}>Rate (₹)</th>
              <th style={{ width: '76px' }}>GST (%)</th>
              <th style={{ width: '104px' }} className="text-right">
                Amount
              </th>
              <th style={{ width: '44px' }} className="text-center">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const lineAmount = calculateLineAmount(item.qty, item.rate);
              return (
                <tr key={item.id || idx}>
                  <td className="text-center tabular-nums item-sno">{idx + 1}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="cell-input cell-input-num"
                      placeholder="0"
                      value={item.qty}
                      onChange={(e) => handleNumericChange(idx, 'qty', e.target.value)}
                      aria-label={`Row ${idx + 1} Quantity`}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="cell-input cell-input-num"
                      placeholder="0"
                      value={item.free}
                      onChange={(e) => handleNumericChange(idx, 'free', e.target.value)}
                      aria-label={`Row ${idx + 1} Free Quantity`}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="cell-input"
                      placeholder="e.g. ZOPROG 200"
                      value={item.product}
                      onChange={(e) => onChangeRow(idx, 'product', e.target.value)}
                      aria-label={`Row ${idx + 1} Product Name`}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="cell-input"
                      placeholder="Batch No."
                      value={item.batch}
                      onChange={(e) => onChangeRow(idx, 'batch', e.target.value)}
                      aria-label={`Row ${idx + 1} Batch`}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="cell-input"
                      placeholder="MM-YYYY"
                      value={item.expiry}
                      onChange={(e) => onChangeRow(idx, 'expiry', e.target.value)}
                      aria-label={`Row ${idx + 1} Expiry`}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="cell-input cell-input-num"
                      placeholder="0.00"
                      value={item.mrp}
                      onChange={(e) => handleNumericChange(idx, 'mrp', e.target.value)}
                      aria-label={`Row ${idx + 1} MRP`}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="cell-input cell-input-num"
                      placeholder="0.00"
                      value={item.rate}
                      onChange={(e) => handleNumericChange(idx, 'rate', e.target.value)}
                      aria-label={`Row ${idx + 1} Rate`}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      className="cell-input cell-input-num"
                      placeholder="0"
                      value={item.gstPercent ?? '0'}
                      onChange={(e) => handleNumericChange(idx, 'gstPercent', e.target.value, 100)}
                      aria-label={`Row ${idx + 1} GST Percentage`}
                    />
                  </td>
                  <td className="text-right tabular-nums item-amount-cell">
                    {formatCurrency(lineAmount)}
                  </td>
                  <td className="text-center">
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-icon"
                      onClick={() => onRemoveRow(idx)}
                      title="Remove row"
                      aria-label={`Remove row ${idx + 1}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

