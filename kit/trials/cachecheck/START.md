# CacheCheck · Test stability, restarts and release decisions

## Which check fits your decision?

Open the [decision comparison](browser/index.html#study), [recorded order comparison](browser/index.html#order), [synthetic restart](browser/index.html#replay) or [release review](browser/index.html#scores). All four run offline. To check the underlying numbers, run the commands below from this CacheCheck folder with Python 3.8 or newer on macOS or Linux. No installation, credentials or model required.

## Did request order hide a disagreement?

~~~sh
python3 -EBS cachecheck/serial_trial.py demo
~~~

This command rechecks **64 recorded observations** from Qwen2.5-Coder 0.5B Instruct on two invented price prompts. When the probe ran first, enabled and disabled rankings differed on three of four passes. Moving it to second position made all four differ. In that position it reused 55 of 73 prompt tokens immediately. Both launch orders produced the same pattern. None of the rankings was correct.

To reproduce the [serial trial](cachecheck/examples/serial_trial/README.md#recorded-example), preserve full request order. Use the [counter preflight](cachecheck/examples/serial_trial/README.md#verify-the-counters-first) in disposable sessions before recording. A missing count is unknown.

## Are repeated rankings or labels consistent?

~~~sh
python3 -EBS cachecheck/stability.py demo
~~~

Two synthetic probes change. Six of twelve pass pairs disagree. Inspect the [stability guide](cachecheck/STABILITY.md) to compare 2–128 passes or check missing observations. Pair counts alone cannot establish the cause.

## Does deliberate priming change the result?

~~~sh
python3 -EBS cachecheck/controls.py demo
~~~

Only one member of the synthetic pair shows a repeatable split. The [matched protocol](cachecheck/CONTROLS.md) reverses condition order across blocks. It primes each probe deliberately, changing the original history.

## Would a cold restart change a response?

~~~sh
python3 -EBS cachecheck/replay.py demo
~~~

The first difference in this synthetic chat occurs at request 2. Follow the [replay guide](cachecheck/REPLAY.md) to compare repeated warm and cold runs using fixed requests on fresh local servers. Saved tool results stay fixed. CacheCheck executes no tool calls. A different response does not predict the final task outcome.

## Did the application decision change?

~~~sh
python3 -EBS cachecheck/study.py demo
~~~

In each of two recorded price trials, three of eight full rankings changed. The winner stayed the same. The two-item shortlist changed three times. None of the eight pairs contained a correct full order. The demo uses independent server launches on the same machine. [Compare the same probes across runs](cachecheck/STUDY.md) and keep the reference key fixed.

## Can you trust a missing cache reading?

~~~sh
python3 -EBS cachecheck/doctor.py demo
~~~

This synthetic example matches three per-request engine records to a cold request, a repeat and a disabled control. Two readings come only from the engine and one agrees with the API. Expect 0, 16 and 0 reused tokens. [Check the actual readings](cachecheck/DOCTOR.md) before a trial. An absent value stays unknown without an independent measurement.

The six demos exit 0 when they reproduce their examples. For comparison commands, read the actual exit code. A 0 means agreement, 1 flags a difference or an incorrect answer in a scored study and 2 withholds a result.

## Would a release lose a correct answer?

~~~sh
python3 -IB cachecheck/examples/answer_key/rehearse.py
~~~

The [release review](browser/index.html#scores) shows five saved synthetic score checks. The rehearsal runs three separate jobs with invented service traces.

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
3. In a trusted environment with `llm-cachecheck==0.7.0`, follow [COLLECT.md](cachecheck/examples/answer_key/COLLECT.md#require-both-trace-checks-in-one-job) or the [collector guide](https://github.com/aditi-p31/cache-divergence-study/blob/3a7a70aa86cfe741ba21748b45aaadf0b5dd99d7/cachecheck/examples/answer_key/COLLECT.md#require-both-trace-checks-in-one-job). Map your records and call `compare_traced` once with both streams and a fresh private report path.
4. Hold unless the process exits 0 and one fresh JSON result has `exit_code` 0 and boolean `both_traces_checked` true. Review warnings and record whether the comparison changed your decision. Keep all records local.
