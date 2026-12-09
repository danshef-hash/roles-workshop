
/* Role Atlas storage guard (v2026-12-09). Runs before every other script on the page.
   1. Own key prefix "ra:". Until this version the app used "promptlang:", shared with Prompt Lingo, which lives on the same
      address and still writes some keys there. The first run copies the old keys once; the old keys are left untouched.
   2. A second copy of every "ra:" key in IndexedDB, kept in step with each write. On boot, keys that were wiped, damaged
      or not saved in localStorage are written back from the second copy, and the page reloads once.
   3. A banner that stays when a localStorage write fails (the second copy keeps saving).
   4. DataGuard hooks (window.DG_APP) and one transfer code (window.RAX) that old versions of the app can also read. */
(function () {
  "use strict";
  var P = "ra:", OLD = "promptlang:", T = P + "__t", MIG = P + "__mig";
  var PL_ONLY = { done: 1 };                      /* Prompt Lingo's own key under the old prefix: never copied */
  var PL_LIVE = { done: 1, last: 1, theme: 1 };   /* old keys Prompt Lingo still writes: a restore limited to this app leaves them */
  var RAW = { "ra:last": 1 };                     /* values stored as plain text, not JSON */
  var RAS = window.RAS = { migrated: 0, restored: 0, lsFail: 0, idb: null, ready: false };
  var LS = null; try { LS = window.localStorage; } catch (e) { }
  var SS = null; try { SS = window.sessionStorage; } catch (e) { }
  var proto = window.Storage && Storage.prototype;
  if (!LS || !proto) return;
  var oSet = proto.setItem, oGet = proto.getItem, oRem = proto.removeItem, oClr = proto.clear;
  function g(k) { try { return oGet.call(LS, k); } catch (e) { return null; } }
  function s(k, v) { try { oSet.call(LS, k, v); return true; } catch (e) { return false; } }
  function mine(k) { return typeof k === "string" && k.indexOf(P) === 0; }
  function keys() { var a = []; try { for (var i = 0; i < LS.length; i++) a.push(LS.key(i)); } catch (e) { } return a; }
  function damaged(k, v) { if (v == null || RAW[k]) return false; try { JSON.parse(v); return false; } catch (e) { return true; } }

  /* ---------- 1. one-time move from the shared prefix ---------- */
  if (g(MIG) === null) {
    var moved = 0, ok = true;
    keys().forEach(function (k) {
      if (!k || k.indexOf(OLD) !== 0) return;
      var r = k.slice(OLD.length);
      if (!r || PL_ONLY[r] || g(P + r) !== null) return;
      var v = g(k); if (v === null) return;
      if (s(P + r, v)) moved++; else ok = false;
    });
    if (ok) s(MIG, JSON.stringify({ t: Date.now(), n: moved, from: OLD }));
    if (moved) s(T, String(Date.now()));
    RAS.migrated = moved;
  }

  /* ---------- 2. every "ra:" key in memory, kept in step with every write ---------- */
  var MAP = {};
  keys().forEach(function (k) { if (mine(k) && k !== T) MAP[k] = g(k); });
  var BOOT = {}; for (var k0 in MAP) BOOT[k0] = MAP[k0];
  var bootT = +g(T) || 0, lastT = bootT, dirty = false, timer = null, db = null;
  function touch() { lastT = Date.now(); s(T, String(lastT)); }
  proto.setItem = function (k, v) {
    if (this !== LS || !mine(String(k))) return oSet.apply(this, arguments);
    k = String(k); v = String(v);
    if (k === T) { touch(); return; }              /* the write time is always set here, never taken from outside */
    var err = null;
    try { oSet.call(this, k, v); } catch (e) { err = e; }
    MAP[k] = v;
    if (err) { lastT = Date.now(); failed(); } else touch();
    later();
    if (err) throw err;                            /* the app keeps its own error handling */
  };
  proto.removeItem = function (k) {
    if (this !== LS || !mine(String(k))) return oRem.apply(this, arguments);
    k = String(k); oRem.call(this, k);
    if (k !== T) { delete MAP[k]; touch(); later(); }
  };
  proto.clear = function () {
    if (this !== LS) return oClr.apply(this, arguments);
    oClr.call(this); MAP = {}; touch(); later();
  };

  /* ---------- the second copy ---------- */
  var DBN = "role-atlas", STN = "copy";
  function openDB() {
    return new Promise(function (res) {
      try {
        var r = indexedDB.open(DBN, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore(STN); };
        r.onsuccess = function () { db = r.result; res(db); };
        r.onerror = r.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function readCopy() {
    return openDB().then(function (d) {
      if (!d) return null;
      return new Promise(function (res) {
        try { var q = d.transaction(STN).objectStore(STN).get("snap"); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }
        catch (e) { res(null); }
      });
    });
  }
  function flush() {
    timer = null;
    if (!RAS.ready || !db) return;
    dirty = false;
    var o = { v: 1, t: lastT, keys: {} };
    for (var k in MAP) o.keys[k] = MAP[k];
    try {
      var tx = db.transaction(STN, "readwrite"); tx.objectStore(STN).put(o, "snap");
      tx.oncomplete = function () { RAS.idb = { t: o.t, n: Object.keys(o.keys).length }; };
      tx.onerror = tx.onabort = function () { RAS.idb = null; };
    } catch (e) { RAS.idb = null; }
  }
  function later() { dirty = true; if (RAS.ready && !timer) timer = setTimeout(flush, 300); }
  addEventListener("pagehide", function () { if (dirty) flush(); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && dirty) flush(); });

  /* on boot: write back what localStorage lost, then keep the copy in step */
  function start() { if (RAS.ready) return; RAS.ready = true; flush(); }
  var guard = setTimeout(start, 4000);            /* a stuck IndexedDB never holds the app */
  readCopy().then(function (snap) {
    clearTimeout(guard);
    if (RAS.ready) return;
    var ck = snap && snap.keys, ct = snap ? +snap.t || 0 : 0, fix = {}, n = 0;
    if (ck) {
      if (ct > bootT) { for (var k in ck) if (BOOT[k] !== ck[k] && !damaged(k, ck[k])) fix[k] = ck[k]; }
      for (var j in BOOT) if (damaged(j, BOOT[j]) && ck[j] != null && !damaged(j, ck[j])) fix[j] = ck[j];
    }
    for (var f in fix) n++;
    var once = false; try { once = SS && SS.getItem("ra-restored-once") === "1"; } catch (e) { }
    if (n && !once) {
      var all = true;
      for (var w in fix) if (!s(w, fix[w])) { all = false; break; }
      try { SS.setItem("ra-restored-once", "1"); } catch (e) { }
      if (all) {
        s(T, String(Math.max(ct, bootT)));
        try { SS.setItem("ra-restored-n", String(n)); } catch (e) { }
        RAS.ready = true;                          /* stop the copy here: the reload starts clean */
        try { proto.setItem = function () { }; proto.removeItem = function () { }; } catch (e) { }
        location.reload();
        return;
      }
    }
    if (n) {                                       /* localStorage cannot take them now: the copy keeps the newer values */
      for (var v in fix) if (MAP[v] === BOOT[v]) MAP[v] = fix[v];
      lastT = Math.max(lastT, ct); failed();
    }
    start();
  }, function () { clearTimeout(guard); start(); });

  /* ---------- 3. messages ---------- */
  function onBody(fn) { if (document.body) fn(); else document.addEventListener("DOMContentLoaded", fn); }
  function note(id, cls, html, keep) {
    onBody(function () {
      var el = document.getElementById(id);
      if (!el) { el = document.createElement("div"); el.id = id; el.className = "ra-note " + cls; el.setAttribute("role", cls === "warn" ? "alert" : "status"); document.body.appendChild(el); }
      el.innerHTML = html + '<button type="button" class="ra-x" data-rax>הבנתי</button>';
      el.addEventListener("click", function (e) { if (e.target.closest("[data-rax]")) el.remove(); });
      if (!keep) setTimeout(function () { if (el.parentNode) el.remove(); }, 9000);
    });
  }
  function failed() {
    if (RAS.lsFail) return;
    RAS.lsFail = Date.now();
    note("raWarn", "warn", "<b>השמירה הרגילה לא הצליחה</b><p>כנראה נגמר המקום שהדפדפן נותן לאתר הזה. ההתקדמות עדיין נשמרת בעותק השני, ותחזור ממנו בפתיחה הבאה. כדאי לשמור קובץ גיבוי.</p><button type=\"button\" class=\"ra-b\" data-dgopen>גיבוי לקובץ</button>", true);
  }
  try {
    var rn = SS && SS.getItem("ra-restored-n");
    if (rn) {
      SS.removeItem("ra-restored-n");
      RAS.restored = +rn;
      note("raOk", "ok", "<b>ההתקדמות שוחזרה מהעותק השני</b><p>חלק מהנתונים לא היו בשמירה הרגילה, והם הוחזרו.</p>", false);
    }
  } catch (e) { }
  RAS.status = function () {
    if (!("indexedDB" in window)) return "ההתקדמות נשמרת בעותק אחד במכשיר. כדאי לגבות לקובץ.";
    if (RAS.lsFail) return "השמירה הרגילה לא הצליחה. ההתקדמות נשמרת בעותק השני.";
    return "ההתקדמות נשמרת במכשיר הזה בשני עותקים.";
  };

  /* ---------- 4. backup file and transfer code ---------- */
  function fromOld(src) {     /* old-format keys (prefix "promptlang:") → this app's keys */
    var out = {};
    for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k) && typeof src[k] === "string" && k.indexOf(OLD) === 0) {
      var r = k.slice(OLD.length); if (r && !PL_ONLY[r] && r !== "theme" && r !== "cloud") out[P + r] = src[k];
    }
    return out;
  }
  window.DG_APP = {
    name: "סדנת התפקידים",
    owns: function (k) { return mine(k) || (typeof k === "string" && k.indexOf(OLD) === 0 && !PL_LIVE[k.slice(OLD.length)]); },
    /* a file made before this version has only old keys: they become this app's keys before the reload */
    restore: function (p) {
      var ks = p && p.keys || {}, has = false;
      for (var k in ks) if (mine(k)) { has = true; break; }
      if (!has) { var m = fromOld(ks); for (var n in m) try { LS.setItem(n, m[n]); } catch (e) { } }
      return true;
    }
  };
  /* one code for moving progress to the copy of the app inside Claude and back. It uses the old key names, so a version
     from before the move can read it too; codes from older versions (RW1 and ROLES1) still work here. */
  window.RAX = {
    code: function () {
      var o = {};
      for (var k in MAP) if (k !== MIG && k !== P + "cloud" && k !== P + "theme") o[OLD + k.slice(P.length)] = MAP[k];
      return "RW1:" + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    },
    load: function (text) {
      text = String(text || "").trim();
      var data, m = {};
      try {
        if (text.indexOf("RW1:") === 0) {
          data = JSON.parse(decodeURIComponent(escape(atob(text.slice(4)))));
          m = fromOld(data);
          for (var k in data) if (mine(k) && typeof data[k] === "string" && k !== T && k !== MIG) m[k] = data[k];
        } else if (text.indexOf("ROLES1:") === 0) {
          data = JSON.parse(decodeURIComponent(escape(atob(text.slice(7)))));
          for (var r in data) if (typeof data[r] === "string" && /^\w+$/.test(r)) { JSON.parse(data[r]); m[P + r] = data[r]; }
        } else return { ok: false, msg: "זה לא נראה כמו קוד גיבוי. הקוד מתחיל ב-RW1 או ב-ROLES1." };
      } catch (e) { return { ok: false, msg: "הקוד פגום או חתוך. העתיקו אותו שוב." }; }
      var n = 0;
      for (var w in m) { if (damaged(w, m[w])) continue; try { LS.setItem(w, m[w]); n++; } catch (e) { return { ok: false, msg: "לא הצלחתי לשמור. אולי אין מספיק מקום." }; } }
      return n ? { ok: true, n: n } : { ok: false, msg: "בקוד לא היו נתונים של סדנת התפקידים." };
    }
  };
})();
