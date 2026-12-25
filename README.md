# LLM Reliability & Efficiency Toolkit

**[Install the tools](https://aditi-p31.github.io/llm-evaluation-toolkit/integration.html#current-installations)** · [Try four interactive demos](https://aditi-p31.github.io/llm-evaluation-toolkit/) · [Offline examples (older versions)](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.2.0/Four-tool-trial.zip) · [Read the studies](guides/evidence.md)

Two models finish one task apart. Would you switch? In one [recorded comparison](guides/evidence.md#joulepick), the smaller file used 31.4% less energy per solve, gained 19 tasks and lost 20. You can inspect exactly which tasks changed.

Choose a question below. Each demo runs in your browser with recorded or synthetic examples. You need no account, model download or GPU.

| What are you deciding? | Open a demo | Try your own inputs |
|---|---|---|
| Did a cache change break a previously correct answer? | [CacheCheck](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/) | [Compare serving traces](guides/integration.md#cachecheck) |
| Will a new model still produce the exact reply my code expects? | [QuantCheck](https://aditi-p31.github.io/llm-evaluation-toolkit/quantcheck/) | [Check saved replies in CI](guides/integration.md#quantcheck) |
| Would two coding agents following different guides run the same tests? | [Context Clash](https://aditi-p31.github.io/llm-evaluation-toolkit/context-clash/) | [Review a pull request](guides/integration.md#context-clash) |
| Which tasks would we lose to save energy? | [JoulePick](https://aditi-p31.github.io/llm-evaluation-toolkit/joulepick/) | [Review a measured run](guides/integration.md#joulepick) |

## Use the current tools

[Start with the latest packages](guides/integration.md#current-installations) for new projects. Each demo also links to its original version so you can reproduce it.

[Explore 100 grade comparisons](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/inspect.html) or [judge replies with the model names hidden](https://aditi-p31.github.io/llm-evaluation-toolkit/quantcheck/label.html). Both exercises run in your browser. The integration guide covers comparing your own Inspect logs and labeling a QuantCheck sweep.

### Archived CacheCheck 0.7.0 examples

[Check a shortlist or a support queue](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#study). In one price trial, three of eight paired rankings changed. The winner never changed, but the top-two set changed three times. In a routing example, a model repeatedly sent one ticket to the wrong team. Check correctness as well as agreement before a rollout.

[Change the request order](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#order) in 64 recorded local observations. One price question disagreed across cache settings on three of four passes when it ran first and on all four passes when it ran second. Even a first request for a question can reuse a shared prefix.

[Explore a cold restart](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/#replay) with synthetic chat responses, then [try the command-line checks](guides/integration.md#cachecheck). The examples also cover repeated rankings, categorical outcomes and matched controls. [Get the CacheCheck ZIP](https://aditi-p31.github.io/llm-evaluation-toolkit/downloads/v1.2.0/cachecheck.zip) or [install the published package](https://pypi.org/project/llm-cachecheck/0.7.0/).

## Run a trial privately

1. Get the [combined ZIP or one tool](https://aditi-p31.github.io/llm-evaluation-toolkit/#offline) and [verify the download](kit/README.md#check-a-release).
2. Extract the whole ZIP and open `START.html`. The demos work offline. The command-line exercises use Python 3.9+ on macOS or Linux.
3. Record what you would normally decide. Follow the [integration guide](guides/integration.md) on a real change and check which findings you can confirm. Keep your inputs and notes private.

**[Share optional public feedback](https://github.com/aditi-p31/llm-evaluation-toolkit/issues/new?template=pilot.yml)** if you can do so safely. A missed problem, a false alarm or a confusing setup step is useful.

## Rebuild the site

Follow the [source build](kit/README.md#rebuild-from-source) and [verify all five archives](kit/README.md#check-a-release), or use the versioned ZIPs in this checkout. From the repository root with your Python environment active, run

```sh
python3 -m pip install -r kit/requirements.txt
python3 site/build.py docs/downloads/v1.2.0
```

The builder verifies each archive against the pinned checksums, recomputes the home page comparison from the serial observations and generates the static site in `docs/`. For freshly built archives, pass the output directory instead.

## Research and credits

Created by **Aditi Patodiya** · [Hugging Face collection](https://huggingface.co/collections/aditiPatodiya/llm-reliability-and-efficiency-toolkit-6b281893b00bd45ef88f7da3) · [Cite the toolkit](CITATION.cff)

Original toolkit code is [MIT licensed](LICENSE). Included software and study data retain their own licenses. See [credits and data sources](NOTICE.md) and the [pinned file list](kit/sources.json).

## Check navigation and local examples

Run `python3 site/check.py` to check local links, archive digests and all four install recipes. With all four tools installed in a fresh environment, add `--bin .venv/bin` to exercise the offline first commands. These checks use only local files and the selected environment.
