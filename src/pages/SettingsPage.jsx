import React, { useState } from 'react';
import { Building2, FileText, Plus, Trash2, Save, CheckCircle2, RotateCcw } from 'lucide-react';
import { DEFAULT_TERMS, formatInvoiceNumber } from '../utils/storage';
import './SettingsPage.css';

export function SettingsPage({ settings, onSaveSettings }) {
  const [form, setForm] = useState(() => ({
    businessProfile: { ...settings.businessProfile },
    invoiceSettings: {
      ...settings.invoiceSettings,
      terms: [...(settings.invoiceSettings.terms || DEFAULT_TERMS)],
    },
  }));
  const [savedNotice, setSavedNotice] = useState(false);

  const updateProfile = (field, value) => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      businessProfile: { ...prev.businessProfile, [field]: value },
    }));
  };

  const updateInvoiceSetting = (field, value) => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      invoiceSettings: { ...prev.invoiceSettings, [field]: value },
    }));
  };

  const handleTermChange = (index, value) => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      invoiceSettings: {
        ...prev.invoiceSettings,
        terms: prev.invoiceSettings.terms.map((t, i) => (i === index ? value : t)),
      },
    }));
  };

  const handleAddTerm = () => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      invoiceSettings: {
        ...prev.invoiceSettings,
        terms: [...prev.invoiceSettings.terms, ''],
      },
    }));
  };

  const handleRemoveTerm = (index) => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      invoiceSettings: {
        ...prev.invoiceSettings,
        terms: prev.invoiceSettings.terms.filter((_, i) => i !== index),
      },
    }));
  };

  const handleResetTerms = () => {
    setSavedNotice(false);
    setForm((prev) => ({
      ...prev,
      invoiceSettings: {
        ...prev.invoiceSettings,
        terms: [...DEFAULT_TERMS],
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      businessProfile: {
        ...form.businessProfile,
        firmName: form.businessProfile.firmName.trim() || 'Batham Enterprises',
      },
      invoiceSettings: {
        ...form.invoiceSettings,
        startingNumber: Math.max(1, parseInt(form.invoiceSettings.startingNumber, 10) || 1),
        numberPadding: Math.max(
          1,
          Math.min(10, parseInt(form.invoiceSettings.numberPadding, 10) || 7)
        ),
        defaultDiscountPercent: Math.max(
          0,
          Math.min(100, Number(form.invoiceSettings.defaultDiscountPercent) || 0)
        ),
        defaultGstPercent: Math.max(
          0,
          Math.min(100, Number(form.invoiceSettings.defaultGstPercent) || 0)
        ),
        terms: form.invoiceSettings.terms.map((t) => t.trim()).filter(Boolean),
      },
    };
    onSaveSettings(cleaned);
    setForm(cleaned);
    setSavedNotice(true);
  };

  const previewSampleNumber = formatInvoiceNumber(
    form.invoiceSettings.numberPrefix,
    form.invoiceSettings.startingNumber,
    form.invoiceSettings.numberPadding
  );

  return (
    <form className="settings-layout" onSubmit={handleSubmit}>
      {savedNotice && (
        <div className="alert alert-success">
          <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
          <span>Settings saved.</span>
        </div>
      )}

      {/* Business Profile */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">
            <Building2 size={17} />
            <span>Business Profile (Seller Details)</span>
          </span>
        </div>
        <div className="card-body">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="set-firm">
                Firm Name <span className="required-mark">*</span>
              </label>
              <input
                id="set-firm"
                type="text"
                className="form-input"
                required
                value={form.businessProfile.firmName}
                onChange={(e) => updateProfile('firmName', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-dl">
                Drug Licence Number (DL No.)
              </label>
              <input
                id="set-dl"
                type="text"
                className="form-input"
                placeholder="e.g. MP-IND-20B/12345"
                value={form.businessProfile.dlNo}
                onChange={(e) => updateProfile('dlNo', e.target.value)}
              />
            </div>

            <div className="form-field form-field-full">
              <label className="form-label" htmlFor="set-address">
                Business Address
              </label>
              <input
                id="set-address"
                type="text"
                className="form-input"
                value={form.businessProfile.address}
                onChange={(e) => updateProfile('address', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-state">
                State Code
              </label>
              <input
                id="set-state"
                type="text"
                className="form-input"
                value={form.businessProfile.stateCode}
                onChange={(e) => updateProfile('stateCode', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-phone">
                Phone Number
              </label>
              <input
                id="set-phone"
                type="text"
                className="form-input"
                value={form.businessProfile.phone}
                onChange={(e) => updateProfile('phone', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-email">
                Email ID
              </label>
              <input
                id="set-email"
                type="email"
                className="form-input"
                placeholder="billing@bathamenterprises.in"
                value={form.businessProfile.email}
                onChange={(e) => updateProfile('email', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-gstin">
                GSTIN
              </label>
              <input
                id="set-gstin"
                type="text"
                className="form-input"
                placeholder="15-character GSTIN"
                value={form.businessProfile.gstin}
                onChange={(e) => updateProfile('gstin', e.target.value.toUpperCase())}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Settings */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">
            <FileText size={17} />
            <span>Invoice Numbering &amp; Defaults</span>
          </span>
        </div>
        <div className="card-body">
          <div className="form-grid-3">
            <div className="form-field">
              <label className="form-label" htmlFor="set-prefix">
                Number Prefix (Optional)
              </label>
              <input
                id="set-prefix"
                type="text"
                className="form-input"
                placeholder="e.g. BE-"
                value={form.invoiceSettings.numberPrefix}
                onChange={(e) => updateInvoiceSetting('numberPrefix', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-start">
                Starting Invoice Number
              </label>
              <input
                id="set-start"
                type="number"
                min="1"
                className="form-input"
                value={form.invoiceSettings.startingNumber}
                onChange={(e) => updateInvoiceSetting('startingNumber', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-padding">
                Zero-Pad Digits
              </label>
              <input
                id="set-padding"
                type="number"
                min="1"
                max="10"
                className="form-input"
                value={form.invoiceSettings.numberPadding}
                onChange={(e) => updateInvoiceSetting('numberPadding', e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <span className="format-preview-pill">
              <span>Sample Number Format:</span>
              <strong className="mono" style={{ color: 'var(--text-primary)' }}>
                {previewSampleNumber}
              </strong>
            </span>
          </div>

          <div
            className="form-grid-3"
            style={{
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div className="form-field">
              <label className="form-label" htmlFor="set-disc">
                Default Bill Discount (%)
              </label>
              <input
                id="set-disc"
                type="number"
                min="0"
                max="100"
                step="0.1"
                className="form-input"
                value={form.invoiceSettings.defaultDiscountPercent}
                onChange={(e) => updateInvoiceSetting('defaultDiscountPercent', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="set-gst">
                Default Item GST (%)
              </label>
              <input
                id="set-gst"
                type="number"
                min="0"
                max="100"
                step="0.5"
                className="form-input"
                value={form.invoiceSettings.defaultGstPercent ?? 0}
                onChange={(e) => updateInvoiceSetting('defaultGstPercent', e.target.value)}
              />
            </div>

            <div className="form-field" style={{ justifyContent: 'center' }}>
              <label className="form-label">Default Round-Off Behaviour</label>
              <label className="inline-checkbox" style={{ marginTop: '6px' }}>
                <input
                  type="checkbox"
                  checked={Boolean(form.invoiceSettings.autoRoundOff)}
                  onChange={(e) => updateInvoiceSetting('autoRoundOff', e.target.checked)}
                />
                <span>Automatically round Grand Total to nearest Rupee</span>
              </label>
            </div>
          </div>

          <div
            style={{
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '10px',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <label className="form-label" style={{ margin: 0 }}>
                Default Terms &amp; Conditions
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleResetTerms}
                >
                  <RotateCcw size={13} />
                  <span>Reset Defaults</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleAddTerm}
                >
                  <Plus size={14} />
                  <span>Add Term</span>
                </button>
              </div>
            </div>

            <div className="terms-editor-list">
              {form.invoiceSettings.terms.map((term, idx) => (
                <div key={idx} className="terms-editor-row">
                  <span className="terms-index">{idx + 1}.</span>
                  <input
                    type="text"
                    className="form-input"
                    value={term}
                    onChange={(e) => handleTermChange(idx, e.target.value)}
                    placeholder={`Condition ${idx + 1}`}
                  />
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-icon"
                    onClick={() => handleRemoveTerm(idx)}
                    aria-label={`Remove condition ${idx + 1}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="settings-actions">
        <button type="submit" className="btn btn-primary">
          <Save size={16} />
          <span>Save Settings</span>
        </button>
      </div>
    </form>
  );
}

