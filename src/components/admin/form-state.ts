/** Result of an admin form action, shown under the form. */
export type FormState = { ok: boolean; message: string } | null;

export const success = (message: string): FormState => ({ ok: true, message });
export const failure = (message: string): FormState => ({ ok: false, message });
