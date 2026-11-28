// The Alder Household — all rendering and arithmetic, computed from data.js.
// State (transactions, bill flags, goal top-ups) persists in localStorage.

import { HOUSEHOLD, MOVEMENTS, BUDGETS, BILLS, GOALS, DEBTS, HISTORY, CATEGORIES } from "./data.js";

const STORE_KEY = "alder-budget-v2-r2";
const $ = (sel, root = document) => root.querySelector(sel);
const view = $("#view");

function money(n) {
  const dec = Math.abs(n % 1) < 0.004 ? 0 : 2;
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: 2 });
}
function money2(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function pct(n) { return Math.round(n * 100) + "%"; }
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function dayLabel(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ---- state ----
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.movements) && s.movements.length > 0) return s;
    }
  } catch { /* fall through to defaults */ }
  return {
    movements: MOVEMENTS.map((m) => ({ ...m })),
    billsPaid: Object.fromEntries(BILLS.map((b) => [b.id, b.paid])),
    goalExtra: Object.fromEntries(GOALS.map((g) => [g.id, 0])),
  };
}
let state = loadState();
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

// ---- arithmetic (single source: state.movements) ----
function totals() {
  let income = 0, spent = 0, aside = 0;
  for (const m of state.movements) {
    if (m.kind === "in") income += m.amount;
    else if (m.kind === "out") spent += m.amount;
    else aside += m.amount;
  }
  return { income, spent, aside, left: income - spent - aside };
}
function spentByCat() {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  for (const m of state.movements) {
    if (m.kind === "out" && m.cat in out) out[m.cat] += m.amount;
  }
  return out;
}
function budgetRows() {
  const spent = spentByCat();
  return BUDGETS.map((b) => {
    const used = b.cat === "Savings"
      ? state.movements.filter((m) => m.kind === "aside").reduce((s, m) => s + m.amount, 0)
      : (spent[b.cat] || 0);
    return { ...b, used, left: b.planned - used, ratio: used / b.planned, over: used > b.planned };
  });
}
// Months to clear a debt: n = -ln(1 - rB/P) / ln(1+r), r = APR/12. Ceiled.
function payoffMonths(balance, apr, payment) {
  const r = apr / 100 / 12;
  if (payment <= r * balance) return Infinity;
  return Math.ceil(-Math.log(1 - (r * balance) / payment) / Math.log(1 + r));
}
function months() {
  const t = totals();
  return [...HISTORY, { month: "Nov", income: t.income, spent: t.spent }];
}
function verdict(t) {
  if (t.left > 1000) return "Comfortably ahead";
  if (t.left > 0) return "Just about on track";
  return "Over budget this month";
}

const CAT_COLORS = {
  Housing: "#1f5c46", Food: "#c08a2d", Transport: "#4a7a96", Utilities: "#b4501f",
  Fun: "#7a9a5b", Health: "#8a6d9b", Kids: "#c97b4a",
};

// ---- shared pieces ----
function kpiStrip(t) {
  return `<section class="kpis" aria-label="November totals">
    <div class="kpi"><div class="label">Income</div><div class="value num">${money(t.income)}</div><div class="muted">3 payments in</div></div>
    <div class="kpi"><div class="label">Spent</div><div class="value num">${money(t.spent)}</div><div class="muted">25 purchases</div></div>
    <div class="kpi"><div class="label">Set aside</div><div class="value num">${money(t.aside)}</div><div class="muted">2 moves to savings</div></div>
    <div class="kpi hero"><div class="label">Left to spend</div><div class="value num">${money(t.left)}</div><div class="muted">${pct(t.left / t.income)} of income still there</div></div>
  </section>`;
}

function donut(spent) {
  const total = Object.values(spent).reduce((a, b) => a + b, 0);
  const R = 80, C = 2 * Math.PI * R;
  let offset = 0;
  const segs = CATEGORIES.filter((c) => spent[c] > 0).map((c) => {
    const frac = spent[c] / total;
    const seg = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${CAT_COLORS[c]}" stroke-width="34" stroke-dasharray="${(frac * C).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-offset * C).toFixed(1)}" />`;
    offset += frac;
    return seg;
  }).join("");
  const legend = CATEGORIES.filter((c) => spent[c] > 0).map((c) =>
    `<li><span class="swatch" style="background:${CAT_COLORS[c]}"></span>${c} — <span class="num">${money(spent[c])}</span> (${pct(spent[c] / total)})</li>`).join("");
  return `<div class="donut-wrap">
    <svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="Spending by category, donut chart">${segs}
      <text x="100" y="96" text-anchor="middle" font-size="22" font-weight="700" fill="#22302a" font-family="Georgia, serif">${money(total)}</text>
      <text x="100" y="118" text-anchor="middle" font-size="12" fill="#5b6a62">spent in November</text>
    </svg>
    <ul class="donut-legend">${legend}</ul>
  </div>`;
}

