'use client'
import React from 'react'
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { SpotImg, useSpot } from "@/components/site-photos"
import { boardPhoto } from "@/lib/charcuterie"
import { NYE } from "@/lib/nye-boards"
import { sized } from "@/lib/site-photos"
import { useNye } from "@/lib/use-nye"
import WeekMeals from "@/components/menu/week-meals"
import MealPrepBreak from "@/components/menu/meal-prep-break"

/** The little card on the big photo: charcuterie boards, with the New Year's Eve wording while it's on */
const BoardsCard = ({ nye }) => {
    const nyeNow = useNye(nye)
    const photo = boardPhoto(useSpot("events.charcuterie")[0], "square")
    return (
        <Link
            href="/boards"
            className="absolute left-0 sm:-left-6 bottom-0 w-[270px] flex items-center gap-3 bg-background p-3 shadow-xl [clip-path:polygon(14px_0,calc(100%-14px)_0,100%_14px,100%_calc(100%-14px),calc(100%-14px)_100%,14px_100%,0_calc(100%-14px),0_14px)]"
        >
            {photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sized(photo.url, 300)} alt="" className="w-[76px] h-[76px] rounded-lg object-cover shrink-0" />
            )}
            <span className="flex flex-col">
                <span className="font-serif italic text-base text-brand-tobacco-deep"><span aria-hidden="true" className="not-italic text-brand-matcha text-[0.6em] align-[0.15em] mr-1.5">■</span>{nyeNow ? "For New Year\u2019s Eve" : "Ready to set out"}</span>
                <span className="font-serif text-xl font-semibold leading-tight text-brand-espresso">Charcuterie Boards</span>
                <span className="text-sm font-medium text-brand-espresso border-b border-dashed border-brand-tobacco self-start">{nyeNow ? `Order by ${NYE.orderBy}` : "Pick your size"} →</span>
            </span>
        </Link>
    )
}

// boards: false when no board sizes are on in the admin, so the card hides
const HeroSection = ({ meals = [], boards = true, nye = false }) => {
    // null means the menu couldn't be read, so the everyday wording stays
    const mealsOff = Array.isArray(meals) && meals.length === 0
    return (
        <section className="container mx-auto px-4 pt-10 pb-16 md:pt-14 md:pb-24">
            <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center md:items-start">
                <motion.div
                    className="space-y-6"
                    initial="initial"
                    animate="animate"
                    variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
                >
                    <motion.p
                        variants={fadeUp}
                        className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep"
                    >
                        <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                        {mealsOff ? "Made from scratch in Eastvale" : "Fresh meal prep, delivered weekly"}
                    </motion.p>

                    <motion.h1
                        variants={fadeUp}
                        className="font-serif font-semibold text-[3.25rem] leading-[0.98] sm:text-6xl lg:text-7xl xl:text-[5.5rem] text-brand-heading text-balance"
                    >
                        What are you <em className="italic font-medium text-brand-tobacco">craving?</em>
                    </motion.h1>

                    <motion.p
                        variants={fadeUp}
                        className="text-lg md:text-xl text-foreground/85 leading-relaxed max-w-xl"
                    >
                        {mealsOff
                            ? "Snacks, sweets, custom cakes, desserts, events and private chef nights,"
                            : "Homemade meal prep delivered every week, plus custom cakes, desserts, events and private chef nights,"}{" "}
                        <span className="border-b-2 border-dashed border-brand-tobacco">made fresh, with love</span>.
                    </motion.p>

                    {/* meals is null when the menu couldn't be read, so nothing shows then */}
                    {meals?.length > 0 ? (
                        <motion.div variants={fadeUp}>
                            <WeekMeals meals={meals} />
                        </motion.div>
                    ) : (
                        Array.isArray(meals) && (
                            <motion.div variants={fadeUp}>
                                <MealPrepBreak />
                            </motion.div>
                        )
                    )}

                    <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Link
                            href="/menu"
                            className="inline-flex items-center justify-center gap-3 h-12 px-6 rounded-lg bg-primary text-primary-foreground font-mono text-[13px] uppercase tracking-[0.16em] hover:bg-primary/90 transition-colors"
                        >
                            {Array.isArray(meals) && meals.length === 0 ? "See the menu" : "Order meal prep"} <span aria-hidden="true">→</span>
                        </Link>
                        <Link
                            href="/custom-cakes"
                            className="inline-flex items-center justify-center gap-3 h-12 px-6 rounded-lg border border-primary text-primary font-mono text-[13px] uppercase tracking-[0.16em] hover:bg-primary/5 transition-colors"
                        >
                            Request a cake <span aria-hidden="true">→</span>
                        </Link>
                    </motion.div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="relative pb-10"
                >
                    <div className="aspect-[10/9] rounded-[18px] overflow-hidden bg-muted">
                        <SpotImg spot="home.hero" className="w-full h-full object-cover" />
                    </div>

                    {/* Hidden while meal prep is on a break */}
                    {!(Array.isArray(meals) && meals.length === 0) && (
                        <p className="absolute top-4 right-4 rounded-full bg-[#F3EADB] border border-brand-tobacco/45 px-4 py-1.5 font-serif italic text-base sm:text-lg text-brand-espresso shadow-md">
                            $17 a meal · 10 for $160
                        </p>
                    )}

                    {boards && <BoardsCard nye={nye} />}
                </motion.div>
            </div>
        </section>
    )
}

export default HeroSection
