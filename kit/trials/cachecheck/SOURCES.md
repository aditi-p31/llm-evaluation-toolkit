# CacheCheck offline trial

Aditi Patodiya · CacheCheck 0.7.0

Open [START.html](START.html) in a browser after extracting the full directory. Read [START.md](START.md) for a plain Markdown alternative. The example is a test of the workflow. Real measurements, deployment approval and outside use require separate evidence.

## Sources

- [GitHub source](https://github.com/aditi-p31/cache-divergence-study/commit/3a7a70aa86cfe741ba21748b45aaadf0b5dd99d7) · 3a7a70aa86cfe741ba21748b45aaadf0b5dd99d7
- [Online demo](https://huggingface.co/spaces/aditiPatodiya/cachecheck) and [walkthrough](https://huggingface.co/spaces/aditiPatodiya/cachecheck/blob/054a57227dd19f377be41917483103fe486a8d27/GUIDE.md)
- [License](LICENSE) and [citation](CITATION.cff)

The [recorded order trial](cachecheck/examples/serial_trial/README.md#recorded-example) uses two invented price prompts. Its [64 observations](cachecheck/examples/serial_trial/observed.jsonl) come from a small local model. The [study demo](cachecheck/STUDY.md) scores two pairs of those sessions. The [browser comparison](browser/index.html#study) shows one recorded pair per task for pricing, routing and search. The restart, stability, matched controls, counter join and release rehearsal examples use synthetic data.

This kit includes the exercise source and instructions. Some documentation also describes server and installation workflows. The optional review form creates a plain-text file on request. It cannot verify a run. Keep any notes private.

The included SHA256SUMS covers every file in this folder except itself. Verify the archive digest against a trusted copy before running any example. After extraction use `shasum -a 256 -c SHA256SUMS` on macOS or `sha256sum -c SHA256SUMS` on Linux. Local hashes detect changed files. They cannot establish origin on their own.

The static demo files match the [Space revision](https://huggingface.co/spaces/aditiPatodiya/cachecheck/commit/054a57227dd19f377be41917483103fe486a8d27). See [demo license](browser/LICENSE) and [notes](browser/README.md).
