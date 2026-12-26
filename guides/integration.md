# Try one change with your team

[Toolkit](https://aditi-p31.github.io/llm-evaluation-toolkit/) · [Benchmark evidence](evidence.md) · [Offline release](https://aditi-p31.github.io/llm-evaluation-toolkit/#offline)

Pick a pending decision. Write down what your usual review would recommend, what must keep working and what would change your mind. Run the matching exercise first, then try the check privately with your own inputs.

## Current installations

Start in a fresh virtual environment. Select a tool for the current install command. The archived exercises keep the original versions and inputs.

| Your decision | Start here |
|---|---|
| Roll out a change to a serving stack | [CacheCheck](#cachecheck) |
| Replace a model behind a text service | [QuantCheck](#quantcheck) |
| Merge changes to coding-agent instructions | [Context Clash](#context-clash) |
| Switch model files to save energy | [JoulePick](#joulepick) |

## Set up the examples

Download [Four-tool-trial.zip](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.2.0/Four-tool-trial.zip) and compare its SHA-256 with the trusted [release checksums](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.2.0/SHA256SUMS.txt). Extract the full folder and open `START.html` for the offline demos.

For each archived exercise, start in the extracted `Four-tool-trial` folder with a POSIX shell and Python 3.9 or newer. The examples use bundled data and need no network, GPU or additional packages. If you downloaded a single kit, follow the commands in its own `START.html`. Use the linked project instructions for live checks.

## CacheCheck

### Try CacheCheck locally

Install the [current package](https://pypi.org/project/llm-cachecheck/) in a fresh environment. These steps were checked with [CacheCheck 0.14.0](https://pypi.org/project/llm-cachecheck/0.14.0/).

Run `llm-cachecheck help` to choose a workflow. The [menu](https://github.com/aditi-p31/cache-divergence-study/blob/main/cachecheck/README.md#choose-a-workflow) includes replay and upgrade checks. Older scripts can keep the hyphenated commands.

```sh
python3 -m pip install llm-cachecheck
llm-cachecheck-demo
```

Replay saved answers without connecting to a model. On a live server, verify cache use before attributing a difference to caching. [Check your server](https://github.com/aditi-p31/cache-divergence-study/blob/main/cachecheck/README.md#check-your-own-server).

**Did the server actually batch the requests?** Run `llm-cachecheck concurrency demo` offline. One of two invented requests changes when processed in a shared batch. For your own [scheduler comparison](https://github.com/aditi-p31/cache-divergence-study/blob/main/cachecheck/CONCURRENCY.md), use server records. Matching timestamps alone cannot show which model calls ran together.

### Compare Inspect AI grades

[Explore the 100-question pilot](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/inspect.html). The score moved one point, but three grades changed in both comparisons.

Use the environment where you run Inspect. Supply [matched logs of one task](https://github.com/aditi-p31/cache-divergence-study/blob/main/cachecheck/INSPECT.md) with per-request cache counts. Replace the filenames below. Keep logs private.

```sh
llm-cachecheck compare on.eval off.eval --again on2.eval off2.eval
```

Exit code 0 means no grade change, 1 means at least one change and 2 means no result. A missing cache count is different from a measured zero.

### Compare repeated requests and restarts

Run these **CacheCheck 0.7.0** examples offline from the extracted combined folder.

```sh
python3 -EBS cachecheck/cachecheck/serial_trial.py demo
python3 -EBS cachecheck/cachecheck/stability.py demo
python3 -EBS cachecheck/cachecheck/controls.py demo
python3 -EBS cachecheck/cachecheck/replay.py demo
python3 -EBS cachecheck/cachecheck/study.py demo
python3 -EBS cachecheck/cachecheck/doctor.py demo
```

| Check | What to look for | Apply it privately |
|---|---|---|
| [Decision impact](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#study) | Three of eight shortlists changed with no winner changes in each of two recorded price trials. | [Compare outcomes and overlap](https://github.com/aditi-p31/cache-divergence-study/blob/cachecheck-v0.7.0/cachecheck/STUDY.md) on the same probes. Freeze the answer key before a scored trial. |
| Cache readings | A synthetic example joins three independent events. Reused token counts are 0, 16 and 0. | [Check the readings](https://github.com/aditi-p31/cache-divergence-study/blob/cachecheck-v0.7.0/cachecheck/DOCTOR.md) on isolated launches. Match per-request events by ID when available. |
| [Serial order](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#order) | In 64 recorded observations the same question disagrees on 3 of 4 passes when first, 4 of 4 when second. | [Verify the counters](https://github.com/aditi-p31/cache-divergence-study/tree/cachecheck-v0.7.0/cachecheck/examples/serial_trial#verify-the-counters-first) and use separate fresh processes in the same request order. |
| Stability | Two synthetic probes change, yielding six disagreements in twelve comparisons. | [Declare all expected probes](https://github.com/aditi-p31/cache-divergence-study/blob/cachecheck-v0.7.0/cachecheck/STABILITY.md) before exporting rankings or categories. |
| Matched controls | Only one probe shows a repeatable split in the synthetic pair. | [Counterbalance condition order](https://github.com/aditi-p31/cache-divergence-study/blob/cachecheck-v0.7.0/cachecheck/CONTROLS.md) when deliberately priming each probe. |
| [Cold restart](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#replay) | The first synthetic difference appears at request 2. | [Replay a fixed transcript](https://github.com/aditi-p31/cache-divergence-study/blob/cachecheck-v0.7.0/cachecheck/REPLAY.md) on a fresh local server per run, with at least two runs per arm. |

The examples exit 0 after reproducing the expected results. For a real comparison with these commands, exit 0 means agreement, 1 flags a difference or an incorrect answer in a scored study and 2 indicates invalid or inconclusive evidence. Keep private traces local. An absent cache counter cannot verify a cold request.

To reproduce this archived trial, use a separate environment and run `python3 -m pip install llm-cachecheck==0.7.0` from [PyPI](https://pypi.org/project/llm-cachecheck/0.7.0/). Start a private example in a new folder.

```sh
llm-cachecheck serial init trial --example routing --passes 5
```

Choose `search` or `prices` in place of `routing` for a ranking job. Review the prompts, settings and key in the new directory. Follow the [serial guide](https://github.com/aditi-p31/cache-divergence-study/tree/cachecheck-v0.7.0/cachecheck/examples/serial_trial#start-with-the-installed-commands) to freeze the job and run isolated sessions. Decide in advance whether the winner, shortlist or exact order matters. If the task has no single correct answer, report stability alone. For agent restarts, [import a complete session](https://github.com/aditi-p31/cache-divergence-study/blob/cachecheck-v0.7.0/cachecheck/REPLAY.md#import-a-recorded-session-offline) and check for retries and missing calls.

### Review a release with an answer key

```sh
(cd cachecheck && python3 -IB cachecheck/examples/answer_key/rehearse.py)
```

**Expect** three synthetic jobs. The corrected responses pass. A new error blocks a release even though warm accuracy stays at 9/10. A cache hit on a cold control invalidates the comparison before it writes JUnit. The rehearsal succeeds when all three cases behave as expected.

**For a release**, freeze the answer key and run each question in warm, cold, cold, warm order on both builds. Use [the trusted collector](https://github.com/aditi-p31/cache-divergence-study/blob/3a7a70aa86cfe741ba21748b45aaadf0b5dd99d7/cachecheck/examples/answer_key/COLLECT.md#require-both-trace-checks-in-one-job) with independent serving records for both builds. Require process exit 0, a fresh JSON result with `exit_code` 0 and `both_traces_checked` set to boolean `true`. Hold on missing evidence. A repeated response alone cannot tell you whether a cache hit occurred.

## QuantCheck

### Try QuantCheck locally

Install the [current package](https://pypi.org/project/llm-quantcheck/) in a fresh environment. These steps were checked with [QuantCheck 3.11.0](https://pypi.org/project/llm-quantcheck/3.11.0/).

[Repeat a quick check](https://github.com/aditi-p31/quantcheck/blob/main/docs/quick.md#ask-three-times) to find intermittent failures. For tool calls, use [`--reported-model`](https://github.com/aditi-p31/quantcheck/blob/main/docs/tools.md) to stop if a reply names a different model.

```sh
python3 -m pip install llm-quantcheck
quantcheck demo
```

[Review six support requests with file names hidden](https://aditi-p31.github.io/llm-evaluation-toolkit/quantcheck/label.html). A person may recover a ticket ID even when the parser rejects the reply.

For your [own review](https://github.com/aditi-p31/quantcheck/blob/main/docs/label.md), replace `choice` with a completed `quantcheck sweep` output directory. Open the generated page locally and save your labels. Keep the page private because it includes prompts and replies. Replace `labels.json` with the saved file.

```sh
quantcheck label choice --words useful,miss,unsure
quantcheck label choice labels.json
quantcheck report choice --labels labels.json
```

Compare saved model answers offline. The command is `quantcheck`, but the PyPI package is `llm-quantcheck`. [Check a model file or endpoint](https://github.com/aditi-p31/quantcheck#check-your-own-model).

**Will a translation keep a price, date or product code intact?** Run `quantcheck packs show translation` to inspect [30 built-in tasks](https://github.com/aditi-p31/quantcheck/blob/main/docs/packs-reference.md#pack-translation) before trying a model. Two growing captions let you check how much displayed text gets rewritten. Read the answers as well as the scores. Literal checks can miss a change of meaning.

### Archived QuantCheck example

```sh
(cd quantcheck && sh trial.sh)
```

**Expect** the first job to exit 1 and the corrected job to pass. In the synthetic router, a new trailing newline breaks an exact label even though another task recovers. The script deliberately continues past the first failure.

**For a release**, [convert both sets of saved chat completions](https://github.com/aditi-p31/quantcheck/blob/8ca4a08093b799b030219fee09cc525c8c3d7edb/examples/text/README.md#convert-saved-chat-completions). The example adapter handles one non-streaming choice per single-turn request. Use `raw_one_of` when the consumer treats whitespace as significant. Give [the CI job](https://github.com/aditi-p31/quantcheck/blob/8ca4a08093b799b030219fee09cc525c8c3d7edb/examples/text/ci/README.md#use-your-own-exports) protected task and export hashes, expected model names and a pass threshold. Propagate every nonzero exit.

## Context Clash

### Try Context Clash locally

Install the [current package](https://pypi.org/project/context-clash/) in a fresh environment. These steps were checked with [Context Clash 0.7.0](https://pypi.org/project/context-clash/0.7.0/).

When comparing commands, check the working directory. For example, the same script name in `apps/web` and `apps/api` can refer to different tasks. [Try a package change](https://github.com/aditi-p31/context-clash/blob/main/docs/action-details.md#replay-a-package-change-offline).

```sh
python3 -m pip install context-clash
context-clash --list-agents
```

List supported guides. Then run `context-clash .` in your project. Review folder scope before acting on a finding. Keep reports private. [Check a repository](https://github.com/aditi-p31/context-clash#try-it-on-your-project).

**Will the full guide fit?** From your project root, run `context-clash . --codex-budget .` or replace the last dot with a subdirectory. The [size estimate](https://github.com/aditi-p31/context-clash/blob/main/docs/reference.md#will-the-full-codex-guide-fit-in-a-subdirectory) shows where a guide could be cut off under the default settings. Run `--missing-files` separately.

### Check a package manager change

Suppose `AGENTS.md` says “Package manager: pnpm only” and `CLAUDE.md` still says “Run `yarn lint`.” Check whether both instructions apply to the same package and whether its scripts have an exception.

Use the installed command in a trusted checkout. You can also [download the offline checker](https://github.com/aditi-p31/context-clash/blob/v0.7.0/docs/install.md). The browser example covers a smaller set of rules.

```sh
context-clash /path/to/project
```

Look for [`script-manager`](https://github.com/aditi-p31/context-clash/blob/v0.7.0/docs/reference.md#script-commands-and-package-manager-policies). It asks for review and leaves the strong gate unchanged. An install-only rule can coexist with a different script runner. The checker reads instructions without executing the scripts. Keep reports private.

### Archived Context Clash example

```sh
(cd context-clash && python3 -ISB examples/replay_package.py downloads/v0.4.0/context-clash-review.pyz)
```

**Expect** one finding for a missing script, zero for equivalent aliases and one when only one script has a setup hook. These are review candidates. The `any` setting returns 1, 0 and 1 respectively. The `strong` setting returns 0 for all three.

**For a pull request**, start with the [advisory Action](https://github.com/aditi-p31/context-clash/blob/f5ee065024311a95ada6f2a0ac26957763d71998/docs/action.md#add-the-check) if reviewers can see repository paths. Include relevant package manifests in path filters. Check scan completeness and read both instructions in their working directories. A quiet scan can miss conflicts. Keep full CLI output private because it can include ignored files and guide text.

## JoulePick

### Try JoulePick locally

Install the [current package](https://pypi.org/project/joulepick/) in a fresh environment. These steps were checked with [JoulePick 0.4.0](https://pypi.org/project/joulepick/0.4.0/).

Use [`--strict-decision`](https://github.com/aditi-p31/joulepick/blob/main/docs/own-tasks-reference.md#strict-budget-decisions) with `--budget-gb` to withhold a recommendation when the measurements are inconclusive.

```sh
python3 -m pip install joulepick
joulepick own-tasks --help
```

For the mock run and your own tasks on macOS or Linux, Python 3.9 or newer with `python3 -m pip install --no-deps joulepick` is enough. Start with the mock run before downloading models. It tests the workflow without measuring energy. Review model identities and uncertainty before choosing a file. [Try a simulated workload](https://github.com/aditi-p31/joulepick/blob/main/docs/own-tasks.md#try-it-without-a-model).

**How much energy did a request use?** Try the [two offline traces](https://github.com/aditi-p31/joulepick/blob/main/docs/windows.md) with `joulepick windows`. The first totals 36 J across two phases. The second measures 350 J in total and leaves individual estimates empty because the requests overlap. Missing readings are not zero.

### Check the measurement window

Suppose a machine draws a steady 36 W for one second. The first 370 ms use 13.32 J. With 100 ms readings, assigning each whole interval to one phase can give 10.8 or 14.4 J for those same 370 ms. The total still comes to 36 J. This is a synthetic timing example.

Before comparing short phases, check whether the readings and task events use the same clock. If a reading spans a boundary, splitting its energy in proportion to the overlap assumes steady power within that interval. Report that split as an estimate. If timing is uncertain, keep the whole-run figure and omit the phase split. [See the input formats and limits](https://github.com/aditi-p31/joulepick/blob/v0.4.0/docs/windows.md).

### Archived JoulePick example

```sh
(cd joulepick && python3 -ISB examples/paired_csv.py src/joulepick/data/p1_per_task_energy.csv 3b_q5_K_M 3b_q4_K_M 542)
```

**Expect** 20 tasks solved only by the first file and 19 only by the second. The command reads a recorded study. It makes no measurements on your hardware.

**For a model choice**, compare repeated runs on the same hardware and task set. Use [the source export workflow](https://github.com/aditi-p31/joulepick/blob/2f652e405de6e27cbd5a62cc1a6c4f6b90f50859/README.md#export-a-saved-run-for-review) with the collector’s original receipt obtained separately. Require exit 0 and `receipt_checked` set to boolean `true`. Check critical task losses, score coverage, meter scope and peak memory before choosing a file.

## Record the outcome

Keep a private note of the revision, time spent, confirmed findings, false alarms, unresolved questions and final decision. If you repeat the check, record why. A failed setup or an unchanged decision can be useful too.

[Optional public feedback](https://github.com/aditi-p31/llm-evaluation-toolkit/issues/new?template=pilot.yml) is for details you are authorized to publish. Keep private notes, prompts, reports and logs off GitHub.
