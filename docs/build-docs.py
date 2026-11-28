"""docs/diagrams/*.puml を PlantUML サーバーで SVG にして、解説 HTML に埋め込む。

使い方（プロジェクトのフォルダで）:
    python3 docs/build-docs.py           # 図を描き直して HTML を作る
    python3 docs/build-docs.py --no-render  # docs/diagrams/svg の既存 SVG で HTML だけ作る

図の元テキストは https://www.plantuml.com に送られる（公開サーバー）。
アカウント ID や URL など、外に出したくない情報は .puml に書かないこと。
"""

import re
import sys
import urllib.request
import zlib
from pathlib import Path

DOCS = Path(__file__).resolve().parent
DIAGRAMS = DOCS / "diagrams"
SVG_DIR = DIAGRAMS / "svg"
TEMPLATE = DOCS / "infra-security.template.html"
OUTPUT = DOCS / "インフラとセキュリティ解説.html"
SERVER = "https://www.plantuml.com/plantuml/svg/"

ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"


def encode(text: str) -> str:
    c = zlib.compressobj(9, zlib.DEFLATED, -15)
    z = c.compress(text.encode("utf-8")) + c.flush()
    out = []
    for i in range(0, len(z), 3):
        b1, b2, b3 = (z[i : i + 3] + b"\0\0")[:3]
        out.append(ALPHABET[b1 >> 2])
        out.append(ALPHABET[((b1 & 3) << 4) | (b2 >> 4)])
        out.append(ALPHABET[((b2 & 15) << 2) | (b3 >> 6)])
        out.append(ALPHABET[b3 & 63])
    return "".join(out)


def app_name() -> str:
    text = (DOCS.parent / "wrangler.jsonc").read_text(encoding="utf-8")
    return re.search(r'"name":\s*"([^"]+)"', text).group(1)


def render_all() -> None:
    SVG_DIR.mkdir(exist_ok=True)
    style = (DIAGRAMS / "_style.iuml").read_text(encoding="utf-8")
    for puml in sorted(DIAGRAMS.glob("[0-9]*.puml")):
        src = puml.read_text(encoding="utf-8").replace("!include _style.iuml", style).replace("__APP__", app_name())
        # 既定の Python の User-Agent は 403 になるため、一般的な名前を付ける
        req = urllib.request.Request(SERVER + encode(src), headers={"User-Agent": "build-docs/1.0"})
        with urllib.request.urlopen(req, timeout=60) as res:
            svg = res.read().decode("utf-8")
        if not svg.lstrip().startswith("<svg"):
            sys.exit(f"{puml.name}: SVG ではない応答が返りました")
        (SVG_DIR / f"{puml.stem}.svg").write_text(svg, encoding="utf-8")
        print(f"rendered {puml.name}")


def build_html() -> None:
    html = TEMPLATE.read_text(encoding="utf-8").replace("__APP__", app_name())

    def inline(m: re.Match) -> str:
        svg = (SVG_DIR / f"{m.group(1)}.svg").read_text(encoding="utf-8")
        svg = re.sub(r"<\?xml[^>]*\?>", "", svg)
        return svg

    html = re.sub(r"\{\{([0-9A-Za-z_-]+)\}\}", inline, html)
    OUTPUT.write_text(html, encoding="utf-8")
    print(f"wrote {OUTPUT.relative_to(DOCS.parent)}")


if __name__ == "__main__":
    if "--no-render" not in sys.argv:
        render_all()
    build_html()
