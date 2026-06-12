import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string | null; // tambahkan role di sini
      isVerified?: boolean | null; // tambahkan isVerified di sini
    };
  }

  interface User {
    role?: string | null; // agar tidak error di callback jwt
    isVerified?: boolean | null; // tambahkan isVerified di sini
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    email?: string | null;
    name?: string | null;
    picture?: string | null;
    role?: string | null;
    isVerified?: boolean | null; // tambahkan isVerified di sini
  }
}
