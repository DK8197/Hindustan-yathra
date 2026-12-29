import json
import os
import threading
import urllib.request
from flask import current_app


def _post_revalidate_webhook(url: str, secret: str, slugs: list[str] | None) -> None:
    try:
        payload = json.dumps({"slugs": slugs or []}).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            method="POST",
            headers={
                "Authorization": f"Bearer {secret}",
                "Content-Type": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=5):
            pass
    except Exception:
        # Non-blocking background notification; never fail admin writes if offline.
        pass


def clear_backend_cache_and_revalidate(slugs: list[str] | None = None) -> None:
    """Clear Flask SimpleCache/Redis tour caches and trigger Next.js ISR webhook."""
    from app import cache, redis_client

    try:
        cache.clear()
    except Exception:
        pass

    try:
        redis_client.delete("tours:all")
    except Exception:
        pass

    if current_app and current_app.config.get("TESTING"):
        return

    nextjs_url = (
        os.getenv("NEXTJS_URL")
        or os.getenv("FRONTEND_URL")
        or os.getenv("NEXT_PUBLIC_SITE_URL")
        or ""
    ).strip().rstrip("/")
    secret = (os.getenv("REVALIDATE_SECRET") or "").strip()

    if not nextjs_url or not secret:
        return

    webhook_url = f"{nextjs_url}/api/revalidate"
    thread = threading.Thread(
        target=_post_revalidate_webhook,
        args=(webhook_url, secret, slugs),
        daemon=True,
    )
    thread.start()
