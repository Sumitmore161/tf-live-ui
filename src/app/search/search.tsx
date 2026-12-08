"use client"

import { useMemo, useState } from "react"
import { EmptyState, PackageCard, SearchHeader, FilterSidebar } from "./components"
import { useSearchParams } from 'next/navigation'
import type { Event } from '@/types/eventTypes'

// Helper to format date for display (travel dates are 1-2 days before event)
function getTravelDates(startDate: [number, number, number]): string[] {
  const eventDate = new Date(startDate[0], startDate[1] - 1, startDate[2])
  const dates: string[] = []

  const d1 = new Date(eventDate); d1.setDate(eventDate.getDate() - 1);
  const d2 = new Date(eventDate); d2.setDate(eventDate.getDate() - 2);

  // Return YYYY-MM-DD to match the home page SearchBar
  return [
    d2.toISOString().split('T')[0],
    d1.toISOString().split('T')[0]
  ]
}

interface SearchResultsPageProps {
    events: Event[];
}

export default function SearchResultsPage({ events }: SearchResultsPageProps) {
  // Search header state
  const searchParams = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get('category'))
  const [selectedDestination, setSelectedDestination] = useState<string | null>(searchParams.get('destination'))
  const [selectedDate, setSelectedDate] = useState<string | null>(searchParams.get('date'))

  // Filter sidebar state
  const [destinationFilter, setDestinationFilter] = useState<string | null>(null)
  const [sortByDateAsc, setSortByDateAsc] = useState(true)

  // Get all unique categories
  const allCategories = useMemo(() => {
    return [...new Set(events.map((p) => p.category))]
  }, [events])

  // Get destinations based on selected category
  const availableDestinations = useMemo(() => {
    const filtered = selectedCategory
      ? events.filter((p) => p.category === selectedCategory)
      : events

    return [...new Set(filtered.map((p) => `${p.city}, ${p.country}`))]
  }, [selectedCategory, events])

  // Get travel dates based on selected destination
  const availableDates = useMemo(() => {
    if (!selectedDestination) return []

    const filtered = events.filter(
      (p) => `${p.city}, ${p.country}` === selectedDestination
    )

    const allDates = filtered.flatMap((p) => getTravelDates(p.startDate))
    return [...new Set(allDates)].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
  }, [selectedDestination, events])

  // Handle category change - reset downstream selections
  const handleCategoryChange = (category: string | null) => {
    setSelectedCategory(category)
    setSelectedDestination(null)
    setSelectedDate(null)
  }

  // Handle destination change - reset date selection
  const handleDestinationChange = (destination: string | null) => {
    setSelectedDestination(destination)
    setSelectedDate(null)
  }

  // Filter and sort packages
  const filteredPackages = useMemo(() => {
    let result = [...events]

    // Filter by category
    if (selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory)
    }

    // Filter by destination (from header)
    if (selectedDestination) {
      result = result.filter(
        (p) => `${p.city}, ${p.country}` === selectedDestination
      )
    }

    // Filter by date (travel date matches 1-2 days before event)
    if (selectedDate) {
      result = result.filter((p) => {
        const travelDates = getTravelDates(p.startDate)
        return travelDates.includes(selectedDate)
      })
    }

    // Apply sidebar destination filter
    if (destinationFilter) {
      result = result.filter(
        (p) => `${p.city}, ${p.country}` === destinationFilter
      )
    }

    // Sort by date
    result.sort((a, b) => {
      const dateA = new Date(a.startDate[0], a.startDate[1] - 1, a.startDate[2]).getTime()
      const dateB = new Date(b.startDate[0], b.startDate[1] - 1, b.startDate[2]).getTime()
      return sortByDateAsc ? dateA - dateB : dateB - dateA
    })

    return result
  }, [selectedCategory, selectedDestination, selectedDate, destinationFilter, sortByDateAsc, events])

  // Get unique destinations for sidebar filter
  const sidebarDestinations = useMemo(() => {
    const basePackages = selectedCategory
      ? events.filter((p) => p.category === selectedCategory)
      : events

    return [...new Set(basePackages.map((p) => `${p.city}, ${p.country}`))]
  }, [selectedCategory, events])

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory(null)
    setSelectedDestination(null)
    setSelectedDate(null)
    setDestinationFilter(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <SearchHeader
        categories={allCategories}
        destinations={availableDestinations}
        dates={availableDates}
        selectedCategory={selectedCategory}
        selectedDestination={selectedDestination}
        selectedDate={selectedDate}
        onCategoryChange={handleCategoryChange}
        onDestinationChange={handleDestinationChange}
        onDateChange={setSelectedDate}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar */}
          <FilterSidebar
            destinations={sidebarDestinations}
            selectedDestinationFilter={destinationFilter}
            onDestinationFilterChange={setDestinationFilter}
            sortByDateAsc={sortByDateAsc}
            onSortToggle={() => setSortByDateAsc(!sortByDateAsc)}
            totalResults={filteredPackages.length}
          />

          {/* Package Listings */}
          <div className="flex-1">
            {filteredPackages.length > 0 ? (
              <div className="space-y-4">
                {filteredPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            ) : (
              <EmptyState onReset={handleResetFilters} />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}