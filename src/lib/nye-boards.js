// New Year's Eve boards: every date in one place. Until `closes`, the home page and
// /boards say New Year's Eve; after that they go back to the everyday wording by
// themselves, and checkout stops offering `days` for an order with a board.
export const NYE = {
    closes: "2026-12-29T17:00:00-08:00", // 5 PM Pacific
    orderBy: "Tue, Dec 29",
    orderByTime: "5 PM",
    days: ["2026-12-30", "2026-12-31"],
    daysText: "Dec 30 or 31",
}

export const nyeOpen = (now = Date.now()) => now < Date.parse(NYE.closes)

// The first day a board can go out, given the first day its notice allows ('YYYY-MM-DD')
export const firstBoardDay = (earliest, now = Date.now()) => {
    if (nyeOpen(now) || !NYE.days.includes(earliest)) return earliest
    const d = new Date(`${NYE.days[NYE.days.length - 1]}T12:00:00Z`)
    d.setUTCDate(d.getUTCDate() + 1)
    return d.toISOString().slice(0, 10)
}
