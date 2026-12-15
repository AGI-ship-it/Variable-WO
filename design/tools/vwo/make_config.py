"""Writes design-system.config.json and one stylesheet per app component.

  npm run components     after editing tools/vwo/*.py (then rebuilds the portal files and index.html)

Files this writes: design-system.config.json, src/styles/components/<app component>.css,
and the stories and docs of the app components (removed first, so the builder writes them fresh)."""
import json
import pathlib
import shutil
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from components_b import COMPONENTS  # noqa: E402
from foundations import CONFIG  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
PFX = CONFIG["class_prefix"]


def main():
    css_dir = ROOT / "src/styles/components"
    css_dir.mkdir(parents=True, exist_ok=True)
    cfg = json.loads(json.dumps(CONFIG))
    cfg["components"] = {"add": []}
    for c in COMPONENTS:
        (css_dir / f"{c['slug']}.css").write_text(
            f"/* {c['name']}. Generated from tools/vwo: edit there, then run `npm run components`. */\n" + c["css"].replace("PFX-", PFX + "-"), encoding="utf-8")
        cfg["components"]["add"].append({k: v for k, v in c.items() if k not in ("css", "source")})
        for old in (ROOT / "src/components").glob(f"**/{c['slug']}.*"):
            shutil.rmtree(old) if old.is_dir() else old.unlink()
    (ROOT / "design-system.config.json").write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(COMPONENTS)} app components written")


if __name__ == "__main__":
    main()
