"""Replaces each <!-- chart:NAME --> ... <!-- /chart:NAME --> block in the letter with charts/NAME.svg
(or charts/NAME.html, for a table).

    python3 bench/inline-charts.py open-letter/index.html open-letter/charts
"""
import re
import sys
from pathlib import Path

page, charts = Path(sys.argv[1]), Path(sys.argv[2])
html = page.read_text()
for name in re.findall(r"<!-- chart:([a-z0-9-]+) -->", html):
    svg = charts / f"{name}.svg"
    if not svg.exists():
        svg = charts / f"{name}.html"
    if not svg.exists():
        continue
    html = re.sub(
        rf"<!-- chart:{name} -->.*?<!-- /chart:{name} -->",
        lambda _: f"<!-- chart:{name} -->\n{svg.read_text().strip()}\n<!-- /chart:{name} -->",
        html,
        count=1,
        flags=re.S,
    )
page.write_text(html)
