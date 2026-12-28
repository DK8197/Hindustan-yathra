'use client';

import dynamic from 'next/dynamic';
import type { TourEnquiryContext } from '@/components/ui/TravelEnquiryForm';

const TourEnquiryModalDynamic = dynamic(
  () =>
    import('@/components/ui/TourEnquiryModal').then(
      (mod) => mod.TourEnquiryModal
    ),
  { ssr: false }
);

export function TourEnquiryModalLazy({
  tourContext,
}: {
  tourContext: TourEnquiryContext;
}) {
  return <TourEnquiryModalDynamic tourContext={tourContext} />;
}
