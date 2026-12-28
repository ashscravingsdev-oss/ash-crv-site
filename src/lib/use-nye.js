"use client"

import { useEffect, useState } from "react"
import { NYE, nyeOpen } from "./nye-boards"

/**
 * True while New Year's Eve boards can still be ordered. `initial` is the server's
 * answer when it made the page (so both start the same); the browser then checks
 * its own clock, and again at the cutoff if the page is still open.
 */
export function useNye(initial) {
    const [open, setOpen] = useState(initial)

    useEffect(() => {
        const check = () => setOpen(nyeOpen())
        check()
        const wait = Date.parse(NYE.closes) - Date.now()
        if (wait <= 0) return
        const timer = setTimeout(check, Math.min(wait + 500, 2 ** 31 - 1))
        return () => clearTimeout(timer)
    }, [])

    return open
}
