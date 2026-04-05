import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import LoginChallenge from '@/models/LoginChallenge'
import Certificate from '@/models/Certificate'
import { verifySignature } from '@/lib/forge'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, signatureBase64 } = body

    if (!email || !signatureBase64) {
      return NextResponse.json(
        { error: 'email과 signatureBase64가 필요합니다.' },
        { status: 400 },
      )
    }

    await connectDB()

    const latestChallenge = await LoginChallenge.findOne({
      userEmail: email,
      used: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 })

    if (!latestChallenge) {
      return NextResponse.json(
        { error: '유효한 challenge가 없습니다.' },
        { status: 400 },
      )
    }

    const cert = await Certificate.findOne({ userEmail: email }).sort({
      createdAt: -1,
    })

    if (!cert) {
      return NextResponse.json({ error: '인증서가 없습니다.' }, { status: 404 })
    }

    const verified = verifySignature(
      latestChallenge.challenge,
      signatureBase64,
      cert.certPem,
    )

    if (!verified) {
      return NextResponse.json({ error: '전자서명 검증 실패' }, { status: 401 })
    }

    latestChallenge.used = true
    await latestChallenge.save()

    return NextResponse.json({
      message: '전자서명 로그인 성공',
      loginSuccess: true,
      email,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '전자서명 로그인 실패' }, { status: 500 })
  }
}
