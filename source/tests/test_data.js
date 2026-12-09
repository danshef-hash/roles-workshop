/* Content checks for Role Atlas (סדנת התפקידים). No dependencies.
   Run from the repository root:  node source/tests/test_data.js
   Loads the data files in the order source/build.py joins them (everything in the main script except app.js), then
   checks every role, every cross-reference, the names, and the numbers written in the README, the manifest and the
   page title. Exits with code 1 if any check fails.

   KNOWN lists content problems that are already known and are left for a later change. It is empty since phase 3
   (names and translations). Known problems are reported but do not fail. When one is fixed, remove it from KNOWN: a known problem that no
   longer happens fails the run, so the list stays true. */
"use strict";
var fs = require("fs"), vm = require("vm"), path = require("path");
var SOURCE = path.resolve(__dirname, ".."), SRC = path.join(SOURCE, "src"), REPO = path.resolve(SOURCE, "..");

var KNOWN = {
};

/* the card format: how many items each list has on every role */
var COUNTS = { std: 3, stdEn: 3, q: 3, qEn: 3, px: 3, pxEn: 3, proc: 4, t: 5, tx: 5, wh: 2, cf: 3 };
var STRINGS = ["id", "f", "he", "en", "does", "when", "not", "k", "ic", "s", "out", "def", "dEn", "dHe", "outEn", "anc", "exT", "ex0", "ex1", "dom"];
var LISTS = ["std", "stdEn", "q", "qEn", "px", "pxEn", "proc", "pre", "nx"];   /* lists of strings */
var PAIRS = { t: 2, wh: 2, enw: 2, tx: 2, cf: 3 };                     /* lists of tuples, and the tuple length */
var OPTIONAL = ["alt", "ab", "abx"];
var OPTIONAL_FLAGS = ["pers"];                                        /* 1 when present */

