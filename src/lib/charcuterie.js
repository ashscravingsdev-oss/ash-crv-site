// Charcuterie boards: one item per size ("Charcuterie Board · Small"), ordered
// ahead for a day like the desserts. They're on /boards and the Events page.
export const BOARDS_CATEGORY = "Charcuterie Boards"

export const isBoard = (p) =>
    String(p?.category?.name || "").toLowerCase() === BOARDS_CATEGORY.toLowerCase() ||
    /^charcuterie-board/.test(String(p?.slug || ""))

// "Charcuterie Board · Medium" → "Medium"
export const boardSize = (p) => {
    const name = String(p?.name || "")
    const i = name.lastIndexOf(" · ")
    return i === -1 ? name : name.slice(i + 3)
}

// The item's description in the admin: "Serves 12–15 · 4 cheeses, 2 meats, ..."
// → who it feeds, and what's on it
const descParts = (p) => {
    const text = String(p?.description || "").trim()
    const i = text.indexOf(" · ")
    return i === -1 ? [text, ""] : [text.slice(0, i).trim(), text.slice(i + 3).trim()]
}
export const boardServes = (p) => descParts(p)[0]
export const boardIncludes = (p) => descParts(p)[1]

// Every allergen across the sizes, from the items' allergens in the admin:
// "Milk, wheat, soy, tree nuts, sesame" → "milk, wheat, soy, tree nuts and sesame"
export const boardAllergens = (boards) => {
    const seen = new Map()
    for (const b of boards || []) {
        for (const raw of String(b?.allergens_text || "").split(/,|\band\b/i)) {
            const a = raw.trim().replace(/\.$/, "")
            if (a && !seen.has(a.toLowerCase())) seen.set(a.toLowerCase(), a.toLowerCase())
        }
    }
    const list = [...seen.values()]
    if (list.length < 2) return list.join("")
    return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`
}

/** The sizes that are on, smallest first, from a list of products */
export const pickBoards = (products = []) =>
    products
        .filter((p) => p.is_active && p.visibility !== "private" && p.order_type === "special_order" && isBoard(p))
        .sort((a, b) => Number(a.price) - Number(b.price))

// How the boards are paid for, from their payment plans in the admin:
// "deposit", "full", or "mixed" when the sizes differ
export const boardPlan = (boards = []) => {
    const deposits = boards.filter((b) => b.payment_plan === "deposit").length
    return deposits === 0 ? "full" : deposits === boards.length ? "deposit" : "mixed"
}

// Closer crops of the built-in board photo for the spots that aren't 4:3.
// A photo picked in the admin is used as it is.
const BUILT_IN = "/gallery/charcuterie/board-01.jpg"
export const boardPhoto = (photo, crop) =>
    photo?.url === BUILT_IN ? { ...photo, url: BUILT_IN.replace(".jpg", `-${crop}.jpg`) } : photo
