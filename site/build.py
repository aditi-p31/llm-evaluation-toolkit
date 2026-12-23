"""Build the public Pages site from the verified offline browser examples."""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "docs"
BASE = "https://aditi-p31.github.io/llm-evaluation-toolkit/"
REPO = "https://github.com/aditi-p31/llm-evaluation-toolkit"
VERSION = "v1.2.0"
DOWNLOADS = "downloads/" + VERSION + "/"
COLLECTION = "https://huggingface.co/collections/aditiPatodiya/llm-reliability-and-efficiency-toolkit-6b281893b00bd45ef88f7da3"
APPLICATIONS = {
    "cachecheck": ("CacheCheck", "Model serving", "Did caching change a decision?",
                   "Compare a winner with a shortlist."),
    "quantcheck": ("QuantCheck", "Model evaluation", "Did a smaller model lose a skill?",
                   "Compare 327 GGUF files on coding tasks or find an exact text mismatch in a support router."),
    "context-clash": ("Context Clash", "Coding agents", "Will both agents run the same tests?",
                      "Edit two sets of repository instructions. See how an alias or setup hook changes the result."),
    "joulepick": ("JoulePick", "Energy and quality", "Which tasks would you trade for energy?",
                  "Compare 24 files on one MacBook Air M2. The starting pair differs by one solve, but 39 outcomes change."),
}
CSP = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data:; object-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'">"""
TITLE = "LLM Reliability & Efficiency Toolkit"
SUMMARY = "Explore cached LLM responses, model regressions, conflicting coding instructions and energy per solved task. Try four browser demos or run offline."
MD = MarkdownIt("commonmark", {"html": False}).enable("table")


def render_guide(name):
    raw = (ROOT / "guides" / (name + ".md")).read_text(encoding="utf-8")
    title, _, body = raw.strip().split("\n\n", 2)
    body = body.replace("evidence.md", "evidence.html").replace("integration.md", "integration.html")
    body = body.replace(BASE + DOWNLOADS, DOWNLOADS).replace(BASE + "cachecheck/", "cachecheck/")
    tokens = MD.parse(body)
    for i, token in enumerate(tokens):
        if token.type == "heading_open":
            key = tokens[i+1].content.lower().replace(" ", "-")
            token.attrSet("id", key)
    html = MD.renderer.render(tokens, MD.options, {})
    html = html.replace('style="text-align:right"', 'class="numeric"')
    for slug, (label, *_) in APPLICATIONS.items():
        heading = f'<h2 id="{slug}">{label}</h2>'
        if heading not in html:
            raise ValueError(f"Missing guide heading for {slug}")
        nav = (f'<div class="section-title">{heading}<a href="{slug}/">'
               f'Try {label} <span aria-hidden="true">→</span></a></div>')
        html = html.replace(heading, nav)
    return title.lstrip("# "), html.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data.encode("utf-8") if isinstance(data, str) else data)


def demo(z, slug):
    prefix = f"Four-tool-trial/{slug}/browser/"
    dest = TARGET / slug
    for path in sorted(z.namelist()):
        if not path.startswith(prefix):
            continue
        file = path[len(prefix):]
        if Path(file).name != file:
            raise ValueError(path)
        if file.endswith((".js", ".css")) or file == "LICENSE":
            save(dest / file, z.read(path))
    src = z.read(prefix + "index.html").decode()
    icon = re.search(r"<svg\b.*?</svg>", src, re.S).group()
    # Keep the archived demonstrations intact and distinguish their pinned
    # release from the install path for new projects.
    if slug == "cachecheck":
        src = src.replace("CacheCheck <small>0.7.0</small>", "CacheCheck")
        src = src.replace("Check your release <span", "Replay 0.7.0 <span")
        src = src.replace(">PyPI</a>", ">PyPI 0.7.0</a>")
        for marker in ('<pre tabindex="0"><code id="study-command">',
                       '<pre tabindex="0"><code>python3 -m pip install llm-cachecheck==0.7.0'):
            src = src.replace(marker, '<p>Use a separate virtual environment for this archived 0.7.0 example.</p>' + marker)
    if slug == "context-clash":
        src = src.replace("Get the checker ↗", "Get demo version 0.4.0 ↗")
    if slug == "joulepick":
        src = src.replace("../START.html", "../integration.html#joulepick").replace(
            "Back to field guide", "Run a private trial").replace("This offline viewer", "This viewer").replace(
            "code models offline", "code models").replace("The field guide", "The integration guide")
    src = re.sub(r' *<meta http-equiv="Content-Security-Policy"[^>]+>\n', "", src)
    nav = (f'<div class="toolkit-bar"><a href="../">← All four tools</a>'
           f'<a href="../integration.html#{slug}">Try locally</a>'
           f'<a href="../evidence.html#{slug}">Research</a></div>')
    meta = (CSP + '\n  <link rel="stylesheet" href="../bar.css">'
            '\n  <link rel="icon" href="../mark.svg">'
            f'\n  <link rel="canonical" href="{BASE}{slug}/">')
    if 'name="referrer"' not in src:
        meta += '\n  <meta name="referrer" content="no-referrer">'
    src = src.replace("<title>", meta + "\n  <title>", 1).replace("<body>", "<body>\n  " + nav, 1)
    save(dest / "index.html", src)
    return icon


