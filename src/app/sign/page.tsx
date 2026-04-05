'use client'

import { useState } from 'react'
import forge from 'node-forge'
import { signIn } from 'next-auth/react'

export default function SignPage() {
  const [email, setEmail] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  const signLogin = async () => {
    try {
      setLoading(true)

      if (!email.trim()) {
        setResult('이메일을 입력하세요.')
        setLoading(false)
        return
      }

      const privateKeyPem = localStorage.getItem('myPrivateKeyPem')

      if (!privateKeyPem) {
        setResult(
          '브라우저에 저장된 개인키가 없습니다. 먼저 인증서를 발급받아야 합니다.',
        )
        setLoading(false)
        return
      }

      const challengeRes = await fetch('/api/sign-login/challenge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const challengeData = await challengeRes.json()

      if (!challengeRes.ok) {
        setResult(challengeData.error || 'challenge 생성 실패')
        setLoading(false)
        return
      }

      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem)
      const md = forge.md.sha256.create()
      md.update(challengeData.challenge, 'utf8')

      const signature = privateKey.sign(md)
      const signatureBase64 = forge.util.encode64(signature)

      const loginResult = await signIn('signature-login', {
        email,
        signatureBase64,
        redirect: false,
        callbackUrl: '/',
      })

      if (!loginResult || loginResult.error) {
        setResult('전자서명 로그인 실패')
        setLoading(false)
        return
      }

      setResult('전자서명 로그인 성공')
      window.location.href = '/'
    } catch (error) {
      console.error(error)
      setResult('전자서명 로그인 중 오류 발생')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-green-600">전자서명 로그인</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            서버가 생성한 challenge 값을 브라우저에 저장된 개인키로 서명하고,
            서버는 인증서의 공개키로 이를 검증한 뒤 실제 로그인 세션을
            생성합니다.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            이메일
          </label>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="인증서를 발급받은 이메일 입력"
            className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-green-500"
          />

          <button
            onClick={signLogin}
            disabled={loading}
            className="mt-4 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
          >
            {loading ? '전자서명 로그인 진행 중...' : '전자서명 로그인 실행'}
          </button>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">실행 결과</p>
            <p className="mt-2 text-sm text-slate-600">
              {result || '아직 실행되지 않았습니다.'}
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
