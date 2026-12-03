"use client"

// Optional tip at checkout. `value` is a string ("0", "2", ...) so the choice stays selected.
export const TIP_OPTIONS = [
    { value: "0", label: "No tip" },
    { value: "2", label: "$2" },
    { value: "5", label: "$5" },
    { value: "10", label: "$10" },
    { value: "15", label: "$15" },
]

const TipChoice = ({ value, onChange, label = "Add a tip", note, idPrefix = "tip" }) => (
    <fieldset className="space-y-3">
        <legend className="text-sm font-medium leading-none">{label}</legend>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
        <div className="grid grid-cols-5 gap-2">
            {TIP_OPTIONS.map((option) => {
                const id = `${idPrefix}-${option.value}`
                const selected = value === option.value
                return (
                    <label
                        key={option.value}
                        htmlFor={id}
                        className={`rounded-lg border px-1 py-3 text-center text-sm font-semibold whitespace-nowrap cursor-pointer transition-all focus-within:ring-2 focus-within:ring-primary/40 ${
                            selected ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"
                        }`}
                    >
                        <input
                            type="radio"
                            id={id}
                            name={idPrefix}
                            value={option.value}
                            checked={selected}
                            onChange={() => onChange(option.value)}
                            className="sr-only"
                        />
                        {option.label}
                    </label>
                )
            })}
        </div>
    </fieldset>
)

export default TipChoice
