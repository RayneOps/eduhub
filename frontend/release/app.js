const $ = (s) => document.querySelector(s);
function read(k) {
  try {
    return JSON.parse(localStorage.getItem("edu:" + k));
  } catch {
    return null;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("edu:" + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
for (const [id, cls] of [
  ["menu", "open"],
  ["mobile", "activity"],
  ["left", "narrow"],
  ["right", "compact"],
]) {
  const b = $("#" + id);
  if (!b) continue;
  const rail = ["left", "right"].includes(id);
  function sync(value) {
    document.body.classList.toggle(cls, value);
    b.setAttribute("aria-expanded", rail ? !value : value);
  }
  sync(rail && !!read(cls));
  b.onclick = () => {
    const v = !document.body.classList.contains(cls);
    sync(v);
    if (rail) save(cls, v);
  };
}
document.onkeydown = (e) => {
  if (e.key === "Escape") {
    for (const id of ["menu", "mobile"])
      if ($("#" + id)?.getAttribute("aria-expanded") === "true")
        $("#" + id).click();
  }
};
const btn = $("[data-read]");
let list = read("read") || [];
function refresh() {
  document
    .querySelectorAll(".record")
    .forEach((p) => (p.textContent = list.length + " of 4 reads completed"));
  document
    .querySelectorAll("[data-item]")
    .forEach(
      (a) =>
        (a.lastChild.textContent = list.includes(a.dataset.item)
          ? "Done"
          : "Read →"),
    );
  if (btn)
    btn.textContent = list.includes(btn.dataset.read)
      ? "Completed · Undo"
      : "Mark as read";
}
if (btn)
  btn.onclick = () => {
    const id = btn.dataset.read;
    list = list.includes(id) ? list.filter((x) => x !== id) : list.concat(id);
    refresh();
    if (!save("read", list)) btn.textContent = "Storage unavailable";
  };
refresh();
try {
  const k = JSON.parse(localStorage.getItem("kiosk"));
  document
    .querySelectorAll(".result")
    .forEach(
      (p) =>
        (p.textContent = k
          ? "Last run · ₦" + k.cash + " · Trust " + k.trust + "/100"
          : "Grow ₦6,000 to ₦15,000 in one week."),
    );
} catch {}
