#!/usr/bin/env python3
"""Check the running Herdr window after an install.

    python3 verify.py            check, take a screenshot, compare regions with the last run
    python3 verify.py --accept   also make this run the reference for the next comparisons

1. `herdr-app status`: no load errors, and the chowdr-herdr-ctrl layout is the one shown.
2. `herdr-app shot`, cropped into fixed regions of the chrome (top bar, sidebar, header row,
   bottom bar). Terminal contents are left out on purpose. The crops are kept in
   ~/.cache/herdr-config/verify/<time>/ (the last 10 runs; never in the repository) and compared with the
   reference run: the share of pixels that changed, per region.

A changed region is not an error: it says where to look. Pillow comes from Fedora
(python3-pillow). Exits 1 on a load error or the wrong layout.
"""
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image, ImageChops

OUT = Path.home() / ".cache" / "herdr-config" / "verify"
LAYOUT = "chowdr-herdr-ctrl"
# (name, left, top, right, bottom) as fractions of the window.
REGIONS = [
    ("top-bar", 0.0, 0.0, 1.0, 0.045),
    ("sidebar", 0.0, 0.0, 0.14, 1.0),
    ("header-row", 0.14, 0.045, 1.0, 0.095),
    ("bottom-bar", 0.0, 0.965, 1.0, 1.0),
]
THRESHOLD = 24  # per-channel difference below this is noise (cursor blink, antialiasing)


def status() -> dict:
    return json.loads(subprocess.run(["herdr-app", "status"], capture_output=True, text=True, check=True).stdout)


def changed(a: Image.Image, b: Image.Image) -> float:
    if a.size != b.size:
        return 1.0
    diff = ImageChops.difference(a.convert("RGB"), b.convert("RGB")).convert("L").point(lambda v: 255 if v > THRESHOLD else 0)
    return sum(diff.histogram()[255:]) / (a.size[0] * a.size[1])


def main() -> int:
    s = status()
    ok = True
    if s.get("errors"):
        ok = False
        print("load errors:")
        for e in s["errors"]:
            print("  " + e.strip().splitlines()[0])
    if s.get("layout") != LAYOUT:
        ok = False
        print(f"layout is {s.get('layout')!r}, expected {LAYOUT!r}")

    run = OUT / time.strftime("%Y%m%d-%H%M%S")
    run.mkdir(parents=True, exist_ok=True)
    shot = run / "window.png"
    subprocess.run(["herdr-app", "shot", str(shot)], capture_output=True, check=True)
    img = Image.open(shot)
    w, h = img.size
    ref = OUT / "reference"
    print(f"{'region':<12} change vs reference")
    for name, l, t, r, b in REGIONS:
        crop = img.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
        crop.save(run / f"{name}.png")
        old = ref / f"{name}.png"
        note = f"{changed(crop, Image.open(old)) * 100:5.1f}%" if old.exists() else "  (no reference yet)"
        print(f"{name:<12} {note}")
    shot.unlink()  # the full frame shows terminal contents; keep only the chrome crops
    if "--accept" in sys.argv or not ref.exists():
        shutil.rmtree(ref, ignore_errors=True)
        shutil.copytree(run, ref)
        print("reference set to this run")
    # Keep the reference and the last 10 runs of this script's own crops.
    for old_run in sorted(p for p in OUT.iterdir() if p.name != "reference")[:-10]:
        shutil.rmtree(old_run)
    print(f"crops: {run}")
    print("OK" if ok else "FAILED")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
