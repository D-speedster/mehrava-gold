import { describe, expect, it } from "vitest";
import { categorySchema, toCategoryData } from "@/server/admin/categories";

const data = (input: object) => {
  const r = categorySchema.safeParse({ name: "", slug: "", description: "", ...input });
  return r.success ? toCategoryData(r.data) : null;
};

describe("categorySchema", () => {
  it("derives a Persian slug from the name like the seeded ones", () => {
    expect(data({ name: "ست و مجموعه" })?.slug).toBe("ست-و-مجموعه");
    expect(data({ name: " دستبند / النگو! " })?.slug).toBe("دستبند-النگو");
  });

  it("keeps a given slug, normalized", () => {
    expect(data({ name: "انگشتر", slug: "Rings Gold" })?.slug).toBe("rings-gold");
  });

  it("rejects short names and bad slugs; empty description is null", () => {
    expect(data({ name: "ا" })).toBeNull();
    expect(data({ name: "انگشتر", slug: "a/b" })).toBeNull();
    expect(data({ name: "انگشتر" })?.description).toBeNull();
  });
});
