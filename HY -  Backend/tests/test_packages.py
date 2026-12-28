import pytest

from app import create_app, db
from app.models.tour import Tour


@pytest.fixture
def client():
    app = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        }
    )
    with app.app_context():
        db.create_all()
        yield app.test_client()
        db.session.remove()
        db.drop_all()


def _seed_tour(slug: str, active: bool = True, with_kn: bool = True, price=24999):
    title = {"en": "Kashi Yatra 10 Days Tour"}
    if with_kn:
        title["kn"] = "ಕಾಶಿ ಯಾತ್ರೆ 10 ದಿನಗಳ ಪ್ರವಾಸ"

    tour = Tour(
        slug=slug,
        category="pilgrimage",
        featured=True,
        active=active,
        is_domestic=True,
        price_from=price,
        currency="INR",
        duration_days=10,
        duration_nights=9,
        json_data={
            "id": slug,
            "slug": slug,
            "category": "pilgrimage",
            "title": title,
            "summary": {"en": "Sacred Kashi pilgrimage from Hubballi."},
            "destinations": ["Hubballi", "Varanasi", "Ayodhya"],
            "heroImage": "https://cdn.hindustanyatra.com/tours/kashi/hero.jpg",
            "priceFrom": price,
            "durationDays": 10,
            "durationNights": 9,
            "itinerary": [{"day": 1, "title": "Arrival in Varanasi", "description": "Ganga Aarti"}],
            "inclusions": {"en": ["AC Coach", "Hotels"]},
            "exclusions": {"en": ["Personal expenses"]},
            "faqs": [{"question": "Does it depart from Hubli?", "answer": "Yes, via Hubballi."}],
            "seo": {
                "title": {"en": "Kashi Yatra 10 Days Tour | Hindustan Yatra"},
                "description": {"en": "Book Kashi Yatra 10 Days Tour from Hubballi."},
            },
        },
    )
    db.session.add(tour)
    db.session.commit()
    return tour


def test_sitemap_slugs_filters_inactive_and_tracks_kannada(client):
    _seed_tour("kashi-10-days", active=True, with_kn=True)
    _seed_tour("goa-3-days", active=True, with_kn=False)
    _seed_tour("archived-tour", active=False, with_kn=True)

    res = client.get("/api/v1/packages/sitemap-slugs")
    assert res.status_code == 200
    items = res.get_json()
    slugs = {item["slug"]: item for item in items}

    assert "kashi-10-days" in slugs
    assert slugs["kashi-10-days"]["has_kn"] is True
    assert slugs["kashi-10-days"]["updated_at"] is not None

    assert "goa-3-days" in slugs
    assert slugs["goa-3-days"]["has_kn"] is False

    assert "archived-tour" not in slugs


def test_package_by_slug_returns_structured_seo_fields(client):
    _seed_tour("kashi-10-days", active=True, with_kn=True, price=24999)

    res = client.get("/api/v1/packages/kashi-10-days")
    assert res.status_code == 200
    data = res.get_json()

    assert data["slug"] == "kashi-10-days"
    assert data["title"] == "Kashi Yatra 10 Days Tour"
    assert data["meta_title"] == "Kashi Yatra 10 Days Tour | Hindustan Yatra"
    assert data["meta_description"] == "Book Kashi Yatra 10 Days Tour from Hubballi."
    assert data["departure_city"] == "Hubballi"
    assert data["duration_days"] == 10
    assert data["starting_price_inr"] == 24999
    assert len(data["itinerary_days"]) == 1
    assert data["inclusions"]["en"] == ["AC Coach", "Hotels"]
    assert len(data["faqs"]) == 1
    assert data["updated_at"] is not None


def test_package_by_slug_returns_404_for_missing_or_inactive(client):
    _seed_tour("inactive-tour", active=False)

    assert client.get("/api/v1/packages/inactive-tour").status_code == 404
    assert client.get("/api/v1/packages/does-not-exist").status_code == 404
