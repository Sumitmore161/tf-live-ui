"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { UpcomingTravelCard } from "@/Home/components";
import { Button } from "@/components/ui/button";
import { Models } from "@/prisma/contract";

interface NoPackagesListedProps {
  events: Models.public_Event[];
  categories: string[];
  /** Date range for filtering events (start_date must be between from and to) */
  dateRange?: { from: Date; to: Date };
  /** Optional list of allowed categories for filtering; if not provided, categories prop is used dynamically */
  allowedCategories?: string[];
  /** Custom header text */
  headerText?: string;
  /** Custom subtitle text */
  subtitleText?: string;
  /** Custom message when no packages are available */
  noPackagesMessage?: string;
  /** Custom status label (e.g. "coming-soon" or "high-demand") */
  statusLabel?: string;
}

export default function NoPackagesListed({
  events,
  categories,
  dateRange,
  allowedCategories: providedAllowedCategories,
  headerText = "Travel For Events",
  subtitleText,
  noPackagesMessage,
  statusLabel = "coming-soon",
}: NoPackagesListedProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Determine allowed categories
  const allowedCategories = providedAllowedCategories
    ? providedAllowedCategories
    : categories.filter((c) => c !== 'ALL');

  // Default date ranges if not provided
  const today = new Date();
  const defaultFrom = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const defaultTo = new Date(today);
  defaultTo.setDate(today.getDate() + 30);

  const dateFrom = dateRange?.from ?? defaultFrom;
  const dateTo = dateRange?.to ?? defaultTo;

  // Filter events based on date range and category
  const displayPackages = events
    .filter((event) => {
      const startDate = new Date(event.start_date);

      // Date range filter
      const isInDateRange = startDate >= dateFrom && startDate <= dateTo;

      // Category filter
      const matchesCategory = selectedCategory === 'ALL'
        ? allowedCategories.includes(event.category)
        : event.category === selectedCategory;

      return isInDateRange && matchesCategory;
    })
    .map((event) => ({
      ...event,
      status: event.status || statusLabel,
      ctaTitle: event.ctaTitle || "Book Now",
      duration: event.duration || "4D / 3N",
    }));

  const scroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 320;
    scrollContainerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className="min-h-[60vh] bg-background px-4 mx-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {headerText}
            </h1>
            {subtitleText && (
              <p className="mt-3 max-w-2xl text-muted-foreground">
                {subtitleText}
              </p>
            )}
          </div>

          {/* Navigation Arrows (Desktop) */}
          <div className="hidden gap-2 sm:flex">
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="h-10 w-10 rounded-full border-border hover:bg-secondary"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="h-10 w-10 rounded-full border-border hover:bg-secondary"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant={selectedCategory === category ? "default" : "outline"}
              className="rounded-full px-4 py-2 text-sm font-medium transition-all"
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Horizontal Scroll Grid */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto py-8 px-4 sm:mx-0 sm:px-0 no-scrollbar snap-x snap-mandatory"
        >
          {displayPackages.length > 0 ? (
            displayPackages.map((pkg) => (
              <div key={pkg.id} className="snap-start">
                <UpcomingTravelCard package={pkg} />
              </div>
            ))
          ) : (
            <div className="flex items-center justify-center min-h-75 w-full">
              <p className="text-center text-sm text-muted-foreground">
                {noPackagesMessage || "No events available select another category"}
              </p>
            </div>
          )}
        </div>

        {/* Mobile Scroll Hint */}
        <p className="mt-4 text-center text-sm text-muted-foreground sm:hidden">
          Swipe to see more packages
        </p>
      </div>
    </section>
  );
}