'use strict';

// data.js contains only archived fields and release check exit codes.
const byId = id => document.getElementById(id);
function element(name, content, className) {
  const node = document.createElement(name);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

for (const panel of ['audit', 'chat']) {
  byId(panel + 'Button').addEventListener('click', () => {
    for (const section of ['audit', 'chat']) {
      byId(section + 'Button').setAttribute('aria-pressed', String(section === panel));
      byId(section).hidden = section !== panel;
    }
  });
}

const presets = {
  collapse: ['qwen2.5-coder:3b-instruct', 'q4_K_M', 'q2_K'],
  tie: ['bartowski/microsoft_Phi-4-mini-instruct-GGUF', 'Q4_K_M', 'Q3_K_M'],
  template: ['TheBloke/deepseek-coder-6.7B-instruct-GGUF', 'Q4_K_M', 'Q3_K_M']
};
const model = byId('model');
const left = byId('left');
const right = byId('right');
const swap = byId('swap');
const compact = matchMedia('(max-width: 520px)');
compact.addEventListener('change', () => setVariant(model.value, left.value, right.value));

for (const community of [false, true]) {
  const group = element('optgroup');
  group.label = community ? 'Hugging Face community files' : 'Official Ollama tags';
  for (const [name, rows] of Object.entries(VARIANTS)) {
    if (rows[0].tag.startsWith('hf:') === community) {
      group.append(new Option(name + (rows.length === 1 ? ' · one file' : ''), name));
    }
  }
  model.append(group);
}

function setVariant(name, a, b) {
  model.value = name;
  const rows = VARIANTS[name];
  for (const control of [left, right]) {
    control.replaceChildren();
    for (const row of rows) {
      const label = compact.matches ? row.quant : row.quant + ' · ' + row.size + ' GB';
      control.add(new Option(label, row.quant));
    }
  }
  left.value = a || rows[0].quant;
  right.disabled = swap.disabled = rows.length === 1;
  if (right.disabled) {
    right.replaceChildren(new Option('No second file', ''));
  } else {
    right.value = b || rows[rows.length - 1].quant;
  }
  renderComparison();
}

for (const [id, preset] of Object.entries(presets)) {
  byId(id).addEventListener('click', () => setVariant(...preset));
}
model.addEventListener('change', () => setVariant(model.value));
swap.addEventListener('click', () => setVariant(model.value, right.value, left.value));
for (const [control, other] of [[left, right], [right, left]]) {
  control.addEventListener('change', () => {
    // Choosing the opposite build exchanges the two, even for two-file variants.
    if (control.value === other.value) other.value = control.dataset.previous;
    renderComparison();
  });
}

function score(id, row) {
  const target = byId('score' + id);
  target.replaceChildren();
  if (!row) {
    target.append(element('p', 'Only one build of this variant appears in the audit.'));
    return;
  }
  const passed = row.pass.length;
  const flagged = passed < 9;
  const label = element('div', id + ' · ' + row.quant, 'label');
  const metric = element('div', undefined, 'metric');
  metric.append(element('strong', passed), element('span', '/15'));
  const flag = element('b', flagged ? 'Review' : 'Screen passed', flagged ? 'review' : 'clear');
  const full = element('div', row.full === null ? 'No full score' : 'Full run  ' + row.full + '/164', 'full');
  target.append(label, metric, flag, full);
  if (compact.matches) target.append(element('div', row.size + ' GB', 'full'));
}

function gutter(mobile = false) {
  const column = element('div', undefined, mobile ? 'gutter repeat' : 'gutter');
  column.setAttribute('aria-hidden', 'true');
  column.append(element('span', 'ID'), element('strong', 'A'));
  if (!right.disabled) column.append(element('strong', 'B'));
  return column;
}

function taskColumn(id, a, b) {
  const column = element('div', undefined, 'task');
  column.append(element('span', id));
  for (const row of b ? [a, b] : [a]) {
    const pass = row.pass.includes(id);
    const cell = element('span', pass ? '✓' : '×', pass ? 'ok' : 'bad');
    cell.setAttribute('aria-hidden', 'true');
    cell.title = 'HumanEval/' + id + ' · ' + row.quant + (pass ? ' passed' : ' failed');
    column.append(cell, element('span', cell.title, 'sr'));
  }
  return column;
}

function totals(a, b) {
  const lost = a.pass.filter(id => !b.pass.includes(id)).length;
  const gained = b.pass.filter(id => !a.pass.includes(id)).length;
  const kept = a.pass.length - lost;
  const neither = TASKS.length - kept - lost - gained;
  return [lost + ' lost', gained + ' gained', kept + ' passed both', neither + ' failed both'];
}

function explain(name, a, b) {
  const any = q => a.quant === q || b?.quant === q;
  if (name === presets.template[0]) {
    return 'These community files lacked a chat template. Supplying the documented instruction format raised Q3_K_M from 5 to 13 and Q4_K_M from 6 to 15 passes in a follow-up. Test the template alongside the file.';
  }
  if (name === presets.collapse[0] && any('q2_K')) {
    return 'The q2_K file matched an uncalibrated rebuild in all 434 tensors. Calibrating the same weights raised the full score from 0 to 106–113 of 164 tasks.';
  }
  if (name.includes('/')) {
    return 'These are community files imported into Ollama. The audit supplied no chat template. Repeat the comparison with your intended template and a fixed runtime.';
  }
  if (b && a.pass.length === b.pass.length && a.pass.some(id => !b.pass.includes(id))) {
    return 'The totals match, but different tasks passed. Check whether the lost tasks matter to your users before switching builds.';
  }
  return 'Screen scores depend on the build, runtime and task selection. Test your own workload with the intended serving configuration before switching builds.';
}

function fileDetails(label, row) {
  const block = element('div');
  block.append(element('strong', label + ' · ' + row.tag), element('code', 'SHA-256  ' + row.sha));
  if (row.run) block.append(element('span', 'Full run · ' + row.run));
  return block;
}

function renderComparison() {
  const rows = VARIANTS[model.value];
  const a = rows.find(r => r.quant === left.value);
  const b = rows.find(r => r.quant === right.value);
  left.dataset.previous = left.value;
  right.dataset.previous = right.value;
  const origin = a.tag.startsWith('hf:') ? 'Hugging Face' : 'Ollama';
  byId('scope').textContent = origin + ' · ' + model.value + ' · Review below 9/15';
  score('A', a);
  score('B', b);
  const grid = byId('grid');
  grid.replaceChildren(gutter());
  TASKS.forEach((id, index) => {
    if (index === 8) grid.append(gutter(true));
    grid.append(taskColumn(id, a, b));
  });
  const delta = byId('delta');
  delta.replaceChildren();
  if (b) {
    delta.append(element('strong', 'B vs A'));
    for (const value of totals(a, b)) delta.append(element('span', value));
  } else {
    delta.textContent = 'Only the reference is shown. Select another variant to compare builds.';
  }
  byId('explanation').textContent = explain(model.value, a, b);
  byId('files').replaceChildren(fileDetails('A', a));
  if (b) byId('files').append(fileDetails('B', b));
}

function showReplay() {
  const reply = byId('reply').value;
  const rule = byId('rule').value;
  const finish = byId('finish').value;
  const exit = REPLAYS[[rule, reply, finish].join('/')];
  const title = ['Checks passed', 'New failure', 'Invalid export'][exit];
  const result = ['2/3 → 3/3', '2/3 → 2/3', '2/3 → unscored'][exit];
  const decision = byId('decision');
  decision.replaceChildren(
    element('h2', title, exit ? 'review' : 'clear'), element('strong', result),
    element('code', 'Exit ' + exit)
  );
  const refund = {newline: 'BILLING\\n', clean: 'BILLING', wrong: 'SHIPPING'}[reply];
  const routes = byId('routes');
  routes.replaceChildren();
  for (const [task, reference, candidate, status] of [
    ['Parcel', 'SHIPPING', 'SHIPPING', 'Kept'],
    ['Refund', 'BILLING', refund, exit ? 'Lost' : 'Kept'],
    ['Login', 'BILLING', 'ACCESS', 'Recovered']
  ]) {
    const row = element('tr');
    const heading = element('th', task);
    heading.scope = 'row';
    row.append(heading, element('td', reference), element('td', candidate),
      element('td', exit === 2 ? 'Unscored' : status, exit === 2 ? '' : status === 'Lost' ? 'review' : 'clear'));
    routes.append(row);
  }
  let reason;
  if (exit === 2) {
    reason = 'The normalized stop conflicts with the native token limit. The job reports inconsistent_native_finish and produces no JUnit report. Resolve the provider signals before exporting again.';
  } else if (finish === 'length') {
    reason = 'The provider reports a length stop. The refund reply counts as a failure even if its visible text matches.';
  } else if (reply === 'wrong') {
    reason = 'The refund went to SHIPPING instead of BILLING. Fixing the login queue keeps the total flat while the refund regression blocks release.';
  } else if (reply === 'newline') {
    reason = rule === 'raw_one_of'
      ? 'The refund queue requires BILLING. The final newline (\\n) breaks that match. Fixing the login queue hides the refund failure in the total.'
      : 'The exact rule trims the final newline. Use raw_one_of when your receiver needs the entire reply to match.';
  } else {
    reason = 'The clean refund reply matches BILLING and the candidate also fixes the login queue.';
  }
  byId('reason').textContent = reason;
}
for (const id of ['reply', 'rule', 'finish']) byId(id).addEventListener('change', showReplay);
setVariant(...presets.collapse);
showReplay();
