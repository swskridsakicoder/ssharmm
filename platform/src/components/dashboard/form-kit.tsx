import type { ReactNode } from "react";

type FieldProps = {
  label: string;
  htmlFor?: string;
  name?: string;
  type?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  rows?: number;
  children?: ReactNode;
};

export function Field(props: FieldProps) {
  const { label, hint, error, children, rows, onChange, htmlFor, ...rest } = props;
  const common = {
    id: htmlFor,
    className: `field__input${error ? " field__input--error" : ""}`,
    name: rest.name,
    value: rest.value,
    defaultValue: rest.defaultValue,
    onChange: onChange ? (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onChange(e.target.value) : undefined,
    placeholder: rest.placeholder,
    required: rest.required,
    autoComplete: rest.autoComplete,
    minLength: rest.minLength,
    maxLength: rest.maxLength,
  };
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children ? <select {...common}>{children}</select> : rows ? <textarea {...common} rows={rows} /> : <input {...common} type={rest.type ?? "text"} />}
      {hint && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}

export type LinkPair = { label: string; url: string };

export function LinkRows({ title = "Ссылки", items, onChange }: { title?: string; items: LinkPair[]; onChange: (items: LinkPair[]) => void }) {
  function set(index: number, key: keyof LinkPair, value: string) {
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }
  function add() { onChange([...items, { label: "", url: "" }]); }
  function remove(index: number) { onChange(items.filter((_, i) => i !== index)); }
  return (
    <fieldset className="field">
      <legend className="field__label">{title}</legend>
      <div className="link-rows">
        {items.map((item, index) => (
          <div key={index} className="link-row">
            <input className="field__input" aria-label={`${title}: название ${index + 1}`} value={item.label} onChange={(e) => set(index, "label", e.target.value)} placeholder="Название" />
            <input className="field__input" aria-label={`${title}: адрес ${index + 1}`} type="url" value={item.url} onChange={(e) => set(index, "url", e.target.value)} placeholder="https://..." />
            <button type="button" className="link-row__remove" aria-label="Удалить ссылку" onClick={() => remove(index)}>×</button>
          </div>
        ))}
      </div>
      <button type="button" className="btn btn--ghost" onClick={add}>Добавить ссылку</button>
    </fieldset>
  );
}

type FormNoticeProps =
  | { tone: "error" | "success" | "muted"; children: ReactNode }
  | { error?: string | null; message?: string | null; errorTestId?: string };

export function FormNotice(props: FormNoticeProps) {
  if ("tone" in props) {
    return <div className={`notice notice--${props.tone}`} role={props.tone === "error" ? "alert" : "status"}>{props.children}</div>;
  }
  if (props.error) {
    return <div className="notice notice--error" role="alert" data-testid={props.errorTestId}>{props.error}</div>;
  }
  if (props.message) {
    return <div className="notice notice--success" role="status">{props.message}</div>;
  }
  return null;
}
