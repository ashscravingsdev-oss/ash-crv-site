/** Shown where this week's meals usually are, while no meals are on the menu */
const MealPrepBreak = ({ className = "", center = false }) => (
    <div className={`${center ? "text-center mx-auto" : ""} max-w-xl ${className}`}>
        <p className="font-serif italic text-lg md:text-xl text-brand-tobacco-deep">
            <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
            Meal prep is on a little break
        </p>
        <p className="mt-1 text-lg leading-relaxed text-foreground/85">
            I&apos;ll be back soon with a new menu! Snacks and sweets are still here, and cakes, desserts and events
            are open as always.
        </p>
    </div>
)

export default MealPrepBreak
