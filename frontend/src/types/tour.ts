export type TourCategory =
  | 'pilgrimage'
  | 'adventure'
  | 'family'
  | 'customized'
  | 'school'
  | 'honeymoon'
  | 'international';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals?: string[]; // e.g. ["Breakfast", "Dinner"]
  stayLocation?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number; // 1-5
  comment: string;
  date: string; // ISO
  avatarUrl?: string;
}

export interface GalleryImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface Tour {
  id: string;
  slug: string; // e.g. "chardham-yatra" -> /en/tour/chardham-yatra
  category: TourCategory;
  title: { en: string; kn: string };
  summary: { en: string; kn: string };
  heroImage: string;
  gallery: GalleryImage[];
  durationDays: number;
  durationNights: number;
  destinations: string[]; // destination slugs covered
  priceFrom?: number | null; // INR, per person; omitted when quoted on request
  currency: 'INR';
  highlights: { en: string[]; kn: string[] };
  inclusions: { en: string[]; kn: string[] };
  exclusions: { en: string[]; kn: string[] };
  itinerary: ItineraryDay[];
  faqs: FAQItem[];
  reviews: Review[];
  mapCenter: { lat: number; lng: number };
  seo: {
    title: { en: string; kn: string };
    description: { en: string; kn: string };
    ogImage: string;
  };
  featured: boolean;
  isDomestic: boolean;
  region?: string;
  active: boolean; // toggled from admin without deleting the record
}

export type UpcomingTourStatus = 'ongoing' | 'upcoming' | 'completed';

export interface UpcomingTour {
  id: number;
  tour_id: number;
  slug: string;
  title: { en?: string; kn?: string };
  summary?: { en?: string; kn?: string };
  heroImage?: string | null;
  destinations?: string[];
  category?: string;
  durationDays?: number | null;
  durationNights?: number | null;
  priceFrom?: number | null;
  currency?: string;
  isDomestic?: boolean;
  tourActive?: boolean;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  badge_note?: string;
  active: boolean;
  display_order: number;
  status: UpcomingTourStatus;
  is_ongoing: boolean;
}

export interface Destination {
  id: string;
  slug: string;
  name: { en: string; kn: string };
  region: string;
  isDomestic: boolean;
  heroImage: string;
  description: { en: string; kn: string };
  tourSlugs: string[]; // tours that visit this destination
  coordinates: { lat: number; lng: number };
}