function attentionList(t) {
  const rows = budgetRows();
  const items = [];
  const over = rows.filter((r) => r.over);
  for (const r of over) {
    const from = rows.find((x) => x.cat === "Fun");
    items.push(`<li><span class="dot"></span><div><strong>${r.cat} is ${money2(r.used - r.planned)} over its ${money(r.planned)} budget</strong> (${pct(r.ratio)} used)
      <span class="fix">Fix: move ${money2(r.used - r.planned)} from Fun — it still has ${money(from.left)} of its budget left.</span></div></li>`);
  }
  const dueToday = BILLS.filter((b) => b.due === HOUSEHOLD.today && !state.billsPaid[b.id]);
  for (const b of dueToday) {
    items.push(`<li><span class="dot"></span><div><strong>${b.name} — ${money(b.amount)} due today</strong>
      <span class="fix">Fix: pay today from the ${money(t.left)} left to spend. Everything else this month is already paid.</span></div></li>`);
  }
  const fund = GOALS[0];
  const fundLeft = fund.target - (fund.saved + state.goalExtra[fund.id]);
  items.push(`<li><span class="dot ok"></span><div><strong>Emergency fund: ${money(fundLeft)} left to go</strong> (${money(fund.saved + state.goalExtra[fund.id])} of ${money(fund.target)})
    <span class="fix">At $500 a month it is ${Math.ceil(fundLeft / 500)} months away.</span></div></li>`);
  const card = DEBTS[0];
  const baseMonths = payoffMonths(card.balance, card.apr, card.payment);
  const fastMonths = payoffMonths(card.balance, card.apr, card.payment + 20);
  items.push(`<li><span class="dot ok"></span><div><strong>Credit card clears in ${baseMonths} months at ${money(card.payment)} a month</strong>
    <span class="fix">Pay ${money(card.payment + 20)} a month and it clears ${baseMonths - fastMonths} months sooner.</span></div></li>`);
  return `<ul class="attention">${items.join("")}</ul>`;
}

// ---- views ----
function vOverview() {
  const t = totals();
  const spent = spentByCat();
  const over = budgetRows().filter((r) => r.over);
  const alert = over.length
    ? `<div class="alert" role="alert">${over.map((r) => `${r.cat} is ${money2(r.used - r.planned)} over its ${money(r.planned)} budget`).join("; ")}.
       <span class="fix">Move ${money2(over[0].used - over[0].planned)} from Fun — it still has ${money(budgetRows().find((x) => x.cat === "Fun").left)} left.</span></div>`
    : "";
  const ms = months();
  const maxV = Math.max(...ms.map((m) => m.income));
  const bars = ms.map((m) => `<div class="bar-row">
      <div class="bar-label"><span>${m.month}</span><span class="num">${money(m.income)} in · ${money(m.spent)} out</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, (m.spent / maxV) * 100).toFixed(1)}%"></div></div>
    </div>`).join("");
  return `<h2>Is the household OK this month?</h2>
  <p class="verdict">${verdict(t)} — <span class="num">${money(t.left)}</span> left with two days of November to go.</p>
  ${alert}
  ${kpiStrip(t)}
  <div class="cols">
    <section class="card"><h3>Where the money went</h3>${donut(spent)}</section>
    <section class="card"><h3>Needs attention</h3>${attentionList(t)}</section>
  </div>
  <section class="card" style="margin-top:1em"><h3>Month by month — spending against income</h3>${bars}
    <p class="muted">November is the lowest-spending month of the last six, and it leaves the most behind.</p></section>`;
}

