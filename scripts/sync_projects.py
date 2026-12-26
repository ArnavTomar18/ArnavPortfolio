"""Validate projects.json and regenerate the chatbot's project knowledge. --check fails if stale."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
projects = json.loads((root / "frontend/src/data/projects.json").read_text(encoding="utf-8"))
out = root / "backend/app/data/knowledge/03_projects.md"
md = "# Arnav Tomar — Projects\n"
for p in projects:
    missing = [k for k in ("title", "cat", "text", "problem", "tags", "flow") if not p.get(k)]
    if missing:
        sys.exit(f"{p.get('title', '?')}: missing {missing}")
    md += f"\n## Project: {p['title']}\nCategory: {p['cat']}\n{p['text']}\nProblem: {p['problem']}\nTech: {', '.join(p['tags'])}\n"
    md += "".join(f"- {x}\n" for x in p.get("details", []))
    md += "".join(f"{label}: {p[k]}\n" for k, label in (("code", "GitHub"), ("live", "Live demo"), ("download", "Android download")) if p.get(k))
if "--check" in sys.argv:
    sys.exit(0 if out.read_text(encoding="utf-8") == md else "Stale: run python scripts/sync_projects.py")
out.write_text(md, encoding="utf-8")
