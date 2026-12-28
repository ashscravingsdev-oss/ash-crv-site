"use client"

import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchProducts } from "@/store/productSlice"
import { isMenuProduct } from "@/lib/special-orders"
import { isTreat } from "@/lib/treats"
import ProductItem from "@/components/menu/product-item"
import { isMeal } from "@/lib/week-meals"
import Link from "next/link";
import { useOrderDays } from "@/lib/use-order-days"

export default function FeaturedProducts() {
    const dispatch = useDispatch()
    const days = useOrderDays()
    const { products, loading, error } = useSelector((state) => state.products)

    useEffect(() => {
        if (products.length === 0) {
            dispatch(fetchProducts({ order_type: 'meal_prep', limit: 100 }))
        }
    }, [dispatch, products.length])

    // Only what's on the menu right now (a product that's turned off never shows),
    // this week's meals first, then anything else to fill the row
    const onMenu = products.filter((p) => p.is_active !== false && isMenuProduct(p) && !isTreat(p))
    const featuredProducts = [...onMenu.filter(isMeal), ...onMenu.filter((p) => !isMeal(p))].slice(0, 3)
    // Show placeholders until the first fetch finishes, instead of flashing "no products"
    const showSkeleton = loading || (products.length === 0 && !error)
    // The meal price line only makes sense while meals are on the menu
    const mealsOn = onMenu.some(isMeal)

    return (
        <section className="container mx-auto px-4 pt-16 md:pt-24 pb-16 md:pb-24">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8 md:mb-10">
                <div className="space-y-2">
                    <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep"><span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>This week’s menu</p>
                    <h2 className="font-serif font-medium text-4xl md:text-5xl text-brand-heading">
                        Fresh <em className="italic text-brand-tobacco">picks</em>
                    </h2>
                    <p className="text-lg text-foreground/80 leading-relaxed max-w-xl">
                        {days
                            ? `${days.closes ? `Order by ${days.closes}, and` : "Order now, and"} I'll cook it fresh for ${days.ready}, delivery or pickup.`
                            : "Order online, and I'll cook it fresh for you, delivery or pickup."}
                    </p>
                </div>
                {!showSkeleton && mealsOn && (
                    <p className="font-serif italic text-lg text-brand-espresso bg-[#F3EADB] border border-brand-tobacco/45 rounded-full px-4 py-1.5">
                        $17 each · 5 for $80 · 10 for $160
                    </p>
                )}
            </div>

            {showSkeleton ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse bg-muted rounded-2xl h-96" />
                    ))}
                </div>
            ) : featuredProducts.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {featuredProducts.map((product) => (
                        <ProductItem key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">This week’s menu is coming soon.</p>
                </div>
            )}

            <div className="text-center mt-10">
                <Link
                    href="/menu"
                    className="inline-flex items-center gap-3 h-12 px-6 rounded-lg border border-primary text-primary font-mono text-[13px] uppercase tracking-[0.16em] hover:bg-primary/5 transition-colors"
                >
                    View full menu <span aria-hidden="true">→</span>
                </Link>
            </div>
        </section>
    )
}
