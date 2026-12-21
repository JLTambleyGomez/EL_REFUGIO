// Restablece la contraseña de un administrador.
// Uso: node prisma/reset-admin-password.mjs <correo> <contraseña-nueva>
// Ejemplo: node prisma/reset-admin-password.mjs admin@ecohotel.com "MiClaveLarga2026"
import "dotenv/config";
import pg from "pg";
import bcrypt from "bcrypt";

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error('Uso: node prisma/reset-admin-password.mjs <correo> "<contraseña-nueva>"');
  process.exit(1);
}
if (password.length < 10) {
  console.error("La contraseña debe tener al menos 10 caracteres.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await client.connect();
const res = await client.query(
  `UPDATE "User" SET password = $1 WHERE email = $2 AND admin = true`,
  [await bcrypt.hash(password, 12), email.trim().toLowerCase()],
);
await client.end();

if (res.rowCount === 1) console.log(`Contraseña actualizada para ${email}. Ya puedes entrar en /login.`);
else {
  console.error(`No existe un administrador con el correo ${email}.`);
  process.exit(1);
}
