const events = [
  ["Orientation", 16],
  ["Rain before class", 10],
  ["Football finals", 24],
  ["Exam morning", 12],
  ["Power cut", 21],
  ["Campus concert", 30],
  ["Quiet Sunday", 9],
];
const money = (n) =>
  n.toLocaleString("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  });
const area = document.querySelector("#shop");
let day, cash, stock, trust, cashSeries;
function start() {
  day = 0;
  cash = 6000;
  stock = 10;
  trust = 50;
  cashSeries = [cash];
  render(
    "You own a water kiosk. Turn ₦6,000 into ₦15,000 in seven days and keep trust at 50 or higher.",
  );
}
function forecast(form) {
  const buy = Number(form.elements.buy.value),
    price = Number(form.elements.price.value);
  const demand = Math.round(
    events[day][1] * (1 + (300 - price) / 200 + (trust - 50) / 100),
  );
  const sold = Math.min(stock + buy, demand),
    missed = demand - sold;
  const net = sold * price - buy * 150 - 400;
  const nextTrust = Math.max(
    0,
    Math.min(
      100,
      trust + (price === 400 ? -6 : price === 250 ? 6 : 2) - (missed ? 8 : 0),
    ),
  );
  return { buy, price, demand, sold, missed, net, nextTrust };
}
function preview(form) {
  const { demand, sold, missed, net, nextTrust } = forecast(form);
  const out = form.querySelector("output");
  out.innerHTML =
    "<strong>Today’s forecast</strong><b>" +
    (net >= 0 ? "+" : "") +
    money(net) +
    "</b><span>" +
    sold +
    " of " +
    demand +
    " served · " +
    missed +
    " missed · Trust " +
    nextTrust +
    '/100</span><meter min="0" max="' +
    Math.max(1, demand) +
    '" value="' +
    sold +
    '"></meter>';
  const count = Math.ceil(demand / 4);
  area.querySelector(".lineup").innerHTML = Array.from(
    { length: count },
    (_, i) =>
      '<g transform="translate(' +
      (481 - i * 40) +
      " " +
      (i % 2 ? 7 : 0) +
      ')" opacity="' +
      (i * 4 < sold ? 1 : 0.35) +
      '"><g class="visitor" style="animation-delay:' +
      i * 45 +
      'ms"><ellipse cx="0" cy="260" rx="23" ry="5" fill="#102759" opacity=".22"/><path d="M-7 234l-3 21m16-21 5 21" stroke="#112246" stroke-width="9" stroke-linecap="round"/><path d="M-16 230v-14q16-32 32 0v14" fill="none" stroke="#844a32" stroke-width="7" stroke-linecap="round"/><path d="M-14 237v-26q14-14 28 0v26" fill="' +
      ["#eff6ff", "#3688ff", "#0e204d"][i % 3] +
      '"/><circle cy="195" r="12" fill="' +
      (i % 2 ? "#733d29" : "#ad6745") +
      '"/><path d="M-12 194q-3-16 12-15t13 15q-6-2-9-7q-4 7-16 7" fill="#10182b"/></g></g>',
  ).join("");
}
function trade(e) {
  e.preventDefault();
  if (day >= 7) return;
  const { buy, price, demand, sold, missed, net, nextTrust } = forecast(
    e.target,
  );
  if (buy * 150 + 400 > cash) return;
  const before = trust;
  stock += buy - sold;
  cash += net;
  trust = nextTrust;
  day++;
  cashSeries.push(cash);
  render(
    "Day " +
      day +
      " · Sold " +
      sold +
      " of " +
      demand +
      " requested. " +
      money(sold * price) +
      " sales − " +
      money(buy * 150) +
      " supplies − ₦400 rent = " +
      (net >= 0 ? "+" : "") +
      money(net) +
      " cash. Trust " +
      (trust >= before ? "+" : "") +
      (trust - before) +
      ". " +
      (missed
        ? "You ran out. " + missed + " people left empty-handed."
        : price === 400
          ? "The high price cost you repeat customers."
          : "You served everyone at a fair price."),
  );
}
function render(note) {
  const done = day === 7 || cash < 400,
    won = day === 7 && cash >= 15000 && trust >= 50;
  if (done)
    try {
      localStorage.setItem("kiosk", JSON.stringify({ cash, trust, day, won }));
    } catch {}
  const line = cashSeries
    .map((n, i) =>
      [10 + i * 68, 87 - (75 * n) / Math.max(...cashSeries, 15000)].join(","),
    )
    .join(" ");
  area.innerHTML =
    '<div class="panel"><div class="store"><img src="' +
    (location.pathname.startsWith("/campus-kiosk/")
      ? "shop.svg"
      : "/shop.svg") +
    '" alt="Campus kiosk"><svg class="lineup" aria-hidden="true" viewBox="0 0 560 280"></svg></div><div class="pad"><div class="stats"><div>Cash<b>' +
    money(cash) +
    "</b></div><div>Bottles<b>" +
    stock +
    "</b></div><div>Trust<b>" +
    trust +
    '/100</b></div></div><svg viewBox="0 0 500 100" role="img" aria-label="Cash by day ' +
    cashSeries.join(", ") +
    '"><path d="M10 87H490M10 50H490M10 12H490" stroke="#dae3f2"/><polyline points="' +
    line +
    '" fill="none" stroke="#2563eb" stroke-width="5"/>' +
    line
      .split(" ")
      .map(
        (p) =>
          '<circle cx="' +
          p.split(",")[0] +
          '" cy="' +
          p.split(",")[1] +
          '" r="6" fill="#2563eb"/>',
      )
      .join("") +
    "</svg><small>Cash history · Start to day " +
    day +
    '</small></div></div><div class="panel pad"><small>' +
    (done ? "Week report" : "Day " + (day + 1) + " of 7") +
    "</small><h2>" +
    (done
      ? won
        ? "Target reached"
        : cash < 400
          ? "Rent is due"
          : "Try another strategy"
      : events[day][0]) +
    '</h2><p class="notice" role="status">' +
    note +
    "</p>" +
    (done
      ? "<p>Cash change " +
        money(cash - 6000) +
        ". You have " +
        stock +
        ' bottles left. Stock ties up cash, and higher prices reduce demand. Aim for ₦15,000 and 50 trust.</p><button class="btn">Play again</button>'
      : "<form><p>Expect about " +
        events[day][1] +
        ' buyers at ₦300 and 50 trust. Higher prices reduce demand. Rent is ₦400 daily.</p><label>Restock at ₦150 each<select name="buy">' +
        [0, 5, 10, 15, 20, 25, 30]
          .filter((n) => n * 150 + 400 <= cash)
          .map(
            (n) =>
              `<option value="${n}" ${n === 10 ? "selected" : ""}>${n} bottles · ${money(n * 150)}</option>`,
          )
          .join("") +
        '</select></label><label>Price per bottle<select name="price"><option value="250">₦250 · Value</option><option value="300" selected>₦300 · Standard</option><option value="400">₦400 · Premium</option></select></label><output aria-live="polite"></output><button class="btn">Trade for one day →</button></form>') +
    "</div>";
  if (done) area.querySelector("button").onclick = start;
  else {
    const form = area.querySelector("form");
    form.onsubmit = trade;
    form.oninput = () => preview(form);
    preview(form);
  }
  if (day) {
    area.querySelector(".notice").setAttribute("tabindex", "-1");
    area.querySelector(".notice").focus({ preventScroll: true });
    if (innerWidth < 800)
      area.querySelector(".notice").scrollIntoView({ block: "center" });
  }
}
start();
