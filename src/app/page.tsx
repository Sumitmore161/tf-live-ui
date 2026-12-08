import HomeUI from '@/Home/HomeUI';
import { getEvents, GetEventsParams } from '@/actions/event';
import type { PaginatedResponse, Event as EventType } from '@/types/eventTypes';

// Force dynamic rendering to avoid build-time data fetching (backend not available during Docker build)
export const dynamic = 'force-dynamic';

function extractEventsData(response: EventType[] | PaginatedResponse<EventType>): EventType[] {
  if (Array.isArray(response)) {
    return response;
  }
  // PaginatedResponse
  return response.content;
}

export default async function Page() {
  // Fetch events from backend API (first 30 records for faster homepage load)
  const params: GetEventsParams = { limit: 30 };
  const response = await getEvents(params);
  const events = extractEventsData(response);
  // Pass the data to your UI component
  return <HomeUI events={events || []} />;
}