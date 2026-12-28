"use client"

import { useEffect, useState } from "react"
import { apiRequest } from "@/lib/apiRequest"
import { nextMealPrepDate, prettyMealDate } from "@/lib/meal-prep-dates"

const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1).toLowerCase()

// "20:00:00" -> "8 PM", "20:30:00" -> "8:30 PM"
const clock = (t) => {
    const [h, m] = String(t || "00:00").split(":").map(Number)
    return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`
}

/**
 * What the delivery settings in the admin say right now, in words:
 *   ready:  "Wednesday, December 30" (the next day new orders go out)
 *   short:  "Wed, Dec 30"
 *   closes: "Monday at 8 PM" ("" when there is no cutoff)
 * Returns null when no delivery day is on.
 */
export function orderDays(data, now = new Date()) {
    const cutoff = data?.cutoff_rule?.is_active === false ? null : data?.cutoff_rule || null
    const dates = (data?.rules || [])
        .filter((r) => r.is_active !== false)
        .map((r) => nextMealPrepDate(r.delivery_day, cutoff, now))
        .filter(Boolean)
        .sort()
    if (!dates.length) return null
    return {
        ready: prettyMealDate(dates[0]),
        short: prettyMealDate(dates[0], true),
        closes: cutoff ? `${cap(cutoff.cutoff_day)} at ${clock(cutoff.cutoff_time)}` : "",
    }
}

let request = null

// null until the settings load (or if they can't), so pages show wording with no day in it
export function useOrderDays() {
    const [days, setDays] = useState(null)

    useEffect(() => {
        let on = true
        request ??= apiRequest("/delivery/time-rules", { guestOk: true }).catch(() => {
            request = null
            return null
        })
        request.then((data) => on && data && setDays(orderDays(data)))
        return () => { on = false }
    }, [])

    return days
}
