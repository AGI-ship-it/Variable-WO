"""One command to rebuild everything from tools/vwo: config, portal files and index.html.  Run: npm run rebuild"""
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
WORKFLOW = ROOT.parent / ".github/workflows/deploy-design-system.yml"


def run(*args):
    subprocess.run([sys.executable, "-B", *args], cwd=ROOT, check=True)


had_workflow = WORKFLOW.exists()
run("tools/vwo/make_config.py")
run("tools/design-system/build_storybook.py", "design-system.config.json", ".")
# The builder adds a GitHub Pages workflow at the repo root. Publishing is not switched on here, so remove a new one.
if WORKFLOW.exists() and not had_workflow:
    WORKFLOW.unlink()
    for folder in (WORKFLOW.parent, WORKFLOW.parent.parent):
        if not any(folder.iterdir()):
            folder.rmdir()
run("tools/vwo/build_page.py")
