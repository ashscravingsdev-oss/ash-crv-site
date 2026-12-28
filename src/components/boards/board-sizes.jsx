"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { Check, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { addToCart, fetchCart } from "@/store/cartSlice"
import { boardIncludes, boardServes, boardSize } from "@/lib/charcuterie"
import { money } from "@/lib/special-orders"

/** One size: name, who it feeds, price, and an Add button. */
const SizeRow = ({ board, stacked, quiet }) => {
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
            if (quiet) return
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
        <li
            className={`flex items-start justify-between gap-4 border-b border-brand-tobacco/15 py-3.5 last:border-b-0 ${
                stacked
                    ? ""
                    : "md:flex-col md:gap-3 md:border-b-0 md:border-l md:border-brand-tobacco/20 md:px-6 md:py-0 md:first:border-l-0 md:first:pl-0 md:last:pr-0"
            }`}
        >
            <div className="min-w-0">
                <p className="font-serif text-2xl leading-tight text-brand-espresso">{size}</p>
                {boardServes(board) && <p className="text-[15px] text-foreground/80">{boardServes(board)}</p>}
                {boardIncludes(board) && (
                    <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{boardIncludes(board)}</p>
                )}
            </div>
            <div className={`flex items-center gap-3 shrink-0 ${stacked ? "" : "md:mt-auto md:w-full md:justify-between"}`}>
                <span className="font-serif text-xl lining-nums text-brand-espresso">{money(board.price)}</span>
                <button
                    type="button"
                    onClick={add}
                    disabled={adding}
                    aria-label={`Add a ${size.toLowerCase()} charcuterie board to your cart`}
                    className="inline-flex items-center justify-center gap-2 h-10 min-w-[4.75rem] px-4 rounded-lg bg-primary text-primary-foreground font-mono text-[13px] uppercase tracking-[0.16em] hover:bg-primary/90 disabled:opacity-60 transition-colors"
                >
                    {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : added ? <Check className="h-4 w-4" /> : "Add"}
                </button>
            </div>
        </li>
    )
}

/**
 * The sizes with their Add buttons. Phones: one under the other. Bigger screens:
 * side by side, or still a list with `stacked`. `quiet` skips the "added" message,
 * for a page that shows its own way to checkout.
 */
const BoardSizes = ({ boards, stacked = false, quiet = false }) => (
    <ul className={`grid border-t border-brand-tobacco/30 ${stacked ? "" : "md:grid-cols-3 md:pt-6"}`}>
        {boards.map((b) => (
            <SizeRow key={b.id} board={b} stacked={stacked} quiet={quiet} />
        ))}
    </ul>
)

export default BoardSizes
