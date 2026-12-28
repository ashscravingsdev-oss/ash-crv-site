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
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch } from "react-redux";
import { useState } from "react";
import { sendOtp } from "@/store/authSlice";
import { useRedirect, withRedirect } from "@/lib/after-login";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Define validation schema with Zod
const forgotPasswordSchema = z.object({
    email: z
        .string()
        .min(1, "Email is required")
        .email("Please enter a valid email address"),
});

function ForgotPassword() {
    const router = useRouter();
    const dispatch = useDispatch();
    const redirect = useRedirect();
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        clearErrors,
    } = useForm({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (data) => {
        setIsLoading(true);
        setApiError(null);

        try {
            // Using unwrap() to get the fulfilled value or throw the rejected value
            await dispatch(sendOtp(data.email)).unwrap();

            router.push(withRedirect(`/reset-password?email=${encodeURIComponent(data.email)}`, redirect));
        } catch (error) {
            let errorMessage = "Failed to send reset code. Please try again.";

            if (typeof error === 'string') {
                errorMessage = error;
            } else if (error?.message) {
                errorMessage = error.message;
            } else if (error?.error) {
                errorMessage = error.error;
            }

            setApiError(errorMessage);

            // Set field-specific error if API returns field info
            if (error?.field === 'email') {
                setError('email', {
                    type: 'manual',
                    message: errorMessage
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Handle input change to clear field errors
    const handleInputChange = (fieldName) => {
        if (errors[fieldName]) {
            clearErrors(fieldName);
        }
        if (apiError) {
            setApiError(null);
        }
    };

    return (
        <div className="container mx-auto px-4 pt-16">
            <Card className="max-w-md mx-auto rounded-2xl">
                <CardHeader className="text-center">
                    <CardTitle className="font-serif text-4xl font-semibold leading-tight text-brand-heading">Forgot your <em className="italic font-medium text-brand-tobacco">password?</em></CardTitle>
                    <CardDescription>
                        No worries. Enter your email and I&apos;ll send you a code to choose a new one. This works if you&apos;ve ordered without a password, too.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {/* API Error Alert */}
                        {apiError && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription className="mt-1">
                                    {apiError}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                {...register("email", {
                                    onChange: () => handleInputChange("email"),
                                })}
                                className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                                aria-invalid={errors.email ? "true" : "false"}
                                disabled={isLoading}
                            />
                            {errors.email && (
                                <p className="text-red-500 text-sm mt-1" role="alert">
                                    {errors.email.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-3">
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full h-12 font-mono text-[13px] uppercase tracking-[0.16em]"
                                disabled={isLoading}
                            >
                                {isLoading ? "Sending..." : "Send my code"}
                            </Button>

                        </div>
                    </form>
                    {/* Back to login link */}
                    <div className="mt-6 text-center text-sm">
                        <span className="text-muted-foreground">
                            Remember your password?{" "}
                        </span>
                        <Link
                            href={withRedirect("/login", redirect)}
                            className="text-primary font-medium hover:underline"
                        >
                            Back to login
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
export default ForgotPassword