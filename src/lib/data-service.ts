// lib/data-service.ts
import { cache } from 'react'
import { supabase } from './supabase'
import { TravelPackage } from '@/types/travelPackageType'
import {db} from '@/prisma/db'
import { Models } from '@/prisma/contract'
export const getEvents = cache(async (): Promise<TravelPackage[]> => {
  console.log("🔥 This log will only appear ONCE per page load");

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('start_date', { ascending: true });

  if (error) {
    console.error('Supabase Error:', error);
    return [];
  }

  return data as TravelPackage[];
})

export const getBookings = cache(async (): Promise<Models.public_TravelRequest[]> => {
  console.log("🔥 This log will only appear ONCE per page load");

  const data = await db.orm.public.TravelRequest.all();
  return data as Models.public_TravelRequest[];
})
/**
 * Fetch events using Prisma ORM from local PostgreSQL
 * Connection: postgresql://sumit:sumit@localhost:5432/travel_db
 *
 * Note: Prisma ORM contract has been emitted successfully (contract.json / contract.d.ts).
 * The getEventsPrisma function is currently commented out due to TypeScript type resolution
 * issues with Prisma 8 ORM client. Use the getEvents (Supabase) function for now, or
 * refer to the emitted contract types for implementing Prisma ORM queries.
 */
export const getEventsPrisma = cache(async (): Promise<Models.public_Event[]> => {
  // const data = await db.orm.public.Event.findMany({
  //   orderBy: { created_at: 'desc' },
  // });
  const data = await db.orm.public.Event.all();
  return data as Models.public_Event[];
})