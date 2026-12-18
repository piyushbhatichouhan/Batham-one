import React, { useEffect, useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { SettingsPage } from './pages/SettingsPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { NAV_MODULES } from './config/navigation';
import {
  createNewInvoiceObject,
  loadInvoiceDraft,
  loadInvoices,
  loadSettings,
  loadThemePreference,
  saveInvoiceDraft,
  saveInvoices,
  saveSettings,
  saveThemePreference,
} from './utils/storage';

const PAGE_HEADERS = {
  dashboard: {
    title: 'Dashboard',
  },
  invoices: {
    title: 'Invoices',
  },
  settings: {
    title: 'Settings',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [invoiceMode, setInvoiceMode] = useState('list'); // 'list' | 'edit' | 'view'
  const [theme, setTheme] = useState(() => loadThemePreference());
  const [settings, setSettings] = useState(() => loadSettings());
  const [invoices, setInvoices] = useState(() => loadInvoices());
  const [draftInvoice, setDraftInvoice] = useState(() => loadInvoiceDraft());
  const [activeInvoice, setActiveInvoice] = useState(null);

  // Sync theme preference & system preference listener
  useEffect(() => {
    saveThemePreference(theme);

    const applyResolvedTheme = () => {
      let resolved = theme;
      if (theme === 'system') {
        const prefersDark =
          window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        resolved = prefersDark ? 'dark' : 'light';
      }
      document.documentElement.setAttribute('data-theme', resolved);
    };

    applyResolvedTheme();

    if (theme === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyResolvedTheme();
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
    return undefined;
  }, [theme]);

  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    if (pageId === 'invoices') {
      setInvoiceMode('list');
      setActiveInvoice(null);
    }
  };

  const handleStartNewInvoice = () => {
    const fresh = createNewInvoiceObject(settings, invoices);
    setActiveInvoice(fresh);
    setDraftInvoice(fresh);
    saveInvoiceDraft(fresh);
    setActivePage('invoices');
    setInvoiceMode('edit');
  };

  const handleResumeDraft = () => {
    if (!draftInvoice) {
      handleStartNewInvoice();
      return;
    }
    setActiveInvoice(draftInvoice);
    setActivePage('invoices');
    setInvoiceMode('edit');
  };

  const handleDiscardDraft = () => {
    saveInvoiceDraft(null);
    setDraftInvoice(null);
    if (activePage === 'invoices' && invoiceMode === 'edit' && activeInvoice && !activeInvoice.id) {
      const fresh = createNewInvoiceObject(settings, invoices);
      setActiveInvoice(fresh);
      setDraftInvoice(fresh);
      saveInvoiceDraft(fresh);
    }
  };

  const handleChangeActiveInvoice = (nextInvoice) => {
    setActiveInvoice(nextInvoice);
    // Persist draft only for unsaved new invoices
    if (!nextInvoice.id) {
      setDraftInvoice(nextInvoice);
      saveInvoiceDraft(nextInvoice);
    }
  };

  const handleSaveInvoice = (invoiceData, { printAfter = false } = {}) => {
    const now = new Date().toISOString();
    const cleanedItems = (invoiceData.items || []).filter(
      (item) =>
        String(item.product || '').trim() !== '' ||
        Number(item.qty) > 0 ||
        Number(item.rate) > 0
    );

    let savedRecord;
    let nextInvoices;

    if (invoiceData.id) {
      savedRecord = {
        ...invoiceData,
        items: cleanedItems,
        updatedAt: now,
      };
      nextInvoices = invoices.map((inv) => (inv.id === savedRecord.id ? savedRecord : inv));
    } else {
      savedRecord = {
        ...invoiceData,
        id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        items: cleanedItems,
        createdAt: now,
        updatedAt: now,
      };
      nextInvoices = [savedRecord, ...invoices];
      // Clear draft once saved as an official invoice
      saveInvoiceDraft(null);
      setDraftInvoice(null);
    }

    setInvoices(nextInvoices);
    saveInvoices(nextInvoices);
    setActiveInvoice(savedRecord);
    setActivePage('invoices');
    setInvoiceMode('view');

    if (printAfter) {
      requestAnimationFrame(() => {
        setTimeout(() => window.print(), 80);
      });
    }
  };

  const handleEditInvoice = (inv) => {
    setActiveInvoice(JSON.parse(JSON.stringify(inv)));
    setActivePage('invoices');
    setInvoiceMode('edit');
  };

  const handleViewInvoice = (inv) => {
    setActiveInvoice(inv);
    setActivePage('invoices');
    setInvoiceMode('view');
  };

  const handlePrintInvoice = (inv) => {
    setActiveInvoice(inv);
    setActivePage('invoices');
    setInvoiceMode('view');
    requestAnimationFrame(() => {
      setTimeout(() => window.print(), 100);
    });
  };

  const handleDeleteInvoice = (invoiceId) => {
    const nextInvoices = invoices.filter((inv) => inv.id !== invoiceId);
    setInvoices(nextInvoices);
    saveInvoices(nextInvoices);
    if (activeInvoice?.id === invoiceId) {
      setActiveInvoice(null);
      setInvoiceMode('list');
    }
  };

  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const activeModule = NAV_MODULES.find((m) => m.id === activePage);
  const headerInfo = PAGE_HEADERS[activePage] || {
    title: activeModule?.label || 'Batham Enterprises',
  };

  const isEditingOrViewing = activePage === 'invoices' && invoiceMode !== 'list';

  return (
    <AppLayout
      activePage={activePage}
      onNavigate={handleNavigate}
      pageTitle={
        activePage === 'invoices' && invoiceMode === 'edit'
          ? activeInvoice?.id
            ? `Edit Invoice #${activeInvoice.invoiceNumber}`
            : 'Create New Sale Bill'
          : activePage === 'invoices' && invoiceMode === 'view'
            ? `Sale Bill #${activeInvoice?.invoiceNumber || ''}`
            : headerInfo.title
      }
      pageSubtitle={headerInfo.subtitle}
      theme={theme}
      onThemeChange={setTheme}
      firmName={settings.businessProfile.firmName}
      onCreateInvoice={handleStartNewInvoice}
      showCreateButton={!isEditingOrViewing}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          invoices={invoices}
          firmName={settings.businessProfile.firmName}
          onCreateInvoice={handleStartNewInvoice}
          onOpenInvoices={() => handleNavigate('invoices')}
          onViewInvoice={handleViewInvoice}
          onPrintInvoice={handlePrintInvoice}
        />
      )}

      {activePage === 'invoices' && (
        <InvoicesPage
          mode={invoiceMode}
          invoices={invoices}
          activeInvoice={activeInvoice}
          defaultGstPercent={settings.invoiceSettings.defaultGstPercent ?? 0}
          hasDraft={Boolean(draftInvoice)}
          onStartNew={handleStartNewInvoice}
          onResumeDraft={handleResumeDraft}
          onDiscardDraft={handleDiscardDraft}
          onChangeActiveInvoice={handleChangeActiveInvoice}
          onSaveInvoice={handleSaveInvoice}
          onEditInvoice={handleEditInvoice}
          onViewInvoice={handleViewInvoice}
          onPrintInvoice={handlePrintInvoice}
          onDeleteInvoice={handleDeleteInvoice}
          onBackToList={() => {
            setInvoiceMode('list');
            setActiveInvoice(null);
          }}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage settings={settings} onSaveSettings={handleSaveSettings} />
      )}

      {activeModule?.status === 'coming_soon' && (
        <ComingSoonPage
          moduleInfo={activeModule}
          onBackToInvoices={() => handleNavigate('invoices')}
        />
      )}
    </AppLayout>
  );
}

