import Link from "next/link"

/** A short list of this week's meals, each opening its page */
const WeekMeals = ({ meals = [], className = "" }) => {
    if (!meals.length) return null

    return (
        <div className={className}>
            <p className="font-serif italic text-lg md:text-xl text-brand-tobacco-deep">
                <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                This week&apos;s meals
            </p>
            <ul className="mt-1 font-serif text-xl md:text-2xl leading-snug text-brand-espresso">
                {meals.map((m) => (
                    <li key={m.id || m.slug}>
                        <Link href={`/menu/${m.slug}`} className="hover:text-brand-tobacco transition-colors">{m.name}</Link>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default WeekMeals
