(function () {
  const $ = (id) => document.getElementById(id);
  const FOOD_CATS = ["Food", "Spices", "Snacks / ready food (no meat, no milk)", "Sweets without milk"];
  const COUNTRY = { IN: "India", TN: "Tunisia", US: "United States", TR: "Turkey", DE: "Germany", FR: "France", NL: "Netherlands" };
  const FEE_EUR = 1.99;
  const SHIP_INR_PER_KG = 1500;

  const state = { cur: "INR", from: "IN", to: "DE", kind: "gift", basket: [], picked: null, valTouched: false };

  // ---------- money helpers ----------
  const toEur = (amount, cur) => amount * RATES_TO_EUR[cur];
  const fromEur = (eur, cur) => eur / RATES_TO_EUR[cur];
  const inrTo = (inr, cur) => fromEur(toEur(inr, "INR"), cur);
  function fmt(amount, cur) {
    const dec = cur === "INR" ? 0 : 2;
    return SYMBOL[cur] + Number(amount).toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  const fmtEur = (eur) => fmt(eur, "EUR");
  const both = (eur) => state.cur === "EUR" ? fmtEur(eur) : fmt(fromEur(eur, state.cur), state.cur) + " (≈ " + fmtEur(eur) + ")";

  // ---------- step navigation ----------
  function show(n) {
    for (let i = 1; i <= 5; i++) $("s" + i).classList.toggle("hidden", i !== n);
    document.querySelectorAll("#stepbar li").forEach((li) => li.classList.toggle("on", Number(li.dataset.s) <= n));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- step 1 ----------
  function routeMsg() {
    const ok = $("from").value === "IN" && $("to").value === "DE";
    $("routeMsg").textContent = ok ? "" :
      "This demo has full data for India → Germany. Other routes work the same way (coming soon) – the demo uses the India → Germany item list.";
  }
  ["from", "to"].forEach((id) => $(id).addEventListener("change", routeMsg));
  $("go2").onclick = () => {
    state.cur = $("currency").value; state.from = $("from").value; state.to = $("to").value; state.kind = $("kind").value;
    document.querySelectorAll(".cur").forEach((el) => (el.textContent = SYMBOL[state.cur].trim()));
    renderBasket(); show(2); $("q").focus();
  };

  // ---------- step 2: search ----------
  const q = $("q"), sugg = $("sugg");
  let active = -1, results = [];
  function search() {
    const t = q.value.trim().toLowerCase();
    if (!t) { sugg.classList.add("hidden"); return; }
    results = ITEMS.filter((it) => it.name.toLowerCase().includes(t))
      .sort((a, b) => {
        const as = a.name.toLowerCase().split(/[\s(/]+/).some((w) => w.startsWith(t)) ? 0 : 1;
        const bs = b.name.toLowerCase().split(/[\s(/]+/).some((w) => w.startsWith(t)) ? 0 : 1;
        return as - bs;
      }).slice(0, 8);
    active = -1;
    sugg.innerHTML = results.length ? results.map((it, i) =>
      `<li data-i="${i}"><span>${it.name}</span><span class="code">${it.code}</span></li>`).join("")
      : `<li class="none">No match – use “Add your own” below</li>`;
    sugg.classList.remove("hidden");
  }
  q.addEventListener("input", search);
  q.addEventListener("keydown", (e) => {
    const lis = sugg.querySelectorAll("li[data-i]");
    if (e.key === "ArrowDown") { active = Math.min(active + 1, lis.length - 1); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(active - 1, 0); e.preventDefault(); }
    else if (e.key === "Enter" && active >= 0) { pick(results[active]); e.preventDefault(); return; }
    lis.forEach((li, i) => li.classList.toggle("act", i === active));
  });
  sugg.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li[data-i]"); if (li) pick(results[Number(li.dataset.i)]);
  });
  q.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== q) sugg.classList.add("hidden"); }, 150));
  q.addEventListener("focus", () => { if (q.value.trim()) search(); });

  const BADGE = { ok: ["Allowed", "ok"], limit: ["Allowed – limits", "mid"], check: ["Check", "mid"], banned: ["Not allowed", "bad"] };
  function pick(it) {
    state.picked = it; state.valTouched = false;
    q.value = ""; sugg.classList.add("hidden");
    $("picked").classList.remove("hidden");
    $("pName").textContent = it.name; $("pCode").textContent = it.code;
    const [txt, cls] = BADGE[it.rule];
    $("pBadge").textContent = txt; $("pBadge").className = "badge " + cls;
    $("pNote").textContent = it.note || ""; $("pNote").classList.toggle("hidden", !it.note);
    $("pNote").className = "note" + (it.rule === "banned" ? " bad" : "") + (it.note ? "" : " hidden");
    $("qty").value = 1; updateTypical();
  }
  function typicalRange(it, qty) {
    const mid = inrTo(it.price * qty, state.cur);
    return [mid * 0.83, mid, mid * 1.17];
  }
  function updateTypical() {
    const it = state.picked; if (!it) return;
    const qty = Math.max(1, Number($("qty").value) || 1);
    const [lo, mid, hi] = typicalRange(it, qty);
    $("typ").textContent = fmt(lo, state.cur) + " – " + fmt(hi, state.cur);
    if (!state.valTouched) $("val").value = state.cur === "INR" ? Math.round(mid) : mid.toFixed(2);
    checkValue();
  }
  function checkValue() {
    const it = state.picked; if (!it) return;
    const qty = Math.max(1, Number($("qty").value) || 1);
    const [lo, , hi] = typicalRange(it, qty);
    const v = Number($("val").value);
    const w = $("valWarn");
    if (!(v > 0)) { w.textContent = "Please enter the real value. A value of 0 is a common reason why customs hold parcels."; w.className = "warn"; }
    else if (v < lo * 0.5) { w.textContent = "This looks too low for this item. Customs may hold the parcel – please enter the real value."; w.className = "warn"; }
    else if (v > hi * 3) { w.textContent = "This is much higher than typical. That is fine if it is correct."; w.className = "warn soft"; }
    else { w.className = "warn hidden"; }
  }
  $("qty").addEventListener("input", updateTypical);
  $("val").addEventListener("input", () => { state.valTouched = true; checkValue(); });

  $("addItem").onclick = () => {
    const it = state.picked; if (!it) return;
    const qty = Math.max(1, Number($("qty").value) || 1);
    const v = Number($("val").value);
    if (!(v > 0)) { checkValue(); $("val").focus(); return; }
    state.basket.push({ name: it.name, code: it.code, cat: it.cat, qty, valueEur: toEur(v, state.cur),
      weight: it.weight * qty, rule: it.rule, note: it.note || "", own: false });
    state.picked = null; $("picked").classList.add("hidden"); renderBasket(); q.focus();
  };

  // own item
  $("ownCat").innerHTML = CATEGORIES.map((c, i) => `<option value="${i}">${c.cat}</option>`).join("");
  $("addOwn").onclick = () => {
    const name = $("ownName").value.trim(); const c = CATEGORIES[Number($("ownCat").value)];
    const qty = Math.max(1, Number($("ownQty").value) || 1); const v = Number($("ownVal").value);
    if (!name) { $("ownName").focus(); return; }
    if (!(v > 0)) { $("ownVal").focus(); return; }
    state.basket.push({ name: name + " (own item)", code: c.code, cat: c.cat, qty, valueEur: toEur(v, state.cur),
      weight: c.weight * qty, rule: "check", note: "Own item – please check the code and describe it clearly.", own: true });
    $("ownName").value = ""; $("ownVal").value = ""; $("ownQty").value = 1; renderBasket();
  };

  function renderBasket() {
    const b = $("basketBody");
    if (!state.basket.length) { b.innerHTML = `<tr><td colspan="6" class="empty">No items yet</td></tr>`; $("basketTotal").textContent = ""; return; }
    b.innerHTML = state.basket.map((x, i) => {
      const [txt, cls] = BADGE[x.rule];
      return `<tr><td>${x.name}</td><td class="code">${x.code}</td><td>${x.qty}</td><td>${fmt(fromEur(x.valueEur, state.cur), state.cur)}</td>
      <td><span class="badge ${cls}">${txt}</span></td><td><button class="link" data-rm="${i}">remove</button></td></tr>`;
    }).join("");
    b.querySelectorAll("[data-rm]").forEach((btn) => (btn.onclick = () => { state.basket.splice(Number(btn.dataset.rm), 1); renderBasket(); }));
    $("basketTotal").textContent = "Total value: " + both(totalEur());
  }
  const totalEur = () => state.basket.reduce((s, x) => s + x.valueEur, 0);

  $("back1").onclick = () => show(1);
  $("go3").onclick = () => {
    if (!state.basket.length) { q.focus(); return; }
    const w = state.basket.reduce((s, x) => s + x.weight, 0) + 0.3;
    $("weight").value = (Math.round(w * 10) / 10).toFixed(1);
    show(3);
  };

  // ---------- step 4 ----------
  $("back2").onclick = () => show(2);
  $("go4").onclick = () => { buildCheck(); show(4); };
  $("back3").onclick = () => show(2);

  function vatRate(x) { return FOOD_CATS.includes(x.cat) || x.cat === "Books / paper" || x.code.startsWith("4901") ? 0.07 : 0.19; }

  function buildCheck() {
    // rules
    const banned = state.basket.filter((x) => x.rule === "banned");
    const warn = state.basket.filter((x) => x.rule === "limit" || x.rule === "check");
    let r = "<h3>1. Is everything allowed?</h3>";
    if (banned.length) r += `<p class="bad"><b>Remove before sending:</b></p><ul>` + banned.map((x) => `<li><b>${x.name}</b> – ${x.note}</li>`).join("") + "</ul>";
    if (warn.length) r += `<p><b>Please check:</b></p><ul>` + warn.map((x) => `<li>${x.name} – ${x.note}</li>`).join("") + "</ul>";
    if (!banned.length && !warn.length) r += `<p class="good">All items are allowed. ✓</p>`;
    $("ruleBox").innerHTML = r;
    $("go5").disabled = banned.length > 0;
    $("go5").title = banned.length ? "Remove the items that are not allowed first" : "";

    // cost for receiver
    const tot = totalEur();
    const vat = state.basket.reduce((s, x) => s + x.valueEur * vatRate(x), 0);
    const types = new Set(state.basket.map((x) => x.code)).size;
    let c = "<h3>2. What will the receiver pay? (estimate)</h3>";
    c += `<p>Total value of the parcel: <b>${both(tot)}</b></p>`;
    if (state.kind === "gift") {
      if (tot <= 45) {
        c += `<p class="good"><b>Nothing to pay.</b> Gifts from a private person up to €45 are free of import charges.</p>`;
      } else {
        const fee = 7.5, sum = vat + fee;
        c += `<p>Above €45, so import charges apply:</p><ul>
          <li>Import VAT (19%, 7% for food and books): about <b>${both(vat)}</b></li>
          <li>Deutsche Post customs fee: <b>${both(fee)}</b></li>
          <li>Customs duty: small or none for most gifts (depends on the items)</li></ul>
          <p><b>Expected total: about ${both(sum)}</b></p>`;
      }
    } else {
      if (tot <= 150) {
        const duty = 3 * types, hf = 2 * types;
        c += `<ul><li>EU flat customs duty: €3 × ${types} item type(s) = <b>${both(duty)}</b></li>
          <li>EU handling fee: €2 × ${types} item type(s) = <b>${both(hf)}</b></li>
          <li>Import VAT (19%, 7% for food and books): about <b>${both(vat)}</b></li>
          <li>Plus €7.50 Deutsche Post fee if the shop did not pay the VAT in advance</li></ul>
          <p><b>Expected total: about ${both(duty + hf + vat)}</b> (+ €7.50 if applicable)</p>`;
      } else {
        c += `<p>Above €150: normal customs duty depends on the item codes. Import VAT about <b>${both(vat)}</b> plus duty and fees.</p>`;
      }
    }
    if (state.to !== "DE") c += `<p class="hint">Demo uses German rules and fees.</p>`;
    $("costBox").innerHTML = c;

    // CN23
    const w = Number($("weight").value) || 0;
    const date = new Date().toLocaleDateString("en-GB");
    const gift = state.kind === "gift";
    $("cn23").innerHTML = `
      <div class="cnhead"><b>CUSTOMS DECLARATION</b><b>CN 23</b></div>
      <div class="cnaddr">
        <div><small>From</small><br><b>${esc($("fName").value)}</b><br>${esc($("fStreet").value)}<br>${esc($("fCity").value)}<br>${COUNTRY[state.from]}<br>${esc($("fPhone").value)}</div>
        <div><small>To</small><br><b>${esc($("tName").value)}</b><br>${esc($("tStreet").value)}<br>${esc($("tCity").value)}<br>${COUNTRY[state.to]}<br>${esc($("tPhone").value)}</div>
      </div>
      <table class="cntab">
        <thead><tr><th>Detailed description of contents</th><th>Qty</th><th>Net weight (kg)</th><th>Value (EUR)</th><th>HS tariff number</th><th>Country of origin</th></tr></thead>
        <tbody>${state.basket.map((x) => `<tr><td>${esc(x.name)}</td><td>${x.qty}</td><td>${x.weight.toFixed(2)}</td><td>${x.valueEur.toFixed(2)}</td><td>${x.code}</td><td>${COUNTRY[state.from]}</td></tr>`).join("")}</tbody>
        <tfoot><tr><td><b>Total</b></td><td></td><td><b>${w.toFixed(1)} (gross)</b></td><td><b>${tot.toFixed(2)}</b></td><td></td><td></td></tr></tfoot>
      </table>
      <div class="cncat">Category of item: <span>${gift ? "☒" : "☐"} Gift</span> <span>${gift ? "☐" : "☒"} Sale of goods</span> <span>☐ Documents</span> <span>☐ Commercial sample</span> <span>☐ Returned goods</span> <span>☐ Other</span></div>
      <div class="cnsign"><span>Date: ${date}</span><span>Sender's signature: ______________________</span></div>`;

    // electronic data
    const data = {
      declarationType: "CN23", category: gift ? "GIFT" : "SALE_OF_GOODS",
      sender: { name: $("fName").value, street: $("fStreet").value, city: $("fCity").value, country: state.from, phone: $("fPhone").value },
      receiver: { name: $("tName").value, street: $("tStreet").value, city: $("tCity").value, country: state.to, phone: $("tPhone").value },
      items: state.basket.map((x) => ({ description: x.name, quantity: x.qty, netWeightKg: Number(x.weight.toFixed(2)), valueEUR: Number(x.valueEur.toFixed(2)), hsCode: x.code, originCountry: state.from })),
      totalValueEUR: Number(tot.toFixed(2)), grossWeightKg: w, exchangeRateNote: "demo fixed rate"
    };
    $("json").textContent = JSON.stringify(data, null, 2);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  // ---------- step 5 ----------
  $("go5").onclick = () => {
    const w = Number($("weight").value) || 0;
    const shipEur = toEur(w * SHIP_INR_PER_KG, "INR");
    $("fee").textContent = both(FEE_EUR);
    $("kgTxt").textContent = w.toFixed(1) + " kg";
    $("shipTxt").textContent = both(shipEur);
    $("pctTxt").textContent = shipEur > 0 ? (FEE_EUR / shipEur * 100).toFixed(1) + "%" : "–";
    show(5);
  };
  $("print").onclick = () => {
    let pa = $("printArea");
    if (!pa) { pa = document.createElement("div"); pa.id = "printArea"; document.body.appendChild(pa); }
    pa.innerHTML = '<div class="cn23">' + $("cn23").innerHTML + "</div>";
    window.print();
  };
  $("restart").onclick = () => { state.basket = []; renderBasket(); show(1); };

  routeMsg();
})();
