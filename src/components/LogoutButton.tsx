'use client'

import { signOut } from 'next-auth/react'

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/' })}
      className="rounded-xl bg-slate-800 px-4 py-2 font-semibold text-white transition hover:bg-slate-900"
    >
      로그아웃
    </button>
  )
}