def measured_orders(archive):
    """Draw the landing page from the same observations checked by the serial demo."""
    path = "Four-tool-trial/cachecheck/cachecheck/examples/serial_trial/observed.jsonl"
    lines = [json.loads(row) for row in archive.read(path).splitlines()]
    orders = []
    if len(lines) != 68:
        raise ValueError("Expected four plans and 64 recorded observations")
    for offset in (0, 34):
        runs = []
        for start in (offset, offset + 17):
            plan = lines[start]
            probe = plan["pairs"][0]["affected"]["id"]
            if plan["order"].index(probe) != len(orders):
                raise ValueError("Expected the affected probe first, then second")
            session = lines[start + 1:start + 17]
            readings = {}
            for arm in ("on", "off"):
                rows = [r for r in session if r["id"] == probe and r["condition"] == arm]
                if [r["pass"] for r in rows] != [1, 2, 3, 4]:
                    raise ValueError("Unexpected order in serial demo")
                readings[arm] = ["".join(r["ranking"]) for r in rows]
                if arm == "on":
                    readings["hits"] = [r["cached_tokens"] for r in rows]
                    readings["total"] = rows[0]["prompt_tokens"]
                elif any(r["cached_tokens"] != 0 for r in rows):
                    raise ValueError("Expected measured zeroes for every disabled row")
            readings["changes"] = sum(a != b for a, b in zip(readings["on"], readings["off"]))
            if any(sorted(r) != list("ABC") for arm in ("on", "off") for r in readings[arm]):
                raise ValueError("Each price ranking must contain A, B and C once")
            views = []
            for name, label, project in (
                ("winner", "winners", lambda r: r[0]),
                ("shortlist", "shortlists", lambda r: "+".join(sorted(r[:2]))),
                ("ranking", "rankings", lambda r: r)
            ):
                expected = project("BCA")
                on, off = ([project(r) for r in readings[arm]] for arm in ("on", "off"))
                views.append(dict(name=name, label=label, on=on, off=off, expected=expected,
                                  changes=sum(a != b for a, b in zip(on, off)),
                                  correct=sum(answer == expected for answer in on + off)))
            readings["views"] = views
            if (views[0]["changes"] or views[1]["changes"] != readings["changes"]
                    or any(v["correct"] for v in views)):
                raise ValueError("Unexpected decision outcomes in recorded price example")
            runs.append(readings)
        if runs[0] != runs[1] or runs[0]["changes"] != 3 + len(orders):
            raise ValueError("The worked example requires two matching session pairs per order")
        orders.append(runs[0])
    return orders


def build(path):
    sums = (ROOT / "kit/SHA256SUMS").read_bytes()
    expected = {row.split()[1]: row.split()[0] for row in sums.decode().splitlines()}
    directory = path if path.is_dir() else path.parent
    if not path.is_dir() and path.name != "Four-tool-trial.zip":
        raise ValueError("Provide the release directory or Four-tool-trial.zip")
    downloads = {}
    for name, digest in expected.items():
        source = directory / name
        if not source.is_file() and name != "Four-tool-trial.zip":
            source = TARGET / DOWNLOADS / name
        data = source.read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Wrong {VERSION} archive hash for {name}")
        downloads[name] = data
    path = directory / "Four-tool-trial.zip"
    for name, data in downloads.items():
        save(TARGET / DOWNLOADS / name, data)
    save(TARGET / DOWNLOADS / "SHA256SUMS.txt", sums)
    specs = json.loads((ROOT / "kit/sources.json").read_text(encoding="utf-8"))
    env = Environment(loader=FileSystemLoader(ROOT / "site"), autoescape=True, undefined=StrictUndefined)
    template = env.get_template("page.html")
    with zipfile.ZipFile(path) as z:
        orders = measured_orders(z)
        apps = [dict(slug=k, title=v[0], area=v[1], question=v[2], description=v[3],
                     icon=demo(z, k), code=specs[k]["source"]["url"]) for k,v in APPLICATIONS.items()]
    for section in ("index", "integration", "evidence"):
        title, article = render_guide(section) if section != "index" else (TITLE, "")
        filename = section + ".html"
        html = template.render(section=section, title=title, site_title=TITLE, article=article,
            apps=apps, description=SUMMARY, csp=CSP, base=BASE, repo=REPO, collection=COLLECTION,
            path="" if section == "index" else filename, downloads=DOWNLOADS, version=VERSION,
            orders=orders, size=f'{len(downloads["Four-tool-trial.zip"]) / 1_000_000:.2f}')
        save(TARGET / filename, html)
    save(TARGET / "SHA256SUMS.txt", sums)
    save(TARGET / ".nojekyll", "")
    links = ["", "integration.html", "evidence.html"] + [k + "/" for k in APPLICATIONS]
    items = "\n".join(f"  <url><loc>{BASE}{part}</loc></url>" for part in links)
    save(TARGET / "sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n'
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + items + '\n</urlset>\n')
    print(f"Built {len(links)} pages.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("combined", type=Path, nargs="?", default=TARGET / DOWNLOADS,
                        help="Verified offline kit directory or Four-tool-trial.zip (default: current release)")
    build(parser.parse_args().combined)