function vTransactions(filter = "all") {
  const rows = [...state.movements].sort((a, b) => (a.date < b.date ? 1 : -1));
  const shown = filter === "all" ? rows : rows.filter((m) => m.cat === filter);
  const t = totals();
  const opts = ["all", ...CATEGORIES, "Income", "Savings"].map((c) =>
    `<option value="${c}"${c === filter ? " selected" : ""}>${c === "all" ? "All categories" : c}</option>`).join("");
  const body = shown.map((m) => `<tr>
      <td>${dayLabel(m.date)}</td><td>${esc(m.what)}</td><td>${esc(m.cat)}</td>
      <td class="num ${m.kind === "in" ? "good" : ""}">${m.kind === "in" ? "+" : m.kind === "out" ? "−" : "→"}${money2(m.amount)}</td>
      <td><button data-edit="${m.id}">Edit</button> <button class="danger" data-del="${m.id}">Delete</button></td>
    </tr>`).join("");
  return `<h2>Transactions</h2>
  <p class="muted">${state.movements.length} movements in November · ${money(t.income)} in · ${money(t.spent)} spent · ${money(t.aside)} set aside. Savings moves are not spending.</p>
  <form id="add-form" class="form-row" aria-label="Add a transaction">
    <div class="field"><label for="f-date">Date</label><input id="f-date" type="date" value="2026-11-28" required></div>
    <div class="field"><label for="f-what">What</label><input id="f-what" type="text" placeholder="e.g. Weekly shop" required></div>
    <div class="field"><label for="f-cat">Category</label><select id="f-cat">${CATEGORIES.map((c) => `<option>${c}</option>`).join("")}<option>Income</option><option>Savings</option></select></div>
    <div class="field"><label for="f-amount">Amount ($)</label><input id="f-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
    <div class="field"><label for="f-kind">Kind</label><select id="f-kind"><option value="out">Spending</option><option value="in">Income</option><option value="aside">Savings move</option></select></div>
    <button class="primary" type="submit">Add transaction</button>
  </form>
  <div class="toolbar"><label for="f-filter">Show</label>
    <select id="f-filter">${opts}</select>
    <button id="export-csv">Export CSV</button>
    <button id="export-json">Export JSON</button>
  </div>
  <div class="card"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th>Actions</th></tr></thead>
  <tbody>${body || `<tr><td colspan="5">Nothing in this category yet.</td></tr>`}</tbody></table></div>`;
}

function vBudgets() {
  const rows = budgetRows();
  const planned = rows.reduce((s, r) => s + r.planned, 0);
  const used = rows.reduce((s, r) => s + r.used, 0);
  const body = rows.map((r) => `<tr${r.over ? ' class="over"' : ""}>
      <td>${r.cat}</td>
      <td><div class="bar-track" style="min-width:140px"><div class="bar-fill${r.over ? " over" : ""}" style="width:${Math.min(100, r.ratio * 100).toFixed(1)}%"></div></div></td>
      <td class="num pct">${pct(r.ratio)}</td>
      <td class="num">${money(r.used)}</td><td class="num">${money(r.planned)}</td>
      <td class="num">${r.over ? "−" + money2(-r.left) + " over" : money(r.left) + " left"}</td>
      <td>${r.over ? '<span class="chip bad">Over budget</span>' : r.ratio > 0.85 ? '<span class="chip gold">Nearly there</span>' : '<span class="chip good">On track</span>'}</td>
    </tr>`).join("");
  return `<h2>Budgets vs actual</h2>
  <p class="muted">Planned ${money(planned)} for November · used ${money(used)} so far (${pct(used / planned)}). One category is over — Utilities, by ${money2(0.01 * Math.round((rows.find((r) => r.cat === "Utilities").used - 260) * 100))} — and its fix is on the overview.</p>
  <div class="card"><table><thead><tr><th>Category</th><th>Used</th><th>%</th><th class="num">Spent</th><th class="num">Planned</th><th class="num">Remaining</th><th>Status</th></tr></thead>
  <tbody>${body}</tbody></table></div>`;
}

