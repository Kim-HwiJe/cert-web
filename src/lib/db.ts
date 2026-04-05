import mongoose from 'mongoose'

declare global {
  var mongooseCache:
    | {
        conn: typeof mongoose | null
        promise: Promise<typeof mongoose> | null
      }
    | undefined
}

const cached = global.mongooseCache || {
  conn: null,
  promise: null,
}

global.mongooseCache = cached

export async function connectDB() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI가 없습니다.')
  }

  console.log('===== MongoDB 연결 시도 =====')
  console.log('MONGODB_URI 존재 여부:', !!uri)
  console.log('URI 앞부분:', uri.slice(0, 80))

  if (cached.conn) {
    console.log('이미 MongoDB 연결됨')
    return cached.conn
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      dbName: 'certweb',
    })
  }

  try {
    cached.conn = await cached.promise
    console.log('MongoDB 연결 성공')
    return cached.conn
  } catch (error) {
    console.error('MongoDB 연결 실패:', error)
    throw error
  }
}
