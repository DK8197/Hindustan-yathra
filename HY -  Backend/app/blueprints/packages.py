import json
import re
from flask import Blueprint, jsonify

from app import cache, limiter
from app.models.tour import Tour

packages_bp = Blueprint("packages", __name__)
_BRAND_YATHRA_RE = re.compile(r"\bHindustan\s+Yathra\b", re.IGNORECASE)


def _normalize_brand(value: str | None) -> str:
    if not isinstance(value, str):
        return ""
    return _BRAND_YATHRA_RE.sub("Hindustan Yatra", value)


def _normalize_tour_data(tour: Tour) -> dict:
    raw = tour.json_data or {}
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except Exception:
            raw = {}
    return raw if isinstance(raw, dict) else {}


def _format_iso_utc(dt) -> str | None:
    if not dt:
        return None
    iso = dt.isoformat()
    if iso.endswith("Z") or "+" in iso:
        return iso
    return f"{iso}Z"


@packages_bp.get("/sitemap-slugs")
@limiter.limit("120 per minute")
@cache.cached(timeout=86400)
def sitemap_slugs():
    tours = (
        Tour.query.filter(Tour.active.is_(True))
        .order_by(Tour.featured.desc(), Tour.id.desc())
        .all()
    )

    items = []
    seen = set()
    for tour in tours:
        slug = (tour.slug or "").strip()
        if not slug or slug in seen:
            continue
        seen.add(slug)

        data = _normalize_tour_data(tour)
        title = data.get("title") if isinstance(data.get("title"), dict) else {}
        has_kn = bool(isinstance(title.get("kn"), str) and title.get("kn", "").strip())

        items.append(
            {
                "slug": slug,
                "updated_at": _format_iso_utc(tour.updated_at),
                "has_kn": has_kn,
                "active": True,
            }
        )

    return jsonify(items)


@packages_bp.get("/<string:slug>")
@limiter.limit("120 per minute")
@cache.cached(timeout=86400)
def package_by_slug(slug: str):
    tour = Tour.query.filter_by(slug=slug, active=True).first()
    if not tour:
        return jsonify({"error": "Package not found"}), 404

    serialized = tour.to_dict()
    data = serialized if isinstance(serialized, dict) else _normalize_tour_data(tour)

    title_map = data.get("title") if isinstance(data.get("title"), dict) else {}
    summary_map = data.get("summary") if isinstance(data.get("summary"), dict) else {}
    seo_map = data.get("seo") if isinstance(data.get("seo"), dict) else {}
    seo_titles = seo_map.get("title") if isinstance(seo_map.get("title"), dict) else {}
    seo_descriptions = (
        seo_map.get("description") if isinstance(seo_map.get("description"), dict) else {}
    )
    destinations = data.get("destinations") if isinstance(data.get("destinations"), list) else []

    title_en = _normalize_brand(
        title_map.get("en")
        or title_map.get("kn")
        or tour.slug
    )
    meta_title = _normalize_brand(seo_titles.get("en") or title_en)
    meta_description = _normalize_brand(
        seo_descriptions.get("en")
        or summary_map.get("en")
        or summary_map.get("kn")
        or ""
    )
    departure_city = (
        next((d.strip() for d in destinations if isinstance(d, str) and d.strip()), None)
        or "Hubballi"
    )

    return jsonify(
        {
            "slug": tour.slug,
            "title": title_en,
            "titles": title_map,
            "summary": summary_map,
            "meta_title": meta_title,
            "meta_titles": seo_titles,
            "meta_description": meta_description,
            "meta_descriptions": seo_descriptions,
            "departure_city": departure_city,
            "destinations": destinations,
            "duration_days": (
                tour.duration_days
                if tour.duration_days is not None
                else data.get("durationDays")
            ),
            "duration_nights": (
                tour.duration_nights
                if tour.duration_nights is not None
                else data.get("durationNights")
            ),
            "starting_price_inr": (
                tour.price_from
                if tour.price_from is not None
                else data.get("priceFrom")
            ),
            "currency": tour.currency or data.get("currency") or "INR",
            "itinerary_days": data.get("itinerary") if isinstance(data.get("itinerary"), list) else [],
            "inclusions": data.get("inclusions") if isinstance(data.get("inclusions"), dict) else {},
            "exclusions": data.get("exclusions") if isinstance(data.get("exclusions"), dict) else {},
            "faqs": data.get("faqs") if isinstance(data.get("faqs"), list) else [],
            "reviews": data.get("reviews") if isinstance(data.get("reviews"), list) else [],
            "hero_image": data.get("heroImage"),
            "category": tour.category,
            "is_domestic": bool(tour.is_domestic),
            "active": bool(tour.active),
            "updated_at": _format_iso_utc(tour.updated_at),
        }
    )
