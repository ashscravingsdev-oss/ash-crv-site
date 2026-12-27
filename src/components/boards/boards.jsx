"use client"

import Link from "next/link"
import { useSelector } from "react-redux"
import { Loader2 } from "lucide-react"
import { boardAllergens, boardPhoto, boardPlan, isBoard } from "@/lib/charcuterie"
import { leadDaysFor } from "@/lib/special-orders"
import { NYE } from "@/lib/nye-boards"
import { sized } from "@/lib/site-photos"
import { useBoards } from "@/lib/use-boards"
import { useNye } from "@/lib/use-nye"
import { useSpot } from "@/components/site-photos"
import WakingNote from "@/components/ui/waking-note"
import BoardSizes from "./board-sizes"

// What's due when, from the sizes' payment plans in the admin
const PAY = {
    deposit: "Pay a 50% deposit today. The rest is charged on your day.",
    full: "Pay at checkout and you're all set.",
    mixed: "Checkout shows what's due today.",
}

const HowItWorks = ({ boards }) => {
    const days = Math.max(1, leadDaysFor(boards.map((product) => ({ product }))))
    const allergens = boardAllergens(boards)
    return (
        <div className="space-y-4">
            <ol className="space-y-1.5 text-[15px] text-foreground/85">
                {[
                    `Add a size, then pick your day at checkout. I need ${days === 1 ? "a day's" : `${days} days'`} notice.`,
                    PAY[boardPlan(boards)],
                    "Pick it up in Eastvale, or I'll deliver nearby. Any delivery fee shows at checkout.",
                ].map((line, i) => (
                    <li key={line} className="flex gap-3">
                        <span className="font-serif italic lining-nums text-brand-tobacco-deep">{i + 1}</span>
                        {line}
                    </li>
                ))}
            </ol>
            {allergens && (
                <p className="text-sm text-muted-foreground">
                    Contains {allergens}. Tell me about any allergies at checkout.
                </p>
            )}
        </div>
    )
}

/** Shows once a board is in the cart. On phones it stays at the bottom of the screen. */
const ToCheckout = () => {
    const { items } = useSelector((state) => state.cart)
    const count = (items || []).filter((i) => isBoard(i.product)).reduce((n, i) => n + i.quantity, 0)
    return (
        <div aria-live="polite" className={count ? "sticky bottom-4 z-30 md:static" : ""}>
            {count > 0 && (
                <Link
                    href="/checkout"
                    className="flex items-center justify-center gap-3 h-14 px-6 rounded-lg bg-brand-espresso text-background font-mono text-[13px] uppercase tracking-[0.16em] shadow-lg md:shadow-none hover:bg-brand-heading transition-colors"
                >
                    Checkout · {count} {count === 1 ? "board" : "boards"} <span aria-hidden="true">→</span>
                </Link>
            )}
        </div>
    )
}

const Boards = ({ sizes, nye }) => {
    const boards = useBoards(sizes)
    const none = boards?.length === 0
    const nyeNow = useNye(nye) && !none
    const photo = useSpot("events.charcuterie")[0]
    const wide = boardPhoto(photo, "wide")
    const tall = boardPhoto(photo, "tall")

    return (
        <section className="md:container md:mx-auto md:px-4 md:pt-12 md:pb-16">
            <div className="grid md:grid-cols-[3fr_7fr] md:gap-10 lg:gap-16">
                {/* Phones: a short strip, so the sizes show right away. Bigger screens: as tall as the words. */}
                <div className="relative h-[150px] sm:h-[220px] md:h-auto md:min-h-[560px] md:max-h-[760px] md:rounded-[18px] overflow-hidden bg-brand-latte">
                    {photo && (
                        <picture>
                            <source media="(min-width: 768px)" srcSet={sized(tall.url, 1000)} />
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={sized(wide.url, 1000)} alt={photo.alt} className="absolute inset-0 w-full h-full object-cover" />
                        </picture>
                    )}
                </div>

                <div className="px-4 pt-5 md:px-0 md:pt-0 space-y-5">
                    <div className="space-y-1.5 md:space-y-3">
                        <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep">
                            <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                            {nyeNow ? "For New Year\u2019s Eve" : "Built by hand, ready to set out"}
                        </p>
                        <h1 className="font-serif font-semibold text-[2.6rem] leading-[0.98] sm:text-5xl lg:text-6xl text-brand-heading">
                            Charcuterie <em className="italic font-medium text-brand-tobacco">boards</em>
                        </h1>
                        {nyeNow && (
                            <p className="text-[15px] md:text-lg text-foreground/85">
                                Order by {NYE.orderBy} at {NYE.orderByTime} for {NYE.daysText}.
                            </p>
                        )}
                    </div>

                    {boards === null ? (
                        <div className="flex flex-col items-start gap-3 py-6">
                            <Loader2 aria-label="Loading the sizes" className="h-6 w-6 animate-spin text-primary" />
                            <WakingNote className="text-left" />
                        </div>
                    ) : none ? (
                        <p className="py-4 text-lg text-foreground/85">
                            I don&apos;t have boards to order online right now.{" "}
                            <Link href="/events#request-a-quote" className="underline underline-offset-4 text-brand-tobacco-deep">
                                Tell me what you&apos;re planning
                            </Link>{" "}
                            and I&apos;ll get back to you.
                        </p>
                    ) : (
                        <>
                            <BoardSizes boards={boards} stacked quiet />
                            <ToCheckout />
                            <HowItWorks boards={boards} />
                            <p>
                                <Link
                                    href="/events#request-a-quote"
                                    className="font-serif italic text-lg text-brand-tobacco-deep hover:text-brand-espresso transition-colors"
                                >
                                    Feeding a bigger crowd? Ask me for a quote&nbsp;<span aria-hidden="true">→</span>
                                </Link>
                            </p>
                        </>
                    )}
                </div>
            </div>
        </section>
    )
}

export default Boards
