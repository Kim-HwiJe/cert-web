'use client'

import { useRouter } from 'next/navigation'

export default function AuthEntryButton() {
  const router = useRouter()

  return (
    <button
      onClick={() => router.push('/login')}
      className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
    >
      로그인하러 가기
    </button>
  )
}
