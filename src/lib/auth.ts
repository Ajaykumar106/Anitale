import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './prisma';
import { neonAuth } from './neon-auth';
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  trustHost: true,
  session: { strategy: 'jwt' },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text', placeholder: 'jsmith@example.com' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        });

        if (!user || !user.password) return null;

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    }),
    CredentialsProvider({
      id: 'neon-google',
      name: 'Google',
      credentials: {},
      async authorize() {
        try {
          const { data: neonSession } = await neonAuth.getSession();
          const email = neonSession?.user?.email;
          if (!email) return null;

          const existing = await prisma.user.findUnique({
            where: { email },
          });

          const user = existing
            ? await prisma.user.update({
                where: { id: existing.id },
                data: {
                  name: existing.name || neonSession.user.name || undefined,
                  image: existing.image || neonSession.user.image || undefined,
                  emailVerified: existing.emailVerified || new Date(),
                },
              })
            : await prisma.user.create({
                data: {
                  email,
                  name: neonSession.user.name || email.split('@')[0],
                  image: neonSession.user.image || undefined,
                  emailVerified: new Date(),
                },
              });

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            role: user.role,
          };
        } catch (error) {
          console.error('Neon Google authorize bridge failed:', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || 'USER';
      }
      return token;
    },
    session: ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as any) || 'USER';
      }
      return session;
    },
  },
});
