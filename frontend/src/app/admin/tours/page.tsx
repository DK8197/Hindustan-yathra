import Link from 'next/link';
import { getAdminUpcomingTours, getAllToursAdmin } from '@/lib/tours-repository';
import TourStatusButton from '@/components/admin/TourStatusButton';
import AddTourButton from '@/components/admin/HandleUploads';

export default async function AdminToursPage() {
  const [toursResponse, upcomingSchedules] = await Promise.all([
    getAllToursAdmin(),
    getAdminUpcomingTours(),
  ]);
  const { items: tours, pagination } = toursResponse;

  const upcomingBySlug = new Map(
    upcomingSchedules
      .filter((item) => item.active && item.status !== 'completed')
      .map((item) => [item.slug, item])
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            Tour Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage activation, itinerary uploads and
            tour content.
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Total Tours:{' '}
            {pagination?.total ?? tours.length}
          </p>
        </div>
          <AddTourButton />
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <h3 className="font-medium text-amber-900">
          Tour Activation Workflow
        </h3>

        <p className="mt-1 text-sm text-amber-800">
          When activating a deactivated tour,
          admins must upload a fresh Excel workbook
          for that specific tour before it becomes
          active on the website.
        </p>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="px-4 py-3">Tour</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Hero Schedule</th>
              <th className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {tours.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No tours found
                </td>
              </tr>
            ) : (
              tours.map((tour) => {
                const upcoming = upcomingBySlug.get(tour.slug);
                return (
                <tr key={tour.id}>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium">
                        {tour.title?.en ||
                          'Untitled Tour'}
                      </p>

                      <p className="text-xs text-gray-500">
                        {tour.slug}
                      </p>
                    </div>
                  </td>

                  <td className="px-4 py-3 capitalize">
                    {tour.category}
                  </td>

                  <td className="px-4 py-3">
                    {tour.durationDays
                      ? `${tour.durationDays}D / ${
                          tour.durationNights ?? 0
                        }N`
                      : '-'}
                  </td>

                  <td className="px-4 py-3">
                    {typeof tour.priceFrom === 'number' && tour.priceFrom > 0
                      ? `₹${tour.priceFrom.toLocaleString('en-IN')}`
                      : 'Contact for price'}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        tour.isDomestic
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {tour.isDomestic
                        ? 'Domestic'
                        : 'International'}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        tour.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {tour.active
                        ? 'Active'
                        : 'Deactivated'}
                    </span>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {upcoming ? (
                      <Link
                        href={`/admin/upcoming-tours?tour=${encodeURIComponent(tour.slug)}`}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium hover:underline ${
                          upcoming.is_ongoing
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {upcoming.is_ongoing ? 'Ongoing: ' : ''}
                        {upcoming.start_date}
                      </Link>
                    ) : (
                      <Link
                        href={`/admin/upcoming-tours?tour=${encodeURIComponent(tour.slug)}`}
                        className="text-xs font-medium text-saffron-700 hover:underline"
                      >
                        + Set date
                      </Link>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-4">
                      <TourStatusButton
                        tourId={tour.id}
                        active={tour.active}
                        slug={tour.slug}
                      />

                      <Link
                        href={`/admin/tours/${tour.slug}`}
                        className="text-himalaya-600 hover:underline"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}