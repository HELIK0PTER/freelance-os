import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Skip auth if Supabase is not configured
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.next()
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const path = request.nextUrl.pathname
  const isLoginRoute = path.startsWith('/login')
  const isAdminRoute = path.startsWith('/developper')

  // Utilisateur non connecté
  if (!session) {
    if (isLoginRoute) return response
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Decode JWT payload to get role without accessing session.user (avoids Supabase warning)
  let role = 'user'
  try {
    const payload = JSON.parse(atob(session.access_token.split('.')[1]))
    role = payload.app_metadata?.role ?? 'user'
  } catch {
    // Malformed token — treat as regular user
  }

  // Déjà connecté sur /login → rediriger vers le chooser
  if (isLoginRoute) {
    return NextResponse.redirect(new URL('/choose-portal', request.url))
  }

  // Un client portail ne peut pas accéder aux routes admin/dev
  if (isAdminRoute && role !== 'admin' && role !== 'dev') {
    return NextResponse.redirect(new URL('/portal', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/auth).*)',
  ],
}
