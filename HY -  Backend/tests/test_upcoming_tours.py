from datetime import timedelta

import pytest

from app import create_app, db
from app.models.tour import Tour
from app.models.upcoming_tour import get_ist_today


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


def _create_sample_tour(slug="kashi-yatra", duration_days=5, active=True):
    tour = Tour(
        slug=slug,
        category="pilgrimage",
        featured=True,
        active=active,
        is_domestic=True,
        price_from=18500,
        currency="INR",
        duration_days=duration_days,
        duration_nights=max(duration_days - 1, 0),
        json_data={
            "id": slug,
            "slug": slug,
            "category": "pilgrimage",
            "title": {"en": "Kashi Yatra", "kn": "ಕಾಶಿ ಯಾತ್ರೆ"},
            "summary": {"en": "Sacred pilgrimage", "kn": "ಪವಿತ್ರ ಯಾತ್ರೆ"},
            "heroImage": "https://cdn.hindustanyatra.com/tours/kashi/hero.jpg",
            "priceFrom": 18500,
            "durationDays": duration_days,
            "durationNights": max(duration_days - 1, 0),
        },
    )
    db.session.add(tour)
    db.session.commit()
    return tour


def test_create_upcoming_tour_computes_default_end_date(client):
    tour = _create_sample_tour(duration_days=5)
    today = get_ist_today()
    start = today + timedelta(days=5)

    res = client.post(
        "/api/v1/upcoming-tours/admin",
        json={
            "tour_id": tour.id,
            "start_date": start.isoformat(),
            "badge_note": "Limited Seats",
        },
    )
    assert res.status_code == 201
    data = res.get_json()
    assert data["slug"] == "kashi-yatra"
    assert data["start_date"] == start.isoformat()
    assert data["end_date"] == (start + timedelta(days=4)).isoformat()
    assert data["status"] == "upcoming"
    assert data["is_ongoing"] is False
    assert data["badge_note"] == "Limited Seats"


def test_public_endpoint_marks_current_date_as_ongoing_and_orders_first(client):
    ongoing_tour = _create_sample_tour(slug="ongoing-tour", duration_days=3)
    future_tour = _create_sample_tour(slug="future-tour", duration_days=4)
    past_tour = _create_sample_tour(slug="past-tour", duration_days=2)

    today = get_ist_today()

    client.post(
        "/api/v1/upcoming-tours/admin",
        json={
            "tour_id": future_tour.id,
            "start_date": (today + timedelta(days=10)).isoformat(),
        },
    )
    client.post(
        "/api/v1/upcoming-tours/admin",
        json={
            "tour_id": ongoing_tour.id,
            "start_date": (today - timedelta(days=1)).isoformat(),
            "end_date": (today + timedelta(days=1)).isoformat(),
        },
    )
    client.post(
        "/api/v1/upcoming-tours/admin",
        json={
            "tour_id": past_tour.id,
            "start_date": (today - timedelta(days=10)).isoformat(),
            "end_date": (today - timedelta(days=5)).isoformat(),
        },
    )

    public_res = client.get("/api/v1/upcoming-tours")
    assert public_res.status_code == 200
    items = public_res.get_json()
    slugs = [item["slug"] for item in items]

    assert slugs == ["ongoing-tour", "future-tour"]
    assert items[0]["is_ongoing"] is True
    assert items[0]["status"] == "ongoing"
    assert items[1]["is_ongoing"] is False
    assert items[1]["status"] == "upcoming"


def test_admin_can_update_dates_to_make_tour_ongoing_and_delete(client):
    tour = _create_sample_tour(slug="goa-escape", duration_days=3)
    today = get_ist_today()

    create_res = client.post(
        "/api/v1/upcoming-tours/admin",
        json={
            "tour_id": tour.id,
            "start_date": (today + timedelta(days=7)).isoformat(),
        },
    )
    entry_id = create_res.get_json()["id"]

    update_res = client.put(
        f"/api/v1/upcoming-tours/admin/{entry_id}",
        json={
            "start_date": today.isoformat(),
            "end_date": (today + timedelta(days=2)).isoformat(),
            "badge_note": "Departing Today!",
        },
    )
    assert update_res.status_code == 200
    updated = update_res.get_json()
    assert updated["is_ongoing"] is True
    assert updated["status"] == "ongoing"
    assert updated["badge_note"] == "Departing Today!"

    del_res = client.delete(f"/api/v1/upcoming-tours/admin/{entry_id}")
    assert del_res.status_code == 200
    assert client.get("/api/v1/upcoming-tours/admin").get_json() == []


def test_rejects_end_date_before_start_date(client):
    tour = _create_sample_tour(slug="mysuru-heritage", duration_days=2)
    today = get_ist_today()

    res = client.post(
        "/api/v1/upcoming-tours/admin",
        json={
            "tour_id": tour.id,
            "start_date": (today + timedelta(days=5)).isoformat(),
            "end_date": (today + timedelta(days=2)).isoformat(),
        },
    )
    assert res.status_code == 400
