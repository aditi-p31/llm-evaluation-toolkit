# Credits and data sources

Aditi Patodiya created the LLM Reliability & Efficiency Toolkit, its four component projects and the studies linked below. Original toolkit code and documentation are © 2026 Aditi Patodiya under the [MIT License](LICENSE). The toolkit version identifies this collection of examples. Each component has its own release history.

## Included software

The [source manifest](kit/sources.json) records the GitHub and Hugging Face revisions and files used for this release. The archives retain project license and citation files. Preserve those notices when redistributing the software.

| Project | Source and original MIT notice | Demo source |
|---|---|---|
| CacheCheck | [Cache divergence study](https://github.com/aditi-p31/cache-divergence-study) · [License](https://github.com/aditi-p31/cache-divergence-study/blob/7c5a7771a28c2edec65e8da2ef8e9e66ff5f228e/LICENSE) | [CacheCheck Space](https://huggingface.co/spaces/aditiPatodiya/cachecheck/tree/c768096824e798a15a8e75b6d340f77afc700bbe) |
| QuantCheck | [QuantCheck](https://github.com/aditi-p31/quantcheck) · [License](https://github.com/aditi-p31/quantcheck/blob/8ca4a08093b799b030219fee09cc525c8c3d7edb/LICENSE) | [QuantCheck Space](https://huggingface.co/spaces/aditiPatodiya/quantcheck/tree/1f7fc625ad9a63260b28f06e2a48c837c640cbe7) |
| Context Clash | [Context Clash](https://github.com/aditi-p31/context-clash) · [License](https://github.com/aditi-p31/context-clash/blob/f5ee065024311a95ada6f2a0ac26957763d71998/LICENSE) | [Context Clash Space](https://huggingface.co/spaces/aditiPatodiya/context-clash/tree/84125287083c9cdb416cc5556e5e5b73da46a0a1) |
| JoulePick | [JoulePick](https://github.com/aditi-p31/joulepick) · [License](https://github.com/aditi-p31/joulepick/blob/2f652e405de6e27cbd5a62cc1a6c4f6b90f50859/LICENSE) | [Toolkit viewer](kit/trials/joulepick/browser) · [Original Space](https://huggingface.co/spaces/aditiPatodiya/joulepick) |

## Study data

The datasets below are by Aditi Patodiya and are licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). When reusing study data, credit the author, link the original dataset and license, and indicate changes. The [evidence guide](guides/evidence.md) links each paper and the corresponding dataset revision.

- **CacheCheck** uses synthetic lookup examples. The offline kit also includes selected archived responses and scores from the project. See [Same Request, Different Answer](https://huggingface.co/datasets/aditiPatodiya/cache-divergence-llm-serving) for the serving study and measurement tables.
- **QuantCheck** presents selected scores and file information from [Broken on Arrival](https://huggingface.co/datasets/aditiPatodiya/quantcheck-audit) in a browser comparison. The routing examples are synthetic. See the [audit license](https://github.com/aditi-p31/quantcheck/blob/8ca4a08093b799b030219fee09cc525c8c3d7edb/LICENSE-DATA).
- **Context Clash** uses synthetic package scripts and instructions to demonstrate review rules. The [labeled instruction pairs](https://huggingface.co/datasets/aditiPatodiya/context-clash-instruction-conflicts) are a separate benchmark.
- **JoulePick** includes the unchanged per-task CSV from [Choosing Quantized Code LLMs by File Size and Energy per Solved Task](https://huggingface.co/datasets/aditiPatodiya/code-llm-gguf-energy-per-solve). The offline viewer reorganizes those recorded outcomes into comparisons across 24 files. See the [data notice](https://github.com/aditi-p31/joulepick/blob/2f652e405de6e27cbd5a62cc1a6c4f6b90f50859/src/joulepick/data/NOTICE.md) and [archived research package](https://doi.org/10.5281/zenodo.24016482).
