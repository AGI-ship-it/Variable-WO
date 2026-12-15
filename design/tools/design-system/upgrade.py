#!/usr/bin/env python3
"""Upgrade this design-system project to the newest installed skill, then rebuild.

npm run upgrade             find the skill, copy its scripts into tools/design-system/, rebuild
npm run upgrade -- PATH     use the skill at PATH (folder that contains SKILL.md)
npm run upgrade -- --reset  also replace files you edited (backed up to .design-system/backup/, custom.css kept)
python3 ~/.claude/skills/design-system-builder/scripts/upgrade.py --project PATH   upgrade an older project that has no upgrade command yet

Looks in: $DS_SKILL, ~/.claude/skills/design-system-builder, ./.claude/skills/design-system-builder,
~/.claude/plugins/**/design-system-builder. Your edited components are kept; untouched ones are updated.
"""
import os, re, sys, shutil, pathlib, subprocess

HERE = pathlib.Path(__file__).resolve().parent
# run from a project folder (npm run upgrade) or point at one: --project PATH
_p = sys.argv[sys.argv.index("--project") + 1] if "--project" in sys.argv else None
PROJECT = pathlib.Path(_p).resolve() if _p else (pathlib.Path.cwd() if (pathlib.Path.cwd() / "design-system.config.json").exists() else HERE.parent.parent)
TOOLS = PROJECT / "tools" / "design-system"


def version(skill):
    m = re.search(r"skill version ([\d.]+)", (skill / "SKILL.md").read_text(encoding="utf-8", errors="ignore"))
    return tuple(int(x) for x in m.group(1).split(".")) if m else (0,)


def candidates():
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("-") and sys.argv[i - 1] != "--project"]
    if args:
        yield pathlib.Path(args[0]).expanduser()
    if os.environ.get("DS_SKILL"):
        yield pathlib.Path(os.environ["DS_SKILL"]).expanduser()
    home = pathlib.Path.home() / ".claude"
    yield home / "skills" / "design-system-builder"
    yield PROJECT.parent / ".claude" / "skills" / "design-system-builder"
    yield PROJECT / ".claude" / "skills" / "design-system-builder"
    if (home / "plugins").exists():
        yield from (p.parent for p in (home / "plugins").rglob("design-system-builder/SKILL.md"))


def main():
    if "--check" in sys.argv:  # used by `npm run storybook`: tell, never change files
        try:
            found = [c for c in candidates() if (c / "SKILL.md").exists()]
            if found:
                skill = max(found, key=version)
                cur = (PROJECT / ".design-system" / "version").read_text().strip() if (PROJECT / ".design-system" / "version").exists() else "0"
                if version(skill) > tuple(int(x) for x in cur.split(".") if x.isdigit()):
                    print(f"\n  ↑ design-system-builder v{'.'.join(map(str, version(skill)))} is installed (this project: v{cur}). Run: npm run upgrade\n")
        except Exception:
            pass
        return
    found = [c for c in candidates() if (c / "SKILL.md").exists() and (c / "scripts" / "build_storybook.py").exists()]
    if not found:
        sys.exit("No installed design-system-builder skill found. Pass its folder: npm run upgrade -- /path/to/design-system-builder")
    skill = max(found, key=version)
    cur = (PROJECT / ".design-system" / "version").read_text().strip() if (PROJECT / ".design-system" / "version").exists() else "unknown"
    new = ".".join(map(str, version(skill)))
    print(f"Project built with skill v{cur}. Installed skill: v{new} ({skill})")
    TOOLS.mkdir(parents=True, exist_ok=True)
    for f in (skill / "scripts").iterdir():
        if f.is_file() and f.suffix in (".py", ".mjs", ".js", ".ts", ".tsx", ".json") and f.resolve() != (TOOLS / f.name).resolve():
            shutil.copy2(f, TOOLS / f.name)
    # assets (Lucide icon names and other data) sit next to the scripts folder, as in the skill
    if (skill / "assets").is_dir():
        shutil.copytree(skill / "assets", TOOLS.parent / "assets", dirs_exist_ok=True)
        for f in (skill / "assets").glob("*.json"):
            shutil.copy2(f, TOOLS / f.name)
    cmd = [sys.executable, str(TOOLS / "build_storybook.py"), "design-system.config.json", "."]
    if "--reset" in sys.argv:
        # adopt everything new: back up your files first, rebuild all, keep your custom.css
        import datetime
        bk = PROJECT / ".design-system" / "backup" / datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
        bk.mkdir(parents=True)
        shutil.copytree(PROJECT / "src", bk / "src")
        for f in ("package.json", "README.md"):
            if (PROJECT / f).exists():
                shutil.copy2(PROJECT / f, bk / f)
        subprocess.run(cmd + ["--force"], cwd=PROJECT, check=True)
        if (bk / "src/styles/custom.css").exists():
            shutil.copy2(bk / "src/styles/custom.css", PROJECT / "src/styles/custom.css")
        print(f"Reset done. Your previous files are in {bk.relative_to(PROJECT)}")
    else:
        subprocess.run(cmd, cwd=PROJECT, check=True)
    print("Done. Run: npm install && npm run storybook")


if __name__ == "__main__":
    main()
