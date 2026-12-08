"use client";
// Home/Sections/UpcomingPackages/index.tsx
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { UpcomingTravelCard } from "@/Home/components/";
import { Button } from "@/components/ui/button";
import NoPackagesListed from "@/Home/components/NoPackagesListed";
import type { Event } from '@/types/eventTypes';

interface UpcomingTravelProps {
  events: Event[]
}

// Extract distinct categories from fetched events (auto-adapts to DB)
const getDistinctCategories = (events: Event[]) => {
  const categories = new Set<string>()
  events.forEach((event) => {
    if (event.category) {
      categories.add(event.category)
    }
  })
  return ['ALL', ...Array.from(categories)]
}

export default function UpcomingTravel({ events }: UpcomingTravelProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  const categories = getDistinctCategories(events)

  // Date filtering logic
  const today = new Date()
  const oneMonthFromNow = new Date(today)
  oneMonthFromNow.setDate(today.getDate() + 30)
  const twoMonthsFromNow = new Date(today)
  twoMonthsFromNow.setDate(today.getDate() + 60)

  // Filter and sort events within 1-2 month window (30-60 days from today) and by category
  const displayPackages = events
    .filter((event) => {
      const startDate = new Date(event.startDate[0], event.startDate[1] - 1, event.startDate[2])
      const isInDateRange = startDate >= oneMonthFromNow && startDate <= twoMonthsFromNow

      // Category filter - dynamic allowed categories from DB
      const allowedCategories = categories.filter(c => c !== 'ALL')
      const matchesCategory = selectedCategory === 'ALL'
        ? allowedCategories.includes(event.category)
        : event.category === selectedCategory

      return isInDateRange && matchesCategory
    })
    .sort((a, b) => {
      const dateA = new Date(a.startDate[0], a.startDate[1] - 1, a.startDate[2]);
      const dateB = new Date(b.startDate[0], b.startDate[1] - 1, b.startDate[2]);
      return dateA.getTime() - dateB.getTime();
    })
    .map((event) => ({
      ...event,
      // These fields don't exist in the Event model, provide defaults for UI compatibility
      // The UpcomingTravelCard component will use its own defaults if these aren't provided
    }))

  const scroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return
    const scrollAmount = 320
    scrollContainerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    })
  }

  if (displayPackages.length === 0) {
    return <NoPackagesListed events={events} categories={categories} dateRange={{ from: oneMonthFromNow, to: twoMonthsFromNow }} allowedCategories={categories.filter((c) => c !== 'ALL')} headerText="Upcoming Event Packages" subtitleText="Be the first to know when these exclusive event-based travel packages open for booking." noPackagesMessage="No events available select another category" />
  }

  return (
    <section className="min-h-screen bg-background px-4 mx-4 py-12 sm:px-6 lg:px-8" aria-labelledby="upcoming-travel-heading">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="upcoming-travel-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl"
            >
              Upcoming Event Packages
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Be the first to know when these exclusive event-based travel packages open for booking.
            </p>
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
          role="region"
          aria-label="Upcoming travel packages carousel"
          style={{
            scrollSnapType: "x mandatory",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {displayPackages.map((pkg) => (
            <div key={pkg.id} className="snap-start">
              <UpcomingTravelCard package={pkg} />
            </div>
          ))}
        </div>

        {/* Mobile Scroll Hint */}
        <p className="mt-4 text-center text-sm text-muted-foreground sm:hidden">
          Swipe to see more packages
        </p>
      </div>
    </section>
  )
}