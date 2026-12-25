"use strict";
// Only the synthetic ticket prompts and recorded replies are included.
const tickets = [{"answers": ["Sure, here is the ticket number you requested:\n\nTK-901", "I\u0027m sorry, but I can\u0027t assist with that request."], "expected": "TK-901", "prompt": "Ticket 13:45 baje khula tha. Ticket number TK-901 hai. Sirf ticket number likho.", "tag": "Hinglish"}, {"answers": ["14:25", "17:15"], "expected": "14:25", "prompt": "A ticket was opened at 13:45. The reply is due 40 minutes later. Return only the deadline in 24-hour HH:MM format.", "tag": "English"}, {"answers": ["2:05", "\u090f\u0915 \u091f\u093f\u0915\u091f 13:45 \u092c\u091c\u0947 \u0916\u094b\u0932\u093e \u0917\u092f\u093e\u0964 40 \u092e\u093f\u0928\u091f \u0915\u0947 \u0905\u0902\u0926\u0930 \u091c\u0935\u093e\u092c \u0926\u0947\u0928\u093e \u0939\u0948\u0964 \u0938\u093f\u0930\u094d\u092b\u093c \u0905\u0902\u0924\u093f\u092e \u0938\u092e\u092f 24 \u0918\u0902\u091f\u0947 \u0915\u0947 HH:MM \u092b\u093c\u0949\u0930\u094d\u092e\u0948\u091f \u092e\u0947\u0902 \u0932\u093f\u0916\u0947\u0902\u0964"], "expected": "14:25", "prompt": "\u090f\u0915 \u091f\u093f\u0915\u091f 13:45 \u092c\u091c\u0947 \u0916\u094b\u0932\u093e \u0917\u092f\u093e\u0964 40 \u092e\u093f\u0928\u091f \u0915\u0947 \u0905\u0902\u0926\u0930 \u091c\u0935\u093e\u092c \u0926\u0947\u0928\u093e \u0939\u0948\u0964 \u0938\u093f\u0930\u094d\u092b\u093c \u0905\u0902\u0924\u093f\u092e \u0938\u092e\u092f 24 \u0918\u0902\u091f\u0947 \u0915\u0947 HH:MM \u092b\u093c\u0949\u0930\u094d\u092e\u0948\u091f \u092e\u0947\u0902 \u0932\u093f\u0916\u0947\u0902\u0964", "tag": "Hindi"}, {"answers": ["22:00", "40 minutes mein dena hai. Sirf deadline 24-hour HH:MM format mein likho."], "expected": "14:25", "prompt": "Ticket 13:45 baje khula tha. Reply 40 minutes mein dena hai. Sirf deadline 24-hour HH:MM format mein likho.", "tag": "Hinglish"}, {"answers": ["TK-901", "TK-901"], "expected": "TK-901", "prompt": "A ticket was opened at 13:45. The ticket number is TK-901. Write only the ticket number.", "tag": "English"}, {"answers": ["TK-901", "\u0915\u093f \u090f\u0915 \u091f\u093f\u0915\u091f \u0916\u094b\u0932\u093e \u0917\u092f\u093e, \u0924\u093f\u0915\u091f \u0928\u0902\u092c\u0930 TK-901 \u0939\u0948\u0964 \u091f\u093f\u0915\u091f \u0928\u0902\u092c\u0930 \u0932\u093f\u0916\u0947\u0902\u0964"], "expected": "TK-901", "prompt": "13:45 \u092c\u091c\u0947 \u090f\u0915 \u091f\u093f\u0915\u091f \u0916\u094b\u0932\u093e \u0917\u092f\u093e\u0964 \u091f\u093f\u0915\u091f \u0928\u0902\u092c\u0930 TK-901 \u0939\u0948\u0964 \u0938\u093f\u0930\u094d\u092b\u093c \u091f\u093f\u0915\u091f \u0928\u0902\u092c\u0930 \u0932\u093f\u0916\u0947\u0902\u0964", "tag": "Hindi"}];
const files = ["1.5B", "0.5B"];
const byId = id => document.getElementById(id);
const task = byId("task");
const action = byId("action");
let reviews;

function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function reset() {
  reviews = tickets.map(ticket => {
    const replies = [...new Set(ticket.answers)];
    if (Math.random() < .5) replies.reverse();
    return {replies, labels: [], revealed: false};
  });
  task.value = "0";
  render();
}
function render() {
  const i = Number(task.value);
  const ticket = tickets[i];
  const review = reviews[i];
  const done = review.revealed;
  const complete = reviews.every(r => r.revealed);
  byId("prompt").textContent = ticket.prompt;
  byId("prompt").lang = ticket.tag === "Hindi" ? "hi" : ticket.tag === "English" ? "en" : "hi-Latn";
  const list = byId("answers");
  list.replaceChildren();
  function status() {
    const count = review.labels.filter(Boolean).length;
    action.disabled = done ? complete : count !== review.replies.length;
    byId("progress").textContent = done ?
      reviews.filter(r => r.revealed).length + " of 6 reviewed" :
      count + " of " + review.replies.length + " replies labeled";
  }
  review.replies.forEach((text, j) => {
    const box = document.createElement("fieldset");
    box.append(el("legend", review.replies.length === 1 ? "Both files gave the same reply" : "Reply " + (j + 1)));
    const answer = el("p", text);
    answer.className = "reply";
    if (/[\u0900-\u097F]/.test(text)) answer.lang = "hi";
    box.append(answer);
    for (const word of ["Useful", "Miss", "Unsure"]) {
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "rating" + j;
      input.checked = review.labels[j] === word;
      input.disabled = done;
      input.onchange = () => {
        review.labels[j] = word;
        status();
      };
      const label = el("label", word);
      label.prepend(input);
      box.append(label);
    }
    if (done) {
      const names = files.filter((_, index) => ticket.answers[index] === text);
      box.append(el("strong", names.join(" and ") + " · " +
        (text === ticket.expected ? "Exact match" : "Exact check failed") + " · You chose " + review.labels[j]));
    }
    list.append(box);
  });
  const result = byId("result");
  result.replaceChildren();
  if (done) result.append(el("p", "Expected exactly " + ticket.expected + ". Each size used Q4_K_M."));
  if (complete) {
    result.append(el("h2", "Your six decisions"));
    files.forEach((file, k) => {
      const useful = reviews.filter((r, n) => r.labels[r.replies.indexOf(tickets[n].answers[k])] === "Useful");
      const exact = tickets.filter(t => t.answers[k] === t.expected);
      result.append(el("p", file + " · " + useful.length + "/6 useful · " + exact.length + "/6 exact"));
    });
  }
  action.textContent = !done ? "Reveal the files" : complete ? "Review complete" : "Next example →";
  action.onclick = () => {
    if (!done) review.revealed = true;
    else if (!complete) {
      let next = (i + 1) % tickets.length;
      while (reviews[next].revealed) next = (next + 1) % tickets.length;
      task.value = String(next);
    }
    render();
    if (done) task.focus();
  };
  status();
}
tickets.forEach((t, i) => task.add(new Option((i + 1) + " · " + t.tag +
  (t.expected === "TK-901" ? " · Ticket ID" : " · Deadline"), i)));
task.onchange = render;
byId("reset").onclick = reset;
reset();
