import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const email = (ctx.body as { email?: string })?.email;
        if (!email) return;
        const isAllowed = await checkIsAdminAllowed(email);
        if (!isAllowed) {
          throw new APIError("BAD_REQUEST", {
            message: "Inscription réservée aux administrateurs autorisés. Contactez le Super Admin.",
          });
        }
      }
      if (ctx.path === "/sign-in/email") {
        const email = (ctx.body as { email?: string })?.email;
        if (!email) return;
        const isAdmin = await checkIsAdmin(email);
        if (!isAdmin) {
          throw new APIError("UNAUTHORIZED", {
            message: "Accès réservé aux administrateurs.",
          });
        }
      }
    }),
  },
});

async function checkIsAdminAllowed(email: string): Promise<boolean> {
  const existingUser = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.email, email),
  });
  if (existingUser) return true;
  const pending = await db.query.adminPending.findFirst({
    where: (p, { eq }) => eq(p.email, email),
  });
  return !!pending;
}

async function checkIsAdmin(email: string): Promise<boolean> {
  return checkIsAdminAllowed(email);
}
