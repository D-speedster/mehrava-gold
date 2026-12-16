/**
 * Editable storefront content: shapes, defaults and validation.
 * Shared by the server (reading/saving) and client components (rendering), so it has no server imports.
 */
import { z } from "zod";

export interface TrustItem {
  title: string;
  subtitle: string;
}

export interface SiteSettings {
  contact: {
    address: string;
    phone: string;
    mobile: string;
    email: string;
    workingHours: string;
    mapUrl: string;
  };
  social: {
    instagram: string;
    telegram: string;
    whatsapp: string;
  };
  header: {
    showTopbar: boolean;
    topbarText: string;
  };
  footer: {
    aboutText: string;
    trustItems: TrustItem[];
    copyrightText: string;
    taglineText: string;
  };
  enamad: {
    id: string;
    code: string;
  };
  seo: {
    siteName: string;
    title: string;
    description: string;
  };
}

/** The content the site shipped with; used for any key that is missing or invalid. */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  contact: {
    address: "تهران — گالری تخصصی طلا و جواهر مهرآوا",
    phone: "۰۲۱ - ۲۲۰۰ ۰۰۰۰",
    mobile: "",
    email: "info@mehrava-gold.ir",
    workingHours: "",
    mapUrl: "",
  },
  social: { instagram: "", telegram: "", whatsapp: "" },
  header: {
    showTopbar: true,
    topbarText: "به گالری طلا و جواهر مهرآوا خوش آمدید — تضمین اصالت ۱۸ عیار",
  },
  footer: {
    aboutText:
      "گالری طلا و جواهر مهرآوا با ارائه کلکسیونی منتخب از زیورآلات طلای ۱۸ عیار، ترکیبی از ظرافت طراحی مدرن و اصالت هنر ایرانی را به شما هدیه می‌دهد.",
    trustItems: [
      { title: "تضمین اصالت ۱۸ عیار", subtitle: "عیار استاندارد ۷۵۰ با کد معتبر" },
      { title: "فاکتور رسمی گالری", subtitle: "ارائه فاکتور معتبر به نام خریدار" },
      { title: "ارسال بیمه‌شده سراسری", subtitle: "بسته‌بندی لوکس و ارسال مطمئن" },
      { title: "خرید طلای دست دوم", subtitle: "قیمت‌گذاری شفاف بر اساس نرخ روز" },
    ],
    copyrightText: "© ۱۴۰۴ گالری طلا و جواهر مهرآوا. تمامی حقوق محفوظ است.",
    taglineText: "طلای ۱۸ عیار استاندارد · به‌روزرسانی لحظه‌ای نرخ طلا",
  },
  enamad: { id: "", code: "" },
  seo: {
    siteName: "گالری طلا و جواهر مهرآوا",
    title: "گالری طلا و جواهر مهرآوا | خرید آنلاین طلای ۱۸ عیار",
    description:
      "گالری طلا و جواهر مهرآوا — خرید آنلاین انگشتر، گردنبند، ست و مجموعه، دستبند، گوشواره و زنجیر طلای ۱۸ عیار با قیمت‌گذاری شفاف بر اساس نرخ لحظه‌ای طلا و خرید طلای دست دوم.",
  },
};

export const TRUST_ITEM_COUNT = 4;

const D = DEFAULT_SITE_SETTINGS;

// ---------- Reading stored data (lenient: every bad key falls back to its default) ----------

const str = (fallback: string) => z.string().catch(fallback).default(fallback);
const bool = (fallback: boolean) => z.boolean().catch(fallback).default(fallback);
const group = <T extends z.ZodRawShape>(shape: T, fallback: unknown) =>
  z.object(shape).catch(fallback as never).default(fallback as never);

