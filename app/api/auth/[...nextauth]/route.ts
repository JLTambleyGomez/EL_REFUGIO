import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user || !user.password) return null;

        // Comparamos la contraseña ingresada con el hash de la DB
        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) return null;

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.name,
          admin: user.admin,
        };
      }
    })
  ],
  callbacks: {
    // Pasar información del usuario al Token JWT
    async jwt({ token, user }) {
      if (user) {
        token.admin = (user as any).admin;
      }
      return token;
    },
    // Pasar información del Token a la Sesión accesible en el cliente
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).admin = token.admin;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login", // Tu página personalizada de login
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };