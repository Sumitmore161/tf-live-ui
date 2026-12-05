'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { useAuth } from '@/context/AuthContext'
import { BookingCard } from '@/components/BookingCard'
import { Toaster } from 'sonner'
import { fetchBookings } from '@/actions/booking'

interface Event {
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

interface TravelRequest {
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
  event: Event
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<TravelRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      if (!user) {
        setBookings([])
        setLoading(false)
        return
      }

      const token = localStorage.getItem('token') || ''
      const data = await fetchBookings(token)
      setBookings(data || [])
    } catch (err) {
      console.error('Error fetching bookings:', err)
      setError('Failed to load bookings. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadBookings()
  }, [user, loadBookings])

  const handleBookingCancelled = (bookingId: string) => {
    setBookings(prev => prev.filter(booking => booking.id !== bookingId))
  }

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-10 md:px-16 min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#F17235]" />
        <Toaster position="top-right" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mx-auto px-6 py-10 md:px-16 min-h-[60vh]">
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-[#2D3142]">Please log in</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              You need to be logged in to view your bookings.
            </p>
          </div>
        </div>
        <Toaster position="top-right" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-10 md:px-16 min-h-[60vh]">
      <Toaster position="top-right" />
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#2D3142]">My Bookings</h1>
        <Button variant="outline" asChild>
          <Link href="/search">Book New Trip</Link>
        </Button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-[#2D3142]">No bookings found</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              You haven&apos;t booked any trips yet. Explore our events and packages to get started!
            </p>
            <Button className="mt-4 bg-[#F17235] hover:bg-[#e05d20]" asChild>
              <Link href="/search">Explore Events</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onBookingCancelled={handleBookingCancelled}
            />
          ))}
        </div>
      )}
    </div>
  )
}