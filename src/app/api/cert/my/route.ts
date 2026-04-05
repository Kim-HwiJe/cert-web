import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { getCurrentUser } from '@/lib/session'
import Certificate from '@/models/Certificate'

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

    const certs = await Certificate.find({ userEmail: user.email }).sort({
      createdAt: -1,
    })

    return NextResponse.json(certs)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '인증서 조회 실패' }, { status: 500 })
  }
}
