import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value
  const { pathname } = request.nextUrl

  // Protected routes
//   const protectedRoutes = ['/dashboard', '/profile']
//   const authRoutes = ['/login', '/register']

//   if (protectedRoutes.some(route => pathname.startsWith(route))) {
//     if (!token) {
//       return NextResponse.redirect(new URL('/login', request.url))
//     }
//   }

//   if (authRoutes.includes(pathname)) {
//     if (token) {
//       return NextResponse.redirect(new URL('/dashboard', request.url))
//     }
//   }

  return NextResponse.next()
}