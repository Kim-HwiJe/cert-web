import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import LoginChallenge from '@/models/LoginChallenge'
import Certificate from '@/models/Certificate'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email } = body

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
        { error: '해당 이메일의 인증서가 없습니다.' },
        { status: 404 },
      )
    }

    const challenge = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000)

    await LoginChallenge.create({
      userEmail: email,
      challenge,
      expiresAt,
      used: false,
    })

    return NextResponse.json({ challenge })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'challenge 생성 실패' }, { status: 500 })
  }
}
