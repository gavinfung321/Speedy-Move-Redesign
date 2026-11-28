"""Place the compressed photos where the site already asks for them."""

import importlib.util
import shutil
from pathlib import Path

source_file = Path(__file__).resolve().parent / "copy-used-photos.py"
spec = importlib.util.spec_from_file_location("copy_used_photos", source_file)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
used_paths = module.used_paths

ROOT = Path(__file__).resolve().parents[1]
source = Path.home() / "Desktop" / "speedy-photos-used"
destination = ROOT / "public" / "wp-content" / "uploads"

copied = 0
missing = 0
for relative in used_paths():
    origin = source / relative
    if not origin.is_file():
        missing += 1
        print("missing", relative)
        continue
    target = destination / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(origin, target)
    copied += 1

print("copied", copied)
print("missing", missing)
print("folder", destination)
