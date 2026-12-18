import { getTodayISO } from './formatters.js';

export const STORAGE_KEYS = {
  SETTINGS: 'batham_settings_v1',
  INVOICES: 'batham_invoices_v1',
  DRAFT: 'batham_invoice_draft_v1',
  THEME: 'batham_theme_v1',
};

export const DEFAULT_TERMS = [
  'Goods once sold will not be taken back or exchanged.',
  'Bills not paid by due date will attract 24% interest.',
  'All disputes subject to jurisdiction only.',
  'Prescribed Sales Tax declaration will be given.',
];

export const DEFAULT_SETTINGS = {
  businessProfile: {
    firmName: 'Batham Enterprises',
    address: 'Govt Hospital Road, Manpur',
    stateCode: '23- Madhya Pradesh',
    phone: '9074835109',
    email: '',
    gstin: '',
    dlNo: '',
  },
  invoiceSettings: {
    startingNumber: 1,
    numberPrefix: '',
    numberPadding: 7,
    defaultDiscountPercent: 0,
    defaultGstPercent: 0,
    autoRoundOff: true,
    terms: [...DEFAULT_TERMS],
  },
};

function safeReadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadSettings() {
  const stored = safeReadJSON(STORAGE_KEYS.SETTINGS, null);
  if (!stored) {
    return {
      businessProfile: { ...DEFAULT_SETTINGS.businessProfile },
      invoiceSettings: {
        ...DEFAULT_SETTINGS.invoiceSettings,
        terms: [...DEFAULT_SETTINGS.invoiceSettings.terms],
      },
    };
  }
  return {
    businessProfile: {
      ...DEFAULT_SETTINGS.businessProfile,
      ...(stored.businessProfile || {}),
    },
    invoiceSettings: {
      ...DEFAULT_SETTINGS.invoiceSettings,
      ...(stored.invoiceSettings || {}),
      terms: Array.isArray(stored.invoiceSettings?.terms)
        ? stored.invoiceSettings.terms
        : [...DEFAULT_SETTINGS.invoiceSettings.terms],
    },
  };
}

export function saveSettings(settings) {
  return safeWriteJSON(STORAGE_KEYS.SETTINGS, settings);
}

export function loadInvoices() {
  const list = safeReadJSON(STORAGE_KEYS.INVOICES, []);
  return Array.isArray(list) ? list : [];
}

export function saveInvoices(invoices) {
  return safeWriteJSON(STORAGE_KEYS.INVOICES, invoices);
}

export function loadInvoiceDraft() {
  return safeReadJSON(STORAGE_KEYS.DRAFT, null);
}

export function saveInvoiceDraft(draft) {
  if (!draft) {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.DRAFT);
    } catch {
      // ignore storage errors
    }
    return true;
  }
  return safeWriteJSON(STORAGE_KEYS.DRAFT, draft);
}

export function loadThemePreference() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveThemePreference(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

/**
 * Formats a sequential invoice number from prefix, numeric sequence, and zero-padding.
 * Example: prefix="", num=89, padding=7 -> "0000089"
 */
export function formatInvoiceNumber(prefix = '', seqNumber = 1, padding = 7) {
  const numStr = String(Math.max(1, Math.floor(Number(seqNumber) || 1))).padStart(
    Math.max(1, Math.min(10, Number(padding) || 7)),
    '0'
  );
  return `${prefix || ''}${numStr}`;
}

/**
 * Generates the next sequential invoice number based on settings and existing invoices.
 */
export function generateNextInvoiceNumber(settings, invoices = []) {
  const { startingNumber = 1, numberPrefix = '', numberPadding = 7 } =
    settings?.invoiceSettings || {};

  let maxSeq = (Number(startingNumber) || 1) - 1;

  for (const inv of invoices) {
    const numStr = String(inv?.invoiceNumber || '').trim();
    if (!numStr) continue;
    if (numberPrefix && !numStr.startsWith(numberPrefix)) continue;
    const remainder = numberPrefix ? numStr.slice(numberPrefix.length) : numStr;
    const match = remainder.match(/(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }

  return formatInvoiceNumber(numberPrefix, maxSeq + 1, numberPadding);
}

export function createEmptyLineItem(defaultGstPercent = 0) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    qty: '',
    free: '0',
    product: '',
    batch: '',
    expiry: '',
    mrp: '',
    rate: '',
    gstPercent: String(defaultGstPercent ?? 0),
  };
}

export function createNewInvoiceObject(settings, existingInvoices = []) {
  const currentSettings = settings || loadSettings();
  const defaultGst = currentSettings.invoiceSettings.defaultGstPercent ?? 0;
  return {
    id: null,
    invoiceNumber: generateNextInvoiceNumber(currentSettings, existingInvoices),
    invoiceDate: getTodayISO(),
    seller: { ...currentSettings.businessProfile },
    buyer: {
      name: '',
      address: '',
      stateCode: currentSettings.businessProfile.stateCode || '23- Madhya Pradesh',
      pinCode: '',
      phone: '',
      gstin: '',
      dlNo: '',
    },
    items: [createEmptyLineItem(defaultGst)],
    discountPercent: currentSettings.invoiceSettings.defaultDiscountPercent ?? 0,
    roundOff: 0,
    autoRoundOff: currentSettings.invoiceSettings.autoRoundOff ?? true,
    paidAmount: 0,
    terms: [...(currentSettings.invoiceSettings.terms || DEFAULT_TERMS)],
    createdAt: null,
    updatedAt: null,
  };
}

