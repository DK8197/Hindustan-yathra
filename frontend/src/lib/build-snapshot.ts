import buildSnapshotData from '@/data/build-snapshot.json';
import type { Tour, UpcomingTour } from '@/types/tour';

export interface SnapshotSitemapEntry {
  slug: string;
  updated_at?: string | null;
  has_kn?: boolean;
  active?: boolean;
}

export interface BuildSnapshot {
  generatedAt: string | null;
  hasData: boolean;
  tours: Tour[];
  featuredTours: Tour[];
  details: Tour[];
  upcomingTours: UpcomingTour[];
  social: {
    youtube: Array<{ title?: string; url?: string; thumbnail?: string; [key: string]: unknown }>;
    instagram: Array<{ title?: string; url?: string; thumbnail?: string; [key: string]: unknown }>;
  };
  sitemapEntries: SnapshotSitemapEntry[];
  galleryImages: string[];
}

export const buildSnapshot = buildSnapshotData as unknown as BuildSnapshot;
