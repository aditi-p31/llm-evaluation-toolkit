# Try one change with your team

[Toolkit](https://aditi-p31.github.io/llm-evaluation-toolkit/) · [Benchmark evidence](evidence.md) · [Offline release](https://github.com/aditi-p31/llm-evaluation-toolkit/releases/tag/v1.0.0)

Pick a pending decision. Write down what your usual review would recommend, what must keep working and what would change your mind. Run the matching exercise first, then try the check privately with your own inputs.

| Your decision | Start here |
|---|---|
| Roll out a change to a serving stack | [CacheCheck](#cachecheck) |
| Replace a model behind a text service | [QuantCheck](#quantcheck) |
| Merge changes to coding-agent instructions | [Context Clash](#context-clash) |
| Switch model files to save energy | [JoulePick](#joulepick) |

## Set up the examples

Download [Four-tool-trial.zip](https://github.com/aditi-p31/llm-evaluation-toolkit/releases/download/v1.0.0/Four-tool-trial.zip) and compare its SHA-256 with the trusted [release checksums](https://github.com/aditi-p31/llm-evaluation-toolkit/releases/download/v1.0.0/SHA256SUMS). Extract the full folder and open `START.html` for the offline demos.

For the commands below, start in the extracted `Four-tool-trial` folder with a POSIX shell and Python 3.9 or newer. The examples use bundled data and need no network, GPU or additional packages. If you downloaded a single kit, follow the commands in its own `START.html`. Use the linked project instructions for live checks.

## CacheCheck

```sh
(cd cachecheck && python3 -IB cachecheck/examples/answer_key/rehearse.py)
```

**Expect** three synthetic jobs. The corrected responses pass. A new error blocks a release even though warm accuracy stays at 9/10. A cache hit on a cold control invalidates the comparison before it writes JUnit. The rehearsal succeeds when all three cases behave as expected.

**For a release**, freeze the answer key and run each question in warm, cold, cold, warm order on both builds. Use [the trusted collector](https://github.com/aditi-p31/cache-divergence-study/blob/7c5a7771a28c2edec65e8da2ef8e9e66ff5f228e/cachecheck/examples/answer_key/COLLECT.md#require-both-trace-checks-in-one-job) with independent serving records for both builds. Require process exit 0, a fresh JSON result with `exit_code` 0 and `both_traces_checked` set to boolean `true`. Hold on missing evidence. A repeated response alone cannot tell you whether a cache hit occurred.

## QuantCheck

```sh
(cd quantcheck && sh trial.sh)
```

**Expect** the first job to exit 1 and the corrected job to pass. In the synthetic router, a new trailing newline breaks an exact label even though another task recovers. The script deliberately continues past the first failure.

**For a release**, [convert both sets of saved chat completions](https://github.com/aditi-p31/quantcheck/blob/8ca4a08093b799b030219fee09cc525c8c3d7edb/examples/text/README.md#convert-saved-chat-completions). The example adapter handles one non-streaming choice per single-turn request. Use `raw_one_of` when the consumer treats whitespace as significant. Give [the CI job](https://github.com/aditi-p31/quantcheck/blob/8ca4a08093b799b030219fee09cc525c8c3d7edb/examples/text/ci/README.md#use-your-own-exports) protected task and export hashes, expected model names and a pass threshold. Propagate every nonzero exit.

## Context Clash

```sh
(cd context-clash && python3 -ISB examples/replay_package.py downloads/v0.4.0/context-clash-review.pyz)
```

**Expect** one finding for a missing script, zero for equivalent aliases and one when only one script has a setup hook. These are review candidates. The `any` setting returns 1, 0 and 1 respectively. The `strong` setting returns 0 for all three.

**For a pull request**, start with the [advisory Action](https://github.com/aditi-p31/context-clash/blob/f5ee065024311a95ada6f2a0ac26957763d71998/docs/action.md#add-the-check) if reviewers can see repository paths. Include relevant package manifests in path filters. Check scan completeness and read both instructions in their working directories. A quiet scan can miss conflicts. Keep full CLI output private because it can include ignored files and guide text.

## JoulePick

```sh
(cd joulepick && python3 -ISB examples/paired_csv.py src/joulepick/data/p1_per_task_energy.csv 3b_q5_K_M 3b_q4_K_M 542)
```

**Expect** 20 tasks solved only by the first file and 19 only by the second. The command reads a recorded study. It makes no measurements on your hardware.

**For a model choice**, compare repeated runs on the same hardware and task set. Use [the source export workflow](https://github.com/aditi-p31/joulepick/blob/2f652e405de6e27cbd5a62cc1a6c4f6b90f50859/README.md#export-a-saved-run-for-review) with the collector’s original receipt obtained separately. Require exit 0 and `receipt_checked` set to boolean `true`. Check critical task losses, score coverage, meter scope and peak memory before choosing a file.

## Record the outcome

Keep a private note of the revision, time spent, confirmed findings, false alarms, unresolved questions and final decision. If you repeat the check, record why. A failed setup or an unchanged decision can be useful too.

[Optional public feedback](https://github.com/aditi-p31/llm-evaluation-toolkit/issues/new?template=pilot.yml) is for details you are authorized to publish. Keep private notes, prompts, reports and logs off GitHub.
