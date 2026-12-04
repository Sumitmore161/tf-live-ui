// app/page.tsx
export const dynamic = "force-dynamic";
import HomeUI from '@/Home/HomeUI';
import { getEvents } from '@/lib/data-service';

export default async function Page() {
  // Fetch events from Prisma ORM (local PostgreSQL)
  const events = await getEvents();
  // Pass the data to your UI component
  return <HomeUI events={events || []} />;
}