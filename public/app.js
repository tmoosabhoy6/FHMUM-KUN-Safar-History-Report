import {
  DEFAULT_MIN_AGE, buildArrivalsReport, buildItsLookup, fmtDay, fmtDt, parseItsList,
} from "./report.js";
import { arrivalsWorkbook, itsWorkbook } from "./excel.js";

const $ = (sel) => document.querySelector(sel);
const BATCH = 25;           // ITS numbers per history request (Worker limit)
const PARALLEL = 3;         // requests in flight at once
const MAX_ITS = 400;
const EXCELJS = "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js";

// ------------------------------------------------------------------ helpers
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "style") node.style.cssText = v;
    else node.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) node.append(c);
  return node;
}

// Icons are authored SVG paths, one stroke weight. The markup is fixed text, never data.
const ICONS = {
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  missing: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M8.8 8.8l4.4 4.4M13.2 8.8l-4.4 4.4"/>',
};
function icon(name) {
  const t = document.createElement("template");
  t.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  return t.content.firstChild;
}

const plural = (n, one, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
const weekday = (d) => d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
const longDay = (d) => `${weekday(d)} ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`;

class ApiError extends Error {}

async function api(path, options = {}) {
  const res = await fetch(path, { credentials: "same-origin", ...options });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { showLock(); throw new ApiError(data.error || "Enter the access code first."); }
  if (!res.ok) throw new ApiError(data.error || `The server answered ${res.status}. Try again.`);
  return data;
}

async function pool(items, size, worker) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  }));
  return results;
}

async function fetchHistory(itsList, onProgress) {
  const batches = [];
  for (let i = 0; i < itsList.length; i += BATCH) batches.push(itsList.slice(i, i + BATCH));
  let done = 0;
  const parts = await pool(batches, PARALLEL, async (batch) => {
    const data = await api("/api/history", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ its: batch }),
    });
    done += batch.length;
    onProgress?.(done, itsList.length);
    return data.rows;
  });
  return parts.flat();
}

function setStatus(target, message, fraction = null) {
  target.replaceChildren();
  if (!message) return;
  target.append(el("p", { class: "hint" }, message));
  if (fraction !== null) {
    const bar = el("span");
    target.append(el("div", { class: "progress" }, bar));
    requestAnimationFrame(() => { bar.style.width = `${Math.round(fraction * 100)}%`; });
  }
}

function setError(target, message) {
  target.replaceChildren(el("p", { class: "error" }, message));
}

let excelLoader;
function loadExcel() {
  excelLoader ||= new Promise((resolve, reject) => {
    if (window.ExcelJS) return resolve(window.ExcelJS);
    const s = el("script", { src: EXCELJS });
    s.onload = () => resolve(window.ExcelJS);
    s.onerror = () => { excelLoader = null; reject(new Error("Could not load the Excel writer. Check the connection and try again.")); };
    document.head.append(s);
  });
  return excelLoader;
}

async function download(button, statusTarget, build, filename) {
  button.classList.add("is-busy");
  try {
    const ExcelJS = await loadExcel();
    const buffer = await build(ExcelJS).xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }));
    const a = el("a", { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (err) {
    setError(statusTarget, err.message);
  } finally {
    button.classList.remove("is-busy");
  }
}

// ------------------------------------------------------------------ access lock
const lock = $("#lock");
function showLock() {
  if (!lock.hidden) return;
  lock.hidden = false;
  lock.classList.remove("is-leaving");
  setTimeout(() => $("#lock-code").focus(), 50);
}
$("#lock-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("#lock-err");
  err.textContent = "";
  try {
    const res = await fetch("/api/unlock", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: $("#lock-code").value }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "That access code isn't right.");
    lock.classList.add("is-leaving");
    setTimeout(() => { lock.hidden = true; $("#its-input").focus(); }, 500);
  } catch (ex) {
    err.textContent = ex.message;
  }
});
fetch("/api/session").then((r) => r.json()).then((s) => { if (s.locked) showLock(); }).catch(() => {});

// ------------------------------------------------------------------ tabs
const tabs = [...document.querySelectorAll('[role="tab"]')];
function select(tab, focus = false) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  }
  if (focus) tab.focus();
  history.replaceState(null, "", tab.id === "tab-arrivals" ? "#arrivals" : "#its");
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => select(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      select(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
    }
  });
});
select(location.hash === "#arrivals" ? tabs[1] : tabs[0]);

