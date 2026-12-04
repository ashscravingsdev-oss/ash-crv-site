import { isMenuProduct } from "./special-orders"

// The meals (entrées) on the menu right now, in the order Ash has them. They're
// the products in the "Meals" category, and they change week to week.
export const MEALS = "Meals"

export const isMeal = (p) =>
    !!p && p.is_active !== false && isMenuProduct(p) &&
    String(p.category?.name || "").trim().toLowerCase() === MEALS.toLowerCase()

export const pickWeekMeals = (products = []) =>
    products.filter(isMeal).map((p) => ({ id: p.id, name: p.name, slug: p.slug }))
