import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseExactWeight, parseListQuery, productSchema, toProductData } from "@/server/admin/products";
import { resolveUpload, sniffImage, UPLOAD_ROOT } from "@/server/uploads";

const base = {
  title: "انگشتر تست",
  sku: "test-001",
  slug: "",
  status: "DRAFT",
  categoryId: "",
  pricingMode: "JEWELRY",
  fixedPrice: "",
  weightGrams: "",
  approxWeightMin: "",
  approxWeightMax: "",
  weightText: "",
  shortDescription: "",
  description: "",
};

describe("productSchema", () => {
  it("normalizes SKU, derives slug and reads Persian decimals", () => {
    const r = productSchema.safeParse({ ...base, weightGrams: "۲٫۴۵", inStock: "on" });
    expect(r.success).toBe(true);
    if (!r.success) return;
    const data = toProductData(r.data);
    expect(data.sku).toBe("TEST-001");
    expect(data.slug).toBe("test-001");
    expect(data.weightGrams?.toString()).toBe("2.45");
    expect(data.inStock).toBe(true);
    expect(data.isFeatured).toBe(false);
    expect(data.categoryId).toBeNull();
  });

  it("copies a single approximate weight to max", () => {
    const r = productSchema.safeParse({ ...base, approxWeightMin: "1.8" });
    expect(r.success && toProductData(r.data).approxWeightMax?.toString()).toBe("1.8");
  });

  it("rejects max below min, missing fixed price and bad SKU / slug", () => {
    const issues = (input: object) => {
      const r = productSchema.safeParse({ ...base, ...input });
      return r.success ? [] : r.error.issues.map((i) => i.path[0]);
    };
    expect(issues({ approxWeightMin: "3", approxWeightMax: "2" })).toContain("approxWeightMax");
    expect(issues({ pricingMode: "STANDARD" })).toContain("fixedPrice");
    expect(issues({ sku: "کد فارسی" })).toContain("sku");
    expect(issues({ slug: "bad/slug" })).toContain("slug");
    expect(issues({ weightGrams: "-1" })).toContain("weightGrams");
    expect(issues({ weightGrams: "abc" })).toContain("weightGrams");
  });

  it("accepts a Persian slug", () => {
    expect(productSchema.safeParse({ ...base, slug: "انگشتر طلا" }).success).toBe(true);
  });
});

describe("parseExactWeight", () => {
  it("parses, clears and rejects", () => {
    const ok = parseExactWeight("۳.۲");
    expect(ok.ok && ok.value?.toString()).toBe("3.2");
    expect(parseExactWeight("")).toEqual({ ok: true, value: null });
    expect(parseExactWeight("0").ok).toBe(false);
    expect(parseExactWeight("5000").ok).toBe(false);
  });
});

describe("parseListQuery", () => {
  it("keeps known filters and drops unknown ones", () => {
    expect(parseListQuery({ q: " ring ", status: "DRAFT", category: "3", weight: "none", page: "2" })).toEqual({
      q: "ring",
      status: "DRAFT",
      categoryId: 3,
      weight: "none",
      page: 2,
    });
    expect(parseListQuery({ status: "x", category: "-1", weight: "y", page: "0" })).toEqual({
      q: undefined,
      status: undefined,
      categoryId: undefined,
      weight: undefined,
      page: 1,
    });
  });
});

describe("uploads", () => {
  it("detects images by content, not name", () => {
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("jpg");
    expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("png");
    expect(sniffImage(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))).toBe("webp");
    expect(sniffImage(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });

  it("never resolves outside the upload folder", () => {
    expect(resolveUpload(["products", "1", "a.jpg"])).toBe(path.join(UPLOAD_ROOT, "products", "1", "a.jpg"));
    expect(resolveUpload(["..", "..", ".env"])).toBeNull();
    expect(resolveUpload(["products", "..", "..", "x"])).toBeNull();
    expect(resolveUpload(["..\\..\\.env"])).toBeNull();
    expect(resolveUpload([""])).toBeNull();
  });
});
