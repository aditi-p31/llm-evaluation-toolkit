# What the benchmarks measured

[Toolkit](https://aditi-p31.github.io/llm-evaluation-toolkit/) · [Run a private trial](integration.md)

The four studies answer different questions. Use the figures below to choose a check and set acceptance criteria on your own workload. The linked dataset revisions preserve the methods behind the numbers.

## CacheCheck

**How often did a conversation change when the server reused a prompt prefix?** The study compared 80 multi-turn Berkeley Function Calling Leaderboard episodes under ten randomized episode orders. For Qwen2.5-7B-Instruct on llama.cpp b10434 and an RTX 4090, the mean share of episodes with a different trajectory was **37.4% with F16 weights** and **82.5% with Q4_K_M weights**. Both used a 16-bit key-value cache.

A changed trajectory can still solve the task. The [release exercise](integration.md#cachecheck) uses a synthetic answer key to show how to test correctness separately.

Aditi Patodiya, “Same Request, Different Answer: Quantization Amplifies Cache-Induced Divergence in LLM Serving”, *IEEE Access*, vol. 14, pp. 171967–171984, 2026.

[IEEE Access article](https://doi.org/10.1109/ACCESS.2026.3749922) · [Accepted manuscript on arXiv](https://arxiv.org/abs/2609.04748v3) · [Sweep data and methods](https://huggingface.co/datasets/aditiPatodiya/cache-divergence-llm-serving/blob/be21f7bd24be2f63848c1bdac5d835d173cdde45/README.md) · [Demo](https://huggingface.co/spaces/aditiPatodiya/cachecheck)

### A separate order experiment in CacheCheck 0.6.0

[Move a question earlier or later](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#order) in a recorded trial. Two invented prompts asked Qwen2.5-Coder 0.5B Instruct Q4_K_M to rank prices. There were 64 responses across eight fresh llama.cpp b12138 launches on an Apple M2 CPU.

| Position of the same question | First pass with caching enabled | Enabled vs. disabled disagreements |
|---|---|---|
| First | 0 of 73 prompt tokens reused | 3 of 4 passes |
| Second | 55 of 73 prompt tokens reused | 4 of 4 passes |

Both server launch orders reproduced the table. The second position looked stable within each condition, yet every enabled ranking differed from its disabled counterpart. All rankings were wrong by price. The [recorded example and method](https://github.com/aditi-p31/cache-divergence-study/tree/cachecheck-v0.6.0/cachecheck/examples/serial_trial#recorded-example) illustrate why order, exposure and correctness need separate checks. Two exploratory prompts cannot estimate a general rate.

The [cold restart example](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#replay) uses synthetic responses. Replaying fixed requests can locate a change. It cannot tell us whether a live agent would still complete the task.

### Which differences matter to an application?

CacheCheck 0.7.0 can score the [recorded price trials](https://github.com/aditi-p31/cache-divergence-study/blob/cachecheck-v0.7.0/cachecheck/STUDY.md) at three levels. Across all four pairs of sessions, the 64 replies give 32 comparisons between enabled and disabled answers. Full order changed 14 times, the first item changed zero times and the set of two leading items changed 14 times. These comparisons share two prompts and cannot be treated as independent tasks.

The [decision demo](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#study) shows one session pair per task. Each uses two invented questions and four passes per condition. In the price task, three of eight shortlists change. In the support task, one ticket consistently goes to the wrong queue. The search task uses an illustrative ordering. A real retrieval study needs an independently chosen relevance criterion. These small CPU demonstrations are separate from the published benchmark.

## QuantCheck

**Can a short coding screen flag builds worth investigating?** The audit screened 305 official Ollama tags and 22 community GGUF files on 15 HumanEval+ tasks. **Seven of the 305 official tags** met the study’s criteria for non-functional behavior after testing on all 164 tasks. Six solved zero tasks and one solved six. Those seven tags came from three model variants.

The short screen alone can flag healthy builds. Results depend on the artifact, runtime and prompt template. The [text routing exercise](integration.md#quantcheck) uses synthetic replies and has no calibrated failure rate.

[Paper · arXiv 2609.05881](https://arxiv.org/abs/2609.05881) · [Artifact audit and scoring rules](https://huggingface.co/datasets/aditiPatodiya/quantcheck-audit/blob/369d61c974134a365bb8d8111d30685a76f68587/README.md) · [Demo](https://huggingface.co/spaces/aditiPatodiya/quantcheck)

## Context Clash

**How often did coding-agent guides conflict in the sample?** Two annotators independently reviewed 241 eligible pairs across 128 repositories. After adjudication, **38 pairs in 28 repositories** contained conflicts. These are raw sample counts. The held-out detector benchmark contains 149 pairs from 77 repositories, including 23 conflicting pairs.

The labels measure conflict prevalence. To measure detector accuracy, [score predictions against the held-out labels](https://aditi-p31.github.io/context-clash/). The [package exercise](integration.md#context-clash) illustrates three synthetic cases and still requires human review.

[Paper · arXiv 2612.00485](https://arxiv.org/abs/2612.00485) · [Adjudicated labels and splits](https://huggingface.co/datasets/aditiPatodiya/context-clash-instruction-conflicts/blob/2e1df371a87b8af7ceb149fd951724278d666118/README.md) · [Demo](https://huggingface.co/spaces/aditiPatodiya/context-clash)

## JoulePick

**What did a lower-energy file stop solving?** The study measured 24 Qwen2.5-Coder-Instruct files on one MacBook Air M2, with one sample per file on each of 542 EvalPlus tasks. This [worked comparison](integration.md#joulepick) uses two of those files.

| File | Solved | Solved only by this file | Joules per solve |
|---|---:|---:|---:|
| `3b_q5_K_M` | 367 | 20 | 101.19 |
| `3b_q4_K_M` | 366 | 19 | 69.41 |

The second file used **31.4% less energy per solve** on this run. The one-solve gap hides 39 changed outcomes. Energy includes failed attempts and covers CPU, GPU and memory above idle. Whole-system electricity use and performance on another machine require separate measurements.

[Paper · arXiv 2611.17605](https://arxiv.org/abs/2611.17605) · [Per-task energy measurements](https://huggingface.co/datasets/aditiPatodiya/code-llm-gguf-energy-per-solve/blob/642782db740960fe30e3b8f4a9b8e5d92217d411/README.md) · [Demo](https://huggingface.co/spaces/aditiPatodiya/joulepick)
