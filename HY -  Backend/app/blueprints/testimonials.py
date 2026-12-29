from flask import Blueprint, jsonify

from app import cache

testimonials_bp = Blueprint("testimonials", __name__)


@testimonials_bp.get("")
@cache.cached(timeout=86400)
def list_testimonials():
    return jsonify([
        {"id": 1, "name": "Traveler", "message": "Excellent experience"}
    ])
