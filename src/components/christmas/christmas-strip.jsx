"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { SpotImg } from "@/components/site-photos"
import { CHRISTMAS_DAYS, christmasOpenDays, shortDate } from "@/lib/special-orders"

/**
 * Seasonal: a photo card that takes people to the Christmas mini cakes page.
 * It hides itself once Christmas orders close.
 */
const ChristmasStrip = ({ className = "" }) => {
    // Worked out in the browser, so it never shows a day that has closed
    const [days, setDays] = useState(CHRISTMAS_DAYS)
    useEffect(() => setDays(christmasOpenDays()), [])
    if (!days.length) return null

    const ready = days.map((d) => shortDate(d.date)).join(" or ")

    return (
        <Link
            href="/christmas"
            className={`group flex items-center gap-4 md:gap-6 rounded-2xl bg-muted overflow-hidden pr-4 md:pr-6 ${className}`}
        >
            <SpotImg
                spot="home.christmas"
                px={400}
                alt=""
                className="w-28 md:w-36 self-stretch min-h-[7rem] md:min-h-[9rem] object-cover shrink-0"
            />
            <span className="flex-1 min-w-0 py-3">
                <span className="block font-serif italic text-base md:text-lg text-brand-tobacco">
                    <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.6em] align-[0.15em] mr-1.5">■</span>
                    New this season
                </span>
                <span className="block font-serif text-2xl md:text-3xl font-semibold leading-tight text-brand-espresso">
                    Christmas Mini Cakes
                </span>
                <span className="hidden sm:block text-base text-foreground/75 mt-0.5">
                    Each in its own gift box · ready {ready}
                </span>
                <span className="sm:hidden inline-block mt-1 text-sm font-medium text-brand-espresso border-b border-dashed border-brand-tobacco">
                    Order yours →
                </span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-3 h-12 px-6 rounded-lg bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.18em] group-hover:bg-primary/90 transition-colors shrink-0">
                Order yours <span aria-hidden="true">→</span>
            </span>
        </Link>
    )
}

export default ChristmasStrip
