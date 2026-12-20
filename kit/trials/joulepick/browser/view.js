(() => {
  "use strict";
  const { tasks, files } = window.jouleStudy;
  const byId = id => document.getElementById(id);
  const text = (id, value) => { byId(id).textContent = value; };
  const make = (tag, value, style) => {
    const node = document.createElement(tag);
    if (style) node.className = style;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const a = byId("file-a");
  const b = byId("file-b");
  const filter = byId("filter");
  const groups = [
    ["both", "Both solved"],
    ["left", "A only"],
    ["right", "B only"],
    ["neither", "Neither solved"]
  ];
  const squares = tasks.map(task => {
    const entry = make("span");
    entry.title = task;
    byId("map").append(entry);
    return entry;
  });
  let members = [];
  let layout;
  function updateExpandButton() {
    cancelAnimationFrame(layout);
    layout = requestAnimationFrame(() => {
      const scrolls = ["left", "right"].some(id => byId(id).scrollHeight > byId(id).clientHeight);
      byId("expand").hidden = !scrolls && !byId("lists").classList.contains("expanded");
    });
  }

  function showIds() {
    const term = filter.value.trim().toLowerCase();
    let matched = 0;
    for (const i of [1, 2]) {
      const list = byId(groups[i][0]);
      const ids = members[i].filter(id => id.toLowerCase().includes(term));
      matched += ids.length;
      list.replaceChildren(...ids.map(id => make("li", id)));
      if (!ids.length) list.append(make("li", term ? "No matches" : "No tasks", "empty"));
    }
    const total = members[1].length + members[2].length;
    text("matches", term ? matched + " of " + total + " changed tasks match" : total + " changed tasks");
    updateExpandButton();
  }

  function expand(open) {
    byId("lists").classList.toggle("expanded", open);
    byId("expand").setAttribute("aria-expanded", String(open));
    text("expand", open ? "Collapse lists" : "Expand lists");
    updateExpandButton();
  }

  function row(letter, name, solves) {
    const tr = make("tr");
    const heading = make("th", letter + " ");
    heading.scope = "row";
    heading.append(make("span", name));
    tr.append(heading, make("td", files[name].gb), make("td", solves),
      make("td", files[name].jps.toFixed(2)));
    return tr;
  }

  function render() {
    filter.value = "";
    expand(false);
    const left = files[a.value];
    const right = files[b.value];
    const invalid = !left || !right || left === right;
    byId("problem").hidden = !invalid;
    byId("results").hidden = invalid;
    byId("swap").disabled = invalid;
    if (invalid) {
      text("message", byId("problem").textContent);
      return;
    }

    members = groups.map(() => []);
    tasks.forEach((task, index) => {
      const first = left.solved[index] === "1";
      const second = right.solved[index] === "1";
      const which = first ? (second ? 0 : 1) : (second ? 2 : 3);
      members[which].push(task);
      const square = squares[index];
      square.className = groups[which][0];
      square.title = task + " · " + groups[which][1];
    });

    const [both, onlyA, onlyB] = members.map(group => group.length);
    const change = onlyB - onlyA;
    const percent = 100 * (right.jps / left.jps - 1);
    const signed = (value, places) => (value >= 0 ? "+" : "") + value.toFixed(places);
    text("changed", onlyA + onlyB);
    text("delta", signed(change, 0));
    text("percent", signed(percent, 1) + "%");
    byId("files").replaceChildren(row("A", a.value, both + onlyA), row("B", b.value, both + onlyB));
    byId("legend").replaceChildren(...groups.map(([style, name], i) => {
      const entry = make("li");
      entry.append(make("i", "", style), make("span", name), make("strong", members[i].length));
      return entry;
    }));
    text("left-file", a.value);
    text("right-file", b.value);
    showIds();
    text("message", byId("changes").textContent + ". Net solves " +
      byId("delta").textContent + ". Energy per solve " + byId("percent").textContent + ".");
  }

  function choose(first, second) {
    a.value = first;
    b.value = second;
    render();
  }
  function reset() { choose("3b_q5_K_M", "3b_q4_K_M"); }
  for (const select of [a, b]) {
    for (const name of Object.keys(files)) select.add(new Option(name + " · " + files[name].gb + " GB", name));
    select.addEventListener("change", render);
  }
  byId("swap").addEventListener("click", () => choose(b.value, a.value));
  byId("reset").addEventListener("click", reset);
  byId("expand").addEventListener("click", () => expand(!byId("lists").classList.contains("expanded")));
  filter.addEventListener("input", showIds);
  window.addEventListener("resize", updateExpandButton);
  reset();
  byId("experiment").hidden = false;
})();
