/* Checks for the mastery levels (source/src/mastery.js). No dependencies.
   Run from the repository root:  node source/tests/test_mastery.js
   Loads the data and mastery.js the way the page does, then feeds saved progress in many shapes (empty, damaged,
   each kind of evidence, and every progress file in source/tests/fixtures) and checks the level of each role.
   Exits with code 1 if any check fails. */
"use strict";
var fs = require("fs"), vm = require("vm"), path = require("path");
var SOURCE = path.resolve(__dirname, ".."), SRC = path.join(SOURCE, "src");
var fails = 0, passes = 0;
function check(name, ok, info) { if (ok) passes++; else { fails++; console.log("FAIL  " + name + (info !== undefined ? "  " + info : "")); } }

var build = fs.readFileSync(path.join(SOURCE, "build.py"), "utf8");
var files = build.match(/"main": \[([\s\S]*?)\],\n/)[1].match(/"([^"]+\.js)"/g).map(function (s) { return s.slice(1, -1); }).filter(function (f) { return f !== "app.js"; });
check("mastery.js is in the build, before app.js", files.indexOf("mastery.js") >= 0);
var store = {};
var ctx = { console: console, Math: Math, Date: Date, JSON: JSON,
  localStorage: { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } } };
ctx.window = ctx;
vm.createContext(ctx);
files.forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f }); });
var M = ctx.MASTERY, ROLES = ctx.ROLES, N = ROLES.length;

/* set the saved progress: values are objects (stored as JSON) or strings (stored as they are) */
function save(o) {
  store = {};
  Object.keys(o).forEach(function (k) { store["ra:" + k] = typeof o[k] === "string" ? o[k] : JSON.stringify(o[k]); });
}
function lv(id) { return M.levelOf(id); }
function srs(boxes) { var o = {}; Object.keys(boxes).forEach(function (k) { o[k] = { b: boxes[k], due: 20000 }; }); return o; }

/* ---------- nothing saved ---------- */
save({});
var c = M.counts();
check("empty: every role is new", c[0] === N && c[1] + c[2] + c[3] === 0, c.join(","));
check("empty: nobody recalls in English", M.recalled() === 0);
check("there are 4 levels with a key, a name and a line", M.LV.length === 4 && M.LV.every(function (l) { return l.k && l.n && l.d; }));
check("the level keys are u, m, l, x", M.LV.map(function (l) { return l.k; }).join("") === "umlx");

/* ---------- level 1: met ---------- */
save({ learned: { copy: 1 } });
check("marked as learned: recognises", lv("copy") === 1 && lv("content") === 0);
save({ journey: { v: 1, met: { content: 20788 }, miss: {} } });
check("met in the journey: recognises", lv("content") === 1);
save({ journey: { v: 1, met: { content: 0 } } });
check("met on day 0 still counts as met", lv("content") === 1);
save({ srs: srs({ "proof:a": 1 }) });
check("a card in the daily review: recognises", lv("proof") === 1);
save({ srs: srs({ "proof:b": 1 }) });
check("any of the three cards counts", lv("proof") === 1);
save({ gym: { xp: 5, r: { tech: { en: 1, he: 0, t: 1 } } } });
check("one right answer in the arena: recognises", lv("tech") === 1);
save({ gym: { r: { tech: { en: 0, he: 2, t: 1 } } } });
check("Hebrew answers in the arena: recognises", lv("tech") === 1);
save({ gx: { r: { ux: [1, 0] }, n: 1 } });
check("a right answer in the mixed round: recognises", lv("ux") === 1);
save({ gx: { r: { ux: [0, 4] } } });
check("only wrong answers in the mixed round: still new", lv("ux") === 0);

/* ---------- level 2: recalls the English name ---------- */
save({ srs: srs({ "copy:a": 2 }) });
check("card a in box 2: recognises", lv("copy") === 1);
save({ srs: srs({ "copy:a": 3 }) });
check("card a in box 3: recalls in English", lv("copy") === 2);
save({ srs: srs({ "copy:a": 5 }) });
check("card a in box 5: recalls in English", lv("copy") === 2);
save({ srs: srs({ "copy:b": 5, "copy:c": 5 }) });
check("cards b and c without card a: only recognises", lv("copy") === 1);
save({ gym: { r: { copy: { en: 3, he: 0, t: 1 } } } });
check("English strength 3 in the arena: recalls in English", lv("copy") === 2);
save({ gym: { r: { copy: { en: 2, he: 5, t: 1 } } } });
check("strong in Hebrew only: recognises", lv("copy") === 1);
check("the recall box is 3", M.RECALL_BOX === 3);
save({ srs: { "copy:a": { b: 4, due: 1, en: 0 } } });
check("box 4 but the English name did not come last time: recognises", lv("copy") === 1);
check("the next step says the English name did not come", /לא עלה/.test(M.next("copy")));
save({ srs: { "copy:a": { b: 4, due: 1, en: 1 } } });
check("box 4 and the English name came: recalls", lv("copy") === 2);
save({ srs: { "copy:a": { b: 3, due: 1, en: "0" } } });
check("an en flag that is not 0 or 1 is ignored", lv("copy") === 2);
save({ srs: { "copy:a": { b: 4, due: 1, en: 0 } }, gym: { r: { copy: { en: 3 } } } });
check("the arena can still show recall when the review flag says no", lv("copy") === 2);

