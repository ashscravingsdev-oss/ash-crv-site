"use client"

import Link from "next/link"
import { bestSellerRank } from "@/lib/menu-pins"
import { isMenuProduct } from "@/lib/special-orders"
import { TREATS } from "@/lib/treats"

// The whole week's menu as a short list, like a printed menu: names and prices,
// grouped the same way as the menu tabs. Each name opens its page.
const GROUP_ORDER = ["Meals", "Snacks", TREATS, "Sweet Bites", "Juices", "Wellness Shots"]
const GROUP_LABELS = { Meals: "Meal Prep" }
const GROUP_NOTES = { Meals: "Mix and match · 5 for $80 · 10 for $160" }

const money = (n) => {
    const v = Number(n)
    if (!Number.isFinite(v)) return ""
    return `$${v % 1 === 0 ? v : v.toFixed(2)}`
}

export function glanceGroups(products = []) {
    const onMenu = products.filter((p) => p?.is_active !== false && isMenuProduct(p))
    const names = [...new Set(onMenu.map((p) => p.category?.name).filter(Boolean))]
    const rank = (n) => {
        const i = GROUP_ORDER.indexOf(n)
        return i === -1 ? GROUP_ORDER.length : i
    }
    return names
        .sort((a, b) => rank(a) - rank(b))
        .map((name) => ({
            name,
            label: GROUP_LABELS[name] || name,
            note: GROUP_NOTES[name],
            // Best sellers first, then the order Ash has them in
            items: onMenu
                .map((p, i) => ({ p, i }))
                .filter(({ p }) => p.category?.name === name)
                .sort((a, b) => {
                    const ra = bestSellerRank(a.p)
                    const rb = bestSellerRank(b.p)
                    if (ra !== rb) return ra < rb ? -1 : 1
                    return a.i - b.i
                })
                .map(({ p }) => p),
        }))
}

const MenuGlance = ({ products = [], showNotes = true, showDesserts = true, onDesserts, className = "" }) => {
    const groups = glanceGroups(products)
    if (!groups.length) return null

    return (
        <div className={className}>
            <div className="grid gap-x-16 gap-y-8 md:grid-cols-2 max-w-4xl">
                {groups.map((g) => (
                    <div key={g.name}>
                        <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-brand-tobacco">{g.label}</h3>
                        {showNotes && g.note && (
                            <p className="font-serif italic text-base text-foreground/70 mt-1">{g.note}</p>
                        )}
                        <ul className="mt-3 space-y-2">
                            {g.items.map((p) => {
                                const soldOut = p.inventory?.stock_quantity === 0
                                return (
                                    <li key={p.id}>
                                        <Link
                                            href={`/menu/${p.slug}`}
                                            className="group flex items-baseline gap-2 font-serif text-lg md:text-xl leading-snug text-brand-espresso"
                                        >
                                            <span className="group-hover:text-brand-tobacco transition-colors">{p.name}</span>
                                            <span aria-hidden="true" className="flex-1 min-w-4 border-b border-dotted border-brand-tobacco/50 translate-y-[-0.3em]" />
                                            {soldOut ? (
                                                <span className="italic text-base text-muted-foreground whitespace-nowrap">sold out</span>
                                            ) : (
                                                <span className="whitespace-nowrap lining-nums tabular-nums">{money(p.price)}</span>
                                            )}
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                ))}
            </div>

            {showDesserts && (
                <p className="mt-8 text-base md:text-lg text-foreground/80">
                    <span className="font-serif italic text-brand-tobacco">Sweets by the dozen:</span>{" "}
                    cookies, cupcakes, cheesecakes, chocolate strawberries and dessert cups.{" "}
                    {onDesserts ? (
                        <button type="button" onClick={onDesserts} className="underline underline-offset-4 decoration-brand-tobacco/50 hover:text-brand-tobacco whitespace-nowrap">
                            Shop desserts →
                        </button>
                    ) : (
                        <Link href="/menu?tab=desserts" className="underline underline-offset-4 decoration-brand-tobacco/50 hover:text-brand-tobacco whitespace-nowrap">
                            Shop desserts →
                        </Link>
                    )}
                </p>
            )}
        </div>
    )
}

export default MenuGlance
