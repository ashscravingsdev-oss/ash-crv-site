import { useEffect, useState } from "react"
import Cookies from "js-cookie"

// Where to go after signing in, making an account or entering an email code.
// Only pages on this site: anything else in the link is ignored.
export const safeRedirect = (path) => {
    if (typeof path !== "string" || !/^\/(?![/\\])/.test(path) || /[\\\s]/.test(path)) return null
    try {
        // Read it the way a browser would, so "/..//other.com" can't slip through
        const u = new URL(path, "https://site.invalid")
        if (u.origin !== "https://site.invalid" || u.pathname.startsWith("//")) return null
        return u.pathname + u.search + u.hash
    } catch {
        return null
    }
}

// Add the way back to a sign-in link: withRedirect("/register", "/checkout")
export const withRedirect = (href, path) => {
    const back = safeRedirect(path)
    if (!back) return href
    return `${href}${href.includes("?") ? "&" : "?"}redirect=${encodeURIComponent(back)}`
}

export const isSignedIn = () => !!Cookies.get("accessToken") && !!Cookies.get("user")

// The ?redirect= in the address bar (null until the page has loaded, or if there isn't one)
export const useRedirect = () => {
    const [path, setPath] = useState(null)
    useEffect(() => {
        setPath(safeRedirect(new URLSearchParams(window.location.search).get("redirect")))
    }, [])
    return path
}
export const readRedirect = () =>
    safeRedirect(new URLSearchParams(window.location.search).get("redirect"))

// Making an account emails a 6-digit code that works for 10 minutes. Remember when,
// so the site offers to enter that code while it still works, and a new one after.
const CODE_KEY = "ash_code_sent"
const CODE_MINUTES = 9
export const markCodeSent = () => {
    try {
        window.sessionStorage.setItem(CODE_KEY, String(Date.now()))
    } catch {
        // storage can be blocked (private mode): they can still ask for a new code
    }
}
export const codeIsFresh = () => {
    try {
        const at = Number(window.sessionStorage.getItem(CODE_KEY))
        return at > 0 && Date.now() - at < CODE_MINUTES * 60 * 1000
    } catch {
        return false
    }
}
