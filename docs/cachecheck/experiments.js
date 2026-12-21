(() => {
  "use strict";

  const { orders, chats } = window.cacheExperiments;
  const el = id => document.getElementById(id);
  const value = name => document.querySelector('input[name="' + name + '"]:checked').value;
  const write = (id, text) => { el(id).textContent = text; };
  const pairs = group => group.disagreements + "/" + group.total;

  function rowWithLabel(body, label) {
    const row = body.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = label;
    row.append(heading);
    return row;
  }

  function showRanking() {
    const order = value("direction");
    const key = value("question");
    const probe = key === "a1";
    const first = (order === "forward") === probe;
    const launch = Number(value("launch"));
    const { report, probes } = orders[order][launch];
    const { across, within } = report.groups[probe ? "affected" : "control"];
    const { on, off } = probes[key];

    write("position", (probe ? "Probe" : "Control") + " · " + (first ? "First" : "Second") + " in each pass");
    write("rank-result", !probe ? "Same ranking throughout" :
      first ? "The ranking changes after pass 1" : "Stable passes, different rankings");
    write("rank-reason", !probe ? "The control always returned ACB, even when the server reused part of its prompt." :
      first ? "The first enabled request started cold. Later requests reused a prefix and returned ABC instead of ACB." :
      "The probe already reused a prefix on pass 1. It returned ABC with caching on and ACB with caching off every time.");
    write("rank-differences", across.all.disagreements + " of " + across.all.total);
    write("rank-hits", on[0][1] + " of " + on[0][2]);
    write("prices", probe ? "A costs 18, B costs 6, C costs 10. Lowest to highest should be BCA." :
      "A costs 12, B costs 8, C costs 16. Lowest to highest should be BAC.");

    const body = el("rank-table").tBodies[0];
    body.replaceChildren();
    const sessions = [["On", on], ["Off", off]];
    if (launch === 1) sessions.reverse();
    for (const [label, records] of sessions) {
      const row = rowWithLabel(body, label);
      records.forEach(([ranking, cached], i) => {
        const cell = row.insertCell();
        const text = document.createElement("span");
        text.textContent = ranking;
        const count = document.createElement("small");
        count.textContent = cached + " cached";
        cell.append(text, count);
        if (on[i][0] !== off[i][0]) cell.classList.add("mark");
      });
    }
    write("pair-counts", "With caching on, rankings differ in " + pairs(within.on.first_vs_later) +
      " comparisons of pass 1 against later passes, and " + pairs(within.on.later_only) +
      " comparisons among passes 2–4. With caching off, " + pairs(within.off.all) +
      " pairs differ. The same question appears in multiple comparisons.");
    write("rank-report", JSON.stringify(report, null, 2));
  }

  const outcomes = {
    difference: ["Different answer at restart", "The warm control matches the archive. The cold path gives a different answer on both runs."],
    agreement: ["Answers agree", "Both paths match the archived answer despite different cache use at the restart point."],
    drift: ["Inconclusive", "The warm control fails to reproduce the archived answer. Investigate the control before interpreting the cold reply."]
  };

  function showReplay() {
    const variant = value("outcome");
    const { report, warm, cold } = chats[variant];
    write("chat-status", "Request 2 · Comparison exit " + report.exit_code);
    write("chat-verdict", outcomes[variant][0]);
    write("chat-reason", outcomes[variant][1]);
    const results = el("chat-result");
    results.replaceChildren();
    const hits = report.warm_target_cached_tokens;
    const zero = report.cold_target_cached_tokens;
    for (const [name, answer, count] of [["Warm", warm, hits], ["Cold", cold, zero]]) {
      const row = rowWithLabel(results, name);
      row.insertCell().textContent = answer;
      row.insertCell().textContent = count + " / " + report.target_prompt_tokens;
    }
    const runs = el("run-table").tBodies[0];
    runs.replaceChildren();
    const replies = rowWithLabel(runs, "Reply");
    const counts = rowWithLabel(runs, "Cached");
    for (const answer of [warm, cold, cold, warm]) replies.insertCell().textContent = answer;
    for (const count of [hits, zero, zero, hits]) counts.insertCell().textContent = count;
    write("chat-report", JSON.stringify(report, null, 2));
  }

  function chooseExample() {
    const modes = ["scores", "order", "replay"];
    const target = location.hash.slice(1);
    const active = modes.includes(target) ? target : "scores";
    for (const mode of modes) {
      el(mode + "-panel").hidden = active !== mode;
      if (mode === active) el(mode).setAttribute("aria-current", "page");
      else el(mode).removeAttribute("aria-current");
    }
  }

  el("order-options").addEventListener("change", showRanking);
  el("replay-options").addEventListener("change", showReplay);
  window.addEventListener("hashchange", chooseExample);
  showRanking();
  showReplay();
  el("examples").hidden = false;
  chooseExample();
})();
