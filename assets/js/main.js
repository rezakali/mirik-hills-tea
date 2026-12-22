/* Mirik Hills Tea Co. — concept site by Ember Codes. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.remove("no-js"); root.classList.add("js");
  function q(s, c) { return (c || d).querySelector(s); }
  function qa(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var T = q("#teas-data") ? JSON.parse(q("#teas-data").textContent) : [], byId = {};
  T.forEach(function (t) { byId[t.id] = t; });
  var FREE = 1500;
  var y = q("#year"); if (y) y.textContent = new Date().getFullYear();

  var toastEl = d.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); d.body.appendChild(toastEl);
  function toast(t) { toastEl.textContent = t; toastEl.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove("on"); }, 2500); }

  var mb = q(".menu-btn"), nav = q("#nav");
  if (mb) mb.addEventListener("click", function () { var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });

  var rv = qa(".rv");
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" }); rv.forEach(function (e) { io.observe(e); }); }
  else rv.forEach(function (e) { e.classList.add("in"); });

  /* ---------- flush seasons (wheel on home, line in the top bar) ---------- */
  var FL = q("#flush-data") ? JSON.parse(q("#flush-data").textContent) : [];
  var month = new Date().getMonth() + 1;
  function seasonOf(m) { for (var i = 0; i < FL.length; i++) if (FL[i].months.indexOf(m) > -1) return i; return -1; }
  var cur = seasonOf(month);
  var topNow = q("[data-season-now]");
  if (topNow && FL.length) topNow.innerHTML = cur > -1 ? "In the garden now: <b>" + FL[cur].name + "</b> · " + FL[cur].line : "In the garden now: <b>Winter rest</b> · the bushes sleep until the first flush in March";
  var wheel = q("#wheel");
  if (wheel) {
    var card = q("#flush-card"), segs = qa(".seg", wheel);
    var show = function (i) {
      var f = FL[i]; segs.forEach(function (s, k) { s.setAttribute("aria-pressed", k === i); });
      q("h3", card).innerHTML = f.name + (i === cur ? '<span class="now-tag">NOW</span>' : "");
      q(".when", card).textContent = f.when; q(".ftext", card).textContent = f.text;
      q("dl", card).innerHTML = "<dt>Cup</dt><dd>" + f.cup + "</dd><dt>Leaf</dt><dd>" + f.leaf + "</dd><dt>Try</dt><dd>" + f.tea + "</dd>";
      q(".btn", card).href = "shop.html?flush=" + f.key;
    };
    segs.forEach(function (s, i) {
      s.addEventListener("click", function () { show(i); });
      s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i); } if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); segs[(i + 1) % segs.length].focus(); show((i + 1) % segs.length); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); var j = (i - 1 + segs.length) % segs.length; segs[j].focus(); show(j); } });
    });
    var hub = q(".hub text", wheel); if (hub) hub.textContent = cur > -1 ? FL[cur].name.split(" ")[0] + " now" : "Winter rest";
    show(cur > -1 ? cur : 0);
  }

  /* ---------- caddy (cart) ---------- */
  var caddy = store("mh-caddy") || [];
  function price(t, g) { return t.prices[g]; }
  function subtotal() { return caddy.reduce(function (s, l) { return s + (l.sub ? l.price : price(byId[l.id], l.g)) * l.qty; }, 0); }
  function add(id, g, qty) {
    var t = byId[id]; g = g || Object.keys(t.prices)[0];
    var hit = caddy.filter(function (l) { return l.id === id && l.g === g; })[0];
    if (hit) hit.qty += qty || 1; else caddy.push({ id: id, g: g, qty: qty || 1 });
    store("mh-caddy", caddy); render(); open(); toast(t.name + " added to your caddy");
  }
  function lineHtml(l, i, edit) {
    var t = byId[l.id], name = l.sub ? l.name : t.name, img = l.sub ? "tin" : t.img, opt = l.sub ? l.desc : (l.g === "set" ? "Gift set" : l.g + " g");
    var amt = (l.sub ? l.price : price(t, l.g)) * l.qty;
    return '<div class="line"><img src="assets/img/' + (img === "tin" ? "favicon.svg" : img + "-800.webp") + '" alt="" width="64" height="64" loading="lazy"><div><b>' + name + "</b><small>" + opt + (edit ? "" : " · × " + l.qty) + "</small>" +
      (edit ? '<span class="q"><button type="button" data-dec="' + i + '" aria-label="One fewer ' + name + '">−</button><span>' + l.qty + '</span><button type="button" data-inc="' + i + '" aria-label="One more ' + name + '">+</button></span><button type="button" class="rm" data-rm="' + i + '">Remove</button>' : "") +
      '</div><span class="amt">' + inr(amt) + "</span></div>";
  }
  var drawer = q(".drawer"), last = null;
  function render() {
    var n = caddy.reduce(function (s, l) { return s + l.qty; }, 0), sub = subtotal();
    qa(".caddy-count").forEach(function (c) { c.textContent = n; c.dataset.n = n; });
    if (!drawer) return;
    q(".lines", drawer).innerHTML = caddy.length ? caddy.map(function (l, i) { return lineHtml(l, i, true); }).join("") : '<p class="none">Your caddy is empty.<br><a href="shop.html">Find a tea</a></p>';
    q(".sum b", drawer).textContent = inr(sub);
    var left = FREE - sub;
    q(".ship span", drawer).textContent = !caddy.length ? "Free shipping across India over " + inr(FREE) + "." : left > 0 ? "Add " + inr(left) + " more for free shipping." : "Free shipping unlocked.";
    q(".ship .bar i", drawer).style.width = Math.min(100, sub / FREE * 100) + "%";
    q(".go", drawer).classList.toggle("dis", !caddy.length);
  }
  function open() { if (!drawer) return; last = d.activeElement; drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); d.body.classList.add("lock"); setTimeout(function () { q("header button", drawer).focus(); }, 60); }
  function close() { if (!drawer) return; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); d.body.classList.remove("lock"); if (last) last.focus(); }
  qa(".caddy-btn").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); open(); }); });
  if (drawer) {
    q(".scrim", drawer).addEventListener("click", close); q("header button", drawer).addEventListener("click", close);
    d.addEventListener("keydown", function (e) {
      if (!drawer.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") { var f = qa("button, a[href]", q(".panel", drawer)).filter(function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    drawer.addEventListener("click", function (e) {
      var b = e.target.closest("[data-inc],[data-dec],[data-rm]"); if (!b) return;
      var i = +(b.dataset.inc || b.dataset.dec || b.dataset.rm);
      if (b.dataset.rm !== undefined) caddy.splice(i, 1); else { caddy[i].qty += b.dataset.inc !== undefined ? 1 : -1; if (caddy[i].qty < 1) caddy.splice(i, 1); }
      store("mh-caddy", caddy); render();
      var nb = q('.lines [data-' + (b.dataset.inc !== undefined ? "inc" : "dec") + '="' + i + '"]', drawer); (nb || q("header button", drawer)).focus();
    });
    q(".go", drawer).addEventListener("click", function (e) { if (!caddy.length) e.preventDefault(); });
  }
  d.addEventListener("click", function (e) { var b = e.target.closest("[data-add]"); if (!b) return; e.preventDefault(); add(b.dataset.add); });

  /* ---------- shop ---------- */
  var grid = q("[data-shop]");
  if (grid) {
    var cards = qa(".tea", grid), st = { flush: "all", type: "all", sort: "" }, qs = new URLSearchParams(location.search);
    if (qs.get("flush")) st.flush = qs.get("flush");
    var apply = function () {
      var n = 0;
      cards.forEach(function (c) { var t = byId[c.dataset.id], ok = (st.flush === "all" || t.flush === st.flush) && (st.type === "all" || t.type === st.type); c.hidden = !ok; if (ok) n++; });
      var order = cards.slice();
      if (st.sort) order.sort(function (a, b) { var A = byId[a.dataset.id], B = byId[b.dataset.id]; return st.sort === "low" ? A.per100 - B.per100 : st.sort === "high" ? B.per100 - A.per100 : (B.taste[st.sort] || 0) - (A.taste[st.sort] || 0); });
      order.forEach(function (c) { grid.appendChild(c); });
      q("#count").textContent = n + (n === 1 ? " tea" : " teas");
      q(".empty").hidden = n > 0;
      qa("[data-flush]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.flush === st.flush); });
      qa("[data-type]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.type === st.type); });
    };
    qa("[data-flush]").forEach(function (b) { b.addEventListener("click", function () { st.flush = b.dataset.flush; apply(); }); });
    qa("[data-type]").forEach(function (b) { b.addEventListener("click", function () { st.type = b.dataset.type; apply(); }); });
    q("#sort").addEventListener("change", function () { st.sort = this.value; apply(); });
    apply();
  }

  /* ---------- product page ---------- */
  var pdp = q(".pdp");
  if (pdp) {
    var t = byId[pdp.dataset.id], qty = 1;
    var upd = function () {
      var g = q('input[name="size"]:checked', pdp).value;
      q("#price").textContent = inr(price(t, g) * qty);
      q("#per100").textContent = g === "set" ? "Four 25 g caddies" : inr(price(t, g) / +g * 100) + " per 100 g · about " + Math.round(+g / t.brew.g) + " cups";
      q("#qty").textContent = qty;
    };
    pdp.addEventListener("change", upd);
    qa("[data-q]", pdp).forEach(function (b) { b.addEventListener("click", function () { qty = Math.max(1, Math.min(9, qty + +b.dataset.q)); upd(); }); });
    q("#add", pdp).addEventListener("click", function () { add(t.id, q('input[name="size"]:checked', pdp).value, qty); });
    qa(".thumbs button", pdp).forEach(function (b) {
      b.addEventListener("click", function () { qa(".thumbs button", pdp).forEach(function (x) { x.setAttribute("aria-current", x === b); }); var im = q(".main-ph img", pdp); im.src = "assets/img/" + b.dataset.img + ".webp"; im.removeAttribute("srcset"); im.alt = b.dataset.alt; });
    });
    upd();
  }

  /* ---------- subscription builder ---------- */
  var sb = q("#subscribe");
  if (sb) {
    var SUB = JSON.parse(q("#sub-data").textContent);
    var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var calc = function () {
      var teas = +sb.elements.teas.value, every = +sb.elements.every.value, mix = sb.elements.mix.value, gift = sb.elements.gift.checked;
      var base = teas * SUB.perTea, off = SUB.discount[every], box = Math.round(base * (1 - off / 100)), giftFee = gift ? SUB.gift : 0;
      q("#t-teas").textContent = teas + " × 50 g caddies"; q("#t-base").textContent = inr(base); q("#t-off").textContent = "−" + off + "%";
      q("#t-gift").textContent = gift ? inr(giftFee) : "—"; q("#t-tot").textContent = inr(box + giftFee);
      q("#t-per").textContent = "per box · every " + (every === 1 ? "month" : every + " months") + " · free shipping · skip or cancel any time";
      var out = "", m = new Date().getMonth();
      for (var i = 1; i <= 4; i++) {
        var mm = (m + i * every) % 12, s = seasonOf(mm + 1), fl = s > -1 ? FL[s].name : "Winter reserve";
        var pick = mix === "black" ? fl + " blacks" : mix === "wide" ? fl + " + a green or white" : fl + " picks";
        out += "<li><span>" + MONTHS[mm] + "</span><span>" + pick + "</span></li>";
      }
      q("#t-boxes").innerHTML = out;
      return { box: box + giftFee, teas: teas, every: every, mix: mix };
    };
    sb.addEventListener("change", calc);
    sb.addEventListener("submit", function (e) {
      e.preventDefault(); var r = calc();
      caddy = caddy.filter(function (l) { return !l.sub; });
      caddy.push({ sub: true, id: "sub", name: "Seasonal subscription", desc: r.teas + " teas every " + (r.every === 1 ? "month" : r.every + " months") + " · first box", price: r.box, qty: 1 });
      store("mh-caddy", caddy); render(); open(); toast("First box added to your caddy");
    });
    calc();
  }

  /* ---------- brewing timer ---------- */
  var bw = q("#brew");
  if (bw) {
    var B = JSON.parse(q("#brew-data").textContent), style = 0, cups = 1, left = 0, total = 0, timer = null, inf = 1;
    var C = 2 * Math.PI * 150, prog = q(".prog", bw), dial = q(".dial", bw);
    prog.style.strokeDasharray = C;
    var fmt = function (s) { return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); };
    var paint = function () { q(".time", bw).textContent = fmt(Math.ceil(left)); prog.style.strokeDashoffset = total ? C * (1 - (total - left) / total) : C; };
    var setStyle = function (i) {
      style = i; var b = B[i]; inf = 1; stop(); total = left = b.secs;
      qa(".styles button", bw).forEach(function (x, k) { x.setAttribute("aria-pressed", k === i); });
      q("#r-g").textContent = (b.g * cups).toFixed(1).replace(".0", "") + " g"; q("#r-ml").textContent = (200 * cups) + " ml"; q("#r-t").textContent = b.temp + "°C"; q("#r-time").textContent = fmt(b.secs);
      q(".state", bw).textContent = "Ready to steep"; q(".infusion", bw).textContent = b.tip; dial.classList.remove("done"); paint();
    };
    var stop = function () { clearInterval(timer); timer = null; dial.classList.remove("run"); q("#go").textContent = "Start"; };
    var tick = function () {
      left = Math.max(0, left - .25); paint();
      if (left <= 0) { stop(); dial.classList.add("done"); q(".state", bw).textContent = "Pour now"; d.title = "☕ Pour now · Mirik Hills"; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); q("#again").hidden = !B[style].more; }
    };
    q("#go").addEventListener("click", function () {
      if (timer) { stop(); q(".state", bw).textContent = "Paused"; return; }
      if (left <= 0) { left = total; dial.classList.remove("done"); }
      timer = setInterval(tick, 250); dial.classList.add("run"); q("#go").textContent = "Pause"; q(".state", bw).textContent = "Steeping · infusion " + inf;
    });
    q("#reset").addEventListener("click", function () { stop(); left = total; dial.classList.remove("done"); q(".state", bw).textContent = "Ready to steep"; d.title = q("title").textContent; paint(); });
    q("#again").addEventListener("click", function () { inf++; total = left = B[style].secs + B[style].more * (inf - 1); dial.classList.remove("done"); q("#again").hidden = true; q(".state", bw).textContent = "Infusion " + inf + " ready"; q("#r-time").textContent = fmt(total); paint(); });
    qa(".styles button", bw).forEach(function (b, i) { b.addEventListener("click", function () { setStyle(i); }); });
    qa("[data-cup]", bw).forEach(function (b) { b.addEventListener("click", function () { cups = Math.max(1, Math.min(6, cups + +b.dataset.cup)); q("#cups").textContent = cups; setStyle(style); }); });
    var pre = new URLSearchParams(location.search).get("tea"), idx = 0;
    if (pre && byId[pre]) B.forEach(function (b, i) { if (b.type === byId[pre].type) idx = i; });
    setStyle(idx);
  }

  /* ---------- estate: altitude zones + tour form ---------- */
  var zones = qa(".ridge .zone");
  zones.forEach(function (z, i) {
    var act = function () { zones.forEach(function (x, k) { x.setAttribute("aria-pressed", k === i); }); qa(".zone-info article").forEach(function (a, k) { a.classList.toggle("on", k === i); }); };
    z.addEventListener("click", act); z.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
  });
  var tf = q("#tour-form");
  if (tf) {
    var dt = tf.elements.date, tmr = new Date(); tmr.setDate(tmr.getDate() + 1); dt.min = tmr.toISOString().slice(0, 10);
    var cost = function () { var p = +tf.elements.type.selectedOptions[0].dataset.price, n = +tf.elements.people.value || 1; q("#tour-cost").textContent = inr(p * n) + " for " + n + (n > 1 ? " people" : " person") + ", paid at the estate"; };
    tf.addEventListener("input", cost); cost();
    tf.addEventListener("submit", function (e) {
      e.preventDefault(); var ok = true;
      [["name", function (v) { return v.trim().length > 1; }, "Please tell us your name."], ["phone", function (v) { return v.replace(/\D/g, "").length >= 10; }, "Enter a 10-digit mobile number."], ["date", function (v) { return !!v && v >= dt.min; }, "Choose a date from tomorrow onwards."]].forEach(function (r) {
        var f = tf.elements[r[0]], bad = !r[1](f.value); f.setAttribute("aria-invalid", bad); q("#" + r[0] + "-err").textContent = bad ? r[2] : ""; if (bad) ok = false;
      });
      if (new Date(dt.value).getDay() === 0) { q("#date-err").textContent = "The factory is closed on Sundays; please pick another day."; dt.setAttribute("aria-invalid", "true"); ok = false; }
      if (!ok) { q('[aria-invalid="true"]', tf).focus(); return; }
      var box = q("#tour-ok"); q("b", box).textContent = tf.elements.name.value.trim();
      q("span", box).textContent = tf.elements.type.selectedOptions[0].text.split(" · ")[0] + " on " + new Date(dt.value).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
      tf.hidden = true; box.hidden = false; box.focus();
    });
  }

  /* ---------- newsletter ---------- */
  qa(".letter form").forEach(function (f) {
    f.addEventListener("submit", function (e) { e.preventDefault(); var i = q("input", f); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) { toast("Please enter a valid email"); i.focus(); return; } f.insertAdjacentHTML("afterend", '<p class="ok" role="status">Thank you. This is a concept site, so no letters will be sent.</p>'); f.remove(); });
  });

  /* ---------- checkout ---------- */
  var co = q("#checkout");
  if (co) {
    var draw = function () {
      var sub = subtotal(), ship = co.elements.ship.value === "express" ? 180 : (sub >= FREE ? 0 : 90), wrap = co.elements.wrap.checked ? 120 : 0;
      q("#co-lines").innerHTML = caddy.length ? caddy.map(function (l, i) { return lineHtml(l, i, false); }).join("") : '<p class="none">Your caddy is empty. <a href="shop.html">Browse the teas</a>.</p>';
      q("#co-sub").textContent = inr(sub); q("#co-ship").textContent = ship ? inr(ship) : "Free"; q("#co-wrap").textContent = wrap ? inr(wrap) : "—"; q("#co-tot").textContent = inr(sub + ship + wrap);
      q("#std").textContent = sub >= FREE ? "Free" : inr(90);
      q("#place").disabled = !caddy.length;
    };
    co.addEventListener("change", draw);
    co.addEventListener("submit", function (e) {
      e.preventDefault(); if (!co.checkValidity()) { co.reportValidity(); return; }
      if (!/^[1-8][0-9]{5}$/.test(co.elements.pin.value.trim())) { co.elements.pin.setCustomValidity("Please enter a 6-digit PIN code."); co.reportValidity(); co.elements.pin.setCustomValidity(""); return; }
      var no = "MH-" + (1000 + Math.floor(subtotal()) % 9000), name = co.elements.fname.value.replace(/[<>&"]/g, "");
      caddy = []; store("mh-caddy", caddy); render();
      q("main").innerHTML = '<section class="placed" role="status"><p class="small-caps">Order received</p><h1 tabindex="-1">Thank you, ' + name + '</h1><output>' + no + '</output><p>Your teas are packed within 48 hours of the order, in nitrogen-flushed caddies. On a real site you would now get an email with a UPI payment link or a cash-on-delivery confirmation.</p><p style="color:var(--muted)">This is a concept website: no order was placed and no payment was taken.</p><a class="btn" href="shop.html">Back to the teas</a></section>';
      window.scrollTo(0, 0); q(".placed h1").focus();
    });
    draw();
  }

  render();
})();
