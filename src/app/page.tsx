import HomeUI from '@/Home/HomeUI';
import { getEvents } from '@/actions/event';

// Force dynamic rendering to avoid build-time data fetching (backend not available during Docker build)
export const dynamic = 'force-dynamic';

export default async function Page() {
  // Fetch events from backend API (first 100 records)
  const events = await getEvents(100);
  // Pass the data to your UI component
  return <HomeUI events={events || []} />;
}