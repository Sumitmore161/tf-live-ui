export type EventSource = 'TICKETMASTER' | string;
export type EventCategory = 'CONCERT' | string;

export interface EventPackage {
  // Define the structure of eventPackage when it's not null
  // Add properties based on your actual data structure
  [key: string]: unknown;
}

export interface Event {
  id: string;
  externalId: string;
  source: EventSource;
  category: EventCategory;
  title: string;
  city: string;
  country: string;
  venue: string | null;
  imageUrl: string;
  startDate: [number, number, number]; // [year, month, day]
  endDate: [number, number, number];   // [year, month, day]
  currentPrice: number;
  eventPackage: EventPackage | null;
  description?: string | null;
}

// Spring Boot Page response structure
export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export type EventsResponse = Event[] | PaginatedResponse<Event>;