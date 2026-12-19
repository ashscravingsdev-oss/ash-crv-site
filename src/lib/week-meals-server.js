import { pickWeekMeals } from "./week-meals"

// This week's meals, fetched on the server for the top of the home page, so they
// show right away. Same rules as the photos: while building, an order server
// that's asleep just means no list; after that, fail the refresh so Next keeps
// serving the last good page and tries again on the next visit.
const WAIT_MS = 4000

const building = () => process.env.NEXT_PHASE === "phase-production-build"

export async function getWeekMeals() {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL
    if (!base) return null
    try {
        const res = await Promise.race([
            fetch(`${base}/products?order_type=meal_prep&limit=100`, { next: { revalidate: 3600, tags: ["products"] } }),
            new Promise((_, reject) => setTimeout(() => reject(new Error("The order server took too long")), WAIT_MS)),
        ])
        if (!res.ok) throw new Error(`The order server answered ${res.status}`)
        const data = await res.json()
        if (!Array.isArray(data?.products)) throw new Error("Unexpected answer")
        return pickWeekMeals(data.products)
    } catch (err) {
        // null: unknown (not "no meals"), so the home page doesn't say meal prep is on a break
        if (building()) return null
        throw err
    }
}
