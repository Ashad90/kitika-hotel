/**
 * Script pour configurer le premier Super Admin.
 * Usage: pnpm seed:admin
 *
 * Crée automatiquement le compte avec email + mot de passe temporaire.
 * Le Super Admin peut changer son mot de passe depuis le Dashboard.
 */

import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";
import { randomBytes } from "crypto";

const SUPER_ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || process.argv[2] || "admin@kitika-hotel.local";
const SUPER_ADMIN_NAME = process.env.SEED_ADMIN_NAME || process.argv[3] || "Admin Kitika";

function generatePassword(length = 12): string {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$";
  const bytes = randomBytes(length);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  // 1. admin_pending
  try {
    await sql`INSERT INTO admin_pending (email) VALUES (${SUPER_ADMIN_EMAIL})`;
    console.log(`✅ Email ajouté à admin_pending`);
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code !== "23505" && !(e as Error).message?.includes("duplicate")) {
      console.error("Erreur admin_pending:", e);
    }
  }

  // 2. super_admins
  try {
    await sql`INSERT INTO super_admins (email) VALUES (${SUPER_ADMIN_EMAIL})`;
    console.log(`✅ Super Admin configuré`);
  } catch (e: unknown) {
    const err = e as { code?: string };
    if (err.code !== "23505" && !(e as Error).message?.includes("duplicate")) {
      console.error("Erreur super_admins:", e);
    }
  }

  // 3. Vérifier si l'utilisateur existe déjà
  const existingUser = await sql`SELECT id FROM users WHERE email = ${SUPER_ADMIN_EMAIL}`;
  if (existingUser.length > 0) {
    console.log(`
ℹ️  Le compte existe déjà.
   Connectez-vous : http://localhost:3001/admin/login
   Puis allez dans "Mon compte" pour changer votre mot de passe.

   Pour réinitialiser (nouveau mot de passe temporaire) :
   - Supprimez les lignes dans accounts et users (email: ${SUPER_ADMIN_EMAIL}) via Drizzle Studio
   - Relancez : pnpm seed:admin
`);
    return;
  }

  // 4. Créer l'utilisateur + compte avec mot de passe temporaire
  const tempPassword = generatePassword(12);
  const userId = crypto.randomUUID();
  const accountId = crypto.randomUUID();
  const hashedPassword = await hashPassword(tempPassword);

  try {
    await sql`INSERT INTO users (id, email, name, email_verified) VALUES (${userId}, ${SUPER_ADMIN_EMAIL}, ${SUPER_ADMIN_NAME}, true)`;
    await sql`INSERT INTO accounts (id, user_id, account_id, provider_id, password) VALUES (${accountId}, ${userId}, ${userId}, 'credential', ${hashedPassword})`;
    console.log(`✅ Compte créé avec succès`);
  } catch (e) {
    console.error("Erreur création compte:", e);
    process.exit(1);
  }

  console.log(`
═══════════════════════════════════════════════════════════════
🎉 Super Admin configuré !

  Email    : ${SUPER_ADMIN_EMAIL}
  Mot de passe temporaire : ${tempPassword}

  ⚠️  COPIEZ CE MOT DE PASSE - il ne sera plus affiché !

1. Connectez-vous sur : http://localhost:3001/admin/login
2. Depuis le Dashboard, allez dans "Mon compte" pour changer votre mot de passe.
3. Vous pourrez autoriser d'autres administrateurs via "Autoriser admins".
═══════════════════════════════════════════════════════════════
`);
}

main();
