"use client";

import { Navigation } from "@/components/nav";
import { Footer } from "@/components/footer";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";

const faqs = [
    {
        category: "Meal Prep & Delivery",
        questions: [
            {
                q: "When do you deliver?",
                a: "I deliver every Tuesday, and you can pick up on Tuesdays too. You'll choose your time window at checkout. Order by Sunday at 8 PM to get your order that Tuesday.",
            },
            {
                q: "Is there a delivery fee? Can I pick up instead?",
                a: "Delivery has a fee based on your address, and you'll see it at checkout before you pay. Pickup is free: choose it at checkout and I'll text you the address.",
            },
            {
                q: "Where do you deliver?",
                a: "In and around Eastvale. Put your address in at checkout and you'll see right away if I can reach you and what delivery costs, before you pay. Pickup in Eastvale is always free.",
            },
            {
                q: "What if I'm not home for delivery?",
                a: "No problem! Message me before your delivery day and tell me where to leave your meals. Just pop them in the fridge as soon as you can.",
            },
            {
                q: "How long do meals stay fresh?",
                a: "Your meals are best within 3 to 4 days in the fridge.",
            },
            {
                q: "How do I reheat my meals?",
                a: "Vent the lid by lifting one corner, then microwave for 2 to 2½ minutes, stirring halfway through. Enjoy within 4 days, and keep it in the fridge until then.\n\nA few dishes need a little extra care:\n• Salmon: heat at 50% power so it stays tender.\n• Burritos: take off the foil first.\n• Sauce cups, tzatziki and salad: take them out before heating.\n\nMy favorite way? The air fryer or my mini oven!",
            },
            {
                q: "Can I make swaps or work around allergies?",
                a: "Yes! No rice, extra veggies, extra protein, just tell me what you like. If you have an allergy, let me know when you order and I'll work around it. Everything is made in my kitchen, so if your allergy is severe, please message me first so we can talk it through.",
            },
            {
                q: "How much do meals cost?",
                a: "Meals are $17 each, or mix and match 5 for $80 or 10 for $160.",
            },
        ],
    },
    {
        category: "Subscriptions",
        questions: [
            {
                q: "How do subscriptions work?",
                a: "Subscriptions are for bundles. Pick a bundle and how often (every week or every 2 weeks), then pick new meals from your account each week before the Sunday cutoff. If you don't pick, I'll repeat your last picks and swap anything that's off the menu for a chef's choice.",
            },
            {
                q: "Can I skip a week?",
                a: "Of course! Skip it from your account before Sunday and you won't be charged that week.",
            },
            {
                q: "How do I stop my subscription?",
                a: "Pause it anytime from your account. No fees and no hard feelings, and it stays paused until you resume. You're always welcome back!",
            },
        ],
    },
    {
        category: "Your Account",
        questions: [
            {
                q: "Do I need an account to order?",
                a: "Only for meal prep: meals, snacks, wellness shots and subscriptions. Cakes, desserts and charcuterie boards don't need one. You just check out with your name, email and phone.",
            },
            {
                q: "What is my account for?",
                a: "It keeps your orders together, so you can see what you ordered, the date and where it stands. If you subscribe, it's also where you pick your meals each week, skip a week, or pause and resume.",
            },
            {
                q: "How do I make an account?",
                a: "Tap Sign in at the top of the page, then Create my account. Fill in your name, email, phone and a password, and you're signed in. It takes about a minute, and it's free.\n\nYou can also just start shopping. I'll ask you at checkout, and your cart stays saved. I'll email you a code to confirm your email too, but you can order without it.",
            },
            {
                q: "I've ordered before. Why can't I sign in?",
                a: "If you checked out without an account, your orders are saved under your email, but you haven't picked a password yet. Tap Sign in, then Forgot password, and I'll email you a code to choose one. Your past orders will be there when you sign in.",
            },
        ],
    },
    {
        category: "Cakes & Desserts",
        questions: [
            {
                q: "How far ahead should I order a cake?",
                a: "At least 1 week ahead, and wedding cakes need at least 6 weeks. The sooner you reach out, the better, so I can save your date.",
            },
            {
                q: "How much are custom cakes?",
                a: "My 6\" cakes start at $125. The final price depends on the size, design, flavors and fillings. I'll send you a quote with a private link to order, no account needed.",
            },
            {
                q: "Do you sell desserts by the dozen?",
                a: "Yes! Cookies, cupcakes, chocolate strawberries and dessert cups, from $44 a dozen with a 2 dozen minimum per flavor, plus 8\" cheesecakes sold whole. I need 10 days' notice. You can order them right on the Cakes & Desserts page or the Menu.",
            },
        ],
    },
    {
        category: "Events & Private Chef",
        questions: [
            {
                q: "How far ahead should I book an event?",
                a: "At least 3 weeks ahead, so I have time to plan your menu and shop for everything.",
            },
            {
                q: "How do I book an event or a private chef night?",
                a: "Fill out the request form on my Events page and I'll get back to you with a custom quote. A 50% deposit holds your date.",
            },
            {
                q: "What's included with a private chef night?",
                a: "I bring all the groceries, cook right in your kitchen and clean up after, so all you have to do is enjoy. I can cook for up to 10 guests, and I'll serve on your plates and dishes.",
            },
            {
                q: "How much is a private chef night?",
                a: "Every dinner is different! Send me a request with your date, how many guests and what you're craving, and I'll put together your quote.",
            },
        ],
    },
    {
        category: "Payments & Cancellations",
        questions: [
            {
                q: "How can I pay?",
                a: "On the website, you pay by card at checkout. For cakes, desserts, events and private chef nights, I take card, Zelle or a payment link, whatever's easiest for you.",
            },
            {
                q: "Do I need to pay a deposit?",
                a: "For cakes, desserts, events and private chef nights, a 50% deposit holds your date. For cakes and desserts you order on the site, the rest is charged automatically to the same card on your date. If anything changes, I'll refund the difference.",
            },
            {
                q: "What if I need to cancel?",
                a: "Meal prep: you can change or cancel anytime before Sunday. After that, I've already shopped for your meals, so I can't refund that week. Cakes, desserts, events and private chef nights: your deposit holds your date and isn't refundable, since I turn other orders away for you. If you cancel at least 7 days before, I'll happily move your deposit to a new date one time. Life happens, so just talk to me!",
            },
        ],
    },
];
const FAQ = () => {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredFaqs = faqs
        .map((category) => ({
            ...category,
            questions: category.questions.filter(
                (q) =>
                    q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    q.a.toLowerCase().includes(searchQuery.toLowerCase())
            ),
        }))
        .filter((category) => category.questions.length > 0);

    return (
        <div className="container mx-auto px-4 pt-8">
            {/* Header */}
            <div className="text-center mb-12">
                <p className="mb-3 font-serif italic text-xl md:text-2xl text-brand-tobacco-deep"><span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>FAQ</p>
                <h1 className="font-serif font-semibold text-5xl md:text-6xl text-brand-heading mb-4">
                    Questions? <em className="italic font-medium text-brand-tobacco">I&apos;ve got you</em>
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                    Everything you might want to know before you order. Can&apos;t find your answer? Just message me.
                </p>

                {/* Search */}
                <div className="relative max-w-md mx-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search questions..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* FAQ Sections */}
            <div className="max-w-3xl mx-auto space-y-12">
                {filteredFaqs.map((category) => (
                    <div key={category.category}>
                        <h2 className="font-serif font-medium text-3xl md:text-4xl text-brand-heading mb-6">{category.category}</h2>
                        <Accordion type="single" collapsible className="space-y-4">
                            {category.questions.map((faq, idx) => (
                                <AccordionItem
                                    key={idx}
                                    value={`${category.category}-${idx}`}
                                    className="border border-border rounded-lg px-6 bg-card"
                                >
                                    <AccordionTrigger className="text-left hover:no-underline">
                                        <span className="font-semibold">{faq.q}</span>
                                    </AccordionTrigger>
                                    <AccordionContent className="text-muted-foreground leading-relaxed whitespace-pre-line">
                                        {faq.a}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                ))}

                {filteredFaqs.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-lg text-muted-foreground">
                            No questions found. Try a different search term.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default FAQ
