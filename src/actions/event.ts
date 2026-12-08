'use server';

import type { Event, EventsResponse } from '@/types/eventTypes';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

export interface GetEventsParams {
  category?: string;
  city?: string;
  country?: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export async function getEvents(params: GetEventsParams = {}): Promise<EventsResponse> {
  try {
    const searchParams = new URLSearchParams();

    if (params.category) searchParams.set('category', params.category);
    if (params.city) searchParams.set('city', params.city);
    if (params.country) searchParams.set('country', params.country);
    if (params.startDate) searchParams.set('startDate', params.startDate);
    if (params.endDate) searchParams.set('endDate', params.endDate);
    if (params.minPrice !== undefined) searchParams.set('minPrice', params.minPrice.toString());
    if (params.maxPrice !== undefined) searchParams.set('maxPrice', params.maxPrice.toString());
    if (params.page !== undefined) searchParams.set('page', params.page.toString());
    if (params.limit !== undefined) searchParams.set('limit', params.limit.toString());

    const response = await fetch(`${BACKEND_URL}/api/events?${searchParams.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Cache for 5 minutes (300 seconds) - adjust as needed
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch events: ${response.status} ${response.statusText}`);
    }

    const data: EventsResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching events:', error);
    throw new Error('Failed to fetch events');
  }
}

export async function getEventById(id: string): Promise<Event | null> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/events/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`Failed to fetch event: ${response.status} ${response.statusText}`);
    }

    const data: Event = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching event:', error);
    throw new Error('Failed to fetch event');
  }
}