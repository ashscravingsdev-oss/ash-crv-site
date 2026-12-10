
import React from 'react'

const ProductInfo = ({ product }) => {
    const n = product.nutrition_info || {}
    // Only show nutrition when Ash has filled it in (many items are still all zeros)
    const hasNutrition = Number(n.calories) > 0

    return (
        <>
            <div>
                {product.category?.name && (
                    <p className="mb-2 font-serif italic text-lg text-brand-tobacco-deep">
                        <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                        {product.category.name}
                    </p>
                )}
                <h1 className="font-serif text-4xl font-medium mb-3 text-balance text-brand-heading">{product.name}</h1>
                <p className="text-lg text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            {hasNutrition && (
                <div>
                    <p className="font-serif italic text-lg text-brand-tobacco-deep">
                        <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                        Per serving
                    </p>
                    <dl className="mt-3 grid grid-cols-4 border-y border-border">
                        {[
                            ["Calories", n.calories],
                            ["Protein", `${n.protein ?? 0}g`],
                            ["Carbs", `${n.carbs ?? 0}g`],
                            ["Fat", `${n.fat ?? 0}g`],
                        ].map(([label, value], i) => (
                            <div key={label} className={`py-3 text-center ${i ? "border-l border-border" : ""}`}>
                                <dd className="font-serif text-2xl text-brand-espresso">{value}</dd>
                                <dt className="text-[13px] text-muted-foreground">{label}</dt>
                            </div>
                        ))}
                    </dl>
                </div>
            )}

        </>
    )
}

export default ProductInfo
