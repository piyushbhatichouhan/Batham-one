/**
 * Formatting utilities for Batham Enterprises
 * Supports Indian Rupee (INR) formatting, DD/MM/YYYY dates, and Indian numbering system words.
 */

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function convertTwoDigits(num) {
  if (num === 0) return '';
  if (num < 20) return ONES[num];
  const ten = Math.floor(num / 10);
  const one = num % 10;
  return `${TENS[ten]}${one ? ` ${ONES[one]}` : ''}`;
}

function convertThreeDigits(num) {
  if (num === 0) return '';
  const hundred = Math.floor(num / 100);
  const rem = num % 100;
  const parts = [];
  if (hundred > 0) {
    parts.push(`${ONES[hundred]} Hundred`);
  }
  if (rem > 0) {
    parts.push(convertTwoDigits(rem));
  }
  return parts.join(' ');
}

/**
 * Converts a non-negative monetary amount into Indian numbering system words.
 * Example: 3601 -> "Rupees Three Thousand Six Hundred One Only"
 */
export function numberToIndianWords(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) {
    return 'Rupees Zero Only';
  }

  const rounded = Math.round(num * 100) / 100;
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  if (rupees === 0 && paise === 0) {
    return 'Rupees Zero Only';
  }

  const parts = [];
  let remaining = rupees;

  const crore = Math.floor(remaining / 10000000);
  remaining %= 10000000;
  const lakh = Math.floor(remaining / 100000);
  remaining %= 100000;
  const thousand = Math.floor(remaining / 1000);
  remaining %= 1000;

  if (crore > 0) {
    parts.push(`${convertTwoDigits(crore > 99 ? crore % 100 : crore)} Crore`);
    if (crore > 99) {
      // Handle hundreds of crores cleanly if ever reached
      parts[parts.length - 1] = `${convertThreeDigits(crore)} Crore`;
    }
  }
  if (lakh > 0) {
    parts.push(`${convertTwoDigits(lakh)} Lakh`);
  }
  if (thousand > 0) {
    parts.push(`${convertTwoDigits(thousand)} Thousand`);
  }
  if (remaining > 0) {
    parts.push(convertThreeDigits(remaining));
  }

  let result = rupees > 0 ? `Rupees ${parts.join(' ')}` : 'Rupees Zero';
  if (paise > 0) {
    result += ` and ${convertTwoDigits(paise)} Paise`;
  }
  return `${result} Only`;
}

/**
 * Formats a number in Indian Rupee currency format: ₹3,601.00
 */
export function formatCurrency(value, { showSymbol = true, decimals = 2 } = {}) {
  const num = Number(value);
  const safe = Number.isFinite(num) ? num : 0;
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
  return showSymbol ? `₹${formatted}` : formatted;
}

/**
 * Formats a date string (YYYY-MM-DD or DD/MM/YYYY) into Indian DD/MM/YYYY format.
 */
export function formatDateIndian(dateStr) {
  if (!dateStr) return '';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    return dateStr;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Returns today's date in YYYY-MM-DD (for <input type="date">)
 */
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Normalizes YYYY-MM-DD or DD/MM/YYYY into YYYY-MM-DD for HTML date inputs.
 */
export function toInputDateISO(dateStr) {
  if (!dateStr) return getTodayISO();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [d, m, y] = dateStr.split('/');
    return `${y}-${m}-${d}`;
  }
  return getTodayISO();
}

