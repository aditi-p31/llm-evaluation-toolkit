"use strict";
// Generated from the published table. The build checks agreement between repeats.
// Each row holds position, grades A/B, cached tokens A/B, length stops A/B and text difference.
const rows = {{data|tojson}};
const byId = id => document.getElementById(id);
const question = byId("question");
const cells = rows.map(([id, a, b]) => {
  question.add(new Option("#" + id + (a !== b ? " · changed" : ""), id));
  const cell = document.createElement("button");
  // The matching select provides keyboard navigation without 100 tab stops.
  cell.tabIndex = -1;
  cell.setAttribute("aria-label", "Inspect question " + id);
  cell.title = "Question " + id;
  cell.onclick = () => { question.value = id; render(); };
  cell.textContent = a === b ? (a ? "✓" : "×") : (a ? "A" : "B");
  cell.className = a === b ? (a ? "pass" : "fail") : "flip";
  byId("grid").append(cell);
  return cell;
});
question.value = "3";

function render() {
  const included = ([, , , reused, , aStop, bStop]) =>
    (!byId("length").checked || !(aStop || bStop)) && (!byId("hits").checked || reused > 0);
  const sample = rows.filter(included);
  const sum = index => sample.reduce((total, row) => total + row[index], 0);
  const changed = sample.filter(([, a, b]) => a !== b);
  byId("a").textContent = sum(1) + "/" + sample.length;
  byId("b").textContent = sum(2) + "/" + sample.length;
  byId("flips").textContent = changed.length;
  byId("texts").textContent = sum(7);
  const selected = Number(question.value);
  cells.forEach((cell, i) => {
    cell.classList.toggle("out", !included(rows[i]));
    cell.classList.toggle("selected", i + 1 === selected);
  });
  const row = rows[selected - 1];
  const [, a, b, ac, bc, al, bl, different] = row;
  const describe = (grade, count, limit) =>
    (grade ? "correct" : "wrong") + ", " + count + " tokens reused" + (limit ? ", hit token limit" : "");
  byId("detail").textContent = "#" + selected + (included(row) ? "" : " (excluded)") +
    " · A " + describe(a, ac, al) + ". B " + describe(b, bc, bl) +
    ". " + (different ? "Different texts." : "Same text.");
  byId("next").disabled = !changed.length;
  byId("next").onclick = () => {
    question.value = (changed.find(([id]) => id > selected) || changed[0])[0];
    render();
  };
}
byId("length").onchange = byId("hits").onchange = question.onchange = render;
render();
