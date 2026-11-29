"use client"

import { useEffect, useState } from "react"

// "Opening in 2 days", "Opening tomorrow", "Opening today": counted in
// Pacific time so it flips at midnight here, not wherever the visitor is
const OPEN_DAY = "2026-12-01"

const LaunchCountdown = ({ className = "" }) => {
    const [text, setText] = useState("Opening Tuesday at 9 AM")
    useEffect(() => {
        const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" })
        const days = Math.round((Date.parse(OPEN_DAY) - Date.parse(today)) / 86400000)
        if (days >= 2) setText(`Opening in ${days} days`)
        else if (days === 1) setText("Opening tomorrow at 9 AM")
        else if (days === 0) setText("Opening today at 9 AM")
    }, [])
    return (
        <p className={`inline-block rounded-full bg-[#F3EADB] border border-brand-tobacco/45 px-5 py-1.5 font-serif italic text-lg md:text-xl text-brand-espresso ${className}`}>
            {text}
        </p>
    )
}

export default LaunchCountdown
