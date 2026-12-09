"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { motion } from "framer-motion"
import { Check, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { addToCart, fetchCart } from "@/store/cartSlice"
import { boardAllergens, boardIncludes, boardServes, boardSize, useBoards } from "@/lib/charcuterie"
import { money } from "@/lib/special-orders"
import { sized } from "@/lib/site-photos"
import { useSpot } from "@/components/site-photos"

const reveal = {
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.35 },
}

/** One size: name, who it feeds, price, and an Add button. */
const SizeRow = ({ board }) => {
    const dispatch = useDispatch()
    const router = useRouter()
    const { cart } = useSelector((state) => state.cart)
    const [adding, setAdding] = useState(false)
    const [added, setAdded] = useState(false)
    const size = boardSize(board)

    const add = async () => {
        setAdding(true)
        try {
            let cartId = cart?.id
            if (!cartId) cartId = (await dispatch(fetchCart()).unwrap())?.id
            await dispatch(addToCart({ cart_id: cartId, product_id: board.id, quantity: 1 })).unwrap()
            await dispatch(fetchCart())
            setAdded(true)
            setTimeout(() => setAdded(false), 2500)
            toast.success(`${size} charcuterie board added`, {
                action: { label: "View cart", onClick: () => router.push("/cart") },
            })
        } catch (err) {
            toast.error(typeof err === "string" ? err : err?.message || "Couldn't add that. Please try again.")
        } finally {
            setAdding(false)
        }
    }

    return (
        <li className="flex items-center justify-between gap-4 border-b border-brand-tobacco/15 py-4">
            <div className="min-w-0">
                <p className="font-serif text-[1.75rem] leading-tight text-brand-espresso">{size}</p>
                {boardServes(board) && <p className="text-[15px] text-foreground/80">{boardServes(board)}</p>}
                {boardIncludes(board) && (
                    <p className="mt-1 text-sm leading-snug text-muted-foreground">{boardIncludes(board)}</p>
                )}
            </div>
            <div className="flex items-center gap-4 shrink-0 self-start pt-1">
                <span className="font-serif text-2xl text-brand-espresso">{money(board.price)}</span>
                <button
                    type="button"
                    onClick={add}
                    disabled={adding}
                    aria-label={`Add a ${size.toLowerCase()} charcuterie board to your cart`}
                    className="inline-flex items-center justify-center gap-2 h-11 min-w-[5.5rem] px-4 rounded-lg bg-primary text-primary-foreground font-mono text-xs uppercase tracking-[0.18em] hover:bg-primary/90 disabled:opacity-60 transition-colors"
                >
                    {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : added ? <Check className="h-4 w-4" /> : "Add"}
                </button>
            </div>
        </li>
    )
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

    const notice = Math.max(0, ...boards.map((b) => parseInt(b.lead_time_days, 10) || 0))
    const allergens = boardAllergens(boards)
    const deposit = boards.some((b) => b.payment_plan === "deposit")
    const terms = [
        notice ? `${notice} days’ notice` : null,
        deposit ? "50% deposit holds your date" : null,
        "Delivery or pickup",
    ].filter(Boolean)

    const words = (
        <div className="space-y-4">
            <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco">
                <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                Order online
            </p>
            <h2 className="font-serif font-medium text-4xl md:text-5xl leading-[1.05] text-brand-heading">
                Charcuterie <em className="italic text-brand-tobacco">boards</em>
            </h2>
            <p className="text-foreground/85 leading-relaxed">
                Creamy brie and garlic herb cheese, sharp cheddar, peppered salami and prosciutto, with juicy berries,
                grapes, blood oranges, kiwi, crisp veggies, nuts, berry jam and crackers. I build every one by hand,
                ready to set out.
            </p>
        </div>
    )
    const sizes = (
        <div>
            <ul className="border-t border-brand-tobacco/30">
                {boards.map((b) => (
                    <SizeRow key={b.id} board={b} />
                ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">{terms.join(" · ")}</p>
            {allergens && (
                <p className="mt-1.5 text-sm text-muted-foreground">
                    Contains {allergens}. Tell me about any allergies at checkout.
                </p>
            )}
            <p className="mt-3">
                <a
                    href="#request-a-quote"
                    className="font-serif italic text-[17px] text-brand-tobacco hover:text-brand-espresso transition-colors"
                >
                    Feeding a bigger crowd? Ask me about a grazing&nbsp;spread&nbsp;<span aria-hidden="true">→</span>
                </a>
            </p>
        </div>
    )

    // With a photo (Ash's pick on the Website photos page): photo on one side,
    // everything else on the other. Without one: the words, then the sizes.
    return (
        <section className="container mx-auto px-4 pb-16 md:pb-20">
        <motion.div id="charcuterie" {...reveal} className="scroll-mt-24 lg:scroll-mt-32">
            {photo ? (
                <div className="grid md:grid-cols-2 bg-muted rounded-[22px] overflow-hidden">
                    <div className="aspect-[4/3] md:aspect-auto md:min-h-[420px] bg-brand-latte">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={sized(photo.url, 1200)} alt={photo.alt} loading="lazy" className="w-full h-full object-cover" />
                    </div>
                    <div className="p-6 md:p-10 lg:p-12 flex flex-col justify-center space-y-6">
                        {words}
                        {sizes}
                    </div>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-center bg-muted rounded-[22px] p-6 md:p-10 lg:p-12">
                    {words}
                    {sizes}
                </div>
            )}
        </motion.div>
        </section>
    )
}

export default CharcuterieBoards
