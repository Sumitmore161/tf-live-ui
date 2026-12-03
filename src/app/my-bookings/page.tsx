'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Users, CalendarDays, DollarSign, Loader2 } from "lucide-react"
import { useAuth } from '@/context/AuthContext'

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

const API_BASE = process.env.NEXT_PUBLIC_DOMAIN_NAME || 'http://localhost:8080'

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<TravelRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    fetchBookings()
  }, [user])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      setError(null)

      if (!user) {
        setBookings([])
        setLoading(false)
        return
      }

      const token = localStorage.getItem('token')
      const res = await fetch(`${API_BASE}/api/user/bookings`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      })

      if (!res.ok) throw new Error('Failed to fetch bookings')

      const data: TravelRequest[] = await res.json()
      setBookings(data || [])
    } catch (err) {
      console.error('Error fetching bookings:', err)
      setError('Failed to load bookings. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (confirmed: boolean) => {
    return confirmed
      ? 'bg-green-100 text-green-800 hover:bg-green-100'
      : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-10 md:px-16 min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#F17235]" />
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
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-10 md:px-16 min-h-[60vh]">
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
              You haven't booked any trips yet. Explore our events and packages to get started!
            </p>
            <Button className="mt-4 bg-[#F17235] hover:bg-[#e05d20]" asChild>
              <Link href="/search">Explore Events</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bookings.map((booking) => (
            <Card key={booking.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg font-semibold text-[#2D3142] line-clamp-2">
                    {booking.event.title}
                  </CardTitle>
                  <Badge className={getStatusColor(booking.confirmed)}>
                    {booking.confirmed ? 'Confirmed' : 'Pending'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mr-2 text-[#F17235]" />
                  <span>{booking.fromCity} → {booking.toCity}</span>
                </div>

                <div className="flex items-center text-sm text-gray-600">
                  <CalendarDays className="h-4 w-4 mr-2 text-[#F17235]" />
                  <span>{booking.days} Day Plan</span>
                </div>

                <div className="flex items-center text-sm text-gray-600">
                  <Users className="h-4 w-4 mr-2 text-[#F17235]" />
                  <span>{booking.travelers} {booking.travelers === 1 ? 'Traveler' : 'Travelers'}</span>
                </div>

                <div className="flex items-center text-sm font-semibold text-[#2D3142] pt-2 border-t">
                  <DollarSign className="h-4 w-4 mr-1 text-[#F17235]" />
                  <span>{formatPrice(booking.estimatedPrice)}</span>
                </div>

                <Button
                  className="w-full mt-4 bg-[#F17235] hover:bg-[#e05d20]"
                  asChild
                >
                  <Link href={`/packages/${booking.event.id}`}>View Details</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
