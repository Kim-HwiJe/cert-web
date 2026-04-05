'use client'

import { useState } from 'react'
import forge from 'node-forge'

export default function CertClientPage() {
  const [commonName, setCommonName] = useState('')
  const [certPem, setCertPem] = useState('')
  const [privateKeyPem, setPrivateKeyPem] = useState('')
  const [message, setMessage] = useState('')

  const issueCert = async () => {
    try {
      if (!commonName.trim()) {
        setMessage('Common Name을 입력하세요.')
        return
      }

      setMessage('키쌍 생성 및 인증서 발급 진행 중...')

      const keys = forge.pki.rsa.generateKeyPair(2048)
      const publicKeyPem = forge.pki.publicKeyToPem(keys.publicKey)
      const newPrivateKeyPem = forge.pki.privateKeyToPem(keys.privateKey)

      setPrivateKeyPem(newPrivateKeyPem)
      localStorage.setItem('myPrivateKeyPem', newPrivateKeyPem)

      const res = await fetch('/api/cert/issue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          commonName,
          publicKeyPem,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || '인증서 발급 실패')
        return
      }

      setCertPem(data.certPem)
      localStorage.setItem('myCertPem', data.certPem)
      setMessage('인증서 발급 완료')
    } catch (error) {
      console.error(error)
      setMessage('인증서 발급 중 오류 발생')
    }
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-blue-600">인증서 발급</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            브라우저에서 RSA 키쌍을 생성하고, 공개키를 서버로 전달하여 사용자
            인증서를 발급받습니다. 발급된 개인키와 인증서는 브라우저 저장소에
            함께 보관됩니다.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Common Name
          </label>
          <input
            type="text"
            value={commonName}
            onChange={(e) => setCommonName(e.target.value)}
            placeholder="예: KimHwiJe"
            className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
          />

          <button
            onClick={issueCert}
            className="mt-4 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            인증서 발급
          </button>

          <p className="mt-4 text-sm font-semibold text-slate-700">{message}</p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="mb-2 text-lg font-bold">개인키</h2>
              <textarea
                className="h-72 w-full rounded-2xl border border-slate-300 p-3 text-sm"
                value={privateKeyPem}
                readOnly
              />
            </div>

            <div>
              <h2 className="mb-2 text-lg font-bold">인증서</h2>
              <textarea
                className="h-72 w-full rounded-2xl border border-slate-300 p-3 text-sm"
                value={certPem}
                readOnly
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
