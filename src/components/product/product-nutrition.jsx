import React from 'react'

// Ingredients are saved one per line in the admin; read them as a sentence
const asSentence = (text) =>
    String(text || '')
        .split(/\n+/)
        .map((s) => s.trim().replace(/[,.]$/, ''))
        .filter(Boolean)
        .join(', ')

const Block = ({ label, children }) => (
    <div>
        <p className="font-serif italic text-lg text-brand-tobacco-deep">
            <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
            {label}
        </p>
        <p className="mt-1.5 leading-relaxed text-foreground/85">{children}</p>
    </div>
)

// Only what's filled in shows; nothing shows when both are empty
const ProductNutrition = ({ product }) => {
    const ingredients = asSentence(product.ingredients_text)
    const allergens = String(product.allergens_text || '').trim()
    if (!ingredients && !allergens) return null
    return (
        <div className="grid gap-6 md:grid-cols-2 md:gap-10 mb-12 border-t border-border pt-8">
            {ingredients && <Block label="Ingredients">{ingredients}</Block>}
            {allergens && <Block label="Allergens">{allergens}</Block>}
        </div>
    )
}

export default ProductNutrition
