"""Build the self-contained web app from the editable checkout sources."""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
target = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "index.html"

def read(name):
    return (root / name).read_text(encoding="utf-8")

three = read("vendor/three.module.js")
exports = re.search(r"\nexport \{([^{}]+)\};\s*$", three)
if not exports or re.search(r"^import\s", three, re.MULTILINE):
    raise ValueError("The embedded Three.js module must have a single export list and no imports.")

def export_values():
    for item in exports.group(1).split(","):
        names = item.strip().split(" as ")
        yield f"{names[-1]}: {names[0]}"

license_text = read("vendor/THREE-LICENSE.txt")
library = "/*\n" + license_text + "\n*/\nconst THREE = (() => {\n" + three[:exports.start()]
library += "\nreturn { " + ", ".join(export_values()) + " };\n})();"
scripts = ["<script>\n" + source + "\n</script>" for source in [
    library, read("checkout-scene.js"), read("checkout-variations.js"), read("checkout-ui.js")
]]
if any(re.search(r"</script", entry[:-9], re.IGNORECASE) for entry in scripts):
    raise ValueError("Unexpected closing script delimiter in embedded code.")

html = read("workbench.html")
html = html.replace("</style>", "</style>\n<style>\n" + read("checkout.css") + "\n</style>", 1)
html = html.replace('<div class="workspace">', read("checkout.html") + '\n<div class="workspace">', 1)
html = html.replace(
    "Paste a user story to spot gaps, draft QA scenarios, and see which acceptance criteria each test covers.",
    "Walk through a checkout story, answer the questions that come up, and turn the scenario into draft tests."
)
html = html.replace("</body>", "\n".join(scripts) + "\n</body>", 1)
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(html, encoding="utf-8")