var fails = 0, passes = 0, known = {}, seenKnown = {};
function check(name, ok, info) {
  if (ok) { passes++; return; }
  if (KNOWN[name]) { seenKnown[name] = 1; return; }
  fails++; console.log("FAIL  " + name + (info ? "  " + info : ""));
}
function read(p) { return fs.readFileSync(p, "utf8"); }
function dups(a) { var c = {}; a.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); return Object.keys(c).filter(function (k) { return c[k] > 1; }); }
function nonEmpty(s) { return typeof s === "string" && s.trim().length > 0; }
function norm(s) { return String(s).toLowerCase().replace(/["'`׳״]/g, "").replace(/\s+/g, " ").trim(); }

/* ---------- every source file compiles on its own (a syntax error points at its file and line) ---------- */
var build = read(path.join(SOURCE, "build.py"));
fs.readdirSync(SRC).filter(function (f) { return /\.js$/.test(f); }).forEach(function (f) {
  var err = null;
  try { new vm.Script(read(path.join(SRC, f)), { filename: f }); } catch (e) { err = e; }
  check("syntax: " + f, !err, err && (err.stack || "").split("\n").slice(0, 3).join(" | "));
});

/* ---------- load the data ---------- */
var mainList = build.match(/"main": \[([\s\S]*?)\],\n/);
check("build.py has a main list", !!mainList);
var dataFiles = mainList[1].match(/"([^"]+\.js)"/g).map(function (s) { return s.slice(1, -1); }).filter(function (f) { return f !== "app.js"; });
var store = {};
var ctx = { console: console, Math: Math, Date: Date, JSON: JSON,
  localStorage: { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } } };
ctx.window = ctx;
vm.createContext(ctx);
dataFiles.forEach(function (f) { vm.runInContext(read(path.join(SRC, f)), ctx, { filename: f }); });
var R = ctx.ROLES, FAMS = ctx.FAMS, STAGES = ctx.STAGES, TEAMS = ctx.TEAMS, DOMAINS = ctx.DOMAINS;
var byId = {}; R.forEach(function (r) { byId[r.id] = r; });
function isRole(id) { return typeof id === "string" && Object.prototype.hasOwnProperty.call(byId, id); }
check("loading the data writes nothing to storage", Object.keys(store).length === 0, Object.keys(store).join(","));

/* ---------- every role has every field, in the right shape ---------- */
R.forEach(function (r, i) {
  var who = "role " + (r.id || i);
  STRINGS.forEach(function (k) { check(who + ": " + k + " is a non-empty string", nonEmpty(r[k])); });
  check(who + ": exEn is true or false", typeof r.exEn === "boolean");
  LISTS.forEach(function (k) { check(who + ": " + k + " is a list of non-empty strings", Array.isArray(r[k]) && r[k].every(nonEmpty)); });
  Object.keys(PAIRS).forEach(function (k) {
    check(who + ": " + k + " is a list of " + PAIRS[k] + "-part entries", Array.isArray(r[k]) && r[k].length > 0 &&
      r[k].every(function (x) { return Array.isArray(x) && x.length === PAIRS[k] && x.every(nonEmpty); }));
  });
  Object.keys(COUNTS).forEach(function (k) { check(who + ": " + k + " has " + COUNTS[k] + " items", Array.isArray(r[k]) && r[k].length === COUNTS[k], r[k] && r[k].length); });
  OPTIONAL.forEach(function (k) { check(who + ": " + k + " is text when present", r[k] === undefined || typeof r[k] === "string"); });
  OPTIONAL_FLAGS.forEach(function (k) { check(who + ": " + k + " is 1 when present", r[k] === undefined || r[k] === 1); });
  check(who + ": alt and ab are not empty when present", (r.alt === undefined || nonEmpty(r.alt)) && (r.ab === undefined || nonEmpty(r.ab)));
  check(who + ": id is lowercase letters and digits", /^[a-z0-9]+$/.test(r.id));
  check(who + ": family exists", !!FAMS[r.f], r.f);
  check(who + ": stage exists", !!STAGES[r.s], r.s);
  check(who + ": has a tier (1-3)", [1, 2, 3].indexOf(ctx.TIER[r.id]) >= 0, ctx.TIER[r.id]);
  check(who + ": has an icon and stage in ROLEMETA", !!ctx.ROLEMETA[r.id]);
  check(who + ": map domain exists", DOMAINS.some(function (d) { return d.id === r.dom; }), r.dom);
  check(who + ": Hebrew and English standards match in number", r.std.length === r.stdEn.length);
  check(who + ": Hebrew and English questions match in number", r.q.length === r.qEn.length);
});
var expectedFields = STRINGS.concat(["exEn"], LISTS, Object.keys(PAIRS), OPTIONAL, OPTIONAL_FLAGS, ["__i"]);
var extra = []; R.forEach(function (r) { Object.keys(r).forEach(function (k) { if (expectedFields.indexOf(k) < 0 && extra.indexOf(k) < 0) extra.push(k); }); });
check("no role has a field the checks do not know", extra.length === 0, extra.join(","));

/* ---------- names: no role twice, in Hebrew or English ---------- */
check("role ids are unique", dups(R.map(function (r) { return r.id; })).length === 0, dups(R.map(function (r) { return r.id; })).join(","));
var heParts = [], enParts = [];
R.forEach(function (r) {
  r.he.split(/\s*\/\s*/).forEach(function (p) { heParts.push(norm(p)); });   /* "עיתונאי / כתב" is two names */
  r.en.split(/\s*·\s*/).forEach(function (p) { enParts.push(norm(p)); });    /* "Journalist · Reporter" is two names */
});
check("Hebrew names are unique (each name in a 'x / y' name counts)", dups(heParts).length === 0, dups(heParts).join(", "));
check("English names are unique, ignoring case (each name in a 'x · y' name counts)", dups(enParts).length === 0, dups(enParts).join(", "));
R.forEach(function (r) {
  check("role " + r.id + ": names have no extra spaces", r.he === r.he.trim() && r.en === r.en.trim() && !/\s\s/.test(r.he + r.en));
});
var mentions = [];   /* roles that the map names but that have no card: [Hebrew, English, what they do] */
DOMAINS.forEach(function (d) { d.lanes.forEach(function (l) { l[1].forEach(function (x) { if (typeof x !== "string") mentions.push(x); }); }); });
mentions.forEach(function (m) {
  check("map name outside the atlas has Hebrew, English and a line: " + JSON.stringify(m).slice(0, 40), Array.isArray(m) && m.length === 3 && m.every(nonEmpty));
  if (enParts.indexOf(norm(m[1])) >= 0) check("name in the atlas also listed as a role outside it: " + norm(m[1]), false);
  if (heParts.indexOf(norm(m[0])) >= 0) check("Hebrew name in the atlas also listed as a role outside it: " + m[0], false);
});
check("names outside the atlas are not repeated", dups(mentions.map(function (m) { return norm(m[1]); })).length === 0);

/* ---------- names: one way of writing capitals ----------
   A capital only on the first word of each name ("Art director", "Director of photography"). Acronyms stay as
   they are (UX, HR, 3D, AI), and so does "Socratic". The long form of an abbreviation (abx, "Data Protection
   Officer") keeps its capitals, because they show where each letter comes from. */
function caseProblems(name) {
  var w = name.split(" "), bad = [];
  if (!/^[A-Z0-9]/.test(w[0])) bad.push(w[0]);
  w.slice(1).forEach(function (x) {
    if (/^[a-z]/.test(x) || x === "&" || x === "Socratic") return;
    if (x.length >= 2 && /^[A-Z0-9][A-Z0-9\/&.+-]*$/.test(x)) return;
    bad.push(x);
  });
  return bad;
}
R.forEach(function (r) {
  r.en.split(/\s*·\s*/).forEach(function (p) { check("role " + r.id + ": capital only on the first word: " + p, caseProblems(p).length === 0, caseProblems(p).join(",")); });
  r.enw.forEach(function (w) {   /* the word-by-word list writes each word the way the name does */
    var n = r.en.toLowerCase().indexOf(w[0].toLowerCase());
    check("role " + r.id + ": word list writes '" + w[0] + "' the way the name does", n < 0 || r.en.indexOf(w[0]) >= 0);
  });
});
mentions.forEach(function (m) { check("map name outside the atlas: capital only on the first word: " + m[1], caseProblems(m[1]).length === 0); });
var texts = [];   /* every text in the data, except the long form of abbreviations */
(function walk(x, key) {
  if (typeof x === "string") { if (key !== "abx") texts.push(x); return; }
  if (Array.isArray(x)) { x.forEach(function (y) { walk(y, key); }); return; }
  if (x && typeof x === "object") Object.keys(x).forEach(function (k) { walk(x[k], k); });
})([R, ctx.ALT, TEAMS, DOMAINS, ctx.WW, ctx.COMPARE, ctx.RTASK, ctx.LESSONS], "");
R.forEach(function (r) {
  r.en.split(/\s*·\s*/).filter(function (p) { return p.indexOf(" ") > 0; }).forEach(function (p) {
    var low = p.toLowerCase(), odd = [];
    texts.forEach(function (t) {
      var tl = t.toLowerCase(), i = tl.indexOf(low);
      for (; i >= 0; i = tl.indexOf(low, i + 1)) {
        var seen = t.substr(i, p.length);
        if (seen.slice(1) !== p.slice(1)) odd.push(seen);
      }
    });
    check("role " + r.id + ": texts write '" + p + "' with the same capitals", odd.length === 0, odd.slice(0, 3).join(" | "));
  });
});

/* ---------- task examples in English (pxEn): plain English, written like the Hebrew ones ---------- */
keysAreRoles("PXEN", Object.keys(ctx.PXEN));
R.forEach(function (r) {
  (r.pxEn || []).forEach(function (x, i) {
    check("role " + r.id + ": English task example " + (i + 1) + " is plain English text", /^[\x20-\x7E]+$/.test(x), x);
    check("role " + r.id + ": English task example " + (i + 1) + " starts with a capital and has no full stop", /^[A-Z0-9]/.test(x) && !/[.]$/.test(x), x);
  });
  check("role " + r.id + ": English task examples are different from each other", dups(r.pxEn || []).length === 0);
});

/* ---------- prompt personas: a role you give the model, not a job title ---------- */
keysAreRoles("PERSONA", Object.keys(ctx.PERSONA));
R.forEach(function (r) { check("role " + r.id + ": marked a persona exactly when PERSONA lists it", (r.pers === 1) === !!ctx.PERSONA[r.id]); });

/* ---------- cross-references ---------- */
R.forEach(function (r) {
  r.pre.concat(r.nx).forEach(function (id) { check("role " + r.id + ": before/after role exists: " + id, isRole(id) && id !== r.id); });
  check("role " + r.id + ": before/after roles are not repeated", dups(r.pre).length === 0 && dups(r.nx).length === 0);
  r.cf.forEach(function (c) { check("role " + r.id + ": compared role exists: " + c[0], isRole(c[0]) && c[0] !== r.id); });
  check("role " + r.id + ": compared roles are not repeated", dups(r.cf.map(function (c) { return c[0]; })).length === 0);
});
check("team ids are unique", dups(TEAMS.map(function (t) { return t.id; })).length === 0);
check("team names are unique", dups(TEAMS.map(function (t) { return t.n; })).length === 0);
TEAMS.forEach(function (t) {
  check("team " + t.id + ": has a name, a use and a tip", nonEmpty(t.n) && nonEmpty(t.use) && nonEmpty(t.tip) && nonEmpty(t.i));
  check("team " + t.id + ": has steps", Array.isArray(t.steps) && t.steps.length >= 2);
  t.steps.forEach(function (s) { check("team " + t.id + ": step role exists: " + s[0], isRole(s[0]) && s.length === 3 && nonEmpty(s[1]) && nonEmpty(s[2])); });
});
check("map domain ids are unique", dups(DOMAINS.map(function (d) { return d.id; })).length === 0);
DOMAINS.forEach(function (d) {
  d.lanes.forEach(function (l) {
    l[1].forEach(function (x) { if (typeof x === "string") check("map " + d.id + ": role exists: " + x, isRole(x)); });
  });
});
R.forEach(function (r) {
  var inMap = DOMAINS.some(function (d) { return d.lanes.some(function (l) { return l[1].indexOf(r.id) >= 0; }); });
  check("role " + r.id + ": appears on the map", inMap);
});
function keysAreRoles(name, keys) { var bad = keys.filter(function (k) { return !isRole(k); }); check(name + ": every key is a role", bad.length === 0, bad.join(",")); }
keysAreRoles("TIER", Object.keys(ctx.TIER));
keysAreRoles("ROLEMETA", Object.keys(ctx.ROLEMETA));
keysAreRoles("ALT", Object.keys(ctx.ALT));
keysAreRoles("ABBR", Object.keys(ctx.ABBR));
keysAreRoles("EMPH", Object.keys(ctx.EMPH));
keysAreRoles("DL", Object.keys(ctx.DL));
keysAreRoles("PROC_RAW", ctx.PROC_RAW.map(function (x) { return x.split("|")[0]; }));
check("PROC_RAW has one entry per role", dups(ctx.PROC_RAW.map(function (x) { return x.split("|")[0]; })).length === 0 && ctx.PROC_RAW.length === R.length, ctx.PROC_RAW.length);
Object.keys(ctx.OUTS).forEach(function (k) {
  var o = ctx.OUTS[k];
  keysAreRoles("OUTS." + k + ".x", Object.keys(o.x || {}));
  check("OUTS." + k + ": families exist", o.f === null || (Array.isArray(o.f) && o.f.every(function (f) { return !!FAMS[f]; })));
});
check("FOCUS points at an output and a level", !!ctx.OUTS[ctx.FOCUS.o] && ctx.LEVELS.some(function (l) { return l.l === ctx.FOCUS.l; }));
check("STAGE_ORDER lists every stage once", ctx.STAGE_ORDER.slice().sort().join() === Object.keys(STAGES).sort().join());
ctx.WW.forEach(function (w, i) { check("word exercise " + i + ": both roles exist", w.length === 8 && isRole(w[0]) && isRole(w[1]) && w[0] !== w[1]); });
ctx.COMPARE.forEach(function (c, i) { c.r.forEach(function (x) { check("compare " + i + ": role exists: " + x[0], isRole(x[0])); }); });
ctx.RTASK.items.forEach(function (it, i) {
  check("which-role item " + i + ": answer index", it.a >= 0 && it.a < it.o.length);
  it.o.forEach(function (n) { check("which-role item " + i + ": option is a role name: " + n, R.some(function (r) { return r.he === n; })); });
});
check("lesson ids are unique", dups(ctx.LESSONS.map(function (l) { return l.id; })).length === 0);

/* ---------- numbers written outside the data ---------- */
var readme = read(path.join(REPO, "README.md"));
var manifest = JSON.parse(read(path.join(SRC, "manifest.webmanifest")));
var shell = read(path.join(SRC, "shell.html"));
function number(name, text, re, want) {
  var m = text.match(re);
  check(name + " mentions the number", !!m, String(re));
  if (m) check(name + " says " + want, +m[1] === want, "it says " + m[1]);
}
number("README: roles", readme, /(\d+) תפקידים לפרומפטים/, R.length);
number("README: all the roles", readme, /לכל (\d+) התפקידים/, R.length);
number("README: teams", readme, /(\d+) צוותים/, TEAMS.length);
number("manifest description: roles", manifest.description, /(\d+) תפקידים/, R.length);
number("page title: roles", shell, /<title>[^<]*?(\d+) תפקידים/, R.length);

/* ---------- the storage guard runs first ---------- */
var firstScript = shell.match(/<script>([^<]*)<\/script>/);
check("the storage guard is the first script on the page", !!firstScript && firstScript[1] === "{{guard}}");

/* ---------- report ---------- */
Object.keys(KNOWN).forEach(function (k) {
  if (seenKnown[k]) console.log("known  " + k + "  (" + KNOWN[k] + ")");
  else { fails++; console.log("FAIL  known problem no longer happens, remove it from KNOWN: " + k); }
});
console.log((fails ? "FAILED: " : "OK: ") + passes + " passed, " + fails + " failed, " + Object.keys(seenKnown).length + " known");
process.exit(fails ? 1 : 0);