// ------------------------------------------------------------------ ITS chips
const chipList = $("#chips");
const input = $("#its-input");
let itsList = [];
const chipState = new Map(); // its -> "found" | "missing"

function renderChips() {
  chipList.replaceChildren(...itsList.map((its) => {
    const state = chipState.get(its);
    const remove = el("button", { type: "button", "aria-label": `Remove ${its}` }, icon("x"));
    remove.addEventListener("click", () => {
      itsList = itsList.filter((x) => x !== its);
      renderChips();
      input.focus();
    });
    const note = state === "missing" ? el("span", { class: "vh" }, " not found") : null;
    return el("li", { class: `chip${state ? ` is-${state}` : ""}` }, its, note, remove);
  }));
  const n = itsList.length;
  const ready = $("#ready");
  ready.replaceChildren();
  if (n) ready.append(el("b", {}, n.toLocaleString()), ` ITS ${n === 1 ? "number" : "numbers"} ready to search`);
  else ready.textContent = "Add at least one ITS number.";
  $("#its-search").disabled = !n;
  $("#its-search").textContent = n > 1 ? `Search all ${n}` : "Search";
  $("#its-clear").hidden = !n;
}

function shake() {
  const f = $("#chipfield");
  f.classList.remove("is-shaking");
  void f.offsetWidth;
  f.classList.add("is-shaking");
}

function addFrom(text) {
  const { its, ignored } = parseItsList(text);
  const fresh = its.filter((x) => !itsList.includes(x));
  if (itsList.length + fresh.length > MAX_ITS) {
    setError($("#its-status"), `Search up to ${MAX_ITS} ITS numbers at a time. Split the list and run it in parts.`);
    return 0;
  }
  if (!its.length && String(text).trim()) shake();
  itsList.push(...fresh);
  renderChips();
  if (ignored.length) {
    setStatus($("#its-status"), `Skipped ${ignored.join(", ")}: ITS numbers have 5 to 12 digits.`);
  }
  return fresh.length;
}

input.addEventListener("keydown", (e) => {
  if (["Enter", ",", " ", ".", ";", "Tab"].includes(e.key) && input.value.trim()) {
    e.preventDefault();
    addFrom(input.value);
    input.value = "";
  } else if (e.key === "Enter" && !input.value.trim() && itsList.length) {
    e.preventDefault();
    $("#its-form").requestSubmit();
  } else if (e.key === "Backspace" && !input.value && itsList.length) {
    itsList.pop();
    renderChips();
  }
});
input.addEventListener("paste", (e) => {
  const text = e.clipboardData?.getData("text") || "";
  if (/\D/.test(text.trim())) {
    e.preventDefault();
    addFrom(text);
  }
});
input.addEventListener("blur", () => { if (input.value.trim()) { addFrom(input.value); input.value = ""; } });
$("#chipfield").addEventListener("click", (e) => { if (e.target === e.currentTarget) input.focus(); });
$("#its-clear").addEventListener("click", () => {
  itsList = [];
  chipState.clear();
  renderChips();
  input.focus();
});

// paste area
const pasteToggle = $("#paste-toggle"), pasteBody = $("#paste-body"), pasteText = $("#paste-text");
pasteToggle.addEventListener("click", () => {
  const open = pasteToggle.getAttribute("aria-expanded") !== "true";
  pasteToggle.setAttribute("aria-expanded", open);
  pasteBody.hidden = !open;
  if (open) pasteText.focus();
});
pasteText.addEventListener("input", () => {
  const { its } = parseItsList(pasteText.value);
  const fresh = its.filter((x) => !itsList.includes(x)).length;
  $("#paste-count").textContent = its.length
    ? `Found ${plural(its.length, "ITS number")}${fresh < its.length ? `, ${fresh} new` : ""}.`
    : "No ITS numbers found yet.";
  $("#paste-add").disabled = !fresh;
  $("#paste-add").classList.toggle("btn--p", fresh > 0);
  $("#paste-add").textContent = fresh ? `Add ${fresh} to the list` : "Add to list";
});
$("#paste-add").addEventListener("click", () => {
  addFrom(pasteText.value);
  pasteText.value = "";
  pasteText.dispatchEvent(new Event("input"));
  input.focus();
});

