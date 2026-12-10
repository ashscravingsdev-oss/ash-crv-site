import Newsletter from "@/components/home/newsletter"
import LaunchCountdown from "@/components/launch-countdown"

export const metadata = {
    title: "Ash's Cravings | Opening Tuesday, December 1",
    description:
        "Homemade meal prep, custom cakes and desserts in Eastvale, CA. My new website opens Tuesday, December 1. Join the list to be the first to know.",
}

export default function ComingSoon() {
    return (
        <main className="min-h-screen flex flex-col bg-background">
            <div className="flex-1 flex flex-col items-center justify-center px-4 pt-12 md:pt-16 pb-14 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/brand/logo-header-600w.png"
                    alt="Ash's Cravings"
                    width={600}
                    height={393}
                    className="h-20 md:h-24 w-auto mb-8"
                />
                <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep">
                    <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                    Almost ready
                </p>
                <h1 className="mt-3 font-serif font-semibold text-[2.75rem] leading-[1.02] sm:text-6xl md:text-7xl text-brand-heading text-balance max-w-3xl">
                    Something sweet is coming <em className="italic font-medium text-brand-tobacco">Tuesday, December 1</em>
                </h1>
                <LaunchCountdown className="mt-6" />
                <a
                    href="https://www.instagram.com/ashscravings"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 font-serif italic text-lg text-brand-espresso border-b border-dashed border-brand-tobacco pb-0.5"
                >
                    Follow along on Instagram @ashscravings →
                </a>
            </div>
            <Newsletter source="coming-soon" />
        </main>
    )
}
