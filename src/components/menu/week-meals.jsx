import { Fragment } from "react"
import Link from "next/link"

/** A short line with this week's meals, each opening its page */
const WeekMeals = ({ meals = [], className = "" }) => {
    if (!meals.length) return null

    return (
        <div className={className}>
            <p className="font-serif italic text-lg md:text-xl text-brand-tobacco">
                <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                This week&apos;s meals
            </p>
            <p className="font-serif text-xl md:text-2xl leading-snug text-brand-espresso mt-1">
                {meals.map((m, i) => (
                    <Fragment key={m.id || m.slug}>
                        <span className="whitespace-nowrap">
                            <Link href={`/menu/${m.slug}`} className="hover:text-brand-tobacco transition-colors">{m.name}</Link>
                            {i < meals.length - 1 && <span aria-hidden="true" className="text-brand-tobacco mx-2">·</span>}
                        </span>
                        {i < meals.length - 1 && " "}
                    </Fragment>
                ))}
            </p>
        </div>
    )
}

export default WeekMeals
