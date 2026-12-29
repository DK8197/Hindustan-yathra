#!/usr/bin/env python3
"""
Cloudflare R2 WebP Optimizer & Cache-Control Manager for Hindustan Yatra.

Optimizes oversized R2 assets (e.g. 3840px uploads) down to crisp web dimensions
(1600px wide for hero/gallery images, 800px wide for card images) in WebP format
(quality=82, method=6, EXIF stripped) and applies 1-year immutable edge caching:
  Cache-Control: public, max-age=31536000, immutable

Usage examples:
  # Preview optimization across existing R2 objects under tours/
  python scripts/optimize-r2-images.py --mode optimize-r2 --prefix tours/ --dry-run

  # Compress oversized images in R2 and stamp immutable 1-year Cache-Control headers
  python scripts/optimize-r2-images.py --mode optimize-r2 --prefix tours/

  # Apply 1-year immutable Cache-Control headers without re-encoding objects
  python scripts/optimize-r2-images.py --mode optimize-r2 --prefix tours/ --headers-only

  # Optimize and upload a local directory to R2
  python scripts/optimize-r2-images.py --mode upload-dir --source ./media --prefix tours/new-tour
"""

from __future__ import annotations

import argparse
import io
import os
from pathlib import Path
from typing import Iterable

import boto3
from botocore.config import Config

try:
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass


CACHE_CONTROL_IMMUTABLE = "public, max-age=31536000, immutable"
IMAGE_EXTENSIONS = {".webp", ".jpg", ".jpeg", ".png"}
CARD_NAME_HINTS = ("card", "thumb", "thumbnail", "preview", "tile")


def build_r2_client():
    account_id = os.environ["R2_ACCOUNT_ID"].strip()
    access_key = os.environ["R2_ACCESS_KEY_ID"].strip()
    secret_key = os.environ["R2_SECRET_ACCESS_KEY"].strip()

    return boto3.client(
        "s3",
        region_name="auto",
        endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(retries={"max_attempts": 3, "mode": "standard"}),
    )


def infer_max_width(key: str, default_hero_width: int = 1600, card_width: int = 800) -> int:
    lowered = key.lower()
    if any(hint in lowered for hint in CARD_NAME_HINTS):
        return card_width
    return default_hero_width


def optimize_image_bytes(
    raw_bytes: bytes,
    max_width: int,
    quality: int = 82,
) -> tuple[bytes, tuple[int, int], tuple[int, int]]:
    from PIL import Image, ImageOps

    with Image.open(io.BytesIO(raw_bytes)) as img:
        oriented = ImageOps.exif_transpose(img)
        original_size = oriented.size

        if oriented.mode in ("RGBA", "LA") or (
            oriented.mode == "P" and "transparency" in oriented.info
        ):
            converted = oriented.convert("RGBA")
        elif oriented.mode != "RGB":
            converted = oriented.convert("RGB")
        else:
            converted = oriented

        width, height = converted.size
        if width > max_width:
            ratio = max_width / float(width)
            new_height = max(1, int(round(height * ratio)))
            converted = converted.resize((max_width, new_height), Image.Resampling.LANCZOS)

        final_size = converted.size
        output = io.BytesIO()
        # Save without EXIF metadata using highest WebP compression effort (method=6)
        converted.save(
            output,
            format="WEBP",
            quality=quality,
            method=6,
        )
        return output.getvalue(), original_size, final_size


def iter_r2_keys(client, bucket: str, prefix: str) -> Iterable[dict]:
    paginator = client.get_paginator("list_objects_v2")
    for page in paginator.paginate(Bucket=bucket, Prefix=prefix):
        for obj in page.get("Contents", []):
            key = obj.get("Key", "")
            ext = Path(key).suffix.lower()
            if key and ext in IMAGE_EXTENSIONS:
                yield obj


