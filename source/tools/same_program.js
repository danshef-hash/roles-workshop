/* Prove that two builds of index.html are the same program, for changes that only touch layout: formatting,
   line breaks, comments. Compares, block by block:
   - the page around the scripts and styles: identical text
   - every <script>: the same syntax tree (positions and comments ignored; every string, number and name the same)
   - every <style>: the same parsed stylesheet (comments and whitespace ignored)

   Needs two packages that the app does not use. Install them once, outside the repository:
     npm install --prefix /tmp/same-program acorn css-tree
   Run from the repository root:
     NODE_PATH=/tmp/same-program/node_modules node source/tools/same_program.js OLD/index.html NEW/index.html
   Exits with code 1 if anything differs. */
"use strict";
var fs = require("fs");
var acorn = require("acorn"), csstree = require("css-tree");

function blocks(html) {
  var re = /<(script|style)>/g, m, out = [], outside = "", pos = 0;
  while ((m = re.exec(html))) {
    var a = m.index + m[0].length, b = html.indexOf("</" + m[1] + ">", a);
    outside += html.slice(pos, a) + "\u0000";
    out.push({ tag: m[1], body: html.slice(a, b) });
    pos = b; re.lastIndex = b;
  }
  return { list: out, outside: outside + html.slice(pos) };
}
function jsTree(code) {
  return JSON.stringify(acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" }), function (k, v) { return k === "start" || k === "end" ? undefined : v; });
}
function cssTree(code) { return csstree.generate(csstree.parse(code, { parseValue: true, parseCustomProperty: true })); }
function firstDiff(a, b) { var i = 0; while (i < a.length && a[i] === b[i]) i++; return "at " + i + ": " + JSON.stringify(a.slice(i, i + 80)) + " / " + JSON.stringify(b.slice(i, i + 80)); }

var A = blocks(fs.readFileSync(process.argv[2], "utf8")), B = blocks(fs.readFileSync(process.argv[3], "utf8")), bad = 0;
function report(ok, what, info) { console.log((ok ? "same  " : "DIFF  ") + what + (ok || !info ? "" : "  " + info)); if (!ok) bad++; }
report(A.outside === B.outside, "the page around the scripts and styles", firstDiff(A.outside, B.outside));
report(A.list.length === B.list.length, A.list.length + " script and style blocks in both");
A.list.forEach(function (x, i) {
  var y = B.list[i]; if (!y) return;
  var name = "#" + i + " <" + x.tag + "> (" + x.body.length + " -> " + y.body.length + " characters)";
  if (x.tag !== y.tag) return report(false, name, "different kind of block");
  var p = x.tag === "script" ? jsTree(x.body) : cssTree(x.body), q = y.tag === "script" ? jsTree(y.body) : cssTree(y.body);
  report(p === q, name + (x.tag === "script" ? ": same syntax tree" : ": same stylesheet"), firstDiff(p, q));
});
console.log(bad ? "DIFFERENT" : "SAME PROGRAM");
process.exit(bad ? 1 : 0);
