"""Build the optional 12px Song fallback. See public/fonts/NOTICE.txt for source and terms."""
from pathlib import Path
from sys import argv
from hashlib import sha256
from fontTools import subset

source = Path(argv[1])
if sha256(source.read_bytes()).hexdigest() != "ce94c20796987a169ea08d24207c7a00ff457fe3b5dae5db21c7b51eab60eb3c":
    raise ValueError("Expected WenQuanYi Bitmap Song 12px.ttf from the documented source")
root = Path(__file__).resolve().parents[1]
glyphs = set("，。！？：；（）《》、【】「」“”")
for path in (root / "src").rglob("*"):
    if path.suffix not in {".astro", ".ts", ".css", ".md", ".mdx"}:
        continue
    text = path.read_text(encoding="utf-8")
    if path.suffix in {".md", ".mdx"}:
        text = text.split("---", 2)[1]
    glyphs.update(c for c in text if "一" <= c <= "鿿")

subset.main([
    str(source), "--text=" + "".join(sorted(glyphs)), "--flavor=woff2",
    "--name-IDs=*", "--name-languages=*", "--name-legacy", "--no-recalc-timestamp",
    "--output-file=" + str(root / "src/assets/fonts/song-12.woff2"),
])
