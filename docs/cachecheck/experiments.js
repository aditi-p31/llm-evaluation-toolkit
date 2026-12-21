(() => {
  "use strict";

  const { orders, chats, studies } = window.cacheExperiments;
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

  const tasks = {
    prices: {
      name: "Prices", rows: ["Offer set 1", "Offer set 2"],
      intro: "Compare the model’s first choice with its two-item shortlist. Which changes when you turn on prefix caching?",
      context: "Rank A, B and C by price, lowest first. Set 1 costs 18, 6 and 10. Set 2 costs 12, 8 and 16. B is cheapest in both.",
      winner: ["Same winner, wrong price", "Every response puts A first. B is the cheapest. Select Top two to see a change that the winner hides."],
      top_k: ["The shortlist changes", "For offer set 1, B replaces C on passes 2–4 with caching enabled. The first choice stays A."],
      ranking: ["Three rankings change", "For offer set 1, B and C swap places on passes 2–4. Neither order sorts the offers correctly."]
    },
    search: {
      name: "Search", rows: ["Reset", "Email"],
      intro: "Two people need help with their accounts. Check whether search finds the right article and what a two-document assistant would receive.",
      context: "A covers password resets. B covers email changes. C covers shipping. The reference is an illustrative editorial ranking.",
      verdict: ["Stable search, wrong results", "The model always ranks shipping first, even when the user asks to reset a password or update an email."]
    },
    routing: {
      name: "Routing", rows: ["Charged twice", "Late parcel"],
      intro: "A support team routes tickets to billing, delivery or returns. Compare the queue selected on each pass with the one that should handle the ticket.",
      context: "A means billing, B means delivery and C means returns. A duplicate charge goes to billing. A late parcel goes to delivery.",
      verdict: ["One ticket always goes astray", "The model routes both tickets to billing every time. The late parcel should go to delivery. Both cache settings make the same mistake."]
    }
  };

  function showStudy() {
    const job = value("task");
    const task = tasks[job];
    const metric = job === "routing" ? "label" : value("metric");
    const floor = value("floor");
    const { cases, reports } = studies[job];
    const report = reports[floor];
    const blocked = report.exit_code === 2;
    const site = blocked ? report.detail : report.sites.left;
    const repeats = site.reuse_by_pass.on.slice(1);
    const minimum = Math.min(...repeats.map(p => p.min_percent)).toFixed(1) + "%";
    const misses = repeats.reduce((n, p) => n + p.below_minimum, 0);
    const total = repeats.reduce((n, p) => n + p.requests, 0);
    const label = { label: "Queue", winner: "Winner", top_k: "Top two", ranking: "Full order" }[metric];
    const table = el("study-table");
    const body = table.tBodies[0];
    const cols = blocked ? ["Pass", "Enabled", "Reused", "Minimum", "Below " + floor + "%"] :
      ["Case", "Pass", "On", "Off", "Key", "Changed?"];
    el("metric-picker").hidden = job === "routing";
    write("study-title", { prices: "Would the same offers make the cut?", search: "Would the same articles surface?", routing: "Did the ticket reach the right team?" }[job]);
    write("study-intro", task.intro);
    write("study-status", task.name + " · Study exit " + report.exit_code);
    write("study-depth", "The lowest reuse across the six enabled requests on passes 2–4 was " + minimum +
      ". " + misses + " of " + total + " fell below " + floor + "%. Pass 1 is excluded from this minimum.");
    write("study-command", "python3 -m pip install \\\n  llm-cachecheck==0.7.0\nllm-cachecheck serial init trial \\\n  --example " + job + " --passes 4");
    write("study-report", JSON.stringify(report, null, 2));
    table.tHead.replaceChildren();
    body.replaceChildren();
    const head = table.tHead.insertRow();
    for (const col of cols) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = col;
      head.append(th);
    }
    if (blocked) {
      write("study-verdict", "Not enough cache reuse");
      write("study-reason", "Some repeats missed the " + floor + "% minimum. CacheCheck withholds scores until the evidence meets the intended policy.");
      write("study-diff", misses + " of " + total);
      write("diff-label", "Enabled repeats below the minimum");
      write("study-correct", minimum);
      write("correct-label", "Least reuse on a repeat");
      write("study-caption", "Recorded cache exposure on enabled repeats");
      write("study-heading", "Why the comparison stopped");
      write("study-context", "Reused shows cached tokens across both requests. Minimum is the lowest fraction reused on either individual request.");
      write("study-note", "An inconclusive comparison cannot establish agreement or disagreement.");
      for (const pass of repeats) {
        const row = rowWithLabel(body, pass.pass_number);
        row.insertCell().textContent = pass.requests;
        row.insertCell().textContent = pass.cached_tokens + "/" + pass.prompt_tokens;
        row.insertCell().textContent = pass.min_percent.toFixed(1) + "%";
        row.insertCell().textContent = pass.below_minimum;
      }
      return;
    }
    const [title, reason] = task.verdict || task[metric];
    const m = site.metrics[metric];
    write("study-verdict", title);
    write("study-reason", reason);
    write("study-diff", m.disagreements + " of " + m.total);
    write("diff-label", "Decisions that differ between settings");
    write("study-correct", m.quality.both_correct + " of " + m.total);
    write("correct-label", "Correct in both settings");
    write("study-heading", label + " by case and pass");
    write("study-caption", label + " with caching enabled and disabled, compared with the answer key");
    write("study-context", task.context);
    write("study-note", (metric === "top_k" ? "Pairs are shown alphabetically. Only membership matters. " : "") +
      "Changed compares cache on with cache off. Key is the expected answer. The exit code covers the whole study.");
    const project = answer => metric === "top_k" ? answer.slice(0, 2).split("").sort().join("") :
      metric === "winner" ? answer[0] : answer;
    cases.forEach(({reference, on, off}, i) => {
      on.forEach((answer, j) => {
        const row = rowWithLabel(body, task.rows[i]);
        const a = project(answer);
        const b = project(off[j]);
        const key = project(reference);
        row.insertCell().textContent = j + 1;
        row.insertCell().textContent = a;
        row.insertCell().textContent = b;
        row.insertCell().textContent = key;
        const status = row.insertCell();
        const badge = document.createElement("span");
        badge.textContent = a !== b ? "Yes" : "No";
        if (a !== b) status.classList.add("mark");
        status.append(badge);
      });
    });
  }

  function chooseExample() {
    const modes = ["scores", "study", "order", "replay"];
    const target = location.hash.slice(1);
    const active = modes.includes(target) ? target : "scores";
    for (const mode of modes) {
      el(mode + "-panel").hidden = active !== mode;
      if (mode === active) el(mode).setAttribute("aria-current", "page");
      else el(mode).removeAttribute("aria-current");
    }
  }

  el("order-options").addEventListener("change", showRanking);
  el("study-options").addEventListener("change", showStudy);
  el("replay-options").addEventListener("change", showReplay);
  window.addEventListener("hashchange", chooseExample);
  showRanking();
  showStudy();
  showReplay();
  el("examples").hidden = false;
  chooseExample();
})();
