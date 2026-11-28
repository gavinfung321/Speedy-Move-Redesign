"""Copy only the WordPress uploads this site actually uses.

Usage:
    python tools/copy-used-photos.py "C:\\path\\to\\unzipped\\uploads"
"""

import html
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXTS = {".html", ".css", ".tsx", ".ts", ".json"}
PATTERN = re.compile(r"https://speedy-move\.com(/wp-content/uploads/[^\"'\s>]+)")
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def used_paths():
    found = set()
    for path in ROOT.rglob("*"):
        if path.suffix.lower() not in EXTS:
            continue
        if any(part in path.parts for part in ("node_modules", ".next", ".git")):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        found.update(PATTERN.findall(text))

    relative = set()
    for raw in found:
        url = html.unescape(raw.split("?")[0]).replace("\\/", "/")
        url = url.split('"')[0].split("'")[0].split(")")[0].strip()
        prefix = "/wp-content/uploads/"
        if not url.startswith(prefix):
            continue
        name = Path(url).suffix.lower()
        if name not in IMAGE_EXTS:
            continue
        relative.add(Path(url[len(prefix) :]))
    return sorted(relative)


def uploads_root(source: Path) -> Path:
    if (source / "uploads").is_dir() and not any(source.glob("20*")):
        return source / "uploads"
    return source


def main():
    if len(sys.argv) != 2:
        print('Usage: python tools/copy-used-photos.py "C:\\\\path\\\\to\\\\unzipped\\\\uploads"')
        sys.exit(1)

    source = uploads_root(Path(sys.argv[1]))
    if not source.is_dir():
        print("Folder not found:", source)
        sys.exit(1)

    destination = Path.home() / "Desktop" / "speedy-photos-used"
    if destination.exists():
        shutil.rmtree(destination)
    destination.mkdir(parents=True)

    copied = 0
    missing = []
    for relative in used_paths():
        origin = source / relative
        if not origin.is_file():
            missing.append(str(relative))
            continue
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(origin, target)
        copied += 1

    print("copied", copied)
    print("missing", len(missing))
    print("folder", destination)
    if missing:
        print("--- missing sample ---")
        for item in missing[:15]:
            print(item)


if __name__ == "__main__":
    main()
