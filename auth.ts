import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import Certificate from '@/models/Certificate'
import LoginChallenge from '@/models/LoginChallenge'
import { verifySignature } from '@/lib/forge'

export const { handlers, signIn, signOut, auth } = NextAuth({
  debug: true,

  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),

    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),

    Credentials({
      id: 'signature-login',
      name: 'Signature Login',
      credentials: {
        email: { label: 'Email', type: 'text' },
        signatureBase64: { label: 'Signature', type: 'text' },
      },
      async authorize(credentials) {
        try {
          const email = credentials?.email as string
          const signatureBase64 = credentials?.signatureBase64 as string

          if (!email || !signatureBase64) {
            return null
          }

          await connectDB()

          const latestChallenge = await LoginChallenge.findOne({
            userEmail: email,
            used: false,
            expiresAt: { $gt: new Date() },
          }).sort({ createdAt: -1 })

          if (!latestChallenge) {
            return null
          }

          const cert = await Certificate.findOne({ userEmail: email }).sort({
            createdAt: -1,
          })

          if (!cert) {
            return null
          }

          const verified = verifySignature(
            latestChallenge.challenge,
            signatureBase64,
            cert.certPem,
          )

          if (!verified) {
            return null
          }

          latestChallenge.used = true
          await latestChallenge.save()

          let user = await User.findOne({ email })

          if (!user) {
            user = await User.create({
              name: cert.commonName || email.split('@')[0],
              email,
              image: '',
              provider: 'signature-login',
              providerAccountId: email,
            })
          }

          return {
            id: String(user._id),
            name: user.name,
            email: user.email,
            image: user.image || '',
          }
        } catch (error) {
          console.error('[signature-login authorize error]', error)
          return null
        }
      },
    }),
  ],

  session: {
    strategy: 'jwt',
  },

  pages: {
    signIn: '/login',
  },

  callbacks: {
    async signIn() {
      return true
    },

    async jwt({ token, user, account }) {
      if (user?.email) {
        token.email = user.email
        token.name = user.name
        token.picture = user.image

        try {
          await connectDB()

          const existing = await User.findOne({ email: user.email })

          if (!existing) {
            await User.create({
              name: user.name || 'No Name',
              email: user.email,
              image: user.image || '',
              provider: account?.provider || 'signature-login',
              providerAccountId: account?.providerAccountId || user.email,
            })
          }
        } catch (error) {
          console.error('[DB 저장 실패 - 로그인은 유지]', error)
        }
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email as string
        session.user.name = token.name as string
        session.user.image = token.picture as string | undefined
      }
      return session
    },
  },
})
