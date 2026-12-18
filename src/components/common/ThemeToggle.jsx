import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

export function ThemeToggle({ theme, onChange }) {
  return (
    <div className="theme-toggle" role="group" aria-label="Theme preference">
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const selected = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            className={`theme-toggle-btn ${selected ? 'is-selected' : ''}`}
            onClick={() => onChange(opt.value)}
            aria-pressed={selected}
            title={`${opt.label} theme`}
          >
            <Icon size={14} />
            <span className="theme-toggle-label">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

