import { notFound } from "next/navigation";
import { Calendar, MapPin, Clock, CheckCircle } from "lucide-react";
import { getEvents } from "@/actions/event";
import { BookNowButton } from "@/Home/components/Booking/BookNowButton";
import { AuthenticatedItinerary } from "./AuthenticatedItinerary";
import { BackButton } from "./BackButton";
import { PriceDisplay } from "./PriceDisplay";
import {IMAGES} from "@/constants/Images";

interface PackagePageProps {
    params: Promise<{
        id: string;
    }>;
}

// Force dynamic rendering to avoid build-time data fetching (backend not available during Docker build)
export const dynamic = 'force-dynamic';

export default async function PackageDetailPage(props: PackagePageProps) {

    const events = await getEvents(100);
    const params = await props.params;

    const pkg = events.find((p) => p.id === params.id);

    if (!pkg) {
        return notFound();
    }

    // Helper to format dates from tuple
    const startDate = new Date(pkg.startDate[0], pkg.startDate[1] - 1, pkg.startDate[2]);
    const endDate = new Date(pkg.endDate[0], pkg.endDate[1] - 1, pkg.endDate[2]);
    const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    return (
        <main className="min-h-screen bg-background">
            {/* Hero Section with Image */}
            <div className="relative h-[400px] w-full lg:h-[500px]">
                <img
                    src={pkg.imageUrl || IMAGES[pkg.category as keyof typeof IMAGES] || IMAGES.CONCERT}
                    alt={pkg.title}
                    className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />

                {/* Back Button */}
                <div className="absolute top-6 left-6">
                    <BackButton />
                </div>
            </div>

            <div className="container mx-auto max-w-5xl px-4 -mt-42 relative z-10">
                <div className="grid gap-8 lg:grid-cols-3">

                    {/* Package Detail */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="rounded-xl bg-card border border-border p-6 shadow-lg lg:p-8">
                            <div className="mb-4 flex items-center gap-3">
                                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary uppercase">
                                    {pkg.category}
                                </span>
                                {/* Status not available in Event model, using default */}
                                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground uppercase">
                                    High Demand
                                </span>
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">{pkg.title}</h1>

                            <div className="flex flex-wrap gap-6 text-muted-foreground border-y border-border py-4 mb-6">
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5 text-primary" />
                                    <span>{pkg.city}, {pkg.country}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-primary" />
                                    <span>{startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="h-5 w-5 text-primary" />
                                    <span>
                                        {diffDays}D / {diffDays > 0 ? diffDays - 1 : 0}N
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-xl font-semibold">About the Event</h2>
                                <p className="leading-relaxed text-muted-foreground">
                                    {pkg.description || "No description available for this event."}
                                </p>

                                <h3 className="text-lg font-semibold mt-6">What's Included?</h3>
                                <ul className="grid gap-2 sm:grid-cols-2">
                                    {["Official Tickets", "Hotel Accommodation", "Airport Transfers", "Breakfast Included"].map((item, i) => (
                                        <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <CheckCircle className="h-4 w-4 text-green-500" /> {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Booking Card */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-6 rounded-xl bg-card border border-border p-6 shadow-lg">
                            <PriceDisplay price={pkg.currentPrice ?? 0} />

                            <div className="space-y-3">
                                <BookNowButton
                                    packageTitle={pkg.title}
                                    price={pkg.currentPrice ?? 0}
                                    toCity={pkg.city}
                                    eventType={pkg.category}
                                    eventId={pkg.id}
                                />
                                <AuthenticatedItinerary toCity={pkg.city} eventType={pkg.category}/>
                            </div>

                            <p className="mt-4 text-xs text-center text-muted-foreground">
                                *Prices are subject to availability.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
}