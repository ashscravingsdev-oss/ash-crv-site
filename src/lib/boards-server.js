import { pickBoards } from "./charcuterie"

// The board sizes, fetched on the server so they show right away even when the
// order server is asleep. null means unknown (the page then loads them itself).
const WAIT_MS = 4000

export async function getBoards() {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL
    if (!base) return null
    try {
        const res = await Promise.race([
            fetch(`${base}/products?order_type=special_order&limit=100`, { next: { revalidate: 3600, tags: ["products"] } }),
            new Promise((_, reject) => setTimeout(() => reject(new Error("The order server took too long")), WAIT_MS)),
        ])
        if (!res.ok) return null
        const data = await res.json()
        if (!Array.isArray(data?.products)) return null
        return pickBoards(data.products).map((b) => ({
            id: b.id, name: b.name, slug: b.slug, description: b.description, price: b.price,
            allergens_text: b.allergens_text, payment_plan: b.payment_plan, lead_time_days: b.lead_time_days,
        }))
    } catch {
        return null
    }
}
