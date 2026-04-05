import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import Certificate from '@/models/Certificate'

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()

    if (!user?.email) {
      return NextResponse.json(
        { error: '로그인이 필요합니다.' },
        { status: 401 },
      )
    }

    const { searchParams } = new URL(req.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { error: 'email이 필요합니다.' },
        { status: 400 },
      )
    }

    await connectDB()

    const cert = await Certificate.findOne({ userEmail: email }).sort({
      createdAt: -1,
    })

    if (!cert) {
      return NextResponse.json(
        { error: '해당 사용자의 인증서가 없습니다.' },
        { status: 404 },
      )
    }

    return NextResponse.json({
      userEmail: cert.userEmail,
      commonName: cert.commonName,
      publicKeyPem: cert.publicKeyPem,
      certPem: cert.certPem,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '인증서 조회 실패' }, { status: 500 })
  }
}
