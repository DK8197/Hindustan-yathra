import { getAdminUpcomingTours, getAllToursAdmin } from '@/lib/tours-repository';
import UpcomingToursManager from '@/components/admin/UpcomingToursManager';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ tour?: string }>;
}

export default async function AdminUpcomingToursPage({ searchParams }: PageProps) {
  const [{ items: tours }, initialItems, resolvedParams] = await Promise.all([
    getAllToursAdmin(),
    getAdminUpcomingTours(),
    searchParams,
  ]);

  return (
    <UpcomingToursManager
      tours={tours}
      initialItems={initialItems}
      initialTourSlug={resolvedParams.tour}
    />
  );
}
