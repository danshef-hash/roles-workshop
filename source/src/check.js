/* The monthly check (phase 2): once a calendar month, recall the English names of 20 roles you have met, with no
   hints and no right-or-wrong until the end.
   - Opens when you have met at least MIN_MET roles. Half of the roles come from those you recall (level 2+), to see
     that they stayed; half from those you only recognise. If you met fewer than 20, all of them.
   - Each item shows only what the role does, in Hebrew. You build the English name from its parts (the arena's
     tiles, with parts that do not belong), or tap "don't know". Nothing says if you were right.
   - At the end: the score, the right names, earlier months. A role you got wrong goes back to "recognises": its
     "who does this?" card is marked "English did not come" and is due today, so the daily review brings it back;
     a role that recalled only through the arena needs the next month's check or the review.
   Saved: ra:check = { v: 1, m: { "2026-12": { ids: [...], ans: [1, 0, null ...], t: started, fin: finished } },
                       later: day the home banner was put off }. */
(function() {
  "use strict";
  var O = document.getElementById("mc");
  if (!O || !window.ROLES || !window.MASTERY) return;
  var BODY = O.querySelector(".mc-body"),
    NUM = O.querySelector(".mc-n"),
    CARD = document.getElementById("mcCard"),
    HTML = document.documentElement,
    SIZE = 20,
    MIN_MET = 10,
    BY = {},
    MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"],
    q = null;   /* the item on screen: { i, tiles, sel } */
  ROLES.forEach(function(r) { BY[r.id] = r; });

  function today() {
    return Math.floor((Date.now() - 6e4 * new Date().getTimezoneOffset()) / 864e5);
  }

  function monthKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1);
  }

  function monthName(k) {
    return MONTHS[+k.slice(5) - 1] || k;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function prim(r) {
    return r.en.split("·")[0].trim();
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  /* ---------- saved state ---------- */
  function load() {
    var v = null;
    try {
      v = JSON.parse(localStorage.getItem("ra:check"));
    } catch (e) {}
    if (!v || typeof v !== "object") v = {};
    if (!v.m || typeof v.m !== "object") v.m = {};
    v.v = 1;
    return v;
  }
  var S = load();

  function save() {
    try {
      localStorage.setItem("ra:check", JSON.stringify(S));
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("masterychange"));
  }

  function cur() {
    var e = S.m[monthKey()];
    return e && Array.isArray(e.ids) && Array.isArray(e.ans) ? e : null;
  }

  function finished() {   /* finished months, newest first */
    return Object.keys(S.m).filter(function(k) { return S.m[k] && S.m[k].fin; }).sort().reverse();
  }

  function score(e) {
    return e.ans.filter(function(a) { return a === 1; }).length;
  }

  /* ---------- who is in this month's check ---------- */
  function metCount() {
    var lv = MASTERY.all(), n = 0;
    for (var k in lv) if (lv[k] >= 1) n++;
    return n;
  }

  function pick() {
    var lv = MASTERY.all(), hi = [], lo = [];
    ROLES.forEach(function(r) {
      if (!window.__nameTiles || !window.__nameTiles(r.id)) return;
      if (lv[r.id] >= 2) hi.push(r.id);
      else if (lv[r.id] === 1) lo.push(r.id);
    });
    shuffle(hi);
    shuffle(lo);
    var half = SIZE / 2, a = hi.slice(0, half), b = lo.slice(0, half);
    var rest = hi.slice(half).concat(lo.slice(half));
    shuffle(rest);
    var ids = a.concat(b, rest).slice(0, SIZE);
    return shuffle(ids);
  }

  /* ---------- state for home and the practice tab ---------- */
  function status() {
    var e = cur();
    if (e && e.fin) return "done";
    if (e) return "going";
    return metCount() >= MIN_MET ? "ready" : "locked";
  }

  function banner() {
    var st = status();
    if ((st !== "ready" && st !== "going") || S.later === today()) return "";
    var e = cur(), left = e ? e.ans.filter(function(a) { return a == null; }).length : Math.min(SIZE, metCount());
    return '<div class="mc-ban"><p><b>' + (st === "going" ? "הבדיקה של " + monthName(monthKey()) + " באמצע" : "הבדיקה של " + monthName(monthKey()) + " מחכה") + "</b><span>" + left + " שמות באנגלית, בלי רמזים · כ-" + Math.max(2, Math.round(left / 4)) + ' דקות</span></p><div><button class="go" data-mc="go">' + (st === "going" ? "להמשיך" : "להתחיל") + '</button><button class="abtn" data-mc="later">אחר כך</button></div></div>';
  }

  function card() {
    if (!CARD) return;
    var st = status(), e = cur(), past = finished(), h = '<div class="mc-c"><div class="mc-c-h"><h3>הבדיקה החודשית</h3>';
    if (st === "locked") h += '<span>נפתחת אחרי ' + MIN_MET + " תפקידים</span></div><p>שליפה של שמות באנגלית, פעם בחודש, בלי רמזים ובלי משוב עד הסוף. עכשיו פגשתם " + metCount() + " תפקידים.</p>";
    else if (st === "done") h += '<span class="ok">' + score(e) + " מתוך " + e.ids.length + "</span></div><p>הבדיקה של " + monthName(monthKey()) + " נעשתה. הבאה ב-1 ל" + monthName(monthKey(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1))) + ".</p>";
    else h += "<span>" + monthName(monthKey()) + "</span></div><p>" + (st === "going" ? "התחלתם ועוד לא סיימתם. אפשר להמשיך מאיפה שעצרתם." : "20 שמות באנגלית מתפקידים שפגשתם. בלי רמזים, ובלי לדעת מה נכון עד הסוף.") + '</p><button class="go" data-mc="go">' + (st === "going" ? "להמשיך את הבדיקה" : "להתחיל את הבדיקה") + "</button>";
    if (past.length) h += '<button class="abtn mc-hist" data-mc="hist">התוצאות שלי (' + past.length + ")</button>";
    CARD.innerHTML = h + "</div>";
  }

  function changed() {
    card();
    document.dispatchEvent(new CustomEvent("dailychange"));
  }

  /* ---------- the check ---------- */
  function open() {
    var e = cur();
    if (e && e.fin) return results(monthKey());
    if (!e) {
      if (metCount() < MIN_MET) return;
      var ids = pick();
      e = S.m[monthKey()] = { ids: ids, ans: ids.map(function() { return null; }), t: Date.now() };
      save();
    }
    O.hidden = false;
    HTML.classList.add("mc-lock");
    next();
  }

  function close() {
    O.hidden = true;
    HTML.classList.remove("mc-lock");
    NUM.textContent = "";
    q = null;
    changed();
  }

  function next() {
    var e = cur();
    if (!e) return close();
    var i = e.ans.indexOf(null);
    if (i < 0) return finish();
    var r = BY[e.ids[i]], t = r && window.__nameTiles ? window.__nameTiles(r.id) : null;
    if (!t) {   /* a role that no longer exists: it does not count */
      e.ids.splice(i, 1);
      e.ans.splice(i, 1);
      save();
      return next();
    }
    var all = t.target.map(function(x, k) { return { t: x.t, sp: x.sp, k: k }; }).concat(t.extra.map(function(x, k) { return { t: x.t, sp: x.sp, k: "x" + k }; }));
    q = { i: i, r: r, target: t.target, tiles: shuffle(all), sel: [] };
    NUM.textContent = (i + 1) + " / " + e.ids.length;
    BODY.innerHTML = '<p class="mc-k">איך קוראים באנגלית למי ש…</p><p class="mc-does">' + esc(r.does) + '</p><div class="mc-slots gy-slots" dir="ltr" aria-live="polite"></div><div class="mc-tiles gy-pool" dir="ltr">' + q.tiles.map(function(x, k) {
      return '<button class="gy-tile" data-mct="' + k + '" lang="en">' + esc(x.t) + "</button>";
    }).join("") + '</div><div class="mc-act"><button class="go mc-ok" data-mc="ok" disabled>לשמור ולהמשיך</button><div><button class="abtn" data-mc="clear">ניקוי</button><button class="abtn" data-mc="dunno">לא יודע/ת</button></div></div><p class="mc-note">אין כאן רמזים, ולא תראו מה נכון עד הסוף.</p>';
    slots();
  }

  function slots() {
    var el = BODY.querySelector(".mc-slots"), h = "";
    for (var i = 0; i < q.target.length; i++) {
      var s = q.sel[i];
      h += s != null ? '<button class="gy-slot on' + (i && q.tiles[s].sp ? " sp" : "") + '" data-mcs="' + i + '" lang="en">' + esc(q.tiles[s].t) + "</button>" : '<span class="gy-slot' + (i && q.target[i].sp ? " sp" : "") + '"></span>';
    }
    el.innerHTML = h;
    Array.prototype.forEach.call(BODY.querySelectorAll("[data-mct]"), function(b) {
      b.disabled = q.sel.indexOf(+b.dataset.mct) >= 0;
    });
    var full = q.sel.length === q.target.length && q.sel.every(function(x) { return x != null; });
    BODY.querySelector(".mc-ok").disabled = !full;
  }

  function answer(ok) {
    var e = cur();
    if (!e || !q) return;
    e.ans[q.i] = ok ? 1 : 0;
    save();
    next();
  }

  function right() {
    return q.sel.map(function(s) { return q.tiles[s].t.toLowerCase(); }).join("|") === q.target.map(function(x) { return x.t.toLowerCase(); }).join("|");
  }

  /* the end: score, right names, and what it means for the levels */
  function finish() {
    var e = cur();
    if (!e) return close();
    e.fin = Date.now();
    var wrong = e.ids.filter(function(id, k) { return e.ans[k] !== 1; });
    demote(wrong);
    save();
    results(monthKey(), true);
  }

  /* roles that did not come: their "who does this?" card says the English name did not come, and is due today */
  function demote(ids) {
    if (!ids.length) return;
    var srs;
    try {
      srs = JSON.parse(localStorage.getItem("ra:srs")) || {};
    } catch (e) {
      return;
    }
    var t = today(), n = 0;
    ids.forEach(function(id) {
      var c = srs[id + ":a"];
      if (c && typeof c === "object") {
        c.en = 0;
        if (!(c.due <= t)) c.due = t;
        n++;
      }
    });
    if (!n) return;
    try {
      localStorage.setItem("ra:srs", JSON.stringify(srs));
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("syncload"));   /* the review and the levels read their data again */
  }

  function results(k, justNow) {
    var e = S.m[k];
    if (!e || !e.fin) return;
    O.hidden = false;
    HTML.classList.add("mc-lock");
    NUM.textContent = "";
    q = null;
    var sc = score(e), n = e.ids.length, past = finished().filter(function(x) { return x !== k; }).slice(0, 5);
    BODY.innerHTML = '<div class="mc-end"><p class="mc-k">' + (justNow ? "סיימתם את הבדיקה של " : "הבדיקה של ") + monthName(k) + '</p><p class="mc-big"><b>' + sc + "</b><span>מתוך " + n + "<br>שמות באנגלית עלו</span></p>" +
      (past.length ? '<div class="mc-past">' + past.map(function(x) { var p = S.m[x]; return "<span>" + monthName(x) + ": <b>" + score(p) + "/" + p.ids.length + "</b></span>"; }).join("") + "</div>" : "") +
      '<p class="mc-d">תפקיד שהיה ברמה "שולף" ולא עלה כאן חוזר ל"מזהה", ומופיע בחזרה הקרובה. כשהשם באנגלית יעלה לכם שם, הוא חוזר ל"שולף".</p>' +
      '<ol class="mc-list">' + e.ids.map(function(id, x) {
        var r = BY[id];
        return r ? '<li class="' + (e.ans[x] === 1 ? "ok" : "no") + '"><i aria-label="' + (e.ans[x] === 1 ? "עלה" : "לא עלה") + '">' + (e.ans[x] === 1 ? "✓" : "✗") + '</i><span><b lang="en" dir="ltr">' + esc(prim(r)) + "</b><small>" + esc(r.he) + "</small></span></li>" : "";
      }).join("") + '</ol><button class="go" data-mc="close">סיום</button></div>';
    O.querySelector(".gx-scroll").scrollTop = 0;
    changed();
  }

  function history() {
    var past = finished();
    if (!past.length) return;
    results(past[0]);
  }

  /* ---------- taps ---------- */
  document.addEventListener("click", function(ev) {
    var t = ev.target.closest ? ev.target.closest("[data-mc],[data-mct],[data-mcs],.mc-x") : null;
    if (!t) return;
    ev.preventDefault();
    if (t.matches(".mc-x")) return close();
    if (t.hasAttribute("data-mct") && q) {
      var k = +t.dataset.mct, i = q.sel.indexOf(undefined);
      if (q.sel.indexOf(k) >= 0) return;
      if (i < 0) i = q.sel.length;
      if (i >= q.target.length) return;
      q.sel[i] = k;
      return slots();
    }
    if (t.hasAttribute("data-mcs") && q) {
      q.sel[+t.dataset.mcs] = undefined;
      while (q.sel.length && q.sel[q.sel.length - 1] === undefined) q.sel.pop();
      return slots();
    }
    var a = t.getAttribute("data-mc");
    if (a === "go") return open();
    if (a === "later") { S.later = today(); save(); return changed(); }
    if (a === "hist") return history();
    if (a === "close") return close();
    if (!q) return;
    if (a === "clear") { q.sel = []; return slots(); }
    if (a === "dunno") return answer(false);
    if (a === "ok" && !t.disabled) return answer(right());
  }, true);
  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && !O.hidden && !document.querySelector("#rview:not([hidden]),#sheet:not([hidden])")) close();
  });
  ["srschange", "learnedchange", "syncload", "gxend", "focuschange"].forEach(function(n) {
    document.addEventListener(n, function() { if (O.hidden) card(); });
  });

  window.MCHECK = { banner: banner, status: status, open: open, state: function() { return S; }, SIZE: SIZE, MIN_MET: MIN_MET };
  changed();
})();