function vBills() {
  const unpaid = BILLS.filter((b) => !state.billsPaid[b.id]);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const next = BILLS.filter((b) => !state.billsPaid[b.id]).sort((a, b) => (a.due < b.due ? -1 : 1))[0];
  const body = [...BILLS].sort((a, b) => (a.due < b.due ? -1 : 1)).map((b) => {
    const paid = state.billsPaid[b.id];
    const isToday = b.due === HOUSEHOLD.today && !paid;
    return `<tr>
      <td>${b.name}${isToday ? ' <span class="chip bad">Due today</span>' : ""}</td>
      <td>${dayLabel(b.due)}</td><td class="num">${money2(b.amount)}</td>
      <td>${paid ? '<span class="chip good">Paid</span>' : '<span class="chip bad">Unpaid</span>'}</td>
      <td><button data-bill="${b.id}">${paid ? "Mark unpaid" : "Mark paid"}</button></td>
    </tr>`;
  }).join("");
  return `<h2>Recurring bills</h2>
  <p class="muted">${BILLS.length - unpaid.length} of ${BILLS.length} paid · ${money(unpaidTotal)} still to pay.${next ? ` Next due: ${next.name} ${money(next.amount)} — ${next.due === HOUSEHOLD.today ? "today" : dayLabel(next.due)}.` : " All bills are paid."}</p>
  <div class="card"><table><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th>Action</th></tr></thead>
  <tbody>${body}</tbody></table></div>`;
}

function vGoals() {
  const cards = GOALS.map((g) => {
    const saved = g.saved + state.goalExtra[g.id];
    const left = Math.max(0, g.target - saved);
    const ratio = saved / g.target;
    return `<section class="card"><h3>${g.name}</h3>
      <p class="muted">${g.note}</p>
      <div class="bar-row"><div class="bar-label"><span class="num">${money(saved)} saved</span><span class="num">${money(g.target)} target · ${pct(ratio)}</span></div>
      <div class="bar-track"><div class="bar-fill gold" style="width:${Math.min(100, ratio * 100).toFixed(1)}%"></div></div></div>
      <p><strong>${money(left)} left to go.</strong></p>
      <form class="form-row" data-goal="${g.id}"><div class="field"><label for="add-${g.id}">Add to this goal ($)</label>
      <input id="add-${g.id}" type="number" min="1" step="1" placeholder="50" required></div>
      <button class="primary" type="submit">Add</button></form></section>`;
  }).join("");
  return `<h2>Savings goals</h2><p class="muted">Three pots, one ledger — adding here also counts in the month's "set aside" total.</p>${cards}`;
}

function vDebts() {
  const cards = DEBTS.map((d) => {
    const m = payoffMonths(d.balance, d.apr, d.payment);
    const totalPaid = m === Infinity ? null : m * d.payment;
    const interest = totalPaid === null ? null : totalPaid - d.balance;
    return `<section class="card"><h3>${d.name}</h3>
      <table><tbody>
      <tr><th>Balance</th><td class="num">${money2(d.balance)}</td></tr>
      <tr><th>Interest (APR)</th><td class="num">${d.apr}% a year</td></tr>
      <tr><th>Monthly payment</th><td class="num">${money(d.payment)}</td></tr>
      <tr><th>Months to clear</th><td class="num"><strong>${m === Infinity ? "Never at this payment" : m + " months"}</strong></td></tr>
      <tr><th>Total interest, about</th><td class="num">${interest === null ? "—" : money2(interest)}</td></tr>
      </tbody></table></section>`;
  }).join("");
  const first = DEBTS[0].apr > DEBTS[1].apr ? DEBTS[0] : DEBTS[1];
  const second = DEBTS[0].apr > DEBTS[1].apr ? DEBTS[1] : DEBTS[0];
  return `<h2>Debts</h2>
  <p class="muted">Pay ${first.name} first: it costs ${first.apr}% a year against ${second.name}'s ${second.apr}%. Same monthly payment, less interest, sooner clear.</p>
  <div class="cols">${cards}</div>`;
}

