import { describe, expect, it } from "vitest";
import {
  DEFAULT_SITE_SETTINGS,
  formDataToObject,
  parseStoredSiteSettings,
  siteSettingsFormSchema,
  telHref,
} from "@/lib/site-settings";

function validForm(): FormData {
  const fd = new FormData();
  const d = DEFAULT_SITE_SETTINGS;
  fd.set("contact.address", d.contact.address);
  fd.set("contact.phone", d.contact.phone);
  fd.set("contact.mobile", "");
  fd.set("contact.email", d.contact.email);
  fd.set("contact.workingHours", "");
  fd.set("contact.mapUrl", "");
  fd.set("social.instagram", "https://instagram.com/mehrava");
  fd.set("social.telegram", "");
  fd.set("social.whatsapp", "");
  fd.set("header.showTopbar", "on");
  fd.set("header.topbarText", d.header.topbarText);
  fd.set("footer.aboutText", d.footer.aboutText);
  d.footer.trustItems.forEach((t, i) => {
    fd.set(`footer.trustItems.${i}.title`, t.title);
    fd.set(`footer.trustItems.${i}.subtitle`, t.subtitle);
  });
  fd.set("footer.copyrightText", d.footer.copyrightText);
  fd.set("footer.taglineText", d.footer.taglineText);
  fd.set("enamad.id", "123456");
  fd.set("enamad.code", "AbC123");
  fd.set("seo.siteName", d.seo.siteName);
  fd.set("seo.title", d.seo.title);
  fd.set("seo.description", d.seo.description);
  fd.set("headerRateEnabled", "on"); // not a dotted name: ignored by formDataToObject
  return fd;
}

describe("parseStoredSiteSettings", () => {
  it("returns the defaults for empty or broken data", () => {
    expect(parseStoredSiteSettings(null)).toEqual(DEFAULT_SITE_SETTINGS);
    expect(parseStoredSiteSettings("nonsense")).toEqual(DEFAULT_SITE_SETTINGS);
    expect(parseStoredSiteSettings({})).toEqual(DEFAULT_SITE_SETTINGS);
  });

  it("keeps valid keys and replaces only the invalid ones", () => {
    const s = parseStoredSiteSettings({
      contact: { address: "تبریز", phone: 42 },
      footer: { trustItems: [{ title: "x", subtitle: "y" }] }, // wrong length
      header: { showTopbar: false },
    });
    expect(s.contact.address).toBe("تبریز");
    expect(s.contact.phone).toBe(DEFAULT_SITE_SETTINGS.contact.phone);
    expect(s.footer.trustItems).toEqual(DEFAULT_SITE_SETTINGS.footer.trustItems);
    expect(s.header.showTopbar).toBe(false);
    expect(s.header.topbarText).toBe(DEFAULT_SITE_SETTINGS.header.topbarText);
  });

  it("does not share the defaults object between calls", () => {
    const a = parseStoredSiteSettings(null);
    a.contact.address = "changed";
    expect(parseStoredSiteSettings(null).contact.address).toBe(DEFAULT_SITE_SETTINGS.contact.address);
  });
});

describe("site settings form", () => {
  it("accepts the default content", () => {
    const parsed = siteSettingsFormSchema.safeParse(formDataToObject(validForm(), ["header.showTopbar"]));
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.header.showTopbar).toBe(true);
      expect(parsed.data.footer.trustItems).toHaveLength(4);
      expect(parsed.data.enamad).toEqual({ id: "123456", code: "AbC123" });
    }
  });

  it("reads an unchecked box as false", () => {
    const fd = validForm();
    fd.delete("header.showTopbar");
    const obj = formDataToObject(fd, ["header.showTopbar"]) as { header: { showTopbar: boolean } };
    expect(obj.header.showTopbar).toBe(false);
  });

  it("reports errors by field path", () => {
    const fd = validForm();
    fd.set("contact.email", "not-an-email");
    fd.set("contact.phone", " ");
    fd.set("social.telegram", "t.me/mehrava");
    fd.set("enamad.id", "12a");
    fd.set("footer.trustItems.2.title", "x".repeat(61));
    const parsed = siteSettingsFormSchema.safeParse(formDataToObject(fd, ["header.showTopbar"]));
    expect(parsed.success).toBe(false);
    const paths = parsed.success ? [] : parsed.error.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(
      expect.arrayContaining([
        "contact.email",
        "contact.phone",
        "social.telegram",
        "enamad.id",
        "footer.trustItems.2.title",
      ])
    );
  });
});

describe("telHref", () => {
  it("builds a dialable link from Persian text", () => {
    expect(telHref("۰۲۱ - ۲۲۰۰ ۰۰۰۰")).toBe("tel:02122000000");
    expect(telHref("+98 912 000 0000")).toBe("tel:+989120000000");
    expect(telHref("٠٩١٢")).toBe("tel:0912");
    expect(telHref("")).toBe("");
  });
});
