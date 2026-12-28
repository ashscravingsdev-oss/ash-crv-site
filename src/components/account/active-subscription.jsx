"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, UtensilsCrossed } from "lucide-react";
import Link from "next/link";

const ActiveSubscription = ({
    subscription,
    onPause,
    onResume,
    onSkip,
    onUnskip,      
}) => {
    const freqLabel =
        subscription.frequency.charAt(0).toUpperCase() + subscription.frequency.slice(1);

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{freqLabel} Plan</CardTitle>
                <Badge className="bg-primary">
                    {subscription.status === "active" ? "Active" : subscription.status}
                </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Next Delivery (or Pickup) + Skip/Unskip buttons */}
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            {subscription.fulfillment_method === "pickup" ? "Next Pickup" : "Next Delivery"}
                        </p>
                        <p className="font-semibold">
                            {subscription.next_delivery_date
                                ? // A calendar day, read at local noon (midnight UTC would show the day before in California)
                                  new Date(`${String(subscription.next_delivery_date).slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
                                    weekday: "long",
                                    month: "short",
                                    day: "numeric",
                                })
                                : "—"}
                        </p>
                    </div>
                    {subscription.status === "active" && (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onSkip(subscription.id)}
                            >
                                Skip
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onUnskip(subscription.id)}
                            >
                                Undo
                            </Button>
                        </div>
                    )}
                </div>

                {/* Pause/Resume */}
                <div className="flex flex-col sm:flex-row gap-3">
                    {subscription.status === "active" ? (
                        <Button
                            variant="outline"
                            className="sm:flex-1 bg-transparent"
                            onClick={() => onPause(subscription.id)}
                        >
                            Pause Subscription
                        </Button>
                    ) : subscription.status === "paused" ? (
                        <Button
                            variant="outline"
                            className="sm:flex-1 bg-transparent"
                            onClick={() => onResume(subscription.id)}
                        >
                            Resume Subscription
                        </Button>
                    ) : null}
                    {subscription.status === "active" && (
                        <Button className="sm:flex-1" asChild>
                            <Link href="/account/subscriptions">
                                <UtensilsCrossed className="h-4 w-4 mr-2" />
                                Pick Your Meals
                            </Link>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default ActiveSubscription;