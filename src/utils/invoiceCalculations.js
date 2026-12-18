/**
 * Invoice calculation & validation utilities for Batham Enterprises.
 * All monetary values are rounded to 2 decimal places for financial accuracy.
 */

export function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Line Amount = Quantity × Rate
 * Free quantity is tracked separately and never increases billable amount.
 */
export function calculateLineAmount(qty, rate) {
  const q = Number(qty);
  const r = Number(rate);
  if (!Number.isFinite(q) || !Number.isFinite(r) || q < 0 || r < 0) {
    return 0;
  }
  return round2(q * r);
}

/**
 * Calculates full invoice summary from line items (with per-item GST %),
 * bill discount %, round-off, and paid amount.
 *
 * Formulas (GST applied after Bill Discount):
 * - Sub Total = Sum of all product amounts
 * - Discount Amount = Sub Total × Discount Percentage / 100
 * - Taxable Amount = Sub Total - Discount Amount
 * - Item/Slab GST = Taxable Item Amount × (Item GST % / 100)
 * - GST Amount = Sum of GST across all slabs/items
 * - Auto Round Off = Math.round(Taxable Amount + GST Amount) - (Taxable Amount + GST Amount)
 * - Grand Total = Taxable Amount + GST Amount + Round Off
 * - Due Amount = Grand Total - Paid Amount
 */
export function calculateInvoiceTotals({
  items = [],
  discountPercent = 0,
  roundOff = 0,
  autoRoundOff = true,
  paidAmount = 0,
}) {
  const subTotal = round2(
    items.reduce((sum, item) => sum + calculateLineAmount(item.qty, item.rate), 0)
  );

  const rawDiscPct = Number(discountPercent);
  const safeDiscPct =
    Number.isFinite(rawDiscPct) && rawDiscPct >= 0 && rawDiscPct <= 100 ? rawDiscPct : 0;

  const discountAmount = round2((subTotal * safeDiscPct) / 100);
  const taxableAmount = round2(subTotal - discountAmount);

  // Group line amounts by GST rate slab so slab-level GST matches total GST cleanly
  const slabTotals = new Map();
  for (const item of items) {
    const lineAmt = calculateLineAmount(item.qty, item.rate);
    if (lineAmt <= 0) continue;
    const rawGst = Number(item.gstPercent || 0);
    const gstRate =
      Number.isFinite(rawGst) && rawGst >= 0 && rawGst <= 100 ? round2(rawGst) : 0;
    slabTotals.set(gstRate, (slabTotals.get(gstRate) || 0) + lineAmt);
  }

  const discountFactor = 1 - safeDiscPct / 100;
  const gstBreakdown = Array.from(slabTotals.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([rate, rawAmount]) => {
      const slabTaxable = round2(rawAmount * discountFactor);
      const gst = round2((slabTaxable * rate) / 100);
      return { rate, taxable: slabTaxable, gst };
    });

  const gstAmount = round2(gstBreakdown.reduce((sum, slab) => sum + slab.gst, 0));
  const netAfterDiscount = taxableAmount;
  const netWithTax = round2(taxableAmount + gstAmount);

  const computedRoundOff = autoRoundOff
    ? round2(Math.round(netWithTax) - netWithTax)
    : round2(Number(roundOff) || 0);

  const grandTotal = round2(Math.max(0, netWithTax + computedRoundOff));

  const rawPaid = Number(paidAmount);
  const safePaid = Number.isFinite(rawPaid) && rawPaid >= 0 ? round2(rawPaid) : 0;
  const dueAmount = round2(grandTotal - safePaid);

  const totalQty = items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  const totalFree = items.reduce((sum, item) => sum + (Number(item.free) || 0), 0);

  return {
    subTotal,
    discountPercent: safeDiscPct,
    discountAmount,
    taxableAmount,
    netAfterDiscount,
    gstAmount,
    gstBreakdown,
    netWithTax,
    roundOff: computedRoundOff,
    grandTotal,
    paidAmount: safePaid,
    dueAmount,
    totalQty,
    totalFree,
  };
}

