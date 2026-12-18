import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';

export function Header({
  title,
  theme,
  onThemeChange,
  onToggleSidebar,
  onCreateInvoice,
  showCreateButton = true,
}) {
  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="btn btn-outline btn-icon mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <Menu size={17} />
        </button>
        <h1 className="header-page-title">{title}</h1>
      </div>

      <div className="header-actions">
        {showCreateButton && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onCreateInvoice}>
            <Plus size={15} />
            <span>New Invoice</span>
          </button>
        )}
        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </div>
    </header>
  );
}
