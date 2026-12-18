import React from 'react';

export function StatusBadge({ status }) {
  const normalized = String(status || 'Unpaid').toLowerCase();
  let cls = 'status-unpaid';
  if (normalized === 'paid') {
    cls = 'status-paid';
  } else if (normalized === 'partially paid') {
    cls = 'status-partial';
  }

  return <span className={`status-badge ${cls}`}>{status}</span>;
}

