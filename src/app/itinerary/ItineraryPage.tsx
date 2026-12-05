import { fetchItinerary } from "@/actions/itinerary";
import { ItineraryContent } from "./ItineraryContent";
import { notFound } from "next/navigation";

interface ItineraryPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function parseIntParam(param: string | string[] | undefined, defaultValue: number): number {
  if (!param) return defaultValue;
  const str = Array.isArray(param) ? param[0] : param;
  const parsed = parseInt(str, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

function getStringParam(param: string | string[] | undefined): string {
  if (!param) return '';
  return Array.isArray(param) ? param[0] : param;
}

export default async function ItineraryPage({ searchParams }: ItineraryPageProps) {
  const params = await searchParams;

  // Support both formats:
  // 1. Individual params: ?fromCity=X&toCity=Y&days=3&travelers=2&eventType=CONCERT
  // 2. Single value param: ?value={"fromCity":"X","toCity":"Y","days":3,"travelers":2,"eventType":"CONCERT"}

  let itineraryParams: {
    fromCity: string;
    toCity: string;
    days: number;
    travelers: number;
    eventType: string;
  };

  const valueParam = getStringParam(params.value);

  if (valueParam) {
    // Format 2: JSON in value param
    try {
      const value = JSON.parse(valueParam);
      itineraryParams = {
        fromCity: value.fromCity,
        toCity: value.toCity,
        days: Number(value.days),
        travelers: Number(value.travelers),
        eventType: value.eventType,
      };
    } catch {
      notFound();
    }
  } else {
    // Format 1: Individual params
    itineraryParams = {
      fromCity: getStringParam(params.fromCity),
      toCity: getStringParam(params.toCity),
      days: parseIntParam(params.days, 3),
      travelers: parseIntParam(params.travelers, 2),
      eventType: getStringParam(params.eventType),
    };
  }

  // Validate required params
  if (!itineraryParams.fromCity || !itineraryParams.toCity || !itineraryParams.eventType) {
    notFound();
  }

  const data = await fetchItinerary(itineraryParams);

  return <ItineraryContent data={data} searchParams={params} />;
}