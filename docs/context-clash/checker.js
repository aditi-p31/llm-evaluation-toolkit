/* Context Clash, MIT. A small browser implementation of three rules from
 * clash_commands.py and clash_compare.py. Every snippet is inert text. */
"use strict";

const ContextClash = (() => {
  const examples = {
    scripts: ["Run `npm run test:ui`.", "Run `npm run ui-test`."],
    opposite: ["Run `git push`.", "Never run `git push`."],
    managers: ["Use only npm.", "Use only pnpm."]
  };
  const packages = {
    missing: {"test:ui": "playwright test"},
    alias: {"test:ui": "playwright test", "ui-test": "playwright test"},
    hook: {"test:ui": "playwright test", "ui-test": "playwright test", "preui-test": "node seed.js"}
  };
  const manifests = {};
  for (const [key, scripts] of Object.entries(packages)) {
    manifests[key] = JSON.stringify({scripts}, null, 2);
  }

  // JSON.parse accepts duplicate keys and keeps the last one. Look at all keys,
  // including escapes and nested objects, before relying on a literal match.
  function readScripts(text) {
    if (text.length > 65536) return {error: "Keep the package excerpt within 65,536 characters."};
    if (!text.trim()) return {error: "Add package.json to check both names."};
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return {error: "Fix the JSON syntax before comparing the script bodies."};
    }
    const objects = [];
    for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}\[\]]/g)) {
      if (objects.length > 128) return {error: "Use a shorter excerpt with fewer nested objects or arrays."};
      if (token === "{" || token === "[") objects.push(new Set());
      else if (token === "}" || token === "]") objects.pop();
      else if (token.endsWith(":")) {
        const key = JSON.parse(token.slice(0, -1));
        const keys = objects[objects.length - 1];
        if (keys.has(key)) return {error: "Remove duplicate JSON keys before comparing scripts."};
        keys.add(key);
      }
    }
    const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
    if (!object(data) || !object(data.scripts) ||
        Object.values(data.scripts).some(value => typeof value !== "string")) {
      return {error: "Include a scripts object with string values in package.json."};
    }
    return {scripts: new Map(Object.entries(data.scripts))};
  }

  const manager = /^(?:(?:use only|only use|always use|must use) +|package manager *: *)(`?)(npm|yarn|pnpm|bun|pip|uv|poetry|pdm|pipenv)\1[.!]?$/i;
  const directive = /^(?:(always|must|never|do not|don't|must not|avoid) )?(?:run|use|execute) `([^`]+)`(?: before opening a (?:PR|pull request))?[.!]?$/i;
  const executable = /^(?:npm|yarn|pnpm|bun|npx|git|go|make|python3?|pytest|pip|uv|ruff|cargo|node|docker|poetry)(?: [-a-zA-Z0-9_./:=]+)*$/;
  const npmScript = /^npm (?:run|run-script) ([a-zA-Z0-9_:.][a-zA-Z0-9_:.-]*)$/;
  const excluded = new Set(["add", "install", "remove", "ci", "i", "exec", "dlx", "init", "link", "update"]);

  function parse(raw) {
    if (raw.length > 360) return null;
    const text = raw.trim().replaceAll("’", "'");
    if (/[\r\n\u2028\u2029]/.test(text)) return null;
    const match = manager.exec(text);
    if (match) {
      const name = match[2].toLowerCase();
      const family = ["npm", "yarn", "pnpm", "bun"].includes(name) ? "JavaScript" : "Python";
      return {type: "manager", name, family};
    }
    const cmd = directive.exec(text);
    if (!cmd || cmd[2].length > 320 || !executable.test(cmd[2])) return null;
    const forbid = Boolean(cmd[1] && !/^(?:always|must)$/i.test(cmd[1]));
    const script = npmScript.exec(cmd[2]);
    const name = script && !excluded.has(script[1]) ? script[1] : null;
    return {type: "command", command: cmd[2], forbid, name};
  }

  function task(name) {
    const parts = name.toLowerCase().split(/[-:_.]+/);
    if (parts.length > 1 && ["e2e", "cypress", "playwright", "selenium"].includes(parts[0])) {
      return "browser " + parts.slice(1).join(" ");
    }
    if (parts.length > 1 && new Set(parts).size === parts.length &&
        parts.some(p => ["build", "test", "lint", "dev"].includes(p))) {
      return parts.sort().join(" ");
    }
    if (parts.length === 1 && ["prettier", "format", "fmt", "formatting"].includes(parts[0])) {
      return "format";
    }
    return name;
  }

  const result = (tone, rule, title, rows, next) => ({tone, rule, title, rows, next});

  function compareScripts(a, b, text) {
    const {scripts, error} = readScripts(text);
    const names = [a, b];
    const rule = "script-name";
    if (error) return result("review", rule, "Script definitions unverified",
      names.map(n => [n, "Unknown"]), error);
    const [hasA, hasB] = names.map(n => scripts.has(n));
    const listed = names.map(n => [n, scripts.has(n) ? "Defined" : "Missing"]);
    if (hasA !== hasB) {
      const file = hasA ? "CLAUDE.md" : "AGENTS.md";
      return result("review", rule, file + " names a missing script", listed,
        "Check which test or task is intended. If both guides mean the defined script, update " + file + " to use that name.");
    }
    if (!hasA) return result("review", rule, "Both scripts are missing", listed,
      "Check the package directory and both names. A partial scripts list can hide a valid entry.");
    const hooks = names.map(n => ["pre", "post"].filter(prefix => scripts.has(prefix + n)));
    if (hooks.some(h => h.length)) return result("review", rule, "Lifecycle hooks need review",
      names.map((n, i) => [n, hooks[i].length ? hooks[i].join(" + ") + " hook" : "No hook"]),
      "Compare the full sequence of steps. A pre or post hook can change what runs even if the script bodies match.");
    if (scripts.get(a) !== scripts.get(b)) return result("review", rule, "Different script bodies", listed,
      "Compare both definitions. A wrapper may still run the same task. Check its arguments and working directory.");
    if (!scripts.get(a).trim()) return result("review", rule, "Both definitions are blank", listed,
      "Check whether both scripts need to be implemented or the guides refer to another package.");
    if (scripts.get(a).includes("npm_lifecycle")) return result("review", rule, "The script references its lifecycle", listed,
      "The script can behave differently depending on its own name. Check how it uses the lifecycle value.");
    return result("match", rule, "Both names have the same definition",
      names.map(n => [n, "Same body"]),
      "This rule sets the pair aside. Check wrappers and environment settings before assuming both commands behave identically.");
  }

  function review(left, right, manifest) {
    if (left === "" && right === "") return result("input", "", "Add one instruction to each guide", [],
      "Try the two examples in the editors or paste a pair of your own. Use backticks around each command.");
    const pair = [parse(left), parse(right)];
    const [a, b] = pair;
    if (!a || !b) {
      const files = ["AGENTS.md", "CLAUDE.md"].filter((_, i) => !pair[i]);
      return result("input", "", "Check the format in " + files.join(" and "), [],
        "Use one standalone instruction per guide. Put commands in backticks and keep any conditions for the full local review.");
    }
    if (a.type !== b.type) return result("skip", "", "Two different kinds of instruction", [],
      "Compare two command directions or two exclusive manager requirements. Check mixed instructions with the local tool.");
    if (a.type === "manager") {
      const rows = pair.map(p => [p.name, p.family]);
      const rule = "exclusive-package-manager";
      if (a.family !== b.family) return result("skip", rule, "Different package ecosystems", rows,
        "A project can use a separate manager for each language. Compare requirements within the same ecosystem.");
      if (a.name === b.name) return result("match", rule, "Both guides specify " + a.name, rows,
        "Check the pinned version and lockfile in the project.");
      return result("strong", rule, "Two exclusive " + a.family + " managers", rows,
        "Check the lockfile and package boundaries. If both guides cover the same dependencies, agree on a single manager.");
    }
    const rows = pair.map(p => [p.command, p.forbid ? "Forbid" : "Run"]);
    if (a.command === b.command) {
      if (a.forbid !== b.forbid) return result("strong", "command-polarity", "Opposite directions for one command", rows,
        "Confirm who may run it and when. If both rules cover the same task, reconcile the instructions or spell out the exception.");
      return result("match", "command-polarity", "Both guides give the same direction", rows,
        "This checks direction only. Verify the working directory and whether the command exists separately.");
    }
    if (!a.forbid && !b.forbid && a.name && b.name && a.name !== b.name && task(a.name) === task(b.name)) {
      return {...compareScripts(a.name, b.name, manifest), showManifest: true};
    }
    return result("skip", "", "No comparable pair in these rules", rows,
      "The commands differ. This preview checks opposite directions for identical commands and similarly named npm tasks. Review other differences locally.");
  }

  return {review, examples, manifests};
})();
if (typeof module !== "undefined") module.exports = ContextClash;
