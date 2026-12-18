import React from 'react';

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '36px 20px',
        gap: '8px',
      }}
    >
      {Icon && (
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '6px',
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '2px',
          }}
        >
          <Icon size={19} />
        </div>
      )}
      <h3 style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</h3>
      {description && (
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '380px' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: '6px' }}>{action}</div>}
    </div>
  );
}
