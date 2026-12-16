import { describe, expect, it } from "vitest";
import { contactSchema, fieldErrors, orderRequestSchema, usedGoldSchema } from "../src/server/requests/schemas";

describe("customer request validation", () => {
  it("normalises the mobile and trims text", () => {
    const r = contactSchema.parse({ fullName: "  سارا احمدی ", mobile: "+98 912 345 6789", message: "سلام، سوال داشتم" });
    expect(r.fullName).toBe("سارا احمدی");
    expect(r.mobile).toBe("09123456789");
    expect(r.subject).toBeUndefined();
  });

  it("accepts Persian digits in the mobile", () => {
    expect(contactSchema.parse({ fullName: "علی", mobile: "۰۹۱۲۳۴۵۶۷۸۹", message: "پیام آزمایشی" }).mobile).toBe("09123456789");
  });

  it("reports one Persian message per field", () => {
    const res = contactSchema.safeParse({ fullName: "a", mobile: "123", message: "" });
    expect(res.success).toBe(false);
    const f = fieldErrors(res.error!);
    expect(Object.keys(f).sort()).toEqual(["fullName", "message", "mobile"]);
    expect(f.mobile).toContain("موبایل");
  });

  it("limits order lines and quantities", () => {
    const base = { fullName: "مریم", mobile: "09121112233" };
    expect(orderRequestSchema.safeParse({ ...base, items: [] }).success).toBe(false);
    expect(orderRequestSchema.safeParse({ ...base, items: [{ id: 1, quantity: 21 }] }).success).toBe(false);
    expect(orderRequestSchema.safeParse({ ...base, items: [{ id: 1, quantity: 2 }] }).success).toBe(true);
  });

  it("parses the used-gold weight and rejects unknown options", () => {
    const base = {
      fullName: "رضا",
      mobile: "09121112233",
      city: "تهران",
      jewelryType: "ring",
      purity: "18k",
      condition: "good",
      hasStones: "no",
      deliveryMethod: "in_person",
    };
    expect(usedGoldSchema.parse({ ...base, approxWeight: "۲٫۵" }).approxWeight).toBe(2.5);
    expect(usedGoldSchema.parse({ ...base, approxWeight: "" }).approxWeight).toBeUndefined();
    expect(usedGoldSchema.safeParse({ ...base, approxWeight: "-1" }).success).toBe(false);
    expect(usedGoldSchema.safeParse({ ...base, purity: "21k" }).success).toBe(false);
  });
});
