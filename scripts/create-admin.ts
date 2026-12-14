/**
 * Create a panel user or reset its password: `npm run admin:create`
 * Asks for mobile, name, role and password in the terminal; the password is never echoed or stored in plain text.
 */
import { createInterface } from "node:readline";
import { PrismaClient, type Role } from "@prisma/client";
import { normalizeMobile } from "../src/server/auth/mobile";
import { hashPassword, MIN_PASSWORD_LENGTH } from "../src/server/auth/password";

const prisma = new PrismaClient();

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
let muted = false;
// While `muted`, echo of typed characters is suppressed (prompt text is still printed).
const rlOut = rl as unknown as { _writeToOutput: (s: string) => void };
const writeOut = rlOut._writeToOutput.bind(rl);
rlOut._writeToOutput = (s: string) => writeOut(muted ? s.replace(/[^\r\n]/g, "") : s);

/** Lines are queued, so input typed (or piped) ahead of a question is not lost. */
const lines = rl[Symbol.asyncIterator]();

/** Ask one question; when `hidden`, typed characters are not shown. */
async function ask(question: string, hidden = false): Promise<string> {
  process.stdout.write(question);
  muted = hidden;
  const { value } = await lines.next();
  muted = false;
  return String(value ?? "").trim();
}

async function main() {
  console.log("MehrAva — create panel user\n");

  const mobile = normalizeMobile(await ask("Mobile (09xxxxxxxxx): "));
  if (!mobile) throw new Error("Invalid mobile number.");

  const existing = await prisma.user.findUnique({ where: { mobile } });
  if (existing) console.log(`  Existing user #${existing.id} (${existing.role}) — its role and password will be updated.`);

  const fullName = (await ask(`Full name${existing?.fullName ? ` [${existing.fullName}]` : ""}: `)) || existing?.fullName || null;
  const roleAnswer = (await ask("Role — 1) ADMIN  2) OPERATOR [1]: ")) || "1";
  const role: Role = roleAnswer === "2" ? "OPERATOR" : "ADMIN";

  const password = await ask(`Password (min ${MIN_PASSWORD_LENGTH} characters): `, true);
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  if ((await ask("Repeat password: ", true)) !== password) throw new Error("Passwords do not match.");

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { mobile },
    update: { fullName, role, passwordHash },
    create: { mobile, fullName, role, passwordHash },
  });
  // A new password signs out every existing session of this user.
  await prisma.session.deleteMany({ where: { userId: user.id } });

  console.log(`\n  Done: ${role} ${mobile} can sign in at /admin/login`);
}

main()
  .catch((err) => {
    console.error(`\n  ERROR: ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  })
  .finally(() => {
    rl.close();
    return prisma.$disconnect();
  });
