import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Boxes,
  Pill,
  Truck,
  Store,
  Wallet,
  BarChart3,
  Settings,
  Cross,
} from 'lucide-react';
import { NAV_MODULES } from '../../config/navigation';

const ICON_MAP = {
  LayoutDashboard,
  FileText,
  Boxes,
  Pill,
  Truck,
  Store,
  Wallet,
  BarChart3,
  Settings,
};

export function Sidebar({ activePage, onNavigate, firmName, isOpen, onClose }) {
  const coreModules = NAV_MODULES.filter((m) => m.section === 'core');
  const futureModules = NAV_MODULES.filter((m) => m.section === 'future');
  const systemModules = NAV_MODULES.filter((m) => m.section === 'system');

  const handleSelect = (id) => {
    onNavigate(id);
    if (onClose) onClose();
  };

  const renderNavButton = (mod) => {
    const Icon = ICON_MAP[mod.icon] || FileText;
    const isActive = activePage === mod.id;
    const isFuture = mod.status === 'coming_soon';

    return (
      <button
        key={mod.id}
        type="button"
        className={`nav-item ${isActive ? 'is-active' : ''} ${isFuture ? 'is-future' : ''}`}
        onClick={() => handleSelect(mod.id)}
      >
        <span className="nav-item-left">
          <Icon size={17} />
          <span className="nav-item-label">{mod.label}</span>
        </span>
        {isFuture && <span className="nav-pill">Soon</span>}
      </button>
    );
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`app-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-emblem" aria-hidden="true">
            <Cross size={20} strokeWidth={2.4} />
          </div>
          <div className="brand-text">
            <div className="brand-name">{firmName || 'Batham Enterprises'}</div>
            <div className="brand-subtitle">Wholesale Billing</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div>
            <div className="nav-section-label">Workspace</div>
            <div className="nav-list">{coreModules.map(renderNavButton)}</div>
          </div>

          <div>
            <div className="nav-section-label">Planned</div>
            <div className="nav-list">{futureModules.map(renderNavButton)}</div>
          </div>

          <div>
            <div className="nav-section-label">System</div>
            <div className="nav-list">{systemModules.map(renderNavButton)}</div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <span>Sale Bill System</span>
          <span className="version-chip">v1.0</span>
        </div>
      </aside>
    </>
  );
}

