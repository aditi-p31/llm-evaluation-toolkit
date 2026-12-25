"""Offline release checks for the site, links and first commands. No network access required."""
import argparse
import hashlib
import json
import os
import subprocess
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs"
TOOLS = {
    "cachecheck": ("llm-cachecheck", "llm-cachecheck-demo"),
    "quantcheck": ("llm-quantcheck", "quantcheck demo"),
    "context-clash": ("context-clash", "context-clash --list-agents"),
    "joulepick": ("joulepick", "joulepick own-tasks --help"),
}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.links = set(), []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            require(attrs["id"] not in self.ids, f"Duplicate ID {attrs['id']}")
            self.ids.add(attrs["id"])
        for key in ("href", "src"):
            if key in attrs:
                self.links.append(attrs[key])


def require(value, message):
    if not value:
        raise ValueError(message)


def links():
    pages = {p: Page(p) for p in SITE.rglob("*.html")}
    count = 0
    for page, document in pages.items():
        for raw in document.links:
            url = urlsplit(raw)
            if url.scheme or url.netloc:
                continue
            target = (page.parent / unquote(url.path)).resolve() if url.path else page
            if target.is_dir():
                target = target / "index.html"
            require(SITE in target.parents and target.is_file(), f"{page.name} missing {raw}")
            if target in pages and url.fragment:
                require(unquote(url.fragment) in pages[target].ids, f"{page.name} bad anchor {raw}")
            count += 1
    for slug in TOOLS:
        for path, target in ((SITE / "index.html", "integration.html#"),
                             (SITE / slug / "index.html", "../integration.html#")):
            require(target + slug in pages[path].links, f"No install route for {slug} from {path}")
    for slug, name in (("cachecheck", "inspect"), ("quantcheck", "label")):
        leaf = name + ".html"
        dest = SITE / slug / leaf
        for source in ("index.html", "integration.html"):
            require(slug + "/" + leaf in pages[SITE / source].links, f"Missing {slug} exercise on {source}")
        require(leaf in pages[SITE / slug / "index.html"].links, f"Missing {slug} exercise")
        require("index.html" in pages[dest].links and name + ".js" in pages[dest].links,
                f"Missing return link or script on {leaf}")
    print(f"{len(pages)} pages, {count} local references")


def examples():
    sums = (ROOT / "kit/SHA256SUMS").read_bytes()
    require((SITE / "SHA256SUMS.txt").read_bytes() == sums, "Current checksums differ")
    versions = [p.parent for p in (SITE/"downloads").glob("*/SHA256SUMS.txt") if p.read_bytes() == sums]
    require(versions, "No matching archive release")
    for directory in versions:
        for line in sums.decode().splitlines():
            digest, name = line.split()
            require(hashlib.sha256((directory/name).read_bytes()).hexdigest() == digest, name)
    print("Archived download checksums verified")


def exercises():
    def data(slug, script, name):
        js = (SITE / slug / (script + ".js")).read_text(encoding="utf-8")
        prefix = f"const {name} = "
        line, = [part for part in js.splitlines() if part.startswith(prefix)]
        return json.loads(line[len(prefix):-1])

    rows = data("cachecheck", "inspect", "rows")
    require([row[0] for row in rows] == list(range(1, 101)), "Unexpected Inspect order")
    require(sum(row[7] for row in rows) == 49, "Unexpected number of different replies")
    for length, hits, expected in ((False, False, (100, 78, 79, 3)), (True, False, (98, 78, 78, 2)),
                                   (False, True, (99, 77, 78, 3)), (True, True, (97, 77, 77, 2))):
        subset = [r for r in rows if not (length and (r[5] or r[6])) and (not hits or r[3] > 0)]
        actual = (len(subset), sum(r[1] for r in subset), sum(r[2] for r in subset),
                  sum(r[1] != r[2] for r in subset))
        require(actual == expected, f"Inspect subset {actual} differs from {expected}")

    tasks = data("quantcheck", "label", "tickets")
    require(len(tasks) == 6 and sum(len(set(t["answers"])) for t in tasks) == 11,
            "Unexpected review examples or answer groups")
    require(all(set(t) == {"prompt", "expected", "tag", "answers"} and len(t["answers"]) == 2
                for t in tasks), "Unexpected ticket fields")
    require([sum(t["answers"][i] == t["expected"] for t in tasks) for i in (0, 1)] == [3, 1],
            "Exact ticket results changed")
    print("Four Inspect subsets and six blind review examples verified")


def commands(bin_dir):
    guide = (ROOT / "guides/integration.md").read_text(encoding="utf-8")
    rendered = (SITE / "integration.html").read_text(encoding="utf-8")
    for slug, (package, command) in TOOLS.items():
        block = "python3 -m pip install " + package + "\n" + command + "\n"
        link = "https://pypi.org/project/" + package + "/"
        require(block in guide and link in guide, f"Wrong install instructions for {slug}")
        section = rendered.split('id="' + slug + '"', 1)[-1].split('<h2', 1)[0]
        require(block in section and link in section, f"Rebuild the site for {slug}")
        if bin_dir:
            # Execute only the fixed offline allowlist above, never shell snippets from the guide.
            args = command.split()
            exe = bin_dir / (args[0] + (".exe" if os.name == "nt" else ""))
            with tempfile.TemporaryDirectory() as tmp:
                result = subprocess.run([str(exe), *args[1:]], cwd=tmp, timeout=60,
                                        stdout=subprocess.PIPE, check=True)
                require(result.stdout.strip(), f"No output for {command}")
        print(f"{slug} install instructions verified" + (" and exercised" if bin_dir else ""))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bin", type=Path, help="also exercise four installed offline commands in this bin directory")
    args = parser.parse_args()
    links()
    examples()
    exercises()
    commands(args.bin.absolute() if args.bin else None)
