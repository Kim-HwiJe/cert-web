import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import { issueUserCertificate } from '@/lib/forge'
import Certificate from '@/models/Certificate'

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()

    if (!user?.email) {
      return NextResponse.json(
        { error: '로그인이 필요합니다.' },
        { status: 401 },
      )
    }

    const body = await req.json()
    const { commonName, publicKeyPem } = body

    if (!commonName || !publicKeyPem) {
      return NextResponse.json(
        { error: 'commonName과 publicKeyPem이 필요합니다.' },
        { status: 400 },
      )
    }

    await connectDB()

    const issued = issueUserCertificate(commonName, publicKeyPem)

    await Certificate.create({
      userEmail: user.email,
      commonName,
      publicKeyPem,
      certPem: issued.certPem,
      serialNumber: issued.serialNumber,
      issuedAt: issued.issuedAt,
      expiresAt: issued.expiresAt,
    })

    return NextResponse.json({
      message: '인증서 발급 완료',
      certPem: issued.certPem,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '인증서 발급 실패' }, { status: 500 })
  }
}