/**
 * Determines payment status based on Grand Total and Paid Amount.
 */
export function getPaymentStatus(grandTotal, paidAmount) {
  const total = round2(grandTotal);
  const paid = round2(paidAmount);
  if (total <= 0) return 'Paid';
  if (paid >= total) return 'Paid';
  if (paid > 0) return 'Partially Paid';
  return 'Unpaid';
}

/**
 * Validates invoice data before saving or printing.
 * Returns { isValid: boolean, errors: string[], fieldErrors: Record<string, string> }
 */
export function validateInvoice(invoice) {
  const errors = [];
  const fieldErrors = {};

  if (!invoice.invoiceNumber || !String(invoice.invoiceNumber).trim()) {
    fieldErrors.invoiceNumber = 'Invoice number is required.';
    errors.push('Invoice number is required.');
  }

  if (!invoice.invoiceDate) {
    fieldErrors.invoiceDate = 'Invoice date is required.';
    errors.push('Invoice date is required.');
  }

  if (!invoice.seller?.firmName?.trim()) {
    fieldErrors.sellerFirmName = 'Seller firm name is required.';
    errors.push('Seller firm name is required.');
  }

  if (!invoice.buyer?.name?.trim()) {
    fieldErrors.buyerName = 'Customer / Medical Store name (Bill To) is required.';
    errors.push('Customer / Medical Store name (Bill To) is required.');
  }

  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const validRows = items.filter(
    (item) =>
      String(item.product || '').trim() !== '' ||
      Number(item.qty) > 0 ||
      Number(item.rate) > 0
  );

  if (validRows.length === 0) {
    fieldErrors.items = 'Add at least one medicine/product item.';
    errors.push('Add at least one medicine/product item.');
  } else {
    validRows.forEach((item, idx) => {
      const rowNum = idx + 1;
      if (!String(item.product || '').trim()) {
        errors.push(`Row ${rowNum}: Product name is required.`);
      }
      const qty = Number(item.qty);
      if (!Number.isFinite(qty) || qty <= 0) {
        errors.push(`Row ${rowNum}: Quantity must be greater than 0.`);
      }
      const free = Number(item.free || 0);
      if (!Number.isFinite(free) || free < 0) {
        errors.push(`Row ${rowNum}: Free quantity cannot be negative.`);
      }
      const mrp = Number(item.mrp || 0);
      if (!Number.isFinite(mrp) || mrp < 0) {
        errors.push(`Row ${rowNum}: MRP cannot be negative.`);
      }
      const rate = Number(item.rate);
      if (!Number.isFinite(rate) || rate < 0) {
        errors.push(`Row ${rowNum}: Rate cannot be negative.`);
      }
      const gst = Number(item.gstPercent || 0);
      if (!Number.isFinite(gst) || gst < 0 || gst > 100) {
        errors.push(`Row ${rowNum}: GST % must be between 0 and 100.`);
      }
    });
  }

  const discPct = Number(invoice.discountPercent);
  if (!Number.isFinite(discPct) || discPct < 0 || discPct > 100) {
    fieldErrors.discountPercent = 'Discount percentage must be between 0% and 100%.';
    errors.push('Discount percentage must be between 0% and 100%.');
  }

  const totals = calculateInvoiceTotals({
    items: validRows,
    discountPercent: invoice.discountPercent,
    roundOff: invoice.roundOff,
    autoRoundOff: invoice.autoRoundOff,
    paidAmount: invoice.paidAmount,
  });

  const paid = Number(invoice.paidAmount || 0);
  if (!Number.isFinite(paid) || paid < 0) {
    fieldErrors.paidAmount = 'Paid amount cannot be negative.';
    errors.push('Paid amount cannot be negative.');
  } else if (paid > totals.grandTotal) {
    fieldErrors.paidAmount = 'Paid amount cannot exceed Grand Total.';
    errors.push('Paid amount cannot exceed Grand Total.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors,
  };
}
