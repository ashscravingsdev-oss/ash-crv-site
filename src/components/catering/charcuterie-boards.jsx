"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import BoardSizes from "@/components/boards/board-sizes"
import { boardAllergens, boardPlan } from "@/lib/charcuterie"
import { useBoards } from "@/lib/use-boards"
import { sized } from "@/lib/site-photos"
import { useSpot } from "@/components/site-photos"

const reveal = {
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.35 },
}

/**
 * Charcuterie boards on the Events page: pick a size and add it to the cart.
 * The day is picked at checkout, like the desserts. Shows nothing until the
 * sizes are on in the admin.
 */
const CharcuterieBoards = () => {
    const boards = useBoards()
    const photo = useSpot("events.charcuterie")[0] || null
    if (!boards || boards.length === 0) return null

    const allergens = boardAllergens(boards)
    // No notice line: boards only need a day, and checkout shows the first day you can pick
    const terms = [
        boardPlan(boards) === "deposit" ? "50% deposit holds your date" : null,
        "Delivery or pickup",
    ].filter(Boolean)

    const words = (
        <div className="space-y-3 max-w-3xl">
            <p className="font-serif italic text-lg md:text-xl text-brand-tobacco-deep">
                <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                Order online
            </p>
            <h2 className="font-serif font-medium text-3xl md:text-4xl leading-[1.05] text-brand-heading">
                Charcuterie <em className="italic text-brand-tobacco">boards</em>
            </h2>
            <p className="text-[15px] md:text-base text-foreground/85 leading-relaxed">
                Creamy brie and garlic herb cheese, sharp cheddar, peppered salami and prosciutto, with juicy berries,
                grapes, blood oranges, kiwi, crisp veggies, nuts, berry jam and crackers. I build every one by hand,
                ready to set out.
            </p>
            <div className="space-y-1 text-sm text-muted-foreground">
                <p>{terms.join(" · ")}</p>
                {allergens && <p>Contains {allergens}. Tell me about any allergies at checkout.</p>}
            </div>
            <p>
                <Link
                    href="/boards"
                    className="font-serif italic text-base text-brand-tobacco-deep hover:text-brand-espresso transition-colors"
                >
                    How ordering a board works&nbsp;<span aria-hidden="true">→</span>
                </Link>
            </p>
            <p>
                <a
                    href="#request-a-quote"
                    className="font-serif italic text-base text-brand-tobacco-deep hover:text-brand-espresso transition-colors"
                >
                    Feeding a bigger crowd? Ask me about a grazing&nbsp;spread&nbsp;<span aria-hidden="true">→</span>
                </a>
            </p>
        </div>
    )
    // With a photo (Ash's pick on the Website photos page): the photo next to the
    // words, no taller than they are, and the sizes in a row underneath.
    return (
        <section className="container mx-auto px-4 pb-16 md:pb-20">
            <motion.div id="charcuterie" {...reveal} className="scroll-mt-24 lg:scroll-mt-32 bg-muted rounded-[22px] overflow-hidden">
                <div className={photo ? "grid md:grid-cols-[5fr_6fr]" : ""}>
                    {photo && (
                        <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[280px] bg-brand-latte">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={sized(photo.url, 1000)} alt={photo.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                        </div>
                    )}
                    <div className="p-6 md:p-8 lg:px-10 flex flex-col justify-center">{words}</div>
                </div>
                <div className="px-6 pb-4 md:px-8 md:pb-8 lg:px-10"><BoardSizes boards={boards} /></div>
            </motion.div>
        </section>
    )
}

export default CharcuterieBoards
