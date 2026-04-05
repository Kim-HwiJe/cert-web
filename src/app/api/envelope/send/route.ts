import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import Envelope from '@/models/Envelope'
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
    const {
      receiverEmail,
      encryptedMessage,
      encryptedKey,
      signature,
      senderCertPem,
    } = body

    if (
      !receiverEmail ||
      !encryptedMessage ||
      !encryptedKey ||
      !signature ||
      !senderCertPem
    ) {
      return NextResponse.json(
        { error: '필수 값이 부족합니다.' },
        { status: 400 },
      )
    }

    await connectDB()

    const receiverCert = await Certificate.findOne({
      userEmail: receiverEmail,
    }).sort({
      createdAt: -1,
    })

    if (!receiverCert) {
      return NextResponse.json(
        { error: '수신자 인증서가 없습니다.' },
        { status: 404 },
      )
    }

    const saved = await Envelope.create({
      senderEmail: user.email,
      receiverEmail,
      encryptedMessage,
      encryptedKey,
      signature,
      senderCertPem,
    })

    return NextResponse.json({
      message: '전자봉투 전송 완료',
      id: saved._id,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '전자봉투 전송 실패' }, { status: 500 })
  }
}
