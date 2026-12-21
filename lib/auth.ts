import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

// Freno básico contra fuerza bruta. Es por instancia: en serverless reduce el riesgo, no lo elimina.
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function tooManyAttempts(key: string) {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) { attempts.delete(key); return false; }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const entry = attempts.get(key);
  if (!entry || Date.now() - entry.first > WINDOW_MS) attempts.set(key, { count: 1, first: Date.now() });
  else entry.count += 1;
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.trim().toLowerCase();
        if (tooManyAttempts(email)) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        const valid = user?.password ? await bcrypt.compare(credentials.password, user.password) : false;
        if (!user || !valid) {
          recordFailure(email);
          return null;
        }
        attempts.delete(email);

        return { id: user.id.toString(), email: user.email, name: user.name, admin: user.admin };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.admin = user.admin;
        token.uid = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.admin = token.admin === true;
        session.user.id = (token.uid as string) ?? "";
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  secret: process.env.NEXTAUTH_SECRET,
};

/** Sesión de un administrador vigente, o null. Verifica contra la base, no solo contra el token. */
export async function getAdminSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.admin || !session.user.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: Number(session.user.id) },
    select: { admin: true },
  });
  return user?.admin ? session : null;
}

/** Úsalo al inicio de cada endpoint del panel. Devuelve la respuesta de error o null si todo bien. */
export async function requireAdmin(): Promise<NextResponse | null> {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  return null;
}

/** Para páginas del panel (servidor): redirige al login si no hay un administrador vigente. */
export async function requireAdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/login");
  return session;
}
