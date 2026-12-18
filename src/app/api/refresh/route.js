import { revalidateTag } from "next/cache"

// The pages that show the menu and Ash's photos refresh from the order server once
// an hour. When Ash changes the menu or a photo in the admin, the admin calls this
// so the change shows right away instead. Only a signed-in admin can: the login
// token is checked with the order server before anything is refreshed.

export const dynamic = "force-dynamic"

const API = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/$/, "")

// The admin (and its preview builds), plus local development
const allowed = (origin) =>
    /^https:\/\/ash-crv-admin[a-z0-9-]*\.vercel\.app$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin)

const corsHeaders = (req) => {
    const origin = req.headers.get("origin") || ""
    return allowed(origin)
        ? {
              "Access-Control-Allow-Origin": origin,
              "Access-Control-Allow-Methods": "POST, OPTIONS",
              "Access-Control-Allow-Headers": "Authorization, Content-Type",
              Vary: "Origin",
          }
        : {}
}

export function OPTIONS(req) {
    return new Response(null, { status: 204, headers: corsHeaders(req) })
}

export async function POST(req) {
    const headers = { ...corsHeaders(req), "Cache-Control": "no-store" }
    const auth = req.headers.get("authorization") || ""
    if (!API || !auth.startsWith("Bearer ")) return Response.json({ ok: false }, { status: 401, headers })

    try {
        // Any admin-only read works as the check; this one is small
        const res = await fetch(`${API}/admin/site-photos`, {
            headers: { Authorization: auth },
            cache: "no-store",
            signal: AbortSignal.timeout(25000),
        })
        if (!res.ok) return Response.json({ ok: false }, { status: res.status === 403 ? 403 : 401, headers })
    } catch {
        return Response.json({ ok: false }, { status: 503, headers })
    }

    revalidateTag("products")
    revalidateTag("site-photos")
    return Response.json({ ok: true }, { headers })
}
