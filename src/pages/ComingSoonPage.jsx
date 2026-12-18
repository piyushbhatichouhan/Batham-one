import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function ComingSoonPage({ moduleInfo, onBackToInvoices }) {
  return (
    <div className="card" style={{ maxWidth: '520px', margin: '24px auto' }}>
      <div className="card-body" style={{ padding: '28px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {moduleInfo?.label || 'Module'} — Coming Soon
        </h2>
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-secondary)',
            marginTop: '6px',
            lineHeight: 1.5,
          }}
        >
          {moduleInfo?.description ||
            'Scheduled for a future release.'}
        </p>
        <div style={{ marginTop: '18px' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBackToInvoices}>
            <ArrowLeft size={14} />
            <span>Back to Invoices</span>
          </button>
        </div>
      </div>
    </div>
  );
}
