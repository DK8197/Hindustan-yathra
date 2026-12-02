import Link from 'next/link';

export default function AdminHome() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Overview</h1>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <p className="font-medium text-slate-900">Dashboard metrics are not connected yet.</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Use Tours to manage tour content, Upcoming Tours to update Hero departure dates, and Leads to review customer enquiries.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/admin/upcoming-tours"
            className="rounded-lg bg-saffron-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-saffron-600"
          >
            Manage Upcoming Tours
          </Link>
          <Link
            href="/admin/tours"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Manage All Tours
          </Link>
        </div>
      </div>
    </div>
  );
}
