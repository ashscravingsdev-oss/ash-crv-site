"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import PasswordInput from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useDispatch, useSelector } from "react-redux"
import { useEffect, useRef, useState } from "react"
import { signup, clearAuthErrors } from "@/store/authSlice"
import { isSignedIn, markCodeSent, readRedirect, useRedirect, withRedirect } from "@/lib/after-login"
import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

const perks = [
    "Order meals and snacks, and check on them anytime",
    "Subscribe, then pick your meals, skip a week or pause",
    "Your name, email and phone are ready at checkout",
]

// Phones fill in "+1 (951) 555-0100", which is longer than the order server takes
const tidyPhone = (value) => {
    const digits = value.replace(/\D/g, "")
    const us = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits
    return us.length === 10 ? `(${us.slice(0, 3)}) ${us.slice(3, 6)}-${us.slice(6)}` : `+${us}`
}

// The rules here match the order server's
const registerSchema = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .trim()
        .min(3, "Please enter your first and last name")
        .max(50, "That name is a little long for my form")
        .regex(/^[\p{L}\p{M}\s.'’-]+$/u, "Name can only contain letters"),

    email: z
        .string()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),

    phone: z
        .string()
        .min(1, "Phone number is required")
        .regex(/^\+?[\d\s\-().]+$/, "Please enter a valid phone number")
        .refine((v) => /^\d{10,14}$/.test(v.replace(/\D/g, "")), "Please enter your phone number with the area code"),

    password: z
        .string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[a-z]/, "Password must contain at least one lowercase letter")
        .regex(/[0-9]/, "Password must contain at least one number"),

    confirmPassword: z.string().min(1, "Please confirm your password"),

    terms: z.boolean().refine(val => val === true, {
        message: "You must accept the terms and conditions",
    }),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

