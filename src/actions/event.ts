'use server';

import type { Event, EventsResponse } from '@/types/eventTypes';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

export async function getEvents(limit: number = 100): Promise<EventsResponse> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/events?limit=${limit}`, {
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