import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      admin: boolean; // 👈 Esto le dice a TS que admin existe
    }
  }

  interface User {
    admin: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    admin: boolean;
  }
}