"""Verify trusted kit checksums and links offline. Optionally exercise all local trials."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.parse import unquote
import zipfile

ROOT = Path(__file__).resolve().parent
TOOLS = ("cachecheck", "quantcheck", "context-clash", "joulepick")


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def expected(directory):
    values = {}
    for line in (directory / "SHA256SUMS").read_text(encoding="utf-8").splitlines():
        sha, name = line.split("  ", 1)
        require(re.fullmatch("[a-f0-9]{64}", sha) and name not in values, "Invalid manifest")
        values[name] = sha
    return values


def check(directory):
    files = {
        file.relative_to(directory).as_posix(): digest(file)
        for file in directory.rglob("*")
        if file.is_file() and file != directory / "SHA256SUMS"
    }
    require(files == expected(directory), f"Unexpected files or contents in {directory}")
    return files


def links(directory):
    for page in directory.rglob("*.html"):
        for link in re.findall(r'(?:href|src)="([^"]+)"', page.read_text(encoding="utf-8")):
            if link.startswith(("https:", "data:")):
                continue
            name, _, anchor = link.partition("#")
            target = (page.parent / unquote(name)).resolve() if name else page.resolve()
            require(directory.resolve() in target.parents and target.is_file(),
                    f"Missing target in {page}: {link}")
            if anchor and target.suffix == ".html":
                require(f'id="{unquote(anchor)}"' in target.read_text(encoding="utf-8"),
                        f"Missing anchor in {page}: {link}")


def exercise(slug, directory, scratch):
    """Run the example commands from a verified archive with synthetic project files."""
    if slug == "context-clash":
        project = directory.parent / "project"
        project.mkdir()
        (project / "AGENTS.md").write_text("Run `npm run test:ui`.\n")
        (project / "CLAUDE.md").write_text("Run `npm run ui-test`.\n")
        (project / "package.json").write_text('{"scripts":{"test:ui":"playwright test"}}')
    path = scratch / slug
    path.mkdir()
    (path / "python3").symlink_to(sys.executable)
    env = dict(HOME=str(path), PATH=f"{path}:/usr/bin:/bin", TMPDIR=str(path),
               HF_HUB_OFFLINE="1", PYTHONDONTWRITEBYTECODE="1", PIP_NO_INDEX="1")
    text = (directory / "START.md").read_text(encoding="utf-8")
    blocks = re.findall(r"^(?:~~~|`{3})sh\n(.*?)\n(?:~~~|`{3})", text, re.M | re.S)
    require(len(blocks) == {"cachecheck": 7, "context-clash": 2, "joulepick": 2, "quantcheck": 1}[slug],
            f"Unexpected command count for {slug}")
    for i, command in enumerate(blocks):
        result = subprocess.run(["/bin/sh", "-c", "set -e\n" + command], cwd=directory,
                                env=env, text=True, capture_output=True, timeout=90)
        status = 1 if slug == "context-clash" and i else 0
        require(result.returncode == status,
                f"{slug} command {i + 1} exited {result.returncode}\n{result.stderr}")
        if slug == "cachecheck" and i < 6:
            demo = json.loads(result.stdout)
            version = demo.get("tool_version") or demo["report"]["tool_version"]
            require(version == "0.7.0" and demo["exit_code"] == 0,
                    "Unexpected CacheCheck version or result")
            if i == 0:
                orders = demo["per_session_pair"]
                passed = (demo["requests"] == 64 and demo["session_pairs_per_order"] == 2
                          and orders["affected_first"]["affected_on_off"]["disagreements"] == 3
                          and orders["control_first"]["affected_on_off"]["disagreements"] == 4)
            elif i == 4:
                report = demo["report"]
                require(report["exit_code"] == 1 and report["quality"] == "errors",
                        "Expected a review of incorrect prices")
                passed = True
                for side in ("left", "right"):
                    m = report["sites"][side]["metrics"]
                    passed &= ([m[key]["disagreements"] for key in ("ranking", "winner", "top_k")]
                               == [3, 0, 3] and m["ranking"]["quality"]["neither_correct"] == 8)
            elif i == 5:
                report = demo["report"]
                passed = (report["status"] == "preflight_passed" and report["exit_code"] == 0
                          and report["cached_tokens"] == [0, 16, 0]
                          and report["engine_only"] == 2 and report["corroborated"] == 1)
            else:
                report = demo["report"]
                require(demo["source"] == "synthetic" and report["exit_code"] == 1,
                        "Expected a synthetic difference")
                if i == 1:
                    passed = report["changed_probes"] == 2 and report["comparisons"]["all"]["total"] == 12
                elif i == 2:
                    passed = report["matched_repeatable_splits"]["affected_only"] == 1
                else:
                    passed = report["first_difference"] == 2 and report["baseline_status"] == "matched"
        elif slug == "cachecheck":
            passed = "Rehearsal passed." in result.stdout and "JUnit absent" in result.stdout
        elif slug == "quantcheck":
            passed = "Corrected job passed" in result.stdout and any(
                "task_002" in p.read_text() for p in path.rglob("hold.xml")
            )
        elif slug == "context-clash":
            passed = ("Scan: complete" if i else "Hook") in result.stdout
        elif i == 0:
            passed = json.loads(result.stdout)["only_a_solved"] == 20
        else:
            passed = "Ran 2 tests" in result.stderr and "OK" in result.stderr
        require(passed, f"Unexpected result for {slug} command {i + 1}")
    check(directory)
    print(f"{slug} trial passed")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archives", type=Path, help="directory containing all five release ZIPs")
    parser.add_argument("--exercise", action="store_true", help="run verified examples on macOS/Linux")
    args = parser.parse_args()
    pins = expected(ROOT)
    require(set(pins) == {name + ".zip" for name in (*TOOLS, "Four-tool-trial")},
            "Invalid release manifest")
    with tempfile.TemporaryDirectory(prefix="Kit check ") as temp:
        work = Path(temp)
        for name, sha in pins.items():
            path = args.archives / name
            require(path.is_file() and digest(path) == sha, f"Missing or changed archive: {name}")
            with zipfile.ZipFile(path) as archive:
                for item in archive.namelist():
                    require(item.startswith(path.stem + "/") and ".." not in item.split("/")
                            and "\\" not in item, f"Unexpected archive path: {item}")
                archive.extractall(work)
            check(work / path.stem)
            links(work / path.stem)
        for slug in TOOLS:
            require(check(work / slug) == check(work / "Four-tool-trial" / slug),
                    f"Different files in combined and separate trial for {slug}")
        print("All five archives, internal manifests and local links verified.")
        if args.exercise:
            scratch = work / "scratch"
            scratch.mkdir()
            for slug in TOOLS:
                exercise(slug, work / slug, scratch)


if __name__ == "__main__":
    main()
