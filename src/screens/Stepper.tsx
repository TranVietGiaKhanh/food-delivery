export function Stepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`${label} −`} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label={`${label} +`} onClick={() => onChange(value + 1)} disabled={value >= 20}>
        +
      </button>
    </div>
  );
}
