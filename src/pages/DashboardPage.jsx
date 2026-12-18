import React from 'react';
import {
  FileText,
  IndianRupee,
  CheckCircle2,
  Clock,
  Plus,
  Eye,
  Printer,
  ArrowRight,
} from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { calculateInvoiceTotals, getPaymentStatus } from '../utils/invoiceCalculations';
import { formatCurrency, formatDateIndian } from '../utils/formatters';
import './DashboardPage.css';

export function DashboardPage({
  invoices,
  onCreateInvoice,
  onOpenInvoices,
  onViewInvoice,
  onPrintInvoice,
}) {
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

  const totalCount = enriched.length;
  const totalSales = enriched.reduce((sum, x) => sum + x.totals.grandTotal, 0);
  const totalPaid = enriched.reduce((sum, x) => sum + x.totals.paidAmount, 0);
  const totalOutstanding = enriched.reduce((sum, x) => sum + Math.max(0, x.totals.dueAmount), 0);

  const paidCount = enriched.filter((x) => x.status === 'Paid').length;
  const pendingCount = totalCount - paidCount;

  const recentInvoices = [...enriched]
    .sort((a, b) => {
      const timeA = new Date(a.inv.updatedAt || a.inv.createdAt || a.inv.invoiceDate).getTime();
      const timeB = new Date(b.inv.updatedAt || b.inv.createdAt || b.inv.invoiceDate).getTime();
      return timeB - timeA;
    })
    .slice(0, 6);

  return (
    <div className="dashboard-grid">
      {/* KPI Summary */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Invoices Generated</span>
            <div className="kpi-icon-box">
              <FileText size={15} />
            </div>
          </div>
          <div className="kpi-value">{totalCount}</div>
          <div className="kpi-meta">
            {paidCount} paid · {pendingCount} pending
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Sales</span>
            <div className="kpi-icon-box">
              <IndianRupee size={15} />
            </div>
          </div>
          <div className="kpi-value">{formatCurrency(totalSales)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Paid</span>
            <div className="kpi-icon-box is-success">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <div className="kpi-value">{formatCurrency(totalPaid)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Outstanding</span>
            <div className="kpi-icon-box is-warning">
              <Clock size={15} />
            </div>
          </div>
          <div className="kpi-value">{formatCurrency(totalOutstanding)}</div>
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Invoices</span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {totalCount > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenInvoices}>
                <span>View all ({totalCount})</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {recentInvoices.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No invoices yet"
            description="Create a sale bill to track totals, payments, and print A4 invoices."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={onCreateInvoice}>
                <Plus size={15} />
                <span>Create Invoice</span>
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice No.</th>
                  <th>Date</th>
                  <th>Bill To</th>
                  <th className="text-right">Grand Total</th>
                  <th className="text-right">Paid</th>
                  <th className="text-right">Due</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map(({ inv, totals, status }) => (
                  <tr key={inv.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {inv.invoiceNumber}
                    </td>
                    <td>{formatDateIndian(inv.invoiceDate)}</td>
                    <td style={{ fontWeight: 500 }}>{inv.buyer?.name || '—'}</td>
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
                          title="Print Invoice"
                          onClick={() => onPrintInvoice(inv)}
                        >
                          <Printer size={15} />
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
    </div>
  );
}
