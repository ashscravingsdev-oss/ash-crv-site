"use client"

import React, { useEffect, useState } from 'react'
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Minus, Plus, ShoppingCart, LoaderCircle, Check, ShoppingBag } from "lucide-react"
import SuggestionList, { isAddOn, pickSuggestions } from "@/components/shared/suggestion-list"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { isMenuProduct } from "@/lib/special-orders"
import { isBoard } from "@/lib/charcuterie"
import ProductImages from './product-images'
import ProductNutrition from './product-nutrition'
import ProductInfo from './product-info'
import ReheatCard from './reheat-card'
import { fetchProductBySlug, fetchProducts } from '@/store/productSlice'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart, updateCartItem, fetchCart } from '@/store/cartSlice'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

const Product = ({ slug }) => {
    const dispatch = useDispatch()
    const router = useRouter()
    const {
        product,
        products,
        loading: productLoading
    } = useSelector((state) => state.products)

    const { cart, itemLoading } = useSelector((state) => state.cart)

    const [quantity, setQuantity] = useState(1)
    const [selectedAddons, setSelectedAddons] = useState([])
    const [isAdding, setIsAdding] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)
    const [tried, setTried] = useState(false)

    // Find if product is already in cart
    const cartItem = cart?.items?.find(item =>
        item.product_id === product?.id && item.product_id !== null
    )
    const isInCart = !!cartItem

    // Initialize selected addons from cart if product exists
    useEffect(() => {
        if (cartItem?.addon_ids) {
            setSelectedAddons(cartItem.addon_ids)
        }
    }, [cartItem])

    // Initialize quantity from cart if product exists
    useEffect(() => {
        if (cartItem?.quantity) {
            setQuantity(cartItem.quantity)
        }
    }, [cartItem])

    useEffect(() => {
        if (slug) {
            setTried(false)
            dispatch(fetchProductBySlug(slug)).finally(() => setTried(true))
        }
    }, [dispatch, slug])

    // The page's title and link details come from the server (app/menu/[slug]/page.jsx).
    // This keeps the tab's title right if the page first loaded with the general one.
    useEffect(() => {
        if (product?.name && product?.slug === slug) document.title = `${product.name} - Ash's Cravings`
    }, [product?.name, product?.slug, slug])

    useEffect(() => {
        dispatch(fetchProducts({ status: 'active', order_type: 'meal_prep', limit: 100 }))
    }, [dispatch])

    // Dessert flavors are ordered by the dozen from the Desserts shop, and
    // charcuterie boards by size on the Boards page
    useEffect(() => {
        if (product?.slug === slug && product?.order_type === 'special_order') {
            router.replace(isBoard(product) ? '/boards' : '/menu?tab=desserts')
        }
    }, [product, slug, router])

    // Fetch cart on mount
    useEffect(() => {
        const getSessionId = () => {
            let sessionId = localStorage.getItem('session_id')
            if (!sessionId) {
                sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
                localStorage.setItem('session_id', sessionId)
            }
            return sessionId
        }

        const token = localStorage.getItem('token')
        const params = token ? {} : { session_id: getSessionId() }
        dispatch(fetchCart(params))
    }, [dispatch])

    const handleAddonToggle = (addonId) => {
        setSelectedAddons((prev) =>
            prev.includes(addonId)
                ? prev.filter((id) => id !== addonId)
                : [...prev, addonId]
        )
    }

    const getTotalPrice = () => {
        if (!product) return "0.00"

        let total = product.price * quantity
        selectedAddons.forEach((addonId) => {
            const addon = product.addons?.find((a) => a.id === addonId)
            if (addon) total += addon.price * quantity
        })
        return total.toFixed(2)
    }

    const handleAddToCart = async () => {
        if (!product) return

        setIsAdding(true)

        try {
            // The cart may still be loading on a slow phone, so fetch it before adding
            const cartId = cart?.id || (await dispatch(fetchCart()).unwrap())?.id
            await dispatch(addToCart({
                cart_id: cartId,
                product_id: product.id,
                addon_ids: selectedAddons,
                quantity: quantity
            })).unwrap()

            setShowSuccess(true)

            setTimeout(() => {
                setShowSuccess(false)
            }, 2000)

        } catch (error) {
            console.error("Failed to add to cart:", error)
            toast.error(typeof error === "string" ? error : error?.message || "I couldn't add that. Please try again.")
        } finally {
            setIsAdding(false)
        }
    }

    const handleUpdateCart = async () => {
        if (!cartItem) return

        setIsAdding(true)

        try {
            await dispatch(updateCartItem({
                id: cartItem.id,
                updateData: {
                    quantity: quantity,
                    addon_ids: selectedAddons
                }
            })).unwrap()

            // toast.success("Cart updated successfully!")
            setShowSuccess(true)

            setTimeout(() => {
                setShowSuccess(false)
            }, 2000)

        } catch (error) {
            console.error("Failed to update cart:", error)
            toast.error(typeof error === "string" ? error : error?.message || "I couldn't update that. Please try again.")
        } finally {
            setIsAdding(false)
        }
    }

    const relatedProducts = products
        ? products.filter(p => p.id !== product?.id && p.is_active && isMenuProduct(p) && isAddOn(p))
        : []

    if (productLoading || (!product && !tried)) {
        return (
            <div className="flex justify-center items-center h-64">
                <LoaderCircle className="w-12 h-12 text-primary animate-spin" />
            </div>
        )
    }

    if (!product) {
        return (
            <div className="container mx-auto px-4 py-16 text-center">
                <h2 className="text-2xl font-bold mb-4">This one isn&apos;t on the menu right now</h2>
                <Button asChild>
                    <Link href="/menu">See what&apos;s on the menu</Link>
                </Button>
            </div>
        )
    }

    return (
        <>
            <div className="container mx-auto px-4 py-8">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                    <Link href="/" className="hover:text-foreground">
                        Home
                    </Link>
                    <span>/</span>
                    <Link href="/menu" className="hover:text-foreground">
                        Menu
                    </Link>
                    <span>/</span>
                    <span className="text-foreground">{product.name}</span>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 mb-16">
                    <ProductImages product={product} />

                    <div className="space-y-6">
                        <ProductInfo product={product} />

                        {/* In Cart Indicator */}
                        {isInCart && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-green-500/10 border border-green-500/20 rounded-lg p-3"
                            >
                                <div className="flex items-center gap-2 text-green-600">
                                    <ShoppingBag className="h-5 w-5" />
                                    <span className="font-medium">
                                        Already in cart (Quantity: {cartItem.quantity})
                                    </span>
                                </div>
                            </motion.div>
                        )}

                        {/* Add-ons */}
                        {product.addons && product.addons.length > 0 && (
                            <div>
                                <h3 className="font-semibold mb-3">Customize Your Meal</h3>
                                <p className="text-sm text-muted-foreground mb-3">
                                    Select add-ons to enhance your meal
                                </p>
                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                                    {product.addons.map((addon) => {
                                        const isSelected = selectedAddons.includes(addon.id)
                                        return (
                                            <motion.div
                                                key={addon.id}
                                                className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-all ${isSelected
                                                    ? 'border-primary bg-primary/5'
                                                    : 'border-border hover:border-primary/50'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3 flex-1">
                                                    <Checkbox
                                                        id={addon.id}
                                                        checked={isSelected}
                                                        onCheckedChange={() => handleAddonToggle(addon.id)}
                                                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                                    />
                                                    <Label
                                                        htmlFor={addon.id}
                                                        className="cursor-pointer flex-1"
                                                    >
                                                        <div>
                                                            <span className="font-medium">{addon.name}</span>
                                                            {addon.description && (
                                                                <p className="text-xs text-muted-foreground mt-1">
                                                                    {addon.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </Label>
                                                </div>
                                                <span className="font-semibold text-primary whitespace-nowrap ml-4">
                                                    +${addon.price}
                                                </span>
                                            </motion.div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        <Separator />

                        {/* Quantity and Price */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <span className="font-medium">Quantity</span>
                                <div className="flex items-center border border-border rounded-lg">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        disabled={quantity <= 1 || isAdding}
                                        className="hover:bg-transparent"
                                    >
                                        <Minus className="h-4 w-4" />
                                    </Button>
                                    <span className="w-12 text-center font-semibold">{quantity}</span>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setQuantity(quantity + 1)}
                                        disabled={isAdding}
                                        className="hover:bg-transparent"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>

                                {/* Selected Addons Count */}
                                {selectedAddons.length > 0 && (
                                    <span className="text-sm text-muted-foreground">
                                        +{selectedAddons.length} add-on(s)
                                    </span>
                                )}
                            </div>

                            {/* Price: the breakdown only shows when add-ons are picked */}
                            <div className="space-y-1.5">
                                {selectedAddons.length > 0 && (
                                    <>
                                        <div className="flex justify-between text-sm text-muted-foreground">
                                            <span>{product.name} × {quantity}</span>
                                            <span>${(product.price * quantity).toFixed(2)}</span>
                                        </div>
                                        {selectedAddons.map(addonId => {
                                            const addon = product.addons?.find(a => a.id === addonId)
                                            if (!addon) return null
                                            return (
                                                <div key={addonId} className="flex justify-between text-sm text-muted-foreground">
                                                    <span>+ {addon.name} × {quantity}</span>
                                                    <span>+${(addon.price * quantity).toFixed(2)}</span>
                                                </div>
                                            )
                                        })}
                                    </>
                                )}
                                <div className="flex items-baseline justify-between font-serif text-brand-espresso">
                                    <span className="text-2xl font-medium">Total</span>
                                    <span className="text-3xl font-medium">${getTotalPrice()}</span>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="flex-1"
                                >
                                    <Button
                                        size="lg"
                                        className={`
                        w-full relative h-12 font-mono text-[13px] uppercase tracking-[0.12em]
                         ${showSuccess ? 'bg-green-600 hover:bg-green-700' : ''}
                         `}
                                        onClick={isInCart ? handleUpdateCart : handleAddToCart}
                                        disabled={isAdding || showSuccess || itemLoading}
                                    >
                                        {isAdding ? (
                                            <>
                                                <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
                                                {isInCart ? 'Updating...' : 'Adding...'}
                                            </>
                                        ) : showSuccess ? (
                                            <>
                                                <Check className="mr-2 h-5 w-5" />
                                                Added!
                                            </>
                                        ) : isInCart ? (
                                            <>
                                                <ShoppingBag className="mr-2 h-5 w-5" />
                                                Update Cart
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingCart className="mr-2 h-5 w-5" />
                                                Add to Cart
                                            </>
                                        )}
                                    </Button>
                                </motion.div>
                            </div>

                        </div>
                    </div>
                </div>

                {/* How to reheat (meals only) */}
                <ReheatCard product={product} />

                {/* Ingredients & Allergens */}
                <ProductNutrition product={product} />

                {/* Other things from the menu */}
                <SuggestionList products={pickSuggestions(relatedProducts, 4)} className="mt-12 mb-4" />
            </div >
        </>
    )
}

export default Product