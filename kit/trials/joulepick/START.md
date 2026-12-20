# JoulePick · Compare two model files

## 1. Check the task tradeoff

Open the [offline comparison](browser/index.html) and keep the default pair. With Python 3.9 or newer, reproduce the comparison from this extracted folder.

```sh
python3 -ISB examples/paired_csv.py src/joulepick/data/p1_per_task_energy.csv 3b_q5_K_M 3b_q4_K_M 542
```

| Qwen2.5-Coder file | Solved | Only this file | Joules per solve |
|---|---:|---:|---:|
| A · 3b_q5_K_M | 367 | 20 | 101.19 |
| B · 3b_q4_K_M | 366 | 19 | 69.41 |

B used 31.4% less energy per solve on the study MacBook Air M2. Switching files changed 39 outcomes. Check which tasks matter to your users. These figures cover CPU, GPU and memory energy above idle, including attempts that failed. The CSV alone leaves score coverage unknown.

## 2. Rehearse a file handoff

The next command runs an offline test using synthetic data. It changes a task ID in both configurations while preserving every total. The test succeeds when the receipt check catches the change. It also checks that one below-idle counter reading can coexist with a positive total.

```sh
python3 -BS -m unittest tests.test_fresh_report.FreshReport.test_handoff_checks_content_even_when_totals_match tests.test_fresh_report.FreshReport.test_idle_subtraction_can_make_one_counter_task_negative
```

Expect two tests and `OK`. This checks the reader using a simulated meter. It makes no new hardware measurements.

## 3. Evaluate your own run

Start in a private directory. Use the [source handoff instructions](README.md#export-a-saved-run-for-review) to create a fresh export outside your run. Keep the five files and manifest together. Obtain the collector's original receipt separately. Use `--receipt` and require exit 0 with `receipt_checked` set to boolean `true`.

Read the full report for exclusions, warnings and meter scope. Compare the same tasks on the same hardware, inspect any critical losses and use the [repeat workflow](docs/repeats.md) before choosing a file. Record the choice, uncertainty and measured memory separately from file size.

[Published study data](https://huggingface.co/datasets/aditiPatodiya/code-llm-gguf-energy-per-solve) · [Data attribution](src/joulepick/data/NOTICE.md) · [Online Space](https://huggingface.co/spaces/aditiPatodiya/joulepick)
