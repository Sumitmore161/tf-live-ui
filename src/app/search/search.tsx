"use client"

import { useMemo, useState, useEffect, useCallback } from "react"
import { EmptyState, PackageCard, SearchHeader, FilterSidebar, Pagination } from "./components"
import { useSearchParams, useRouter } from 'next/navigation'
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
  initialEvents: Event[];
  initialTotalCount: number;
  initialPage: number;
  initialLimit: number;
  initialCategory: string | null;
  initialDestination: string | null;
  initialDate: string | null;
}

export default function SearchResultsPage({
  initialEvents,
  initialTotalCount,
  initialPage,
  initialLimit,
  initialCategory,
  initialDestination,
  initialDate
}: SearchResultsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State for events and pagination
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [limit] = useState(initialLimit);
  const [isLoading, setIsLoading] = useState(false);

  // Search header state - initialized from URL params
  const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategory)
  const [selectedDestination, setSelectedDestination] = useState<string | null>(initialDestination)
  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate)

  // Filter sidebar state
  const [destinationFilter, setDestinationFilter] = useState<string | null>(null)
  const [sortByDateAsc, setSortByDateAsc] = useState(true)

  // Build API params from current filter state
  const buildApiParams = useCallback(() => {
    const params = new URLSearchParams();
    params.set('page', currentPage.toString());
    params.set('limit', limit.toString());

    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedDestination) {
      const [city, country] = selectedDestination.split(', ').map(s => s.trim());
      if (city) params.set('city', city);
      if (country) params.set('country', country);
    }
    if (destinationFilter) {
      const [city, country] = destinationFilter.split(', ').map(s => s.trim());
      if (city) params.set('city', city);
      if (country) params.set('country', country);
    }
    // Note: date filtering (travel date = 1-2 days before event) would need backend support
    // For now we'll keep client-side date filtering as fallback

    if (sortByDateAsc) {
      // Backend already sorts by startDate ASC by default
    }

    return params;
  }, [currentPage, limit, selectedCategory, selectedDestination, destinationFilter, sortByDateAsc]);

  // Fetch events from API
  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = buildApiParams();
      const response = await fetch(`/api/events?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch events: ${response.status}`);
      }

      const data = await response.json();

      // Spring Boot Page response has content array and totalElements
      if (data.content && Array.isArray(data.content)) {
        setEvents(data.content);
        setTotalCount(data.totalElements || 0);
      } else if (Array.isArray(data)) {
        // Fallback for array response
        setEvents(data);
        setTotalCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setIsLoading(false);
    }
  }, [buildApiParams]);

  // Fetch events when filters or page changes
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Get all unique categories from current events (for header dropdown)
  const allCategories = useMemo(() => {
    return [...new Set(events.map((p) => p.category))].sort();
  }, [events])

  // Get destinations based on selected category (from current events)
  const availableDestinations = useMemo(() => {
    const filtered = selectedCategory
      ? events.filter((p) => p.category === selectedCategory)
      : events

    return [...new Set(filtered.map((p) => `${p.city}, ${p.country}`))].sort();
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

  // Handle category change - reset downstream selections and page
  const handleCategoryChange = (category: string | null) => {
    setSelectedCategory(category)
    setSelectedDestination(null)
    setSelectedDate(null)
    setDestinationFilter(null)
    setCurrentPage(0)

    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    if (category) params.set('category', category);
    else params.delete('category');
    params.delete('destination');
    params.delete('date');
    router.push(`/search?${params.toString()}`);
  }

  // Handle destination change - reset date selection and page
  const handleDestinationChange = (destination: string | null) => {
    setSelectedDestination(destination)
    setSelectedDate(null)
    setCurrentPage(0)

    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    if (destination) params.set('destination', destination);
    else params.delete('destination');
    params.delete('date');
    router.push(`/search?${params.toString()}`);
  }

  // Handle date change
  const handleDateChange = (date: string | null) => {
    setSelectedDate(date)
    setCurrentPage(0)

    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    if (date) params.set('date', date);
    else params.delete('date');
    router.push(`/search?${params.toString()}`);
  }

  // Client-side date filtering (since backend doesn't support travel date filtering yet)
  const filteredPackages = useMemo(() => {
    let result = [...events]

    // Filter by date (travel date matches 1-2 days before event)
    if (selectedDate) {
      result = result.filter((p) => {
        const travelDates = getTravelDates(p.startDate)
        return travelDates.includes(selectedDate)
      })
    }

    // Apply sidebar destination filter (additional filter on top of header destination)
    if (destinationFilter && destinationFilter !== selectedDestination) {
      result = result.filter(
        (p) => `${p.city}, ${p.country}` === destinationFilter
      )
    }

    // Sort by date (backend already sorts, but this ensures client-side date filter results are sorted)
    result.sort((a, b) => {
      const dateA = new Date(a.startDate[0], a.startDate[1] - 1, a.startDate[2]).getTime()
      const dateB = new Date(b.startDate[0], b.startDate[1] - 1, b.startDate[2]).getTime()
      return sortByDateAsc ? dateA - dateB : dateB - dateA
    })

    return result
  }, [events, selectedDate, destinationFilter, selectedDestination, sortByDateAsc])

  // Get unique destinations for sidebar filter
  const sidebarDestinations = useMemo(() => {
    const basePackages = selectedCategory
      ? events.filter((p) => p.category === selectedCategory)
      : events

    return [...new Set(basePackages.map((p) => `${p.city}, ${p.country}`))].sort();
  }, [selectedCategory, events])

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory(null)
    setSelectedDestination(null)
    setSelectedDate(null)
    setDestinationFilter(null)
    setCurrentPage(0)
    router.push('/search');
  }

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Update URL with page parameter
    const params = new URLSearchParams(searchParams.toString());
    if (page > 0) {
      params.set('page', page.toString());
    } else {
      params.delete('page');
    }
    router.push(`/search?${params.toString()}`, { scroll: false });
    // Scroll to top of results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalPages = Math.ceil(totalCount / limit);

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
        onDateChange={handleDateChange}
        isLoading={isLoading}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar */}
          <FilterSidebar
            destinations={sidebarDestinations}
            selectedDestinationFilter={destinationFilter}
            onDestinationFilterChange={setDestinationFilter}
            sortByDateAsc={sortByDateAsc}
            onSortToggle={() => {
              setSortByDateAsc(!sortByDateAsc);
              setCurrentPage(0);
            }}
            totalResults={filteredPackages.length}
          />

          {/* Package Listings */}
          <div className="flex-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F17235]"></div>
              </div>
            ) : filteredPackages.length > 0 ? (
              <>
                <div className="space-y-4">
                  {filteredPackages.map((pkg) => (
                    <PackageCard key={pkg.id} pkg={pkg} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            ) : (
              <EmptyState onReset={handleResetFilters} />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}