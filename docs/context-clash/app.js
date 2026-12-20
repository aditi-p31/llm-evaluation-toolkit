"use strict";

(() => {
  const {examples, manifests, review} = ContextClash;
  const get = id => document.getElementById(id);
  const left = get("left");
  const right = get("right");
  const manifest = get("manifest");
  const samples = document.querySelectorAll("[data-example]");
  const versions = document.querySelectorAll("[data-variant]");
  const levels = {strong: "Strong signal", review: "Review", skip: "Outside scope", input: "Input needed", match: "No finding"};
  const drafts = {};
  let current = "scripts";

  function fresh(key) {
    const [a, b] = examples[key] || ["", ""];
    return {a, b, version: key === "scripts" ? "missing" : "custom", custom: ""};
  }

  function draw() {
    const draft = drafts[current];
    const state = review(draft.a, draft.b, manifest.value);
    get("package").hidden = !state.showManifest;
    get("variants").hidden = current !== "scripts";
    get("result").dataset.tone = state.tone;
    get("level").textContent = levels[state.tone];
    get("rule").textContent = state.rule;
    get("title").textContent = state.title;
    const evidence = get("evidence");
    evidence.replaceChildren();
    state.rows.forEach(([label, detail], i) => {
      const row = document.createElement("div");
      const file = document.createElement("dt");
      const name = document.createElement("dd");
      const status = document.createElement("dd");
      file.textContent = i === 0 ? "A" : "B";
      file.setAttribute("aria-label", i === 0 ? "AGENTS.md" : "CLAUDE.md");
      name.textContent = label;
      status.textContent = detail;
      row.append(file, name, status);
      evidence.append(row);
    });
    get("next").textContent = state.next;
    for (const button of versions) button.setAttribute("aria-pressed", String(button.dataset.variant === draft.version));
    get("tip").textContent = state.showManifest
      ? current === "scripts" && draft.version !== "custom"
        ? "Edit the sample JSON or switch between the three packages."
        : "Include the complete scripts list, including pre and post hooks."
      : "Edit either line to compare. Put commands in backticks.";
  }

  function load(key) {
    current = key;
    if (!drafts[key]) drafts[key] = fresh(key);
    const draft = drafts[key];
    left.value = draft.a;
    right.value = draft.b;
    manifest.value = manifests[draft.version] ?? draft.custom;
    for (const button of samples) button.setAttribute("aria-pressed", String(button.dataset.example === key));
    draw();
  }

  for (const button of samples) button.addEventListener("click", () => load(button.dataset.example));
  for (const button of versions) button.addEventListener("click", () => {
    drafts[current].version = button.dataset.variant;
    load(current);
  });
  for (const editor of [left, right]) editor.addEventListener("input", () => {
    drafts[current].a = left.value;
    drafts[current].b = right.value;
    draw();
  });
  manifest.addEventListener("input", () => {
    drafts[current].version = "custom";
    drafts[current].custom = manifest.value;
    draw();
  });
  get("reset").addEventListener("click", () => {
    drafts[current] = fresh(current);
    load(current);
  });
  load(current);
  get("workbench").hidden = false;
})();
