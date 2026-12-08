// app/search/page.tsx
import { Suspense } from "react"
import SearchResultsPage from "./search"
import { getEvents, GetEventsParams } from "@/actions/event"
import type { PaginatedResponse, Event as EventType } from "@/types/eventTypes"

// Force dynamic rendering to avoid build-time data fetching (backend not available during Docker build)
export const dynamic = 'force-dynamic';

interface SearchPageProps {
  searchParams: Promise<{
    category?: string;
    destination?: string;
    date?: string;
    page?: string;
  }>;
}

// Helper to extract events and total count from response
function extractEventsData(response: EventType[] | PaginatedResponse<EventType>): { events: EventType[]; totalCount: number } {
  if (Array.isArray(response)) {
    return { events: response, totalCount: response.length };
  }
  // PaginatedResponse
  return {
    events: response.content,
    totalCount: response.totalElements
  };
}

export default async function Page({ searchParams }: SearchPageProps) {
  const resolvedParams = await searchParams;

  // Build filter params from URL
  const params: GetEventsParams = {
    page: resolvedParams.page ? parseInt(resolvedParams.page, 10) : 0,
    limit: 10,
  };

  if (resolvedParams.category) {
    params.category = resolvedParams.category;
  }

  // Parse destination (format: "city, country")
  if (resolvedParams.destination) {
    const [city, country] = resolvedParams.destination.split(', ').map(s => s.trim());
    if (city) params.city = city;
    if (country) params.country = country;
  }

  // Note: date filtering (travel date) would need backend support
  // For now we pass it to client for client-side filtering

  const response = await getEvents(params);
  const { events, totalCount } = extractEventsData(response);

  return (
    <Suspense fallback={<SearchLoader />}>
      <SearchResultsPage
        initialEvents={events}
        initialTotalCount={totalCount}
        initialPage={params.page || 0}
        initialLimit={params.limit || 10}
        initialCategory={resolvedParams.category || null}
        initialDestination={resolvedParams.destination || null}
        initialDate={resolvedParams.date || null}
      />
    </Suspense>
  );
}

function SearchLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#F17235]"></div>
    </div>
  )
}