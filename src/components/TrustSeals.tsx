import { ShieldCheck } from "lucide-react";

export type EnamadConfig = { id: string; code: string } | null;

/** Reads the eNamad seal ids from the server environment (no rebuild needed to change them). */
export function readEnamadConfig(): EnamadConfig {
  const id = process.env.ENAMAD_ID?.trim();
  const code = process.env.ENAMAD_CODE?.trim();
  return id && code ? { id, code } : null;
}

const TILE =
  "flex h-[104px] w-[92px] shrink-0 items-center justify-center rounded-md border border-brand-secondary/30 bg-[#F7F3EA] p-2 transition-colors hover:border-brand-secondary";

/**
 * eNamad trust seal tile. With ENAMAD_ID / ENAMAD_CODE set it renders the official seal
 * (the link and image must keep referrerpolicy="origin", eNamad verifies the referring domain);
 * until then it shows an empty, clearly-labelled slot.
 */
export function TrustSeals({ enamad }: { enamad: EnamadConfig }) {
  return (
    <div className="flex flex-wrap gap-3">
      {enamad ? (
        <a
          href={`https://trustseal.enamad.ir/?id=${encodeURIComponent(enamad.id)}&Code=${encodeURIComponent(enamad.code)}`}
          target="_blank"
          rel="noopener"
          referrerPolicy="origin"
          className={TILE}
          aria-label="نماد اعتماد الکترونیکی"
        >
          <img
            src={`https://trustseal.enamad.ir/logo.aspx?id=${encodeURIComponent(enamad.id)}&Code=${encodeURIComponent(enamad.code)}`}
            alt="نماد اعتماد الکترونیکی"
            referrerPolicy="origin"
            className="max-h-full max-w-full object-contain"
            {...{ code: enamad.code }}
          />
        </a>
      ) : (
        <div
          className={`${TILE} flex-col gap-1.5 border-dashed bg-transparent text-center hover:border-brand-secondary/30`}
          title="نماد اعتماد الکترونیکی پس از صدور در این محل نمایش داده می‌شود"
        >
          <ShieldCheck className="h-7 w-7 text-brand-secondary/70" strokeWidth={1.4} />
          <span className="text-[10px] leading-4 text-alukas-muted">
            نماد اعتماد
            <br />
            الکترونیکی
          </span>
        </div>
      )}
    </div>
  );
}
