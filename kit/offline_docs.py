"""Format bundled documentation for an offline browser, preserving the original files."""

import html
import posixpath
import re


def offline_pages(files, markdown, templates, title, color, source, tree):
    pages = {
        path: "references/" + path[:-3].replace("/", "-") + ".html"
        for path in files
        if path.endswith(".md") and path != "START.md"
    }
    if len(set(pages.values())) != len(pages):
        raise ValueError("Conflicting reference names")
    template = templates.loader.get_source(templates, "read.html")[0]
    css = template.split("<style>")[1].split("</style>")[0]
    style = templates.from_string(css).render(color=color)

    def relink(page, path, body):
        def replace(match):
            href = html.unescape(match.group(1))
            if href.startswith("https:"):
                return match.group(0) + ' rel="noreferrer"'
            if href.startswith("http://127.0.0.1:"):
                return 'title="Local server example"'
            if href.startswith("#"):
                return match.group(0)
            name, anchor, fragment = href.partition("#")
            dest = posixpath.normpath(posixpath.join(posixpath.dirname(path), name))
            if any(x in name for x in (":", "?", "%")) or dest.startswith(("..", "/")):
                raise ValueError(f"Unsupported link in {path}: {href}")
            if dest + "/README.md" in pages:
                dest += "/README.md"
            if dest in files or dest == "SHA256SUMS":
                target = posixpath.relpath(pages.get(dest, dest), posixpath.dirname(page) or ".")
            elif dest in tree and not path.startswith("browser/"):
                kind = tree[dest]
                target = f"{source['url']}/{kind}/{source['commit']}/{dest}"
            else:
                raise ValueError(f"Unknown link in {path}: {href}")
            return 'href="' + html.escape(target + anchor + fragment) + '"'

        return re.sub(r'href="([^"]+)"', replace, body)

    for path, page in pages.items():
        text = files[path].decode()
        if text.startswith("---\n"):
            text = text.split("\n---\n", 1)[1]
        used = set()
        tokens = markdown.parse(text)
        for i, token in enumerate(tokens):
            if token.type == "heading_open":
                label = "".join(t.content for t in tokens[i + 1].children)
                tag = base = re.sub(r"[^\w -]", "", label.lower()).replace(" ", "-")
                n = 0
                while tag in used:
                    n += 1
                    tag = base + "-" + str(n)
                used.add(tag)
                token.attrSet("id", tag)
            # Remote images and badges should never load on opening a local guide.
            for child in token.children or []:
                if child.type == "image":
                    child.type = "text"
                    child.content = child.content or "Reference"
                    child.attrs = {}
        body = markdown.renderer.render(tokens, markdown.options, {})
        if re.search(r"<img |<iframe|<script", body):
            raise ValueError(f"Unexpected embedded resource in {path}")
        body = relink(page, path, body)
        body = body.replace("<table>", '<div class="table"><table>').replace("</table>", "</table></div>")
        files[page] = templates.get_template("reference.html").render(
            css=style, body=body, title=title, source=path
        ).encode()
    files["START.html"] = relink("START.html", "START.md", files["START.html"].decode()).encode()
