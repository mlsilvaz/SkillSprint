import type { ReactNode } from "react";

type FormFieldProps = { label: string; error?: string; children: ReactNode };

export function FormField({ label, error, children }: FormFieldProps) {
  return <label className="block text-sm font-bold">{label}<span className="mt-2 block">{children}</span>{error && <span className="mt-1 block text-xs font-medium text-[#c54d32]" role="alert">{error}</span>}</label>;
}
