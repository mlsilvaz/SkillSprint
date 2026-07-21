import type { ReactNode } from "react";

type FormFieldProps = { id?: string; label: string; error?: string; children: ReactNode };

export function FormField({ id, label, error, children }: FormFieldProps) {
  if (!id) {
    return <label className="block text-sm font-bold">{label}<span className="mt-2 block">{children}</span>{error && <span className="mt-1 block text-xs font-medium text-[#c54d32]" role="alert">{error}</span>}</label>;
  }
  return <div className="block text-sm font-bold">
    <label htmlFor={id}>{label}</label>
    <div className="mt-2">{children}</div>
    {error && <p id={`${id}-error`} className="mt-1 text-xs font-medium text-[#c54d32]" role="alert">{error}</p>}
  </div>;
}
