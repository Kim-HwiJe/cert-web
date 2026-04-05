'use client'

import { signIn } from 'next-auth/react'

export default function LoginButtons() {
  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={() => signIn('google', { callbackUrl: '/' })}
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50"
      >
        Google 계정으로 로그인
      </button>

      <button
        onClick={() => signIn('github', { callbackUrl: '/' })}
        className="rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-black"
      >
        GitHub 계정으로 로그인
      </button>
    </div>
  )
}
