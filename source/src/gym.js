(function() {
  "use strict";
  var O = document.getElementById("gym");
  if (!O || !window.ROLES) return;
  var PWA = !!window.__PWA,
    CLAUDE_URL = "https://claude.ai/artifact/NuTczrRFeYc22HxAPYjySz";

  function openClaude() {
    var a = document.createElement("a");
    a.href = CLAUDE_URL;
    a.target = "_blank";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove()
  }
  var $ = function(s, r) {
      return (r || document).querySelector(s)
    },
    $$ = function(s, r) {
      return Array.prototype.slice.call((r || document).querySelectorAll(s))
    };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")
  }
  var BY = {};
  ROLES.forEach(function(r) {
    BY[r.id] = r
  });

  function cardAria(r) {   /* "to the card" says which role, English first (phase 4c) */
    return ' aria-label="' + esc("לכרטיס של " + prim(r) + ", " + r.he) + '"'
  }

  function prim(r) {
    return r.en.split("·")[0].trim()
  }

  function art(w) {
    var t = w.split(/\s/)[0];
    return /^[A-Z&]{2,}$/.test(t) ? (/^[AEFHILMNORSX]/.test(t) ? "an" : "a") : (/^(u[bcdfghjklmnpqrstvwxyz][aeiou]|uni|use|eu)/i.test(w) ? "a" : (/^[aeiou]/i.test(w) ? "an" : "a"))
  }

  function lcName(r) {
    var k = {
      Socratic: 1,
      "Devil's": 1
    };
    return prim(r).split(" ").map(function(w) {
      return k[w] || /^[A-Z0-9]{2,}/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1)
    }).join(" ")
  }

  function andJoin(a) {
    return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]
  }

  function heJoin(a) {
    return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " ו" + a[a.length - 1]
  }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)),
        t = a[i];
      a[i] = a[j];
      a[j] = t
    }
    return a
  }

  function rnd(a) {
    return a[Math.floor(Math.random() * a.length)]
  }

  function today() {
    return Math.floor((Date.now() - 6e4 * (new Date).getTimezoneOffset()) / 864e5)
  }

  function clamp(x, a, b) {
    return Math.max(a, Math.min(b, x))
  }

  function ic(r, c) {
    return window.stIcon ? stIcon(r, c) : '<span class="ric">' + esc(r.ic || "•") + "</span>"
  }

  function say(t, c) {
    return canSpeak() ? '<button class="say' + (c ? " " + c : "") + '" data-gysay="' + esc(t) + '" aria-label="השמעה: ' + esc(t.slice(0, 50)) + '"></button>' : ""
  }
  var RM = matchMedia("(prefers-reduced-motion: reduce)");

  function toast(t) {
    var a = $("#toast");
    if (!a) return;
    a.textContent = t;
    a.classList.add("on");
    clearTimeout(toast.t);
    toast.t = setTimeout(function() {
      a.classList.remove("on")
    }, 1700)
  }

  /* ---------- storage ---------- */
  var KEY = "ra:gym",
    GOAL = 60;
  var S = (function() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {}
    } catch (e) {
      return {}
    }
  })();
  S.xp = S.xp || 0;
  S.r = S.r || {};
  S.days = S.days || {};
  S.best = S.best || {};
  S.day = S.day || {
    d: 0,
    xp: 0
  };
  S.n = S.n || {};

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S))
    } catch (e) {}
  }
  if (PWA) try {
    navigator.storage && navigator.storage.persisted && navigator.storage.persisted().then(function(p) {
      if (!p && navigator.storage.persist) return navigator.storage.persist()
    }).catch(function() {})
  } catch (e) {}

  function hasProgress() {
    try {
      return S.xp > 0 || !!localStorage.getItem("ra:srs") || !!localStorage.getItem("ra:mx")
    } catch (e) {
      return S.xp > 0
    }
  }

  function lastBk() {
    var f = 0;
    try {
      f = +localStorage.getItem("dg:lastBackup") || 0
    } catch (e) {}
    return Math.max(S.bk || 0, f)
  }

  function needBackup() {
    var x = lastBk();
    return PWA && hasProgress() && (!x || Date.now() - x > 7 * 864e5)
  }

  function todayXP() {
    return S.day.d === today() ? S.day.xp : 0
  }
  var markedDay = 0;

  function addXP(n) {
    if (!n) return;
    S.xp += n;
    var d = today();
    if (S.day.d !== d) S.day = {
      d: d,
      xp: 0
    };
    S.day.xp += n;
    S.days[d] = (S.days[d] || 0) + n;
    var ks = Object.keys(S.days);
    if (ks.length > 120) ks.sort().slice(0, ks.length - 120).forEach(function(k) {
      delete S.days[k]
    });
    save();
    if (markedDay !== d) {
      markedDay = d;
      try {
        var dy = JSON.parse(localStorage.getItem("ra:days")) || {},
          e = dy[d] || (dy[d] = {});
        e.game = (e.game || 0) + 1;
        e.gym = (e.gym || 0) + 1;
        localStorage.setItem("ra:days", JSON.stringify(dy))
      } catch (e) {}
    }
    bumpUI()
  }

  function streak() {
    var d = today(),
      n = 0;
    if (!S.days[d]) d--;
    while (S.days[d]) {
      n++;
      d--
    }
    return n
  }
  var RANKS = [
    [0, "Intern", "מתמחה"],
    [150, "Junior", "ג'וניור"],
    [400, "Associate", "שותף צעיר"],
    [800, "Mid-level", "דרג ביניים"],
    [1400, "Senior", "בכיר"],
    [2200, "Lead", "מוביל צוות"],
    [3200, "Principal", "מומחה מוביל"],
    [4500, "Director", "מנהל"],
    [6500, "Chief Prompt Officer", "סמנכ\"ל פרומפטים"]
  ];

  function rank() {
    var i = 0;
    while (i + 1 < RANKS.length && S.xp >= RANKS[i + 1][0]) i++;
    var nx = RANKS[i + 1];
    return {
      i: i,
      en: RANKS[i][1],
      he: RANKS[i][2],
      next: nx ? nx[1] : null,
      need: nx ? nx[0] - S.xp : 0,
      pct: nx ? Math.round((S.xp - RANKS[i][0]) / (nx[0] - RANKS[i][0]) * 100) : 100
    }
  }

  function rs(id) {
    return S.r[id] || (S.r[id] = {
      en: 0,
      he: 0,
      t: 0
    })
  }

  /* ---------- link to the app's memory matrix (mx) ----------
     ra:mx counts trouble, the same way the app does: a miss adds to a role's count in that language and lists it
     for the names drill, a right answer takes from the count once the role is listed. Until phase 3b the arena
     counted the other way (a right answer added), and read the count as strength. */
  var flushT = 0;

  function mxRead() {
    try {
      var v = JSON.parse(localStorage.getItem("ra:mx")) || {};
      v.r = v.r || {};
      v.cx = v.cx || {};
      v.today = v.today || {
        d: 0,
        ids: []
      };
      return v
    } catch (e) {
      return {
        r: {},
        cx: {},
        today: {
          d: 0,
          ids: []
        }
      }
    }
  }

  function flush() {
    clearTimeout(flushT);
    flushT = setTimeout(function() {
      try {
        document.dispatchEvent(new CustomEvent("syncload"))
      } catch (e) {}
    }, 400)
  }

  function r1(x) {
    return clamp(Math.round(10 * x) / 10, 0, 6)
  }

  function mxBump(id, l, ok) {
    try {
      var v = mxRead(),
        d = today(),
        n = v.r[id] || (v.r[id] = {
          he: 0,
          en: 0,
          lap: 0,
          slow: 0
        });
      if (!ok) {   /* a miss: like the app's misses, half a point, and the role waits for today's names drill */
        n[l] = r1((n[l] || 0) + .5);
        n.nb = 0;
        n.nd = d;
        var ls = (n.ls || "").split(",").filter(Boolean);
        if (ls.indexOf(l) < 0) ls.push(l);
        n.ls = ls.join(",");
        if (v.today.d !== d) v.today = {
          d: d,
          ids: []
        };
        if (v.today.ids.indexOf(id) < 0) v.today.ids.push(id)
      } else if (n.ls) {   /* right, on a listed role: a point off; at 0 its next drill moves 1, 3, then 7 days on */
        n[l] = r1((n[l] || 0) - 1);
        if ((n.he || 0) + (n.en || 0) <= 0) {
          n.nb = Math.min(4, (n.nb || 0) + 1);
          n.nd = n.nb >= 4 ? 0 : d + [0, 1, 3, 7][n.nb]
        } else n.nd = d + 1
      }
      localStorage.setItem("ra:mx", JSON.stringify(v));
      flush()
    } catch (e) {}
  }

  function mxConfuse(a, b) {
    if (!a || !b || a === b) return;
    try {
      var v = mxRead(),
        k = [a, b].sort().join("|");
      v.cx[k] = Math.min(6, (v.cx[k] || 0) + 1);
      localStorage.setItem("ra:mx", JSON.stringify(v));
      flush()
    } catch (e) {}
  }

  function strength(id, l) {   /* the arena's own record, 0-5 (ra:gym) */
    return (S.r[id] || {})[l || "en"] || 0
  }

  function grade(id, l, ok) {
    var x = rs(id);
    x[l] = clamp((x[l] || 0) + (ok ? 1 : -1), 0, 5);
    x.t = Date.now();
    save();
    mxBump(id, l, ok)
  }

  function termKnown(id, i) {
    try {
      var t = JSON.parse(localStorage.getItem("ra:termsKnown")) || {};
      if (!t[id + ":" + i]) {
        t[id + ":" + i] = Date.now();
        localStorage.setItem("ra:termsKnown", JSON.stringify(t));
        flush()
      }
    } catch (e) {}
  }

  function termsKnownMap() {
    try {
      return JSON.parse(localStorage.getItem("ra:termsKnown")) || {}
    } catch (e) {
      return {}
    }
  }

  /* ---------- speech ---------- */
  var TT = null,
    SS = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);

  function hasClaude() {
    return !!(window.claude && typeof window.claude.use === "function")
  }
  if (hasClaude()) claude.use("tts").then(function(t) {
    if (t) {
      TT = t;
      if (!O.hidden && curMode === "hub") hub()
    }
  }).catch(function() {});

  function voices() {
    try {
      return speechSynthesis.getVoices()
    } catch (e) {
      return []
    }
  }

  function voiceFor(l) {
    var v = voices();
    if (l === "he") return v.filter(function(x) {
      return /^(he|iw)/i.test(x.lang)
    })[0] || null;
    return v.filter(function(x) {
      return /^en-US/i.test(x.lang)
    })[0] || v.filter(function(x) {
      return /^en/i.test(x.lang)
    })[0] || null
  }
  if (SS) try {
    speechSynthesis.onvoiceschanged = speechSynthesis.onvoiceschanged || function() {}
  } catch (e) {}

  function canSpeak() {
    return !!TT || SS
  }

  function canSpeakHe() {
    return !!TT || (SS && !!voiceFor("he"))
  }

  function speak(text, o) {
    o = o || {};
    var l = o.lang || "en",
      rate = o.rate || 1;
    return new Promise(function(res) {
      if (TT) {
        TT.speak(text, {
          language: l,
          rate: clamp(rate, .7, 1.5)
        }).then(function() {
          res(true)
        }, function(e) {
          if (e && (e.code === "not_granted")) TT = null;
          res(false)
        });
        return
      }
      if (!SS) return res(false);
      try {
        var v = voiceFor(l);
        if (l === "he" && !v) return res(false);
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = l === "he" ? "he-IL" : "en-US";
        if (v) u.voice = v;
        u.rate = .95 * rate;
        var done = false,
          fin = function() {
            if (!done) {
              done = true;
              res(true)
            }
          };
        u.onend = fin;
        u.onerror = function() {
          if (!done) {
            done = true;
            res(false)
          }
        };
        speechSynthesis.speak(u);
        setTimeout(fin, Math.max(4000, text.length * 140 / rate))
      } catch (e) {
        res(false)
      }
    })
  }

  function stopSpeak() {
    try {
      TT && TT.stop()
    } catch (e) {}
    try {
      SS && speechSynthesis.cancel()
    } catch (e) {}
  }
  O.addEventListener("click", function(e) {
    var b = e.target.closest("[data-gysay]");
    if (b) {
      e.preventDefault();
      e.stopPropagation();
      speak(b.dataset.gysay, {
        rate: b.dataset.rate ? +b.dataset.rate : 1
      })
    }
  }, true);

  /* ---------- Claude (sample) ---------- */
  var SAMPLE = null,
    sampleState = "wait";

  function getSample() {
    if (SAMPLE) return Promise.resolve(SAMPLE);
    if (!hasClaude()) {
      sampleState = "none";
      return Promise.resolve(null)
    }
    return claude.use("sample").then(function(s) {
      SAMPLE = s || null;
      sampleState = s ? "ok" : "none";
      return SAMPLE
    }).catch(function() {
      sampleState = "none";
      return null
    })
  }
  getSample().then(function() {
    if (!O.hidden && curMode === "hub") hub()
  });

  function askJSON(prompt) {
    return getSample().then(function(s) {
      if (!s) throw {
        code: "none"
      };
      var parse = function(t) {
        var m = String(t || "").match(/\{[\s\S]*\}/);
        if (!m) throw {
          code: "parse"
        };
        return JSON.parse(m[0])
      };
      if (typeof s.json === "function") return s.json(prompt, {
        modelTier: "default"
      }).then(function(v) {
        if (typeof v === "string") return parse(v);
        if (!v || typeof v !== "object") throw {
          code: "parse"
        };
        return v
      }, function(e) {
        if (e && (e.code === "not_granted" || e.code === "rate_limited")) throw e;
        return s(prompt, {
          modelTier: "default"
        }).then(function(r) {
          return parse(r && r.text)
        })
      });
      return s(prompt, {
        modelTier: "default"
      }).then(function(r) {
        return parse(r && r.text)
      })
    })
  }

  function aiErr(e) {
    var c = e && e.code;
    return c === "rate_limited" ? "Claude עמוס כרגע. נסו שוב בעוד דקה." : c === "not_granted" ? "השימוש ב-Claude מתוך הדף כבוי. אפשר לאשר אותו בפעם הבאה שתופיע בקשה." : c === "none" ? "השיחה עם Claude זמינה רק כשהדף פתוח בתוך Claude." : "משהו השתבש בתשובה. נסו שוב."
  }

  /* ---------- pools ---------- */
  function pool() {
    var p = window.focusRoles ? focusRoles() : ROLES.slice();
    if (p.length < 12 && window.focusRoles) p = focusRoles(3);
    if (p.length < 12) p = ROLES.slice();
    return p
  }

  function weakFirst(list, l) {
    return list.slice().sort(function(a, b) {
      return strength(a.id, l) - strength(b.id, l) || ((S.r[a.id] || {}).t || 0) - ((S.r[b.id] || {}).t || 0) || Math.random() - .5
    })
  }

  function pickN(list, n, l) {
    var w = weakFirst(list, l);
    return shuffle(w.slice(0, Math.max(n * 2, 12))).slice(0, n)
  }

  function decoys(r, n, filter) {
    var out = [],
      add = function(x) {
        if (x && x.id !== r.id && out.indexOf(x) < 0 && out.length < n && (!filter || filter(x))) out.push(x)
      };
    (r.cf || []).forEach(function(c) {
      add(BY[c[0]])
    });
    shuffle(ROLES.filter(function(x) {
      return x.f === r.f
    })).forEach(add);
    shuffle(ROLES).forEach(add);
    return out
  }

  /* ---------- name families ---------- */
  var FAMX = [{
      h: "designer",
      he: "מעצב",
      ids: ["uxd", "uidesign", "graphic", "idesign", "chardes", "set", "interior", "sounddes", "motion", "assess", "infographic", "game", "contentdes", "conv"]
    },
    {
      h: "writer",
      he: "כותב",
      ids: ["copy", "content", "ux", "tech", "script", "speech", "ghost", "grant", "fiction"]
    },
    {
      h: "manager",
      he: "מנהל",
      ids: ["pm", "projm", "social", "community", "cs", "pmm", "crisis"]
    },
    {
      h: "director",
      he: "במאי, מנהל",
      ids: ["director", "ad", "cd", "dop", "casting", "voicedir"]
    },
    {
      h: "editor",
      he: "עורך",
      ids: ["ceditor", "lineed", "copyed", "editor", "eic"]
    },
    {
      h: "engineer",
      he: "מהנדס",
      ids: ["swe", "auto", "prompteng", "mleng", "mixing"]
    },
    {
      h: "artist",
      he: "אמן",
      ids: ["concept", "artist3d", "storyboard", "vfx", "mua"]
    },
    {
      h: "analyst",
      he: "אנליסט",
      ids: ["analyst", "ba", "fin", "security"]
    },
    {
      h: "specialist",
      he: "מומחה",
      ids: ["seo", "pr", "loc", "plain"]
    },
    {
      h: "researcher",
      he: "חוקר",
      ids: ["uxr", "mresearch", "academic"]
    },
    {
      h: "marketer",
      he: "משווק",
      ids: ["perf", "email", "growth"]
    },
    {
      h: "stylist",
      he: "סטייליסט",
      ids: ["stylist", "food", "prop"]
    }
  ];
  FAMX.forEach(function(f) {
    f.ids = f.ids.filter(function(id) {
      return BY[id]
    })
  });
  var FAMOF = {};
  FAMX.forEach(function(f) {
    f.ids.forEach(function(id) {
      FAMOF[id] = f
    })
  });

  function parts(r, f) {
    var n = prim(r),
      lo = n.toLowerCase(),
      h = f.h;
    if (lo === h) return {
      pre: "",
      post: "",
      att: false,
      n: n
    };
    if (lo.slice(-(h.length + 1)) === " " + h) return {
      pre: n.slice(0, -(h.length + 1)),
      post: "",
      att: false,
      n: n
    };
    if (lo.slice(-h.length) === h) return {
      pre: n.slice(0, -h.length),
      post: "",
      att: true,
      n: n
    };
    if (lo.indexOf(h) === 0) return {
      pre: "",
      post: n.slice(h.length),
      att: false,
      n: n
    };
    return {
      pre: n,
      post: "",
      att: false,
      n: n
    }
  }

  function modLabel(p, f) {
    return p.pre ? (p.att ? p.pre + "·" : p.pre) : p.post ? "…" + p.post : p.n
  }

  function pattern(p, f, blank) {
    var H = '<span class="gy-head">' + esc(f.h) + '</span>',
      B = '<span class="gy-blank">' + (blank || "____") + "</span>";
    if (p.post) return H + (blank != null ? (p.post.charAt(0) === " " ? " " : "") + B : esc(p.post));
    if (!p.pre) return blank != null ? B : esc(p.n);
    return (blank != null ? B : esc(p.pre)) + (p.att ? "" : " ") + H
  }

  function isPlain(r, f) {
    var p = parts(r, f);
    return !p.pre && !p.post
  }

  /* ---------- icons ---------- */
  var I = {
    build: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9" width="7" height="6" rx="1.5"/><rect x="13.5" y="9" width="7" height="6" rx="1.5"/><path d="M10.5 12h3"/><path d="M7 5.5h10" stroke-dasharray="2 2"/></svg>',
    blitz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6z"/></svg>',
    listen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    fam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><circle cx="5" cy="6" r="1.6"/><circle cx="19" cy="6" r="1.6"/><circle cx="5" cy="18" r="1.6"/><circle cx="19" cy="18" r="1.6"/><path d="M6.3 7.2l3.6 3M17.7 7.2l-3.6 3M6.3 16.8l3.6-3M17.7 16.8l-3.6-3"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20M10.5 8v5M8 10.5h5"/></svg>',
    surg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h9M4 18h16"/><path d="m16 10 4 4m0-4-4 4"/></svg>',
    cloze: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h17M3.5 16h11"/><rect x="8" y="10.4" width="8" height="3.4" rx="1.2" stroke-dasharray="2 1.6"/><path d="M3.5 12h3M17.5 12h3"/></svg>',
    mask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 8c3-1.5 6-1.5 9 0 3-1.5 6-1.5 9 0 0 5-2 9-5 9-2 0-3-1.5-4-3-1 1.5-2 3-4 3-3 0-5-4-5-9z"/><circle cx="8" cy="11" r="1.3" fill="currentColor"/><circle cx="16" cy="11" r="1.3" fill="currentColor"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
    radio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6" rx="1.5"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="6" cy="6" r="1.7"/><circle cx="12" cy="6" r="1.7" fill="currentColor"/><circle cx="18" cy="6" r="1.7"/><circle cx="6" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7" fill="currentColor"/><circle cx="6" cy="18" r="1.7"/><circle cx="12" cy="18" r="1.7" fill="currentColor"/><circle cx="18" cy="18" r="1.7"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1" fill="currentColor"/><rect x="13.5" y="5.5" width="4" height="13" rx="1" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>'
  };

  function kind(k, t) {
    return '<div class="gx-kind" tabindex="-1"><span class="gx-ki">' + I[k] + "</span>" + esc(t) + "</div>"
  }

  /* ---------- overlay plumbing ---------- */
  var BODY = $(".gy-body", O),
    SEG = $(".gx-seg", O),
    CNT = $(".gx-n", O),
    FOOT = $(".gx-foot", O),
    NEXT = $(".gy-next", O),
    SCR = $(".gx-scroll", O),
    BACK = $(".gy-back", O);
  var G = null,
    curMode = "hub",
    radioTok = 0,
    blitzT = 0;

  function stopAll() {
    stopSpeak();
    radioTok++;
    clearInterval(blitzT);
    blitzT = 0
  }

  function openGym(mode, arg) {
    var rv = document.getElementById("rview");
    if (rv && !rv.hidden) {
      var x = $(".rv-x", rv);
      x && x.click();
      setTimeout(function() {
        openGym(mode, arg)
      }, 260);
      return
    }
    O.hidden = false;
    document.documentElement.classList.add("gy-on");
    route(mode || "hub", arg)
  }

  function closeGym() {
    stopAll();
    O.hidden = true;
    G = null;
    document.documentElement.classList.remove("gy-on");
    flush();
    bumpUI()
  }
  window.openArena = openGym;
  /* the tiles of a role's English name, for the monthly check: the parts of the name and a few that do not belong */
  window.__nameTiles = function(id) {
    var r = BY[id];
    if (!r) return null;
    var tg = tilesFor(r, "en"),
      dn = distractors(r, "en", tg, tg.length >= 3 ? 2 : 3);
    return {
      target: tg.map(function(t) {
        return { t: t.t, sp: t.sp };
      }),
      extra: dn.map(function(t) {
        return { t: t.t, sp: t.sp };
      })
    };
  };

  function route(mode, arg) {
    stopAll();
    G = null;
    curMode = mode;
    FOOT.hidden = true;
    SEG.innerHTML = "";
    CNT.textContent = "";
    BACK.hidden = mode === "hub";
    O.className = "gx gy m-" + mode;
    var f = {
      hub: hub,
      build: startBuild,
      cloze: startCloze,
      listen: startListen,
      blitz: startBlitz,
      fam: famHub,
      zoom: startZoom,
      surg: startSurg,
      mask: startMask,
      iv: startIv,
      radio: radioSetup,
      map: mapView
    } [mode] || hub;
    f(arg);
    SCR.scrollTop = 0
  }
  $(".gy-x", O).addEventListener("click", closeGym);
  BACK.addEventListener("click", function() {
    route("hub")
  });
  document.addEventListener("keydown", function(e) {
    if (e.key !== "Escape" || O.hidden) return;
    var rv = document.getElementById("rview"),
      sh = document.getElementById("sheet");
    if (rv && !rv.hidden) return;
    if (sh && !sh.hidden) return;
    e.preventDefault();
    closeGym()
  });
  document.addEventListener("click", function(e) {
    var b = e.target.closest("[data-gy]");
    if (!b) return;
    e.preventDefault();
    var v = b.dataset.gy.split(":");
    openGym(v[0], v[1])
  });

  /* ---------- session engine ---------- */
  function session(k, rounds, render, again) {
    G = {
      k: k,
      rounds: rounds,
      i: 0,
      res: [],
      miss: [],
      xp: 0,
      render: render,
      again: again,
      ans: false
    };
    drawSeg();
    render(rounds[0]);
    focusTop()
  }

  function focusTop() {
    var k = $(".gx-kind", BODY);
    k && k.focus({
      preventScroll: true
    });
    SCR.scrollTop = 0
  }

  function drawSeg() {
    if (!G || !G.rounds) {
      SEG.innerHTML = "";
      CNT.textContent = "";
      return
    }
    SEG.innerHTML = G.rounds.map(function(_, i) {
      return '<i class="' + (i < G.res.length ? (G.res[i] ? "ok" : "no") : i === G.i ? "cur" : "") + '"></i>'
    }).join("");
    CNT.textContent = Math.min(G.i + 1, G.rounds.length) + "/" + G.rounds.length
  }

  function done(ok, id, xp, lbl) {
    if (!G) return;
    G.ans = true;
    G.res[G.i] = !!ok;
    if (!ok && id && G.miss.indexOf(id) < 0) G.miss.push(id);
    if (xp) {
      G.xp += xp;
      addXP(xp)
    }
    drawSeg();
    FOOT.hidden = false;
    NEXT.textContent = lbl || (G.i + 1 < G.rounds.length ? "הבא" : "לסיכום");
    setTimeout(function() {
      var fb = $(".gx-fb:not([hidden])", BODY);
      fb && fb.scrollIntoView && fb.scrollIntoView({
        block: "nearest",
        behavior: RM.matches ? "auto" : "smooth"
      })
    }, 60)
  }
  NEXT.addEventListener("click", function() {
    if (!G) return;
    if (G.next) return G.next();
    G.i++;
    G.ans = false;
    if (G.i >= G.rounds.length) return endScreen();
    FOOT.hidden = true;
    drawSeg();
    stopSpeak();
    G.render(G.rounds[G.i]);
    focusTop()
  });

  function burst(el) {
    if (RM.matches || !el) return;
    el.insertAdjacentHTML("beforeend", '<i class="burst gx-burst" aria-hidden="true"></i>')
  }

  function rowsOf(ids, title, sub) {
    if (!ids.length) return "";
    return '<h3 class="gx-sh">' + esc(title) + '</h3><p class="gx-sn">' + esc(sub) + '</p><div class="gx-rows">' + ids.map(function(id) {
      var r = BY[id];
      return r ? '<button class="gx-row" data-open="' + r.id + '">' + ic(r) + '<span class="gx-rt"><b>' + esc(r.he) + '</b><small dir="ltr">' + esc(prim(r)) + "</small></span></button>" : ""
    }).join("") + "</div>"
  }

  function endScreen() {
    var n = G.rounds.length,
      k = G.res.filter(Boolean).length,
      st = Math.round(k / n * 5),
      rk = rank();
    FOOT.hidden = true;
    SEG.innerHTML = "";
    CNT.textContent = "";
    S.n[G.k] = (S.n[G.k] || 0) + 1;
    save();
    var msg = k === n ? "מושלם. השמות האלה כבר שלכם." : k / n >= .7 ? "יפה מאוד. עוד סבב אחד, והם יישבו חזק." : k / n >= .4 ? "בדרך הנכונה. מה שפספסתם יחזור אליכם בקרוב." : "התחלה. כדאי לפתוח את הכרטיסים של מה שפספסתם, ולנסות שוב.";
    BODY.innerHTML = '<div class="gx-end"><div class="gx-stars" aria-hidden="true">' + [1, 2, 3, 4, 5].map(function(i) {
      return '<i class="' + (i <= st ? "on" : "") + '"></i>'
    }).join("") + '</div><p class="gx-score" tabindex="-1"><b>' + k + "</b> מתוך " + n + '</p><p class="gx-line">' + msg + '</p><div class="gy-xpline"><b dir="ltr">+' + G.xp + ' XP</b><span>דרגה: <b dir="ltr">' + esc(rk.en) + "</b>" + (rk.next ? " · עוד <bdi>" + rk.need + " XP</bdi> עד <span dir=\"ltr\">" + esc(rk.next) + "</span>" : "") + '</span><i><u style="width:' + rk.pct + '%"></u></i></div>' + rowsOf(G.miss, "לחזור עליהם", "לחצו כדי לפתוח את הכרטיס.") + '<div class="gx-endb"><button class="go" data-gyr="again">עוד סבב</button><button class="abtn" data-gyr="hub">לזירה</button></div></div>';
    var s = $(".gx-score", BODY);
    s && s.focus({
      preventScroll: true
    });
    SCR.scrollTop = 0
  }
  BODY.addEventListener("click", function(e) {
    var b = e.target.closest("[data-gyr]");
    if (!b) return;
    var a = b.dataset.gyr;
    if (a === "hub") return route("hub");
    if (a === "again" && G && G.again) return G.again();
    route(curMode)
  });

  /* ---------- HUB ---------- */
  function rankCard(big) {
    var rk = rank(),
      tx = todayXP(),
      sk = streak();
    return '<div class="gy-rank' + (big ? " big" : "") + '"><div class="gy-rk-top"><div><span class="gy-rk-l">הדרגה שלכם</span><b class="gy-rk-n" dir="ltr">' + esc(rk.en) + '</b><span class="gy-rk-he">' + esc(rk.he) + " · <bdi>" + S.xp + ' XP</bdi></span></div><div class="gy-ring" dir="ltr" style="--p:' + Math.min(100, Math.round(tx / GOAL * 100)) + '" aria-label="היום ' + tx + " מתוך " + GOAL + ' XP"><b>' + tx + "</b><small>/" + GOAL + '</small></div></div><div class="gy-bar" aria-hidden="true"><u style="width:' + rk.pct + '%"></u></div><p class="gy-rk-sub">' + (rk.next ? "עוד <bdi>" + rk.need + ' XP</bdi> עד <b dir="ltr">' + esc(rk.next) + "</b>" : "הגעתם לפסגה.") + (sk ? " · " + sk + " " + (sk === 1 ? "יום" : "ימים") + " ברצף" : "") + "</p></div>"
  }

  function row(mode, icon, title, sub, badge, dis) {
    return '<button class="bst-row gy-row' + (dis ? " dis" : "") + '" data-gym="' + mode + '"' + (dis ? ' aria-disabled="true"' : "") + '><span class="gx-ki">' + I[icon] + '</span><span class="bst-t"><b>' + title + "</b><small>" + sub + "</small></span>" + (badge ? "<em>" + badge + "</em>" : "") + "</button>"
  }

  function hub() {
    var p = pool(),
      weak = p.filter(function(r) {
        return strength(r.id, "en") < 3
      }).length,
      aiOk = sampleState === "ok",
      aiWait = sampleState === "wait";
    BODY.innerHTML = '<h2 class="gy-h">זירת האנגלית</h2><p class="gy-lead">כאן לומדים את השמות באנגלית ואת המילים שעושות פרומפט מדויק. רק לגעת, בלי להקליד.</p>' + rankCard() +
      '<section class="bst gy-sec"><h3 class="bst-h">לזכור את השמות</h3><p class="bst-sub">' + weak + " תפקידים במיקוד עוד לא יושבים חזק באנגלית.</p>" +
      row("build", "build", "בונים את השם", "מרכיבים את השם באנגלית מחלקים. הכי טוב כשהשם \"על קצה הלשון\".", weak ? Math.min(8, weak) : "") +
      row("build:he", "build", "בונים את השם בעברית", "אותו תרגיל, הפוך: מהשם באנגלית לשם בעברית.", "") +
      row("blitz", "blitz", "בליץ 60 שניות", "כמה שיותר שמות בדקה. רצף נכון מכפיל נקודות.", S.best.blitz ? "שיא " + S.best.blitz : "") +
      (canSpeak() ? row("listen", "listen", "מה שמעתם?", "שומעים את השם או את ההגדרה באנגלית, ובוחרים את התפקיד.", "") : "") +
      row("fam", "fam", "משפחות שמות", "writer, editor, designer: איך שם באנגלית בנוי, ואיך לבחור את המדויק.", FAMX.length) + "</section>" +
      '<section class="bst gy-sec"><h3 class="bst-h">לכתוב פרומפט מדויק</h3><p class="bst-sub">ההבדל בין "You are a writer" לבין התפקיד שבאמת צריך.</p>' +
      row("zoom", "zoom", "מכללי למדויק", "משימה, ותפקיד כללי מדי. בוחרים את התפקיד המדויק, ורואים את הפרומפט המלא.", "") +
      row("surg", "surg", "ניתוח פרומפט", "בפרומפט באנגלית יש שורה אחת שלא שייכת. מוצאים אותה ומתקנים.", "") +
      row("cloze", "cloze", "משלימים מונח", "משפט אמיתי מפרומפט, עם מילה מקצועית חסרה.", "") + "</section>" +
      '<section class="bst gy-sec"><h3 class="bst-h">עם Claude</h3><p class="bst-sub">' + (aiOk ? "תוכן חדש בכל פעם, שנכתב בשבילכם עכשיו." : aiWait ? "בודקים אם אפשר לשאול את Claude מתוך הדף…" : PWA ? "באפליקציה המותקנת, התכונות האלה נפתחות בגרסה שבתוך Claude, כשיש חיבור." : "זמין כשהדף פתוח בתוך Claude ומאושר לו לשאול את Claude.") + "</p>" + (PWA && !aiOk && !aiWait ? '<div class="gy-act"><button class="abtn" data-gclaude>לפתוח ב-Claude</button></div>' : "") +
      row("mask", "mask", "התחפושת", "Claude עונה בתור תפקיד סודי. מזהים מי מדבר לפי המילים והעדיפויות.", "", !aiOk) +
      row("iv", "mic", "ראיון עם תפקיד", "שואלים תפקיד שאלות מוכנות, והוא עונה באנגלית פשוטה, עם תקציר בעברית.", "", !aiOk) + "</section>" +
      '<section class="bst gy-sec"><h3 class="bst-h">בלי ידיים, ובמבט אחד</h3><p class="bst-sub">להאזין בדרך, ולראות איפה אתם עומדים.</p>' +
      (canSpeak() ? row("radio", "radio", "רדיו תפקידים", "שם, תרגום, הגדרה ומשפט לפרומפט, ברצף. אפשר לשים את הטלפון בכיס.", "") : "") +
      row("map", "map", "המפה שלי", "כל התפקידים לפי חוזק באנגלית ובעברית. לוחצים על נקודה חלשה ומתרגלים.", "") + "</section>";
    var h = $(".gy-h", BODY);
    h && h.setAttribute("tabindex", "-1")
  }
  BODY.addEventListener("click", function(e) {
    var b = e.target.closest("[data-gym]");
    if (!b) return;
    if (b.classList.contains("dis")) {
      if (PWA && sampleState === "none") return openClaude();
      toast(sampleState === "wait" ? "עוד רגע…" : "זמין רק כשהדף פתוח בתוך Claude");
      return
    }
    var v = b.dataset.gym.split(":");
    route(v[0], v[1])
  });

  /* ---------- 1. BUILD THE NAME ---------- */
  var SUF = ["writer", "reader", "checker", "raiser", "grapher", "ian", "ist", "or", "er", "ant"];

  function chunkEn(w) {
    var lo = w.toLowerCase();
    for (var i = 0; i < SUF.length; i++) {
      var s = SUF[i];
      if (lo.slice(-s.length) === s && w.length - s.length >= 3) return [w.slice(0, -s.length), w.slice(-s.length)]
    }
    var m = Math.ceil(w.length / 2);
    return [w.slice(0, m), w.slice(m)]
  }

  function chunkHe(w) {
    if (w.length <= 5) return w.split("");
    var n = Math.ceil(w.length / 3),
      o = [];
    for (var i = 0; i < w.length; i += n) o.push(w.slice(i, i + n));
    return o
  }

  function tilesFor(r, l) {
    var name = l === "he" ? r.he : prim(r),
      out = [];
    name.split(" ").forEach(function(w, i) {
      var ps = w.split("-");
      ps.forEach(function(p, j) {
        if (!p) return;
        out.push({
          t: p + (j < ps.length - 1 ? "-" : ""),
          sp: i > 0 && j === 0
        })
      })
    });
    if (out.length === 1) {
      out = (l === "he" ? chunkHe(name) : chunkEn(name)).map(function(t) {
        return {
          t: t,
          sp: false
        }
      })
    }
    if (l !== "he") out.forEach(function(o) {
      if (!/^[A-Z0-9&]{2,}/.test(o.t)) o.t = o.t.charAt(0).toLowerCase() + o.t.slice(1)
    });
    return out
  }

  function joinT(ts) {
    return ts.map(function(t, i) {
      return (i && t.sp ? " " : "") + t.t
    }).join("")
  }

  function distractors(r, l, target, n) {
    var have = {};
    target.forEach(function(t) {
      have[t.t.toLowerCase()] = 1
    });
    var out = [];
    decoys(r, 8).forEach(function(d) {
      tilesFor(d, l).forEach(function(t) {
        var k = t.t.toLowerCase();
        if (!have[k] && out.length < n) {
          have[k] = 1;
          out.push({
            t: t.t,
            sp: true,
            x: 1
          })
        }
      })
    });
    if (l !== "he" && target.length === 2 && !target[1].sp) {
      ["er", "or", "ist", "ian", "ant", "ing"].forEach(function(s) {
        if (!have[s] && out.length < n + 1) {
          have[s] = 1;
          out.push({
            t: s,
            sp: false,
            x: 1
          })
        }
      })
    }
    return shuffle(out).slice(0, n)
  }

  function startBuild(arg) {
    var l = "en",
      list;
    if (arg === "he") {
      l = "he";
      arg = ""
    }
    if (arg && arg.indexOf("ids") === 0) list = arg.slice(3).split(",").map(function(id) {
      return BY[id]
    }).filter(Boolean);
    else if (arg && BY[arg]) list = [BY[arg]];
    else if (arg === "weak") list = weakFirst(pool(), "en").slice(0, 5);
    else list = pickN(pool(), 8, l);
    if (!list.length) list = pickN(pool(), 8, l);
    var rounds = list.map(function(r) {
      return {
        r: r,
        l: l,
        retry: false
      }
    });
    session("build", rounds, renderBuild, function() {
      route("build", l === "he" ? "he" : "")
    })
  }

  function renderBuild(q) {
    var r = q.r,
      l = q.l,
      tg = tilesFor(r, l),
      dn = distractors(r, l, tg, tg.length >= 3 ? 2 : 3),
      all = shuffle(tg.map(function(t, i) {
        return {
          t: t.t,
          sp: t.sp,
          k: i
        }
      }).concat(dn.map(function(t, i) {
        return {
          t: t.t,
          sp: t.sp,
          k: "x" + i
        }
      })));
    q.tg = tg;
    q.all = all;
    q.sel = [];
    q.hint = false;
    var clue = l === "en" ? '<b class="gy-clue-n">' + esc(r.he) + "</b>" + (r.anc ? '<span class="gy-clue-a">' + esc(r.anc) + "</span>" : "") + "<p>" + esc(r.does) + "</p>" : '<b class="gy-clue-n" dir="ltr">' + esc(prim(r)) + "</b>" + say(prim(r), "sm") + '<p dir="ltr" lang="en">' + esc(r.dEn ? "Someone who " + r.dEn + "." : "") + "</p>";
    BODY.innerHTML = kind("build", l === "en" ? "בונים את השם באנגלית" : "בונים את השם בעברית") + '<div class="gy-clue">' + ic(r, "lg") + "<div>" + clue + '</div></div><p class="gx-q big">' + (l === "en" ? "איך קוראים לו באנגלית?" : "איך קוראים לו בעברית?") + '</p><p class="gx-hint">לוחצים על החלקים לפי הסדר. יש גם חלקים מיותרים.</p><div class="gy-slots" dir="' + (l === "en" ? "ltr" : "rtl") + '" aria-live="polite"></div><div class="gy-pool" dir="' + (l === "en" ? "ltr" : "rtl") + '">' + all.map(function(t, i) {
      return '<button class="gy-tile" data-gti="' + i + '">' + esc(t.t) + "</button>"
    }).join("") + '</div><div class="gy-act"><button class="abtn gy-hint">רמז: החלק הראשון</button><button class="abtn gy-clear">ניקוי</button></div><div class="gx-fb" hidden></div>';
    drawSlots(q)
  }

  function drawSlots(q) {
    var el = $(".gy-slots", BODY);
    if (!el) return;
    var h = "";
    for (var i = 0; i < q.tg.length; i++) {
      var s = q.sel[i];
      h += s != null ? '<button class="gy-slot on' + (q.all[s].sp && i ? " sp" : "") + '" data-gsi="' + i + '">' + esc(q.all[s].t) + "</button>" : '<span class="gy-slot' + (i && q.tg[i].sp ? " sp" : "") + '"></span>'
    }
    el.innerHTML = h;
    $$(".gy-tile", BODY).forEach(function(b) {
      b.disabled = q.sel.indexOf(+b.dataset.gti) >= 0 || G.ans
    })
  }
  BODY.addEventListener("click", function(e) {
    if (!G || G.k !== "build" || G.ans) return;
    var q = G.rounds[G.i];
    var t = e.target.closest(".gy-tile");
    if (t) {
      if (q.sel.length < q.tg.length) {
        q.sel.push(+t.dataset.gti);
        drawSlots(q);
        if (q.sel.length === q.tg.length) checkBuild(q)
      }
      return
    }
    var s = e.target.closest(".gy-slot.on");
    if (s) {
      q.sel.splice(+s.dataset.gsi, 1);
      drawSlots(q);
      return
    }
    if (e.target.closest(".gy-clear")) {
      q.sel = [];
      drawSlots(q);
      return
    }
    if (e.target.closest(".gy-hint")) {
      q.hint = true;
      var first = q.all.findIndex(function(x) {
        return x.k === 0
      });
      q.sel = [first];
      drawSlots(q);
      e.target.closest(".gy-hint").disabled = true;
      return
    }
  });

  function checkBuild(q) {
    var r = q.r,
      ok = q.sel.every(function(s, i) {
        return q.all[s].k === i
      }),
      got = joinT(q.sel.map(function(s) {
        return q.all[s]
      })),
      name = q.l === "en" ? prim(r) : r.he;
    if (!ok && got.toLowerCase() === joinT(q.tg).toLowerCase()) ok = true;
    $$(".gy-slot.on", BODY).forEach(function(b) {
      b.classList.add(ok ? "ok" : "no")
    });
    grade(r.id, q.l, ok);
    var fb = $(".gx-fb", BODY);
    fb.hidden = false;
    fb.className = "gx-fb " + (ok ? "ok" : "no");
    var words = r.enw && r.enw.length && q.l === "en" ? '<div class="cv-words gy-words">' + r.enw.map(function(w) {
      return '<span class="cv-w"><b dir="ltr" lang="en">' + esc(w[0]) + "</b><i>" + esc(w[1]) + "</i></span>"
    }).join('<span class="cv-plus" aria-hidden="true">+</span>') + "</div>" : "";
    var n = lcName(r);
    fb.innerHTML = '<p class="gx-v">' + (ok ? '<span class="gx-ok">נכון.</span> ' : '<span class="gx-no">כמעט.</span> השם הוא ') + '<b' + (q.l === "en" ? ' dir="ltr"' : "") + ">" + esc(name) + "</b> " + (q.l === "en" ? say(name, "sm") : "") + "</p>" + words + (q.l === "en" ? '<p class="gy-use" dir="ltr" lang="en">You are ' + art(n) + " <b>" + esc(n) + "</b>." + say("You are " + art(n) + " " + n + ".", "sm") + "</p>" : '<p class="gy-use">' + esc(prim(r)) + " = " + esc(r.he) + "</p>") + '<div class="gx-nb">' + ic(r) + "<span>" + esc(r.he) + ": " + esc(r.anc || "") + '</span><button class="abtn gy-open" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס</button></div>';
    if (ok && q.l === "en") speak(name);
    if (ok) burst($(".gy-slots", BODY));
    if (!ok && !q.retry) {
      G.rounds.push({
        r: r,
        l: q.l,
        retry: true
      })
    }
    done(ok, r.id, ok ? (q.hint ? 5 : 10) : 0)
  }

  /* ---------- 2. CLOZE ---------- */
  function clozeItems(n) {
    var tk = termsKnownMap(),
      items = [];
    pool().forEach(function(r) {
      (r.t || []).forEach(function(t, i) {
        var x = r.tx && r.tx[i];
        if (x && x[0].toLowerCase().indexOf(t[0].toLowerCase()) >= 0) items.push({
          r: r,
          i: i,
          known: !!tk[r.id + ":" + i]
        })
      })
    });
    var a = shuffle(items.filter(function(x) {
        return !x.known
      })),
      b = shuffle(items.filter(function(x) {
        return x.known
      }));
    return a.concat(b).slice(0, n)
  }

  function startCloze() {
    session("cloze", clozeItems(10), renderCloze, function() {
      route("cloze")
    })
  }

  function renderCloze(q) {
    var r = q.r,
      t = r.t[q.i],
      x = r.tx[q.i][0],
      at = x.toLowerCase().indexOf(t[0].toLowerCase()),
      seen = {};
    seen[t[0].toLowerCase()] = 1;
    var opts = [t[0]];
    shuffle(r.t.map(function(z) {
      return z[0]
    })).forEach(function(z) {
      if (!seen[z.toLowerCase()] && opts.length < 3) {
        seen[z.toLowerCase()] = 1;
        opts.push(z)
      }
    });
    decoys(r, 6).forEach(function(d) {
      (d.t || []).forEach(function(z) {
        if (!seen[z[0].toLowerCase()] && opts.length < 4) {
          seen[z[0].toLowerCase()] = 1;
          opts.push(z[0])
        }
      })
    });
    q.opts = shuffle(opts);
    q.hit = x.slice(at, at + t[0].length);
    q.pre = x.slice(0, at);
    q.post = x.slice(at + t[0].length);
    BODY.innerHTML = kind("cloze", "משלימים מונח") + '<p class="gx-q big">איזו מילה חסרה בפרומפט?</p><div class="gy-sent" dir="ltr" lang="en">' + esc(q.pre) + '<span class="gy-blank">______</span>' + esc(q.post) + '</div><p class="gx-hint">מתוך ארגז הכלים של <b>' + esc(r.he) + '</b> · <span dir="ltr">' + esc(prim(r)) + '</span></p><div class="gx-opts gy-opts" dir="ltr">' + q.opts.map(function(o, i) {
      return '<button data-gco="' + i + '">' + esc(o) + "</button>"
    }).join("") + '</div><div class="gx-fb" hidden></div>'
  }
  BODY.addEventListener("click", function(e) {
    if (!G || G.k !== "cloze" || G.ans) return;
    var b = e.target.closest("[data-gco]");
    if (!b) return;
    var q = G.rounds[G.i],
      r = q.r,
      t = r.t[q.i],
      pick = q.opts[+b.dataset.gco],
      ok = pick.toLowerCase() === t[0].toLowerCase();
    $$("[data-gco]", BODY).forEach(function(x) {
      x.disabled = true;
      var v = q.opts[+x.dataset.gco];
      if (v.toLowerCase() === t[0].toLowerCase()) x.classList.add("ok");
      else if (x === b) x.classList.add("no")
    });
    if (ok) {
      termKnown(r.id, q.i);
      burst(b)
    }
    var full = r.tx[q.i][0],
      fb = $(".gx-fb", BODY);
    fb.hidden = false;
    fb.className = "gx-fb " + (ok ? "ok" : "no");
    fb.innerHTML = '<p class="gx-v">' + (ok ? '<span class="gx-ok">נכון.</span>' : '<span class="gx-no">לא הפעם.</span>') + ' <b dir="ltr">' + esc(t[0]) + "</b> = " + esc(t[1]) + '</p><p class="gy-sent sm" dir="ltr" lang="en">' + esc(q.pre) + "<mark>" + esc(q.hit) + "</mark>" + esc(q.post) + " " + say(full, "sm") + '</p><p class="gx-y">' + esc(r.tx[q.i][1]) + '</p><div class="gx-nb">' + ic(r) + "<span><b>" + esc(r.he) + '</b> · <span dir="ltr">' + esc(prim(r)) + '</span></span><button class="abtn gy-open" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס</button></div>';
    done(ok, ok ? null : r.id, ok ? 8 : 0)
  });

  /* ---------- 3. LISTEN ---------- */
  function startListen() {
    var list = pickN(pool(), 10, "en");
    session("listen", list.map(function(r, i) {
      return {
        r: r,
        t: i % 2 ? "def" : "name"
      }
    }), renderListen, function() {
      route("listen")
    })
  }

  function listenText(q) {
    return q.t === "name" ? prim(q.r) : "Who " + q.r.dEn + "?"
  }

  function renderListen(q) {
    var r = q.r,
      opts = shuffle([r].concat(decoys(r, 3)));
    q.opts = opts;
    BODY.innerHTML = kind("listen", "מה שמעתם?") + '<p class="gx-q big">' + (q.t === "name" ? "איזה תפקיד שמעתם?" : "על מי מדברים?") + '</p><p class="gx-hint">' + (q.t === "name" ? "שם של תפקיד באנגלית. בחרו את השם בעברית." : "הגדרה באנגלית. בחרו את השם באנגלית.") + '</p><div class="gy-play-w"><button class="gy-play" data-glp="1" aria-label="השמעה">' + I.listen + '</button><button class="abtn gy-slow" data-glp=".75">לאט יותר</button></div><div class="gx-opts gy-opts"' + (q.t === "def" ? ' dir="ltr"' : "") + ">" + opts.map(function(o, i) {
      return '<button data-glo="' + i + '">' + ic(o) + "<span><b>" + esc(q.t === "name" ? o.he : prim(o)) + "</b></span></button>"
    }).join("") + '</div><div class="gx-fb" hidden></div>';
    speak(listenText(q))
  }
  BODY.addEventListener("click", function(e) {
    if (!G || G.k !== "listen") return;
    var q = G.rounds[G.i];
    var p = e.target.closest("[data-glp]");
    if (p) {
      speak(listenText(q), {
        rate: +p.dataset.glp
      });
      return
    }
    if (G.ans) return;
    var b = e.target.closest("[data-glo]");
    if (!b) return;
    var pick = q.opts[+b.dataset.glo],
      ok = pick.id === q.r.id,
      r = q.r;
    $$("[data-glo]", BODY).forEach(function(x) {
      x.disabled = true;
      var o = q.opts[+x.dataset.glo];
      if (o.id === r.id) x.classList.add("ok");
      else if (x === b) x.classList.add("no")
    });
    grade(r.id, "en", ok);
    if (!ok) mxConfuse(r.id, pick.id);
    else burst(b);
    var fb = $(".gx-fb", BODY);
    fb.hidden = false;
    fb.className = "gx-fb " + (ok ? "ok" : "no");
    fb.innerHTML = '<p class="gx-v">' + (ok ? '<span class="gx-ok">נכון.</span> ' : '<span class="gx-no">התשובה:</span> ') + "<b>" + esc(r.he) + '</b> · <b dir="ltr">' + esc(prim(r)) + "</b> " + say(prim(r), "sm") + '</p><p class="gy-sent sm" dir="ltr" lang="en">“' + esc(listenText(q)) + '”</p>' + (q.t === "def" ? '<p class="gx-y">' + esc(r.dHe || r.does) + "</p>" : "") + '<div class="gx-nb">' + ic(r) + "<span>" + esc(r.anc || r.he) + '</span><button class="abtn gy-open" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס</button></div>';
    done(ok, r.id, ok ? 8 : 0)
  });

  /* ---------- 4. BLITZ ---------- */
  var B = null;

  function startBlitz() {
    BODY.innerHTML = kind("blitz", "בליץ 60 שניות") + '<div class="gy-bl-intro"><p class="gx-q big">כמה שמות תספיקו בדקה?</p><ul class="gy-ul"><li>שלושה סוגי שאלות: עברית לאנגלית, אנגלית לעברית, והגדרה באנגלית.</li><li>רצף של תשובות נכונות מכפיל את הנקודות, עד <span dir="ltr">×4</span>.</li><li>טעות עולה שתי שניות ושוברת את הרצף.</li></ul>' + (S.best.blitz ? '<p class="gy-best">השיא שלכם: <b>' + S.best.blitz + "</b></p>" : "") + '<button class="go gy-big" data-gbl="go">יאללה, מתחילים</button></div>'
  }

  function blitzQ() {
    var p = B.pool,
      r;
    var tries = 0;
    do {
      r = rnd(p);
      tries++
    } while (B.recent.indexOf(r.id) >= 0 && tries < 20);
    B.recent.push(r.id);
    if (B.recent.length > 12) B.recent.shift();
    var t = rnd(["he2en", "he2en", "en2he", "def2en"]);
    if (t === "def2en" && !r.dEn) t = "he2en";
    var opts = shuffle([r].concat(decoys(r, 3)));
    return {
      r: r,
      t: t,
      opts: opts
    }
  }

  function blitzDraw() {
    var q = B.q,
      r = q.r,
      prompt = q.t === "he2en" ? '<b class="gy-bq">' + esc(r.he) + "</b>" : q.t === "en2he" ? '<b class="gy-bq" dir="ltr">' + esc(prim(r)) + "</b>" : '<p class="gy-bq sm" dir="ltr" lang="en">Who ' + esc(r.dEn) + "?</p>";
    var lab = q.t === "he2en" ? "באנגלית?" : q.t === "en2he" ? "בעברית?" : "מי זה?";
    $(".gy-bl-q", BODY).innerHTML = '<span class="srs-type">' + lab + "</span>" + prompt;
    $(".gy-grid", BODY).innerHTML = q.opts.map(function(o, i) {
      return '<button data-gbo="' + i + '"' + (q.t === "en2he" ? "" : ' dir="ltr"') + ">" + esc(q.t === "en2he" ? o.he : prim(o)) + "</button>"
    }).join("");
    $(".gy-grid", BODY).setAttribute("dir", q.t === "en2he" ? "rtl" : "ltr")
  }

  function blitzHud() {
    var m = B.combo >= 10 ? 4 : B.combo >= 6 ? 3 : B.combo >= 3 ? 2 : 1;
    B.mult = m;
    var el = $(".gy-hud", BODY);
    if (!el) return;
    $(".gy-sc b", el).textContent = B.score;
    var c = $(".gy-combo", el);
    c.textContent = "×" + m;
    c.classList.toggle("on", m > 1)
  }

  function blitzTick() {
    var left = Math.max(0, B.end - Date.now());
    var bar = $(".gy-timer u", BODY);
    bar && (bar.style.width = (left / 600) + "%");
    var tl = $(".gy-tl", BODY);
    tl && (tl.textContent = Math.ceil(left / 1000));
    if (left <= 0) blitzEnd()
  }

  function blitzGo() {
    B = {
      pool: pool(),
      recent: [],
      score: 0,
      combo: 0,
      mult: 1,
      ok: 0,
      n: 0,
      miss: [],
      end: Date.now() + 60000,
      lock: false
    };
    BODY.innerHTML = '<div class="gy-hud"><div class="gy-sc"><b>0</b><small>נקודות</small></div><span class="gy-combo" dir="ltr">×1</span><span class="gy-tl">60</span></div><div class="gy-timer" aria-hidden="true"><u></u></div><div class="gy-bl-q" aria-live="polite"></div><div class="gy-grid"></div>';
    B.q = blitzQ();
    blitzDraw();
    blitzT = setInterval(blitzTick, 100)
  }

  function blitzEnd() {
    clearInterval(blitzT);
    blitzT = 0;
    if (!B) return;
    var nb = B.score > (S.best.blitz || 0);
    if (nb) S.best.blitz = B.score;
    S.n.blitz = (S.n.blitz || 0) + 1;
    save();
    var xp = B.ok * 4 + (nb && B.score > 0 ? 20 : 0);
    addXP(xp);
    var acc = B.n ? Math.round(B.ok / B.n * 100) : 0;
    BODY.innerHTML = '<div class="gx-end"><p class="gx-score" tabindex="-1"><b>' + B.score + "</b>נקודות" + (nb && B.score ? " · שיא חדש!" : "") + '</p><p class="gx-line">' + B.ok + " נכונות מתוך " + B.n + " (" + acc + "%). השיא שלכם: " + (S.best.blitz || 0) + '.</p><div class="gy-xpline"><b dir="ltr">+' + xp + ' XP</b><span>דרגה: <b dir="ltr">' + esc(rank().en) + '</b></span><i><u style="width:' + rank().pct + '%"></u></i></div>' + rowsOf(B.miss.slice(0, 8), "נפלתם עליהם", "שווה לבנות את השמות האלה עוד פעם.") + '<div class="gx-endb"><button class="go" data-gbl="go">עוד דקה</button><button class="abtn" data-gyr="hub">לזירה</button></div>' + (B.miss.length ? '<button class="abtn gy-wide" data-gbl="fix">לבנות את השמות שפספסתי</button>' : "") + "</div>";
    if (nb && B.score) burst($(".gx-score", BODY));
    var s = $(".gx-score", BODY);
    s && s.focus({
      preventScroll: true
    })
  }
  BODY.addEventListener("click", function(e) {
    if (curMode !== "blitz") return;
    var g = e.target.closest("[data-gbl]");
    if (g) {
      if (g.dataset.gbl === "go") return blitzGo();
      if (g.dataset.gbl === "fix") {
        return route("build", "ids" + B.miss.slice(0, 8).join(","))
      }
    }
    var b = e.target.closest("[data-gbo]");
    if (!b || !B || B.lock || !blitzT) return;
    var q = B.q,
      pick = q.opts[+b.dataset.gbo],
      ok = pick.id === q.r.id,
      l = q.t === "en2he" ? "he" : "en";
    B.n++;
    if (ok) {
      B.ok++;
      B.combo++;
      blitzHud();
      B.score += 10 * B.mult;
      b.classList.add("ok");
      burst(b)
    } else {
      B.combo = 0;
      B.end -= 2000;
      b.classList.add("no");
      if (B.miss.indexOf(q.r.id) < 0) B.miss.push(q.r.id);
      mxConfuse(q.r.id, pick.id);
      $$("[data-gbo]", BODY).forEach(function(x) {
        if (q.opts[+x.dataset.gbo].id === q.r.id) x.classList.add("ok")
      });
      try {
        navigator.vibrate && navigator.vibrate(25)
      } catch (e) {}
    }
    grade(q.r.id, l, ok);
    blitzHud();
    B.lock = true;
    setTimeout(function() {
      if (!B || !blitzT) return;
      B.lock = false;
      B.q = blitzQ();
      blitzDraw()
    }, ok ? 260 : 850)
  });

  /* ---------- 5. FAMILIES ---------- */
  function famHub(arg) {
    if (arg) {
      var f = FAMX.filter(function(x) {
        return x.h === arg
      })[0];
      if (f) return famView(f)
    }
    BODY.innerHTML = kind("fam", "משפחות שמות") + '<p class="gx-q big">שם באנגלית בנוי כמו פאזל: מילה שאומרת "במה", ומילה שאומרת "מה".</p><p class="gx-hint">UX + designer, Line + editor. מי שמכיר את המשפחה, בוחר את המילה המדויקת בפרומפט.</p><div class="gy-fams">' + FAMX.map(function(f) {
      var st = f.ids.filter(function(id) {
        return strength(id, "en") >= 3
      }).length;
      return '<button class="gy-famb" data-gfam="' + f.h + '"><b dir="ltr">' + esc(f.h) + '</b><span>' + esc(f.he) + '</span><small>' + st + " מתוך " + f.ids.length + ' חזקים</small><i aria-hidden="true">' + f.ids.map(function(id) {
        return '<u class="' + (strength(id, "en") >= 3 ? "on" : "") + '"></u>'
      }).join("") + "</i></button>"
    }).join("") + "</div>"
  }

  function famView(f) {
    var p0 = parts(BY[f.ids[0]], f);
    BODY.innerHTML = kind("fam", "משפחת " + f.h) + '<div class="gy-fam-hero"><p class="gy-fam-pat" dir="ltr">' + pattern(p0, f, "") + '</p><p class="gy-fam-sub">' + esc(f.he) + " · " + f.ids.length + ' תפקידים. המילה שלפני <b dir="ltr">' + esc(f.h) + '</b> אומרת במה הוא עובד.</p></div><div class="gy-orbit" dir="ltr">' + f.ids.map(function(id) {
      var r = BY[id],
        p = parts(r, f);
      return '<button class="gy-chip' + (strength(id, "en") >= 3 ? " st" : "") + '" data-gfr="' + id + '"><i aria-hidden="true"></i>' + esc(modLabel(p, f)) + "</button>"
    }).join("") + '</div><div class="gy-fdet" aria-live="polite"><p class="gx-hint">לחצו על מילה כדי לראות את התפקיד.</p></div><div class="gy-act"><button class="go" data-gfq="' + f.h + '">חידון על המשפחה</button><button class="abtn" data-gfamback>כל המשפחות</button></div>'
  }

  function famDetail(r, f) {
    var p = parts(r, f);
    return '<div class="gy-fd"><div class="gy-fd-h">' + ic(r, "lg") + '<div><b dir="ltr" class="gy-fd-en">' + pattern(p, f) + "</b>" + say(prim(r), "sm") + '<span class="gy-fd-he">' + esc(r.he) + '</span></div></div><p dir="ltr" lang="en" class="gy-fd-d">' + (art(lcName(r)) === "an" ? "An " : "A ") + esc(lcName(r)) + " " + esc(r.dEn || "") + '.</p><p class="gy-fd-dh">' + esc(r.does) + '</p><button class="abtn" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס המלא</button></div>'
  }
  BODY.addEventListener("click", function(e) {
    if (curMode !== "fam") return;
    var b;
    if (b = e.target.closest("[data-gfam]")) return famView(FAMX.filter(function(x) {
      return x.h === b.dataset.gfam
    })[0]);
    if (e.target.closest("[data-gfamback]")) return famHub();
    if (b = e.target.closest("[data-gfr]")) {
      var f = FAMOF[b.dataset.gfr],
        r = BY[b.dataset.gfr];
      $$(".gy-chip", BODY).forEach(function(x) {
        x.classList.toggle("sel", x === b)
      });
      $(".gy-fdet", BODY).innerHTML = famDetail(r, f);
      speak(prim(r));
      return
    }
    if (b = e.target.closest("[data-gfq]")) {
      var fam = FAMX.filter(function(x) {
        return x.h === b.dataset.gfq
      })[0];
      var ids = shuffle(fam.ids.filter(function(id) {
        return !isPlain(BY[id], fam)
      })).slice(0, 6);
      session("famq", ids.map(function(id) {
        return {
          r: BY[id],
          f: fam
        }
      }), renderFamQ, function() {
        route("fam");
        famView(fam);
        $(".gy-act [data-gfq]", BODY).click()
      });
      return
    }
    if (!G || G.k !== "famq" || G.ans) return;
    var o = e.target.closest("[data-gfo]");
    if (!o) return;
    var q = G.rounds[G.i],
      ok = q.opts[+o.dataset.gfo].id === q.r.id,
      r2 = q.r;
    $$("[data-gfo]", BODY).forEach(function(x) {
      x.disabled = true;
      if (q.opts[+x.dataset.gfo].id === r2.id) x.classList.add("ok");
      else if (x === o) x.classList.add("no")
    });
    grade(r2.id, "en", ok);
    if (!ok) mxConfuse(r2.id, q.opts[+o.dataset.gfo].id);
    else burst(o);
    var fb = $(".gx-fb", BODY);
    fb.hidden = false;
    fb.className = "gx-fb " + (ok ? "ok" : "no");
    fb.innerHTML = '<p class="gx-v">' + (ok ? '<span class="gx-ok">נכון.</span> ' : '<span class="gx-no">התשובה:</span> ') + '<b dir="ltr">' + esc(prim(r2)) + "</b> " + say(prim(r2), "sm") + " = " + esc(r2.he) + '</p><p class="gx-y" dir="ltr" lang="en">You are ' + art(lcName(r2)) + " <b>" + esc(lcName(r2)) + "</b>.</p>";
    if (ok) speak(prim(r2));
    done(ok, r2.id, ok ? 8 : 0)
  });

  function renderFamQ(q) {
    var f = q.f,
      r = q.r,
      others = shuffle(f.ids.filter(function(id) {
        return id !== r.id
      })).slice(0, 3).map(function(id) {
        return BY[id]
      });
    q.opts = shuffle([r].concat(others));
    var p = parts(r, f);
    BODY.innerHTML = kind("fam", "חידון: משפחת " + f.h) + '<p class="gx-q big">' + esc(r.does) + '</p><p class="gy-fam-pat sm" dir="ltr">' + pattern(p, f, "____") + '</p><div class="gy-grid two" dir="ltr">' + q.opts.map(function(o, i) {
      return '<button data-gfo="' + i + '">' + esc(modLabel(parts(o, f), f)) + "</button>"
    }).join("") + '</div><div class="gx-fb" hidden></div>'
  }

  /* ---------- 6. ZOOM: vague -> precise ---------- */
  function startZoom() {
    var cand = pool().filter(function(r) {
      return FAMOF[r.id] && FAMOF[r.id].ids.length >= 3 && r.px
    });
    if (cand.length < 8) cand = ROLES.filter(function(r) {
      return FAMOF[r.id] && r.px
    });
    session("zoom", pickN(cand, 8, "en").map(function(r) {
      return {
        r: r,
        task: rnd(r.px)
      }
    }), renderZoom, function() {
      route("zoom")
    })
  }

  function preciseEN(r) {
    var n = lcName(r);
    return "You are " + art(n) + " " + n + (r.dEn ? ", who " + r.dEn : "") + ". You care about " + andJoin(r.stdEn || []) + "." + (r.outEn ? " Deliver: " + r.outEn + "." : "")
  }

  function preciseHE(r) {
    return "אתה " + r.he + (r.dHe ? ", ש" + r.dHe : "") + ". אתה מקפיד על " + heJoin(r.std || []) + "." + (r.out ? " התוצר: " + r.out + "." : "")
  }

  function renderZoom(q) {
    var r = q.r,
      f = FAMOF[r.id],
      mates = f.ids.filter(function(id) {
        return id !== r.id
      }).map(function(id) {
        return BY[id]
      }),
      pref = (r.cf || []).map(function(c) {
        return BY[c[0]]
      }).filter(function(x) {
        return x && mates.indexOf(x) >= 0
      });
    var others = pref.concat(shuffle(mates.filter(function(x) {
      return pref.indexOf(x) < 0
    }))).slice(0, 3);
    q.opts = shuffle([r].concat(others));
    BODY.innerHTML = kind("zoom", "מכללי למדויק") + '<p class="gx-task"><span>המשימה</span>' + esc(q.task) + '</p><div class="gy-vague" dir="ltr" lang="en"><s>You are ' + art(f.h) + " " + esc(f.h) + '.</s></div><p class="gx-q big">כללי מדי. איזה <span dir="ltr">' + esc(f.h) + "</span> בדיוק?</p>" + '<div class="gx-opts gy-opts" dir="ltr">' + q.opts.map(function(o, i) {
      var p = parts(o, f);
      return '<button data-gzo="' + i + '"><b>' + pattern(p, f) + "</b></button>"
    }).join("") + '</div><div class="gx-fb" hidden></div>'
  }
  BODY.addEventListener("click", function(e) {
    if (!G || G.k !== "zoom" || G.ans) return;
    var b = e.target.closest("[data-gzo]");
    if (!b) return;
    var q = G.rounds[G.i],
      r = q.r,
      pick = q.opts[+b.dataset.gzo],
      ok = pick.id === r.id;
    $$("[data-gzo]", BODY).forEach(function(x) {
      x.disabled = true;
      var o = q.opts[+x.dataset.gzo];
      x.insertAdjacentHTML("beforeend", '<small class="gy-he-sm" dir="rtl">' + esc(o.he) + "</small>");
      if (o.id === r.id) x.classList.add("ok");
      else if (x === b) x.classList.add("no")
    });
    grade(r.id, "en", ok);
    if (!ok) mxConfuse(r.id, pick.id);
    else burst(b);
    var diff = "";
    if (!ok) {
      var c = (r.cf || []).filter(function(x) {
        return x[0] === pick.id
      })[0];
      if (c) diff = '<div class="cv-cfd wh-diff"><div class="cv-cfx"><span>' + esc(pick.he) + "</span>" + esc(c[1]) + '</div><div class="cv-cfx me"><span>' + esc(r.he) + "</span>" + esc(c[2]) + "</div></div>";
      else diff = '<p class="gx-y">' + esc(pick.he) + ": " + esc(pick.does) + "</p>"
    }
    var en = preciseEN(r),
      fb = $(".gx-fb", BODY);
    fb.hidden = false;
    fb.className = "gx-fb " + (ok ? "ok" : "no");
    fb.innerHTML = '<p class="gx-v">' + (ok ? '<span class="gx-ok">בדיוק.</span> ' : '<span class="gx-no">המדויק כאן:</span> ') + "<b>" + esc(r.he) + '</b> · <b dir="ltr">' + esc(prim(r)) + "</b></p>" + diff + '<p class="gy-pp-l">הפרומפט המדויק</p><div class="gy-pp" dir="ltr" lang="en">' + esc(en) + " " + say(en, "sm") + '</div><p class="gy-pp-he">' + esc(preciseHE(r)) + '</p><div class="gy-act"><button class="abtn" data-gycopy="' + esc(en) + '">העתקה</button><button class="abtn" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס</button></div>';
    done(ok, r.id, ok ? 10 : 0)
  });
  O.addEventListener("click", function(e) {
    var b = e.target.closest("[data-gycopy]");
    if (!b) return;
    var t = b.dataset.gycopy;
    var fin = function() {
      toast("הועתק")
    };
    try {
      navigator.clipboard.writeText(t).then(fin, function() {
        fb2(t)
      })
    } catch (x) {
      fb2(t)
    }

    function fb2(t) {
      var a = document.createElement("textarea");
      a.value = t;
      a.style.position = "fixed";
      a.style.opacity = "0";
      document.body.appendChild(a);
      a.select();
      try {
        document.execCommand("copy");
        fin()
      } catch (e) {
        toast("לא הצלחתי להעתיק")
      }
      a.remove()
    }
  });

  /* ---------- 7. SURGERY ---------- */
  function startSurg() {
    var cand = pool().filter(function(r) {
      return r.tx && r.outEn && (r.cf || []).some(function(c) {
        var b = BY[c[0]];
        return b && b.tx && b.outEn
      })
    });
    session("surg", pickN(cand, 8, "en").map(function(r) {
      return mkSurg(r)
    }), renderSurg, function() {
      route("surg")
    })
  }

  function mkSurg(a) {
    var bs = (a.cf || []).map(function(c) {
        return BY[c[0]]
      }).filter(function(b) {
        return b && b.tx && b.outEn
      }),
      b = rnd(bs),
      k = rnd(["role", "task", "out"]),
      ti = Math.floor(Math.random() * a.tx.length),
      tj = Math.floor(Math.random() * b.tx.length);
    return {
      a: a,
      b: b,
      k: k,
      ti: ti,
      tj: tj,
      step: 1
    }
  }

  function surgLine(q, part, who) {
    var r = who || q.a;
    if (part === "role") {
      var n = lcName(r);
      return "You are " + art(n) + " " + n + "."
    }
    if (part === "task") return r === q.a ? r.tx[q.ti][0] : r.tx[r === q.b ? q.tj : 0][0];
    return "Deliver: " + r.outEn + "."
  }

  function renderSurg(q) {
    var lines = ["role", "task", "out"].map(function(p) {
      return {
        p: p,
        t: surgLine(q, p, p === q.k ? q.b : q.a)
      }
    });
    q.lines = lines;
    BODY.innerHTML = kind("surg", "ניתוח פרומפט") + '<p class="gx-q big">שתי שורות מתאימות זו לזו. אחת לא. איזו?</p><p class="gx-hint">קראו את שלוש השורות כפרומפט אחד, ולחצו על השורה שלא שייכת.</p><div class="gy-lines">' + lines.map(function(l, i) {
      return '<button class="gy-line" data-gsl="' + i + '"><span class="gy-ltag">' + {
        role: "תפקיד",
        task: "הוראה",
        out: "תוצר"
      } [l.p] + '</span><span dir="ltr" lang="en">' + esc(l.t) + "</span></button>"
    }).join("") + '</div><div class="gy-step2" hidden></div><div class="gx-fb" hidden></div>'
  }
  BODY.addEventListener("click", function(e) {
    if (!G || G.k !== "surg" || G.ans) return;
    var q = G.rounds[G.i];
    var l = e.target.closest("[data-gsl]");
    if (l && q.step === 1) {
      var i = +l.dataset.gsl,
        good = q.lines[i].p === q.k;
      q.s1 = good;
      q.step = 2;
      $$("[data-gsl]", BODY).forEach(function(x) {
        x.disabled = true;
        var p = q.lines[+x.dataset.gsl].p;
        if (p === q.k) x.classList.add("bad");
        else if (x === l) x.classList.add("no")
      });
      var cands = shuffle([q.a].concat(decoys(q.a, 6, function(x) {
        return x !== q.b && x.outEn && x.tx
      }).slice(0, 2)));
      q.c2 = cands;
      var s2 = $(".gy-step2", BODY);
      s2.hidden = false;
      s2.innerHTML = '<p class="gx-q">' + (good ? '<span class="gx-ok">נכון,</span> זו השורה.' : '<span class="gx-no">לא זו.</span> השורה הבעייתית מסומנת.') + " מה צריך לכתוב במקומה?</p>" + '<div class="gx-opts gy-opts" dir="ltr">' + cands.map(function(c, j) {
        return '<button data-gs2="' + j + '">' + esc(surgLine(q, q.k, c)) + "</button>"
      }).join("") + "</div>";
      setTimeout(function() {
        s2.scrollIntoView && s2.scrollIntoView({
          block: "nearest",
          behavior: RM.matches ? "auto" : "smooth"
        })
      }, 60);
      return
    }
    var o = e.target.closest("[data-gs2]");
    if (!o || q.step !== 2) return;
    var pick = q.c2[+o.dataset.gs2],
      ok2 = pick === q.a,
      a = q.a;
    $$("[data-gs2]", BODY).forEach(function(x) {
      x.disabled = true;
      var c = q.c2[+x.dataset.gs2];
      if (c === a) x.classList.add("ok");
      else if (x === o) x.classList.add("no")
    });
    if (!ok2) mxConfuse(a.id, pick.id);
    var ok = q.s1 && ok2;
    if (ok) burst(o);
    var healed = ["role", "task", "out"].map(function(p) {
        return surgLine(q, p, a)
      }).join(" "),
      heL = "אתה " + a.he + ". " + a.tx[q.ti][1] + " התוצר: " + a.out + ".";
    var c = (a.cf || []).filter(function(x) {
      return x[0] === q.b.id
    })[0];
    var fb = $(".gx-fb", BODY);
    fb.hidden = false;
    fb.className = "gx-fb " + (ok ? "ok" : ok2 || q.s1 ? "" : "no");
    fb.innerHTML = '<p class="gx-v">' + (ok ? '<span class="gx-ok">ניתוח מוצלח.</span>' : ok2 || q.s1 ? '<span class="gx-ok">חצי הצלחה.</span>' : '<span class="gx-no">הפעם לא.</span>') + " השורה הזרה הגיעה מהעולם של <b>" + esc(q.b.he) + '</b> (<span dir="ltr">' + esc(prim(q.b)) + "</span>).</p>" + (c ? '<div class="cv-cfd wh-diff"><div class="cv-cfx"><span>' + esc(q.b.he) + "</span>" + esc(c[1]) + '</div><div class="cv-cfx me"><span>' + esc(a.he) + "</span>" + esc(c[2]) + "</div></div>" : "") + '<p class="gy-pp-l">הפרומפט אחרי התיקון</p><div class="gy-pp" dir="ltr" lang="en">' + esc(healed) + " " + say(healed, "sm") + '</div><p class="gy-pp-he">' + esc(heL) + '</p><div class="gy-act"><button class="abtn" data-gycopy="' + esc(healed) + '">העתקה</button><button class="abtn" data-open="' + a.id + '"' + cardAria(a) + '>לכרטיס</button></div>';
    done(ok, a.id, ok ? 12 : (ok2 || q.s1) ? 6 : 0)
  });

  /* ---------- 8. MASQUERADE (Claude) ---------- */
  var TASKS = [
    ["Our school is launching a new homework app next month.", "בית הספר משיק אפליקציה חדשה לשיעורי בית בחודש הבא.", ["write", "mkt", "edu", "prod", "biz", "research", "photo", "video"]],
    ["We want more parents to come to the end-of-year event.", "רוצים שיותר הורים יגיעו לאירוע סוף השנה.", ["write", "mkt", "edu", "biz", "video", "photo", "audio"]],
    ["A small neighborhood bakery wants to sell more bread on weekdays.", "מאפייה שכונתית רוצה למכור יותר לחם באמצע השבוע.", ["write", "mkt", "biz", "photo", "video", "research"]],
    ["Our team keeps missing deadlines.", "הצוות שלנו לא עומד בלוחות הזמנים.", ["biz", "prod", "edu", "research"]],
    ["Customers say our support chatbot is confusing.", "לקוחות אומרים שבוט השירות שלנו מבלבל.", ["write", "prod", "research", "biz", "mkt"]],
    ["A museum wants teenagers to visit more often.", "מוזיאון רוצה שבני נוער יבקרו בו יותר.", ["write", "mkt", "edu", "photo", "video", "audio", "research"]],
    ["We need a short video about a new running shoe.", "צריך סרטון קצר על נעל ריצה חדשה.", ["video", "photo", "audio", "mkt", "write"]],
    ["We recorded a podcast interview, and it sounds messy.", "הקלטנו ראיון לפודקאסט, והוא נשמע מבולגן.", ["audio", "video", "write"]],
    ["Students forget what they learned last week.", "תלמידים שוכחים את מה שלמדו בשבוע שעבר.", ["edu", "research", "prod", "write"]],
    ["A startup wants to explain its product on one page.", "סטארטאפ רוצה להסביר את המוצר שלו בעמוד אחד.", ["write", "mkt", "prod", "photo", "biz"]],
    ["A city wants fewer noise complaints at night.", "עירייה רוצה פחות תלונות על רעש בלילה.", ["research", "biz", "write", "mkt", "prod", "audio"]],
    ["We are making a poster for a street food festival.", "אנחנו מכינים פוסטר לפסטיבל אוכל רחוב.", ["photo", "write", "mkt", "video"]]
  ];

  function startMask() {
    var list = pickN(pool(), 5, "en");
    session("mask", list.map(function(r) {
      var ts = TASKS.filter(function(t) {
        return t[2].indexOf(r.f) >= 0
      });
      var t = rnd(ts.length ? ts : TASKS);
      return {
        r: r,
        task: t,
        opts: shuffle([r].concat(decoys(r, 3)))
      }
    }), renderMask, function() {
      route("mask")
    })
  }

  function maskPrompt(q) {
    var r = q.r,
      others = q.opts.filter(function(o) {
        return o !== r
      }).map(prim).join(", ");
    return "You help a Hebrew-speaking learner practice recognizing professional roles in English.\nWrite how a " + prim(r) + " would respond to this request, fully in character, as that professional doing their real job:\nRequest: \"" + q.task[0] + "\"\nRules:\n- 45 to 70 words of plain English (B2 level). No headings, no lists.\n- Never name the profession or any job title, and never write \"as a\".\n- Show the role through its priorities, vocabulary and typical deliverable. This role cares about: " + andJoin(r.stdEn || []) + ". It typically delivers: " + (r.outEn || "") + ".\n- The answer must be clearly different from how these similar roles would answer: " + others + ".\nReturn only JSON: {\"text\":\"...\",\"tells\":[\"exact short phrase copied from text\",\"another exact phrase\"]}"
  }

  function renderMask(q) {
    BODY.innerHTML = kind("mask", "התחפושת") + '<p class="gx-task"><span>הבקשה</span><span dir="ltr" lang="en">' + esc(q.task[0]) + "</span><small>" + esc(q.task[1]) + '</small></p><div class="gy-mask loading" aria-busy="true"><p>Claude מתחפש לתפקיד סודי…</p><i></i><i></i><i></i></div><div class="gy-mask-q" hidden></div><div class="gx-fb" hidden></div>';
    var my = G;
    askJSON(maskPrompt(q)).then(function(v) {
      if (G !== my || curMode !== "mask") return;
      var text = String(v && v.text || "").trim();
      if (!text) throw {
        code: "parse"
      };
      q.text = text;
      q.tells = (v.tells || []).filter(function(x) {
        return typeof x === "string" && x.length > 2 && text.indexOf(x) >= 0
      }).slice(0, 3);
      var m = $(".gy-mask", BODY);
      m.classList.remove("loading");
      m.removeAttribute("aria-busy");
      m.innerHTML = '<p dir="ltr" lang="en" class="gy-mask-t">' + esc(text) + "</p>" + say(text, "sm");
      var qq = $(".gy-mask-q", BODY);
      qq.hidden = false;
      qq.innerHTML = '<p class="gx-q big">מי מדבר כאן?</p><div class="gx-opts gy-opts">' + q.opts.map(function(o, i) {
        return '<button data-gmo="' + i + '">' + ic(o) + '<span><b dir="ltr">' + esc(prim(o)) + "</b><i>" + esc(o.he) + "</i></span></button>"
      }).join("") + "</div>"
    }).catch(function(e) {
      if (G !== my) return;
      var m = $(".gy-mask", BODY);
      if (!m) return;
      m.classList.remove("loading");
      m.innerHTML = '<p class="gy-err">' + esc(aiErr(e)) + '</p><div class="gy-act"><button class="abtn" data-gmretry>לנסות שוב</button><button class="abtn" data-gmskip>לדלג</button></div>'
    })
  }
  BODY.addEventListener("click", function(e) {
    if (!G || G.k !== "mask") return;
    var q = G.rounds[G.i];
    if (e.target.closest("[data-gmretry]")) return renderMask(q);
    if (G.ans) return;
    if (e.target.closest("[data-gmskip]")) return done(false, null, 0);
    var b = e.target.closest("[data-gmo]");
    if (!b) return;
    var pick = q.opts[+b.dataset.gmo],
      r = q.r,
      ok = pick.id === r.id;
    $$("[data-gmo]", BODY).forEach(function(x) {
      x.disabled = true;
      var o = q.opts[+x.dataset.gmo];
      if (o.id === r.id) x.classList.add("ok");
      else if (x === b) x.classList.add("no")
    });
    grade(r.id, "en", ok);
    if (!ok) mxConfuse(r.id, pick.id);
    else burst(b);
    var t = esc(q.text);
    (q.tells || []).forEach(function(tl) {
      var et = esc(tl);
      t = t.split(et).join("<mark>" + et + "</mark>")
    });
    var mt = $(".gy-mask-t", BODY);
    mt && (mt.innerHTML = t);
    $(".gy-mask", BODY).classList.add("done");
    var fb = $(".gx-fb", BODY);
    fb.hidden = false;
    fb.className = "gx-fb " + (ok ? "ok" : "no");
    var n = lcName(r);
    fb.innerHTML = '<p class="gx-v">' + (ok ? '<span class="gx-ok">תפסתם אותו.</span> ' : '<span class="gx-no">מאחורי המסכה:</span> ') + "<b>" + esc(r.he) + '</b> · <b dir="ltr">' + esc(prim(r)) + "</b> " + say(prim(r), "sm") + "</p>" + (q.tells && q.tells.length ? '<p class="gx-y">מה הסגיר אותו: המילים המסומנות בטקסט. ' + esc(r.he) + " מקפיד על " + esc(heJoin(r.std || [])) + ".</p>" : '<p class="gx-y">' + esc(r.he) + " מקפיד על " + esc(heJoin(r.std || [])) + ".</p>") + '<p class="gy-use" dir="ltr" lang="en">In your prompt: You are ' + art(n) + " <b>" + esc(n) + '</b>.</p><div class="gx-nb">' + ic(r) + "<span>" + esc(r.anc || "") + '</span><button class="abtn gy-open" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס</button></div>';
    done(ok, r.id, ok ? 12 : 2)
  });

  /* ---------- 9. INTERVIEW (Claude) ---------- */
  var IVQ = [
    ["What do you need from me before you start?", "מה אתה צריך ממני לפני שמתחילים?"],
    ["What does great work look like in your job?", "איך נראית עבודה מצוינת אצלך?"],
    ["What is NOT your job?", "מה לא התפקיד שלך?"],
    ["Who do people confuse you with, and how are you different?", "עם מי מבלבלים אותך, ובמה אתה שונה?"],
    ["Which three words of your trade should I use in my prompts?", "אילו שלוש מילים מקצועיות כדאי לי לכתוב בפרומפט?"],
    ["What mistake do beginners make when they ask you for work?", "איזו טעות עושים מתחילים כשהם מבקשים ממך משהו?"],
    ["Write me a one-line prompt that hires you for a real task.", "כתוב לי פרומפט של שורה אחת שמגייס אותך למשימה אמיתית."]
  ];
  var IV = null;

  function startIv(arg) {
    if (arg && BY[arg]) return ivRoom(BY[arg]);
    var last = null;
    try {
      last = BY[localStorage.getItem("ra:last")]
    } catch (e) {}
    var picks = [];
    if (last) picks.push(last);
    weakFirst(pool(), "en").forEach(function(r) {
      if (picks.length < 7 && picks.indexOf(r) < 0) picks.push(r)
    });
    BODY.innerHTML = kind("mic", "ראיון עם תפקיד") + '<p class="gx-q big">את מי מראיינים?</p><p class="gx-hint">Claude עונה בתור בעל המקצוע, באנגלית פשוטה, עם תקציר בעברית. לוחצים על שאלות מוכנות.</p><div class="gx-opts gy-opts">' + picks.map(function(r) {
      return '<button data-givr="' + r.id + '">' + ic(r) + "<span><b>" + esc(r.he) + '</b><i dir="ltr">' + esc(prim(r)) + "</i></span></button>"
    }).join("") + '<button data-givr="?"><span class="gx-ki">' + I.mask + "</span><span><b>הפתעה</b><i>תפקיד אקראי מהמיקוד</i></span></button></div>"
  }

  function ivRoom(r) {
    IV = {
      r: r,
      asked: {},
      log: []
    };
    BODY.innerHTML = kind("mic", "ראיון") + '<div class="gy-clue">' + ic(r, "lg") + '<div><b class="gy-clue-n" dir="ltr">' + esc(prim(r)) + "</b>" + say(prim(r), "sm") + '<span class="gy-clue-a">' + esc(r.he) + '</span></div></div><div class="gy-log" aria-live="polite"></div><p class="gy-pp-l">לשאול:</p><div class="gy-qs">' + IVQ.map(function(q, i) {
      return '<button class="gy-q" data-givq="' + i + '"><b dir="ltr">' + esc(q[0]) + "</b><small>" + esc(q[1]) + "</small></button>"
    }).join("") + '</div><div class="gy-act"><button class="abtn" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס</button><button class="abtn" data-givnew>לראיין מישהו אחר</button></div>'
  }

  function ivPrompt(r, q) {
    var cf = (r.cf || []).map(function(c) {
      var o = BY[c[0]];
      return o ? prim(o) + " (" + c[1] + ")" : ""
    }).filter(Boolean).join("; ");
    return "You are a seasoned " + prim(r) + ". A Hebrew-speaking learner is interviewing you, to learn how to prompt AI with your role.\nStay consistent with these facts about your role:\n- What you do: " + (r.dEn || r.does) + "\n- You care about: " + andJoin(r.stdEn || []) + "\n- Typical deliverable: " + (r.outEn || "") + "\n- Terms of your trade: " + (r.t || []).map(function(t) {
      return t[0]
    }).join(", ") + "\n- Often confused with (Hebrew notes): " + cf + "\nQuestion: \"" + q + "\"\nAnswer in character, first person, in simple, clear English (B1 to B2), at most 70 words. Use one or two real terms of your trade. Then add a one-sentence summary in Hebrew.\nReturn only JSON: {\"en\":\"...\",\"he\":\"...\"}"
  }
  BODY.addEventListener("click", function(e) {
    if (curMode !== "iv") return;
    var b;
    if (b = e.target.closest("[data-givr]")) {
      var id = b.dataset.givr,
        r = id === "?" ? rnd(pool()) : BY[id];
      return ivRoom(r)
    }
    if (e.target.closest("[data-givnew]")) return startIv();
    if (e.target.closest("[data-givre]")) {
      var i0 = +e.target.closest("[data-givre]").dataset.givre;
      delete IV.asked[i0];
      var it = $('[data-givq="' + i0 + '"]', BODY);
      it && (it.disabled = false);
      var bl = e.target.closest(".gy-bub");
      bl && bl.remove();
      return
    }
    if (!(b = e.target.closest("[data-givq]")) || !IV) return;
    var i = +b.dataset.givq;
    if (IV.asked[i]) return;
    IV.asked[i] = 1;
    b.disabled = true;
    var r2 = IV.r,
      q = IVQ[i],
      log = $(".gy-log", BODY);
    log.insertAdjacentHTML("beforeend", '<div class="gy-bub me" dir="ltr" lang="en">' + esc(q[0]) + '</div><div class="gy-bub them wait" data-giva="' + i + '"><span class="gy-dots"><i></i><i></i><i></i></span></div>');
    var el = $('[data-giva="' + i + '"]', BODY);
    el.scrollIntoView && el.scrollIntoView({
      block: "nearest",
      behavior: RM.matches ? "auto" : "smooth"
    });
    var my = IV;
    askJSON(ivPrompt(r2, q[0])).then(function(v) {
      if (IV !== my) return;
      var en = String(v && v.en || "").trim(),
        he = String(v && v.he || "").trim();
      if (!en) throw {
        code: "parse"
      };
      el.classList.remove("wait");
      el.innerHTML = '<div class="gy-bub-h">' + ic(r2) + '<b dir="ltr">' + esc(prim(r2)) + "</b>" + say(en, "sm") + '</div><p dir="ltr" lang="en">' + esc(en) + "</p>" + (he ? '<p class="gy-bub-he">' + esc(he) + "</p>" : "");
      addXP(5)
    }).catch(function(err) {
      if (IV !== my) return;
      el.classList.remove("wait");
      el.innerHTML = '<p class="gy-err">' + esc(aiErr(err)) + '</p><button class="abtn" data-givre="' + i + '">לנסות שוב</button>'
    })
  });

  /* ---------- 10. RADIO ---------- */
  var RD = {
    list: [],
    i: 0,
    on: false,
    rate: 1,
    he: true,
    src: "weak"
  };

  function radioSetup() {
    var n = pool().length;
    BODY.innerHTML = kind("radio", "רדיו תפקידים") + '<p class="gx-q big">מה להשמיע?</p><div class="gx-opts gy-opts"><button data-grsrc="weak"><span class="gx-ki">' + I.map + '</span><span><b>החלשים שלי באנגלית</b><i>15 תפקידים, מהחלש לחזק</i></span></button><button data-grsrc="focus"><span class="gx-ki">' + I.fam + '</span><span><b>כל המיקוד שלי</b><i>' + n + ' תפקידים, בסדר אקראי</i></span></button><button data-grsrc="new"><span class="gx-ki">' + I.build + '</span><span><b>התפקידים החדשים בסדנה</b><i>17 כרטיסים שנוספו עכשיו</i></span></button></div>' +
      '<p class="gy-pp-l">קצב</p><div class="pm-sw gy-seg3" role="group" aria-label="קצב"><button data-grrate="0.85" aria-pressed="' + (RD.rate === .85) + '">רגוע</button><button data-grrate="1" aria-pressed="' + (RD.rate === 1) + '">רגיל</button><button data-grrate="1.15" aria-pressed="' + (RD.rate === 1.15) + '">מהיר</button></div>' +
      (canSpeakHe() ? '<label class="gy-tog"><input type="checkbox" data-grhe' + (RD.he ? " checked" : "") + "> להשמיע גם את השם בעברית</label>" : '<p class="gx-hint">אין במכשיר הזה קול בעברית, אז השם בעברית יופיע רק על המסך.</p>')
  }
  var NEWIDS = ["conv", "contentdes", "infoarch", "eic", "sensitivity", "growth", "crisis", "elearn", "stat", "mleng", "aiethic", "uidesign", "game", "animator", "typo", "producer", "mixing"];

  function radioStart(src) {
    RD.src = src;
    RD.list = src === "weak" ? weakFirst(pool(), "en").slice(0, 15) : src === "new" ? NEWIDS.map(function(id) {
      return BY[id]
    }).filter(Boolean) : shuffle(pool());
    RD.i = 0;
    radioPlayer();
    radioPlay()
  }

  function radioLines(r) {
    var n = lcName(r),
      L = [{
        t: prim(r),
        l: "en",
        k: "n"
      }];
    if (RD.he && canSpeakHe()) L.push({
      t: r.he,
      l: "he",
      k: "h"
    });
    if (r.dEn) L.push({
      t: "A " + n + " " + r.dEn + ".",
      l: "en",
      k: "d"
    });
    L.push({
      t: "In a prompt: You are " + art(n) + " " + n + ". You care about " + (r.stdEn && r.stdEn[0] || "quality") + ".",
      l: "en",
      k: "p"
    });
    return L
  }

  function radioPlayer() {
    var r = RD.list[RD.i];
    if (!r) return;
    BODY.innerHTML = kind("radio", "רדיו תפקידים") + '<div class="gy-radio"><div class="gy-rnow">' + ic(r, "xl") + '<b class="gy-ren" dir="ltr">' + esc(prim(r)) + '</b><span class="gy-rhe">' + esc(r.he) + '</span><p class="gy-rline" dir="ltr" lang="en" aria-live="polite"></p></div><div class="gy-rbar"><u style="width:' + Math.round((RD.i + 1) / RD.list.length * 100) + '%"></u></div><p class="gy-rcount">' + (RD.i + 1) + " מתוך " + RD.list.length + '</p><div class="gy-rctl"><button class="gx-x" data-grc="prev" aria-label="הקודם">' + I.prev + '</button><button class="gy-rpp" data-grc="pp" aria-label="' + (RD.on ? "עצירה" : "השמעה") + '">' + (RD.on ? I.pause : I.play) + '</button><button class="gx-x" data-grc="next" aria-label="הבא">' + I.next + '</button></div><div class="gy-act"><button class="abtn" data-open="' + r.id + '"' + cardAria(r) + '>לכרטיס</button><button class="abtn" data-grc="list">רשימה אחרת</button></div></div>'
  }

  function sleep(ms, tok) {
    return new Promise(function(res) {
      setTimeout(function() {
        res(tok === radioTok)
      }, ms)
    })
  }

  function radioPlay() {
    radioTok++;
    var tok = radioTok;
    RD.on = true;
    var pp = $(".gy-rpp", BODY);
    pp && (pp.innerHTML = I.pause, pp.setAttribute("aria-label", "עצירה"));
    (function loop() {
      if (tok !== radioTok || curMode !== "radio") return;
      var r = RD.list[RD.i];
      if (!r) {
        RD.on = false;
        radioPlayer();
        toast("הרשימה נגמרה");
        return
      }
      var L = radioLines(r),
        k = 0;
      (function nextLine() {
        if (tok !== radioTok) return;
        if (k >= L.length) {
          addXP(2);
          rs(r.id).t = Date.now();
          save();
          sleep(900, tok).then(function(ok) {
            if (!ok) return;
            RD.i++;
            if (RD.i >= RD.list.length) {
              RD.on = false;
              RD.i = RD.list.length - 1;
              radioPlayer();
              toast("הרשימה נגמרה");
              return
            }
            radioPlayer();
            loop()
          });
          return
        }
        var ln = L[k],
          el = $(".gy-rline", BODY);
        if (el) {
          el.textContent = ln.k === "h" ? "" : ln.k === "n" ? "" : ln.t;
          el.setAttribute("dir", ln.l === "he" ? "rtl" : "ltr")
        }
        $$(".gy-ren,.gy-rhe", BODY).forEach(function(x) {
          x.classList.remove("live")
        });
        var hl = ln.k === "n" ? $(".gy-ren", BODY) : ln.k === "h" ? $(".gy-rhe", BODY) : null;
        hl && hl.classList.add("live");
        speak(ln.t, {
          lang: ln.l,
          rate: RD.rate
        }).then(function() {
          return sleep(450, tok)
        }).then(function(ok) {
          if (!ok) return;
          k++;
          nextLine()
        })
      })()
    })()
  }

  function radioPause() {
    radioTok++;
    stopSpeak();
    RD.on = false;
    var pp = $(".gy-rpp", BODY);
    pp && (pp.innerHTML = I.play, pp.setAttribute("aria-label", "השמעה"))
  }
  BODY.addEventListener("click", function(e) {
    if (curMode !== "radio") return;
    var b;
    if (b = e.target.closest("[data-grsrc]")) return radioStart(b.dataset.grsrc);
    if (b = e.target.closest("[data-grrate]")) {
      RD.rate = +b.dataset.grrate;
      $$("[data-grrate]", BODY).forEach(function(x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false")
      });
      return
    }
    if (b = e.target.closest("[data-grhe]")) {
      RD.he = b.checked;
      return
    }
    if (!(b = e.target.closest("[data-grc]"))) return;
    var c = b.dataset.grc;
    if (c === "pp") return RD.on ? radioPause() : radioPlay();
    if (c === "list") {
      radioPause();
      return radioSetup()
    }
    var was = RD.on;
    radioPause();
    RD.i = clamp(RD.i + (c === "next" ? 1 : -1), 0, RD.list.length - 1);
    radioPlayer();
    if (was) radioPlay()
  });

  /* ---------- 11. MAP ---------- */
  var mapLang = "en";

  function mapView(arg) {
    if (arg === "bk") setTimeout(function() {
      var t = $(".gy-bk", BODY);
      t && t.scrollIntoView && t.scrollIntoView({
        block: "center"
      })
    }, 80);
    var all = ROLES,
      en = all.filter(function(r) {
        return strength(r.id, "en") >= 3
      }).length,
      he = all.filter(function(r) {
        return strength(r.id, "he") >= 3
      }).length,
      tk = termsKnownMap(),
      tt = 0,
      tkn = 0;
    all.forEach(function(r) {
      (r.t || []).forEach(function(_, i) {
        tt++;
        tk[r.id + ":" + i] && tkn++
      })
    });
    var pr = function(l, a, b, c) {
      return '<div class="prow"><span>' + l + "</span><b>" + a + " מתוך " + b + '</b><i><u style="width:' + (b ? Math.round(a / b * 100) : 0) + "%;background:var(--" + c + ')"></u></i></div>'
    };
    BODY.innerHTML = kind("map", "המפה שלי") + rankCard(true) + '<div class="blk gy-stats">' + pr("שמות באנגלית שיושבים חזק", en, all.length, "star") + pr("שמות בעברית שיושבים חזק", he, all.length, "star-s") + pr("מילים מקצועיות שאני מכיר", tkn, tt, "act") + '</div><div class="pm-sw gy-seg3 two" role="group" aria-label="איזו שפה להציג"><button data-gml="en" aria-pressed="' + (mapLang === "en") + '">English</button><button data-gml="he" aria-pressed="' + (mapLang === "he") + '">עברית</button></div><div class="gy-heat">' + Object.keys(FAMS).map(function(f) {
      var rr = ROLES.filter(function(r) {
        return r.f === f
      });
      return '<div class="gy-hf"><span class="gy-hfn">' + esc(FAMS[f].n) + '</span><div class="gy-hd">' + rr.map(function(r) {
        var s = strength(r.id, mapLang);
        return '<button class="gy-dot s' + s + '" data-open="' + r.id + '" title="' + esc(r.he + " · " + prim(r)) + '" aria-label="' + esc(prim(r) + ", " + r.he + ": " + s + " מתוך 5") + '"></button>'
      }).join("") + "</div></div>"
    }).join("") + '</div><div class="gy-legend" aria-hidden="true"><span><i class="gy-dot s0"></i>עוד לא</span><span><i class="gy-dot s2"></i>מתחזק</span><span><i class="gy-dot s4"></i>חזק</span></div><div class="gy-act col"><button class="go" data-gy="build:weak">לבנות את 5 החלשים שלי</button><button class="abtn" data-gym="blitz">בליץ 60 שניות</button></div><section class="bst gy-sec"><h3 class="bst-h">שמירה וגיבוי לקובץ</h3><p class="bst-sub" data-dgstat></p><div class="gy-act"><button class="go" type="button" data-dgopen>גיבוי ושחזור</button></div></section><section class="bst gy-sec"><h3 class="bst-h">גיבוי והעברת התקדמות</h3><p class="bst-sub">מעבירים את כל ההתקדמות בין הגרסה שבתוך Claude לבין האפליקציה המותקנת: מעתיקים קוד כאן, ומדביקים אותו בגרסה השנייה.</p><div class="gy-act"><button class="go" data-gbk="copy">העתקת קוד גיבוי</button></div><textarea class="gy-bk" dir="ltr" rows="3" placeholder="RW1:… או ROLES1:…" aria-label="קוד גיבוי"></textarea><div class="gy-act"><button class="abtn" data-gbk="load">שחזור מהקוד</button></div></section>'
  }
  BODY.addEventListener("click", function(e) {
    if (curMode !== "map") return;
    var k = e.target.closest("[data-gbk]");
    if (k) return backup(k);
    var b = e.target.closest("[data-gml]");
    if (!b) return;
    mapLang = b.dataset.gml;
    mapView()
  });
  O.addEventListener("click", function(e) {
    if (e.target.closest("[data-gclaude]")) {
      e.preventDefault();
      openClaude()
    }
  });

  function bkCode() {
    return RAX.code()
  }

  function backup(b) {
    var a = b.dataset.gbk;
    if (a === "copy") {
      var t;
      try {
        t = bkCode()
      } catch (e) {
        return toast("לא הצלחתי ליצור קוד")
      }
      S.bk = Date.now();
      save();
      bumpUI();
      var ta = $(".gy-bk", BODY);
      ta.value = t;
      var ok = function() {
        toast("הקוד הועתק. הדביקו אותו בגרסה השנייה")
      };
      try {
        navigator.clipboard.writeText(t).then(ok, function() {
          ta.value = t;
          ta.select();
          toast("סמנו והעתיקו את הקוד מהתיבה")
        })
      } catch (e) {
        ta.value = t;
        ta.select();
        toast("סמנו והעתיקו את הקוד מהתיבה")
      }
      return
    }
    if (a === "load") {
      var v = ($(".gy-bk", BODY).value || "").trim();
      if (v.indexOf("RW1:") !== 0 && v.indexOf("ROLES1:") !== 0) return toast("זה לא נראה כמו קוד גיבוי");
      if (!b.dataset.sure) {
        b.dataset.sure = "1";
        b.textContent = "בטוחים? זה יחליף את ההתקדמות כאן";
        return
      }
      var rr = RAX.load(v);
      if (!rr.ok) return toast(rr.msg);
      toast("ההתקדמות שוחזרה. טוען מחדש…");
      setTimeout(function() {
        try {
          location.reload()
        } catch (e) {}
      }, 900)
    }
  }

  /* ---------- hooks into the app: home block, practice entry, role card ---------- */
  function homeBlock() {
    var rk = rank(),
      tx = todayXP();
    return '<section class="blk gy-home"><div class="blk-h"><h3>אנגלית לפרומפטים</h3><button data-gy="hub">לזירה</button></div><div class="gy-hm"><div><b dir="ltr">' + esc(rk.en) + '</b><span><bdi>' + S.xp + " XP</bdi> · היום " + tx + " מתוך " + GOAL + '</span></div><div class="gy-bar"><u style="width:' + Math.min(100, Math.round(tx / GOAL * 100)) + '%"></u></div></div><div class="gy-hb"><button class="go" data-gy="build:weak">5 שמות באנגלית</button><button class="abtn" data-gy="blitz">בליץ 60 שניות</button></div>' + (needBackup() ? '<p class="gy-bknote">' + (lastBk() ? "עבר שבוע מאז הגיבוי האחרון." : "עוד לא גיביתם את ההתקדמות.") + ' <button class="gy-linkbtn" data-gy="map:bk">לגבות עכשיו</button></p>' : "") + '</section>'
  }
  var home = document.getElementById("home");

  function injHome() {
    if (!home || home.querySelector(".gy-home")) return;
    var at = home.querySelector(".blk.lessons") || null;
    var tmp = document.createElement("div");
    tmp.innerHTML = homeBlock();
    var el = tmp.firstChild;
    if (at) at.parentNode.insertBefore(el, at);
    else home.appendChild(el)
  }
  if (home) {
    new MutationObserver(function() {
      injHome()
    }).observe(home, {
      childList: true
    });
    injHome()
  }

  function bumpUI() {
    if (home) {
      var o = home.querySelector(".gy-home");
      if (o) {
        var t = document.createElement("div");
        t.innerHTML = homeBlock();
        o.replaceWith(t.firstChild)
      }
    }
    var en = document.getElementById("gyEntry");
    if (en) {
      var m = $(".gx-e-m", en);
      m && (m.innerHTML = 'דרגה: <bdi>' + esc(rank().en) + "</bdi> · <bdi>" + S.xp + " XP</bdi>. שמות, מונחים ופרומפטים מדויקים באנגלית.")
    }
  }
  bumpUI();
  var rv = document.getElementById("rview");

  function injCard() {
    if (!rv || rv.hidden) return;
    var sec = rv.querySelector(".sl-check");
    if (!sec || sec.querySelector(".gy-hook")) return;
    var id = null;
    try {
      id = localStorage.getItem("ra:last")
    } catch (e) {}
    if (!id || !BY[id]) return;
    sec.insertAdjacentHTML("beforeend", '<div class="gy-hook"><p class="gy-pp-l">באנגלית</p><div class="gy-act"><button class="abtn" data-gy="build:' + id + '">לבנות את השם</button>' + (sampleState === "ok" ? '<button class="abtn" data-gy="iv:' + id + '">ראיון עם התפקיד</button>' : "") + "</div></div>")
  }
  if (rv) new MutationObserver(function() {
    injCard()
  }).observe(rv, {
    childList: true,
    subtree: true
  });
})();