const storedSchema = z.object({
  contact: group(
    {
      address: str(D.contact.address),
      phone: str(D.contact.phone),
      mobile: str(D.contact.mobile),
      email: str(D.contact.email),
      workingHours: str(D.contact.workingHours),
      mapUrl: str(D.contact.mapUrl),
    },
    D.contact
  ),
  social: group(
    { instagram: str(""), telegram: str(""), whatsapp: str("") },
    D.social
  ),
  header: group(
    { showTopbar: bool(D.header.showTopbar), topbarText: str(D.header.topbarText) },
    D.header
  ),
  footer: group(
    {
      aboutText: str(D.footer.aboutText),
      trustItems: z
        .array(z.object({ title: z.string(), subtitle: z.string() }))
        .length(TRUST_ITEM_COUNT)
        .catch(D.footer.trustItems)
        .default(D.footer.trustItems),
      copyrightText: str(D.footer.copyrightText),
      taglineText: str(D.footer.taglineText),
    },
    D.footer
  ),
  enamad: group({ id: str(""), code: str("") }, D.enamad),
  seo: group(
    { siteName: str(D.seo.siteName), title: str(D.seo.title), description: str(D.seo.description) },
    D.seo
  ),
});

/** Turns whatever is stored in SiteSettings.data into a complete settings object. */
export function parseStoredSiteSettings(data: unknown): SiteSettings {
  const parsed = storedSchema.safeParse(data && typeof data === "object" ? data : {});
  return parsed.success ? (parsed.data as SiteSettings) : structuredClone(D);
}

// ---------- Validating the admin form (strict: errors are shown per field) ----------

const text = (max: number) => z.string().trim().max(max, `حداکثر ${max} کاراکتر`);
const required = (max: number) => text(max).min(1, "این فیلد را پر کنید");
const optionalUrl = z
  .string()
  .trim()
  .max(300, "حداکثر ۳۰۰ کاراکتر")
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "آدرس باید با https:// شروع شود");

export const siteSettingsFormSchema = z.object({
  contact: z.object({
    address: required(200),
    phone: required(40),
    mobile: text(40),
    email: z
      .string()
      .trim()
      .max(120)
      .refine((v) => v === "" || z.email().safeParse(v).success, "ایمیل معتبر نیست"),
    workingHours: text(120),
    mapUrl: optionalUrl,
  }),
  social: z.object({ instagram: optionalUrl, telegram: optionalUrl, whatsapp: optionalUrl }),
  header: z.object({ showTopbar: z.boolean(), topbarText: text(160) }),
  footer: z.object({
    aboutText: text(400),
    trustItems: z.array(z.object({ title: text(60), subtitle: text(80) })).length(TRUST_ITEM_COUNT),
    copyrightText: text(160),
    taglineText: text(160),
  }),
  enamad: z.object({
    id: z.string().trim().max(40).regex(/^[0-9]*$/, "شناسه اینماد فقط عدد است"),
    code: z.string().trim().max(80).regex(/^[A-Za-z0-9]*$/, "کد اینماد فقط حروف انگلیسی و عدد است"),
  }),
  seo: z.object({ siteName: required(80), title: required(120), description: text(320) }),
});

// ---------- Helpers for rendering ----------

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** "۰۲۱ - ۲۲۰۰ ۰۰۰۰" → "tel:02122000000"; empty when there are no digits. */
export function telHref(phone: string): string {
  const latin = phone.replace(/[۰-۹٠-٩]/g, (d) => {
    const i = FA_DIGITS.indexOf(d);
    return String(i >= 0 ? i : AR_DIGITS.indexOf(d));
  });
  const plus = latin.trim().startsWith("+") ? "+" : "";
  const digits = latin.replace(/\D/g, "");
  return digits ? `tel:${plus}${digits}` : "";
}

/**
 * Builds the nested object the form schema expects from flat field names
 * ("contact.address", "footer.trustItems.0.title"). Checkboxes are listed in `booleans`.
 */
export function formDataToObject(formData: FormData, booleans: readonly string[]): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  const set = (path: string, value: unknown) => {
    const keys = path.split(".");
    let node: Record<string, unknown> = root;
    keys.forEach((key, i) => {
      const last = i === keys.length - 1;
      const nextIsIndex = !last && /^\d+$/.test(keys[i + 1]);
      if (last) node[key] = value;
      else node = (node[key] ??= nextIsIndex ? [] : {}) as Record<string, unknown>;
    });
  };
  for (const [name, value] of formData.entries()) {
    if (typeof value === "string" && name.includes(".") && !booleans.includes(name)) set(name, value);
  }
  for (const name of booleans) set(name, formData.get(name) === "on");
  return root;
}
