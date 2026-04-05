export { auth as middleware } from './auth'

export const config = {
  matcher: [
    '/cert/:path*',
    '/envelope/:path*',
    '/api/cert/:path*',
    '/api/envelope/:path*',
  ],
}
