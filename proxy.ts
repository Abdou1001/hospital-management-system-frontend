import {NextRequest, NextResponse} from "next/server";

export function proxy(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const {pathname} = request.nextUrl;

    /* ==========================================
        المستخدم غير مسجل دخول
    ========================================== */
    if (!token && pathname.startsWith("/dashboard")) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // Session validity and role are verified by the Backend /auth/me boundary.
    // Do not redirect /login merely because a stale cookie exists; that loops.
    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/login"],
};
