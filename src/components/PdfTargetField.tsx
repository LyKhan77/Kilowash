import { parsePdfCap } from '../services/pdfSpinPolicy';

export type PdfTargetUnit = 'MB' | 'BYTES';

export interface PdfTargetFieldProps {
  capBytes: number;
  valid: boolean;
  disabled: boolean;
  presets: readonly number[];
  unit: PdfTargetUnit;
  draft: string | null;
  onUnitChange: (unit: PdfTargetUnit) => void;
  onChange: (capBytes: number | null, draft: string | null) => void;
}

export function PdfTargetField({ capBytes, valid, disabled, presets, unit, draft, onUnitChange, onChange }: PdfTargetFieldProps) {
  const displayed = draft ?? (unit === 'BYTES' ? String(capBytes) : (capBytes / 1_048_576).toFixed(2));

  return (
    <section aria-label="PDF Target" className="neo-card p-3 text-adaptive font-mono">
      <h2 className="font-bold text-xs mb-2">TARGET SIZE</h2>
      <div className="flex gap-1.5 mb-2">
        {(['MB', 'BYTES'] as const).map((option) => (
          <button key={option} type="button" disabled={disabled} aria-pressed={unit === option}
            className="neo-btn px-2 py-1 text-xs font-bold"
            style={{ backgroundColor: unit === option ? 'var(--spin-accent)' : 'var(--ui-subtle)', color: unit === option ? '#111111' : 'var(--ui-text)' }}
            onClick={() => onUnitChange(option)}>
            {option}
          </button>
        ))}
      </div>
      <input
        type="text" inputMode={unit === 'BYTES' ? 'numeric' : 'decimal'} disabled={disabled}
        aria-label="PDF target" aria-invalid={!valid} aria-describedby="pdf-target-detail"
        value={displayed} className="neo-card bg-transparent px-2 py-1 w-full font-bold"
        onChange={(event) => onChange(parsePdfCap(event.target.value, unit), event.target.value)}
      />
      <p id="pdf-target-detail" className="text-xs mt-2">
        {valid ? `${capBytes.toLocaleString('en-US')} bytes` : 'ENTER A VALID TARGET BETWEEN 0.05 AND 50 MB.'}
      </p>
      <div className="grid grid-cols-3 gap-1.5 mt-2">
        {presets.map((preset) => (
          <button key={preset} type="button" disabled={disabled} className="neo-btn py-1 text-[10px] font-bold"
            onClick={() => onChange(parsePdfCap(String(preset), 'MB'), null)}>
            {preset}MB
          </button>
        ))}
      </div>
      <p className="text-[10px] leading-snug mt-2 opacity-80">
        Preserves text &amp; vectors. Images compress down to 72 DPI min.
      </p>
    </section>
  );
}
