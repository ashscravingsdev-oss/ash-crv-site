import Link from "next/link"
import { Button } from "@/components/ui/button"
import { withRedirect } from "@/lib/after-login"

/** Meal prep checkout, signed out: why an account is needed, and the two ways in. */
const AccountGate = () => (
    <div className="container mx-auto px-4 pt-10 md:pt-16">
        <div className="mx-auto max-w-xl text-center">
            <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep">
                <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                Before you pay
            </p>
            <h1 className="mt-3 font-serif font-semibold text-4xl md:text-5xl leading-tight text-brand-heading">
                First, your <em className="italic font-medium text-brand-tobacco">account</em>
            </h1>
            <p className="mt-4 text-lg text-foreground/85 leading-relaxed [text-wrap:balance]">
                I keep meal and snack orders in an account, so you can check on yours anytime and, if you subscribe,
                pick your meals, skip a week or pause.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Button asChild size="lg" className="h-12 font-mono text-[13px] uppercase tracking-[0.12em]">
                    <Link href={withRedirect("/register", "/checkout")}>Create my account</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 bg-transparent font-mono text-[13px] uppercase tracking-[0.12em]">
                    <Link href={withRedirect("/login", "/checkout")}>Sign in</Link>
                </Button>
            </div>
            <p className="mt-5 text-muted-foreground [text-wrap:balance]">
                New here? It&apos;s one short form, about a minute. Your cart is saved, and you&apos;ll come right back.
            </p>
        </div>
    </div>
)

export default AccountGate
