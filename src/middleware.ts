import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    // Se o usuário está autenticado e tenta acessar a home, redireciona para dashboard
    if (req.nextUrl.pathname === '/' && req.nextauth.token) {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname

        // Rotas que requerem autenticação
        const protectedRoutes = ['/dashboard', '/room/create']

        // Verifica se a rota atual requer autenticação
        const isProtectedRoute = protectedRoutes.some(route =>
          pathname.startsWith(route)
        )

        // Se é uma rota protegida, verifica se tem token
        if (isProtectedRoute) {
          return !!token
        }

        // Outras rotas são públicas
        return true
      },
    },
    pages: {
      signIn: '/auth/signin',
    },
  }
)

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/room/create',
    '/room/:roomId/edit',
  ],
}
