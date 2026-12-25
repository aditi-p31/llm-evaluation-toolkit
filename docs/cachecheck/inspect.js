"use strict";
// Generated from the published table. The build checks agreement between repeats.
// Each row holds position, grades A/B, cached tokens A/B, length stops A/B and text difference.
const rows = [[1, 1, 1, 0, 0, 0, 0, 0], [2, 1, 1, 2096, 0, 0, 0, 0], [3, 1, 0, 2096, 0, 0, 0, 1], [4, 1, 1, 2096, 0, 0, 0, 0], [5, 1, 1, 2096, 0, 0, 0, 0], [6, 1, 1, 2096, 0, 0, 0, 0], [7, 1, 1, 2096, 0, 0, 0, 1], [8, 0, 0, 2096, 0, 0, 0, 1], [9, 0, 0, 2096, 0, 0, 0, 1], [10, 1, 1, 2096, 0, 0, 0, 0], [11, 1, 1, 2096, 0, 0, 0, 0], [12, 1, 1, 2096, 0, 0, 0, 1], [13, 0, 0, 2096, 0, 0, 0, 0], [14, 0, 1, 2096, 0, 1, 0, 1], [15, 1, 1, 2096, 0, 0, 0, 1], [16, 1, 1, 2096, 0, 0, 0, 0], [17, 0, 0, 2096, 0, 0, 0, 1], [18, 1, 1, 2096, 0, 0, 0, 1], [19, 1, 1, 2096, 0, 0, 0, 0], [20, 1, 1, 2096, 0, 0, 0, 1], [21, 0, 0, 2096, 0, 0, 0, 0], [22, 0, 0, 2096, 0, 0, 0, 1], [23, 1, 1, 2096, 0, 0, 0, 1], [24, 1, 1, 2096, 0, 0, 0, 0], [25, 1, 1, 2096, 0, 0, 0, 0], [26, 1, 1, 2096, 0, 0, 0, 0], [27, 1, 1, 2096, 0, 0, 0, 1], [28, 1, 1, 2096, 0, 0, 0, 0], [29, 1, 1, 2096, 0, 0, 0, 1], [30, 1, 1, 2096, 0, 0, 0, 0], [31, 1, 1, 2096, 0, 0, 0, 0], [32, 1, 1, 2096, 0, 0, 0, 0], [33, 1, 1, 2096, 0, 0, 0, 1], [34, 1, 1, 2096, 0, 0, 0, 0], [35, 1, 1, 2096, 0, 0, 0, 1], [36, 1, 1, 2096, 0, 0, 0, 1], [37, 1, 1, 2096, 0, 0, 0, 1], [38, 0, 0, 2096, 0, 0, 0, 1], [39, 1, 1, 2096, 0, 0, 0, 1], [40, 1, 1, 2096, 0, 0, 0, 1], [41, 1, 1, 2096, 0, 0, 0, 0], [42, 1, 1, 2096, 0, 0, 0, 0], [43, 1, 1, 2096, 0, 0, 0, 1], [44, 0, 0, 2096, 0, 0, 0, 0], [45, 0, 1, 2096, 0, 0, 0, 1], [46, 1, 1, 2096, 0, 0, 0, 0], [47, 0, 0, 2096, 0, 0, 0, 1], [48, 1, 1, 2096, 0, 0, 0, 0], [49, 1, 1, 2096, 0, 0, 0, 0], [50, 1, 1, 2096, 0, 0, 0, 1], [51, 1, 1, 2096, 0, 0, 0, 1], [52, 0, 0, 2096, 0, 0, 0, 1], [53, 1, 1, 2096, 0, 0, 0, 1], [54, 1, 1, 2096, 0, 0, 0, 1], [55, 1, 1, 2096, 0, 0, 0, 1], [56, 1, 1, 2096, 0, 0, 0, 0], [57, 1, 1, 2096, 0, 0, 0, 0], [58, 1, 1, 2096, 0, 0, 0, 0], [59, 0, 0, 2096, 0, 0, 0, 1], [60, 1, 1, 2096, 0, 0, 0, 1], [61, 1, 1, 2096, 0, 0, 0, 1], [62, 1, 1, 2096, 0, 0, 0, 0], [63, 0, 0, 2096, 0, 0, 1, 1], [64, 1, 1, 2096, 0, 0, 0, 1], [65, 1, 1, 2096, 0, 0, 0, 1], [66, 1, 1, 2096, 0, 0, 0, 1], [67, 1, 1, 2096, 0, 0, 0, 0], [68, 0, 0, 2096, 0, 0, 0, 0], [69, 1, 1, 2096, 0, 0, 0, 0], [70, 1, 1, 2096, 0, 0, 0, 0], [71, 1, 1, 2096, 0, 0, 0, 0], [72, 1, 1, 2096, 0, 0, 0, 0], [73, 1, 1, 2096, 0, 0, 0, 0], [74, 1, 1, 2096, 0, 0, 0, 1], [75, 1, 1, 2096, 0, 0, 0, 0], [76, 0, 0, 2096, 0, 0, 0, 0], [77, 0, 0, 2096, 0, 0, 0, 0], [78, 1, 1, 2096, 0, 0, 0, 1], [79, 1, 1, 2096, 0, 0, 0, 1], [80, 1, 1, 2096, 0, 0, 0, 0], [81, 1, 1, 2096, 0, 0, 0, 0], [82, 1, 1, 2096, 0, 0, 0, 1], [83, 1, 1, 2096, 0, 0, 0, 0], [84, 1, 1, 2096, 0, 0, 0, 1], [85, 1, 1, 2096, 0, 0, 0, 0], [86, 0, 0, 2096, 0, 0, 0, 0], [87, 1, 1, 2096, 0, 0, 0, 1], [88, 0, 0, 2096, 0, 0, 0, 1], [89, 1, 1, 2096, 0, 0, 0, 0], [90, 0, 0, 2096, 0, 0, 0, 1], [91, 1, 1, 2096, 0, 0, 0, 0], [92, 1, 1, 2096, 0, 0, 0, 0], [93, 1, 1, 2096, 0, 0, 0, 1], [94, 1, 1, 2096, 0, 0, 0, 0], [95, 1, 1, 2096, 0, 0, 0, 1], [96, 1, 1, 2096, 0, 0, 0, 0], [97, 1, 1, 2096, 0, 0, 0, 0], [98, 1, 1, 2096, 0, 0, 0, 1], [99, 0, 0, 2096, 0, 0, 0, 1], [100, 0, 0, 2096, 0, 0, 0, 0]];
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
