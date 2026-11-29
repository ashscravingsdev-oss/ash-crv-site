import { NextResponse } from "next/server"
import { LAUNCHED } from "@/lib/launch"

// Before launch, ashscravings.com shows the coming-soon page. Preview links
// (*.vercel.app) and local testing always show the full site.
const LIVE_HOSTS = new Set(["ashscravings.com", "www.ashscravings.com"])

// These keep working before launch: the admin reads /photo-spots.json, and
// search engines read robots and the sitemap.
const ALWAYS_OPEN = new Set(["/photo-spots.json", "/robots.txt", "/sitemap.xml", "/privacy", "/terms"])

export function middleware(req) {
    const { pathname } = req.nextUrl
    const host = (req.headers.get("host") || "").split(":")[0].toLowerCase()
    const launched = LAUNCHED()

    if (launched) {
        if (pathname === "/coming-soon") return NextResponse.redirect(new URL("/", req.url))
        return NextResponse.next()
    }
    if (!LIVE_HOSTS.has(host) || pathname === "/coming-soon" || ALWAYS_OPEN.has(pathname)) return NextResponse.next()

    const url = req.nextUrl.clone()
    url.pathname = "/coming-soon"
    url.search = ""
    const res = NextResponse.rewrite(url)
    res.headers.set("Cache-Control", "no-store")
    return res
}

export const config = {
    // Pages only: skip Next's own files and anything with a file extension (photos, fonts, icons)
    matcher: ["/((?!_next/|_vercel/|api/|.*\\.[a-zA-Z0-9]+$).*)", "/photo-spots.json", "/robots.txt", "/sitemap.xml"],
}