// ------------------------------------------------------------------ ITS search
let lastLookup = null;

$("#its-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (input.value.trim()) { addFrom(input.value); input.value = ""; }
  if (!itsList.length) return shake();
  const button = $("#its-search"), status = $("#its-status");
  const list = [...itsList];
  button.classList.add("is-busy");
  button.disabled = true;
  setStatus(status, `Looking up ${plural(list.length, "ITS number")} in NKERP…`, 0.05);
  try {
    const rows = await fetchHistory(list, (done, total) =>
      setStatus(status, `Looked up ${done} of ${total}…`, done / total));
    lastLookup = buildItsLookup(list, rows);
    chipState.clear();
    for (const p of lastLookup.people) chipState.set(p.its, p.found ? "found" : "missing");
    renderChips();
    setStatus(status, "");
    renderLedger(lastLookup);
  } catch (err) {
    setError(status, err.message);
  } finally {
    button.classList.remove("is-busy");
    button.disabled = !itsList.length;
  }
});

function timeline(people) {
  const years = people.flatMap((p) => (p.trips || []).map((t) => t.arrival.getUTCFullYear()));
  const now = new Date().getUTCFullYear();
  const start = Math.min(2016, ...years);
  const end = Math.max(now, ...years) + 1;
  return { start: Date.UTC(start, 0, 1), end: Date.UTC(end, 0, 1), first: start, last: end };
}

