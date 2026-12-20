# CacheCheck · Review one release

## Rehearse offline

From the extracted folder, run with Python 3.8+ on a POSIX system. No installation, credentials or model needed.

~~~sh
python3 -IB cachecheck/examples/answer_key/rehearse.py
~~~

Open [index.html](browser/index.html) or the [public demo](https://huggingface.co/spaces/aditiPatodiya/cachecheck). The browser shows five saved synthetic score checks. The rehearsal runs three separate jobs with invented service traces.

| Browser trial | What to check | Collector rehearsal |
|---|---|---|
| Flat accuracy | Warm accuracy stays 9/10. Brush fails and Hinge recovers. | `original` holds with exit 1 despite verified traces. |
| Fixed answer | Both paths reach 10/10. | `fixed` passes with exit 0. |
| Cold loss | Brush fails only on the cold control. | Browser only. Review the loss. |
| Unstable repeat | Two warm replies disagree. | Browser only. Withhold scores and repeat. |
| Invalid export | The file digest changed. | Browser only. Recover the original export. |

The third job, `conflict`, uses the fixed replies. A cold attempt reports a cache hit. Expect exit 2 and no JUnit file. The rehearsal itself exits 0 when all three outcomes match.

## Compare one real update privately

1. Make a private copy of [Decision-note.md](cachecheck/examples/answer_key/Decision-note.md) and record your usual decision. Freeze the builds, template, questions, answer key and score minimum.
2. Use approved exports and independent serving logs. For each question on each build preserve warm, cold, cold, warm order. Protect the plan and export digests. Keep credentials out of exports.
3. In a trusted environment with `llm-cachecheck==0.5.1`, follow [COLLECT.md](cachecheck/examples/answer_key/COLLECT.md#require-both-trace-checks-in-one-job) or the [collector guide](https://github.com/aditi-p31/cache-divergence-study/blob/7c5a7771a28c2edec65e8da2ef8e9e66ff5f228e/cachecheck/examples/answer_key/COLLECT.md#require-both-trace-checks-in-one-job). Map your records and call `compare_traced` once with both streams and a fresh private report path.
4. Hold unless the process exits 0 and one fresh JSON result has `exit_code` 0 and boolean `both_traces_checked` true. Review warnings and record whether the comparison changed your decision. Keep all records local.
