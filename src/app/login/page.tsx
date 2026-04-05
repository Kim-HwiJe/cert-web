import { auth } from '../../../auth'
import { redirect } from 'next/navigation'
import LoginButtons from '@/components/LoginButtons'
import Link from 'next/link'

export default async function LoginPage() {
  const session = await auth()

  if (session?.user) {
    redirect('/')
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">로그인</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Google 또는 GitHub 계정으로 로그인할 수 있으며, 이미 인증서를
            발급받은 경우 전자서명 로그인도 사용할 수 있습니다.
          </p>
        </div>

        <div className="space-y-3">
          <LoginButtons />
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">
            전자서명 로그인
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            브라우저에 개인키와 인증서가 저장되어 있다면, 전자서명 기반 로그인도
            사용할 수 있습니다.
          </p>

          <Link
            href="/sign"
            className="mt-4 inline-block rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            전자서명 로그인으로 이동
          </Link>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-4 text-center">
          <Link
            href="/"
            className="text-sm text-slate-500 hover:text-slate-800"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </main>
  )
}
