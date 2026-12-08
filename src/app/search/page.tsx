// app/search/page.tsx
import { Suspense } from "react"
import SearchResultsPage from "./search"
import { getEvents } from "@/actions/event"

// Force dynamic rendering to avoid build-time data fetching (backend not available during Docker build)
export const dynamic = 'force-dynamic';

export default async function Page() {
  const events = await getEvents(100)

  return (
    // The Suspense boundary catches the "reading from URL" logic
    <Suspense fallback={<SearchLoader />}>
      <SearchResultsPage events={events} />
    </Suspense>
  )
}

function SearchLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#F17235]"></div>
    </div>
  )
}