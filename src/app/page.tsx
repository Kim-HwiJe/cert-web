import { auth } from '../../auth'
import AuthEntryButton from '@/components/AuthEntryButton'
import LogoutButton from '@/components/LogoutButton'
import FeatureCard from '@/components/FeatureCard'

export default async function HomePage() {
  const session = await auth()
  const isLoggedIn = !!session?.user

  return (
    <main className="min-h-screen px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">CertWeb</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 md:text-base">
              OAuth 기반 소셜 로그인, 인증서 발급, 전자서명 로그인, 전자봉투
              기능을 제공하는 보안 기능 데모 웹 서비스입니다.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn ? <LogoutButton /> : <AuthEntryButton />}
          </div>
        </header>

        <section className="mb-8 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white shadow-lg">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-100">
            Security Dashboard
          </p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">
            로그인 후 인증서 기반 보안 기능을 단계적으로 체험할 수 있습니다.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-blue-50 md:text-base">
            먼저 OAuth 로그인으로 사용자 인증을 수행하고, 이후 공개키 기반
            인증서 발급, challenge 서명 검증 기반 전자서명 로그인, 전자봉투
            메시지 전송 기능을 사용할 수 있습니다.
          </p>
        </section>

        <section className="mb-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">STEP 1</p>
            <h3 className="mt-2 text-lg font-bold">소셜 로그인</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Google 또는 GitHub 계정으로 로그인합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">STEP 2</p>
            <h3 className="mt-2 text-lg font-bold">인증서 발급</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              클라이언트가 키쌍을 생성하고 서버가 인증서를 발급합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">STEP 3</p>
            <h3 className="mt-2 text-lg font-bold">전자서명 로그인</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              challenge 값을 개인키로 서명하여 검증합니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">STEP 4</p>
            <h3 className="mt-2 text-lg font-bold">전자봉투</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              메시지 서명 및 암호화 기반 전송 기능을 수행합니다.
            </p>
          </div>
        </section>

        <section className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">기능 메뉴</h2>
            <p className="mt-1 text-sm text-slate-600">
              로그인 전에는 메뉴가 잠금 상태로 표시되며, 로그인 후 활성화됩니다.
            </p>
          </div>

          <div className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
            {isLoggedIn
              ? `로그인됨: ${session?.user?.email}`
              : '현재 로그인되어 있지 않습니다'}
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <FeatureCard
            title="인증서 발급"
            description="클라이언트에서 공개키를 생성하고 서버가 이를 기반으로 사용자 인증서를 발급합니다."
            href="/cert"
            color="blue"
            badge="X.509"
            locked={!isLoggedIn}
          />

          <FeatureCard
            title="전자서명 로그인"
            description="서버가 제공한 challenge 값에 대해 개인키로 전자서명을 생성하고 공개키로 검증합니다."
            href="/sign"
            color="green"
            badge="Signature"
            locked={!isLoggedIn}
          />

          <FeatureCard
            title="전자봉투"
            description="메시지 암호화와 전자서명을 결합하여 보다 안전하게 메시지를 전송합니다."
            href="/envelope"
            color="purple"
            badge="Envelope"
            locked={!isLoggedIn}
          />
        </section>
      </div>
    </main>
  )
}
