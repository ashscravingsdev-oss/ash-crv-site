"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { isSignedIn } from "@/lib/after-login"

/** What an account is for, once and briefly. Hidden for anyone already signed in. */
const AccountNote = () => {
    const [signedIn, setSignedIn] = useState(false)
    useEffect(() => setSignedIn(isSignedIn()), [])
    if (signedIn) return null

    return (
        <section aria-labelledby="account-note" className="container mx-auto px-4 pb-16 md:pb-24">
            <div className="border-y border-brand-tobacco/30 py-10 md:py-12 grid md:grid-cols-[0.8fr_1.2fr] gap-5 md:gap-14 md:items-center">
                <div className="space-y-2">
                    <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep"><span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>Your account</p>
                    <h2 id="account-note" className="font-serif font-medium text-4xl md:text-5xl leading-tight text-brand-heading">
                        Your orders, <em className="italic text-brand-tobacco">in one place</em>
                    </h2>
                </div>
                <div className="space-y-5">
                    <p className="text-lg text-foreground/85 leading-relaxed [text-wrap:pretty]">
                        Ordering meals or snacks? You&apos;ll need a free account. It&apos;s where you check on your
                        orders and, if you subscribe, pick your meals, skip a week or pause. One short form, about a
                        minute. Cakes, desserts and boards don&apos;t need one.
                    </p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link href="/register" className="inline-block font-medium border-b border-dashed border-brand-tobacco">
                            Create my account →
                        </Link>
                        <Link href="/login" className="text-muted-foreground hover:text-foreground transition-colors">
                            I have one, sign in
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default AccountNote
