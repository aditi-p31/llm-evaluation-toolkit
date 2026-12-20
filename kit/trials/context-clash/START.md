# Context Clash · Check two coding-agent guides

Use Python 3.8+ in this folder. Both checks work offline and run no commands from your guides or package scripts.

## 1. Replay a package change

```sh
python3 -ISB examples/replay_package.py downloads/v0.4.0/context-clash-review.pyz
```

The replay creates a temporary project. `AGENTS.md` says to run `npm run test:ui`. `CLAUDE.md` says `npm run ui-test`. Only `package.json` changes.

| Case | What changed | Candidates |
| --- | --- | ---: |
| Missing | Only `test:ui` exists. | 1 |
| Alias | Both names now run `playwright test`. | 0 |
| Hook | `preui-test` adds setup to just one command. | 1 |

Expect all three rows and a successful replay. The individual checks exit **1, 0, 1** with `any` and **0, 0, 0** with `strong`. Script differences need human review. Open [the offline demo](browser/index.html) and switch between the same three cases to see why.

## 2. Check your project

Use a private terminal. Replace `../project` with a checkout containing at least two guides with overlapping scope. Output can quote private or Git-ignored files. Keep it out of shared logs and uploads.

```sh
python3 -ISB downloads/v0.4.0/context-clash-review.pyz "../project" --fail-on any
```

Require `Scan: complete`. Exit **0** means no candidate surfaced. Exit **1** means read both cited lines and check the working directory, scripts and hooks. On exit **2**, missing output or any other error, stop and check the path, skipped files and pair coverage. A quiet scan can miss conflicts.

## 3. Try one pull request

Ask a teammate to rerun the check on the same revision. Agree whether both instructions cover the same task and record the decision privately. Start with an [advisory GitHub Action](https://github.com/aditi-p31/context-clash/blob/f5ee065024311a95ada6f2a0ac26957763d71998/docs/action.md#add-the-check) if reviewers may see file paths. Include relevant `package.json` files in any path filters.
