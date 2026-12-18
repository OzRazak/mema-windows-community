"use strict";
const el = (id) => document.getElementById(id);
const app = "mema";
const key = app + ".community.v1";
const form = el("editor");
let records = [],
  editing = null;
const notice = (text) => (el("notice").textContent = text);
function node(tag, text) {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
}
function action(parent, label, fn) {
  const button = node("button", label);
  button.type = "button";
  button.onclick = fn;
  parent.append(button);
  return button;
}
for (const id of ["browser", "workspace"]) {
  el(id).onclick = async () => {
    try {
      await window.__TAURI__.core.invoke(id);
    } catch {
      notice("Could not open the workspace. Try the browser option.");
    }
  };
}
el("intro").textContent =
  "Build your guest list, search by event or guest and mark arrivals at the door.";
function store(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    notice("Could not save changes. Check available storage.");
    return false;
  }
  records = next;
  render();
  return true;
}
function edit(row) {
  editing = row.id;
  el("title").value = row.title;
  el("body").value = row.body;
  if (el("when")) el("when").value = row.when;
  el("save").textContent = "Save changes";
  el("cancel").hidden = false;
  el("title").focus();
}
form.onreset = () => {
  editing = null;
  el("save").textContent = "Add entry";
  el("cancel").hidden = true;
};
form.onsubmit = (e) => {
  e.preventDefault();
  const title = el("title").value.trim();
  if (!title) {
    el("title").focus();
    return;
  }
  const row = {
    id: editing || crypto.randomUUID(),
    title,
    body: el("body").value.trim(),
    when: el("when")?.value || "",
    done: records.find((r) => r.id === editing)?.done || false,
  };
  if (
    store(
      editing
        ? records.map((r) => (r.id === editing ? row : r))
        : [row, ...records],
    )
  ) {
    form.reset();
    el("search").value = "";
    render();
    notice("Saved on this PC.");
  }
};
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    notice("Copied to clipboard.");
  } catch {
    notice("Could not copy. Select the text and press Ctrl+C.");
  }
}
function render() {
  const query = el("search").value.trim().toLowerCase(),
    list = el("entries");
  list.replaceChildren();
  el("count").textContent =
    records.filter((r) => r.done).length +
    " / " +
    records.length +
    " Checked in";
  for (const row of records.filter((r) =>
    (r.title + " " + r.body).toLowerCase().includes(query),
  )) {
    const card = node("article", "");
    if (row.done) card.className = "done";
    card.append(node("strong", row.title));
    if (row.when) card.append(node("p", new Date(row.when).toLocaleString()));
    card.append(node("p", row.body));
    const bar = node("div", "");
    bar.className = "actions";
    action(bar, row.done ? "Undo Checked in" : "Checked in", () =>
      store(
        records.map((r) => (r.id === row.id ? { ...r, done: !r.done } : r)),
      ),
    );
    action(bar, "Edit", () => edit(row));
    action(bar, "Copy guest", () =>
      copy(
        row.title +
          " · " +
          row.body +
          " · " +
          (row.done ? "Checked in" : "Expected"),
      ),
    );
    const del = action(bar, "Delete", () => {
      if (del.textContent === "Delete") {
        del.textContent = "Confirm delete";
        setTimeout(() => (del.textContent = "Delete"), 4000);
        return;
      }
      if (store(records.filter((r) => r.id !== row.id)) && editing === row.id)
        form.reset();
    });
    card.append(bar);
    list.append(card);
  }
}
el("search").oninput = render;

try {
  records = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(records)) throw Error();
  render();
} catch {
  form.querySelector("button").disabled = true;
  form.onsubmit = (e) => e.preventDefault();
  notice(
    "Saved entries could not be read. Editing is disabled to protect your data.",
  );
}
