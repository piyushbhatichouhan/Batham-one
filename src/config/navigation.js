/**
 * Modular navigation registry for Batham Enterprises Ecosystem.
 * Version 1 focuses exclusively on Dashboard, Invoices, and Settings.
 * Future modules are declared here for clean architectural extensibility.
 */

export const NAV_MODULES = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    status: 'active',
    section: 'core',
  },
  {
    id: 'invoices',
    label: 'Invoices',
    icon: 'FileText',
    status: 'active',
    section: 'core',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: 'Boxes',
    status: 'coming_soon',
    section: 'future',
    description:
      'Batch-wise stock tracking, stock in/out ledgers, low stock alerts, and expiry monitoring.',
  },
  {
    id: 'medicines',
    label: 'Medicines',
    icon: 'Pill',
    status: 'coming_soon',
    section: 'future',
    description:
      'Centralised medicine master catalog with standard MRP, default wholesale rates, compositions, and pack sizes.',
  },
  {
    id: 'purchases',
    label: 'Purchases',
    icon: 'Truck',
    status: 'coming_soon',
    section: 'future',
    description:
      'Supplier directory, purchase bill entry, inward stock additions, and vendor reconciliation.',
  },
  {
    id: 'customers',
    label: 'Customers / Medical Stores',
    icon: 'Store',
    status: 'coming_soon',
    section: 'future',
    description:
      'Retail pharmacy directory with DL numbers, GSTINs, credit limits, and purchase histories.',
  },
  {
    id: 'payments',
    label: 'Payments',
    icon: 'Wallet',
    status: 'coming_soon',
    section: 'future',
    description:
      'Partial & bulk payment receipts, outstanding balance ledgers, and customer-wise due aging.',
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    icon: 'BarChart3',
    status: 'coming_soon',
    section: 'future',
    description:
      'Daily and monthly wholesale sales summaries, stock valuation, and outstanding receivable reports.',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    status: 'active',
    section: 'system',
  },
];

