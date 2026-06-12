import bcrypt from "bcryptjs";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { getUserById } from "@/lib/prisma/user";
import { NextAuthOptions } from "next-auth";
import { prisma } from "@/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 60 * 60, // 1 jam
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials?.email },
          });

          if (!user) return null;

          if (user.signInWith === 'google') {
            throw new Error("This email is registered with Google. Please sign in with Google.");
          }

          const isValidPassword = await bcrypt.compare(
            credentials?.password ?? "",
            user.password as string
          );

          if (!isValidPassword) return null;
          
          if (!user.emailVerified) {
            // Gunakan pesan error yang konsisten
            throw new Error("Email not verified");
          }
          return user;
        } catch (error: any) {
          // Forward error message directly to NextAuth
          throw new Error(error.message || "Authentication failed");
        }
      }
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!account) return false;

      if (account.provider === "credentials") {
        const dbUser = await getUserById(user.id ?? "");
        if (!dbUser?.emailVerified) {
          throw new Error("Email not verified");
        }
        return true;
      }

      if (account.provider === "google") {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email! },
        });

        if (existingUser) {
            if (existingUser.signInWith === "credentials") {
              throw new Error("This email is registered with password. Please sign in with email and password.");
            }
          const linkedAccount = await prisma.account.findFirst({
            where: {
              userId: existingUser.id,
              provider: "google",
            },
          });

          if (!linkedAccount) {
            await prisma.account.create({
              data: {
                userId: existingUser.id,
                provider: "google",
                type: account.type,
                providerAccountId: account.providerAccountId,
                access_token: account.access_token,
                token_type: account.token_type,
                id_token: account.id_token,
                refresh_token: account.refresh_token ?? null,
                scope: account.scope,
                expires_at: account.expires_at,
              },
            });
          }

          return true;
        } else {
          const newUser = await prisma.user.create({
            data: {
              email: user.email!,
              name: user.name || "",
              emailVerified: new Date(),
              signInWith: "google",
              isVerified: false,
            },
          });

          await prisma.account.create({
            data: {
              userId: newUser.id,
              provider: "google",
              type: account.type,
              providerAccountId: account.providerAccountId,
              access_token: account.access_token,
              token_type: account.token_type,
              id_token: account.id_token,
              refresh_token: account.refresh_token ?? null,
              scope: account.scope,
              expires_at: account.expires_at,
            },
          });

          return true;
        }
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image || "";
        token.role = (user as any).role;
        token.isVerified = (user as any).isVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = {
          email: token.email,
          name: token.name,
          image: token.picture,
          role: token.role,
          isVerified: token.isVerified,
        };
      }
      return session;
    },
  },
  pages: {
    signIn: "/",
    error: "/",
  },
  secret: process.env.NEXTAUTH_SECRET,
};