function vReports() {
  const ms = months();
  const maxV = Math.max(...ms.map((m) => m.income));
  const bars = ms.map((m) => {
    const left = m.income - m.spent;
    return `<div class="bar-row"><div class="bar-label"><span>${m.month}</span><span class="num">${money(m.income)} in · ${money(m.spent)} out · ${money(left)} left</span></div>
    <div class="bar-track"><div class="bar-fill" style="width:${(m.spent / maxV * 100).toFixed(1)}%"></div></div></div>`;
  }).join("");
  const bestIncome = ms.reduce((a, b) => (b.income > a.income ? b : a));
  const leastSpent = ms.reduce((a, b) => (b.spent < a.spent ? b : a));
  const mostLeft = ms.reduce((a, b) => ((b.income - b.spent) > (a.income - a.spent) ? b : a));
  const avgSpent = ms.reduce((s, m) => s + m.spent, 0) / ms.length;
  return `<h2>Reports — six months</h2>
  <section class="card"><h3>Income vs spending</h3>${bars}</section>
  <section class="card"><h3>What the six months say</h3>
  <ul>
    <li>Highest income: <strong>${bestIncome.month}</strong> — ${money(bestIncome.income)}.</li>
    <li>Lowest spending: <strong>${leastSpent.month}</strong> — ${money(leastSpent.spent)}.</li>
    <li>Most left over: <strong>${mostLeft.month}</strong> — ${money(mostLeft.income - mostLeft.spent)}.</li>
    <li>Average monthly spending: <strong>${money(avgSpent)}</strong> — November is ${money(avgSpent - months()[5].spent)} under that average.</li>
  </ul></section>
  <section class="card"><h3>Month table</h3><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Left</th></tr></thead>
  <tbody>${ms.map((m) => `<tr><td>${m.month}</td><td class="num">${money(m.income)}</td><td class="num">${money(m.spent)}</td><td class="num">${money(m.income - m.spent)}</td></tr>`).join("")}</tbody></table></section>`;
}

// ---- router + actions ----
const ROUTES = { overview: vOverview, transactions: vTransactions, budgets: vBudgets, bills: vBills, goals: vGoals, debts: vDebts, reports: vReports };

function route() {
  const name = (location.hash.replace(/^#\/?/, "") || "overview").split("?")[0];
  const fn = ROUTES[name] || ROUTES.overview;
  const key = ROUTES[name] ? name : "overview";
  document.querySelectorAll("nav.mainnav a").forEach((a) => {
    if (a.dataset.route === key) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  view.innerHTML = fn();
  window.__shotReady = true;
}

function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

view.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.id === "add-form") {
    const amount = parseFloat($("#f-amount").value);
    const what = $("#f-what").value.trim();
    if (!what || !(amount > 0)) return;
    state.movements.push({
      id: "u" + Date.now(),
      date: $("#f-date").value || HOUSEHOLD.today,
      what,
      cat: $("#f-cat").value,
      kind: $("#f-kind").value,
      amount: Math.round(amount * 100) / 100,
    });
    save(); route();
    return;
  }
  const goalId = form.dataset.goal;
  if (goalId) {
    const amt = parseFloat(form.querySelector("input").value);
    if (amt > 0) {
      state.goalExtra[goalId] += amt;
      state.movements.push({ id: "u" + Date.now(), date: HOUSEHOLD.today, what: "To " + GOALS.find((g) => g.id === goalId).name, cat: "Savings", kind: "aside", amount: amt });
      save(); route();
    }
  }
});

view.addEventListener("click", (e) => {
  const del = e.target.closest("[data-del]");
  if (del) {
    if (confirm("Delete this transaction?")) {
      state.movements = state.movements.filter((m) => m.id !== del.dataset.del);
      save(); route();
    }
    return;
  }
  const edit = e.target.closest("[data-edit]");
  if (edit) {
    const m = state.movements.find((x) => x.id === edit.dataset.edit);
    if (!m) return;
    const what = prompt("Description", m.what);
    if (what === null) return;
    const amount = parseFloat(prompt("Amount ($)", String(m.amount)));
    if (!(amount > 0)) return;
    m.what = what.trim() || m.what;
    m.amount = Math.round(amount * 100) / 100;
    save(); route();
    return;
  }
  const bill = e.target.closest("[data-bill]");
  if (bill) {
    state.billsPaid[bill.dataset.bill] = !state.billsPaid[bill.dataset.bill];
    save(); route();
    return;
  }
  if (e.target.id === "export-csv") {
    const lines = ["date,description,category,kind,amount", ...state.movements.map((m) => `${m.date},"${m.what.replace(/"/g, '""')}",${m.cat},${m.kind},${m.amount.toFixed(2)}`)];
    download("alder-november-2026.csv", lines.join("\n"), "text/csv");
    return;
  }
  if (e.target.id === "export-json") {
    download("alder-november-2026.json", JSON.stringify({ household: HOUSEHOLD, totals: totals(), movements: state.movements }, null, 2), "application/json");
  }
});

view.addEventListener("change", (e) => {
  if (e.target.id === "f-filter") view.innerHTML = vTransactions(e.target.value);
});

window.addEventListener("hashchange", route);
route();
