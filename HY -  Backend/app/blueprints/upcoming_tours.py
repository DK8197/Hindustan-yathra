from datetime import date, datetime, timedelta

from flask import Blueprint, jsonify, request

from app import cache, db, limiter
from app.models.tour import Tour
from app.models.upcoming_tour import UpcomingTour, get_ist_today
from app.utils.revalidation import clear_backend_cache_and_revalidate

upcoming_tours_bp = Blueprint("upcoming_tours", __name__)


def _parse_iso_date(value: object) -> date | None:
    if not isinstance(value, str):
        return None
    raw = value.strip()
    if not raw:
        return None
    try:
        return datetime.strptime(raw, "%Y-%m-%d").date()
    except ValueError:
        return None


def _resolve_tour(payload: dict) -> Tour | None:
    tour_id = payload.get("tour_id")
    slug = payload.get("slug")
    if tour_id is not None:
        try:
            return db.session.get(Tour, int(tour_id))
        except (TypeError, ValueError):
            return None
    if isinstance(slug, str) and slug.strip():
        return Tour.query.filter_by(slug=slug.strip()).first()
    return None


@upcoming_tours_bp.get("")
@limiter.limit("120 per minute")
@cache.cached(timeout=86400)
def list_public_upcoming_tours():
    """Return active upcoming and currently ongoing tours for the hero carousel."""
    today = get_ist_today()
    # Keep a 1-day lookback buffer so client timezone checks near midnight stay consistent.
    cutoff = today - timedelta(days=1)

    records = (
        UpcomingTour.query.join(Tour, UpcomingTour.tour_id == Tour.id)
        .filter(
            UpcomingTour.active.is_(True),
            Tour.active.is_(True),
            UpcomingTour.end_date >= cutoff,
        )
        .order_by(
            UpcomingTour.start_date.asc(),
            UpcomingTour.display_order.asc(),
            UpcomingTour.id.asc(),
        )
        .all()
    )

    serialized = [record.to_dict(reference_date=today) for record in records]
    # Surface ongoing tours first, then soonest upcoming departures.
    serialized.sort(
        key=lambda item: (
            0 if item["is_ongoing"] else 1,
            item["start_date"],
            item["display_order"],
            item["id"],
        )
    )
    return jsonify(serialized)


@upcoming_tours_bp.get("/admin")
def list_admin_upcoming_tours():
    """Return all upcoming tour schedules for the admin dashboard."""
    today = get_ist_today()
    records = (
        UpcomingTour.query.join(Tour, UpcomingTour.tour_id == Tour.id)
        .order_by(
            UpcomingTour.start_date.asc(),
            UpcomingTour.display_order.asc(),
            UpcomingTour.id.desc(),
        )
        .all()
    )
    return jsonify([record.to_dict(reference_date=today) for record in records])


@upcoming_tours_bp.post("/admin")
def create_upcoming_tour():
    """Create a new upcoming tour schedule."""
    data = request.get_json(silent=True) or {}
    tour = _resolve_tour(data)
    if not tour:
        return jsonify({"error": "Valid tour_id or slug is required"}), 404

    start_date = _parse_iso_date(data.get("start_date"))
    if not start_date:
        return jsonify({"error": "Valid start_date (YYYY-MM-DD) is required"}), 400

    raw_end = data.get("end_date")
    if raw_end is not None and str(raw_end).strip():
        end_date = _parse_iso_date(raw_end)
        if not end_date:
            return jsonify({"error": "Invalid end_date format (expected YYYY-MM-DD)"}), 400
    else:
        end_date = UpcomingTour.compute_default_end_date(start_date, tour.duration_days)

    if end_date < start_date:
        return jsonify({"error": "end_date cannot be earlier than start_date"}), 400

    badge_note = str(data.get("badge_note") or "").strip()[:160] or None
    try:
        display_order = int(data.get("display_order", 1))
    except (TypeError, ValueError):
        display_order = 1

    entry = UpcomingTour(
        tour_id=tour.id,
        start_date=start_date,
        end_date=end_date,
        badge_note=badge_note,
        active=bool(data.get("active", True)),
        display_order=display_order,
    )
    db.session.add(entry)
    db.session.commit()
    clear_backend_cache_and_revalidate([tour.slug])

    return jsonify(entry.to_dict()), 201


@upcoming_tours_bp.route("/admin/<int:entry_id>", methods=["PUT", "PATCH"])
def update_upcoming_tour(entry_id: int):
    """Update dates, note, order, tour, or active status of an upcoming tour."""
    entry = db.session.get(UpcomingTour, entry_id)
    if not entry:
        return jsonify({"error": "Upcoming tour schedule not found"}), 404

    data = request.get_json(silent=True) or {}

    if "tour_id" in data or "slug" in data:
        tour = _resolve_tour(data)
        if not tour:
            return jsonify({"error": "Tour not found"}), 404
        entry.tour_id = tour.id
        entry.tour = tour

    new_start = entry.start_date
    if "start_date" in data:
        parsed_start = _parse_iso_date(data.get("start_date"))
        if not parsed_start:
            return jsonify({"error": "Invalid start_date format (expected YYYY-MM-DD)"}), 400
        new_start = parsed_start

    new_end = entry.end_date
    if "end_date" in data:
        raw_end = data.get("end_date")
        if raw_end is None or not str(raw_end).strip():
            duration = entry.tour.duration_days if entry.tour else 1
            new_end = UpcomingTour.compute_default_end_date(new_start, duration)
        else:
            parsed_end = _parse_iso_date(raw_end)
            if not parsed_end:
                return jsonify({"error": "Invalid end_date format (expected YYYY-MM-DD)"}), 400
            new_end = parsed_end
    elif "start_date" in data and new_end < new_start:
        duration = entry.tour.duration_days if entry.tour else 1
        new_end = UpcomingTour.compute_default_end_date(new_start, duration)

    if new_end < new_start:
        return jsonify({"error": "end_date cannot be earlier than start_date"}), 400

    entry.start_date = new_start
    entry.end_date = new_end

    if "badge_note" in data:
        entry.badge_note = str(data.get("badge_note") or "").strip()[:160] or None

    if "active" in data:
        entry.active = bool(data.get("active"))

    if "display_order" in data:
        try:
            entry.display_order = int(data.get("display_order"))
        except (TypeError, ValueError):
            return jsonify({"error": "display_order must be an integer"}), 400

    db.session.commit()
    slugs = [entry.tour.slug] if entry.tour and entry.tour.slug else None
    clear_backend_cache_and_revalidate(slugs)
    return jsonify(entry.to_dict()), 200


@upcoming_tours_bp.delete("/admin/<int:entry_id>")
def delete_upcoming_tour(entry_id: int):
    """Remove an upcoming tour schedule."""
    entry = db.session.get(UpcomingTour, entry_id)
    if not entry:
        return jsonify({"error": "Upcoming tour schedule not found"}), 404

    slugs = [entry.tour.slug] if entry.tour and entry.tour.slug else None
    db.session.delete(entry)
    db.session.commit()
    clear_backend_cache_and_revalidate(slugs)
    return jsonify({"success": True, "deleted_id": entry_id}), 200
