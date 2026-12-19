"use strict";

// Units of each currency per 1 USD. Approximate defaults — editable in the UI.
const CURRENCIES = [
  { code: "VND", name: "Vietnamese đồng", symbol: "₫", rate: 26300, decimals: 0 },
  { code: "USD", name: "US dollar", symbol: "$", rate: 1, decimals: 2 },
  { code: "EUR", name: "Euro", symbol: "€", rate: 0.92, decimals: 2 },
  { code: "GBP", name: "British pound", symbol: "£", rate: 0.79, decimals: 2 },
  { code: "JPY", name: "Japanese yen", symbol: "¥", rate: 155, decimals: 0 },
  { code: "KRW", name: "South Korean won", symbol: "₩", rate: 1380, decimals: 0 },
  { code: "CNY", name: "Chinese yuan", symbol: "¥", rate: 7.25, decimals: 2 },
  { code: "AUD", name: "Australian dollar", symbol: "A$", rate: 1.52, decimals: 2 },
  { code: "SGD", name: "Singapore dollar", symbol: "S$", rate: 1.34, decimals: 2 },
  { code: "THB", name: "Thai baht", symbol: "฿", rate: 34.5, decimals: 2 },
];

const $ = (id) => document.getElementById(id);
const amountEl = $("amount"), fromEl = $("fromCur"), toEl = $("toCur");

function loadRates() {
  try {
    const saved = JSON.parse(localStorage.getItem("cc-rates") || "{}");
    for (const c of CURRENCIES) {
      if (Number.isFinite(saved[c.code]) && saved[c.code] > 0) c.rate = saved[c.code];
    }
  } catch (e) { /* keep defaults */ }
}
function saveRates() {
  const out = {};
  for (const c of CURRENCIES) out[c.code] = c.rate;
  localStorage.setItem("cc-rates", JSON.stringify(out));
}
const byCode = (code) => CURRENCIES.find((c) => c.code === code);

// Convert via USD: amount / rate[from] = USD, then * rate[to].
function convert(amount, fromCode, toCode) {
  return (amount / byCode(fromCode).rate) * byCode(toCode).rate;
}
function fmt(value, code) {
  const c = byCode(code);
  const n = value.toLocaleString("en-US", {
    minimumFractionDigits: c.decimals,
    maximumFractionDigits: c.decimals,
  });
  return `${n} ${c.symbol}`;
}

let history = [];
try { history = JSON.parse(localStorage.getItem("cc-history") || "[]"); } catch (e) { history = []; }

function render() {
  const amount = parseFloat(amountEl.value);
  const from = fromEl.value, to = toEl.value;
  const valid = Number.isFinite(amount) && amount >= 0;
  if (!valid) {
    $("resultText").textContent = "Enter an amount";
    $("rateText").textContent = "";
    $("allList").innerHTML = "";
    return;
  }
  const result = convert(amount, from, to);
  $("resultText").textContent = `${fmt(amount, from)} = ${fmt(result, to)}`;
  $("rateText").textContent =
    `1 ${from} = ${fmt(convert(1, from, to), to)} · 1 ${to} = ${fmt(convert(1, to, from), from)}`;
  $("allList").innerHTML = CURRENCIES.map((c) =>
    `<li class="${c.code === to ? "active" : ""}"><span>${c.code} · ${c.name}</span>` +
    `<span>${fmt(convert(amount, from, c.code), c.code)}</span></li>`
  ).join("");
  $("historyList").innerHTML = history.slice(0, 5)
    .map((h) => `<li>${h}</li>`).join("") || "<li>No conversions yet</li>";
}

function recordHistory() {
  const amount = parseFloat(amountEl.value);
  if (!Number.isFinite(amount) || amount <= 0) return;
  const line = `${fmt(amount, fromEl.value)} = ${fmt(convert(amount, fromEl.value, toEl.value), toEl.value)}`;
  if (history[0] !== line) {
    history.unshift(line);
    history = history.slice(0, 5);
    localStorage.setItem("cc-history", JSON.stringify(history));
  }
  render();
}

function buildRateEditor() {
  $("rateEditor").innerHTML = CURRENCIES.map((c) =>
    `<label>${c.code} per 1 USD<input type="number" min="0" step="any" ` +
    `data-code="${c.code}" value="${c.rate}" ${c.code === "USD" ? "disabled" : ""}></label>`
  ).join("");
  for (const input of $("rateEditor").querySelectorAll("input")) {
    input.addEventListener("input", () => {
      const v = parseFloat(input.value);
      if (Number.isFinite(v) && v > 0) {
        byCode(input.dataset.code).rate = v;
        saveRates();
        render();
      }
    });
  }
}

function init() {
  loadRates();
  const options = CURRENCIES.map((c) =>
    `<option value="${c.code}">${c.code} — ${c.name}</option>`).join("");
  fromEl.innerHTML = options;
  toEl.innerHTML = options;
  fromEl.value = "VND";
  toEl.value = "USD";

  $("quickAmounts").innerHTML = [10000, 100000, 500000, 1000000, 5000000, 10000000]
    .map((v) => `<button data-v="${v}">${v.toLocaleString("en-US")}</button>`).join("");
  for (const b of $("quickAmounts").querySelectorAll("button")) {
    b.addEventListener("click", () => { amountEl.value = b.dataset.v; recordHistory(); });
  }

  amountEl.addEventListener("input", render);
  amountEl.addEventListener("change", recordHistory);
  fromEl.addEventListener("change", recordHistory);
  toEl.addEventListener("change", recordHistory);
  $("swapBtn").addEventListener("click", () => {
    [fromEl.value, toEl.value] = [toEl.value, fromEl.value];
    recordHistory();
  });
  $("copyBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("resultText").textContent);
      $("copyBtn").textContent = "Copied ✓";
    } catch (e) {
      $("copyBtn").textContent = "Copy failed";
    }
    setTimeout(() => { $("copyBtn").textContent = "Copy result"; }, 1500);
  });
  $("resetRatesBtn").addEventListener("click", () => {
    localStorage.removeItem("cc-rates");
    location.reload();
  });

  buildRateEditor();
  render();
}

init();
