"use client"

import Link from "next/link"
import { NYE } from "@/lib/nye-boards"
import { useNye } from "@/lib/use-nye"

// boards: false when no board sizes are on in the admin, so the line hides.
// nye: whether New Year's Eve orders were open when the page was made.
const AnnouncementBar = ({ boards = true, nye = false }) => {
    const nyeNow = useNye(nye)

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
                <span className={boards ? "hidden sm:inline" : ""}><span className="text-brand-matcha">■</span> Delivery &amp; pickup every Tuesday</span>
                <span className="hidden md:inline"><span className="text-brand-matcha">■</span> Meal prep orders close Sunday night</span>
            </div>
        </div>
    )
}

export default AnnouncementBar
