"""Build the four offline trials and a combined archive from pinned source revisions."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import zipfile

from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markdown_it import MarkdownIt

from offline_docs import offline_pages

ROOT = Path(__file__).resolve().parent
SOURCES = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
TEMPLATES = Environment(
    loader=FileSystemLoader(ROOT / "templates"), autoescape=True, undefined=StrictUndefined
)
MARKDOWN = MarkdownIt("commonmark", {"html": False}).enable("table")


def git(directory, *args, stdin=None, online=False):
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GIT_LFS_SKIP_SMUDGE="1")
    if not online:
        env.update(GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="file")
    return subprocess.run(
        ["git", "-c", "credential.helper=", "-c", "core.autocrlf=false", *args],
        cwd=directory, input=stdin, stdout=subprocess.PIPE, check=True, env=env
    ).stdout


def checkout(directory, spec):
    """Fetch only selected paths into a fresh scratch directory."""
    directory.mkdir(parents=True)
    git(directory, "init", "-q")
    git(directory, "remote", "add", "origin", spec["url"])
    args = ["fetch", "-q", "--no-tags", "--depth=1"]
    if spec["url"].startswith("https://github.com/"):
        args.append("--filter=blob:none")
    git(directory, *args, "origin", spec["commit"], online=True)
    paths = "".join("/" + f + "\n" for f in spec["files"])
    git(directory, "sparse-checkout", "set", "--no-cone", "--stdin", stdin=paths.encode())
    git(directory, "checkout", "-q", "--detach", spec["commit"], online=True)


def inputs(directory, spec, fetch):
    if fetch:
        checkout(directory, spec)
    if git(directory, "rev-parse", "HEAD").decode().strip() != spec["commit"]:
        raise ValueError(f"Check revision of {directory}")
    tree = {}
    for item in git(directory, "ls-tree", "-r", "-t", "-z", "HEAD").split(b"\0"):
        if item:
            attr, name = item.split(b"\t", 1)
            tree[name.decode()] = attr.split()[1].decode()
    files = {}
    for name in spec["files"]:
        if tree.get(name) != "blob":
            raise ValueError(f"Missing file {name}")
        # Read the pinned bytes directly, ignoring local edits and line ending conversions.
        files[name] = git(directory, "cat-file", "blob", "HEAD:" + name)
    return files, tree


def manifest(files):
    return "".join(
        hashlib.sha256(data).hexdigest() + "  " + path + "\n"
        for path, data in sorted(files.items())
    ).encode()


def trial(slug, spec, sources, fetch):
    source = spec["source"]
    files, tree = inputs(sources / slug, source, fetch)
    if spec["space"]["files"]:
        demo, _ = inputs(sources / "spaces" / slug, spec["space"], fetch)
        files.update({"browser/" + name: data for name, data in demo.items()})
    for name in spec["trial"]:
        files[name] = (ROOT / "trials" / slug / name).read_bytes()
    page = spec["page"]
    intro = files["START.md"].decode().split("\n", 1)[1]
    body = MARKDOWN.render(intro).replace("<table>", '<div class="table"><table>')
    url = f"{source['url']}/commit/{source['commit']}"
    files["START.html"] = TEMPLATES.get_template("read.html").render(
        **page, body=body.replace("</table>", "</table></div>"), url=url,
        sha=source["commit"], slug=slug
    ).encode()
    offline_pages(files, MARKDOWN, TEMPLATES, page["title"], page["color"], source, tree)
    files["SHA256SUMS"] = manifest(files)
    return {slug + "/" + path: data for path, data in files.items()}


def archive(out, name, files):
    target = out / (name + ".zip")
    with zipfile.ZipFile(target, "x") as bundle:
        for path, data in sorted(files.items()):
            if not path.startswith(name + "/") or ".." in path.split("/") or "\\" in path:
                raise ValueError(f"Unsafe archive path {path}")
            info = zipfile.ZipInfo(path, date_time=(2026, 12, 20, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100600 << 16
            bundle.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    print(f"{target.name}  {len(files)} files")
    return manifest({target.name: target.read_bytes()})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--fetch", type=Path, help="new directory for public source checkouts")
    group.add_argument("--sources", type=Path, help="reuse existing pinned checkouts offline")
    parser.add_argument("--output", type=Path, required=True, help="new directory for ZIPs")
    args = parser.parse_args()
    if args.fetch:
        args.fetch.mkdir(parents=True)
    args.output.mkdir(parents=True)
    combined, sums, cards = {}, b"", {}
    for slug, spec in SOURCES.items():
        files = trial(slug, spec, args.fetch or args.sources, bool(args.fetch))
        combined.update(files)
        sums += archive(args.output, slug, files)
        cards[slug] = [spec["page"][key] for key in ("title", "color", "kind", "heading")]
    combined["START.html"] = TEMPLATES.get_template("index.html").render(config=cards).encode()
    combined["SHA256SUMS"] = manifest(combined)
    sums += archive(args.output, "Four-tool-trial", {
        "Four-tool-trial/" + name: data for name, data in combined.items()
    })
    (args.output / "SHA256SUMS").write_bytes(sums)
    if sums != (ROOT / "SHA256SUMS").read_bytes():
        raise SystemExit("Build differs from v1.1.0. Check source, dependencies and zlib version.")
    print("All five ZIP files match the published v1.1.0 hashes.")


if __name__ == "__main__":
    main()
