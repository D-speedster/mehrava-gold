/** Result of an admin form action, shown under the form; `fields` maps a field name to its error. */
export type FormState = { ok: boolean; message: string; fields?: Record<string, string> } | null;

export const success = (message: string): FormState => ({ ok: true, message });
export const failure = (message: string, fields?: Record<string, string>): FormState => ({ ok: false, message, fields });
