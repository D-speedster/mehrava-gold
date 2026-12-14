import { describe, expect, it } from "vitest";
import { normalizeMobile } from "@/server/auth/mobile";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { clearFailures, MAX_FAILURES, recordFailure, retryAfterMs, WINDOW_MS } from "@/server/auth/throttle";

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("correct horse batterY", hash)).toBe(false);
  });

  it("uses a random salt", async () => {
    expect(await hashPassword("same-password")).not.toBe(await hashPassword("same-password"));
  });

  it("rejects malformed stored values", async () => {
    expect(await verifyPassword("x", "")).toBe(false);
    expect(await verifyPassword("x", "bcrypt$abc")).toBe(false);
  });
});

describe("normalizeMobile", () => {
  it.each([
    ["09121234567", "09121234567"],
    ["۰۹۱۲۱۲۳۴۵۶۷", "09121234567"],
    ["+989121234567", "09121234567"],
    ["00989121234567", "09121234567"],
    ["989121234567", "09121234567"],
    ["9121234567", "09121234567"],
    ["0912 123 4567", "09121234567"],
  ])("%s → %s", (input, expected) => {
    expect(normalizeMobile(input)).toBe(expected);
  });

  it.each(["", "0912123456", "091212345678", "08121234567", "abc"])("rejects %s", (input) => {
    expect(normalizeMobile(input)).toBeNull();
  });
});

describe("login throttle", () => {
  it(`blocks after ${MAX_FAILURES} failures and frees the key after the window`, () => {
    const key = "test:block";
    const t0 = 1_000_000;
    for (let i = 0; i < MAX_FAILURES - 1; i++) recordFailure(key, t0 + i);
    expect(retryAfterMs(key, t0 + 10)).toBe(0);

    recordFailure(key, t0 + 10);
    expect(retryAfterMs(key, t0 + 10)).toBeGreaterThan(0);
    expect(retryAfterMs(key, t0 + WINDOW_MS + 11)).toBe(0);
  });

  it("clears failures after a successful login", () => {
    const key = "test:clear";
    for (let i = 0; i < MAX_FAILURES; i++) recordFailure(key, 5);
    clearFailures(key);
    expect(retryAfterMs(key, 6)).toBe(0);
  });
});
