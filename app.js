(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // ---------- settings (demo values) ----------
  const RATES_TO_EUR = { EUR: 1, INR: 1 / 100, USD: 1 / 1.15, TND: 1 / 3.4 }; // fixed demo rates
  const SYMBOL = { EUR: "€", INR: "₹", USD: "$", TND: "TND " };
  const FEE_EUR = 1.99;
  const SHIP_INR_PER_KG = 1500; // our estimate
  const COUNTRY = { IN: "India", AF: "Afghanistan", AL: "Albania", DZ: "Algeria", AR: "Argentina", AM: "Armenia", AU: "Australia", AZ: "Azerbaijan", BD: "Bangladesh", BA: "Bosnia and Herzegovina", BR: "Brazil", CM: "Cameroon", CA: "Canada", CL: "Chile", CN: "China", CO: "Colombia", EG: "Egypt", ET: "Ethiopia", GE: "Georgia", GH: "Ghana", ID: "Indonesia", IR: "Iran", IQ: "Iraq", IL: "Israel", JP: "Japan", JO: "Jordan", KZ: "Kazakhstan", KE: "Kenya", XK: "Kosovo", LB: "Lebanon", MY: "Malaysia", MX: "Mexico", MD: "Moldova", MA: "Morocco", NP: "Nepal", NZ: "New Zealand", NG: "Nigeria", MK: "North Macedonia", NO: "Norway", PK: "Pakistan", PE: "Peru", PH: "Philippines", SA: "Saudi Arabia", RS: "Serbia", SG: "Singapore", ZA: "South Africa", KR: "South Korea", LK: "Sri Lanka", CH: "Switzerland", SY: "Syria", TH: "Thailand", TN: "Tunisia", TR: "Turkey", UA: "Ukraine", AE: "United Arab Emirates", GB: "United Kingdom", US: "United States", VN: "Vietnam", DE: "Germany", AT: "Austria", BE: "Belgium", BG: "Bulgaria", HR: "Croatia", CY: "Cyprus", CZ: "Czech Republic", DK: "Denmark", EE: "Estonia", FI: "Finland", FR: "France", GR: "Greece", HU: "Hungary", IE: "Ireland", IT: "Italy", LV: "Latvia", LT: "Lithuania", LU: "Luxembourg", MT: "Malta", NL: "Netherlands", PL: "Poland", PT: "Portugal", RO: "Romania", SK: "Slovakia", SI: "Slovenia", ES: "Spain", SE: "Sweden" };
  const EXTRA_NOTES = {
    LIVEANIMAL: "Live animals cannot be sent by post.",
    ANIMALPROD: "Animal products (hair, bones, skins and similar) may need veterinary papers.",
    FRUITCHK: "Dried fruit and nuts are fine. Fresh fruit needs a plant health certificate.",
    VEGCHK: "Dried pulses are fine. Fresh vegetables need a plant health certificate.",
  };
  const NOTE = (k) => (k ? NOTES[k] || EXTRA_NOTES[k] || "" : "");
  const BADGE = { ok: ["Allowed", "ok"], limit: ["Allowed – with limits", "mid"], check: ["Please check", "mid"], banned: ["Not allowed", "bad"] };

  // ---------- data ----------
  const fmtCode = (c) => c.slice(0, 4) + "." + c.slice(4);
  const COMMON = ITEMS.map((r, i) => ({
    id: "c" + i, name: r[0], words: r[1], code: r[2], price: r[3], kg: r[4], rule: r[5], note: r[6], group: r[7], vat: r[8], src: "common",
    hay: (r[0] + " " + r[1]).toLowerCase(),
  }));
  let OFFICIAL = null, DESC = {};
  function loadOfficial() {
    if (OFFICIAL || typeof HS_CODES === "undefined") return;
    OFFICIAL = HS_CODES.map((r) => ({ code: r[0], desc: r[1], low: r[1].toLowerCase() }));
    OFFICIAL.forEach((o) => (DESC[o.code] = o.desc));
    $("dbCount").textContent = COMMON.length + " everyday items + all " + OFFICIAL.length.toLocaleString("en") + " official customs codes.";
  }

  function officialRule(code) {
    const ch = code.slice(0, 2), h4 = code.slice(0, 4);
    if (ch === "01") return ["banned", "LIVEANIMAL"];
    if (ch === "02") return ["banned", "MEAT"];
    if (ch === "03") return ["check", "FISH"];
    if (h4 === "0409") return ["limit", "HONEY"];
    if (h4 === "0407" || h4 === "0408") return ["banned", "EGG"];
    if (ch === "04") return ["banned", "DAIRY"];
    if (ch === "05") return ["check", "ANIMALPROD"];
    if (ch === "06") return ["banned", "PLANT"];
    if (h4 === "0712" || h4 === "0713") return ["ok", ""];
    if (ch === "07") return ["check", "VEGCHK"];
    if (ch === "08") return ["check", "FRUITCHK"];
    if (h4 === "0901" || h4 === "2101") return ["limit", "COFFEE"];
    if (h4 === "1209") return ["banned", "SEED"];
    if (h4 === "1211") return ["check", "MED"];
    if (h4 === "1601" || h4 === "1602") return ["banned", "MEAT"];
    if (ch === "16") return ["check", "FISH"];
    if (h4 === "1901") return ["check", "MILKPOWDER"];
    if (["2203", "2204", "2205", "2206", "2207", "2208"].includes(h4)) return ["limit", "ALC"];
    if (h4 === "2309") return ["check", "PETFOOD"];
    if (ch === "24") return ["limit", "TOB"];
    if (ch === "28" || ch === "29" || ch === "38") return ["check", "CHEM"];
    if (ch === "30") return ["check", "MED"];
    if (h4 === "3303") return ["check", "PERF"];
    if (ch === "36") return ["banned", "FIRE"];
    if (ch === "43") return ["check", "CITES"];
    if (ch === "71") return ["check", "GOLD"];
    if (h4 === "8506" || h4 === "8507") return ["check", "BATT"];
    if (h4 === "8543" && code === "854340") return ["check", "ECIG"];
    if (ch === "93") return ["banned", "WEAPON"];
    if (h4 === "9613") return ["banned", "FLAMBAN"];
    if (ch === "97") return ["check", "ART"];
    return ["ok", ""];
  }
  function officialVat(code) {
    const ch = Number(code.slice(0, 2)), h4 = code.slice(0, 4);
    if (["0901", "0902", "2101"].includes(h4)) return 7;
    if (ch <= 21 && ch !== 22) return 7;
    if (ch === 49) return 7;
    return 19;
  }
  function chapterName(code) {
    return (typeof HS_HEADINGS !== "undefined" && HS_HEADINGS[code.slice(0, 2)]) || "";
  }

  // ---------- state ----------
  const state = { cur: "INR", from: "IN", to: "DE", kind: "gift", basket: [], picked: null, valTouched: false, step: 1 };

  // ---------- money ----------
  const toEur = (a, cur) => a * RATES_TO_EUR[cur];
  const fromEur = (e, cur) => e / RATES_TO_EUR[cur];
  const inrTo = (inr, cur) => fromEur(toEur(inr, "INR"), cur);
  function fmt(a, cur) {
    const d = cur === "INR" ? 0 : 2;
    return SYMBOL[cur] + Number(a).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  const fmtEur = (e) => fmt(e, "EUR");
  const both = (e) => (state.cur === "EUR" ? fmtEur(e) : fmt(fromEur(e, state.cur), state.cur) + " (≈ " + fmtEur(e) + ")");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- navigation ----------
  function show(n, push = true) {
    state.step = n;
    for (let i = 1; i <= 5; i++) $("s" + i).classList.toggle("hidden", i !== n);
    document.querySelectorAll("#stepbar li").forEach((li) => {
      const s = Number(li.dataset.s);
      li.classList.toggle("on", s === n);
      li.classList.toggle("done", s < n);
    });
    if (push) history.pushState({ s: n }, "", "#step" + n);
    window.scrollTo({ top: 0, behavior: "smooth" });
    updateSide();
  }
  function go(n) {
    if (n === 4) buildCheck();
    if (n === 5) { if (bannedCount()) return go(4); buildDone(); }
    show(n);
  }
  window.addEventListener("popstate", (e) => {
    const n = (e.state && e.state.s) || 1;
    if (n === 4) buildCheck();
    if (n === 5) buildDone();
    show(n, false);
  });
  history.replaceState({ s: 1 }, "", location.pathname);
  document.querySelectorAll("[data-back]").forEach((b) => (b.onclick = () => go(Number(b.dataset.back))));
  document.querySelectorAll("#stepbar li").forEach((li) => {
    li.querySelector("button").onclick = () => { const s = Number(li.dataset.s); if (s < state.step) go(s); };
  });
  $("home").onclick = (e) => { e.preventDefault(); go(1); };

  // ---------- step 1 ----------
  function routeMsg() {
    const f = $("from").value, t = $("to").value, msgs = [];
    if (f !== "IN") msgs.push("Typical values in this demo are Indian prices.");
    if (t !== "DE") msgs.push("EU countries share the same customs rules. Fees and VAT shown are Germany's.");
    $("routeMsg").textContent = msgs.join(" ");
  }
  ["from", "to"].forEach((id) => $(id).addEventListener("change", () => { routeMsg(); readStep1(); }));
  $("currency").addEventListener("change", readStep1);
  $("kindSeg").querySelectorAll("button").forEach((b) => (b.onclick = () => {
    $("kindSeg").querySelectorAll("button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
    readStep1();
  }));
  function readStep1() {
    state.cur = $("currency").value; state.from = $("from").value; state.to = $("to").value;
    state.kind = $("kindSeg").querySelector(".on").dataset.v;
    document.querySelectorAll(".cur").forEach((el) => (el.textContent = SYMBOL[state.cur].trim()));
    $("routeChip").textContent = COUNTRY[state.from] + " → " + COUNTRY[state.to];
    $("routeChip").classList.remove("hidden");
    renderBasket();
  }
  $("go2").onclick = () => { readStep1(); go(2); setTimeout(() => $("q").focus(), 50); };

  // ---------- step 2: search ----------
  const q = $("q"), sugg = $("sugg");
  let results = [], active = -1;
  const stem = (t) => (t.length > 4 ? t.replace(/(es|s)$/, "") : t);
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function searchAll(text) {
    loadOfficial();
    const t = text.trim().toLowerCase();
    if (!t) return { common: [], official: [], officialTotal: 0 };
    const digits = /^[\d.\s]+$/.test(t) ? t.replace(/[.\s]/g, "") : null;
    let common, official = [];
    if (digits) {
      common = COMMON.filter((c) => c.code.startsWith(digits));
      if (OFFICIAL) official = OFFICIAL.filter((o) => o.code.startsWith(digits));
    } else {
      const toks = t.split(/\s+/).map(stem);
      const res = toks.map((k) => new RegExp("(^|[^a-z])" + reEsc(k)));
      common = COMMON.filter((c) => toks.every((k) => c.hay.includes(k)))
        .map((c) => {
          const n = c.name.toLowerCase();
          const s = n.startsWith(toks[0]) ? 0 : res[0].test(n) ? 1 : res.every((r) => r.test(c.hay)) ? 2 : 3;
          return [s, c];
        })
        .sort((a, b) => a[0] - b[0] || COMMON.indexOf(a[1]) - COMMON.indexOf(b[1]))
        .map((x) => x[1]);
      if (OFFICIAL) {
        official = OFFICIAL.filter((o) => res.every((r) => r.test(o.low)))
          .map((o) => [o.low.search(res[0]), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      }
    }
    return { common: common.slice(0, 8), official: official.slice(0, 7), officialTotal: official.length, commonTotal: common.length };
  }

  function optHtml(r, i) {
    if (r.src === "common") {
      const cls = BADGE[r.rule][1];
      return `<div class="opt" data-i="${i}"><span class="dot ${cls}"></span><span class="t"><b>${esc(r.name)}</b><span>${esc(r.group)}</span></span><span class="code">${fmtCode(r.code)}</span></div>`;
    }
    const cls = BADGE[officialRule(r.code)[0]][1];
    return `<div class="opt" data-i="${i}"><span class="dot ${cls}"></span><span class="t"><b>${esc(shortDesc(r.desc))}</b><span>${esc(r.desc)}</span></span><span class="code">${fmtCode(r.code)}</span></div>`;
  }
  function shortDesc(d) {
    const parts = d.split(";");
    let s = parts.length > 1 ? parts[0] + " – " + parts.slice(1).join(";").trim() : d;
    return s.length > 70 ? s.slice(0, 68) + "…" : s;
  }

  function search() {
    const t = q.value.trim();
    if (!t) { sugg.classList.add("hidden"); return; }
    const r = searchAll(t);
    results = [...r.common, ...r.official.map((o) => ({ ...o, src: "official" }))];
    active = -1;
    let h = "";
    if (r.common.length) {
      h += `<div class="grp"><span>Everyday items</span><span>${r.commonTotal}</span></div>`;
      h += r.common.map((c, i) => optHtml(c, i)).join("");
    }
    if (r.official.length) {
      h += `<div class="grp"><span>Official customs list</span><span>${r.officialTotal > r.official.length ? "showing " + r.official.length + " of " + r.officialTotal + " – type more words" : r.officialTotal}</span></div>`;
      h += r.official.map((o, j) => optHtml({ ...o, src: "official" }, r.common.length + j)).join("");
    }
    if (!h) h = `<div class="none">Nothing found for “${esc(t)}”. Try another word – e.g. what it is made of (“cotton”, “steel”, “leather”).</div>`;
    if (!OFFICIAL) h += `<div class="none">Loading the official list…</div>`;
    sugg.innerHTML = h;
    sugg.classList.remove("hidden");
  }
  q.addEventListener("input", search);
  q.addEventListener("keydown", (e) => {
    const opts = sugg.querySelectorAll(".opt");
    if (e.key === "ArrowDown") { active = Math.min(active + 1, opts.length - 1); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(active - 1, 0); e.preventDefault(); }
    else if (e.key === "Enter") { const k = active >= 0 ? active : 0; if (results[k]) pick(results[k]); e.preventDefault(); return; }
    else if (e.key === "Escape") { sugg.classList.add("hidden"); return; }
    opts.forEach((o, i) => o.classList.toggle("act", i === active));
    if (opts[active]) opts[active].scrollIntoView({ block: "nearest" });
  });
  sugg.addEventListener("mousedown", (e) => {
    const o = e.target.closest(".opt"); if (o) { e.preventDefault(); pick(results[Number(o.dataset.i)]); }
  });
  q.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== q) sugg.classList.add("hidden"); }, 150));
  q.addEventListener("focus", () => { if (q.value.trim()) search(); });

  // categories
  const groups = [...new Set(COMMON.map((c) => c.group))];
  $("cats").innerHTML = `<span class="small muted" style="align-self:center;margin-right:4px">Browse:</span>` +
    groups.map((g) => `<button type="button" data-g="${esc(g)}">${esc(g)}</button>`).join("");
  $("cats").querySelectorAll("button").forEach((b) => (b.onclick = () => {
    const on = !b.classList.contains("on");
    $("cats").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b && on));
    if (!on) { $("catlist").classList.add("hidden"); return; }
    const list = COMMON.filter((c) => c.group === b.dataset.g);
    $("catlist").innerHTML = list.map((c) => `<div class="opt" data-id="${c.id}"><span class="dot ${BADGE[c.rule][1]}"></span><span>${esc(c.name)}</span><span class="code">${fmtCode(c.code)}</span></div>`).join("");
    $("catlist").innerHTML += `<div class="opt other" data-other="1"><span class="plus">+</span><span>Other ${esc(b.dataset.g.toLowerCase())} item – not in the list</span><span class="small muted">type it yourself</span></div>`;
    $("catlist").classList.remove("hidden");
    $("catlist").querySelectorAll(".opt").forEach((o) => (o.onclick = () => o.dataset.other ? pickOther(b.dataset.g) : pick(COMMON.find((c) => c.id === o.dataset.id))));
  }));

  // "Other" item per category: suggested code, always "please check"
  const OTHER_CODE = { "Food": "210690", "Spices": "091099", "Sweets & snacks": "170490", "Drinks": "220299", "Clothes": "621149",
    "Shoes & bags": "640299", "Jewellery & watches": "711719", "Beauty & care": "330499", "Medicine & health": "300490",
    "Electronics": "854370", "Home & kitchen": "732393", "Books & paper": "490199", "Documents": "490199",
    "Religious & festival": "830629", "Toys & sports": "950300", "Art & music": "442090", "Baby": "611120", "Tools & other": "820590" };
  function pickOther(group) {
    loadOfficial();
    const code = OTHER_CODE[group] || "210690";
    const p = { src: "other", label: "", code, price: null, kg: 0.5, rule: "check",
      note: "Item not in our list. We put a general code for " + group.toLowerCase() + ". Customs may ask for details – describe the item clearly, or search it above to find the exact code.",
      vat: officialVat(code), group };
    state.picked = p; state.valTouched = false;
    $("pSource").textContent = "Other item · " + group;
    $("pName").textContent = "Other " + group.toLowerCase() + " item";
    $("pLabel").value = ""; $("pLabel").placeholder = "Write what it is, e.g. " + (group === "Electronics" ? "electric toothbrush" : "homemade chakli");
    $("pCode").textContent = fmtCode(code);
    $("pDesc").textContent = "General code for this category" + (DESC[code] ? ": " + DESC[code] : "");
    $("pBadge").textContent = BADGE.check[0]; $("pBadge").className = "badge mid";
    $("pNote").textContent = p.note; $("pNote").className = "note";
    $("qty").value = 1; $("val").value = ""; $("valWarn").className = "warn hidden";
    $("typWrap").classList.add("hidden");
    $("picked").classList.remove("hidden");
    $("picked").scrollIntoView({ behavior: "smooth", block: "nearest" });
    $("pLabel").focus();
  }

  // ---------- picked item ----------
  function pick(it) {
    loadOfficial();
    let p;
    if (it.src === "common") {
      p = { src: "common", label: it.name, code: it.code, price: it.price, kg: it.kg, rule: it.rule, note: NOTE(it.note), vat: it.vat, group: it.group };
      $("pSource").textContent = "Everyday item · " + it.group;
    } else {
      const [rule, nk] = officialRule(it.code);
      p = { src: "official", label: shortDesc(it.desc).replace(/…$/, ""), code: it.code, price: null, kg: 0.5, rule, note: NOTE(nk), vat: officialVat(it.code) };
      const chn = chapterName(it.code);
      $("pSource").textContent = "Official customs list" + (chn ? " · Chapter " + it.code.slice(0, 2) + ": " + chn : "");
    }
    state.picked = p; state.valTouched = false;
    q.value = ""; sugg.classList.add("hidden");
    $("pName").textContent = p.label;
    $("pLabel").value = p.label; $("pLabel").placeholder = "";
    $("pCode").textContent = fmtCode(p.code);
    $("pDesc").textContent = p.src === "common" && DESC[p.code] ? "Official meaning: " + DESC[p.code] : p.src === "official" ? "Official code – 6 digits, valid worldwide" : "";
    const [txt, cls] = BADGE[p.rule];
    $("pBadge").textContent = txt; $("pBadge").className = "badge " + cls;
    $("pNote").textContent = p.note;
    $("pNote").className = "note" + (p.rule === "banned" ? " bad" : "") + (p.note ? "" : " hidden");
    $("qty").value = 1;
    $("val").value = "";
    $("typWrap").classList.toggle("hidden", p.price === null);
    $("picked").classList.remove("hidden");
    updateTypical();
    $("picked").scrollIntoView({ behavior: "smooth", block: "nearest" });
    if (p.price === null) $("val").focus();
  }
  function typicalRange(p, qty) {
    const mid = inrTo(p.price * qty, state.cur);
    return [mid * 0.83, mid, mid * 1.17];
  }
  function updateTypical() {
    const p = state.picked; if (!p) return;
    if (p.price !== null) {
      const qty = Math.max(1, Number($("qty").value) || 1);
      const [lo, mid, hi] = typicalRange(p, qty);
      $("typ").textContent = p.price === 0 ? "no commercial value" : fmt(lo, state.cur) + " – " + fmt(hi, state.cur);
      if (!state.valTouched) $("val").value = state.cur === "INR" ? Math.round(mid) : mid.toFixed(2);
    }
    checkValue();
  }
  function checkValue(force) {
    const p = state.picked; if (!p) return true;
    const w = $("valWarn"), v = Number($("val").value), qty = Math.max(1, Number($("qty").value) || 1);
    if (p.price === 0) { w.className = "warn hidden"; return true; }
    if (!(v > 0)) {
      if ($("val").value === "" && !state.valTouched && !force) { w.className = "warn hidden"; return false; }
      w.textContent = $("val").value === "" && p.price === null ? "Enter the real value of the item." : "Please enter the real value. A value of 0 is one of the most common reasons parcels are held.";
      w.className = "warn"; return false;
    }
    if (p.price !== null) {
      const [lo, , hi] = typicalRange(p, qty);
      if (v < lo * 0.5) { w.textContent = "This looks too low for this item. Customs may hold the parcel – please enter the real value."; w.className = "warn"; return true; }
      if (v > hi * 3) { w.textContent = "Much higher than typical. That is fine if it is correct."; w.className = "warn soft"; return true; }
    }
    w.className = "warn hidden"; return true;
  }
  $("qty").addEventListener("input", updateTypical);
  $("val").addEventListener("input", () => { state.valTouched = true; checkValue(); });
  $("cancelPick").onclick = () => { state.picked = null; $("picked").classList.add("hidden"); q.focus(); };
  $("addItem").onclick = () => {
    const p = state.picked; if (!p) return;
    if (!checkValue(true)) { $("val").focus(); return; }
    const qty = Math.max(1, Number($("qty").value) || 1);
    const label = $("pLabel").value.trim() || p.label;
    if (!label) { $("pLabel").focus(); $("valWarn").textContent = "Write what the item is."; $("valWarn").className = "warn"; return; }
    state.basket.push({ label, code: p.code, qty, valueEur: toEur(Number($("val").value) || 0, state.cur), weight: p.kg * qty,
      rule: p.rule, note: p.note, vat: p.vat, src: p.src });
    state.picked = null; $("picked").classList.add("hidden");
    renderBasket(); q.focus();
  };

  // ---------- basket ----------
  const totalEur = () => state.basket.reduce((s, x) => s + x.valueEur, 0);
  const totalKg = () => state.basket.reduce((s, x) => s + x.weight, 0);
  const bannedCount = () => state.basket.filter((x) => x.rule === "banned").length;
  function renderBasket() {
    const b = $("basket");
    if (!state.basket.length) { b.innerHTML = `<div class="bk-empty">Nothing added yet. Search above or browse a category.</div>`; updateSide(); return; }
    b.innerHTML = state.basket.map((x, i) => `<div class="bk-row">
        <span class="dot ${BADGE[x.rule][1]}" title="${BADGE[x.rule][0]}"></span>
        <span class="t"><b>${esc(x.label)}</b><span>${BADGE[x.rule][0]}${x.rule !== "ok" && x.note ? " – " + esc(x.note) : ""}</span></span>
        <span class="code c">${fmtCode(x.code)}</span>
        <span class="v"><span class="q muted small">${x.qty} × </span>${fmt(fromEur(x.valueEur, state.cur), state.cur)}</span>
        <button data-rm="${i}" aria-label="Remove">remove</button></div>`).join("") +
      `<div class="bk-total"><span>Total</span><span>${both(totalEur())}</span></div>`;
    b.querySelectorAll("[data-rm]").forEach((btn) => (btn.onclick = () => { state.basket.splice(Number(btn.dataset.rm), 1); renderBasket(); }));
    updateSide();
  }
  function updateSide() {
    $("sRoute").textContent = COUNTRY[state.from] + " → " + COUNTRY[state.to];
    $("sKind").textContent = state.kind === "gift" ? "Gift" : "Bought online";
    $("sItems").textContent = state.basket.length;
    $("sValue").textContent = state.basket.length ? fmt(fromEur(totalEur(), state.cur), state.cur) : "–";
    const w = state.step >= 3 && $("weight").value ? Number($("weight").value) : state.basket.length ? totalKg() + 0.3 : 0;
    $("sWeight").textContent = w ? w.toFixed(1) + " kg" : "–";
    const nb = bannedCount(), nc = state.basket.filter((x) => x.rule === "limit" || x.rule === "check").length;
    const st = $("sStatus");
    if (!state.basket.length) { st.textContent = ""; st.className = "r-status"; }
    else if (nb) { st.textContent = nb + " item(s) not allowed – remove before sending"; st.className = "r-status bad"; }
    else if (nc) { st.textContent = nc + " item(s) to check"; st.className = "r-status mid"; }
    else { st.textContent = "All items allowed"; st.className = "r-status ok"; }
  }

  $("go3").onclick = () => {
    if (!state.basket.length) { q.focus(); q.placeholder = "Add at least one item first"; return; }
    $("weight").value = (Math.round((totalKg() + 0.3) * 10) / 10).toFixed(1);
    go(3);
  };
  $("weight").addEventListener("input", updateSide);
  $("go4").onclick = () => go(4);

  // ---------- step 4 ----------
  function buildCheck() {
    const banned = state.basket.filter((x) => x.rule === "banned");
    const warn = state.basket.filter((x) => x.rule === "limit" || x.rule === "check");
    let r = "";
    if (banned.length) r += `<div class="alert bad"><h3>Remove ${banned.length === 1 ? "this item" : "these items"} before sending</h3><ul>` +
      banned.map((x) => `<li><b>${esc(x.label)}</b> – ${esc(x.note)}</li>`).join("") + `</ul><p class="small" style="margin:8px 0 0">Go back to step 2 to remove ${banned.length === 1 ? "it" : "them"}.</p></div>`;
    if (warn.length) r += `<div class="alert mid"><h3>Please check</h3><ul>` + warn.map((x) => `<li><b>${esc(x.label)}</b> – ${esc(x.note)}</li>`).join("") + "</ul></div>";
    if (!banned.length && !warn.length) r += `<div class="alert ok"><h3>All items are allowed</h3></div>`;
    $("ruleBox").innerHTML = r;
    $("go5").disabled = banned.length > 0;
    $("go5").title = banned.length ? "Remove the items that are not allowed first" : "";

    const tot = totalEur();
    const vat = state.basket.reduce((s, x) => s + x.valueEur * x.vat / 100, 0);
    const types = new Set(state.basket.map((x) => x.code)).size;
    let c = `<h3>What the receiver will pay <span class="muted small">(estimate)</span></h3><p>Value of the parcel: <b>${both(tot)}</b></p>`;
    if (state.kind === "gift") {
      if (tot <= 45) c += `<div class="alert ok" style="margin:8px 0 0"><b>Nothing to pay.</b> Gifts from a private person up to €45 are free of import charges.</div>`;
      else c += `<table class="cost-lines">
          <tr><td>Import VAT (19%, 7% for food and books)</td><td>${both(vat)}</td></tr>
          <tr><td>Deutsche Post customs fee</td><td>${both(7.5)}</td></tr>
          <tr><td>Customs duty – depends on the items, small or none for most gifts</td><td>not calculated</td></tr>
          <tr class="sum"><td>Expected total (above the €45 gift limit)</td><td>about ${both(vat + 7.5)}</td></tr></table>`;
    } else if (tot <= 150) {
      c += `<table class="cost-lines">
          <tr><td>EU flat customs duty: €3 × ${types} item type(s)</td><td>${both(3 * types)}</td></tr>
          <tr><td>EU handling fee: €2 × ${types} item type(s)</td><td>${both(2 * types)}</td></tr>
          <tr><td>Import VAT (19%, 7% for food and books)</td><td>${both(vat)}</td></tr>
          <tr class="sum"><td>Expected total</td><td>about ${both(5 * types + vat)}</td></tr></table>
          <p class="small muted">Plus €7.50 Deutsche Post fee if the shop did not collect the VAT in advance.</p>`;
    } else {
      c += `<p>Above €150: normal customs duty depends on the item codes. Import VAT about <b>${both(vat)}</b>, plus duty and fees.</p>`;
    }
    if (state.to !== "DE") c += `<p class="small muted">Demo uses German rules and fees.</p>`;
    $("costBox").innerHTML = c;

    const w = Number($("weight").value) || 0, gift = state.kind === "gift";
    $("cn23").innerHTML = `
      <div class="cnhead"><b>CUSTOMS DECLARATION</b><b>CN 23</b></div>
      <div class="cnaddr">
        <div><small>From</small><br><b>${esc($("fName").value)}</b><br>${esc($("fStreet").value)}<br>${esc($("fCity").value)}<br>${COUNTRY[state.from]}<br>${esc($("fPhone").value)}</div>
        <div><small>To</small><br><b>${esc($("tName").value)}</b><br>${esc($("tStreet").value)}<br>${esc($("tCity").value)}<br>${COUNTRY[state.to]}<br>${esc($("tPhone").value)}</div>
      </div>
      <table class="cntab">
        <thead><tr><th>Detailed description of contents</th><th>Qty</th><th>Net weight (kg)</th><th>Value (EUR)</th><th>HS tariff no.</th><th>Origin</th></tr></thead>
        <tbody>${state.basket.map((x) => `<tr><td>${esc(x.label)}</td><td>${x.qty}</td><td>${x.weight.toFixed(2)}</td><td>${x.valueEur.toFixed(2)}</td><td>${fmtCode(x.code)}</td><td>${COUNTRY[state.from]}</td></tr>`).join("")}</tbody>
        <tfoot><tr><td><b>Total</b></td><td></td><td><b>${w.toFixed(1)} gross</b></td><td><b>${tot.toFixed(2)}</b></td><td></td><td></td></tr></tfoot>
      </table>
      <div class="cncat">Category: <span>${gift ? "☒" : "☐"} Gift</span><span>${gift ? "☐" : "☒"} Sale of goods</span><span>☐ Documents</span><span>☐ Commercial sample</span><span>☐ Returned goods</span><span>☐ Other</span></div>
      <div class="cnsign"><span>Date: ${new Date().toLocaleDateString("en-GB")}</span><span>Sender's signature: ____________________</span></div>`;

    $("json").textContent = JSON.stringify({
      declarationType: "CN23", category: gift ? "GIFT" : "SALE_OF_GOODS",
      sender: { name: $("fName").value, street: $("fStreet").value, city: $("fCity").value, country: state.from, phone: $("fPhone").value },
      receiver: { name: $("tName").value, street: $("tStreet").value, city: $("tCity").value, country: state.to, phone: $("tPhone").value },
      items: state.basket.map((x) => ({ description: x.label, quantity: x.qty, netWeightKg: +x.weight.toFixed(2), valueEUR: +x.valueEur.toFixed(2), hsCode: x.code, originCountry: state.from })),
      totalValueEUR: +tot.toFixed(2), grossWeightKg: w, exchangeRateNote: "demo fixed rate",
    }, null, 2);
  }
  $("go5").onclick = () => go(5);

  // ---------- step 5 ----------
  function buildDone() {
    const w = Number($("weight").value) || 0;
    const shipEur = toEur(w * SHIP_INR_PER_KG, "INR");
    $("fee").textContent = both(FEE_EUR);
    $("kgTxt").textContent = w.toFixed(1) + " kg";
    $("shipTxt").textContent = both(shipEur);
    $("pctTxt").textContent = shipEur > 0 ? (FEE_EUR / shipEur * 100).toFixed(1) + "%" : "–";
  }
  $("print").onclick = () => { $("printArea").innerHTML = '<div class="cn23">' + $("cn23").innerHTML + "</div>"; window.print(); };
  $("restart").onclick = () => { state.basket = []; renderBasket(); go(1); };

  // ---------- start ----------
  routeMsg(); readStep1(); $("routeChip").classList.add("hidden");
  show(1, false);
  window.addEventListener("load", loadOfficial);
})();
