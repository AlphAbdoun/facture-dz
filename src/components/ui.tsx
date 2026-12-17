import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import type { DocStatus } from "../lib/types";

interface FieldProps {
  label: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}

export function Field({ label, hint, wide, children }: FieldProps) {
  return (
    <label className={wide ? "field wide" : "field"}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  onValue: (value: string) => void;
};

export const TextInput = ({ onValue, ...rest }: TextInputProps) => (
  <input {...rest} onChange={(e) => onValue(e.target.value)} />
);

type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
  onValue: (value: string) => void;
};

export const TextArea = ({ onValue, ...rest }: TextAreaProps) => (
  <textarea {...rest} onChange={(e) => onValue(e.target.value)} />
);

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> & {
  onValue: (value: string) => void;
};

export const Select = ({ onValue, ...rest }: SelectProps) => (
  <select {...rest} onChange={(e) => onValue(e.target.value)} />
);

export const STATUS_LABELS: Record<DocStatus, string> = {
  draft: "Brouillon",
  issued: "Émis",
  paid: "Payé",
  cancelled: "Annulé",
};

export const StatusBadge = ({ status }: { status: DocStatus }) => (
  <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
);

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </header>
  );
}
