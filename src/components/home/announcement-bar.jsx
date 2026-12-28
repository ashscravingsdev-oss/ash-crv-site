"use client"

import Link from "next/link"
import { NYE } from "@/lib/nye-boards"
import { useNye } from "@/lib/use-nye"
import { useOrderDays } from "@/lib/use-order-days"

// boards: false when no board sizes are on in the admin, so the line hides.
// nye: whether New Year's Eve orders were open when the page was made.
const AnnouncementBar = ({ boards = true, nye = false }) => {
    const nyeNow = useNye(nye)
    const days = useOrderDays()

    return (
        <div className="bg-brand-sand text-brand-heading border-b border-border">
            <div className="container mx-auto px-4 py-2 flex flex-wrap justify-center gap-x-6 gap-y-1 font-mono text-xs sm:text-[13px] uppercase tracking-[0.16em] sm:tracking-[0.1em] text-center">
                {boards && (
                    <Link href="/boards" className="hover:underline underline-offset-4">
                        <span className="text-brand-matcha">■</span>{" "}
                        {nyeNow ? (
                            <>
                                Charcuterie for New Year&apos;s Eve <span className="hidden sm:inline">· </span>
                                <span className="block sm:inline">Order by {NYE.orderBy} →</span>
                            </>
                        ) : (
                            "Order a charcuterie board →"
                        )}
                    </Link>
                )}
                <span className={boards ? "hidden sm:inline" : ""}><span className="text-brand-matcha">■</span> {days ? `Next delivery & pickup ${days.short}` : "Delivery & pickup every week"}</span>
                {days?.closes && (
                    <span className="hidden md:inline"><span className="text-brand-matcha">■</span> Orders close {days.closes}</span>
                )}
            </div>
        </div>
    )
}

export default AnnouncementBar
