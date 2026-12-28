"use client"

import { useEffect, useState } from "react"
import { pickBoards } from "./charcuterie"

/**
 * The board sizes Ash has on, smallest first. Starts with `initial` (what the
 * server already knew, or null while loading), then checks for the latest.
 */
export function useBoards(initial = null) {
    const [boards, setBoards] = useState(initial)

    useEffect(() => {
        let alive = true
        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/products?order_type=special_order&limit=100`)
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`The order server answered ${r.status}`))))
            .then((data) => alive && setBoards(pickBoards(data.products || data.data || data.rows || [])))
            .catch(() => alive && setBoards((known) => known || []))
        return () => {
            alive = false
        }
    }, [])

    return boards
}
