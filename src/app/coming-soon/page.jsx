import Newsletter from "@/components/home/newsletter"
import LaunchCountdown from "@/components/launch-countdown"
import WithSitePhotos from "@/components/with-site-photos"
import { SpotImg } from "@/components/site-photos"

export const metadata = {
    title: "Ash's Cravings | Opening Tuesday, December 1",
    description:
        "Homemade meal prep, custom cakes and desserts in Eastvale, CA. My new website opens Tuesday, December 1. Join the list to be the first to know.",
}

// Three little arch-shaped photos, using the same pictures as the Home
// "Pick your craving" tiles (so they follow Ash's picks on Website photos)
const peeks = [
    { i: 0, label: "Meal prep" },
    { i: 1, label: "Cakes & desserts" },
    { i: 2, label: "Events" },
]

export default function ComingSoon() {
    return (
        <WithSitePhotos>
            <main className="min-h-screen flex flex-col bg-background">
                <div className="flex-1 flex flex-col items-center px-4 pt-12 md:pt-16 pb-14 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/brand/logo-header-600w.png"
                        alt="Ash's Cravings"
                        width={600}
                        height={393}
                        className="h-20 md:h-24 w-auto mb-8"
                    />
                    <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco">
                        <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                        Almost ready
                    </p>
                    <h1 className="mt-3 font-serif font-semibold text-[2.75rem] leading-[1.02] sm:text-6xl md:text-7xl text-brand-heading text-balance max-w-3xl">
                        Something sweet is coming <em className="italic font-medium text-brand-tobacco">Tuesday, December 1</em>
                    </h1>
                    <LaunchCountdown className="mt-6" />

                    <ul className="mt-10 md:mt-12 grid grid-cols-3 gap-3 sm:gap-6 w-full max-w-2xl" aria-label="A peek at what's coming">
                        {peeks.map((p) => (
                            <li key={p.label}>
                                <div
                                    className="aspect-[3/4] overflow-hidden bg-muted"
                                    style={{ borderRadius: "50% 50% 16px 16px / 37.5% 37.5% 16px 16px" }}
                                >
                                    <SpotImg spot="home.cravings" i={p.i} px={700} className="w-full h-full object-cover" />
                                </div>
                                <p className="mt-2.5 font-serif italic text-base sm:text-lg text-brand-tobacco">{p.label}</p>
                            </li>
                        ))}
                    </ul>

                    <p className="mt-8 text-lg md:text-xl text-foreground/85 max-w-xl leading-relaxed">
                        I&apos;ve been cooking up a brand new home for my meal prep, cakes and desserts. I can&apos;t
                        wait to show you!
                    </p>
                    <a
                        href="https://www.instagram.com/ashscravings"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 font-serif italic text-lg text-brand-espresso border-b border-dashed border-brand-tobacco pb-0.5"
                    >
                        Follow along on Instagram @ashscravings →
                    </a>
                </div>
                <Newsletter source="coming-soon" />
            </main>
        </WithSitePhotos>
    )
}
