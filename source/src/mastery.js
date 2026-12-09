/* Mastery: one level for each role, worked out from progress that is already saved. Nothing new is stored here.
     0 חדש            not met yet
     1 מזהה           met: through the journey, marked as learned, a card in the daily review, or a right answer in a game
     2 שולף באנגלית   recalls the English name: card a ("who does this?") in box 3 or higher, so it came back the
                      first time and again the next day (RECALL_BOX), and its last review did not say the English
                      name failed (en: 0 on the card, written since phase 2c); or English strength 3+ in the arena
     3 משתמש          recalls it and knows when to pick it and what to write: also card b ("who fits?") in box 3 or
                      higher and card c ("the nuance") in box 2 or higher
   The monthly check (check.js) marks a role it got wrong on its card a (en: 0, so the review brings it back); a role
   that recalls only through the arena loses that until the next check. Reads ra:srs, ra:learned, ra:journey, ra:gym,
   ra:gx and ra:check. Any of them can be missing or damaged: it counts as empty. */
var MASTERY = function() {
  var RECALL_BOX = 3;   /* box 3: the name came back twice, a day apart. Box 4 would also need it after a 3-day gap */
  var LV = [
    { k: "u", n: "חדש", d: "עוד לא נפגשנו" },
    { k: "m", n: "מזהה", d: "פגשתי אותו ואני יודע מה הוא עושה" },
    { k: "l", n: "שולף באנגלית", d: "השם באנגלית עולה לי בלי עזרה" },
    { k: "x", n: "משתמש", d: "יודע מתי לבחור בו ומה לכתוב לו" }
  ];

  function read(key) {
    try {
      var v = JSON.parse(localStorage.getItem("ra:" + key));
      return v && typeof v === "object" ? v : {};
    } catch (e) {
      return {};
    }
  }

  /* everything the levels depend on, read once */
  /* roles that did not come in the latest finished monthly check */
  function failed() {
    var c = read("check"), m = c.m && typeof c.m === "object" ? c.m : {}, last = null, out = {};
    Object.keys(m).forEach(function(k) {
      if (m[k] && m[k].fin && Array.isArray(m[k].ids) && Array.isArray(m[k].ans) && (!last || k > last)) last = k;
    });
    if (last) m[last].ids.forEach(function(id, i) {
      if (m[last].ans[i] !== 1) out[id] = 1;
    });
    return out;
  }

  function snapshot() {
    var j = read("journey"), g = read("gym"), x = read("gx");
    return {
      failed: failed(),
      srs: read("srs"),
      learned: read("learned"),
      met: j.met && typeof j.met === "object" ? j.met : {},
      gym: g.r && typeof g.r === "object" ? g.r : {},
      gx: x.r && typeof x.r === "object" ? x.r : {}
    };
  }

  /* card a's last English result: 1 came, 0 did not, undefined for cards graded before phase 2c */
  function lastEn(s, id) {
    var c = s.srs[id + ":a"];
    return c && (c.en === 0 || c.en === 1) ? c.en : undefined;
  }

  function box(s, id, side) {
    var c = s.srs[id + ":" + side];
    return c && typeof c.b === "number" ? c.b : 0;
  }

  function num(v) {
    return typeof v === "number" && v > 0 ? v : 0;
  }

  /* the evidence for one role, used for the level and for the next step */
  function facts(id, s) {
    var g = s.gym[id] || {}, x = s.gx[id];
    return {
      a: box(s, id, "a"),
      aen: lastEn(s, id),
      b: box(s, id, "b"),
      c: box(s, id, "c"),
      card: !!(s.srs[id + ":a"] || s.srs[id + ":b"] || s.srs[id + ":c"]),
      learned: !!s.learned[id],
      met: s.met[id] != null,
      en: num(g.en),
      he: num(g.he),
      right: Array.isArray(x) ? num(x[0]) : 0,
      failed: !!s.failed[id]
    };
  }

  function fromFacts(f) {
    if (!(f.learned || f.met || f.card || f.en >= 1 || f.he >= 1 || f.right >= 1)) return 0;
    if (!((f.a >= RECALL_BOX && f.aen !== 0) || (f.en >= 3 && !f.failed))) return 1;
    return f.b >= 3 && f.c >= 2 ? 3 : 2;
  }

  function levelOf(id, s) {
    return fromFacts(facts(id, s || snapshot()));
  }

  /* { id: level } for every role */
  function all(s) {
    s = s || snapshot();
    var o = {};
    ROLES.forEach(function(r) {
      o[r.id] = levelOf(r.id, s);
    });
    return o;
  }

  /* how many roles are at each level: [new, recognises, recalls, uses] */
  function counts(lv) {
    lv = lv || all();
    var c = [0, 0, 0, 0];
    for (var k in lv) c[lv[k]]++;
    return c;
  }

  /* roles that recall the English name (level 2 or 3) */
  function recalled(lv) {
    var c = counts(lv);
    return c[2] + c[3];
  }

  /* one line on what moves this role to the next level */
  function next(id, s) {
    var f = facts(id, s || snapshot()), lv = fromFacts(f);
    if (lv === 0) return "פוגשים אותו במסע התפקידים או בכרטיס שלו, והוא נכנס לחזרה היומית.";
    if (lv === 1) {
      if (f.a >= RECALL_BOX && f.aen === 0) return "בחזרה האחרונה השם באנגלית לא עלה. כשהוא יעלה בחזרה הבאה, הוא חוזר ל\"שולף\".";
      var left = Math.max(1, RECALL_BOX - Math.max(1, f.a));
      if (!f.card) return "הכרטיס \"מי עושה את זה?\" שלו נכנס לחזרה היומית. כשהשם באנגלית עולה לכם בו " + (RECALL_BOX - 1 === 2 ? "פעמיים, בפעם הראשונה ושוב למחרת" : (RECALL_BOX - 1) + " פעמים ברצף") + ", הוא עובר ל\"שולף\".";
      return left === 1 ? "עוד חזרה אחת שבה השם באנגלית עולה, והוא עובר ל\"שולף\"." : "עוד " + (left === 2 ? "שתי" : left) + " חזרות שבהן השם באנגלית עולה, והוא עובר ל\"שולף\".";
    }
    if (lv === 2) {
      var need = [];
      if (f.b < 3) need.push("\"מי מתאים?\" עד קופסה 3");
      if (f.c < 2) need.push("\"הדקות\" עד קופסה 2");
      return "כדי להגיע ל\"משתמש\": " + need.join(" ו") + ".";
    }
    return "הרמה הגבוהה. החזרות ממשיכות לשמור עליו.";
  }

  return { LV: LV, RECALL_BOX: RECALL_BOX, snapshot: snapshot, facts: facts, levelOf: levelOf, all: all, counts: counts, recalled: recalled, next: next };
}();
