# QuantCheck · Catch a routing regression

Open [browser/index.html](browser/index.html) and choose **Text regression**. The new support router fixes login but adds a newline to the refund label. Both versions pass 2/3. The receiving system accepts only `BILLING` for refunds.

## Run the release check offline

From this folder, run this command in a POSIX shell with Python 3.9+. [The trial script](trial.sh) converts three synthetic chat logs and runs the same CI job twice. No model, packages or service credentials are needed.

```sh
sh trial.sh
```

**Hold, exit 1.** In `hold.xml`, `task_002` points to line 2 of [the task file](sample/tasks.jsonl). Its reply is on line 3 of [the shuffled candidate](sample/regression.jsonl). The `raw_one_of` rule catches the final `\n`. The recovered login cannot cancel this new failure.

**Pass, exit 0.** The corrected candidate passes 3/3. See `pass.xml` in the printed folder. Exit 2 means invalid inputs or output. Stop and check the job settings.

## Try your own exports

Only this demonstration continues after the expected hold. In CI, propagate every nonzero exit. Follow the [capture guide](examples/text/README.md#convert-saved-chat-completions) and [CI setup](examples/text/ci/README.md#use-your-own-exports). Keep real replies private. Set the suite, model names, thresholds and trusted SHA-256 values for the converted files independently of the checking job.

[GitHub](https://github.com/aditi-p31/quantcheck) · [Hugging Face demo](https://huggingface.co/spaces/aditiPatodiya/quantcheck) · [Audit dataset](https://huggingface.co/datasets/aditiPatodiya/quantcheck-audit)