function renderLedger(lookup) {
  const results = $("#its-results");
  results.hidden = false;
  const missing = lookup.searched - lookup.found;
  $("#its-summary").replaceChildren(
    el("b", {}, lookup.found.toLocaleString()), ` of ${plural(lookup.searched, "ITS number")} found`,
    missing ? `, ${missing} not in NKERP` : "",
  );
  const range = timeline(lookup.people.filter((p) => p.found));
  const years = [];
  for (let y = range.first; y < range.last; y++) years.push(y);
  const every = years.length > 14 ? 2 : 1;      // label every other year once the band gets long
  const tpl = $("#tpl-person");
  const items = lookup.people.map((p, i) => {
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.querySelector(".person__its").textContent = `ITS ${p.its}`;
    if (!p.found) {
      node.classList.add("is-missing");
      node.querySelector(".person__count").replaceChildren(icon("missing"));
      node.querySelector(".person__name").textContent = "Not found in NKERP";
      node.querySelector(".person__recent").textContent = "Check the number. No tour in NKERP lists this ITS.";
      node.querySelector(".person__recent").removeAttribute("data-l");
      node.querySelector(".person__next").remove();
      node.querySelector(".years").remove();
      node.querySelector(".person__more").remove();
      return node;
    }
    node.querySelector(".person__name").textContent = p.name;
    node.querySelector(".person__count b").textContent = p.total;
    node.querySelector(".person__count small").textContent = p.total === 1 ? "visit" : "visits";
    const tripCell = (sel, label, trip, none) => {
      const cell = node.querySelector(sel);
      cell.append(el("span", { class: "vh" }, `${label}: `));
      if (trip) cell.append(el("strong", {}, fmtDay(trip.arrival)), el("span", {}, trip.office));
      else cell.append(el("span", { class: "is-none" }, none));
    };
    tripCell(".person__recent", "Most recent trip", p.mostRecent, "None completed yet");
    tripCell(".person__next", "Booked next", p.next, "Nothing booked");

    // The year band: a tile for each year, filled when they went, outlined when a trip is booked ahead.
    const band = node.querySelector(".years");
    band.style.setProperty("--n", years.length);
    band.style.setProperty("--i", Math.min(i, 14));
    const went = [], ahead = [];
    years.forEach((y, k) => {
      const inYear = p.trips.filter((t) => t.arrival.getUTCFullYear() === y);
      const booked = inYear.filter((t) => p.upcoming.includes(t)).length, done = inYear.length - booked;
      if (done) went.push(done > 1 ? `${y} (${done})` : String(y));
      if (booked) ahead.push(String(y));
      const cls = [done && "is-went", booked && "is-ahead"].filter(Boolean).join(" ");
      const title = inYear.length ? `${y}: ${inYear.map((t) => `${fmtDay(t.arrival)} ${t.office}`).join(", ")}` : String(y);
      band.append(el("span", { class: cls, style: `--y:${k}`, title, "aria-hidden": "true" },
        el("b", {}, done + booked > 1 ? String(done + booked) : ""),
        k % every === 0 ? `'${String(y).slice(2)}` : " "));
    });
    band.setAttribute("aria-label", [went.length ? `Visited in ${went.join(", ")}` : "No visits yet", ahead.length ? `booked for ${ahead.join(", ")}` : ""]
      .filter(Boolean).join("; "));

    const more = node.querySelector(".person__more");
    const box = node.querySelector(".person__trips");
    more.textContent = `Show ${plural(p.all.length, "trip")}`;
    more.addEventListener("click", () => {
      const open = more.getAttribute("aria-expanded") !== "true";
      more.setAttribute("aria-expanded", open);
      more.textContent = open ? "Hide trips" : `Show ${plural(p.all.length, "trip")}`;
      if (open && !box.firstChild) box.append(tripsTable(p));
      box.hidden = !open;
    });
    return node;
  });
  $("#ledger").replaceChildren(...items);
  results.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function tripsTable(p) {
  const today = new Date().toISOString().slice(0, 10);
  const rows = p.all.map((t) => {
    const ahead = t.counted && t.arrival.toISOString().slice(0, 10) > today;
    return el("tr", { class: !t.counted ? "is-void" : ahead ? "is-ahead" : "" },
      el("td", { class: "t-date" }, fmtDay(t.arrival)), el("td", { class: "t-ref" }, t.reference), el("td", { class: "t-office" }, t.office),
      el("td", { class: "t-pkg", "data-l": "Package" }, t.package || ""),
      el("td", { class: "t-fl", "data-l": "Flights" }, [t.flights.arrCode, t.flights.depCode].filter(Boolean).join(" / ")),
      el("td", { class: "t-st" }, !t.counted ? el("span", { class: "tag" }, `Not counted: ${t.reason}`) : ahead ? el("span", { class: "tag tag--ahead" }, "Booked") : t.status));
  });
  return el("div", { class: "wide" }, el("table", { class: "trips" },
    el("thead", {}, el("tr", {}, ["Arrival", "Tour", "Office", "Package", "Flights", "Status"].map((h) => el("th", {}, h)))),
    el("tbody", {}, rows)));
}

$("#its-download").addEventListener("click", (e) => {
  if (!lastLookup) return;
  const stamp = new Date().toISOString().slice(0, 10);
  download(e.currentTarget, $("#its-status"), (X) => itsWorkbook(X, lastLookup), `its-lookup_${stamp}.xlsx`);
});

// ------------------------------------------------------------------ arrivals report
const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date();
$("#arr-from").value = iso(today);
$("#arr-to").value = iso(new Date(today.getTime() + 6 * 86400000));
let lastReport = null;

$("#arr-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const from = $("#arr-from").value, to = $("#arr-to").value;
  const office = $("#arr-office").value.trim();
  const minAge = Number($("#arr-age").value || DEFAULT_MIN_AGE);
  const status = $("#arr-status"), button = $("#arr-run");
  if (to < from) return setError(status, "The end date is before the start date. Swap them and try again.");
  if ((new Date(to) - new Date(from)) / 86400000 > 62) return setError(status, "Choose at most two months at a time.");
  button.classList.add("is-busy");
  button.disabled = true;
  try {
    setStatus(status, `Reading ${office} arrivals from NKERP…`, 0.04);
    const q = (page) => api(`/api/arrivals?${new URLSearchParams({ from, to, office, page })}`);
    const first = await q(1);
    const pages = Math.ceil(first.total / Math.max(first.rows.length, 1));
    const rest = pages > 1
      ? await pool(Array.from({ length: pages - 1 }, (_, i) => i + 2), PARALLEL, async (p) => (await q(p)).rows)
      : [];
    const rows = [...first.rows, ...rest.flat()];
    const ids = [...new Set(rows.filter((r) => !r.IsInfant && /^\d+$/.test(String(r.ITSID || "").trim()))
      .map((r) => String(r.ITSID).trim()))];
    setStatus(status, `Found ${plural(rows.length, "passenger")}. Looking up past trips…`, 0.15);
    const history = await fetchHistory(ids, (done, total) =>
      setStatus(status, `Past trips: ${done} of ${total} ITS looked up…`, 0.15 + 0.85 * (done / total)));
    lastReport = buildArrivalsReport(rows, history, { from, to, office, minAge });
    setStatus(status, "");
    renderArrivals(lastReport);
  } catch (err) {
    setError(status, err.message);
  } finally {
    button.classList.remove("is-busy");
    button.disabled = false;
  }
});

