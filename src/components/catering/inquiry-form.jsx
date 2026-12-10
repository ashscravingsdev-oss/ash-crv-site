"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { CheckCircle2 } from "lucide-react";
import { submitToWeb3Forms } from "@/lib/web3forms";

const eventTypeLabels = {
    birthday: "Birthday or celebration",
    private: "Shower or private party",
    corporate: "Office or work event",
    privatechef: "Private chef dinner",
    other: "Something else",
};

const budgetLabels = {
    "1000": "$500 - $1,000",
    "2000": "$1,000 - $2,000",
    "3500": "$2,000 - $3,500",
    "3500+": "$3,500+",
};

const initialFormState = {
    contactName: "",
    company: "",
    email: "",
    phone: "",
    eventType: "",
    guests: "",
    eventDate: "",
    budget: "",
    details: "",
};

const InquiryForm = () => {
    const [form, setForm] = useState(initialFormState);

    // "Order this" on a crowd favorite drops it into the details box
    useEffect(() => {
        const onWant = (e) => {
            const item = e.detail;
            setForm((prev) => ({
                ...prev,
                details: prev.details.includes(item) ? prev.details : `${item}${prev.details ? "\n" + prev.details : ""}`,
            }));
            document.getElementById("request-a-quote")?.scrollIntoView({ behavior: "smooth" });
            setTimeout(() => document.getElementById("details")?.focus(), 500);
        };
        window.addEventListener("ash:want", onWant);
        return () => window.removeEventListener("ash:want", onWant);
    }, []);
    const [status, setStatus] = useState("idle"); // idle | sending | success | error
    const [errorMessage, setErrorMessage] = useState("");

    const updateField = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.eventType || !form.budget) {
            setErrorMessage("Please choose what kind of event it is and a budget.");
            setStatus("error");
            return;
        }

        setStatus("sending");

        try {
            await submitToWeb3Forms({
                subject: "New Event Inquiry — Ash's Cravings Website",
                replyto: form.email,
                "Contact Name": form.contactName,
                "Company/Organization": form.company,
                Email: form.email,
                Phone: form.phone,
                "Event Type": eventTypeLabels[form.eventType] || form.eventType,
                "Number of Guests": form.guests,
                "Event Date": form.eventDate,
                "Budget Range": budgetLabels[form.budget] || form.budget,
                "Event Details": form.details,
            });
            setStatus("success");
        } catch (err) {
            setErrorMessage(
                "Something went wrong sending your request. Please try again, or reach me directly at Ashscravings@gmail.com or 951-224-7740."
            );
            setStatus("error");
        }
    };

    if (status === "success") {
        return (
            <div className="max-w-3xl mx-auto">
                <Card className="rounded-2xl">
                    <CardContent className="flex flex-col items-center text-center gap-3 py-16">
                        <CheckCircle2 className="h-10 w-10 text-primary" />
                        <CardTitle className="font-serif text-3xl font-semibold text-brand-espresso">
                            Thank you! I got your request.
                        </CardTitle>
                        <p className="text-muted-foreground max-w-md">
                            I&apos;ll get back to you soon with a menu idea and your quote.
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
                    <p className="font-serif italic text-xl md:text-2xl text-brand-tobacco-deep">
                        <span aria-hidden="true" className="not-italic text-brand-matcha text-[0.55em] align-[0.2em] mr-2">■</span>
                        Plan your event
                    </p>
                    <CardTitle className="font-serif text-4xl font-medium text-brand-heading">
                        Tell me about your <em className="italic text-brand-tobacco">event</em>
                    </CardTitle>
                    <p className="text-muted-foreground">
                        Share a few details and I&apos;ll put together a menu and a custom quote for you. Events need at
                        least 3 weeks&apos; notice, and a 50% deposit holds your date.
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

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="contactName">Your name</Label>
                                <Input
                                    id="contactName"
                                    placeholder="First and last name"
                                    required
                                    value={form.contactName}
                                    onChange={updateField("contactName")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="company">Company <span className="text-muted-foreground font-normal">(if it&apos;s for work)</span></Label>
                                <Input
                                    id="company"
                                    value={form.company}
                                    onChange={updateField("company")}
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    required
                                    value={form.email}
                                    onChange={updateField("email")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="(555) 123-4567"
                                    required
                                    value={form.phone}
                                    onChange={updateField("phone")}
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="eventType">What kind of event?</Label>
                                <Select
                                    required
                                    value={form.eventType}
                                    onValueChange={(value) =>
                                        setForm((prev) => ({ ...prev, eventType: value }))
                                    }
                                >
                                    <SelectTrigger id="eventType">
                                        <SelectValue placeholder="Choose one" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(eventTypeLabels).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="guests">How many guests?</Label>
                                <Input
                                    id="guests"
                                    type="number"
                                    placeholder="50"
                                    required
                                    value={form.guests}
                                    onChange={updateField("guests")}
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="eventDate">Event date</Label>
                                <Input
                                    id="eventDate"
                                    type="date"
                                    required
                                    value={form.eventDate}
                                    onChange={updateField("eventDate")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="budget">Budget</Label>
                                <Select
                                    required
                                    value={form.budget}
                                    onValueChange={(value) =>
                                        setForm((prev) => ({ ...prev, budget: value }))
                                    }
                                >
                                    <SelectTrigger id="budget">
                                        <SelectValue placeholder="Choose a range" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1000">$500 - $1,000</SelectItem>
                                        <SelectItem value="2000">$1,000 - $2,000</SelectItem>
                                        <SelectItem value="3500">$2,000 - $3,500</SelectItem>
                                        <SelectItem value="3500+">$3,500+</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="details">
                                What are you craving?
                            </Label>
                            <Textarea
                                id="details"
                                placeholder="Dishes you love, the vibe you want, and any allergies or dietary needs"
                                rows={5}
                                value={form.details}
                                onChange={updateField("details")}
                            />
                        </div>

                        {status === "error" && (
                            <div className="rounded-md border border-destructive/30 bg-destructive/10 text-destructive text-sm p-3">
                                {errorMessage}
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
    )
}

export default InquiryForm
