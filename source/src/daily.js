/* The daily workout (phase 2): one button that runs the day's practice as one flow, in this order:
     1 review  the review cards that are due, and new cards for roles met before today (app.js, #srs)
     2 names   the names waiting for the "tip of the tongue" check (the "tip" boost, in #gx)
     3 new     today's station in the role journey (journey.js, #jrn)
   A part with nothing to do is skipped. The flow runs in its own layer (#dw): the review is moved into it while it
   runs, and the boost and the journey open on top of it, each ending with a button that comes back. Then a summary
   of what moved today.
   Saved: ra:daily = { d: day number, start: [new, recognises, recalls, uses] at the first open of the day,
                       started: day the workout was opened, rev: day a review round was finished,
                       names: day the names part was done, fin: day the summary was seen }. */
(function() {
  "use strict";
  var O = document.getElementById("dw");
  if (!O || !window.ROLES || !window.MASTERY) return;
  var BODY = O.querySelector(".dw-body"),
    STEPS = O.querySelector(".dw-steps"),
    CARD = document.getElementById("dwCard"),
    MORE = document.getElementById("prMore"),
    SRS = document.getElementById("srs"),
    SRS_HOME = SRS ? SRS.parentNode : null,
    HTML = document.documentElement,
    active = false,
    part = null;

  function today() {
    return Math.floor((Date.now() - 6e4 * new Date().getTimezoneOffset()) / 864e5);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- saved state ---------- */
  function load() {
    var v = null;
    try {
      v = JSON.parse(localStorage.getItem("ra:daily"));
    } catch (e) {}
    if (!v || typeof v !== "object" || v.d !== today()) v = { d: today() };
    if (!Array.isArray(v.start) || v.start.length !== 4) v.start = MASTERY.counts();
    return v;
  }
  var S = load();
  /* until the workout is opened, the day's starting point follows the saved progress (a restore or a sync can change it) */
  function restart() {
    if (S.started !== today()) S.start = MASTERY.counts();
  }
  restart();

  function save() {
    try {
      localStorage.setItem("ra:daily", JSON.stringify(S));
    } catch (e) {}
  }

  function fresh() {   /* a new day while the app stayed open */
    if (S.d !== today()) {
      S = load();
      save();
    }
  }

  /* ---------- the three parts ---------- */
  function info() {
    fresh();
    var c = window.__srsCounts ? window.__srsCounts() : { due: 0, nw: 0 },
      tip = window.__tipCount ? window.__tipCount() : 0,
      jr = window.__JR,
      jrDone = jr ? !!jr.doneToday() : true,
      size = jr && jr.state ? jr.state().n || 3 : 3;
    return {
      review: { todo: c.due + c.nw, done: S.rev === today(), min: Math.max(1, Math.round((c.due + c.nw) * .3)) },
      names: { todo: S.names === today() ? 0 : tip, done: S.names === today(), min: 2 },
      "new": { todo: jrDone ? 0 : size, done: jrDone, min: Math.max(2, size * 2) }
    };
  }
  var PARTS = [
    { k: "review", n: "חזרה", icon: "🔁",
      d: function(x) { return x.todo ? x.todo + (x.todo === 1 ? " כרטיס מחכה" : " כרטיסים מחכים") : "אין כרטיסים שמחכים"; } },
    { k: "names", n: "שמות שלא עלו", icon: "💡",
      d: function(x) { return x.todo ? (x.todo === 1 ? "שם אחד מחכה לבדיקה" : x.todo + " שמות מחכים לבדיקה") : S.names === today() ? "נבדקו היום" : "אין שמות שמחכים"; } },
    { k: "new", n: "תפקידים חדשים", icon: "✨",
      d: function(x) { return x.todo ? "תחנה במסע: " + x.todo + " תפקידים" : "התחנה של היום הושלמה"; } }
  ];

  function nextPart(x, after) {
    var i = after ? PARTS.map(function(p) { return p.k; }).indexOf(after) + 1 : 0;
    for (; i < PARTS.length; i++)
      if (x[PARTS[i].k].todo) return PARTS[i].k;
    return null;
  }

  function minutes(x) {
    var m = 0;
    PARTS.forEach(function(p) { if (x[p.k].todo) m += x[p.k].min; });
    return m;
  }

  /* ---------- what home and the practice tab show ---------- */
  function stepsHTML(ht) {
    var x = info();
    return '<ol class="plan dw-plan">' + PARTS.map(function(p, i) {
      var done = !x[p.k].todo, mark = !done ? i + 1 : x[p.k].done ? "✓" : "–";
      return '<li><button class="step' + (done ? x[p.k].done ? " done" : " na" : "") + '" data-dw="' + p.k + '"><span class="ck">' + mark + '</span><span class="tx"><b>' + p.n + "</b><small>" + esc(p.d(x[p.k])) + "</small></span>" + (ht || "") + "</button></li>";
    }).join("") + "</ol>";
  }

  function hero() {
    var x = info(), m = minutes(x);
    if (!nextPart(x)) return '<p class="sky-done">סיימתם את האימון של היום. נתראה מחר.</p><button class="abtn sky-more" data-gx>בא לכם עוד? סבב מעורב של עשרה סיבובים</button>';
    return '<button class="go sky-go" data-dw=""><span>' + (S.started === today() ? "להמשיך את האימון של היום" : "האימון של היום") + "</span><b>כ-" + m + " דק׳</b></button>";
  }

  function card() {
    if (!CARD) return;
    var x = info(), m = minutes(x), nx = nextPart(x);
    CARD.innerHTML = '<div class="dw-c"><div class="dw-c-h"><h3>האימון של היום</h3>' + (nx ? "<span>כ-" + m + " דקות</span>" : '<span class="ok">הושלם ✓</span>') + "</div>" + stepsHTML('<span class="ht" aria-hidden="true">‹</span>') +
      (nx ? '<button class="go dw-go" data-dw="">' + (S.started === today() ? "להמשיך" : "להתחיל") + ": " + PARTS.filter(function(p) { return p.k === nx; })[0].n + "</button>" : '<p class="dw-c-done">סיימתם להיום. מה שתרצו לתרגל עוד נמצא ב"עוד דרכים לתרגל".</p>') + "</div>";
  }

  function changed() {
    card();
    document.dispatchEvent(new CustomEvent("dailychange"));
  }

  /* ---------- the flow ---------- */
  function paintSteps(cur) {
    var x = info();
    STEPS.innerHTML = PARTS.map(function(p) {
      var st = p.k === cur ? "cur" : x[p.k].todo ? "todo" : x[p.k].done ? "done" : "na";
      return '<li class="' + st + '"><i aria-hidden="true">' + (st === "done" ? "✓" : st === "na" ? "–" : p.icon) + "</i><span>" + p.n + "</span></li>";
    }).join("");
  }

  function lock(on) {
    HTML.classList.toggle("dw-lock", on);
  }

  function open(k) {
    fresh();
    active = true;
    S.started = today();
    save();
    O.hidden = false;
    lock(true);
    var x = info();
    var p = k && x[k] && x[k].todo ? k : nextPart(x);
    if (p) start(p);
    else summary();
  }

  function close() {
    srsBack();
    active = false;
    part = null;
    O.hidden = true;
    lock(false);
    changed();
  }

  function srsBack() {
    if (SRS && SRS_HOME && SRS.parentNode !== SRS_HOME) {
      SRS_HOME.appendChild(SRS);
      var h = SRS.querySelector(".srs-home");
      if (h) h.click();
    }
  }

  /* a screen between parts: what was done, what comes next */
  function between(done) {
    srsBack();
    var x = info(), nx = nextPart(x, done) || nextPart(x);
    if (!nx) return summary();
    part = null;
    paintSteps(nx);
    var p = PARTS.filter(function(q) { return q.k === nx; })[0];
    BODY.innerHTML = '<div class="dw-mid">' + (done ? '<p class="dw-ok">✓ סיימתם: ' + esc(PARTS.filter(function(q) { return q.k === done; })[0].n) + "</p>" : "") +
      '<p class="dw-k">' + p.icon + " החלק הבא</p><h2>" + p.n + '</h2><p class="dw-d">' + esc(p.d(x[nx])) + '</p><button class="go dw-start" data-dwgo="' + nx + '">להמשיך</button><button class="abtn dw-stop" data-dwstop>לסיים להיום</button></div>';
  }

  function start(k) {
    part = k;
    paintSteps(k);
    if (k === "review" && SRS) {
      BODY.innerHTML = "";
      BODY.appendChild(SRS);
      var st = SRS.querySelector(".srs-start");
      if (st) st.click();
      else if (!SRS.querySelector(".srs-card")) between("review");   /* a review already under way just goes on */
    } else if (k === "names" && window.openBoost) {
      BODY.innerHTML = '<div class="dw-mid"><p class="dw-k">💡 שמות שלא עלו</p><p class="dw-d">הבדיקה פתוחה. אם יצאתם ממנה באמצע, אפשר לחזור אליה.</p><button class="go" data-dwgo="names">לחזור לבדיקה</button><button class="abtn" data-dwskip="names">לדלג לחלק הבא</button></div>';
      window.openBoost("tip", "all");
    } else if (k === "new" && window.__JR) {
      BODY.innerHTML = '<div class="dw-mid"><p class="dw-k">✨ תפקידים חדשים</p><p class="dw-d">התחנה במסע פתוחה. אם יצאתם ממנה באמצע, אפשר לחזור אליה.</p><button class="go" data-dwgo="new">לחזור לתחנה</button><button class="abtn" data-dwskip="new">לסיים להיום</button></div>';
      window.__JR.open("go");
    } else between(k);
  }

  function summary() {
    srsBack();
    part = null;
    paintSteps(null);
    var now = MASTERY.counts(), was = S.start, rows = [3, 2, 1].map(function(lv) {
      var d = now[lv] - (was[lv] || 0), L = MASTERY.LV[lv];
      return '<div class="dw-row"><span>' + L.n + "</span><b>" + now[lv] + "</b>" + (d ? '<em class="' + (d > 0 ? "up" : "down") + '">' + (d > 0 ? "+" : "") + d + "</em>" : "<em></em>") + "</div>";
    }).join(""), up = now[2] + now[3] - (was[2] || 0) - (was[3] || 0);
    S.fin = today();
    save();
    BODY.innerHTML = '<div class="dw-end"><h2>האימון של היום הושלם</h2><p class="dw-big"><b>' + (now[2] + now[3]) + "</b><span>מתוך " + ROLES.length + " תפקידים<br>שאני שולף באנגלית</span></p>" +
      '<p class="dw-d">' + (up > 0 ? "היום נוספו " + up + (up === 1 ? " תפקיד" : " תפקידים") + ' שאתם שולפים באנגלית.' : "כל חזרה מקרבת תפקידים לרמה הבאה.") + "</p>" +
      '<div class="dw-rows">' + rows + '</div><button class="go" data-dwstop>סיום</button></div>';
    changed();
  }

  /* ---------- the parts tell when they are done ---------- */
  document.addEventListener("srsdone", function() {
    S.rev = today();
    save();
    if (!active || part !== "review" || !SRS) return changed();
    var x = info(), nx = nextPart(x, "review");
    SRS.insertAdjacentHTML("beforeend", '<div class="dw-next"><button class="go" data-dwnext="review">' + (nx ? "להמשיך באימון: " + PARTS.filter(function(p) { return p.k === nx; })[0].n : "לסיכום האימון") + "</button></div>");
  });
  document.addEventListener("boostend", function(e) {
    if (e.detail && e.detail.k === "tip") {
      S.names = today();
      save();
      if (active && part === "names") {
        var end = document.querySelector("#gx .gx-endb"), nx = nextPart(info(), "names");
        if (end) end.insertAdjacentHTML("afterbegin", '<button class="go dw-cont" data-dwback="names">' + (nx ? "להמשיך באימון" : "לסיכום האימון") + "</button>");
      }
      changed();
    }
  });
  document.addEventListener("jrdone", function() {
    if (active && part === "new") {
      var end = document.querySelector("#jrn .jr-end");
      if (end) end.insertAdjacentHTML("beforeend", '<button class="go dw-cont" data-dwback="new">לסיכום האימון</button>');
    }
    changed();
  });

  /* when the boost or the journey closes on its own, come back to the right screen */
  function watch(id, k) {
    var el = document.getElementById(id);
    if (!el || !window.MutationObserver) return;
    new MutationObserver(function() {
      if (el.hidden && active && part === k) between(info()[k].todo ? null : k);
    }).observe(el, { attributes: true, attributeFilter: ["hidden"] });
  }
  watch("gx", "names");
  watch("jrn", "new");

  /* ---------- taps ---------- */
  document.addEventListener("click", function(e) {
    var t = e.target.closest ? e.target.closest("[data-dw],[data-dwgo],[data-dwnext],[data-dwback],[data-dwskip],[data-dwstop],.dw-x") : null;
    if (t) {
      e.preventDefault();
      if (t.matches(".dw-x") || t.hasAttribute("data-dwstop")) return close();
      if (t.hasAttribute("data-dw")) return open(t.getAttribute("data-dw"));
      if (t.hasAttribute("data-dwgo")) return start(t.getAttribute("data-dwgo"));
      if (t.hasAttribute("data-dwnext")) return between(t.getAttribute("data-dwnext"));
      if (t.hasAttribute("data-dwskip")) {
        var k = t.getAttribute("data-dwskip");
        if (k === "names") S.names = today(), save();
        return k === "new" ? summary() : between(k);
      }
      if (t.hasAttribute("data-dwback")) {
        var b = t.getAttribute("data-dwback");
        part = null;   /* the layer closing below must not bring back the "open again" screen */
        if (b === "names") {
          var d = document.querySelector("#gx .bs-done");
          if (d) d.click();
          between("names");
        } else {
          var jx = document.querySelector("#jrn .jr-x");
          if (jx) jx.click();
          summary();
        }
      }
      return;
    }
    /* free practice lives in "more ways to practise": open it when a button goes to one of its tabs */
    var pm = e.target.closest ? e.target.closest("[data-go='prac'][data-pm]") : null;
    if (pm && MORE) MORE.open = true;
  }, true);
  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && !O.hidden && active && !document.querySelector("#gx:not([hidden]),#jrn:not([hidden]),#rview:not([hidden]),#sheet:not([hidden])")) close();
  });

  /* the counts change with every review, boost and station */
  ["srschange", "mxchange", "learnedchange", "syncload", "actchange", "focuschange"].forEach(function(n) {
    document.addEventListener(n, function() { if (!active) card(); });
  });

  document.addEventListener("syncload", function() {
    restart();
    save();
  });
  var kept = null;
  try {
    kept = JSON.parse(localStorage.getItem("ra:daily"));
  } catch (e) {}
  if (!kept || kept.d !== S.d || JSON.stringify(kept.start) !== JSON.stringify(S.start)) save();
  window.DAILY = { hero: hero, steps: stepsHTML, open: open, info: info, state: function() { return S; } };
  changed();
})();
