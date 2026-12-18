import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function AppLayout({
  activePage,
  onNavigate,
  pageTitle,
  pageSubtitle,
  theme,
  onThemeChange,
  firmName,
  onCreateInvoice,
  showCreateButton,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        firmName={firmName}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="app-main">
        <Header
          title={pageTitle}
          subtitle={pageSubtitle}
          theme={theme}
          onThemeChange={onThemeChange}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onCreateInvoice={onCreateInvoice}
          showCreateButton={showCreateButton}
        />
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}