/* ---------- the monthly check ---------- */
save({ gym: { r: { copy: { en: 4 } } }, check: { v: 1, m: { "2026-12": { ids: ["copy", "content"], ans: [0, 1], t: 1, fin: 2 } } } });
check("arena recall, wrong in the latest check: recognises", lv("copy") === 1);
save({ gym: { r: { content: { en: 4 } } }, check: { v: 1, m: { "2026-12": { ids: ["copy", "content"], ans: [0, 1], t: 1, fin: 2 } } } });
check("arena recall, right in the latest check: recalls", lv("content") === 2);
save({ gym: { r: { copy: { en: 4 } } }, check: { v: 1, m: { "2026-11": { ids: ["copy"], ans: [0], fin: 1 }, "2027-01": { ids: ["copy"], ans: [1], fin: 3 } } } });
check("only the latest finished check counts", lv("copy") === 2);
save({ gym: { r: { copy: { en: 4 } } }, check: { v: 1, m: { "2026-12": { ids: ["copy"], ans: [0], fin: 1 }, "2027-01": { ids: ["copy"], ans: [null] } } } });
check("a check that is not finished does not count", lv("copy") === 1);
save({ srs: { "copy:a": { b: 4, due: 1, en: 1 } }, check: { v: 1, m: { "2026-12": { ids: ["copy"], ans: [0], fin: 1 } } } });
check("review recall after the check (en back to 1): recalls", lv("copy") === 2);
save({ check: "{broken" });
ok = true; try { M.counts(); } catch (e) { ok = false; }
check("a damaged check key: no error", ok);

/* ---------- level 3: uses it ---------- */
save({ srs: srs({ "copy:a": 3, "copy:b": 3, "copy:c": 2 }) });
check("a 3, b 3, c 2: uses it", lv("copy") === 3);
save({ srs: srs({ "copy:a": 3, "copy:b": 3, "copy:c": 1 }) });
check("c only in box 1: recalls", lv("copy") === 2);
save({ srs: srs({ "copy:a": 3, "copy:b": 2, "copy:c": 5 }) });
check("b only in box 2: recalls", lv("copy") === 2);
save({ srs: srs({ "copy:b": 3, "copy:c": 2 }), gym: { r: { copy: { en: 4 } } } });
check("arena recall plus b and c: uses it", lv("copy") === 3);

/* ---------- damaged or odd saved progress never breaks it ---------- */
var ok;
save({ srs: "{not json", learned: "null", journey: "[1,2]", gym: "5", gx: "\"x\"" });
ok = true; try { c = M.counts(); } catch (e) { ok = false; }
check("damaged keys count as empty", ok && c[0] === N, c && c.join(","));
save({ srs: { "copy:a": { due: 3 }, "content:a": { b: "4" }, "proof:a": null } });
check("a card with no box or a box that is not a number: box 0, but the card is there", lv("copy") === 1 && lv("content") === 1);
save({ journey: { met: null }, gym: { r: null }, gx: { r: [] } });
ok = true; try { M.counts(); } catch (e) { ok = false; }
check("parts of keys that are null: no error", ok);
save({ learned: { nosuchrole: 1 }, srs: srs({ "nosuchrole:a": 5 }) });
check("progress for a role that does not exist is ignored", M.counts()[0] === N);

/* ---------- counts ---------- */
save({ srs: srs({ "copy:a": 3, "copy:b": 3, "copy:c": 2, "content:a": 4, "proof:a": 1 }), learned: { ux: 1 } });
c = M.counts();
check("counts: one at each level, the rest new", c.join(",") === [N - 4, 2, 1, 1].join(","), c.join(","));
check("counts add up to every role", c[0] + c[1] + c[2] + c[3] === N);
check("recalled = levels 2 and 3", M.recalled() === 2);
var all = M.all();
check("all() has every role", Object.keys(all).length === N && ROLES.every(function (r) { return [0, 1, 2, 3].indexOf(all[r.id]) >= 0; }));

/* ---------- the next step ---------- */
[["u", {}], ["m", { learned: { copy: 1 } }], ["m2", { srs: srs({ "copy:a": 2 }) }], ["l", { srs: srs({ "copy:a": 3 }) }],
 ["x", { srs: srs({ "copy:a": 3, "copy:b": 3, "copy:c": 2 }) }]].forEach(function (t) {
  save(t[1]);
  var s = M.next("copy");
  check("next step is a sentence (" + t[0] + ")", typeof s === "string" && s.length > 20 && /[.]$/.test(s), s);
});
save({ srs: srs({ "copy:a": 2 }) });
check("next step from box 2 says one more review", /עוד חזרה אחת/.test(M.next("copy")));
save({ srs: srs({ "copy:a": 3, "copy:b": 1, "copy:c": 1 }) });
check("next step to 'uses' names both missing cards", /מי מתאים/.test(M.next("copy")) && /הדקות/.test(M.next("copy")));

/* ---------- reading the storage never writes to it ---------- */
save({ srs: srs({ "copy:a": 3 }) });
var before = JSON.stringify(store);
M.all(); M.counts(); M.next("copy"); M.recalled();
check("mastery only reads", JSON.stringify(store) === before);

/* ---------- progress saved by earlier versions ---------- */
fs.readdirSync(path.join(__dirname, "fixtures")).filter(function (f) { return /^progress-.*\.json$/.test(f); }).sort().forEach(function (f) {
  var keys = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8")).keys;
  store = {}; Object.keys(keys).forEach(function (k) { store[k] = keys[k]; });
  var cc = M.counts(), learned = JSON.parse(keys["ra:learned"] || "{}");
  check(f + ": counts add up", cc[0] + cc[1] + cc[2] + cc[3] === N, cc.join(","));
  check(f + ": every learned role is at least 'recognises'", Object.keys(learned).every(function (id) { return M.levelOf(id) >= 1; }));
  console.log("info  " + f + ": new " + cc[0] + ", recognises " + cc[1] + ", recalls " + cc[2] + ", uses " + cc[3]);
});

console.log((fails ? "FAILED: " : "OK: ") + passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
