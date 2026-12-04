// lib/data-service.ts
import { cache } from 'react'
import { db } from '@/prisma/db'
import type { Models } from '@/prisma/contract'

export const getEvents = cache(async (): Promise<Models.public_Event[]> => {
  const data = await db.orm.public.Event.all();
  return data as Models.public_Event[];
})

export const getBookings = cache(async (): Promise<Models.public_TravelRequest[]> => {
  const data = await db.orm.public.TravelRequest.all();
  return data as Models.public_TravelRequest[];
})