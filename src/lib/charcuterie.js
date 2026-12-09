"use client"

import { useEffect, useState } from "react"

// Charcuterie boards: one item per size ("Charcuterie Board · Small"), ordered
// ahead for a day like the desserts. They live on the Events page.
export const BOARDS_CATEGORY = "Charcuterie Boards"

export const isBoard = (p) =>
    String(p?.category?.name || "").toLowerCase() === BOARDS_CATEGORY.toLowerCase() ||
    /^charcuterie-board/.test(String(p?.slug || ""))

// "Charcuterie Board · Medium" → "Medium"
export const boardSize = (p) => {
    const name = String(p?.name || "")
    const i = name.lastIndexOf(" · ")
    return i === -1 ? name : name.slice(i + 3)
}

// The item's description in the admin: "Serves 12–15 · 4 cheeses, 2 meats, ..."
// → who it feeds, and what's on it
const descParts = (p) => {
    const text = String(p?.description || "").trim()
    const i = text.indexOf(" · ")
    return i === -1 ? [text, ""] : [text.slice(0, i).trim(), text.slice(i + 3).trim()]
}
export const boardServes = (p) => descParts(p)[0]
export const boardIncludes = (p) => descParts(p)[1]

/** The board sizes Ash has on, smallest first. null while loading. */
export function useBoards() {
    const [boards, setBoards] = useState(null)

    useEffect(() => {
        let alive = true
        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/products?order_type=special_order&limit=100`)
            .then((r) => (r.ok ? r.json() : { products: [] }))
            .then((data) => {
                if (!alive) return
                const all = data.products || data.data || data.rows || []
                setBoards(
                    all
                        .filter((p) => p.is_active && p.visibility !== "private" && p.order_type === "special_order" && isBoard(p))
                        .sort((a, b) => Number(a.price) - Number(b.price))
                )
            })
            .catch(() => alive && setBoards([]))
        return () => {
            alive = false
        }
    }, [])

    return boards
}
