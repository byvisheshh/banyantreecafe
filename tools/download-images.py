#!/usr/bin/env python3
"""
Download every photo the site uses into assets/img/, so it works offline
and doesn't depend on other websites.

Usage (from the site's folder):
    python3 tools/download-images.py

The script reads each <img src="assets/img/..." data-remote="https://...">
pair in index.html, plus the featured dish in js/menu-data.js. It saves the
remote photo under the local name. Files that already exist are skipped,
so you can drop in your own photo under the same name and it will be kept.
"""
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
MENU = (ROOT / "js" / "menu-data.js").read_text(encoding="utf-8")

pairs = re.findall(r'src="(assets/img/[^"]+)"\s+data-remote="([^"]+)"', HTML)
pairs += re.findall(r"img:\s*'(assets/img/[^']+)',\s*remote:\s*'([^']+)'", MENU)

seen = {}
for local, remote in pairs:
    seen.setdefault(local, remote.replace("&amp;", "&"))

ok, skipped, failed = 0, 0, []
for local, remote in seen.items():
    dest = ROOT / local
    if dest.exists() and dest.stat().st_size > 0:
        skipped += 1
        continue
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(remote, headers={
        "User-Agent": "Mozilla/5.0 (site image download)",
        "Accept": "image/avif,image/webp,image/jpeg,image/png,*/*",
    })
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            data = r.read()
        if len(data) < 1024:
            raise ValueError("file too small, probably not an image")
        dest.write_bytes(data)
        ok += 1
        print(f"  saved  {local}")
    except Exception as exc:  # noqa: BLE001
        failed.append((local, remote, exc))
        print(f"  FAILED {local}  ({exc})")

print(f"\n{ok} downloaded, {skipped} already present, {len(failed)} failed.")
if failed:
    print("For any that failed: save the photo manually under the same name in assets/img/.")
    sys.exit(1)
