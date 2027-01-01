import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/mycar',
  '/settings',
  '/services',
  '/plan',
  '/reminders',
  '/fuel',
  '/documents',
  '/more',
  '/assistant',
  '/pricing',
]

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Skip session check for non-GET requests (server actions handle their own auth)
  if (request.method !== 'GET') {
    return supabaseResponse
  }

  const pathname = request.nextUrl.pathname
  const isAuthPage = pathname === '/login' || pathname === '/register'
  const isProtectedPage = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  )

  // En páginas públicas sin cookies de sesión de Supabase, evitar cualquier trabajo extra
  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith('sb-'))

  if (!hasAuthCookie && !isProtectedPage) {
    return supabaseResponse
  }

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
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // getClaims() valida el JWT localmente con JWKS (~1ms) en lugar de hacer un
  // roundtrip HTTP de 150-300ms al servidor de Auth en cada navegación.
  const { data: claimsData } = await supabase.auth.getClaims()
  const isLoggedIn = Boolean(claimsData?.claims?.sub)
  const url = request.nextUrl.clone()

  if (isProtectedPage && !isLoggedIn) {
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (isAuthPage && isLoggedIn) {
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
