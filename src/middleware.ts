import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Check for your auth token (cookie name depends on how you store it)
    const token = request.cookies.get("auth_token")?.value

    const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/signup")
    const isDashboardRoute = pathname.startsWith("/home")

    // Not logged in trying to access dashboard → redirect to login
    if (isDashboardRoute && !token) {
        return NextResponse.redirect(new URL("/login", request.url))
    }

    // Already logged in trying to access login/signup → redirect to home
    if (isAuthRoute && token) {
        return NextResponse.redirect(new URL("/home", request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/home/:path*", "/login", "/signup"],
}