'use server'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080'

export interface CreateBookingParams {
  eventId: string
  name: string
  email: string
  phone: string
  fromCity: string
  toCity: string
  days: number
  travelers: number
}

export interface TravelRequest {
  id: string
  name: string
  email: string
  phone: string
  fromCity: string
  toCity: string
  days: number
  travelers: number
  estimatedPrice: number
  currency: string
  confirmed: boolean
  createdAt: number[]
  event: {
    id: string
    externalId: string
    source: string
    category: string
    title: string
    city: string
    country: string
    venue: string | null
    imageUrl: string | null
    startDate: number[]
    endDate: number[]
    currentPrice: number
    eventPackage: unknown
  }
}

export async function createBooking(params: CreateBookingParams, token: string): Promise<TravelRequest> {
  const res = await fetch(`${BACKEND_URL}/api/user/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(params),
    cache: 'no-store',
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to submit booking' }))
    throw new Error(error.message || 'Failed to submit booking')
  }

  return res.json()
}

export async function fetchBookings(token: string): Promise<TravelRequest[]> {
  const res = await fetch(`${BACKEND_URL}/api/user/bookings`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  })
  console.log("Backend URL: ", BACKEND_URL);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to fetch bookings' }))
    throw new Error(error.message || 'Failed to fetch bookings')
  }

  return res.json()
}

export async function cancelBooking(bookingId: string, token: string): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/api/user/bookings/${bookingId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Failed to cancel booking' }))
    throw new Error(error.message || 'Failed to cancel booking')
  }
}