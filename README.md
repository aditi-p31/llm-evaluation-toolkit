# LLM Reliability & Efficiency Toolkit

**[Try four interactive demos](https://aditi-p31.github.io/llm-evaluation-toolkit/)** · [Download the offline toolkit](https://github.com/aditi-p31/llm-evaluation-toolkit/releases/download/v1.0.0/Four-tool-trial.zip) · [Read the studies](guides/evidence.md)

Two models finish one task apart. Would you switch? In one [recorded comparison](guides/evidence.md#joulepick), the smaller file used 31.4% less energy per solve, gained 19 tasks and lost 20. You can inspect exactly which tasks changed.

Choose a question below. Each demo runs in your browser with recorded or synthetic examples. You need no account, model download or GPU.

| What are you deciding? | Open a demo | Try your own inputs |
|---|---|---|
| Did a cache change break a previously correct answer? | [CacheCheck](https://aditi-p31.github.io/llm-evaluation-toolkit/cachecheck/) | [Compare serving traces](guides/integration.md#cachecheck) |
| Will a new model still produce the exact reply my code expects? | [QuantCheck](https://aditi-p31.github.io/llm-evaluation-toolkit/quantcheck/) | [Check saved replies in CI](guides/integration.md#quantcheck) |
| Would two coding agents following different guides run the same tests? | [Context Clash](https://aditi-p31.github.io/llm-evaluation-toolkit/context-clash/) | [Review a pull request](guides/integration.md#context-clash) |
| Which tasks would we lose to save energy? | [JoulePick](https://aditi-p31.github.io/llm-evaluation-toolkit/joulepick/) | [Review a measured run](guides/integration.md#joulepick) |

## Run a trial privately

1. Get the [combined ZIP or one tool](https://github.com/aditi-p31/llm-evaluation-toolkit/releases/tag/v1.0.0) and [verify the download](kit/README.md#check-a-release).
2. Extract the whole ZIP and open `START.html`. The demos work offline. The command-line exercises use Python 3.9+ on macOS or Linux.
3. Record what you would normally decide. Follow the [integration guide](guides/integration.md) on a real change and check which findings you can confirm. Keep your inputs and notes private.

**[Share optional public feedback](https://github.com/aditi-p31/llm-evaluation-toolkit/issues/new?template=pilot.yml)** if you can do so safely. A missed problem, a false alarm or a confusing setup step is useful.

## Rebuild the site

Follow the [source build](kit/README.md#rebuild-from-source) or download and verify the combined ZIP. From the repository root with your Python environment active, run

```sh
python3 -m pip install -r kit/requirements.txt
python3 site/build.py /path/to/Four-tool-trial.zip
```

Replace the example path with your ZIP location. The builder generates the static GitHub Pages site in `docs/`.

## Research and credits

Created by **Aditi Patodiya** · [Hugging Face collection](https://huggingface.co/collections/aditiPatodiya/llm-reliability-and-efficiency-toolkit-6b281893b00bd45ef88f7da3) · [Cite the toolkit](CITATION.cff)

Original toolkit code is [MIT licensed](LICENSE). Included software and study data retain their own licenses. See [credits and data sources](NOTICE.md) and the [pinned file list](kit/sources.json).
