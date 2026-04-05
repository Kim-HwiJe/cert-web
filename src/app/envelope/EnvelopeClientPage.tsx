'use client'

import { useState } from 'react'
import forge from 'node-forge'

type InboxItem = {
  _id: string
  senderEmail: string
  receiverEmail: string
  encryptedMessage: string
  encryptedKey: string
  signature: string
  senderCertPem: string
  createdAt: string
}

type DecodedInboxItem = InboxItem & {
  decryptedMessage: string
  signatureValid: boolean
  decodeError?: string
}

export default function EnvelopeClientPage() {
  const [receiverEmail, setReceiverEmail] = useState('')
  const [plainMessage, setPlainMessage] = useState('')
  const [result, setResult] = useState('')
  const [inbox, setInbox] = useState<DecodedInboxItem[]>([])

  const sendEnvelope = async () => {
    try {
      const privateKeyPem = localStorage.getItem('myPrivateKeyPem')
      const senderCertPem = localStorage.getItem('myCertPem')

      if (!privateKeyPem || !senderCertPem) {
        setResult(
          '개인키 또는 인증서가 없습니다. 먼저 인증서를 발급받아야 합니다.',
        )
        return
      }

      if (!receiverEmail.trim() || !plainMessage.trim()) {
        setResult('수신자 이메일과 메시지를 입력하세요.')
        return
      }

      const recipientCertRes = await fetch(
        `/api/cert/by-email?email=${encodeURIComponent(receiverEmail)}`,
      )
      const recipientCertData = await recipientCertRes.json()

      if (!recipientCertRes.ok) {
        setResult(recipientCertData.error || '수신자 인증서 조회 실패')
        return
      }

      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem) as any
      const recipientPublicKey = forge.pki.publicKeyFromPem(
        recipientCertData.publicKeyPem,
      ) as any

      const aesKey = forge.random.getBytesSync(16)
      const iv = forge.random.getBytesSync(16)

      const cipher = forge.cipher.createCipher('AES-CBC', aesKey)
      cipher.start({ iv })
      cipher.update(forge.util.createBuffer(plainMessage, 'utf8'))
      cipher.finish()

      const encryptedMessage = forge.util.encode64(
        iv + cipher.output.getBytes(),
      )

      const encryptedKeyBytes = recipientPublicKey.encrypt(aesKey, 'RSA-OAEP', {
        md: forge.md.sha256.create(),
      })
      const encryptedKey = forge.util.encode64(encryptedKeyBytes)

      const md = forge.md.sha256.create()
      md.update(plainMessage, 'utf8')
      const signature = forge.util.encode64(privateKey.sign(md))

      const res = await fetch('/api/envelope/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiverEmail,
          encryptedMessage,
          encryptedKey,
          signature,
          senderCertPem,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setResult(data.error || '전자봉투 전송 실패')
        return
      }

      setResult('전자봉투 전송 완료')
      setPlainMessage('')
    } catch (error) {
      console.error(error)
      setResult('전자봉투 전송 중 오류 발생')
    }
  }

  const loadInbox = async () => {
    try {
      const privateKeyPem = localStorage.getItem('myPrivateKeyPem')

      if (!privateKeyPem) {
        setResult('브라우저에 저장된 개인키가 없습니다.')
        return
      }

      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem) as any

      const res = await fetch('/api/envelope/inbox')
      const data = await res.json()

      if (!res.ok) {
        setResult(data.error || '받은 메시지 조회 실패')
        return
      }

      const decoded: DecodedInboxItem[] = data.map((item: InboxItem) => {
        try {
          let aesKey = ''

          try {
            aesKey = privateKey.decrypt(
              forge.util.decode64(item.encryptedKey),
              'RSA-OAEP',
              {
                md: forge.md.sha256.create(),
              },
            ) as string
          } catch (error) {
            console.error('AES 키 복호화 실패:', error)
            return {
              ...item,
              decryptedMessage: '',
              signatureValid: false,
              decodeError:
                '이 메시지는 예전 형식이거나 현재 개인키로 복호화할 수 없습니다.',
            }
          }

          const encryptedBytes = forge.util.decode64(item.encryptedMessage)

          if (encryptedBytes.length < 17) {
            return {
              ...item,
              decryptedMessage: '',
              signatureValid: false,
              decodeError: '암호문 형식이 올바르지 않습니다.',
            }
          }

          const iv = encryptedBytes.slice(0, 16)
          const ciphertext = encryptedBytes.slice(16)

          const decipher = forge.cipher.createDecipher('AES-CBC', aesKey)
          decipher.start({ iv })
          decipher.update(forge.util.createBuffer(ciphertext))
          const success = decipher.finish()

          if (!success) {
            return {
              ...item,
              decryptedMessage: '',
              signatureValid: false,
              decodeError: '메시지 복호화 실패',
            }
          }

          const decryptedMessage = decipher.output.toString()

          const cert = forge.pki.certificateFromPem(item.senderCertPem)
          const md = forge.md.sha256.create()
          md.update(decryptedMessage, 'utf8')

          const publicKey = cert.publicKey as any
          const signatureValid = publicKey.verify(
            md.digest().bytes(),
            forge.util.decode64(item.signature),
          ) as boolean

          return {
            ...item,
            decryptedMessage,
            signatureValid,
          }
        } catch (error) {
          console.error(error)
          return {
            ...item,
            decryptedMessage: '',
            signatureValid: false,
            decodeError: '복호화 또는 서명 검증 실패',
          }
        }
      })

      setInbox(decoded)
      setResult('받은 메시지 조회 및 복호화 완료')
    } catch (error) {
      console.error(error)
      setResult('받은 메시지 조회 중 오류 발생')
    }
  }

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-purple-600">전자봉투</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            송신자는 메시지를 AES로 암호화하고, AES 키를 수신자 공개키로
            암호화하여 전송합니다. 수신자는 자신의 개인키로 AES 키를 복호화한 뒤
            원문 메시지를 확인할 수 있습니다.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                수신자 이메일
              </label>
              <input
                type="text"
                value={receiverEmail}
                onChange={(e) => setReceiverEmail(e.target.value)}
                placeholder="예: other@example.com"
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={sendEnvelope}
                className="w-full rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700"
              >
                전자봉투 전송
              </button>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              보낼 메시지
            </label>
            <textarea
              value={plainMessage}
              onChange={(e) => setPlainMessage(e.target.value)}
              placeholder="보낼 메시지를 입력하세요"
              className="h-40 w-full rounded-2xl border border-slate-300 p-3 outline-none focus:border-purple-500"
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={loadInbox}
              className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white transition hover:bg-slate-900"
            >
              받은 메시지 조회 및 복호화
            </button>
          </div>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">실행 결과</p>
            <p className="mt-2 text-sm text-slate-600">
              {result || '아직 실행되지 않았습니다.'}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">받은 메시지 목록</h2>

          <div className="mt-4 space-y-4">
            {inbox.length === 0 ? (
              <p className="text-sm text-slate-600">
                조회된 메시지가 없습니다.
              </p>
            ) : (
              inbox.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <p className="text-sm">
                    <strong>보낸 사람:</strong> {item.senderEmail}
                  </p>
                  <p className="text-sm">
                    <strong>받는 사람:</strong> {item.receiverEmail}
                  </p>
                  <p className="text-sm">
                    <strong>전송 시각:</strong>{' '}
                    {new Date(item.createdAt).toLocaleString()}
                  </p>

                  <p className="mt-2 text-sm">
                    <strong>서명 검증:</strong>{' '}
                    {item.signatureValid ? '성공' : '실패'}
                  </p>

                  {item.decodeError ? (
                    <p className="mt-2 text-sm text-red-600">
                      <strong>오류:</strong> {item.decodeError}
                    </p>
                  ) : (
                    <div className="mt-3">
                      <p className="mb-2 text-sm font-semibold text-slate-700">
                        복호화된 메시지
                      </p>
                      <textarea
                        className="h-28 w-full rounded-2xl border border-slate-300 p-3 text-sm"
                        value={item.decryptedMessage}
                        readOnly
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
