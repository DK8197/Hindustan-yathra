from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from app import db


IST_ZONE = ZoneInfo("Asia/Kolkata")


def get_ist_today() -> date:
    """Return the current calendar date in Asia/Kolkata."""
    return datetime.now(IST_ZONE).date()


class UpcomingTour(db.Model):
    """Scheduled departure window for a tour showcased on the hero carousel."""

    __tablename__ = "upcoming_tours"

    id = db.Column(db.Integer, primary_key=True)
    tour_id = db.Column(
        db.Integer,
        db.ForeignKey("tours.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    start_date = db.Column(db.Date, nullable=False, index=True)
    end_date = db.Column(db.Date, nullable=False, index=True)
    badge_note = db.Column(db.String(160), nullable=True)
    active = db.Column(db.Boolean, nullable=False, default=True, index=True)
    display_order = db.Column(db.Integer, nullable=False, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    tour = db.relationship(
        "Tour",
        backref=db.backref(
            "upcoming_schedules",
            lazy="dynamic",
            cascade="all, delete-orphan",
        ),
    )

    @staticmethod
    def compute_default_end_date(start: date, duration_days: int | None) -> date:
        """Compute inclusive end date from start date and tour durationDays."""
        days = duration_days if isinstance(duration_days, int) and duration_days > 0 else 1
        return start + timedelta(days=days - 1)

    def status_for_date(self, reference_date: date | None = None) -> str:
        """Classify schedule as 'ongoing', 'upcoming', or 'completed'."""
        today = reference_date or get_ist_today()
        if self.start_date <= today <= self.end_date:
            return "ongoing"
        if today < self.start_date:
            return "upcoming"
        return "completed"

    def to_dict(self, reference_date: date | None = None) -> dict:
        today = reference_date or get_ist_today()
        status = self.status_for_date(today)
        tour_data = self.tour.to_dict() if self.tour else {}

        return {
            "id": self.id,
            "tour_id": self.tour_id,
            "slug": self.tour.slug if self.tour else tour_data.get("slug"),
            "title": tour_data.get("title", {}),
            "summary": tour_data.get("summary", {}),
            "heroImage": tour_data.get("heroImage"),
            "destinations": tour_data.get("destinations", []),
            "category": self.tour.category if self.tour else tour_data.get("category"),
            "durationDays": tour_data.get("durationDays"),
            "durationNights": tour_data.get("durationNights"),
            "priceFrom": tour_data.get("priceFrom"),
            "currency": tour_data.get("currency", "INR"),
            "isDomestic": bool(self.tour.is_domestic) if self.tour else True,
            "tourActive": bool(self.tour.active) if self.tour else False,
            "start_date": self.start_date.isoformat(),
            "end_date": self.end_date.isoformat(),
            "badge_note": self.badge_note or "",
            "active": bool(self.active),
            "display_order": self.display_order,
            "status": status,
            "is_ongoing": status == "ongoing",
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