const Register = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const [apiError, setApiError] = useState(null);
    const [emailTaken, setEmailTaken] = useState(false);
    // The form is longer than a phone screen: bring the message into view
    const errorRef = useRef(null);
    useEffect(() => {
        if (apiError) errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, [apiError]);

    const { signupError, signupLoading } = useSelector((state) => state.auth);
    // Where they were headed, like the checkout
    const redirect = useRedirect();

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        clearErrors,
        watch,
        control
    } = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            terms: false,
        },
    });

    const password = watch("password");
    const nameValue = watch('name');
    const emailValue = watch('email');
    const phoneValue = watch('phone');
    const passwordValue = watch('password');
    const confirmPasswordValue = watch('confirmPassword');

    // Already signed in: nothing to fill out
    useEffect(() => {
        if (isSignedIn()) router.replace(readRedirect() || "/account");
    }, [router]);

    useEffect(() => {
        if (signupError) {
            // Default fallback message
            let errorMessage = "Registration failed. Please try again.";

            if (typeof signupError === 'string') {
                errorMessage = signupError;
            } else if (signupError?.message) {
                errorMessage = signupError.message;
            }

            // The order server's own wording, said plainly
            if (/email.*(already|exists)/i.test(errorMessage)) {
                errorMessage = "You already have an account with this email.";
                setEmailTaken(true);
            } else if (/username.*already/i.test(errorMessage)) {
                errorMessage = "Someone with this exact name already has an account. Please add your middle initial.";
            }

            // ── Handle structured express‑validator errors ──
            if (signupError?.errors && Array.isArray(signupError.errors)) {
                signupError.errors.forEach((err) => {
                    // Map each error path to the corresponding form field
                    switch (err.path) {
                        case 'email':
                            setError('email', { type: 'manual', message: err.msg });
                            break;
                        case 'username':
                        case 'name':
                            setError('name', { type: 'manual', message: err.msg });
                            break;
                        case 'phone':
                            setError('phone', { type: 'manual', message: err.msg });
                            break;
                        case 'password':
                            setError('password', { type: 'manual', message: err.msg });
                            break;
                        case 'confirmPassword':
                            setError('confirmPassword', { type: 'manual', message: err.msg });
                            break;
                        default:
                            // For other fields, just use the message as a general error
                            break;
                    }
                });

                // Use the first error as the general banner message if nothing else set
                if (signupError.errors.length > 0 && !errorMessage) {
                    errorMessage = signupError.errors[0].msg;
                }
            } else {
                // ── Fallback: old flat error object (if backend ever returns that) ──
                if (signupError?.field === 'email' || signupError?.email) {
                    setError('email', {
                        type: 'manual',
                        message: signupError.email || "Email already exists",
                    });
                }
                if (signupError?.field === 'username' || signupError?.username) {
                    setError('name', {
                        type: 'manual',
                        message: signupError.username || "Username already taken",
                    });
                }
                if (signupError?.field === 'phone' || signupError?.phone) {
                    setError('phone', {
                        type: 'manual',
                        message: signupError.phone || "Phone number already in use",
                    });
                }
            }

            setApiError(errorMessage);
        }
    }, [signupError, setError]);

    useEffect(() => {
        if (nameValue || emailValue || phoneValue || passwordValue || confirmPasswordValue) {
            setApiError(null);
            dispatch(clearAuthErrors());
        }
    }, [nameValue, emailValue, phoneValue, passwordValue, confirmPasswordValue, dispatch]);

    useEffect(() => {
        return () => {
            dispatch(clearAuthErrors());
        };
    }, [dispatch]);

    const onSubmit = async (data) => {
        try {
            setApiError(null);
            setEmailTaken(false);
            dispatch(clearAuthErrors());

            const result = await dispatch(signup({
                username: data.name,
                email: data.email,
                phone: tidyPhone(data.phone),
                password: data.password
            }));

            if (signup.fulfilled.match(result)) {
                markCodeSent();
                router.replace(readRedirect() || "/account");
            }
        } catch (error) {
            setApiError("An unexpected error occurred. Please try again.");
        }
    };

    const handleInputChange = (fieldName) => {
        if (errors[fieldName]) {
            clearErrors(fieldName);
        }
    };

    return (
        <div className="container mx-auto px-4 pt-16">
            <Card className="max-w-md mx-auto rounded-2xl">
                <CardHeader className="text-center">
                    <CardTitle className="font-serif text-4xl font-semibold leading-tight text-brand-heading">Create an <em className="italic font-medium text-brand-tobacco">account</em></CardTitle>
                    <p className="text-muted-foreground">
                        {redirect === "/checkout"
                            ? "One short form, then right back to checkout. Your cart is saved."
                            : "One short form, about a minute, and you're signed in."}
                    </p>
                    <p className="text-sm">
                        <span className="text-muted-foreground">Already have one? </span>
                        <Link href={withRedirect("/login", redirect)} className="text-primary font-medium underline underline-offset-4">
                            Sign in
                        </Link>
                    </p>
                </CardHeader>
                <CardContent>
                    <div className="mb-6 border-y border-brand-tobacco/30 py-4">
                        <ul className="space-y-1.5 text-[15px] text-foreground/85">
                            {perks.map((perk) => (
                                <li key={perk} className="flex gap-2.5">
                                    <span aria-hidden="true" className="text-brand-matcha text-[0.6em] leading-[2.6]">■</span>
                                    {perk}
                                </li>
                            ))}
                        </ul>
                        <p className="mt-3 text-sm text-muted-foreground">
                            Just want a cake, desserts or a board? You don&apos;t need an account for those.
                        </p>
                    </div>

                    {apiError && (
                        <Alert ref={errorRef} variant="destructive" className="mb-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                {apiError}
                                {emailTaken && (
                                    <>
                                        {" "}
                                        <Link href={withRedirect("/login", redirect)} className="underline underline-offset-4">Sign in</Link>
                                        , or if you&apos;ve only ordered without a password,{" "}
                                        <Link href={withRedirect("/forgot-password", redirect)} className="underline underline-offset-4">set one here</Link>.
                                    </>
                                )}
                            </AlertDescription>
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {/* Full Name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Your name</Label>
                            <Input
                                id="name"
                                placeholder="First and last name"
                                autoComplete="name"
                                {...register("name", {
                                    onChange: () => {
                                        handleInputChange("name");
                                        setApiError(null);
                                        dispatch(clearAuthErrors());
                                    },
                                })}
                                className={errors.name ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.name ? "true" : "false"}
                                disabled={signupLoading}
                            />
                            {errors.name && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                {...register("email", {
                                    onChange: () => {
                                        handleInputChange("email");
                                        setApiError(null);
                                        dispatch(clearAuthErrors());
                                    },
                                })}
                                className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.email ? "true" : "false"}
                                disabled={signupLoading}
                            />
                            {errors.email && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Phone Number */}
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="(555) 123-4567"
                                autoComplete="tel"
                                {...register("phone", {
                                    onChange: () => {
                                        handleInputChange("phone");
                                        setApiError(null);
                                        dispatch(clearAuthErrors());
                                    },
                                })}
                                className={errors.phone ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.phone ? "true" : "false"}
                                disabled={signupLoading}
                            />
                            {errors.phone && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.phone.message}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput
                                id="password"
                                placeholder="Create a password"
                                autoComplete="new-password"
                                {...register("password", {
                                    onChange: () => {
                                        handleInputChange("password");
                                        setApiError(null);
                                        dispatch(clearAuthErrors());
                                    },
                                })}
                                className={errors.password ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.password ? "true" : "false"}
                                disabled={signupLoading}
                            />
                            {errors.password && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.password.message}
                                </p>
                            )}
                            <div className="text-[13px] text-muted-foreground mt-1 space-y-1">
                                <p className={password?.length >= 8 ? "text-green-600" : ""}>• At least 8 characters</p>
                                <p className={/[A-Z]/.test(password) ? "text-green-600" : ""}>• One uppercase letter</p>
                                <p className={/[a-z]/.test(password) ? "text-green-600" : ""}>• One lowercase letter</p>
                                <p className={/[0-9]/.test(password) ? "text-green-600" : ""}>• One number</p>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm password</Label>
                            <PasswordInput
                                id="confirmPassword"
                                placeholder="Confirm your password"
                                autoComplete="new-password"
                                {...register("confirmPassword", {
                                    onChange: () => {
                                        handleInputChange("confirmPassword");
                                        setApiError(null);
                                        dispatch(clearAuthErrors());
                                    },
                                })}
                                className={errors.confirmPassword ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.confirmPassword ? "true" : "false"}
                                disabled={signupLoading}
                            />
                            {errors.confirmPassword && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.confirmPassword.message}
                                </p>
                            )}
                        </div>

                        {/* Terms */}
                        <div className="flex items-start space-x-2">
                            <Controller
                                name="terms"
                                control={control}
                                defaultValue={false}
                                render={({ field }) => (
                                    <Checkbox
                                        id="terms"
                                        checked={field.value}
                                        onCheckedChange={(checked) => {
                                            field.onChange(checked);
                                            if (errors.terms) {
                                                clearErrors("terms");
                                            }
                                        }}
                                        className={errors.terms ? "border-red-500 mt-1" : "mt-1"}
                                        disabled={signupLoading}
                                    />
                                )}
                            />
                            <div>
                                <Label htmlFor="terms" className="text-sm cursor-pointer leading-relaxed">
                                    I agree to the{" "}
                                    <Link href="/terms" className="text-primary hover:underline">
                                        Terms of Service
                                    </Link>{" "}
                                    and{" "}
                                    <Link href="/privacy" className="text-primary hover:underline">
                                        Privacy Policy
                                    </Link>
                                </Label>
                                {errors.terms && (
                                    <p className="text-red-500 text-sm mt-1" role="alert">
                                        {errors.terms.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <Button
                            type="submit"
                            size="lg"
                            className="w-full h-12 font-mono text-[13px] uppercase tracking-[0.16em]"
                            disabled={signupLoading}
                        >
                            {signupLoading ? "Creating your account..." : "Create my account"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default Register