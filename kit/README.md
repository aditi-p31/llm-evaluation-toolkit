# LLM Reliability & Efficiency Toolkit · Offline trials v1.2.0

[Download the four-tool ZIP](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.2.0/Four-tool-trial.zip) · [Release files](https://aditi-p31.github.io/llm-evaluation-toolkit/#offline) · [Expected SHA-256 values](SHA256SUMS)

Extract the entire ZIP and open `START.html` in a browser. No installation, GPU or network connection is required for the bundled browser examples. The command-line exercises use Python 3.9+ on macOS or Linux. Keep your records private. The optional notes form downloads a text file locally.

## Check a release

All five archives and [the versioned checksum list](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.2.0/SHA256SUMS.txt) are served directly from this project's Pages site. The [v1.1.0 download](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.1.0/Four-tool-trial.zip) and [v1.0.0 release](https://github.com/aditi-p31/llm-evaluation-toolkit/releases/tag/v1.0.0) remain available.

Compare the ZIP's digest to [SHA256SUMS](SHA256SUMS) from a trusted checkout before opening it. On macOS, use `shasum -a 256 Four-tool-trial.zip`. On Linux, use `sha256sum Four-tool-trial.zip`.

To verify the complete release, put all five ZIPs in a folder called `downloads`. Run these commands from the repository root. The verifier uses only the Python standard library.

```sh
python3 -IB kit/verify.py downloads
```

This compares the archives against the committed hashes, extracts them into temporary storage, checks the internal manifests and links, and compares each individual kit to the combined copy. To also **run the example commands** on the bundled fixtures, use the following command after reviewing the scripts.

```sh
python3 -IB kit/verify.py downloads --exercise
```

The examples include deliberate failures. A successful rehearsal confirms that the workflow can detect those conditions. A real deployment requires your own workloads and measurements.

## Rebuild from source

The release was built on macOS with Git, CPython 3.11.15 and zlib 1.2.12. Use a recent Git with sparse checkout support. Run from the repository root in a workspace with new output directories.

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install -r kit/requirements.txt
.venv/bin/python -B kit/build.py --fetch sources --output dist
.venv/bin/python -IB kit/verify.py dist --exercise
```

The first build fetches four public GitHub projects and the three static Hugging Face Spaces at the exact commits in [sources.json](sources.json). No sign-in is needed. It uses sparse checkout and requests partial downloads from GitHub. JoulePick has its own offline viewer based on the published study data. Its Space revision is recorded for comparison only.

With those source directories and dependencies already available, repeat the build offline.

```sh
.venv/bin/python -B kit/build.py --sources sources --output rebuilt
```

The builder reads pinned Git objects, uses an explicit file list, and fixes ZIP timestamps, order and permissions. If the compressed bytes differ, the process exits with an error and leaves the outputs for inspection. Different zlib versions can produce different compressed bytes. Compare extracted contents and reproduce the recorded environment before treating a rebuild as equivalent.

## What is included

CacheCheck 0.7.0 adds scored comparisons, per-request cache checks, trial starters and recorded session import. Start with [the CacheCheck ZIP](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.2.0/cachecheck.zip) or [compare shortlists online](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#study). With the repository and its downloads already on disk, use `python3 -IB kit/verify.py docs/downloads/v1.2.0 --exercise` to check all four kits.

- [Trial inputs](trials) supply the exercise text, example chat captures and the JoulePick viewer. Relative links in these Markdown inputs resolve in the assembled archives.
- [Templates](templates) supply the trial selector, instructions, private notes form and reference pages. Source documents remain available alongside offline HTML copies.
- Each tool's archive contains a source list, its original license and citation, and a manifest. The selected files cover the exercises. Some documentation also describes workflows requiring a full checkout, services or hardware.

## Attribution

Each project and static Space retains its own license and copyright notices. The [QuantCheck audit](https://huggingface.co/datasets/aditiPatodiya/quantcheck-audit) and [JoulePick measurements](https://huggingface.co/datasets/aditiPatodiya/code-llm-gguf-energy-per-solve) by Aditi Patodiya are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). QuantCheck includes an adapted browser dataset and synthetic routing examples. JoulePick's `study.js` reorganizes the recorded results for offline comparisons across 24 model files. It makes no measurements on the viewer's machine.
