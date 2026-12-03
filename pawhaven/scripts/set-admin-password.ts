/**
 * Sets (or resets) an operator's password and optionally their role.
 *
 *   npm run admin:password -- admin@janicepetheaven.com 'a-long-passphrase'
 *   npm run admin:password -- staff@janicepetheaven.com 'another-one' STAFF
 *
 * This is the only way a password gets set. There is no self-serve operator
 * registration and there should not be one — the admin console is not a
 * product surface, and an open registration path on it is a back door with a
 * form attached.
 *
 * Run it once after a database reset or nobody can reach /admin at all.
 */
import { PrismaClient, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const BCRYPT_COST = 12;
const MIN_LENGTH = 12;
const ALLOWED_ROLES: Role[] = ["ADMIN", "STAFF"];

async function main() {
  const [email, password, roleArg] = process.argv.slice(2);

  if (!email || !password) {
    console.error(
      "Usage: npm run admin:password -- <email> <password> [ADMIN|STAFF]",
    );
    process.exit(1);
  }

  if (password.length < MIN_LENGTH) {
    console.error(
      `Password must be at least ${MIN_LENGTH} characters. A long passphrase beats a short complex one.`,
    );
    process.exit(1);
  }

  const role = (roleArg?.toUpperCase() as Role | undefined) ?? "ADMIN";
  if (!ALLOWED_ROLES.includes(role)) {
    console.error(`Role must be one of: ${ALLOWED_ROLES.join(", ")}`);
    process.exit(1);
  }

  const normalized = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const user = await db.user.upsert({
    where: { email: normalized },
    update: { passwordHash, role },
    create: {
      email: normalized,
      name: normalized.split("@")[0],
      role,
      passwordHash,
    },
    select: { id: true, email: true, role: true },
  });

  console.log(`\nPassword set for ${user.email} (${user.role}).`);
  console.log("Sign in at /admin-login\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
