import React, { useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Printer,
  Trash2,
  ArrowLeft,
  Save,
  RotateCcw,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { InvoiceForm } from '../components/invoice/InvoiceForm';
import { InvoicePreview } from '../components/invoice/InvoicePreview';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import {
  calculateInvoiceTotals,
  getPaymentStatus,
  validateInvoice,
} from '../utils/invoiceCalculations';
import { formatCurrency, formatDateIndian } from '../utils/formatters';
import { createEmptyLineItem } from '../utils/storage';
import './InvoicesPage.css';

export function InvoicesPage({
  mode, // 'list' | 'edit' | 'view'
  invoices,
  activeInvoice,
  defaultGstPercent = 0,
  hasDraft,
  onStartNew,
  onResumeDraft,
  onDiscardDraft,
  onChangeActiveInvoice,
  onSaveInvoice,
  onEditInvoice,
  onViewInvoice,
  onPrintInvoice,
  onDeleteInvoice,
  onBackToList,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editorPaneMode, setEditorPaneMode] = useState('split'); // 'split' | 'form' | 'preview'
  const [validationErrors, setValidationErrors] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ---------------- VIEW MODE ----------------
  if (mode === 'view' && activeInvoice) {
    return (
      <div className="invoice-view-shell">
        <div className="invoice-toolbar no-print">
          <div className="invoice-toolbar-left">
            <button type="button" className="btn btn-outline" onClick={onBackToList}>
              <ArrowLeft size={16} />
              <span>Back to Invoices</span>
            </button>
            <div>
              <span style={{ fontWeight: 700, fontSize: '15px' }} className="mono">
                Invoice #{activeInvoice.invoiceNumber}
              </span>
              <span
                style={{
                  marginLeft: '10px',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                }}
              >
                {activeInvoice.buyer?.name}
              </span>
            </div>
          </div>

          <div className="invoice-toolbar-right">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onEditInvoice(activeInvoice)}
            >
              <Edit3 size={15} />
              <span>Edit Invoice</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.print()}
            >
              <Printer size={15} />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>

        <div className="invoice-view-stage">
          <InvoicePreview invoice={activeInvoice} />
        </div>
      </div>
    );
  }

  // ---------------- CREATE / EDIT MODE ----------------
  if (mode === 'edit' && activeInvoice) {
    const handleAddRow = () => {
      onChangeActiveInvoice({
        ...activeInvoice,
        items: [...activeInvoice.items, createEmptyLineItem(defaultGstPercent)],
      });
    };

    const handleRemoveRow = (index) => {
      if (activeInvoice.items.length <= 1) {
        onChangeActiveInvoice({
          ...activeInvoice,
          items: [createEmptyLineItem(defaultGstPercent)],
        });
        return;
      }
      onChangeActiveInvoice({
        ...activeInvoice,
        items: activeInvoice.items.filter((_, i) => i !== index),
      });
    };

    const handleInvoiceChange = (next) => {
      if (validationErrors.length > 0) {
        setValidationErrors([]);
        setFieldErrors({});
      }
      onChangeActiveInvoice(next);
    };

    const attemptSave = (shouldPrintAfter = false) => {
      const check = validateInvoice(activeInvoice);
      if (!check.isValid) {
        setValidationErrors(check.errors);
        setFieldErrors(check.fieldErrors);
        return;
      }
      setValidationErrors([]);
      setFieldErrors({});
      onSaveInvoice(activeInvoice, { printAfter: shouldPrintAfter });
    };

    return (
      <div>
        <div className="invoice-toolbar no-print">
          <div className="invoice-toolbar-left">
            <button type="button" className="btn btn-outline" onClick={onBackToList}>
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>

            <div className="view-mode-switch" role="group" aria-label="Editor layout mode">
              <button
                type="button"
                className={`view-mode-btn ${editorPaneMode === 'split' ? 'is-active' : ''}`}
                onClick={() => setEditorPaneMode('split')}
              >
                Split View
              </button>
              <button
                type="button"
                className={`view-mode-btn ${editorPaneMode === 'form' ? 'is-active' : ''}`}
                onClick={() => setEditorPaneMode('form')}
              >
                Form Only
              </button>
              <button
                type="button"
                className={`view-mode-btn ${editorPaneMode === 'preview' ? 'is-active' : ''}`}
                onClick={() => setEditorPaneMode('preview')}
              >
                A4 Preview
              </button>
            </div>
          </div>

          <div className="invoice-toolbar-right">
            {!activeInvoice.id && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setValidationErrors([]);
                  setFieldErrors({});
                  onDiscardDraft();
                }}
                title="Reset form to a fresh invoice"
              >
                <RotateCcw size={14} />
                <span>Reset Draft</span>
              </button>
            )}
            <button type="button" className="btn btn-outline" onClick={() => attemptSave(false)}>
              <Save size={15} />
              <span>{activeInvoice.id ? 'Update Invoice' : 'Save Invoice'}</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={() => attemptSave(true)}>
              <Printer size={15} />
              <span>Save &amp; Print / PDF</span>
            </button>
          </div>
        </div>

        {validationErrors.length > 0 && (
          <div className="alert alert-danger no-print" style={{ marginBottom: '16px' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>Please fix the following before saving:</strong>
              <ul style={{ margin: '4px 0 0', paddingLeft: '18px' }}>
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div
          className={`invoice-workspace ${
            editorPaneMode === 'split' ? 'mode-split' : ''
          }`}
        >
          {editorPaneMode !== 'preview' && (
            <InvoiceForm
              invoice={activeInvoice}
              fieldErrors={fieldErrors}
              onChange={handleInvoiceChange}
              onAddRow={handleAddRow}
              onRemoveRow={handleRemoveRow}
            />
          )}

          {editorPaneMode !== 'form' && (
            <div className="invoice-preview-pane">
              <div className="invoice-preview-card">
                <div className="invoice-preview-header no-print">
                  <span className="invoice-preview-label">Live A4 Sale Bill Preview</span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => window.print()}
                  >
                    <Printer size={14} />
                    <span>Quick Print</span>
                  </button>
                </div>
                <div className="invoice-preview-scroll">
                  <InvoicePreview invoice={activeInvoice} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------- LIST MODE ----------------
  const enriched = invoices.map((inv) => {
    const totals = calculateInvoiceTotals({
      items: inv.items,
      discountPercent: inv.discountPercent,
      roundOff: inv.roundOff,
      autoRoundOff: inv.autoRoundOff,
      paidAmount: inv.paidAmount,
    });
    const status = getPaymentStatus(totals.grandTotal, totals.paidAmount);
    return { inv, totals, status };
  });

  const filtered = enriched
    .filter(({ inv, status }) => {
      if (statusFilter !== 'All' && status !== statusFilter) return false;
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      const invNum = String(inv.invoiceNumber || '').toLowerCase();
      const buyer = String(inv.buyer?.name || '').toLowerCase();
      return invNum.includes(q) || buyer.includes(q);
    })
    .sort((a, b) => {
      const timeA = new Date(a.inv.updatedAt || a.inv.createdAt || a.inv.invoiceDate).getTime();
      const timeB = new Date(b.inv.updatedAt || b.inv.createdAt || b.inv.invoiceDate).getTime();
      return timeB - timeA;
    });

  return (
    <div>
      {hasDraft && (
        <div className="draft-banner">
          <div style={{ fontSize: '13px' }}>
            <strong>Unsaved draft</strong> — resume editing or discard it.
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onDiscardDraft}>
              Discard
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onResumeDraft}>
              Resume Draft
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <h2 className="card-title">Invoices</h2>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {invoices.length} {invoices.length === 1 ? 'record' : 'records'}
            </span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onStartNew}>
            <Plus size={15} />
            <span>New Invoice</span>
          </button>
        </div>

        <div className="invoices-filters">
          <div className="search-input-wrap">
            <Search size={14} className="search-input-icon" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search invoice # or medical store..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-controls">
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: '150px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by payment status"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        {invoices.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No invoices saved"
            description="Create an invoice to view, edit, or print A4 sale bills."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={onStartNew}>
                <Plus size={15} />
                <span>Create Invoice</span>
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching invoices"
            description="Adjust the search text or status filter."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Date</th>
                  <th>Customer Name</th>
                  <th className="text-right">Grand Total</th>
                  <th className="text-right">Paid Amount</th>
                  <th className="text-right">Due Amount</th>
                  <th>Payment Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ inv, totals, status }) => (
                  <tr key={inv.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {inv.invoiceNumber}
                    </td>
                    <td>{formatDateIndian(inv.invoiceDate)}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{inv.buyer?.name || '—'}</div>
                      {inv.buyer?.address && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {inv.buyer.address}
                        </div>
                      )}
                    </td>
                    <td className="text-right tabular-nums" style={{ fontWeight: 600 }}>
                      {formatCurrency(totals.grandTotal)}
                    </td>
                    <td className="text-right tabular-nums">
                      {formatCurrency(totals.paidAmount)}
                    </td>
                    <td className="text-right tabular-nums">
                      {formatCurrency(totals.dueAmount)}
                    </td>
                    <td>
                      <StatusBadge status={status} />
                    </td>
                    <td className="text-right">
                      <div style={{ display: 'inline-flex', gap: '4px' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          title="View Invoice"
                          onClick={() => onViewInvoice(inv)}
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          title="Edit Invoice"
                          onClick={() => onEditInvoice(inv)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          title="Print Invoice"
                          onClick={() => onPrintInvoice(inv)}
                        >
                          <Printer size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-icon"
                          title="Delete Invoice"
                          onClick={() => setDeleteTarget(inv)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Invoice"
        message={
          deleteTarget
            ? `Are you sure you want to delete Invoice #${deleteTarget.invoiceNumber} (${deleteTarget.buyer?.name || 'Customer'})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteInvoice(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}

