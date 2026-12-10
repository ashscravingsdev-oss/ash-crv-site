"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"

const price = (p) => {
    const n = Number(p)
    return `$${n % 1 === 0 ? n : n.toFixed(2)}`
}

// Add-ons: the small things people add to an order (snacks, sweets, shots and
// juices), meaning anything on the menu that isn't a meal
export const isAddOn = (p) => !/^meals?$/i.test(String(p?.category?.name || "").trim())

// Items with a real photo first, so the list doesn't open on placeholders
export const pickSuggestions = (products, count) =>
    [...(products || [])].sort((a, b) => Number(!!b.image_url) - Number(!!a.image_url)).slice(0, count)

/**
 * "You might also like": a short list of rows (photo, name, short description,
 * price) that each open the item. One per row on phones, two side by side on
 * bigger screens. Used on the cart and on an item's page.
 */
const SuggestionList = ({ products, tone = "card", className = "" }) => {
    if (!products?.length) return null
    return (
        <section className={className}>
            <p className="font-serif italic text-lg md:text-xl text-brand-tobacco-deep">
                <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                You might also like
            </p>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {products.map((p) => (
                    <li key={p.id}>
                        <Link
                            href={`/menu/${p.slug}`}
                            className={`group flex items-center gap-3 rounded-xl p-2.5 pr-3 transition-colors ${
                                tone === "card" ? "bg-card border border-border/70 hover:border-primary/40" : "bg-background/70 hover:bg-background"
                            }`}
                        >
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={p.image_url || "/placeholder.svg"}
                                    alt=""
                                    loading="lazy"
                                    onError={(e) => { if (!e.currentTarget.src.endsWith("/placeholder.svg")) e.currentTarget.src = "/placeholder.svg" }}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="font-serif text-lg leading-snug text-brand-espresso group-hover:underline underline-offset-4">{p.name}</p>
                                {p.description && <p className="text-[13px] leading-snug text-muted-foreground line-clamp-1">{p.description}</p>}
                            </div>
                            <span className="shrink-0 font-serif text-lg text-brand-espresso">{price(p.price)}</span>
                            <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default SuggestionList
