import './globals.css'
import type { Metadata } from 'next'
import Providers from '@/components/Providers'

export const metadata: Metadata = {
  title: 'CertWeb',
  description:
    'OAuth, 인증서 발급, 전자서명 로그인, 전자봉투 기능을 제공하는 보안 웹 서비스',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-slate-100 text-slate-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
