(() => {
  "use strict";

  const { cases, baseline, builds, trials, minimum } = window.cacheTrials;
  const byId = id => document.getElementById(id);
  const create = (tag, text, className) => {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  // Narratives describe these five frozen trials only. The checker supplies the verdict data.
  const stories = {
    flat: ["Hold for review", "The warm score stayed at 9/10. The new release missed Brush and fixed Hinge.", 2],
    fixed: ["No new loss", "The corrected Brush replies bring both paths to 10/10. Check the perfect-score warning and verify service traces before rollout.", 2],
    cold: ["Hold for review", "The cold control now returns the wrong bin for Brush. Both scores still meet the minimum.", 2],
    unstable: ["Inconclusive", "The two warm replies for Brush disagree. The first says D1 and the repeat says C1.", 2],
    invalid: ["Invalid export", "An extra space changed the candidate file. Its bytes no longer match the saved SHA-256 digest."]
  };
  const actions = {
    unstable: "Check repeat stability and cache controls, then collect a fresh run. The comparison withheld the scores.",
    invalid: "Recover the original export or recollect it with trusted settings. Discard any old report. This run produced no scores or JUnit file."
  };
  const paths = [
    { name: "warm", label: "Warm", first: 0, repeat: 3 },
    { name: "cold", label: "Cold", first: 1, repeat: 2 }
  ];

  function renderMetrics(id, report) {
    const panel = byId("metrics");
    panel.replaceChildren();
    if (!report.counts) {
      panel.append(create("h3", "Scores withheld"), create("p", actions[id]));
      return;
    }
    const table = create("table", "");
    table.append(create("caption", "Correct answers by path and changes from baseline", "sr"));
    const header = table.createTHead().insertRow();
    for (const label of ["Path", "Before", "After", "Lost", "Gained"]) {
      header.append(create("th", label));
    }
    const data = table.createTBody();
    const counts = report.counts;
    for (const { name, label } of paths) {
      const row = data.insertRow();
      row.append(create("th", label));
      for (const role of ["baseline", "candidate"]) {
        row.append(create("td", counts[role + "_" + name + "_correct"] + "/" + report.questions));
      }
      for (const type of ["losses", "gains"]) {
        const number = counts[name + "_" + type];
        row.append(create("td", number, number ? type : ""));
      }
    }
    panel.append(table, create("p", "Minimum per path " + minimum + "/" + report.questions +
      " · " + builds[0] + " → " + builds[1], "metric-note"));
  }

  function describe(before, after, key, path, diagnostic) {
    const { first, repeat } = path;
    if (diagnostic) {
      return after[first][0] !== after[repeat][0]
        ? ["Varies", "Candidate replies disagree", "unstable"]
        : ["✓", "Candidate replies match", "correct"];
    }
    if (before[first][0] === key && after[first][0] !== key) return ["Loss", "Loss", "loss"];
    if (before[first][0] !== key && after[first][0] === key) return ["Gain", "Gain", "gain"];
    if (after[first][0] === key) return ["✓", "Correct in both releases", "correct"];
    return ["Miss", "Wrong in both releases", "miss"];
  }

  function inspect(index, replies) {
    const item = cases[index];
    byId("matrix").querySelectorAll("button").forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
    });
    byId("line").textContent = "Plan line " + (index + 1) + " / " + cases.length;
    byId("part").textContent = item.part;
    byId("question").textContent = item.question;
    byId("answer").textContent = item.key;
    const body = byId("replies").tBodies[0];
    body.replaceChildren();
    for (const [i, build] of builds.entries()) {
      const row = body.insertRow();
      row.append(create("th", build));
      for (const [bin] of (i === 0 ? baseline : replies)[index]) {
        const wrong = bin !== item.key;
        const cell = create("td", bin, wrong ? "wrong" : "");
        if (wrong) {
          const cross = create("span", " ×");
          cross.setAttribute("aria-hidden", "true");
          cell.append(cross, create("span", " incorrect", "sr"));
        }
        row.append(cell);
      }
    }
    const tokens = body.insertRow();
    tokens.append(create("th", "Cached tokens"));
    for (const [, count] of baseline[index]) tokens.append(create("td", count));
  }

  function renderMatrix(replies, initial, diagnostic) {
    const matrix = byId("matrix");
    matrix.replaceChildren();
    byId("matrix-title").textContent = diagnostic ? "Candidate repeats" : "Changes by lookup";
    byId("legend").lastChild.textContent = diagnostic ? " Identical replies on repeat" : " Correct in both releases";
    // Each half has its own labels so the compact layout can wrap at five cases.
    for (let start = 0; start < cases.length; start += 5) {
      const group = create("div", "", "group");
      const labels = create("div", "", "labels");
      labels.setAttribute("aria-hidden", "true");
      for (const text of ["Part", "Warm", "Cold"]) labels.append(create("span", text));
      group.append(labels);
      for (let i = start; i < start + 5; i++) {
        const item = cases[i];
        const button = create("button", "");
        button.type = "button";
        button.append(create("span", item.part));
        const description = [item.part];
        for (const path of paths) {
          const [text, detail, style] = describe(baseline[i], replies[i], item.key, path, diagnostic);
          button.append(create("span", text, style));
          description.push(path.label + " " + detail);
        }
        button.setAttribute("aria-label", description.join(", "));
        button.addEventListener("click", () => inspect(i, replies));
        group.append(button);
      }
      matrix.append(group);
    }
    inspect(initial, replies);
  }

  function select(id) {
    const { report, replies } = trials[id];
    const [verdict, reason, initial] = stories[id];
    byId("exit").textContent = "Exit " + report.exit_code;
    byId("verdict").textContent = verdict;
    byId("reason").textContent = reason;
    renderMetrics(id, report);
    byId("inspection").hidden = !replies;
    if (replies) {
      renderMatrix(replies, initial, !report.counts);
    } else {
      byId("matrix").replaceChildren();
      byId("replies").tBodies[0].replaceChildren();
      for (const field of ["line", "part", "question", "answer"]) byId(field).textContent = "";
    }
    byId("report").textContent = JSON.stringify(report, null, 2);
  }

  byId("trial-picker").addEventListener("change", event => select(event.target.value));
  select(document.querySelector('input[name="trial"]:checked').value);
  byId("experiment").hidden = false;
})();
