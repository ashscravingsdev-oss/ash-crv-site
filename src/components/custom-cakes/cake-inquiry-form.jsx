"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2 } from "lucide-react";
import { submitToWeb3Forms } from "@/lib/web3forms";

const initialFormState = {
    name: "",
    email: "",
    phone: "",
    occasion: "",
    eventDate: "",
    venueCity: "",
    setupTime: "",
    servings: "",
    details: "",
};

const OCCASIONS = ["Birthday", "Wedding", "Shower", "Something else"];

// Cakes need at least a week's notice; wedding cakes need 6 weeks
const earliestDate = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
};

const CakeInquiryForm = () => {
    const [form, setForm] = useState(initialFormState);
    const [status, setStatus] = useState("idle"); // idle | sending | success | error
    const wedding = form.occasion === "Wedding";

    const updateField = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus("sending");

        try {
            await submitToWeb3Forms({
                subject: wedding
                    ? "New Wedding Cake Request — Ash's Cravings Website"
                    : "New Cake & Dessert Request — Ash's Cravings Website",
                replyto: form.email,
                Name: form.name,
                Email: form.email,
                Phone: form.phone,
                "What it's for": form.occasion || "Not given",
                "Event Date": form.eventDate,
                ...(wedding ? { "Venue city": form.venueCity, "Setup time": form.setupTime || "Not given" } : {}),
                "Number of Servings": form.servings,
                "Cake / Dessert Details": form.details,
            });
            setStatus("success");
        } catch (err) {
            setStatus("error");
        }
    };

    if (status === "success") {
        return (
            <div className="max-w-3xl mx-auto">
                <Card>
                    <CardContent className="flex flex-col items-center text-center gap-3 py-16">
                        <CheckCircle2 className="h-10 w-10 text-primary" />
                        <CardTitle className="font-serif text-3xl font-semibold text-brand-espresso">
                            Thank you! I got your request.
                        </CardTitle>
                        <p className="text-muted-foreground max-w-md">
                            I&apos;ll get back to you soon with your quote and a private link to order.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            <Card className="rounded-2xl">
                <CardHeader className="space-y-2">
                    <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep"><span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>Request a cake or desserts</p>
                    <CardTitle className="font-serif text-4xl font-medium text-brand-heading">
                        Tell me about your <em className="italic text-brand-tobacco">celebration</em>
                    </CardTitle>
                    <p className="text-muted-foreground">
                        Tell me your idea and I&apos;ll send you a private link with your price, so you can order in a minute.
                        Cakes need at least 1 week&apos;s notice, and wedding cakes need 6 weeks. Need it sooner? Message me!
                    </p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Honeypot spam trap — left blank by real visitors, hidden from view */}
                        <input
                            type="checkbox"
                            name="botcheck"
                            className="hidden"
                            style={{ display: "none" }}
                            tabIndex={-1}
                            autoComplete="off"
                        />

                        <fieldset className="space-y-2">
                            <legend className="text-sm font-medium leading-none mb-2">What&apos;s it for?</legend>
                            <div className="flex flex-wrap gap-2">
                                {OCCASIONS.map((o) => (
                                    <label key={o} className="cursor-pointer">
                                        <input
                                            type="radio"
                                            name="occasion"
                                            value={o}
                                            checked={form.occasion === o}
                                            onChange={updateField("occasion")}
                                            className="peer sr-only"
                                        />
                                        <span className="inline-block rounded-full border border-brand-tobacco/40 bg-background px-4 py-1.5 text-[15px] text-brand-espresso transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40">
                                            {o}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            {wedding && (
                                <p className="pt-1 font-serif italic text-lg text-brand-tobacco-deep">
                                    Congratulations! Wedding cakes need at least 6 weeks&apos; notice, and I deliver and set
                                    up at your venue.
                                </p>
                            )}
                        </fieldset>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="cakeName">Name</Label>
                                <Input
                                    id="cakeName"
                                    placeholder="First and last name"
                                    required
                                    value={form.name}
                                    onChange={updateField("name")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cakeEmail">Email</Label>
                                <Input
                                    id="cakeEmail"
                                    type="email"
                                    placeholder="you@example.com"
                                    required
                                    value={form.email}
                                    onChange={updateField("email")}
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="cakePhone">Phone</Label>
                                <Input
                                    id="cakePhone"
                                    type="tel"
                                    placeholder="(555) 123-4567"
                                    required
                                    value={form.phone}
                                    onChange={updateField("phone")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cakeEventDate">{wedding ? "Wedding date" : "Event date"}</Label>
                                <Input
                                    id="cakeEventDate"
                                    type="date"
                                    required
                                    min={earliestDate(wedding ? 42 : 7)}
                                    value={form.eventDate}
                                    onChange={updateField("eventDate")}
                                />
                            </div>
                        </div>

                        {wedding && (
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="cakeVenueCity">Venue city</Label>
                                    <Input
                                        id="cakeVenueCity"
                                        placeholder="Temecula"
                                        required
                                        value={form.venueCity}
                                        onChange={updateField("venueCity")}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="cakeSetupTime">
                                        Setup time <span className="text-muted-foreground font-normal">(if you know it)</span>
                                    </Label>
                                    <Input
                                        id="cakeSetupTime"
                                        type="time"
                                        value={form.setupTime}
                                        onChange={updateField("setupTime")}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="cakeServings">{wedding ? "How many guests?" : "How many people (or dozens)?"}</Label>
                            <Input
                                id="cakeServings"
                                type="text"
                                placeholder={wedding ? "120 guests" : "25 people, or 3 dozen"}
                                required
                                value={form.servings}
                                onChange={updateField("servings")}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cakeDetails">Tell me your idea</Label>
                            <Textarea
                                id="cakeDetails"
                                placeholder={
                                    wedding
                                        ? "Tiers, flavors, colors, flowers, inspiration photos (links), and anything else you're dreaming of"
                                        : "Cake size, flavor, theme, colors, inspiration, or which desserts you'd like"
                                }
                                rows={8}
                                value={form.details}
                                onChange={updateField("details")}
                            />
                        </div>

                        {status === "error" && (
                            <div className="rounded-md border border-destructive/30 bg-destructive/10 text-destructive text-sm p-3">
                                Something went wrong sending your request. Please try
                                again, or reach me directly at{" "}
                                <a href="mailto:Ashscravings@gmail.com" className="underline">
                                    Ashscravings@gmail.com
                                </a>{" "}
                                or{" "}
                                <a href="tel:9512247740" className="underline">
                                    951-224-7740
                                </a>
                                .
                            </div>
                        )}

                        <Button
                            type="submit"
                            size="lg"
                            className="w-full h-12 font-mono text-[13px] uppercase tracking-[0.16em]"
                            disabled={status === "sending"}
                        >
                            {status === "sending" ? "Sending..." : "Send my request"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

export default CakeInquiryForm;
