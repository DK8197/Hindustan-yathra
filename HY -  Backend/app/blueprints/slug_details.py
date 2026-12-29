from flask import Blueprint, jsonify, request

from app import cache, db, limiter
from app.models.tour import Tour
from app.utils.revalidation import clear_backend_cache_and_revalidate

details_bp = Blueprint("details", __name__)


@details_bp.get("")
@limiter.limit("60 per minute")
@cache.cached(timeout=86400)
def list_tours():
    tours = Tour.query.filter_by(active=True).all()
    return jsonify([tour.to_dict() for tour in tours])


@details_bp.post("")
def create_tour():
    payload = request.get_json(silent=True) or {}
    tour = Tour(
        title=payload.get("title", "Untitled"),
        slug=payload.get("slug", "untitled"),
        category=payload.get("category"),
        duration_days=payload.get("duration_days", 1),
        destination=payload.get("destination"),
        short_description=payload.get("short_description"),
        price=payload.get("price"),
        active=payload.get("active", True),
        published=payload.get("published", False),
        language=payload.get("language", "en"),
    )
    db.session.add(tour)
    db.session.commit()
    clear_backend_cache_and_revalidate([tour.slug])
    return jsonify(tour.to_dict()), 201


@details_bp.get("/<string:tour_id>")
@limiter.limit("120 per minute")
@cache.cached(timeout=86400)
def get_tour(tour_id):
    tour = Tour.query.filter_by(slug=tour_id, active=True).first_or_404()
    return jsonify(tour.to_dict())