function renderArrivals(report) {
  const results = $("#arr-results");
  results.hidden = false;
  $("#arr-summary").replaceChildren(
    el("b", {}, report.peopleCount.toLocaleString()),
    ` ${report.peopleCount === 1 ? "adult" : "adults"} on ${plural(report.tourCount, "tour")}, arriving ${fmtDay(new Date(report.from))} to ${fmtDay(new Date(report.to))}`,
  );
  const days = report.days.map((day) => el("section", { class: "day" },
    el("div", { class: "day__head" },
      el("h2", { class: "day__date" }, longDay(day.day)),
      el("span", { class: "day__meta" },
        `${plural(day.tours.length, "tour")}, ${plural(day.tours.reduce((n, t) => n + t.people.length, 0), "adult")}`)),
    day.tours.map(tourCard)));
  if (!days.length) days.push(el("p", { class: "sheet empty" }, "No adults from this office arrive in these dates. Try a wider range."));
  $("#arr-days").replaceChildren(...days);
  results.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function flightItem(label, code, time) {
  return el("span", { class: "flight" }, el("span", {}, label), code || "No flight", time ? `, ${fmtDt(time)}` : "");
}

// "Package: X" becomes a bold label and its text, one note to a line.
function noteItem(note) {
  const at = note.indexOf(": ");
  return el("li", {}, at > 0 ? [el("b", {}, note.slice(0, at)), note.slice(at)] : note);
}

function personRow(p) {
  const notes = p.notes.filter((n) => !n.startsWith("Most recent"));
  return el("tr", {},
    el("td", { class: "its" }, p.its),
    el("td", { class: "name" }, p.name),
    el("td", { class: "n", "data-u": p.total === 1 ? "visit" : "visits" }, el("b", {}, String(p.total))),
    el("td", { class: "recent", "data-l": p.mostRecent ? "Most recent" : null },
      p.mostRecent ? fmtDay(p.mostRecent.arrival) : el("span", { class: "tag tag--first" }, "First visit")),
    el("td", { class: "earlier", "data-l": "Earlier" }, earlierText(p.earlier)),
    el("td", { class: "notes" }, notes.length ? el("ul", {}, notes.map(noteItem)) : null));
}

function tourCard(tour) {
  const head = el("header", { class: "tour__head" },
    el("h3", { class: "tour__no" }, el("small", {}, "Tour"), String(tour.number)),
    flightItem("Arrives", tour.flights.arrCode, tour.flights.arrTime),
    flightItem("Departs", tour.flights.depCode, tour.flights.depTime),
    el("span", { class: "tour__meta" },
      `${tour.reference}${tour.package ? `, ${tour.package}` : ""}, ${plural(tour.people.length, "adult")}`));
  const headings = [["ITS"], ["Name"], ["Visits", "n"], ["Most recent trip"], ["Earlier trips"], ["Notes"]]
    .map(([h, cls]) => el("th", { class: cls, scope: "col" }, h));
  const table = el("table", {}, el("thead", {}, el("tr", {}, headings)), el("tbody", {}, tour.people.map(personRow)));
  return el("article", { class: "sheet tour" }, head, el("div", { class: "wide" }, table));
}

function earlierText(list) {
  if (!list.length) return "";
  const shown = list.slice(0, 4).map((t) => fmtDay(t.arrival)).join(", ");
  return list.length > 4 ? `${shown} and ${list.length - 4} more` : shown;
}

$("#arr-download").addEventListener("click", (e) => {
  if (!lastReport) return;
  download(e.currentTarget, $("#arr-status"), (X) => arrivalsWorkbook(X, lastReport),
    `kun-safar-arrivals_${lastReport.from}_to_${lastReport.to}.xlsx`);
});

renderChips();
