'use server'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080'

export interface ItineraryRequest {
  fromCity: string
  toCity: string
  days: number
  travelers: number
  eventType: string
}

export interface ItineraryActivity {
  title: string
  type: string
  cost: number
}

export interface ItineraryDay {
  day: number
  dayTotal: number
  activities: ItineraryActivity[]
}

export interface ItinerarySummary {
  destination: string
  totalDays: number
  travelers: number
}

export interface ItineraryResponse {
  summary: ItinerarySummary
  days: ItineraryDay[]
}

export async function fetchItinerary(params: ItineraryRequest): Promise<ItineraryResponse> {
  const res = await fetch(`${BACKEND_URL}/api/ai/itinerary/json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    cache: 'no-store',
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to fetch itinerary' }))
    throw new Error(error.message || 'Failed to fetch itinerary')
  }

  return res.json()
}