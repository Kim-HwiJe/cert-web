import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import Envelope from '@/models/Envelope'

export async function GET() {
  try {
    const user = await getCurrentUser()

    if (!user?.email) {
      return NextResponse.json(
        { error: '로그인이 필요합니다.' },
        { status: 401 },
      )
    }

    await connectDB()

    const inbox = await Envelope.find({ receiverEmail: user.email }).sort({
      createdAt: -1,
    })

    return NextResponse.json(inbox)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: '받은 메시지 조회 실패' },
      { status: 500 },
    )
  }
}
