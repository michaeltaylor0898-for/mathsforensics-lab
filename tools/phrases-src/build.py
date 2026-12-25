import pathlib
here = pathlib.Path(__file__).parent
out = here.parent.parent / "site" / "lab" / "phrases" / "index.html"
key = open('/home/claude/tmp/sbkey.txt').read().strip()
html = (here / "app.html").read_text().replace("/*ART*/", (here / "art.js").read_text()).replace("/*SBKEY*/", key)
css = (here / "anim.css").read_text()
html = html.replace("</style>", css + "\n</style>", 1)
out.parent.mkdir(parents=True, exist_ok=True); out.write_text(html); print("wrote", out, len(html))
