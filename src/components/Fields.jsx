import { useRef } from 'react';
import { CalendarDays } from 'lucide-react';

export function Field({ label, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

export function TextField({ label, value, onChange, placeholder, className }) {
  return (
    <Field label={label} className={className}>
      <input
        className="input"
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function SelectField({ label, value, onChange, options, placeholder = 'Selecione...', className }) {
  return (
    <Field label={label} className={className}>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

/** Grupo de caixas de marcação mutuamente exclusivas (ex.: Sim / Não). */
export function ChoiceGroup({ label, value, onChange, options, className = '' }) {
  return (
    <div className={`field ${className}`}>
      <span className="field-label">{label}</span>
      <div className="choice-row">
        {options.map((o) => (
          <label key={o} className={`choice ${value === o ? 'is-checked' : ''}`}>
            <input
              type="checkbox"
              checked={value === o}
              onChange={() => onChange(value === o ? '' : o)}
            />
            <span className="choice-box" aria-hidden="true" />
            {o}
          </label>
        ))}
      </div>
    </div>
  );
}

export function mascaraData(v) {
  const d = v.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

const brParaIso = (br) => {
  const m = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
};

export function DateField({ label, value, onChange, className }) {
  const pickerRef = useRef(null);

  const abrirCalendario = () => {
    const el = pickerRef.current;
    if (!el) return;
    if (el.showPicker) el.showPicker();
    else el.click();
  };

  return (
    <Field label={label} className={className}>
      <div className="input-group">
        <input
          className="input"
          type="text"
          inputMode="numeric"
          placeholder="DD/MM/AAAA"
          value={value}
          onChange={(e) => onChange(mascaraData(e.target.value))}
        />
        <button type="button" className="icon-btn" onClick={abrirCalendario} title="Abrir calendário">
          <CalendarDays size={18} />
        </button>
        <input
          ref={pickerRef}
          type="date"
          className="hidden-picker"
          tabIndex={-1}
          value={brParaIso(value)}
          onChange={(e) => {
            const [y, m, d] = e.target.value.split('-');
            if (y) onChange(`${d}/${m}/${y}`);
          }}
        />
      </div>
    </Field>
  );
}