def optimize_existing_r2_objects(
    client,
    bucket: str,
    prefix: str,
    headers_only: bool,
    dry_run: bool,
    quality: int,
) -> None:
    updated_count = 0
    bytes_before_total = 0
    bytes_after_total = 0

    for obj in iter_r2_keys(client, bucket, prefix):
        key = obj["Key"]
        size_before = int(obj.get("Size", 0))

        head = client.head_object(Bucket=bucket, Key=key)
        current_cc = head.get("CacheControl", "")
        current_ct = head.get("ContentType", "")

        if headers_only:
            if current_cc == CACHE_CONTROL_IMMUTABLE and current_ct == "image/webp":
                continue
            updated_count += 1
            if dry_run:
                print(f"[DRY-RUN headers] {key} (CacheControl -> {CACHE_CONTROL_IMMUTABLE})")
                continue

            client.copy_object(
                Bucket=bucket,
                Key=key,
                CopySource={"Bucket": bucket, "Key": key},
                MetadataDirective="REPLACE",
                CacheControl=CACHE_CONTROL_IMMUTABLE,
                ContentType="image/webp" if key.lower().endswith(".webp") else (current_ct or "application/octet-stream"),
            )
            print(f"[HEADERS UPDATED] {key}")
            continue

        body = client.get_object(Bucket=bucket, Key=key)["Body"].read()
        target_width = infer_max_width(key)
        optimized_bytes, orig_dim, final_dim = optimize_image_bytes(
            body,
            max_width=target_width,
            quality=quality,
        )

        target_key = str(Path(key).with_suffix(".webp")).replace("\\", "/")
        use_optimized = (
            len(optimized_bytes) < size_before
            or orig_dim[0] > target_width
            or target_key != key
        )
        payload = optimized_bytes if use_optimized else body

        if (
            not use_optimized
            and current_cc == CACHE_CONTROL_IMMUTABLE
            and current_ct == "image/webp"
        ):
            continue

        updated_count += 1
        bytes_before_total += size_before
        bytes_after_total += len(payload)

        if dry_run:
            print(
                f"[DRY-RUN] {key} -> {target_key} "
                f"{orig_dim} -> {final_dim} "
                f"({size_before / 1024:.1f} KB -> {len(payload) / 1024:.1f} KB)"
            )
            continue

        client.put_object(
            Bucket=bucket,
            Key=target_key,
            Body=payload,
            ContentType="image/webp",
            CacheControl=CACHE_CONTROL_IMMUTABLE,
        )
        print(
            f"[OPTIMIZED] {target_key} "
            f"{orig_dim} -> {final_dim} "
            f"({size_before / 1024:.1f} KB -> {len(payload) / 1024:.1f} KB)"
        )

    saved_kb = max(0, (bytes_before_total - bytes_after_total) / 1024.0)
    print(f"Done. Processed {updated_count} R2 object(s). Saved {saved_kb:.1f} KB.")


def upload_local_directory(
    client,
    bucket: str,
    source_dir: Path,
    prefix: str,
    dry_run: bool,
    quality: int,
) -> None:
    if not source_dir.is_dir():
        raise FileNotFoundError(f"Source directory not found: {source_dir}")

    clean_prefix = prefix.strip("/")
    uploaded = 0

    for path in sorted(source_dir.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in IMAGE_EXTENSIONS:
            continue

        rel = path.relative_to(source_dir).with_suffix(".webp")
        key = f"{clean_prefix}/{rel.as_posix()}" if clean_prefix else rel.as_posix()
        raw_bytes = path.read_bytes()
        optimized_bytes, orig_dim, final_dim = optimize_image_bytes(
            raw_bytes,
            max_width=infer_max_width(key),
            quality=quality,
        )
        uploaded += 1

        if dry_run:
            print(
                f"[DRY-RUN UPLOAD] {path} -> r2://{bucket}/{key} "
                f"{orig_dim} -> {final_dim} "
                f"({len(raw_bytes) / 1024:.1f} KB -> {len(optimized_bytes) / 1024:.1f} KB)"
            )
            continue

        client.put_object(
            Bucket=bucket,
            Key=key,
            Body=optimized_bytes,
            ContentType="image/webp",
            CacheControl=CACHE_CONTROL_IMMUTABLE,
        )
        print(
            f"[UPLOADED] r2://{bucket}/{key} "
            f"{orig_dim} -> {final_dim} "
            f"({len(raw_bytes) / 1024:.1f} KB -> {len(optimized_bytes) / 1024:.1f} KB)"
        )

    print(f"Done. Processed {uploaded} local image(s).")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Optimize Hindustan Yatra images and enforce 1-year immutable R2 Cache-Control headers."
    )
    parser.add_argument(
        "--mode",
        choices=("optimize-r2", "upload-dir"),
        default="optimize-r2",
        help="Optimize existing R2 objects or batch-optimize/upload a local folder.",
    )
    parser.add_argument(
        "--prefix",
        default="tours/",
        help="R2 key prefix (default: tours/).",
    )
    parser.add_argument(
        "--source",
        type=Path,
        default=None,
        help="Local source directory when using --mode upload-dir.",
    )
    parser.add_argument(
        "--quality",
        type=int,
        default=82,
        help="WebP encoding quality (default: 82).",
    )
    parser.add_argument(
        "--headers-only",
        action="store_true",
        help="Only apply immutable Cache-Control headers on R2 without re-encoding.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Inspect savings without writing back to Cloudflare R2.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    bucket = os.environ["R2_BUCKET"].strip()
    client = build_r2_client()

    if args.mode == "upload-dir":
        if not args.source:
            raise SystemExit("--source is required when --mode upload-dir is set")
        upload_local_directory(
            client=client,
            bucket=bucket,
            source_dir=args.source,
            prefix=args.prefix,
            dry_run=args.dry_run,
            quality=args.quality,
        )
    else:
        optimize_existing_r2_objects(
            client=client,
            bucket=bucket,
            prefix=args.prefix,
            headers_only=args.headers_only,
            dry_run=args.dry_run,
            quality=args.quality,
        )


if __name__ == "__main__":
    main()
