'use client'

import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Users, CalendarDays, DollarSign, XCircle, Loader2 } from 'lucide-react'
import { cancelBooking } from '@/actions/booking'
import { toast } from 'sonner'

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

interface BookingCardProps {
  booking: TravelRequest
  onBookingCancelled: (bookingId: string) => void
}

export function BookingCard({ booking, onBookingCancelled }: BookingCardProps) {
  const [isCancelling, setIsCancelling] = React.useState(false)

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

  const handleCancelBooking = async () => {
    if (!confirm('Are you sure you want to cancel this booking?')) return

    setIsCancelling(true)
    try {
      const token = localStorage.getItem('token') || ''
      await cancelBooking(booking.id, token)
      onBookingCancelled(booking.id)
      toast.success('Booking cancelled successfully')
    } catch (error) {
      console.error('Failed to cancel booking:', error)
      toast.error('Failed to cancel booking. Please try again.')
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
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

        <div className="flex gap-2 pt-2">
          <Button
            className="flex-1 bg-[#F17235] hover:bg-[#e05d20]"
            asChild
          >
            <Link href={`/packages/${booking.event.id}`}>View Details</Link>
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={handleCancelBooking}
            disabled={isCancelling}
          >
            {isCancelling ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Cancelling...
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 mr-2" />
                Cancel
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}