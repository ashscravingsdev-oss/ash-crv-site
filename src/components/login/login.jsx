"use client";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PasswordInput from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { clearAuthErrors, signin } from "@/store/authSlice";
import { isSignedIn, readRedirect, useRedirect, withRedirect } from "@/lib/after-login";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert"; // Add this if you have shadcn alert component

// Define validation schema with Zod
const loginSchema = z.object({
    email: z
        .string()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
    password: z
        .string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
    remember: z.boolean().optional(),
});

export default function LoginPage() {
    const router = useRouter();
    const dispatch = useDispatch();
    const [apiError, setApiError] = useState(null);

    // Get auth state from Redux
    const { signinError, signinLoading } = useSelector((state) => state.auth);
    // Where they were headed, like the checkout
    const redirect = useRedirect();

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        clearErrors,
        control,
        watch
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
            remember: false,
        },
    });

    // Watch form fields to clear API error when user starts typing
    const emailValue = watch('email');
    const passwordValue = watch('password');

    // Redirect if already authenticated
    useEffect(() => {
        if (isSignedIn()) router.replace(readRedirect() || "/account");
    }, [router]);

    // Handle API errors from Redux
    useEffect(() => {
        if (signinError) {
            // Parse error message
            let errorMessage = "That didn't work. Please check your email and password.";

            if (typeof signinError === 'string') {
                errorMessage = signinError;
            } else if (signinError?.message) {
                errorMessage = signinError.message;
            } else if (signinError?.error) {
                errorMessage = signinError.error;
            }

            // The order server's own wording, said plainly
            if (/user not found/i.test(errorMessage)) {
                errorMessage = "I don't have an account with that email. Check the spelling, or create one below.";
            } else if (/invalid password/i.test(errorMessage)) {
                errorMessage = "That password isn't right. Try again, or tap Forgot password.";
            }

            setApiError(errorMessage);

            // Optionally set field-specific errors based on API response
            if (signinError?.field === 'email') {
                setError('email', {
                    type: 'manual',
                    message: errorMessage
                });
            } else if (signinError?.field === 'password') {
                setError('password', {
                    type: 'manual',
                    message: errorMessage
                });
            }
        }
    }, [signinError, setError]);

    // Clear API error when user starts typing in any field
    useEffect(() => {
        if (emailValue || passwordValue) {
            setApiError(null);
            dispatch(clearAuthErrors());
        }
    }, [emailValue, passwordValue, dispatch]);

    // Clean up errors on unmount
    useEffect(() => {
        return () => {
            dispatch(clearAuthErrors());
        };
    }, [dispatch]);

    const onSubmit = async (data) => {
        try {
            // Clear any previous errors
            setApiError(null);
            dispatch(clearAuthErrors());

            // Dispatch signin action
            const result = await dispatch(signin({
                email: data.email,
                password: data.password
            }));

            // Check if signin was successful
            if (signin.fulfilled.match(result)) {
                // Back to where they were headed, or their account
                router.replace(readRedirect() || "/account");
            }
        } catch (error) {
            // Handle unexpected errors
            setApiError("An unexpected error occurred. Please try again.");
        }
    };

    // Handle input change to clear field errors
    const handleInputChange = (fieldName) => {
        if (errors[fieldName]) {
            clearErrors(fieldName);
        }
    };

    return (
        <div className="container mx-auto px-4 pt-16">
            <Card className="max-w-md mx-auto rounded-2xl">
                <CardHeader className="text-center">
                    <CardTitle className="font-serif text-4xl font-semibold leading-tight text-brand-heading">Welcome <em className="italic font-medium text-brand-tobacco">back</em></CardTitle>
                    <CardDescription>
                        {redirect === "/checkout"
                            ? "Sign in to finish your order. Your cart is saved."
                            : "Sign in to see your orders and manage your subscription"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {/* API Error Alert - Shows at the top of form */}
                        {apiError && (
                            <Alert variant="destructive" >
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription className="mt-1">
                                    {apiError}
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* Email field with React Hook Form validation */}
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
                                        setApiError(null); // Clear API error on typing
                                        dispatch(clearAuthErrors());
                                    },
                                })}
                                className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.email ? "true" : "false"}
                                disabled={signinLoading}
                            />
                            {errors.email && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        {/* Password field with React Hook Form validation */}
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput
                                id="password"
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                {...register("password", {
                                    onChange: () => {
                                        handleInputChange("password");
                                        setApiError(null); // Clear API error on typing
                                        dispatch(clearAuthErrors());
                                    },
                                })}
                                className={errors.password ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.password ? "true" : "false"}
                                disabled={signinLoading}
                            />
                            {errors.password && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Controller
                                    name="remember"
                                    control={control}
                                    defaultValue={false}
                                    render={({ field }) => (
                                        <Checkbox
                                            id="remember"
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            disabled={signinLoading}
                                        />
                                    )}
                                />
                                <Label htmlFor="remember" className="text-sm cursor-pointer">
                                    Remember me
                                </Label>

                            </div>
                            <Link
                                href={withRedirect("/forgot-password", redirect)}
                                className="text-sm text-primary hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <Button
                            type="submit"
                            size="lg"
                            className="w-full h-12 font-mono text-[13px] uppercase tracking-[0.16em]"
                            disabled={signinLoading}
                        >
                            {signinLoading ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <span className="text-muted-foreground">
                            New here?{" "}
                        </span>
                        <Link
                            href={withRedirect("/register", redirect)}
                            className="text-primary font-medium hover:underline"
                        >
                            Create my account
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}