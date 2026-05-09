import { useState } from 'react';
import type { DateRange } from '../types';

interface DateRangePickerProps {
  value: DateRange | null;
  onChange: (range: DateRange | null) => void;
  presets?: { label: string; days: number }[];
}

const defaultPresets = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'This year', days: 365 },
];

export default function DateRangePicker({ value, onChange, presets = defaultPresets }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [startInput, setStartInput] = useState(value?.start.toISOString().split('T')[0] || '');
  const [endInput, setEndInput] = useState(value?.end.toISOString().split('T')[0] || '');

  const applyPreset = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    onChange({ start, end });
    setStartInput(start.toISOString().split('T')[0]);
    setEndInput(end.toISOString().split('T')[0]);
    setIsOpen(false);
  };

  const applyCustom = () => {
    if (startInput && endInput) {
      onChange({ start: new Date(startInput), end: new Date(endInput) });
      setIsOpen(false);
    }
  };

  const clear = () => {
    onChange(null);
    setStartInput('');
    setEndInput('');
    setIsOpen(false);
  };

  const displayText = value
    ? `${value.start.toLocaleDateString()} - ${value.end.toLocaleDateString()}`
    : 'Select date range';

  return (
    <div className="date-range-picker">
      <button
        className="date-range-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        📅 {displayText}
      </button>
      {isOpen && (
        <div className="date-range-dropdown" role="dialog" aria-label="Date range picker">
          <div className="presets">
            {presets.map((preset) => (
              <button key={preset.days} onClick={() => applyPreset(preset.days)} className="preset-btn">
                {preset.label}
              </button>
            ))}
          </div>
          <div className="custom-range">
            <label>
              Start
              <input type="date" value={startInput} onChange={(e) => setStartInput(e.target.value)} />
            </label>
            <label>
              End
              <input type="date" value={endInput} onChange={(e) => setEndInput(e.target.value)} />
            </label>
            <div className="range-actions">
              <button onClick={applyCustom} className="apply-btn">Apply</button>
              <button onClick={clear} className="clear-btn">Clear</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
