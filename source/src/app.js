! function() {
  "use strict";
  var e = function(e, t) {
      return (t || document).querySelector(e)
    },
    t = function(e, t) {
      return Array.prototype.slice.call((t || document).querySelectorAll(e))
    };

  function a(e) {
    return String(null == e ? "" : e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  }! function() {
    var e = {
        plan: "navy",
        create: "azure",
        refine: "cyan",
        check: "steel",
        guide: "sky"
      },
      t = {
        write: "azure",
        mkt: "sky",
        edu: "cyan",
        prod: "navy",
        biz: "steel",
        research: "navy",
        photo: "sky",
        video: "azure",
        audio: "cyan"
      };
    window.STAGES && Object.keys(e).forEach(function(t) {
      STAGES[t] && (STAGES[t].c = e[t])
    }), Object.keys(t).forEach(function(e) {
      FAMS[e] && (FAMS[e].c = t[e])
    })
  }();
  var n = {
      mx: 1,
      srs: 1,
      srsNew: 1,
      learned: 1,
      termsKnown: 1,
      focus: 1,
      days: 1,
      lib: 1,
      lessons: 1
    },
    s = !1,
    i = function() {
      try {
        return JSON.parse(localStorage.getItem("ra:__ts")) || {}
      } catch (e) {
        return {}
      }
    }();

  function r(e) {
    if (!s && n[e]) {
      i[e] = Date.now();
      try {
        localStorage.setItem("ra:__ts", JSON.stringify(i))
      } catch (e) {}
      window.__sync && window.__sync()
    }
  }
  var o = function(e, t) {
      try {
        var a = localStorage.getItem("ra:" + e);
        return null == a ? t : JSON.parse(a)
      } catch (e) {
        return t
      }
    },
    c = function(e, t) {
      try {
        localStorage.setItem("ra:" + e, JSON.stringify(t))
      } catch (e) {}
      r(e)
    };

  function d() {
    return Math.floor((Date.now() - 6e4 * (new Date).getTimezoneOffset()) / 864e5)
  }
  document.addEventListener("learnedchange", function(e) {
    r("learned"), e.detail && isLearned(e.detail) && h("learn")
  }), document.addEventListener("focuschange", function() {
    r("focus")
  });
  var l = o("days", {});

  function h(e, t) {
    var a = d(),
      n = l[a] || (l[a] = {});
    n[e] = (n[e] || 0) + (t || 1);
    var s = Object.keys(l);
    s.length > 120 && s.sort().slice(0, s.length - 120).forEach(function(e) {
      delete l[e]
    }), c("days", l), document.dispatchEvent(new CustomEvent("actchange"))
  }

  function u(e) {
    var t = l[e];
    return !(!t || !(t.srs || t.terms || t.who || t.game || t.studio || t.learn || t.check || t.lesson))
  }

  function p(e) {
    return ROLES.filter(function(t) {
      return t.id === e
    })[0]
  }
  var f = null;

  function m() {
    if (f) return f;
    var e = o("srs", {}),
      t = d(),
      a = {},
      lvs = MASTERY.all();
    return ROLES.forEach(function(n) {
      var s = n.k ? ["a", "b", "c"] : ["a", "b"],
        i = 0,
        r = 0,
        o = !1,
        c = null;
      s.forEach(function(a) {
        var s = e[n.id + ":" + a];
        if (s) {
          r++, i += s.b, s.due <= t && (o = !0);
          var d = s.due - t;
          (null === c || d < c) && (c = d)
        }
      });
      var d = Math.min(5, Math.round(i / s.length)),
        l = isLearned(n.id);
      l && (d = Math.max(d, 3)), a[n.id] = {
        s: d,
        lv: lvs[n.id],
        st: MASTERY.LV[lvs[n.id]].k,
        due: o,
        next: c
      }
    }), f = a
  }

  function g() {
    var e = o("mx", null);
    return e && "object" == typeof e || (e = {}), e.r = e.r || {}, e.cx = e.cx || {}, e.today = e.today || {
      d: 0,
      ids: []
    }, e
  } ["srschange", "learnedchange", "syncload", "mxchange", "gxend", "masterychange"].forEach(function(e) {
    document.addEventListener(e, function() {
      f = null
    }, !0)
  });
  var v = g();

  function b(e) {
    return v.r[e] || (v.r[e] = {
      he: 0,
      en: 0,
      lap: 0,
      slow: 0
    })
  }

  function w(e, t, a) {
    var n = b(e);
    n[t] = Math.max(0, Math.min(6, Math.round(10 * ((n[t] || 0) + a)) / 10))
  }

  function y(e, t, a) {
    if (e && t && e !== t) {
      var n = [e, t].sort().join("|");
      v.cx[n] = Math.max(0, Math.min(6, (v.cx[n] || 0) + (null == a ? 1 : a))), v.cx[n] || delete v.cx[n]
    }
  }

  function k(e) {
    v.today.d !== d() && (v.today = {
      d: d(),
      ids: []
    }), v.today.ids.indexOf(e) < 0 && v.today.ids.push(e)
  }

  function x() {
    return v.today.d === d() ? v.today.ids.slice() : []
  }

  function E() {
    c("mx", v), document.dispatchEvent(new CustomEvent("mxchange"))
  }

  function S(e) {
    var t = v.r[e];
    return t ? (t.he || 0) + (t.en || 0) : 0
  }
  document.addEventListener("syncload", function() {
    v = g()
  });
  var L = [0, 1, 3, 7];

  function W(e, t, a) {
    var n = b(e);
    w(e, t, null == a ? 1 : a), n.nb = 0, n.nd = d();
    var s = (n.ls || "").split(",").filter(Boolean);
    s.indexOf(t) < 0 && s.push(t), n.ls = s.join(","), k(e)
  }

  function A(e, t, a) {
    var n = b(e);
    if (n.ls) {
      if (a) return w(e, t, -.5), void(n.nd = d() + 1);
      w(e, t, -1), S(e) <= 0 ? (n.nb = Math.min(4, (n.nb || 0) + 1), n.nd = n.nb >= 4 ? 0 : d() + L[n.nb]) : n.nd = d() + 1
    }
  }

  function M() {
    return ROLES.filter(function(e) {
      return t = e.id, !(!(a = v.r[t]) || !a.ls) && (S(t) > 0 && !a.nd || !!a.nd && a.nd <= d());
      var t, a
    }).sort(function(e, t) {
      return S(t.id) - S(e.id)
    }).map(function(e) {
      return e.id
    })
  }

  function q(e) {
    var t = v.r[e];
    return t ? (t.he || 0) + (t.en || 0) + .6 * (t.slow || 0) + .4 * (t.lap || 0) : 0
  }
  window.__tipCount = function() {
    return M().length
  };
  var T = {
    x: "משתמש",
    l: "שולף באנגלית",
    m: "מזהה",
    u: "חדש"
  };

  function O(e, t) {
    return '<i class="sd sd-' + e.st + (e.due ? " due" : "") + (t ? " " + t : "") + '" aria-hidden="true"></i>'
  }

  function j(e) {
    var t = T[e.st],
      a = e.due ? "מחכה לחזרה היום" : null != e.next && e.next > 0 ? "חזרה בעוד " + (1 === e.next ? "יום" : e.next + " ימים") : "";
    return t + (a ? ". " + a : "")
  }
  var C, R, I, P, D, H = (C = Object.keys(FAMS), R = [
    [62, 58],
    [168, 52],
    [272, 58],
    [60, 164],
    [166, 160],
    [272, 156],
    [64, 268],
    [170, 264],
    [272, 252]
  ], I = {}, P = [], D = [], C.forEach(function(e, t) {
    var a = R[t % R.length],
      n = ROLES.filter(function(t) {
        return t.f === e
      }).map(function(e, t) {
        return {
          r: e,
          i: t
        }
      });
    n.sort(function(e, t) {
      return (TIER[e.r.id] || 3) - (TIER[t.r.id] || 3) || e.i - t.i
    }), n.forEach(function(e, s) {
      var i = 2.399 * s + t,
        r = s ? 5 + 4.6 * Math.sqrt(s) : 0;
      I[e.r.id] = [a[0] + Math.cos(i) * r * 1.2, a[1] + Math.sin(i) * r * .9], s && P.push([e.r.id, n[Math.floor((s - 1) / 2)].r.id])
    }), D.push({
      f: e,
      x: a[0],
      y: a[1] + 40
    })
  }), {
    P: I,
    E: P,
    L: D
  });

  function z(e, t, a, n) {
    var s = n ? ' opacity=".32"' : "",
      i = '<g class="st st-' + a.st + '"' + s + ">";
    return "x" === a.st ? i += '<circle cx="' + e + '" cy="' + t + '" r="8.2" class="st-glow"/><circle cx="' + e + '" cy="' + t + '" r="6.4" class="st-ring"/><circle cx="' + e + '" cy="' + t + '" r="4.6" class="st-core"/>' : "l" === a.st ? i += '<circle cx="' + e + '" cy="' + t + '" r="7" class="st-glow"/><circle cx="' + e + '" cy="' + t + '" r="4.3" class="st-core"/>' : "m" === a.st ? i += '<circle cx="' + e + '" cy="' + t + '" r="3.5" class="st-core"/>' : i += '<circle cx="' + e + '" cy="' + t + '" r="2.5" class="st-core"/>', a.due && (i += '<circle cx="' + e + '" cy="' + t + '" r="8.6" class="st-due"/>'), i + "</g>"
  }

  function F(e) {
    var t = FAMS[e],
      n = m(),
      s = ROLES.filter(function(t) {
        return t.f === e
      });
    return '<h2 id="sheetTitle" class="fs-h">' + a(t.n) + '</h2><p class="fs-sub">' + s.filter(function(e) {
      return n[e.id].lv >= 2
    }).length + " מתוך " + s.length + ' שולפים באנגלית</p><div class="fs-list">' + s.map(function(e) {
      var t = n[e.id];
      return '<button class="fs-row" data-open="' + e.id + '">' + O(t) + '<span class="fs-t"><b><bdi dir="ltr" lang="en">' + a(e.en.split("·")[0].trim()) + '</bdi></b><small class="he2">' + a(e.he) + '</small></span><span class="fs-m">' + j(t) + "</span></button>"
    }).join("") + "</div>"
  }

  function B(e) {
    var t = e.split(/\s/)[0];
    return /^[A-Z&]{2,}$/.test(t) ? /^[AEFHILMNORSX]/.test(t) ? "an" : "a" : /^(u[bcdfghjklmnpqrstvwxyz][aeiou]|uni|use|eu)/i.test(e) ? "a" : /^[aeiou]/i.test(e) ? "an" : "a"
  }

  function U(e) {
    return e.length < 2 ? e.join("") : e.slice(0, -1).join(", ") + " ו" + e[e.length - 1]
  }

  function N(e) {
    return e.length < 2 ? e.join("") : e.slice(0, -1).join(", ") + " and " + e[e.length - 1]
  }

  function G(e) {
    var t = e.en.split("·")[0].trim(),
      a = {
        Socratic: 1,
        "Devil's": 1
      };
    return t.split(" ").map(function(e) {
      return a[e] || /^[A-Z0-9]{2,}/.test(e) ? e : e.charAt(0).toLowerCase() + e.slice(1)
    }).join(" ")
  }

  function _(t) {
    var a = e("#toast");
    a.textContent = t, a.classList.add("on"), clearTimeout(_.t), _.t = setTimeout(function() {
      a.classList.remove("on")
    }, 1600)
  }

  function K(e) {
    function t() {
      _("הועתק")
    }

    function a() {
      var a = document.createElement("textarea");
      a.value = e, a.style.position = "fixed", a.style.opacity = "0", document.body.appendChild(a), a.select();
      try {
        document.execCommand("copy"), t()
      } catch (e) {
        _("לא הצלחתי להעתיק")
      }
      a.remove()
    }
    navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(e).then(t, a) : a()
  }
  var V = !(!window.speechSynthesis || !window.SpeechSynthesisUtterance),
    X = null;

  function J() {
    if (V) {
      var e = speechSynthesis.getVoices();
      X = e.filter(function(e) {
        return /^en-US/i.test(e.lang)
      })[0] || e.filter(function(e) {
        return /^en/i.test(e.lang)
      })[0] || null
    }
  }
  V && (J(), speechSynthesis.onvoiceschanged = J);
  var Y = null;

  function Q(e) {
    if (window.speechSynthesis) try {
      speechSynthesis.cancel();
      var t = new SpeechSynthesisUtterance(e);
      t.lang = "en-US", X && (t.voice = X), t.rate = .92, speechSynthesis.speak(t)
    } catch (e) {}
  }

  function $() {
    try {
      Y && Y.stop()
    } catch (e) {}
    window.speechSynthesis && speechSynthesis.cancel()
  }

  function Z(e, t) {
    return V ? '<button class="say' + (t ? " " + t : "") + '" data-say="' + a(e) + '" aria-label="השמעה באנגלית: ' + a(e.slice(0, 60)) + '"></button>' : ""
  }
  document.addEventListener("click", function(e) {
    var t, a = e.target.closest("[data-say]");
    a && (e.preventDefault(), e.stopPropagation(), t = a.dataset.say, Y ? Y.speak(t, {
      language: "en",
      rate: .95
    }).catch(function(e) {
      !e || "not_granted" !== e.code && "capability_disabled" !== e.code || (Y = null), e && "viewer_stopped" !== e.code && "rate_limited" !== e.code && Q(t)
    }) : Q(t))
  });
  var ee = document.documentElement;   /* dark only: the old theme switch and its saved choice (ra:theme) are gone since phase 4a */

  function ae() {
    ee.style.setProperty("--headh", e("#apTop").offsetHeight + "px")
  }

  function ne(e) {
    var t = FAMS[e.f];
    return '<span class="stchip" style="background:var(--surface-2);border-color:var(--' + t.c + "-br);color:var(--" + t.c + ')">' + a(t.n) + "</span>"
  }

  function se(e, t) {
    for (var n = [t, t.split(" / ")[0], t.split("/")[0], t.split(",")[0]], s = e.toLowerCase(), i = 0; i < n.length; i++) {
      var r = n[i].trim();
      if (r) {
        var o = s.indexOf(r.toLowerCase());
        if (o >= 0) return a(e.slice(0, o)) + "<b>" + a(e.slice(o, o + r.length)) + "</b>" + a(e.slice(o + r.length))
      }
    }
    return a(e)
  }
  ae(), window.addEventListener("resize", ae);
  var ie = e("#sheet"),
    re = e("#sheetBg"),
    oe = null,
    ce = null;

  function de(e, t) {
    oe = e, ce = document.activeElement, ie.innerHTML = '<div class="sheet-grip" aria-hidden="true"></div>' + t, ie.hidden = !1, re.hidden = !1, requestAnimationFrame(function() {
      ie.classList.add("on"), re.classList.add("on")
    });
    var a = ie.querySelector("button,input");
    a && setTimeout(function() {
      a.focus({
        preventScroll: !0
      })
    }, 60)
  }

  function le() {
    ie.hidden || (ie.classList.remove("on"), re.classList.remove("on"), oe = null, setTimeout(function() {
      ie.hidden = !0, re.hidden = !0
    }, 230), ce && ce.focus && ce.focus({
      preventScroll: !0
    }))
  }

  function he() {
    var e = OUTS[FOCUS.o],
      t = LEVELS[FOCUS.l - 1];
    return t.s + " " + t.n + ("all" === FOCUS.o ? "" : ", " + e.n)
  }

  function ue() {
    var t = e("#focus"),
      n = focusRoles(),
      s = n.filter(function(e) {
        return isLearned(e.id)
      }).length;
    t.innerHTML = '<button class="fchip" data-focus-open aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg><span>' + a(he()) + '</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><span class="fcount">' + n.length + " תפקידים, <b>✓ " + s + "</b> למדתי</span>", "focus" === oe && (ie.innerHTML = '<div class="sheet-grip" aria-hidden="true"></div>' + pe())
  }

  function pe() {
    var e = focusRoles(),
      t = e.filter(roleKnown).length,
      a = e.length ? t / e.length : 0,
      n = '<h2 id="sheetTitle">מיקוד</h2><p class="sh-sub">המאגר, המפה והתרגול יציגו רק את מה שבחרתם.</p>';
    return n += '<div class="fb-lab">איזה פלט אתם רוצים?</div><div class="fb-outs">' + OUT_ORDER.map(function(e) {
      var t = OUTS[e];
      return '<button data-fo="' + e + '" aria-pressed="' + (FOCUS.o === e) + '"><span aria-hidden="true">' + t.i + "</span>" + t.n + "</button>"
    }).join("") + "</div>", n += '<div class="fb-lab">כמה תפקידים להציג?</div><div class="fb-seg">' + LEVELS.map(function(e) {
      return '<button data-fl="' + e.l + '" aria-pressed="' + (FOCUS.l === e.l) + '"><span class="fb-st">' + e.s + "</span><b>" + e.n + "</b><small>" + focusRoles(e.l).length + " תפקידים</small></button>"
    }).join("") + "</div>", (n += '<div class="fb-prog"><div class="fb-pl"><span>זוכרים בחזרה היומית: ' + t + " מתוך " + e.length + "</span><span>" + Math.round(100 * a) + '%</span></div><div class="fb-bar"><i style="width:' + Math.round(100 * a) + '%"></i><em></em></div>' + (FOCUS.l < 3 && a >= .8 ? '<button class="go fb-up" data-fl="' + (FOCUS.l + 1) + '">הוסיפו את השכבה הבאה: ' + LEVELS[FOCUS.l].s + " " + LEVELS[FOCUS.l].n + "</button>" : '<p class="fb-hint">כשתגיעו ל-80% (הקו), כדאי להוסיף את השכבה הבאה.</p>') + "</div>") + '<button class="go sh-done" data-close>סיום</button>'
  }
  re.addEventListener("click", le), document.addEventListener("keydown", function(e) {
    "Escape" !== e.key || ie.hidden || (e.stopPropagation(), le())
  }, !0), ie.addEventListener("click", function(e) {
    e.target.closest("[data-close]") && le()
  }), window.openFocus = function() {
    de("focus", pe())
  }, document.addEventListener("click", function(e) {
    if (e.target.closest("[data-focus-open]")) openFocus();
    else {
      var t = e.target.closest("[data-fo]");
      if (t) setFocus({
        o: t.dataset.fo
      });
      else {
        var a = e.target.closest("[data-fl]");
        a && setFocus({
          l: +a.dataset.fl
        })
      }
    }
  }), document.addEventListener("focuschange", ue), document.addEventListener("learnedchange", ue), document.addEventListener("srschange", ue);
  var fe = o("tab", "home");

  function me(a) {
    fe = a, c("tab", a), "home" === a && window.renderHome && renderHome();
    var n = e("#focus");
    n && (n.hidden = !("bank" === a || "find" === a || "prac" === a)), t(".ap-sec").forEach(function(e) {
      e.hidden = e.dataset.sec !== a
    }), t(".ap-tabs button").forEach(function(e) {
      e.setAttribute("aria-current", e.dataset.tab === a ? "page" : "false")
    }), window.scrollTo(0, 0)
  }
  document.querySelector('.ap-sec[data-sec="' + fe + '"]') || (fe = "home"), t(".ap-tabs button").forEach(function(e) {
    e.addEventListener("click", function() {
      me(e.dataset.tab)
    })
  }), window.addEventListener("scroll", function() {
    e("#apTop").classList.toggle("scrolled", window.scrollY > 4)
  }, {
    passive: !0
  });
  var ge, ve = "all";

  function be() {
    var t = (e("#q").value || "").trim().toLowerCase(),
      a = ROLES.slice().sort(byTier);
    if (t) {
      var n = function(e) {
        return e.ab && e.ab.toLowerCase().split("/").indexOf(t) >= 0 || e.he.toLowerCase() === t ? 0 : 1
      };
      a.sort(function(e, t) {
        return n(e) - n(t)
      })
    }
    var s = [],
      i = 0,
      r = 0;
    return a.forEach(function(e) {
      "all" !== ve && e.f !== ve || t && function(e) {
        return [e.he, e.anc, e.exT, e.alt, e.ab, e.en, e.does, (e.px || []).join(" "), e.when, e.out, (e.t || []).map(function(e) {
          return e[0] + " " + e[1]
        }).join(" "), (e.wh || []).map(function(e) {
          return e.join(" ")
        }).join(" ")].join(" ").toLowerCase()
      }(e).indexOf(t) < 0 || (inFocus(e) || t === e.he.toLowerCase() ? s.push(e) : tierOf(e) ? i++ : r++)
    }), {
      list: s,
      hidT: i,
      hidO: r
    }
  }(ge = e("#famChips")).innerHTML = '<button class="ochip" data-ff="all" aria-pressed="true">הכול</button>' + Object.keys(FAMS).map(function(e) {
    return '<button class="ochip" data-ff="' + e + '" aria-pressed="false">' + a(FAMS[e].n) + "</button>"
  }).join(""), ge.addEventListener("click", function(e) {
    var a = e.target.closest("[data-ff]");
    a && (ve = a.dataset.ff, t("[data-ff]", ge).forEach(function(e) {
      e.setAttribute("aria-pressed", e === a ? "true" : "false")
    }), ke())
  });
  var we = {
    1: ["★★★", "ליבה", "משתמשים בהם הכי הרבה"],
    2: ["★★", "חשובים", "שימושיים בהרבה משימות"],
    3: ["★", "מתמחים", "לפלט מסוים מאוד"]
  };

  function ye(e) {
    var t = FAMS[e.f],
      n = STAGES[e.s];
    return '<button class="rrow' + (isLearned(e.id) ? " learned" : "") + '" data-rid="' + e.id + '" style="border-inline-start-color:var(--' + t.c + '-br)" aria-label="' + a(e.en.split("·")[0].trim()) + ", " + a(e.he) + (e.pers ? ", דמות לפרומפט" : "") + (isLearned(e.id) ? ", למדתי" : "") + '">' + stIcon(e) + '<span class="rr-main"><span class="rr-he">' + O(m()[e.id]) + '<bdi dir="ltr" lang="en">' + a(e.en.split("·")[0].trim()) + "</bdi>" + abTag(e) + persTag(e) + '</span><span class="rr-en">' + a(e.he) + '</span><span class="rr-meta"><span style="color:var(--' + t.c + ')">' + a(t.n) + "</span>" + (n ? '<span style="color:var(--' + n.c + ')">' + n.i + " " + n.n + "</span>" : "") + '</span></span><span class="rr-go" aria-hidden="true">‹</span></button>'
  }

  function ke() {
    var t = be(),
      a = t.list,
      n = e("#list"),
      s = (e("#q").value || "").trim(),
      i = "",
      r = 0;
    s ? i = a.map(ye).join("") : a.forEach(function(e) {
      var t = tierOf(e) || 3;
      if (t !== r) {
        r = t;
        var n = a.filter(function(e) {
          return (tierOf(e) || 3) === t
        }).length;
        i += '<div class="tier-h"><span class="st">' + we[t][0] + "</span><b>" + we[t][1] + "</b><small>" + n + " תפקידים. " + we[t][2] + "</small></div>"
      }
      i += ye(e)
    }), a.length || (i = '<p class="empty">' + (t.hidT || t.hidO ? "אין תפקיד כזה ברמת המיקוד הנוכחית." : "לא נמצא תפקיד. נסו מילה אחרת, או מונח באנגלית כמו CTA או BATNA.") + "</p>"), t.hidT && (i += '<div class="fb-more"><span>עוד ' + t.hidT + ' תפקידים פחות חשובים לפלט הזה</span><button class="abtn" data-fl="3">הצגת כולם</button></div>'), t.hidO && (i += '<div class="fb-more"><span>' + t.hidO + ' תפקידים שייכים לסוג פלט אחר</span><button class="abtn" data-fo="all">כל סוגי הפלט</button></div>'), n.innerHTML = i, a.filter(function(e) {
      return isLearned(e.id)
    }).length, e("#count").innerHTML = s ? a.length + " תוצאות" : ""
  }
  e("#q").addEventListener("input", ke), e("#list").addEventListener("click", function(e) {
    var t = e.target.closest(".rrow");
    t && $e(t.dataset.rid)
  }), document.addEventListener("focuschange", ke), document.addEventListener("learnedchange", ke);
  var xe = {
      1: "תפקיד שתשתמשו בו הרבה",
      2: "שימושי בהרבה משימות",
      3: "לפלט מסוים מאוד"
    },
    Ee = [
      ["cover", "התפקיד", ""],
      ["does", "מה עושה", "מה הוא עושה?"],
      ["proc", "שלבים", "איך הוא עובד?"],
      ["diff", "מה משנה", "מה הוא משנה בפלט?"],
      ["when", "מתי", "מתי לבחור בו?"],
      ["conf", "דומים", "עם מי לא להתבלבל?"],
      ["dom", "תחום", "איפה הוא בתחום?"],
      ["terms", "מילים", "המילים של המקצוע"],
      ["sent", "משפט", "ככה כותבים אותו בפרומפט"],
      ["qual", "בדיקת פלט", "איך בודקים את הפלט?"],
      ["check", "תרגול", "תרגול קצר"]
    ];

  function Se(e, t, a) {
    return '<section class="sl sl-' + e + '" data-k="' + e + '">' + (t ? '<h2 class="sl-t">' + t + "</h2>" : "") + a + "</section>"
  }
  var Le = {};

  function We(e) {
    return DOMAINS.filter(function(t) {
      return t.lanes.some(function(t) {
        return t[1].indexOf(e.id) >= 0
      })
    })
  }

  function Ae(e) {
    var t = e.split(" ")[0];
    return /^[A-Z][a-z-]+$/.test(t) ? e.charAt(0).toLowerCase() + e.slice(1) : e
  }

  function Me(e, t) {
    var n = Le[t],
      s = 0,
      i = 0,
      r = We(e),
      o = "";
    return n.lanes.forEach(function(e) {
      e[1].forEach(function(e) {
        s++, "string" == typeof e && i++
      })
    }), r.length > 1 && (o += '<div class="dm-sw" role="group" aria-label="התחומים שבהם התפקיד מופיע">' + r.map(function(e) {
      return '<button data-dms="' + e.id + '" aria-pressed="' + (e.id === t) + '">' + e.i + " " + a(e.n) + "</button>"
    }).join("") + "</div>"), o += r.length > 1 ? '<p class="dm-cnt">' + s + " תפקידים במפה, " + i + " מהם עם כרטיס בסדנה</p>" : '<div class="dm-head"><span class="dm-ic" aria-hidden="true">' + n.i + "</span><div><b>" + a(n.n) + "</b><small>" + s + " תפקידים במפה, " + i + " מהם עם כרטיס בסדנה</small></div></div>", (o += '<div class="dm-lanes">' + n.lanes.map(function(n, s) {
      return '<div class="dm-lane' + (n[1].indexOf(e.id) >= 0 ? " here" : "") + '"><span class="dm-ll">' + a(n[0]) + '</span><div class="dm-nodes">' + n[1].map(function(n, i) {
        var r = t + ":" + s + ":" + i;
        if ("string" == typeof n) {
          var o = p(n);
          return o ? o.id === e.id ? '<span class="dm-n me">' + O(m()[o.id]) + "<span>" + a(o.he) + "</span><em>הכרטיס הזה</em></span>" : '<button class="dm-n" data-dn="' + r + '" aria-expanded="false" aria-label="' + a(o.en.split("·")[0].trim()) + ", " + a(o.he) + ", " + T[m()[o.id].st] + '">' + O(m()[o.id]) + "<span>" + a(o.he) + "</span></button>" : ""
        }
        return '<button class="dm-n ext" data-dn="' + r + '" aria-expanded="false" aria-label="' + a(n[1]) + ", " + a(n[0]) + ', בלי כרטיס בסדנה"><span>' + a(n[0]) + '</span><i class="dm-q" aria-hidden="true">?</i></button>'
      }).join("") + '</div><div class="dm-tip" hidden></div></div>'
    }).join("") + "</div>") + '<div class="dm-key"><span>' + O({
      st: "l"
    }) + "שולף</span><span>" + O({
      st: "m"
    }) + "מזהה</span><span>" + O({
      st: "u"
    }) + 'חדש</span><span><i class="k2" aria-hidden="true">?</i>בלי כרטיס בסדנה</span></div>'
  }

  function qe(e) {
    var t = e.split(":"),
      n = Le[t[0]].lanes[+t[1]][1][+t[2]];
    if ("string" == typeof n) {
      var s = p(n),
        i = s.en.split("·")[0].trim();
      return '<div class="dm-th"><b>' + s.ic + " " + a(s.he) + '</b><span dir="ltr" lang="en">' + a(i) + "</span>" + Z(i, "sm") + "</div><p>" + a(s.does) + '</p><button class="dm-go" data-open="' + s.id + '">לכרטיס המלא <span aria-hidden="true">‹</span></button>'
    }
    var r = Ae(n[1]),
      o = "You are " + B(r) + " " + r + ".";
    return '<div class="dm-th"><b>' + a(n[0]) + '</b><span dir="ltr" lang="en">' + a(n[1]) + "</span>" + Z(n[1], "sm") + "</div><p>" + a(n[2]) + '</p><p class="dm-line">אין לו כרטיס בסדנה. בפרומפט: <code dir="ltr" lang="en">' + a(o) + "</code></p>"
  }

  function Te(e, t) {
    var a = 1e4 * Math.sin(t);
    return Math.floor((a - Math.floor(a)) * e)
  }

  function Oe(e) {
    var t = isLearned(e);
    return '<button class="rv-lrn' + (t ? " on" : "") + '" data-lrn="' + e + '" aria-pressed="' + t + '">' + (t ? "✓ למדתי את התפקיד הזה" : "סימון: למדתי את התפקיד") + "</button>"
  }
  DOMAINS.forEach(function(e) {
    Le[e.id] = e
  }), document.addEventListener("srschange", function() {
    "bank" === fe && ke()
  });
  var je = e("#rview"),
    Ce = e(".rv-card", je),
    Re = e(".rv-scroll", je),
    Ie = e(".rv-seg", je),
    Pe = [],
    De = -1,
    He = null,
    ze = -1,
    Fe = !1,
    Be = 0,
    Ue = matchMedia("(prefers-reduced-motion: reduce)");

  function Ne(e) {
    var t = p(e);
    return t ? (isLearned(e) ? "✓ " : "") + t.ic + " " + a(t.he) : ""
  }

  function Ge() {
    return He || Pe[De]
  }

  function _e() {
    var t = De >= 0 && !He,
      n = p(Ge());
    e(".rv-who", je).innerHTML = n ? (isLearned(n.id) ? '<span class="ok">✓</span> ' : "") + n.ic + " " + a(n.he) : "", e(".rv-n", je).innerHTML = t ? '<bdi dir="ltr">' + (De + 1) + " / " + Pe.length + "</bdi>" : "מחוץ לסינון"
  }

  function Ke() {
    var t = e(".rv-prev", je),
      a = e(".rv-next", je),
      n = Be === Ee.length - 1,
      s = Be > 0 || !!He || De > 0;
    t.disabled = !s, t.setAttribute("aria-label", Be > 0 ? "הקודם: " + Ee[Be - 1][1] : He ? "חזרה" : "התפקיד הקודם"), n ? He ? a.innerHTML = ze >= 0 ? "<small>חזרה אל</small>" + Ne(Pe[ze]) : "<small>סיום</small>סגירת הכרטיס" : De < Pe.length - 1 ? a.innerHTML = "<small>לתפקיד הבא</small>" + Ne(Pe[De + 1]) : a.innerHTML = "<small>סוף הרשימה</small>סגירה" : a.innerHTML = "<small>הבא</small>" + Ee[Be + 1][1], a.classList.toggle("role", n)
  }

  function Ve() {
    je.classList.toggle("more", Re.scrollHeight - Re.clientHeight - Re.scrollTop > 8)
  }

  function Xe(e, a) {
    Be = e, t(".sl", Ce).forEach(function(t, a) {
      t.classList.toggle("on", a === e), t.classList.remove("in-n", "in-p")
    }), t("button", Ie).forEach(function(t, a) {
      t.classList.toggle("done", a < e), t.setAttribute("aria-current", a === e ? "step" : "false")
    }), Re.scrollTop = 0, Ve();
    var n = t(".sl", Ce)[e];
    a && n && !Ue.matches && (n.offsetWidth, n.classList.add(a > 0 ? "in-n" : "in-p")), Ke()
  }
  Ie.innerHTML = Ee.map(function(e, t) {
    return '<button data-sg="' + t + '" aria-label="' + e[1] + '"><i></i></button>'
  }).join(""), Re.addEventListener("scroll", function() {
    Ve.t || (Ve.t = requestAnimationFrame(function() {
      Ve.t = 0, Ve()
    }))
  }, {
    passive: !0
  });
  var Je = null;

  function Ye(t, n) {
    var s = p(t);
    if (s) {
      $(), Ce.innerHTML = function(t) {
        var n = FAMS[t.f],
          s = STAGES[t.s] || {
            c: "purple",
            n: "",
            i: ""
          },
          i = tierOf(t) || TIER[t.id] || 3,
          r = G(t),
          c = B(r),
          l = {},
          h = t.en.split("·")[0].trim();
        Ee.forEach(function(e) {
          l[e[0]] = e[2]
        });
        var u = '<div class="cov" style="--sc:var(--' + s.c + "-br);--sb:var(--" + s.c + '-bg)"><div class="cov-sky">' + function(e) {
          var t = m(),
            a = H.P[e.id],
            n = "",
            s = ROLES.filter(function(t) {
              return t.f === e.f
            }).map(function(e) {
              return e.id
            }),
            i = function(e) {
              var t = H.P[e];
              return [130 + 2.7 * (t[0] - a[0]), 86 + 2.7 * (t[1] - a[1])]
            };
          H.E.forEach(function(e) {
            if (!(s.indexOf(e[0]) < 0)) {
              var t = i(e[0]),
                a = i(e[1]);
              n += '<line x1="' + t[0].toFixed(1) + '" y1="' + t[1].toFixed(1) + '" x2="' + a[0].toFixed(1) + '" y2="' + a[1].toFixed(1) + '" class="sky-ln"/>'
            }
          }), s.forEach(function(a) {
            if (a !== e.id) {
              var s = i(a),
                r = Math.hypot(s[0] - 130, s[1] - 86);
              r > 150 || (n += z(s[0].toFixed(1), s[1].toFixed(1), t[a], r > 110))
            }
          });
          var r = .1 + .08 * t[e.id].lv;
          return '<svg class="cov-svg" viewBox="0 0 260 172" aria-hidden="true">' + n + '<circle cx="130" cy="86" r="40" class="st-glow" style="opacity:' + r.toFixed(2) + '"/></svg>'
        }(t) + '<span class="cov-star" aria-hidden="true">' + t.ic + '</span></div><h2 class="hero-name" dir="ltr" lang="en">' + a(h) + "</h2>" + (t.en.indexOf("·") > 0 ? '<p class="ralt" lang="en" dir="ltr">' + a(t.en.split("·").slice(1).join(", ").trim()) + "</p>" : "") + '<p class="hero-en hero-he"><span class="nm-he">' + a(t.he) + "</span>" + Z(h) + abTag(t) + persTag(t) + "</p>" + (t.anc ? '<p class="hero-anc">' + a(t.anc) + "</p>" : "") + '<p><span class="hero-use" lang="en">You are ' + c + " <b>" + a(r) + "</b>" + Z("You are " + c + " " + r, "sm") + "</span></p>" + function(e) {
          for (var n = '<div class="mlv" aria-label="רמה: ' + T[e.st] + '"><div class="mlv-steps" aria-hidden="true">', s = 1; s <= 3; s++) n += '<span class="mlv-s' + (s <= e.lv ? " on" : "") + '"><i></i>' + MASTERY.LV[s].n + "</span>";
          return n + '</div><p class="mlv-next">' + a(MASTERY.next(t.id)) + "</p>" + (e.due ? '<p class="mlv-due">מחכה לחזרה היום</p>' : "") + "</div>"
        }(m()[t.id]);
        t.enw && t.enw.length && (u += '<div class="cv-words" aria-label="השם באנגלית, מילה במילה">' + t.enw.map(function(e) {
          return '<span class="cv-w"><b dir="ltr" lang="en">' + a(e[0]) + "</b><i>" + a(e[1]) + "</i></span>"
        }).join('<span class="cv-plus" aria-hidden="true">+</span>') + "</div>"), (t.alt || t.abx || t.pers) && (u += (t.pers ? '<p class="ralt pers-note"><b>דמות לפרומפט.</b> זה לא תפקיד ממודעת דרושים, אלא דמות שנותנים למודל כדי לקבל סוג מסוים של תשובה.</p>' : "") + (t.alt ? '<p class="ralt">' + a(t.alt) + "</p>" : "") + (t.abx ? '<p class="ralt"><b dir="ltr" lang="en">' + a(t.ab) + "</b>: " + a(t.abx) + "</p>" : "")), u += '<dl class="stub"><div><dt>חשיבות</dt><dd class="t' + i + '">' + ["", "★★★", "★★", "★"][i] + " " + TIERNAME[i] + "</dd><small>" + xe[i] + ("all" !== FOCUS.o && tierOf(t) ? " ל" + OUTS[FOCUS.o].n : "") + '</small></div><div><dt>שלב</dt><dd style="color:var(--' + s.c + ')">' + s.i + " " + s.n + "</dd><small>" + a(s.d || "") + '</small></div><div><dt>תחום</dt><dd style="color:var(--' + n.c + ')">' + a(n.n) + "</dd><small>" + a(n.d || "") + "</small></div></dl>" + Oe(t.id) + '<p class="cov-ctx">' + function() {
          var t = [OUTS[FOCUS.o].i + " " + OUTS[FOCUS.o].n, LEVELS[FOCUS.l - 1].s + " " + LEVELS[FOCUS.l - 1].n];
          "all" !== ve && t.push(FAMS[ve].n);
          var n = (e("#q").value || "").trim();
          return n && t.push("🔎 " + n), t.map(function(e) {
            return "<span>" + a(e) + "</span>"
          }).join("")
        }() + "</p></div>";
        var f = Se("cover", "", u);
        f += Se("does", l.does, '<p class="cv-does">' + a(t.does) + "</p>" + (t.px ? '<p class="sl-sub">בפועל, למשל</p><ul class="cv-pxl">' + t.px.map(function(e) {
          return "<li>" + a(e) + "</li>"
        }).join("") + "</ul>" : "")), f += Se("proc", l.proc, t.proc ? function(e) {
          return '<div class="cv-proc"><span class="cv-pl">ככה בעל המקצוע עובד, בסדר הזה</span><ol>' + e.proc.map(function(e, t) {
            return '<li><b aria-hidden="true">' + (t + 1) + "</b><span>" + a(e) + "</span></li>"
          }).join("") + "</ol></div>"
        }(t) : "<p>" + a(t.does) + "</p>");
        var g = "";
        return t.ex0 && (g += '<div class="cv-diff"><p class="cv-task"><span>המשימה</span>' + a(t.exT) + '</p><div class="cv-out c0"><span>בלי תפקיד</span><p' + (t.exEn ? ' dir="ltr" lang="en"' : "") + ">" + a(t.ex0) + '</p></div><div class="cv-out c1"><span>עם התפקיד</span><p' + (t.exEn ? ' dir="ltr" lang="en"' : "") + ">" + a(t.ex1) + "</p></div></div>"), t.k && (g += '<div class="cv-rule"><span>הדקות שעושה את ההבדל</span>' + hlRole(t, "k") + "</div>"), f += Se("diff", l.diff, g), f += Se("when", l.when, t.wh ? '<div class="cv-when">' + t.wh.map(function(e) {
          return '<div class="cv-wh"><b>' + a(e[0]) + '</b><span>💭 "' + a(e[1]) + '"</span></div>'
        }).join("") + "</div>" : "<p>" + a(t.when) + "</p>"), f += Se("conf", l.conf, t.cf ? '<div class="cv-conf">' + t.cf.map(function(e) {
          var n = p(e[0]);
          return n ? '<div class="cv-cf"><button class="cv-cfo" data-open="' + n.id + '">' + stIcon(n) + "<span><b>" + a(n.he) + '</b><i dir="ltr">' + a(n.en.split("·")[0].trim()) + '</i></span><em>‹</em></button><div class="cv-cfd"><div class="cv-cfx"><span>' + a(n.he) + "</span>" + a(e[1]) + '</div><div class="cv-cfx me"><span>' + a(t.he) + "</span>" + a(e[2]) + '</div></div><button class="cv-bx" data-bx="' + t.id + "," + n.id + '">לראות את שניהם בקרב על אותה משימה</button></div>' : ""
        }).join("") + "</div>" : "<p>" + hlText(t.not, "not") + "</p>"), f += Se("dom", l.dom, t.dom ? '<p class="cv-lead">התפקידים המרכזיים בתחום, לפי סוג העבודה. לחצו על תפקיד כדי לקרוא מה הוא עושה.</p><div class="dm" data-rid="' + t.id + '">' + Me(t, t.dom) + "</div>" : ""), f += Se("terms", l.terms, '<div class="cv-terms">' + (t.t || []).map(function(e, n) {
          var s = t.tx && t.tx[n];
          return '<div class="cv-tm"><div class="cv-tmh"><b dir="ltr">' + a(e[0]) + "</b>" + Z(e[0]) + (s ? '<button class="tm-x" data-tx aria-expanded="false">דוגמה</button>' : "") + "<span>" + a(e[1]) + "</span></div>" + (s ? '<div class="cv-ex" hidden><p dir="ltr">' + se(s[0], e[0]) + Z(s[0], "sm") + '</p><p class="he">' + se(s[1], e[0]) + "</p></div>" : "") + "</div>"
        }).join("") + "</div>"), f += Se("sent", l.sent, function(e) {
          var t = function(e) {
              var t = G(e),
                a = [];
              return a.push({
                k: "r",
                n: "תפקיד",
                en: "You are " + B(t) + " " + t,
                he: "אתה " + e.he
              }), e.dEn ? a.push({
                k: "d",
                n: "מה עושה",
                en: "who " + e.dEn + ".",
                he: "ש" + e.dHe + "."
              }) : (a[0].en += ".", a[0].he += "."), a.push({
                k: "s",
                n: "על מה מקפיד",
                en: "You care about " + N(e.stdEn) + ".",
                he: "אתה מקפיד על " + U(e.std) + "."
              }), e.qEn && a.push({
                k: "q",
                n: "מה לברר קודם",
                en: "Before you start, make sure you know:\n" + e.qEn.map(function(e, t) {
                  return t + 1 + ". " + e
                }).join("\n"),
                he: "לפני שאתה מתחיל, ודא שאתה יודע:\n" + e.q.map(function(e, t) {
                  return t + 1 + ". " + e
                }).join("\n")
              }), e.outEn && a.push({
                k: "o",
                n: "התוצר",
                en: "Deliver: " + e.outEn + ".",
                he: "התוצר: " + e.out + "."
              }), a
            }(e),
            n = t.map(function(e) {
              return e.en
            }).join(" ").replace(/ who /, " who ").replace(/\.\s*Before/, ".\n\nBefore").replace(/\n(\d)/g, "\n$1").replace(/(\n3\. [^\n]*)\s+Deliver/, "$1\n\nDeliver"),
            s = t.map(function(e) {
              return e.en + "\n" + e.he
            }).join("\n\n"),
            i = o("slang", "en"),
            r = '<div class="sw2" role="group" aria-label="שפת התצוגה"><button data-slang="en" aria-pressed="' + ("en" === i) + '">English</button><button data-slang="he" aria-pressed="' + ("he" === i) + '">עברית</button>' + (V ? '<button class="sw2-say" data-say="' + a(n.replace(/\n+/g, " ")) + '" aria-label="השמעת המשפט באנגלית">🔊</button>' : "") + "</div>",
            c = function(e) {
              return t.map(function(t) {
                return ("q" === t.k || "o" === t.k ? '<span class="sb-gap"></span>' : "") + '<span class="sx sx-' + t.k + '">' + a("en" === e ? t.en : t.he).replace(/\n/g, "<br>") + "</span>"
              }).join(" ")
            };
          return r += '<div class="cv-sent l-' + i + '"><p class="sb-en" dir="ltr" lang="en">' + c("en") + '</p><p class="sb-he">' + c("he") + '</p></div><div class="cv-sleg" aria-label="מה יש במשפט">' + t.map(function(e) {
            return '<span class="lg lg-' + e.k + '"><i aria-hidden="true"></i>' + e.n + "</span>"
          }).join("") + "</div>", r += '<div class="cv-sbtn"><button class="go" data-cp="' + a(n) + '">העתק באנגלית</button><button class="abtn" data-cp="' + a(s) + '">בשתי השפות</button></div><button class="cv-studio" data-studio="' + e.id + '">🛠️ לבנות איתו פרומפט בסטודיו<small>ממלאים משימה ומקבלים פרומפט מלא</small></button>', ("photo" === e.f || "video" === e.f) && (r += '<p class="rhint">בפרומפט טקסט המשפט הזה עוזר לתכנן (בריף, רשימת שוטים). בפרומפט תמונה או וידאו לא כותבים You are: מכניסים את ההחלטות והמילים המקצועיות לתיאור עצמו.</p>'), r
        }(t)), f += Se("qual", l.qual, function(e) {
          var t = "Before you send your answer, check it against these standards:\n" + e.stdEn.map(function(e, t) {
              return t + 1 + ". " + e
            }).join("\n") + "\nIf something is missing, fix it first.",
            n = "לפני שאתה שולח, בדוק את התשובה מול הסטנדרטים:\n" + e.std.map(function(e, t) {
              return t + 1 + ". " + e
            }).join("\n") + "\nאם משהו חסר, תקן קודם.",
            s = '<p class="cv-lead">קיבלתם תשובה? סמנו מה יש בה.</p><div class="cv-qc">' + e.std.map(function(e) {
              return '<button class="qc" data-qc aria-pressed="false"><i aria-hidden="true"></i><span>' + a(e) + "</span></button>"
            }).join("") + '<p class="qc-done" hidden>הפלט עומד בשלושת הסטנדרטים של ' + a(e.he) + ".</p></div>";
          return s += '<div class="cv-flag"><span>🚩 סימן שהמודל לא נכנס לתפקיד</span>' + hlRole(e, "def") + "</div>", s += '<div class="cv-self"><span class="cv-pl">אפשר לבקש מהמודל לבדוק את עצמו</span><p dir="ltr" lang="en">' + a(t).replace(/\n/g, "<br>") + '</p><div class="cv-sbtn"><button class="go" data-cp="' + a(t) + '">העתק באנגלית</button><button class="abtn" data-cp="' + a(n) + '">העתק בעברית</button></div></div>', ("photo" === e.f || "video" === e.f) && (s += '<p class="rhint">בכלי תמונה או וידאו המודל לא בודק את עצמו. הבדיקה הזו נועדה לכם: עברו על התוצאה, ואם משהו חסר, הוסיפו אותו לפרומפט ונסו שוב.</p>'), s
        }(t)), f += Se("check", l.check, function(e) {
          var t = "",
            n = 31 * e.id.length + d();
          if (e.t && e.t.length >= 3) {
            for (var s = [w = Te(e.t.length, n)]; s.length < 3;) {
              var i = Te(e.t.length, n + 7 * s.length + s.length);
              if (s.indexOf(i) < 0) s.push(i);
              else
                for (var r = 0; r < e.t.length; r++)
                  if (s.indexOf(r) < 0) {
                    s.push(r);
                    break
                  }
            }
            s.sort(function(e, t) {
              return Te(9, n + e) - Te(9, n + t)
            }), t += '<div class="qz-q" data-qid="t"><p class="qz-p">איזו מילה מקצועית פירושה: <b>' + a(e.t[w][1]) + '</b>?</p><div class="qz-o">' + s.map(function(t) {
              return '<button data-qa="' + (t === w ? 1 : 0) + '" dir="ltr" lang="en">' + a(e.t[t][0]) + "</button>"
            }).join("") + '</div><p class="qz-f" hidden></p></div>'
          }
          if (e.cf && e.cf.length) {
            var o = e.cf[Te(e.cf.length, n + 3)],
              c = p(o[0]);
            if (c) {
              var l = 0 === Te(2, n + 5),
                h = l ? o[2] : o[1],
                u = l ? e.id : c.id,
                f = [e, c];
              Te(2, n + 9) && f.reverse(), t += '<div class="qz-q" data-qid="c"><p class="qz-p">מי מהשניים: <b>' + a(h) + '</b>?</p><div class="qz-o two">' + f.map(function(e) {
                return '<button data-qa="' + (e.id === u ? 1 : 0) + '">' + e.ic + " " + a(e.he) + "</button>"
              }).join("") + '</div><p class="qz-f" hidden>' + a(c.he) + ": " + a(o[1]) + ". " + a(e.he) + ": " + a(o[2]) + ".</p></div>"
            }
          }
          if (e.proc && 4 === e.proc.length) {
            var m = Te(3, n + 11),
              g = m + 1 + Te(3 - m, n + 13),
              v = [m, g];
            Te(2, n + 17) && v.reverse(), t += '<div class="qz-q" data-qid="p"><p class="qz-p">בעבודה של ' + a(e.he) + ', מה בא קודם?</p><div class="qz-o">' + v.map(function(t) {
              return '<button data-qa="' + (t === m ? 1 : 0) + '">' + a(e.proc[t]) + "</button>"
            }).join("") + '</div><p class="qz-f" hidden>הסדר המלא: ' + e.proc.map(function(e, t) {
              return t + 1 + ". " + a(e)
            }).join(" ") + "</p></div>"
          }
          var b = (t.match(/class="qz-q"/g) || []).length,
            w = 0;
          return '<div class="qz">' + (t = t.replace(/<div class="qz-q"( data-qid="[a-z]")>/g, function(e, t) {
            return '<div class="qz-q' + (1 === ++w ? " cur" : "") + '"' + t + '><span class="qz-k">שאלה ' + w + " מתוך " + b + "</span>"
          })) + '<p class="qz-sum" hidden></p></div>'
        }(t) + Oe(t.id).replace('class="rv-lrn', 'class="rv-lrn end')), f
      }(s), _e();
      try {
        localStorage.setItem("ra:last", t)
      } catch (e) {}
      if (window.roleOfDay && roleOfDay() === t) {
        var i = d(),
          r = l[i] || (l[i] = {});
        r.rod || (r.rod = t, c("days", l), document.dispatchEvent(new CustomEvent("actchange")))
      }
      Ce.classList.remove("sl-n", "sl-p"), n && !Ue.matches && (Ce.offsetWidth, Ce.classList.add(n > 0 ? "sl-n" : "sl-p")), Xe(0, 0), n ? Je = null : requestAnimationFrame(function() {
        ! function(t) {
          var a = Je;
          if (Je = null, !(!a || a.id !== t.id || Date.now() - a.t > 900 || Ue.matches)) {
            var n = e(".cov-star", Ce);
            if (n) {
              var s = n.getBoundingClientRect();
              if (s.width) {
                var i = document.createElement("div");
                i.className = "fly", i.textContent = t.ic, i.style.left = s.left + "px", i.style.top = s.top + "px", i.style.width = s.width + "px", i.style.height = s.height + "px", document.body.appendChild(i), n.style.visibility = "hidden";
                var r = Math.max(.2, a.s / s.width),
                  o = a.x - (s.left + s.width / 2),
                  c = a.y - (s.top + s.height / 2),
                  d = i.animate([{
                    transform: "translate(" + o + "px," + c + "px) scale(" + r + ")",
                    opacity: .6
                  }, {
                    transform: "none",
                    opacity: 1
                  }], {
                    duration: 320,
                    easing: "cubic-bezier(.2,.8,.2,1)"
                  });
                d.onfinish = d.oncancel = function() {
                  n.style.visibility = "", i.remove()
                }
              }
            }
          }
        }(s)
      })
    }
  }

  function Qe(e) {
    var t = Be + e;
    if (t >= 0 && t < Ee.length) return $(), void Xe(t, e);
    e > 0 ? He ? et(-1) : De < Pe.length - 1 ? et(1) : Ze() : (He || De > 0) && et(-1)
  }

  function $e(t) {
    if (Pe = be().list.map(function(e) {
        return e.id
      }), De = Pe.indexOf(t), He = De < 0 ? t : null, ze = -1, je.hidden = !1, ee.classList.add("rv-lock"), !Fe) try {
      history.pushState({
        rv: 1
      }, ""), Fe = !0
    } catch (e) {}
    Ye(t, 0), o("storyhint", !1) || (e(".rv-coach", je).hidden = !1)
  }

  function Ze(t) {
    if (!je.hidden) {
      if (je.hidden = !0, ee.classList.remove("rv-lock"), $(), Fe && !t) {
        Fe = !1;
        try {
          history.back()
        } catch (e) {}
      }
      Fe = !1;
      var a = Ge(),
        n = a && e('.rrow[data-rid="' + a + '"]');
      n && "bank" === fe && n.scrollIntoView({
        block: "center"
      })
    }
  }

  function et(e) {
    if (He) e < 0 && (He = null, ze >= 0 ? Ye(Pe[De = ze], -1) : Ze());
    else {
      var t = De + e;
      t < 0 || t >= Pe.length || Ye(Pe[De = t], e)
    }
  }

  function tt(e) {
    var t = Pe.indexOf(e);
    if (t >= 0 && !He) {
      var a = t > De ? 1 : -1;
      De = t, Ye(e, a)
    } else He || (ze = De), He = e, Ye(e, 1)
  }
  document.addEventListener("click", function(e) {
    var t = e.target.closest(".sky-hit,.rrow,.fs-row,[data-open]");
    if (t) {
      var a = t.dataset.open || t.dataset.rid;
      if (a) {
        var n = (t.matches(".sky-hit") ? t : t.querySelector(".ric,.sd") || t).getBoundingClientRect();
        n.width && (Je = {
          id: a,
          x: n.left + n.width / 2,
          y: n.top + n.height / 2,
          s: n.width,
          t: Date.now()
        })
      }
    }
  }, !0), window.__dm = {
    tip: qe,
    ext: Ae,
    article: B,
    map: Me
  }, window.openRoleView = function(e) {
    je.hidden ? $e(e) : tt(e)
  }, e(".rv-x", je).addEventListener("click", function() {
    Ze()
  }), e(".rv-prev", je).addEventListener("click", function() {
    Qe(-1)
  }), e(".rv-next", je).addEventListener("click", function() {
    Qe(1)
  }), window.addEventListener("popstate", function() {
    je.hidden || Ze(!0)
  }), document.addEventListener("keydown", function(e) {
    je.hidden || ("Escape" === e.key ? Ze() : "ArrowLeft" === e.key ? Qe(1) : "ArrowRight" === e.key && Qe(-1))
  }), je.addEventListener("click", function(a) {
    if (a.target.closest("[data-coach]")) return e(".rv-coach", je).hidden = !0, void c("storyhint", !0);
    var n = a.target.closest("[data-sg]");
    if (n) {
      var s = +n.dataset.sg;
      s !== Be && ($(), Xe(s, s > Be ? 1 : -1))
    } else {
      var i = a.target.closest("[data-qa]");
      if (i) {
        var r = i.closest(".qz-q");
        if (r.classList.contains("done")) return;
        r.classList.add("done");
        var o = "1" === i.dataset.qa;
        if (r.dataset.ok = o ? 1 : 0, i.classList.add(o ? "ok" : "no"), !o) {
          var d = r.querySelector('[data-qa="1"]');
          d && d.classList.add("ok")
        }
        var l = r.querySelector(".qz-f");
        l.hidden = !1, "t" === r.dataset.qid ? l.textContent = o ? "נכון." : "לא בדיוק. התשובה מסומנת בירוק." : l.textContent = (o ? "נכון. " : "לא בדיוק. ") + l.textContent, t(".qz-o button", r).forEach(function(e) {
          e.disabled = !0
        }), h("check");
        var u = r.nextElementSibling;
        if (u && u.classList.contains("qz-q")) r.insertAdjacentHTML("beforeend", '<button class="qz-next" data-qn>לשאלה הבאה</button>');
        else {
          var f = t(".qz-q", Ce),
            m = f.filter(function(e) {
              return "1" === e.dataset.ok
            }).length,
            g = e(".qz-sum", Ce);
          if (g.textContent = m === f.length ? "כל התשובות נכונות. אם התפקיד יושב טוב, סמנו שלמדתם אותו." : m + " מתוך " + f.length + " נכונות. שווה לחזור לחלקים שהתבלבלתם בהם.", g.hidden = !1, !isLearned(Ge())) {
            var v = e(".rv-lrn.end", Ce);
            v && v.classList.add("nudge")
          }
        }
      } else {
        var b = a.target.closest("[data-qn]");
        if (b) {
          var w = b.closest(".qz-q"),
            y = w.nextElementSibling;
          return b.remove(), w.classList.remove("cur"), w.classList.add("past"), void(y && y.classList.add("cur"))
        }
        var k = a.target.closest("[data-tx]");
        if (k) {
          var x = k.closest(".cv-tm").querySelector(".cv-ex"),
            E = "true" !== k.getAttribute("aria-expanded");
          return x.hidden = !E, k.setAttribute("aria-expanded", String(E)), void Ve()
        }
        var S = a.target.closest("[data-slang]");
        if (S) {
          var L = S.dataset.slang;
          c("slang", L);
          var W = e(".cv-sent", Ce);
          return W.classList.remove("l-en", "l-he"), W.classList.add("l-" + L), void t("[data-slang]", Ce).forEach(function(e) {
            e.setAttribute("aria-pressed", String(e.dataset.slang === L))
          })
        }
        var A = a.target.closest("[data-dn]");
        if (A) {
          var M = A.closest(".dm-lane"),
            q = e(".dm-tip", M),
            T = "true" === A.getAttribute("aria-expanded");
          return t(".dm-n[aria-expanded]", A.closest(".dm")).forEach(function(e) {
            e.setAttribute("aria-expanded", "false")
          }), t(".dm-tip", A.closest(".dm")).forEach(function(e) {
            e.hidden = !0, e.innerHTML = ""
          }), T || (q.innerHTML = qe(A.dataset.dn), q.hidden = !1, A.setAttribute("aria-expanded", "true")), void Ve()
        }
        var O = a.target.closest("[data-dms]");
        if (O) {
          var j = O.closest(".dm"),
            C = p(j.dataset.rid);
          C && (j.innerHTML = Me(C, O.dataset.dms))
        } else {
          var R = a.target.closest("[data-qc]");
          if (R) {
            var I = "true" !== R.getAttribute("aria-pressed");
            R.setAttribute("aria-pressed", String(I));
            var P = R.closest(".cv-qc"),
              D = t(".qc", P).every(function(e) {
                return "true" === e.getAttribute("aria-pressed")
              });
            e(".qc-done", P).hidden = !D
          } else {
            var H = a.target.closest("[data-lrn]");
            if (H) {
              var z = H.dataset.lrn;
              return toggleLearned(z), t("[data-lrn]", Ce).forEach(function(e) {
                var t = e.classList.contains("end");
                e.outerHTML = Oe(z).replace('class="rv-lrn', 'class="rv-lrn' + (t ? " end" : ""))
              }), _e(), void Ke()
            }
            var F = a.target.closest("[data-cp]");
            if (F) K(F.dataset.cp);
            else {
              var B = a.target.closest("[data-studio]");
              if (B) {
                var U = B.dataset.studio;
                return Ze(), void(window.openStudio && openStudio(U))
              }
              var N = a.target.closest("[data-bx]");
              if (N) {
                a.preventDefault(), a.stopPropagation();
                var G = N.dataset.bx.split(",");
                window.openBattle && window.openBattle(G[0], G[1])
              } else {
                var _ = a.target.closest("[data-open]");
                if (_) return a.preventDefault(), a.stopPropagation(), void tt(_.dataset.open);
                if (a.target.closest(".rv-scroll") && !a.target.closest("button,a,input,select,textarea,label,summary,code,[data-say]")) {
                  try {
                    if ("" !== String(getSelection())) return
                  } catch (e) {}
                  var V = window.innerWidth;
                  a.clientX < .3 * V ? Qe(1) : a.clientX > .7 * V && Qe(-1)
                }
              }
            }
          }
        }
      }
    }
  });
  var at = 0,
    nt = 0,
    st = 0;

  function it(e) {
    return '<div class="rmini" style="border-inline-start-color:var(--' + FAMS[e.f].c + '-br)"><div class="rmh">' + stIcon(e, "lg") + "<div><b>" + a(e.he) + '</b><span class="ltr">' + a(e.en.split("·")[0].trim()) + "</span>" + abTag(e) + '</div></div><div class="rchips">' + function(e) {
      var t = tierOf(e);
      return t ? '<span class="stchip tchip t' + t + '">' + starsOf(e) + " " + TIERNAME[t] + "</span>" : ""
    }(e) + function(e) {
      var t = STAGES[e.s];
      return t ? '<span class="stchip" style="background:var(--' + t.c + "-bg);border-color:var(--" + t.c + "-br);color:var(--" + t.c + ')">' + t.i + " " + t.n + "</span>" : ""
    }(e) + ne(e) + '</div><p class="rm-does">' + a(e.does) + "</p>" + (e.wh ? '<div class="rmout"><span class="mlab">✅ מתי לבחור בו</span>' + a(e.wh[0][0]) + "</div>" : "") + '<button class="go rgo" data-open="' + e.id + '">פתיחת הכרטיס המלא</button></div>'
  }

  function rt(e, t, a) {
    for (var n = '<div class="dots" role="img" aria-label="סבב ' + Math.min(a + 1, t) + " מתוך " + t + '">', s = 0; s < t; s++) n += '<i class="' + (s < e.length ? e[s] ? "ok" : "no" : s === a ? "cur" : "") + '"></i>';
    return n + "</div>"
  }
  Re.addEventListener("touchstart", function(e) {
      var t = e.touches[0];
      at = t.clientX, nt = t.clientY, st = Date.now()
    }, {
      passive: !0
    }), Re.addEventListener("touchend", function(e) {
      var t = e.changedTouches[0],
        a = t.clientX - at,
        n = t.clientY - nt;
      Math.abs(a) > 60 && Math.abs(a) > 1.6 * Math.abs(n) && Date.now() - st < 700 && (c("swiped", !0), et(a > 0 ? 1 : -1))
    }, {
      passive: !0
    }), document.addEventListener("click", function(e) {
      if (je.hidden) {
        var t = e.target.closest("[data-open]");
        t && (e.preventDefault(), t.closest("#sheet") && le(), $e(t.dataset.open))
      }
    }),
    function() {
      var n = e("#roleMap"),
        s = null;

      function i() {
        var e = '<div class="rm-row rm-head"><div class="rm-lab"></div>' + STAGE_ORDER.map(function(e) {
          var t = STAGES[e];
          return '<button class="rm-st' + (s === e ? " on" : "") + '" data-st="' + e + '" style="--sc:var(--' + t.c + ");--sb:var(--" + t.c + '-bg)"><span>' + t.i + "</span>" + t.n + "</button>"
        }).join("") + "</div>";
        Object.keys(FAMS).forEach(function(t) {
          var n = FAMS[t];
          e += '<div class="rm-row"><div class="rm-lab" style="color:var(--' + n.c + ");border-inline-start-color:var(--" + n.c + '-br)">' + a(n.n) + "</div>" + STAGE_ORDER.map(function(e) {
            var n = ROLES.filter(function(a) {
              return a.f === t && a.s === e
            });
            return '<div class="rm-cell' + (s && s !== e ? " dim" : "") + (s === e ? " lit" : "") + '" style="--sb:var(--' + STAGES[e].c + '-bg)">' + n.map(function(e) {
              return '<button class="rm-ic' + (inFocus(e) ? "" : " off") + (1 === tierOf(e) ? " core" : "") + " m-" + m()[e.id].st + (m()[e.id].due ? " due" : "") + '" data-r="' + e.id + '" aria-label="' + a(e.en.split("·")[0].trim()) + ", " + a(e.he) + ", " + T[m()[e.id].st] + '">' + e.ic + "</button>"
            }).join("") + "</div>"
          }).join("") + "</div>"
        }), e += '<div class="legend"><span><i class="rm-k m-l"></i>שולף באנגלית</span><span><i class="rm-k due"></i>לחזרה היום</span><span><i class="rm-k core"></i>★★★ ליבה</span><span>מעומעם: מחוץ למיקוד</span></div>', n.innerHTML = e
      }
      n.addEventListener("click", function(r) {
        var o = r.target.closest("[data-st]"),
          c = e("#roleSheet");
        if (o)
          if (s = s === o.dataset.st ? null : o.dataset.st, i(), s) {
            var d = STAGES[s];
            c.hidden = !1, c.innerHTML = '<div class="rsh-st" style="border-color:var(--' + d.c + "-br);background:var(--" + d.c + "-bg);color:var(--" + d.c + ')"><b>' + d.i + " " + d.n + "</b> · " + a(d.d) + "</div>"
          } else c.hidden = !0;
        else {
          var l = r.target.closest("[data-r]");
          l && (t(".rm-ic", n).forEach(function(e) {
            e.classList.toggle("sel", e === l)
          }), c.hidden = !1, c.innerHTML = it(p(l.dataset.r)), c.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
          }))
        }
      }), document.addEventListener("focuschange", i), document.addEventListener("learnedchange", i), document.addEventListener("srschange", i), i()
    }(),
    function() {
      var t = e("#roleWiz"),
        n = null,
        s = null,
        i = null,
        r = !1;

      function o() {
        var e = '<div class="wz-q"><span class="wz-n">1</span><b>מה אתם צריכים לעשות?</b></div><div class="wz-st">' + STAGE_ORDER.map(function(e) {
          var t = STAGES[e];
          return '<button class="wz-s' + (n === e ? " on" : "") + '" data-s="' + e + '" style="--sc:var(--' + t.c + ");--sb:var(--" + t.c + "-bg);--br:var(--" + t.c + '-br)"><span>' + t.i + "</span><b>" + t.n + "</b><small>" + a(t.d) + "</small></button>"
        }).join("") + "</div>";
        if (e += '<div class="wz-q"><span class="wz-n">2</span><b>באיזה תחום?</b></div><div class="ochips">' + Object.keys(FAMS).map(function(e) {
            return '<button class="ochip" data-f="' + e + '" aria-pressed="' + (s === e) + '">' + a(FAMS[e].n) + "</button>"
          }).join("") + "</div>", n && s) {
          var o = ROLES.filter(function(e) {
              return e.s === n && e.f === s
            }).sort(byTier),
            c = r ? o : o.filter(inFocus),
            d = o.length - c.length;
          !c.length && o.length && (c = o, d = 0);
          var l = c.length ? c : ROLES.filter(function(e) {
            return e.f === s
          }).sort(byTier);
          e += '<div class="wz-res"><div class="wz-rt">' + (c.length ? c.length + " תפקידים מתאימים" : "אין תפקיד בשלב הזה בתחום הזה. בתחום יש:") + "</div>", l.some(function(e) {
            return e.id === i
          }) || (i = l[0].id), e += '<div class="wz-tiles">' + l.map(function(e) {
            return '<button class="wz-t' + (e.id === i ? " on" : "") + '" data-p="' + e.id + '"><span>' + e.ic + "</span>" + a(e.he) + '<i class="tstar t' + tierOf(e) + '">' + starsOf(e) + "</i></button>"
          }).join("") + (d ? '<button class="wz-t wz-out" data-all="1">+ עוד ' + d + " מחוץ למיקוד</button>" : "") + '</div><div class="wz-det">' + it(p(i)) + "</div></div>"
        } else e += '<p class="wz-hint">' + (n ? "עכשיו בחרו תחום." : "בחרו קודם מה צריך לעשות.") + "</p>";
        t.innerHTML = e
      }
      t.addEventListener("click", function(e) {
        if (e.target.closest("[data-all]")) return r = !0, void o();
        var t = e.target.closest("[data-p]");
        if (t) return i = t.dataset.p, void o();
        var a = e.target.closest("[data-s]");
        if (a) return n = a.dataset.s, r = !1, void o();
        var c = e.target.closest("[data-f]");
        c && (s = c.dataset.f, r = !1, o())
      }), document.addEventListener("focuschange", o), o()
    }();
  var ot = o("pmode", "srs");

  function ct(e) {
    e && (ot = e, c("pmode", e), t(".pm-sw button[data-pm]").forEach(function(t) {
      t.setAttribute("aria-pressed", t.dataset.pm === e ? "true" : "false")
    }), t(".pm-pane").forEach(function(t) {
      t.hidden = t.dataset.pm !== e
    }))
  } ["srs", "terms", "who", "game"].indexOf(ot) < 0 && (ot = "srs"), t(".pm-sw button[data-pm]").forEach(function(e) {
      e.addEventListener("click", function() {
        ct(e.dataset.pm)
      })
    }),
    function() {
      var t = e("#srs"),
        n = matchMedia("(prefers-reduced-motion: reduce)"),
        s = o("srs", {}),
        i = o("srsNew", {
          d: 0,
          n: 0,
          extra: 0
        });
      i.d !== d() && (i = {
        d: d(),
        n: 0,
        extra: 0
      });
      var r = [];

      function l() {
        c("srs", s), c("srsNew", i), m(), document.dispatchEvent(new CustomEvent("srschange"))
      }

      function u(e) {
        if (s[e.id]) return !1;
        if (!isLearned(e.r.id)) return !1;
        var lt = LEARNED[e.r.id];
        if ("a" === e.t && "number" == typeof lt && lt > 1e12 && Math.floor((lt - 6e4 * new Date(lt).getTimezoneOffset()) / 864e5) >= d()) return !1;   /* met today: its first card comes tomorrow */
        if ("b" === e.t) {
          var t = s[e.r.id + ":a"];
          return !!(t && t.b >= 2)
        }
        if ("c" === e.t) {
          var a = s[e.r.id + ":b"];
          return !!(a && a.b >= 2)
        }
        return !0
      }

      function f() {
        var e = d(),
          t = r.filter(function(t) {
            return s[t.id] && s[t.id].due <= e
          }).length,
          a = Math.max(0, 8 + i.extra - i.n),
          n = r.filter(u).length;
        return {
          due: t,
          nw: Math.min(a, n)
        }
      }

      function m() {
        var t = f(),
          a = t.due + t.nw,
          n = e("#pracBadge");
        n.textContent = a, n.hidden = !a
      }
      ROLES.forEach(function(e) {
        r.push({
          id: e.id + ":a",
          r: e,
          t: "a"
        })
      }), ROLES.forEach(function(e) {
        r.push({
          id: e.id + ":b",
          r: e,
          t: "b"
        })
      }), ROLES.forEach(function(e) {
        e.k && r.push({
          id: e.id + ":c",
          r: e,
          t: "c"
        })
      }), window.__srsCounts = f, document.addEventListener("syncload", function() {
        s = o("srs", {}), (i = o("srsNew", {
          d: 0,
          n: 0,
          extra: 0
        })).d !== d() && (i = {
          d: d(),
          n: 0,
          extra: 0
        }), m(), S && M()
      });
      var g = [],
        b = null,
        y = 0,
        S = !0,
        L = {};

      function M() {
        S = !0;
        var e = f(),
          a = function() {
            var e = [0, 0, 0, 0, 0];
            return r.forEach(function(t) {
              s[t.id] && e[s[t.id].b - 1]++
            }), e
          }(),
          n = Math.max(1, Math.max.apply(null, a)),
          i = MASTERY.recalled();
        t.innerHTML = '<div class="srs-top"><div><b>' + e.due + "</b><span>לחזרה היום</span></div><div><b>" + e.nw + "</b><span>כרטיסים חדשים</span></div><div><b>" + i + "/" + ROLES.length + '</b><span>שולפים באנגלית</span></div></div><div class="srs-boxes">' + a.map(function(e, t) {
          return '<div><i style="height:' + (8 + e / n * 46) + 'px"></i><b>' + e + "</b><span>קופסה " + (t + 1) + "</span></div>"
        }).join("") + '</div><div id="bstPanel">' + (window.bstPanelHTML ? window.bstPanelHTML() : "") + '</div><p class="srs-note">לכל תפקיד שלושה כרטיסים, לפי הסדר: מי עושה את זה, מתי בוחרים בו, והדקות שעושה את ההבדל. כל "ידעתי" מעביר קופסה, והמרווח גדל: יום, 3 ימים, שבוע, שבועיים, חודש. החדשים מגיעים לפי המיקוד, קודם ★★★.</p>' + (e.due + e.nw ? '<button class="go srs-start">התחילו את החזרה של היום (' + (e.due + e.nw) + ")</button>" : '<div class="plain"><span class="t">סיימתם להיום</span>אין כרטיסים שמחכים. חזרו מחר.</div><button class="abtn srs-more">אני רוצה עוד 5 כרטיסים חדשים</button>')
      }
      t.addEventListener("click", function(a) {
        if (a.target.closest(".srs-start")) return function() {
          var e = d(),
            t = r.filter(function(t) {
              return s[t.id] && s[t.id].due <= e
            }).sort(function(e, t) {
              return s[e.id].b - s[t.id].b
            }),
            a = f(),
            n = r.filter(u).sort(function(e, t) {
              return byTier(e.r, t.r)
            }).slice(0, a.nw);
          g = [];
          for (var i = 0, o = 0; i < t.length || o < n.length;) i < t.length && g.push(t[i++]), i < t.length && g.push(t[i++]), o < n.length && g.push(n[o++])
        }(), y = 0, L = {}, void O();
        if (a.target.closest(".srs-more")) return i.extra += 5, l(), void M();
        if (a.target.closest(".srs-flip")) return e(".srs-card", t).classList.add("on"), void(T = Date.now());
        var o = a.target.closest("[data-nl]");
        if (o) o.setAttribute("aria-pressed", "true" === o.getAttribute("aria-pressed") ? "false" : "true");
        else if (a.target.closest(".srs-home")) M();
        else {
          var c = a.target.closest("[data-g]");
          c && (noEn = !!c.dataset.noen), c && function(a) {
            if ("n" === b.t) return b.ls.forEach(function(e) {
              2 === a ? A(b.r.id, e) : W(b.r.id, e, .5)
            }), E(), y++, h("srs"), O(), void(2 !== a || n.matches || t.insertAdjacentHTML("afterbegin", '<i class="burst" aria-hidden="true"></i>'));
            var r = d(),
              o = s[b.id],
              c = !o,
              u = b.r.id;
            if (c && (i.n++, o = {
                b: 1,
                due: r
              }), "c" !== b.t) {
              var p = !!e('[data-nl="he"][aria-pressed="true"]', t),
                f = !!e('[data-nl="en"][aria-pressed="true"]', t) || noEn;
              if (p && W(u, "he"), f && W(u, "en"), p || f) {
                if (2 === a && (a = 1), !L[u]) {
                  L[u] = 1;
                  var m = [];
                  p && m.push("he"), f && m.push("en"), g.push({
                    id: "n:" + u,
                    r: b.r,
                    t: "n",
                    ls: m
                  })
                }
              } else if (2 === a) {
                var x = v.r[u];
                x && (x.he > 0 && A(u, "he"), x.en > 0 && A(u, "en"))
              }
              var S = T ? (T - q) / 1e3 : 0;
              2 === a && S > 9 ? (w(u, "slow", 1), k(u)) : 2 === a && S && S < 5 && w(u, "slow", -1)
            }
            if (0 === a && (w(u, "lap", 1), k(u)), E(), 2 === a)
              if (c) o.b = 2, o.due = r + 1;
              else {
                var M = o.b;
                o.b = Math.min(5, o.b + 1), o.due = r + (5 === M ? 30 : {
                  2: 1,
                  3: 3,
                  4: 7,
                  5: 14
                } [o.b])
              }
            else 1 === a ? o.due = r + 1 : (o.b = 1, o.due = r, g.push(b));
            "a" === b.t && (o.en = f || 0 === a ? 0 : 2 === a ? 1 : o.en), s[b.id] = o, y++, l(), h("srs"), O(), 2 !== a || n.matches || t.insertAdjacentHTML("afterbegin", '<i class="burst" aria-hidden="true"></i>')
          }(+c.dataset.g)
        }
      });
      var q = 0,
        T = 0,
        noEn = !1;

      function O() {
        if (S = !1, b = g.shift(), q = Date.now(), T = 0, b)
          if ("n" !== b.t) {
            var e, n, s = b.r,
              i = FAMS[s.f],
              r = '<p class="srs-q">' + stIcon(s) + '<b><bdi dir="ltr" lang="en">' + a(s.en) + "</bdi></b> · " + a(s.he) + abTag(s) + "</p>";
            if ("a" === b.t) e = '<span class="srs-type">מי עושה את זה?</span><p class="srs-q">' + a(s.does) + "</p>", n = '<p class="srs-a"><b>' + stIcon(s) + '<bdi dir="ltr" lang="en">' + a(s.en) + "</bdi></b><span>" + a(s.he) + "</span>" + Z(s.en.split("·")[0].trim()) + "</p>" + (s.anc ? '<p class="srs-anc">' + a(s.anc) + "</p>" : "");
            else if ("b" === b.t) {
              var o = s.wh && s.wh[Te(s.wh.length, d() + s.id.length)] || [s.when, ""];
              e = '<span class="srs-type">מי מתאים?</span><p class="srs-q">' + (o[1] ? '💭 "' + a(o[1]) + '"' : a(o[0])) + "</p>" + (o[1] ? '<p class="srs-sub">' + a(o[0]) + "</p>" : ""), n = '<p class="srs-a"><b>' + stIcon(s) + '<bdi dir="ltr" lang="en">' + a(s.en) + "</bdi></b><span>" + a(s.he) + "</span></p>" + (s.anc ? '<p class="srs-anc">' + a(s.anc) + "</p>" : "")
            } else e = '<span class="srs-type">הדקות</span>' + r + '<p class="srs-sub">מה חשוב לכתוב כשבוחרים בו, כדי שהפלט ישתנה?</p>', n = '<p style="font-size:15px;margin:4px 0"><b>הדקות:</b> ' + a(s.k) + "</p>";
            var c = s.cf ? s.cf.map(function(e) {
              var t = p(e[0]);
              return t ? t.he : ""
            }).filter(Boolean).join(", ") : s.not;
            t.innerHTML = '<div class="srs-card" style="border-top-color:var(--' + i.c + '-br)"><div class="srs-meta"><span style="color:var(--' + i.c + ')">' + a(i.n) + "</span><span>נשארו " + (g.length + 1) + "</span></div>" + e + '<div class="srs-back">' + n + '<p class="srs-conf">לא להתבלבל עם: ' + a(c) + "</p>" + ("b" === b.t ? '<div class="srs-nm"><span>היה שם שלא עלה לכם? סמנו אותו:</span><button data-nl="he" aria-pressed="false">השם בעברית</button><button data-nl="en" aria-pressed="false">השם באנגלית</button></div>' : "a" === b.t ? '<p class="srs-ask">השם באנגלית עלה לכם?</p>' : "") + '</div><button class="go srs-flip">הפוך</button>' + ("a" === b.t ? '<div class="srs-grade en3"><button data-g="0" class="g0">לא עלה</button><button data-g="1" data-noen="1" class="g1">רק בעברית</button><button data-g="2" class="g2">עלה באנגלית</button></div></div>' : '<div class="srs-grade"><button data-g="0" class="g0">לא ידעתי</button><button data-g="1" class="g1">כמעט</button><button data-g="2" class="g2">ידעתי</button></div></div>')
          } else {
            var l = b.r,
              h = FAMS[l.f],
              u = b.ls.length > 1 ? "both" : b.ls[0],
              f = "en" === u ? "איך קוראים לו באנגלית?" : "he" === u ? "איך קוראים לו בעברית?" : "איך קוראים לו, בעברית ובאנגלית?",
              m = (l.enw || []).map(function(e) {
                return '<span dir="ltr">' + a(e[0]) + "</span> = " + a(e[1])
              }).join(", ");
            t.innerHTML = '<div class="srs-card srs-n" style="border-top-color:var(--' + h.c + '-br)"><div class="srs-meta"><span>עוד פעם, אחרי כמה דקות</span><span>נשארו ' + (g.length + 1) + '</span></div><span class="srs-type">השם שלא עלה</span><p class="srs-q">' + a(l.does) + "</p>" + ("en" === u ? '<p class="srs-sub">בעברית: <b>' + a(l.he) + "</b></p>" : "he" === u ? '<p class="srs-sub">באנגלית: <b dir="ltr">' + a(l.en.split("·")[0].trim()) + "</b></p>" : "") + '<p class="srs-sub" style="font-weight:600">' + f + '</p><div class="srs-back"><p class="srs-a"><b>' + stIcon(l) + '<bdi dir="ltr" lang="en">' + a(l.en.split("·")[0].trim()) + "</bdi></b><span>" + a(l.he) + "</span>" + Z(l.en.split("·")[0].trim()) + "</p>" + (m ? '<p class="srs-anc">' + m + "</p>" : "") + '</div><button class="go srs-flip">הצגת השם</button><div class="srs-grade"><button data-g="0" class="g0">לא עלה</button><button data-g="2" class="g2">עלה לי</button></div></div>'
          }
        else {
          var v = x();
          setTimeout(function() {
            document.dispatchEvent(new CustomEvent("srsdone", {
              detail: {
                n: y
              }
            }))
          }), t.innerHTML = '<div class="plain"><span class="t">כל הכבוד!</span>סיימתם ' + y + " כרטיסים. מה שידעתם יחזור בעוד כמה ימים, ומה ששכחתם יחזור מחר.</div>" + (v.length ? '<button class="go srs-boost" data-boost="today"><span>חיזוק של שתי דקות על מה שלא עלה היום</span><b>' + v.length + "</b></button>" : "") + '<button class="abtn srs-home">חזרה למסך הסיכום</button>'
        }
      }
      document.addEventListener("focuschange", function() {
        m(), S && M()
      }), document.addEventListener("mxchange", function() {
        S && M()
      }), m(), M()
    }(),
    function() {
      var t = e("#terms"),
        n = o("termsKnown", {}),
        s = [],
        i = null,
        r = !1;

      function d() {
        var e = [];
        return focusRoles().forEach(function(t) {
          (t.t || []).forEach(function(a, n) {
            e.push({
              k: t.id + ":" + n,
              r: t,
              t: a,
              ex: t.tx && t.tx[n]
            })
          })
        }), e
      }

      function l() {
        var e = d();
        s = function(e) {
          for (var t = e.length - 1; t > 0; t--) {
            var a = Math.floor(Math.random() * (t + 1)),
              n = e[t];
            e[t] = e[a], e[a] = n
          }
          return e
        }(e.filter(function(e) {
          return r || !n[e.k]
        })), p()
      }

      function u() {
        var e = d(),
          t = e.filter(function(e) {
            return n[e.k]
          }).length;
        return '<div class="tm-top"><span>מכירים <b>' + t + "</b> מתוך " + e.length + ' מונחים (לפי המיקוד)</span><div class="qmeter tm-m"><i style="width:' + (e.length ? t / e.length * 100 : 0) + '%"></i></div></div>'
      }

      function p() {
        if (i = s.shift()) {
          var e = i.r;
          t.innerHTML = u() + '<div class="tm-card"><span class="srs-type">מה המשמעות?</span><div class="tm-term" dir="ltr">' + a(i.t[0]) + Z(i.t[0]) + '</div><p class="srs-sub">נסו להגיד בראש מה זה, ואיך הייתם משתמשים בזה בפרומפט.</p><div class="tm-back"><p class="tm-gl">' + a(i.t[1]) + "</p>" + (i.ex ? '<div class="cv-ex"><p dir="ltr">' + se(i.ex[0], i.t[0]) + Z(i.ex[0], "sm") + '</p><p class="he">' + se(i.ex[1], i.t[0]) + "</p></div>" : "") + '<button class="tm-role" data-open="' + e.id + '" aria-label="מהכרטיס של ' + a(e.en.split("·")[0].trim()) + ", " + a(e.he) + '">' + stIcon(e) + "<span>מהכרטיס של <b>" + a(e.he) + '</b></span></button></div><button class="go tm-flip">הצג תשובה</button><div class="srs-grade tm-grade"><button class="g0" data-k="0">עוד לא</button><button class="g2" data-k="1">מכיר ✓</button></div><p class="tm-left">נשארו ' + (s.length + 1) + "</p></div>"
        } else t.innerHTML = u() + '<div class="plain"><span class="t">' + (d().length ? "עברתם על כל המונחים" : "אין מונחים במיקוד") + '</span>מונח שסימנתם "מכיר" לא יחזור, אלא אם תבחרו לעבור על כולם.</div><div class="tm-ctl"><button class="go tm-again">סבב חדש (רק מה שעוד לא)</button><button class="abtn tm-allbtn">לעבור על כל המונחים</button></div>'
      }
      t.addEventListener("click", function(a) {
        if (!a.target.closest(".tm-flip")) {
          var o = a.target.closest("[data-k]");
          return o ? ("1" === o.dataset.k ? n[i.k] = 1 : (delete n[i.k], s.splice(Math.min(s.length, 4), 0, i)), c("termsKnown", n), h("terms"), void p()) : a.target.closest(".tm-again") ? (r = !1, void l()) : void(a.target.closest(".tm-allbtn") && (r = !0, l()))
        }
        e(".tm-card", t).classList.add("on")
      }), document.addEventListener("focuschange", l), document.addEventListener("syncload", function() {
        n = o("termsKnown", {}), l()
      }), l()
    }(),
    function() {
      var n = e("#placeGame"),
        s = [],
        i = 0,
        r = 0,
        o = !1,
        c = [];

      function d() {
        var e = focusRoles();
        e.length < 6 && (e = focusRoles(3)), s = function(e) {
          for (var t = e.length - 1; t > 0; t--) {
            var a = Math.floor(Math.random() * (t + 1)),
              n = e[t];
            e[t] = e[a], e[a] = n
          }
          return e
        }(e.slice()).slice(0, 10), i = 0, r = 0, c = [], l()
      }

      function l() {
        if (o = !1, i >= s.length) n.innerHTML = rt(c, s.length, i) + '<div class="pg-end"><b>' + r + " / " + s.length + "</b><span>" + (r >= 8 ? "מצוין. המפה כבר בראש." : r >= 5 ? "טוב. עוד סבב או שניים." : "שווה לחזור למפה ולנסות שוב.") + '</span><button class="go pg-again">סבב חדש</button></div>';
        else {
          var e = s[i];
          n.innerHTML = rt(c, s.length, i) + '<div class="pg-role" style="border-color:var(--' + FAMS[e.f].c + '-br)"><span class="pg-ic">' + e.ic + "</span><b>" + a(e.he) + '</b><span class="ltr">' + a(e.en.split("·")[0].trim()) + "</span>" + ne(e) + '</div><div class="pg-opts">' + STAGE_ORDER.map(function(e) {
            var t = STAGES[e];
            return '<button data-s="' + e + '" style="--sc:var(--' + t.c + ");--sb:var(--" + t.c + "-bg);--br:var(--" + t.c + '-br)"><span>' + t.i + "</span>" + t.n + "</button>"
          }).join("") + '</div><div class="pg-fb" hidden></div>'
        }
      }
      n.addEventListener("click", function(u) {
        if (u.target.closest(".pg-again")) d();
        else {
          if (u.target.closest(".pg-next")) return i++, void l();
          var p = u.target.closest(".pg-opts button");
          if (p && !o) {
            o = !0;
            var f = s[i],
              m = p.dataset.s === f.s;
            m && r++, c.push(m), h("game");
            var g = e(".dots", n);
            g && (g.outerHTML = rt(c, s.length, i + 1)), t(".pg-opts button", n).forEach(function(e) {
              e.disabled = !0, e.dataset.s === f.s ? e.classList.add("ok") : e === p && e.classList.add("no")
            });
            var v = e(".pg-fb", n);
            v.hidden = !1, v.className = "pg-fb " + (m ? "ok" : "no"), v.innerHTML = "<b>" + (m ? "נכון." : "במפה הוא: " + STAGES[f.s].i + " " + STAGES[f.s].n + ".") + "</b> " + a(f.does) + '<button class="go pg-next">לתפקיד הבא</button>'
          }
        }
      }), document.addEventListener("focuschange", function() {
        o || 0 !== i || d()
      }), d()
    }();
  var dt = "local";

  function lt() {
    return !(!window.claude || "function" != typeof window.claude.use)
  }
  lt() && claude.use("tts").then(function(e) {
      if (e && (Y = e, !V && (V = !0, !je.hidden))) {
        var t = He || Pe[De];
        t && Ye(t, 0)
      }
    }).catch(function() {}),
    function() {
      var e = ["srs", "srsNew", "learned", "termsKnown", "focus", "days", "lib", "mx"],
        t = null,
        a = !1,
        n = !1,
        r = null;

      function c(e) {
        dt = e, document.dispatchEvent(new CustomEvent("syncstatus"))
      }

      function d() {
        var s;
        t && (a ? n = !0 : (a = !0, t.set({
          u: Date.now(),
          k: (s = {}, e.forEach(function(e) {
            var t = null;
            try {
              t = localStorage.getItem("ra:" + e)
            } catch (e) {}
            null != t && (s[e] = {
              v: t,
              t: i[e] || 0
            })
          }), s)
        }).then(function() {
          c("cloud")
        }, function(e) {
          e && "invalid_argument" === e.code ? (t = null, c("local")) : c("err")
        }).then(function() {
          a = !1, n && (n = !1, d())
        })))
      }
      window.__sync = function() {
        t && (clearTimeout(r), r = setTimeout(d, 1200))
      }, lt() && Promise.all([claude.use("db"), claude.use("user")]).then(function(a) {
        var n = a[0],
          r = a[1];
        return n && r ? r.id().then(function(a) {
          if (a) {
            t = n.doc("data/users/" + a + "/progress"), c("loading");
            var r = setTimeout(function() {
              c("err")
            }, 1e4);
            return t.get().then(function(t) {
              clearTimeout(r);
              var a = t.exists ? t.data() : null,
                n = a && a.k || {},
                h = !1;
              e.forEach(function(e) {
                var t = n[e];
                if (t && "string" == typeof t.v && (t.t || 0) > (i[e] || 0)) try {
                  JSON.parse(t.v), localStorage.setItem("ra:" + e, t.v), i[e] = t.t, h = !0
                } catch (e) {}
              });
              try {
                localStorage.setItem("ra:__ts", JSON.stringify(i))
              } catch (e) {}
              h && function() {
                s = !0;
                try {
                  var e = JSON.parse(localStorage.getItem("ra:learned")) || {};
                  for (var t in Object.keys(LEARNED).forEach(function(e) {
                      delete LEARNED[e]
                    }), e) LEARNED[t] = e[t]
                } catch (e) {}
                try {
                  var a = JSON.parse(localStorage.getItem("ra:focus"));
                  a && OUTS[a.o] && (FOCUS.o = a.o, FOCUS.l = a.l)
                } catch (e) {}
                l = o("days", {}), document.dispatchEvent(new CustomEvent("syncload")), document.dispatchEvent(new CustomEvent("focuschange")), document.dispatchEvent(new CustomEvent("learnedchange")), s = !1
              }(), c("cloud"), e.some(function(e) {
                return (i[e] || 0) > ((n[e] || {}).t || 0)
              }) && d()
            }, function() {
              clearTimeout(r), c("err")
            })
          }
        }) : null
      }).catch(function() {})
    }(),
    function() {
      var e = o("fmode", "wiz");

      function a(a) {
        e = a, c("fmode", a), t(".fd-sw button").forEach(function(e) {
          e.setAttribute("aria-pressed", e.dataset.fm === a ? "true" : "false")
        }), t(".fd-pane").forEach(function(e) {
          e.hidden = e.dataset.fm !== a
        })
      }
      t(".fd-sw button").forEach(function(e) {
        e.addEventListener("click", function() {
          a(e.dataset.fm)
        })
      }), a(e)
    }(), window.roleOfDay = function() {
      var e = focusRoles().filter(function(e) {
        return !isLearned(e.id)
      });
      return e.length || (e = focusRoles()), e.length || (e = ROLES), e[(2654435761 * d() >>> 0) % e.length].id
    };
  var ht = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
  ! function() {
    var n = e("#home"),
      s = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
      i = ["בינואר", "בפברואר", "במרץ", "באפריל", "במאי", "ביוני", "ביולי", "באוגוסט", "בספטמבר", "באוקטובר", "בנובמבר", "בדצמבר"];

    function f(e) {
      return new Date(864e5 * e + 6e4 * (new Date).getTimezoneOffset())
    }

    function g(e, t, a, n) {
      return '<div class="prow"><span>' + e + "</span><b>" + t + " מתוך " + a + '</b><i><u style="width:' + (a ? Math.round(t / a * 100) : 0) + "%;background:var(--" + n + ')"></u></i></div>'
    }

    function v() {
      var e = d(),
        t = l[e] || {},
        r = function() {
          var e = d(),
            t = 0;
          for (u(e) || e--; u(e);) t++, e--;
          return t
        }(),
        c = focusRoles(),
        h = window.__srsCounts ? __srsCounts() : {
          due: 0,
          nw: 0
        },
        v = h.due + h.nw,
        b = p(roleOfDay()),
        w = (STAGES[b.s], t.terms || 0),
        y = o("termsKnown", {}),
        k = 0,
        x = 0,
        E = f(e);
      c.forEach(function(e) {
        (e.t || []).forEach(function(t, a) {
          k++, y[e.id + ":" + a] && x++
        })
      });
      var S = 0 === v,
        L = window.__JR ? __JR.doneToday() : !!t.rod,
        W = w >= 5,
        A = "";
      o("welcomed", !1) || (A += '<div class="welcome"><h2>ברוכים הבאים לסדנה</h2><ul><li>כל יום יש כאן שלושה צעדים קצרים: חזרה, תחנה במסע התפקידים, וחמש מילים.</li><li>במאגר יש ' + ROLES.length + ' תפקידים. כל כרטיס נפתח על כל המסך, ומחליקים בין תפקידים.</li><li>בסטודיו הופכים תפקיד לפרומפט, ובודקים מול AI מה הוא משנה.</li></ul><button class="go" data-welcome>הבנתי, אפשר להתחיל</button></div>');
      var q = m(),
        j = 0,
        C = 0;
      ROLES.forEach(function(e) {
        q[e.id].lv >= 2 && j++, q[e.id].due && C++
      });
      var R = v ? '<button class="go sky-go" data-go="prac" data-pm="srs"><span>להתחיל את החזרה של היום</span><b>' + v + "</b></button>" : L ? W ? '<p class="sky-done">סיימתם את היום. השמיים יחכו לכם מחר.</p>' + (M().length ? '<button class="abtn sky-more" data-boost="tip">' + M().length + ' שמות מחכים לבדיקה. שתי דקות של "על קצה הלשון"</button>' : '<button class="abtn sky-more" data-gx>בא לכם עוד? סבב מעורב של עשרה סיבובים</button>') : '<button class="go sky-go" data-go="prac" data-pm="terms"><span>חמש מילים מקצועיות</span></button>' : (window.__JR ? __JR.hero() : '<button class="go sky-go" data-open="' + b.id + '"><span>לפתוח את תפקיד היום: ' + a(b.he) + "</span></button>");
      window.DAILY && (R = DAILY.hero()), window.MCHECK && (R = MCHECK.banner() + R), A += '<section class="sky-hero"><p class="date">יום ' + s[E.getDay()] + ", " + E.getDate() + " " + i[E.getMonth()] + '</p><h2 class="sky-h">השמיים שלך</h2><p class="sky-main"><b>' + j + '</b><span>מתוך ' + ROLES.length + ' תפקידים<br>שאני שולף באנגלית</span></p>' + function(e) {
        var t = '<svg class="sky" viewBox="0 0 330 304" role="group" aria-label="השמיים שלך: כל ' + ROLES.length + ' התפקידים לפי משפחה">';
        return H.E.forEach(function(e) {
          var a = H.P[e[0]],
            n = H.P[e[1]];
          t += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + n[0].toFixed(1) + '" y2="' + n[1].toFixed(1) + '" class="sky-ln"/>'
        }), ROLES.forEach(function(a) {
          var n = H.P[a.id];
          n && (t += z(n[0].toFixed(1), n[1].toFixed(1), e[a.id], !inFocus(a) && !isLearned(a.id)))
        }), ROLES.forEach(function(n) {
          var s = H.P[n.id];
          s && (t += '<circle cx="' + s[0].toFixed(1) + '" cy="' + s[1].toFixed(1) + '" r="9" class="sky-hit" data-open="' + n.id + '"><title>' + a(n.en.split("·")[0].trim()) + ", " + a(n.he) + ": " + T[e[n.id].st] + "</title></circle>")
        }), H.L.forEach(function(e) {
          var n = FAMS[e.f];
          t += '<g class="sky-fam" data-skyfam="' + e.f + '" role="button" tabindex="0" aria-label="' + a(n.n) + ': רשימת התפקידים"><rect class="sky-pad" x="' + (e.x - 48) + '" y="' + (e.y - 13) + '" width="96" height="46"/><rect x="' + (e.x - 48) + '" y="' + (e.y - 13) + '" width="96" height="20" rx="10"/><text x="' + e.x + '" y="' + e.y + '">' + a(n.n.split(",")[0]) + "</text></g>"
        }), t + "</svg>"
      }(q) + '<div class="sky-key" aria-hidden="true"><span>' + O({
        st: "x"
      }) + "משתמש</span><span>" + O({
        st: "l"
      }) + "שולף</span><span>" + O({
        st: "m"
      }) + "מזהה</span><span>" + O({
        st: "u"
      }) + "חדש</span><span>" + O({
        st: "m",
        due: 1
      }) + "לחזרה היום</span></div>" + R + "</section>", A += '<section class="today"><h2 class="today-h">לוח היום</h2>';
      for (var I = "", P = 6; P >= 0; P--) {
        var D = e - P;
        I += '<span class="d' + (u(D) ? " on" : "") + (D === e ? " td" : "") + '" title="' + (u(D) ? "תרגלתם" : "לא תרגלתם") + '"><i aria-hidden="true">🔥</i>' + ["א", "ב", "ג", "ד", "ה", "ו", "ש"][f(D).getDay()] + "</span>"
      }
      A += '<div class="streak"><div class="wk" aria-label="השבוע האחרון">' + I + '</div><span class="sk">' + (r ? "<b>" + r + "</b> " + (1 === r ? "יום" : "ימים") + " ברצף" : "תרגלו היום כדי להתחיל רצף") + "</span></div>", A += (window.DAILY ? DAILY.steps(ht) : "") + "</section>";
      var lc = [0, 0, 0, 0];
      ROLES.forEach(function(e) {
        lc[q[e.id].lv]++
      });
      A += '<section class="blk lvls"><div class="blk-h"><h3>הרמות שלי</h3><button data-focus-open>מיקוד: ' + a(he()) + "</button></div>" + [3, 2, 1, 0].map(function(e) {
        var t = MASTERY.LV[e];
        return '<div class="prow lv-' + t.k + '"><span>' + O({
          st: t.k
        }) + t.n + "<small>" + a(t.d) + "</small></span><b>" + lc[e] + " מתוך " + ROLES.length + '</b><i><u style="width:' + Math.round(lc[e] / ROLES.length * 100) + '%"></u></i></div>'
      }).join("") + "</section>";
      var _ = null;
      try {
        _ = p(localStorage.getItem("ra:last"))
      } catch (e) {}
      A += '<div class="quick">' + (_ ? '<button data-open="' + _.id + '">' + stIcon(_) + "<span><b>להמשיך מהכרטיס</b><small>" + a(_.he) + "</small></span></button>" : "") + '<button data-go="studio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 20 10-10M14 10l2-2M17 3v3M20.5 6.5h-3M19 10.5l-1.5-1.5M10.5 4.5 12 6"/></svg><span><b>לבנות פרומפט</b><small>בסטודיו</small></span></button><button data-go="find"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg><span><b>למצוא תפקיד</b><small>לפי משימה</small></span></button><button data-gx><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7l11-2 2 11-11 2z" stroke-opacity=".45"/><circle cx="6" cy="7" r="2" fill="currentColor"/><circle cx="17" cy="5" r="1.6" fill="currentColor"/><circle cx="19" cy="16" r="2.2" fill="currentColor"/><circle cx="8" cy="18" r="1.6"/></svg><span><b>סבב מעורב</b><small>עשרה סיבובים קצרים</small></span></button></div>', A += '<details class="hm-bk"><summary>גיבוי והעברה בין מכשירים</summary><p>' + ("cloud" === dt ? "ההתקדמות כבר נשמרת בחשבון שלכם. הגיבוי כאן הוא ליתר ביטחון." : (window.RAS && RAS.status ? RAS.status() : "ההתקדמות נשמרת במכשיר הזה.")) + ' גיבוי מלא נשמר לקובץ. כדי להעביר את ההתקדמות לגרסה שבתוך Claude, מעתיקים קוד ומדביקים אותו שם.</p><p class="hm-dgs" data-dgstat></p><div class="hm-bkb"><button class="go" type="button" data-dgopen>גיבוי לקובץ ושחזור</button></div><div class="hm-bkb"><button class="abtn" data-bk="out">העתקת קוד העברה</button></div><textarea id="bkIn" rows="2" placeholder="הדביקו כאן קוד העברה (RW1 או ROLES1)" aria-label="קוד העברה לשחזור"></textarea><button class="abtn" data-bk="in">שחזור מהקוד</button></details>', n.innerHTML = A
    }
    n.addEventListener("click", function(t) {
      if (t.target.closest("[data-welcome]")) return c("welcomed", !0), void v();
      var a = t.target.closest("[data-go]");
      if (a) return a.dataset.pm && ct(a.dataset.pm), void me(a.dataset.go);
      var n = t.target.closest("[data-skyfam]");
      if (n) de("fam", F(n.dataset.skyfam));
      else {
        var s = t.target.closest("[data-bk]");
        if (s) {
          if ("out" === s.dataset.bk) return void K(RAX.code());
          var d = (e("#bkIn").value || "").trim(),
            rr = RAX.load(d);
          rr.ok ? (_("ההתקדמות שוחזרה"), setTimeout(function() {
            location.reload()
          }, 700)) : _(rr.msg)
        }
      }
    });
    var b = 0,
      w = !1;

    function y(e) {
      var t = LESSONS[e],
        n = o("lessons", {})[t.id];
      return '<p class="ls-step">שיעור ' + (e + 1) + " מתוך " + LESSONS.length + '</p><h2 id="sheetTitle" class="ls-h"><span aria-hidden="true">' + t.i + "</span> " + a(t.t) + '</h2><p class="ls-b">' + a(t.b) + '</p><div class="ls-ex"><div class="cv-out c0"><span>חלש</span><p dir="ltr" lang="en">' + a(t.w) + '</p></div><div class="cv-out c1"><span>חזק יותר</span><p dir="ltr" lang="en">' + a(t.s) + '</p></div></div><div class="qz-q ls-q' + (n ? " done" : "") + '"><p class="qz-p"><b>בדיקה:</b> ' + a(t.q) + '</p><div class="qz-o">' + t.o.map(function(s, i) {
        return '<button data-la="' + i + '" data-li="' + e + '"' + (n ? " disabled" : "") + (n && i === t.a ? ' class="ok"' : "") + ">" + a(s) + "</button>"
      }).join("") + '</div><p class="qz-f"' + (n ? "" : " hidden") + ">" + a(t.y) + '</p></div><div class="ls-nav">' + (e < LESSONS.length - 1 ? '<button class="go" data-lnext="' + (e + 1) + '">לשיעור הבא</button>' : '<button class="go" data-close>סיום</button>') + '<button class="abtn" data-close>סגירה</button></div>'
    }
    n.addEventListener("pointerdown", function(e) {
      var t = e.target.closest && e.target.closest(".sky-hit");
      t && (w = !1, clearTimeout(b), b = setTimeout(function() {
        var e = p(t.dataset.open);
        e && (w = !0, _(e.ic + " " + e.he + (e.anc ? ": " + e.anc : "")))
      }, 450))
    }), ["pointerup", "pointercancel", "pointerleave"].forEach(function(e) {
      n.addEventListener(e, function() {
        clearTimeout(b)
      })
    }), n.addEventListener("click", function(e) {
      w && e.target.closest(".sky-hit") && (w = !1, e.preventDefault(), e.stopImmediatePropagation())
    }, !0), n.addEventListener("contextmenu", function(e) {
      e.target.closest && e.target.closest(".sky-hit") && e.preventDefault()
    }), n.addEventListener("keydown", function(e) {
      var t = e.target.closest && e.target.closest("[data-skyfam]");
      !t || "Enter" !== e.key && " " !== e.key || (e.preventDefault(), de("fam", F(t.dataset.skyfam)))
    }), ["actchange", "srschange", "learnedchange", "focuschange", "syncstatus", "syncload", "mxchange", "dailychange"].forEach(function(e) {
      document.addEventListener(e, function() {
        "home" === fe && v()
      })
    }), n.addEventListener("click", function(e) {
      var t = e.target.closest("[data-lesson]");
      t && de("lesson", y(+t.dataset.lesson))
    }, !0), window.openPrinciple = function(e) {   /* the 7 principles now open from the foundations (learn.js) */
      de("lesson", y(e))
    }, window.__principles = function() {
      var e = o("lessons", {});
      return LESSONS.map(function(t) {
        return {
          i: t.i,
          t: t.t,
          done: !!e[t.id]
        }
      })
    }, ie.addEventListener("click", function(e) {
      var a = e.target.closest("[data-la]");
      if (a) {
        var n = +a.dataset.li,
          s = LESSONS[n],
          i = a.closest(".qz-q");
        if (i.classList.contains("done")) return;
        i.classList.add("done");
        var r = +a.dataset.la === s.a;
        a.classList.add(r ? "ok" : "no"), r || i.querySelector('[data-la="' + s.a + '"]').classList.add("ok"), t("button", i).forEach(function(e) {
          e.disabled = !0
        });
        var d = i.querySelector(".qz-f");
        d.textContent = (r ? "נכון. " : "לא בדיוק. ") + s.y, d.hidden = !1;
        var l = o("lessons", {});
        return l[s.id] = 1, c("lessons", l), void h("lesson")
      }
      var u = e.target.closest("[data-lnext]");
      u && (ie.innerHTML = '<div class="sheet-grip" aria-hidden="true"></div>' + y(+u.dataset.lnext), ie.scrollTop = 0)
    }), document.addEventListener("click", function(e) {
      e.target.closest("[data-close]") && "home" === fe && setTimeout(v, 250)
    }), window.renderHome = v, v()
  }(),
  function() {
    var n = e("#studio"),
      s = o("smode", "one"),
      i = o("srole", "copy"),
      r = o("steam", "sell"),
      d = "he",
      l = "en",
      u = null,
      f = null;
    p(i) || (i = "copy"), lt() && claude.use("sample").then(function(e) {
      u = e, "studio" === fe && w()
    }).catch(function() {});

    /* a fresh studio for a role or a team: its first task example is chosen, all its questions are asked */
    function sf(t) {
      var x = t && t.px && t.px.length ? t.px : [];
      return {
        task: x[0] || "",
        tk: x.length ? 0 : null,
        a: ["", "", ""],
        ask: [!0, !0, !0],
        v3: !1,
        out: null
      }
    }

    function sx() {   /* the task examples on screen: the role's, or the first role's in the team */
      if ("one" === s) return p(i).px || [];
      var e = TEAMS.filter(function(e) {
        return e.id === r
      })[0] || TEAMS[0];
      return p(e.steps[0][0]).px || []
    }

    function sxEn() {   /* the same task examples in English (pxEn, phase 3c), for the English prompt */
      if ("one" === s) return p(i).pxEn || [];
      var e = TEAMS.filter(function(e) {
        return e.id === r
      })[0] || TEAMS[0];
      return p(e.steps[0][0]).pxEn || []
    }

    function taskEn(he) {   /* a chosen example goes into the English prompt in English; a task you wrote stays as written */
      return null != m.tk && sxEn()[m.tk] || he
    }
    var m = sf("one" === s ? p(i) : null);
    "team" === s && (m = sf({
      px: sx()
    }));

    function g(e, t) {
      for (var a = G(e), n = m.a, s = e.qEn || [], i = e.q || [], r = null == m.out ? e.out : m.out, o = null != m.out && m.out !== e.out, c = [], l = [], h = [], u = [], p = 0; p < 3; p++)(n[p] || "").trim() ? (c.push("- " + s[p] + " " + n[p].trim()), l.push("- " + i[p] + " " + n[p].trim())) : !1 !== m.ask[p] && s[p] && (h.push(s[p]), u.push(i[p]));
      var f = m.task.trim() || "___",
        g = [{
          k: "r",
          t: "You are " + B(a) + " " + a + (e.dEn ? " who " + e.dEn : "") + "."
        }, {
          k: "s",
          t: "You care about " + N(e.stdEn) + "."
        }];
      c.length && g.push({
        k: "q",
        t: "Context:\n" + c.join("\n")
      }), g.push({
        k: "t",
        t: "Task: " + taskEn(f)
      }), g.push({
        k: "o",
        t: "Deliver: " + (o ? r : e.outEn || r) + "." + (m.v3 ? " Give me 3 different versions." : "")
      }), h.length && g.push({
        k: "m",
        t: "Before you start, if you need any of these, ask me first: " + h.join(" ")
      }), g.push({
        k: "l",
        t: "he" === d ? "Write your answer in Hebrew." : "Write your answer in English."
      });
      var v = [{
        k: "r",
        t: "אתה " + e.he + (e.dHe ? " ש" + e.dHe : "") + "."
      }, {
        k: "s",
        t: "אתה מקפיד על " + U(e.std) + "."
      }];
      return l.length && v.push({
        k: "q",
        t: "הקשר:\n" + l.join("\n")
      }), v.push({
        k: "t",
        t: "המשימה: " + f
      }), v.push({
        k: "o",
        t: "התוצר: " + r + "." + (m.v3 ? " תן לי 3 גרסאות שונות." : "")
      }), u.length && v.push({
        k: "m",
        t: "לפני שאתה מתחיל, אם חסר לך משהו מאלה, שאל אותי: " + u.join(" ")
      }), v.push({
        k: "l",
        t: "he" === d ? "כתוב את התשובה בעברית." : "כתוב את התשובה באנגלית."
      }), "he" === t ? v : g
    }

    function v(e, t) {
      var a = m.task.trim() || "___",
        n = e.steps.length;
      return "he" === t ? [{
        k: "r",
        t: "עבוד על המשימה ב-" + n + " שלבים, והצג כל שלב תחת כותרת משלו."
      }].concat(e.steps.map(function(e, t) {
        return {
          k: "s" + t % 4,
          t: "שלב " + (t + 1) + ": אתה " + p(e[0]).he + ". " + e[1] + "."
        }
      })).concat([{
        k: "t",
        t: "המשימה: " + a
      }, {
        k: "l",
        t: "he" === d ? "כתוב את התשובה בעברית." : "כתוב את התשובה באנגלית."
      }]) : [{
        k: "r",
        t: "Work through this task in " + n + " steps. Show each step under its own heading."
      }].concat(e.steps.map(function(e, t) {
        var a = G(p(e[0]));
        return {
          k: "s" + t % 4,
          t: "Step " + (t + 1) + ": act as " + B(a) + " " + a + ". " + e[2]
        }
      })).concat([{
        k: "t",
        t: "Task: " + taskEn(a)
      }, {
        k: "l",
        t: "he" === d ? "Write your answer in Hebrew." : "Write your answer in English."
      }])
    }

    function b(e) {
      return e.map(function(e) {
        return e.t
      }).join("\n\n")
    }

    function stTasks() {   /* step 2: the task, one of the examples, by tap */
      var t = sx();
      return '<div class="st-lab"><span class="n">2</span>המשימה<small>אחת מדוגמאות המשימה של ' + ("one" === s ? "התפקיד" : "הצוות") + '</small></div><div class="st-chips st-tasks">' + t.map(function(e, t) {
        return '<button data-stx="' + t + '" aria-pressed="' + (m.tk === t) + '">' + a(e) + "</button>"
      }).join("") + "</div>"
    }

    function stPicker() {   /* the role picker: every family, English names first */
      return '<h2 id="sheetTitle" class="fs-h">בחירת תפקיד</h2>' + Object.keys(FAMS).map(function(e) {
        return '<h3 class="stp-f">' + a(FAMS[e].n) + '</h3><div class="stp-l">' + ROLES.filter(function(t) {
          return t.f === e
        }).sort(byTier).map(function(e) {
          return '<button class="stp-r" data-stpick="' + e.id + '" aria-pressed="' + (e.id === i) + '">' + stIcon(e) + '<span><b><bdi dir="ltr" lang="en">' + a(e.en.split("·")[0].trim()) + "</bdi></b><small>" + a(e.he) + "</small></span></button>"
        }).join("") + "</div>"
      }).join("")
    }
    ie.addEventListener("click", function(e) {
      var t = e.target.closest && e.target.closest("[data-stpick]");
      t && (i = t.dataset.stpick, c("srole", i), s = "one", c("smode", s), m = sf(p(i)), le(), w())
    });

    function w() {
      var e = '<div class="st-sw"><button data-sm="one" aria-pressed="' + ("one" === s) + '">👤 תפקיד אחד</button><button data-sm="team" aria-pressed="' + ("team" === s) + '">👥 צוות</button></div>';
      if ("one" === s) {
        var t = p(i);
        e += '<div class="st-lab"><span class="n">1</span>התפקיד</div><button class="st-role st-pick" data-stpick-open aria-haspopup="dialog">' + stIcon(t) + '<span><b><bdi dir="ltr" lang="en">' + a(t.en.split("·")[0].trim()) + "</bdi></b><small>" + a(t.he) + " · " + a(t.does) + "</small></span><em>החלפה</em></button>", e += stTasks(), e += '<div class="st-lab"><span class="n">3</span>מה הוא ישאל אתכם קודם<small>מה שדולק, הוא יתבקש לשאול לפני שהוא מתחיל</small></div><div class="st-asks">' + (t.q || []).map(function(e, t) {
          return '<button data-stq="' + t + '" aria-pressed="' + (!1 !== m.ask[t]) + '"><i aria-hidden="true"></i>' + a(e) + "</button>"
        }).join("") + "</div>", e += '<div class="st-lab"><span class="n">4</span>מה לבקש ממנו</div><div class="st-chips"><button data-sto="1" aria-pressed="' + !m.v3 + '">' + a(t.out) + '</button><button data-sto="3" aria-pressed="' + !!m.v3 + '">3 גרסאות שונות</button></div>', e += '<details class="st-own"' + (null == m.tk || m.a.some(function(e) {
          return (e || "").trim()
        }) || null != m.out ? " open" : "") + '><summary>לכתוב בעצמי (לא חובה)</summary><label class="st-lab" for="stTask">משימה משלי</label><textarea class="st-in" id="stTask" rows="2" placeholder="תארו את המשימה">' + a(null == m.tk ? m.task : "") + '</textarea><div class="st-lab">תשובות לשאלות שלו<small>תשובה שתכתבו נכנסת לפרומפט במקום השאלה</small></div>' + (t.q || []).map(function(e, t) {
          return '<input class="st-in st-a" data-a="' + t + '" placeholder="' + a(e) + '" value="' + a(m.a[t]) + '">'
        }).join("") + '<label class="st-lab" for="stOut">תוצר אחר</label><input class="st-in" id="stOut" value="' + a(null == m.out ? t.out : m.out) + '"></details>'
      } else {
        var o = TEAMS.filter(function(e) {
          return e.id === r
        })[0] || TEAMS[0];
        e += '<div class="st-lab"><span class="n">1</span>הצוות</div><div class="st-teams">' + TEAMS.map(function(e) {
          return '<button data-team="' + e.id + '" aria-pressed="' + (e.id === o.id) + '"><span>' + e.i + "</span>" + a(e.n) + "</button>"
        }).join("") + "</div>", e += '<div class="st-flow"><p class="st-use">מתאים ל: ' + a(o.use) + '</p><div class="st-steps">' + o.steps.map(function(e, t) {
          var n = p(e[0]);
          return (t ? '<span class="st-ar">↓</span>' : "") + '<button class="st-step" data-open="' + n.id + '">' + stIcon(n) + "<span><b>" + (t + 1) + ". " + a(n.he) + "</b><small>" + a(e[1]) + "</small></span></button>"
        }).join("") + '</div><p class="st-tip">💡 ' + a(o.tip) + "</p></div>", e += stTasks(), e += '<details class="st-own"' + (null == m.tk ? " open" : "") + '><summary>לכתוב משימה בעצמי (לא חובה)</summary><textarea class="st-in" id="stTask" rows="2" aria-label="משימה משלי" placeholder="תארו את המשימה">' + a(null == m.tk ? m.task : "") + "</textarea></details>"
      }
      e += '<div class="st-row"><span class="st-lab" style="margin:0">שפת התשובה</span><div class="st-mini"><button data-lang="he" aria-pressed="' + ("he" === d) + '">עברית</button><button data-lang="en" aria-pressed="' + ("en" === d) + '">English</button></div></div>', e += '<div id="stBuilt"></div>', n.innerHTML = e + '<div id="stRes" aria-live="polite"></div><div id="stLib"></div>', y(), k()
    }

    function y() {
      var t = "one" === s ? g(p(i), l) : v(TEAMS.filter(function(e) {
          return e.id === r
        })[0] || TEAMS[0], l),
        n = "one" === s ? g(p(i), "en") : v(TEAMS.filter(function(e) {
          return e.id === r
        })[0] || TEAMS[0], "en"),
        o = m.task.trim().length > 2,
        c = '<div class="st-bh"><b>הפרומפט שנבנה</b><div class="st-mini"><button data-view="en" aria-pressed="' + ("en" === l) + '">English</button><button data-view="he" aria-pressed="' + ("he" === l) + '">עברית</button></div></div>' + function(e) {
          return '<div class="st-out" ' + ("en" === l ? 'dir="ltr"' : "") + ">" + e.map(function(e) {
            return '<div class="st-seg sg-' + e.k + '">' + a(e.t).replace(/\n/g, "<br>") + "</div>"
          }).join("") + "</div>"
        }(t);
      c += '<div class="st-dock"' + (u ? "" : ' style="grid-template-columns:1fr auto"') + '><button class="go" data-cp="' + a(b(t)) + '">העתקת הפרומפט</button>' + (u ? '<button class="abtn st-run" data-run="1"' + (o ? "" : ' disabled title="כתבו משימה כדי להריץ"') + ">" + ("one" === s ? "בדיקה מול AI" : "הרצה מול AI") + "</button>" : "") + '<button class="abtn ic" data-save="1" aria-label="שמירה לספרייה" title="שמירה לספרייה"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12v17l-6-4-6 4z"/></svg></button></div>', c += u ? o ? '<p class="rhint">' + ("one" === s ? "הבדיקה שולחת את המשימה פעמיים: פעם לבד, ופעם עם התפקיד, ומציגה את שתי התשובות." : "ההרצה שולחת את הפרומפט של הצוות ומציגה את התשובה.") + "</p>" : '<p class="rhint">כתבו משימה כדי להריץ בדיקה מול AI.</p>' : '<p class="rhint">הבדיקה מול AI זמינה כשהאפליקציה פתוחה בתוך Claude.</p>', e("#stBuilt").innerHTML = c, e("#stBuilt").dataset.en = b(n)
    }

    function k() {
      var t = o("lib", []),
        n = e("#stLib");
      t.length ? n.innerHTML = '<div class="st-libh"><b>📚 הספרייה שלי</b><small>' + t.length + " פרומפטים</small></div>" + t.map(function(e, t) {
        var n = "team" === e.kind ? null : p(e.ref),
          s = "team" === e.kind ? TEAMS.filter(function(t) {
            return t.id === e.ref
          })[0] : null,
          i = new Date(e.t);
        return '<div class="st-li"><button class="st-lo" data-load="' + t + '">' + (n ? stIcon(n) : '<span class="ric" style="--c:var(--purple);--cb:var(--purple-bg);--cr:var(--purple-br)">' + (s ? s.i : "👥") + "</span>") + "<span><b>" + a(n ? n.he : s ? s.n : "") + "</b><small>" + a((e.task || "").slice(0, 80)) + "</small></span><i>" + i.getDate() + "." + (i.getMonth() + 1) + '</i></button><button class="st-del" data-del="' + t + '" aria-label="מחיקה">🗑️</button></div>'
      }).join("") : n.innerHTML = '<div class="st-libh"><b>📚 הספרייה שלי</b></div><p class="rhint">כאן יישמרו הפרומפטים ששמרתם, לפי תפקיד או צוות. לחיצה טוענת אותם חזרה לסטודיו.</p>'
    }
    n.addEventListener("input", function(t) {
      "stTask" === t.target.id ? (m.task = t.target.value, m.tk = null, t.target.value.trim() || (m.tk = 0, m.task = sx()[0] || ""), Array.prototype.forEach.call(n.querySelectorAll("[data-stx]"), function(e) {
        e.setAttribute("aria-pressed", String(+e.dataset.stx === m.tk))
      }), y(), e(".st-run", n)) : t.target.classList.contains("st-a") ? (m.a[+t.target.dataset.a] = t.target.value, y()) : "stOut" === t.target.id && (m.out = t.target.value, y())
    }), n.addEventListener("change", function(e) {
      "stRole" === e.target.id && (i = e.target.value, c("srole", i), m = sf(p(i)), w())
    }), n.addEventListener("click", function(a) {
      var p;
      if (p = a.target.closest("[data-sm]")) return s = p.dataset.sm, c("smode", s), m = sf({
        px: sx()
      }), void w();
      if (p = a.target.closest("[data-team]")) return r = p.dataset.team, c("steam", r), m = sf({
        px: sx()
      }), void w();
      if (a.target.closest("[data-stpick-open]")) return void de("stpick", stPicker());
      if (p = a.target.closest("[data-stx]")) return m.tk = +p.dataset.stx, m.task = sx()[m.tk] || "", void w();
      if (p = a.target.closest("[data-stq]")) return m.ask[+p.dataset.stq] = !1 === m.ask[+p.dataset.stq], void w();
      if (p = a.target.closest("[data-sto]")) return m.v3 = "3" === p.dataset.sto, void w();
      if (p = a.target.closest("[data-lang]")) return d = p.dataset.lang, t("[data-lang]", n).forEach(function(e) {
        e.setAttribute("aria-pressed", e === p ? "true" : "false")
      }), void y();
      if (p = a.target.closest("[data-view]")) return l = p.dataset.view, void y();
      if (p = a.target.closest("[data-cp]")) K(p.dataset.cp);
      else if (a.target.closest("[data-run]")) ! function() {
        if (u) {
          f && (f.abort(), f = null);
          var t = e("#stBuilt").dataset.en,
            a = e("#stRes"),
            n = "one" === s;
          a.innerHTML = (n ? '<div class="st-cmp"><div class="st-r st-r0"><span>בלי תפקיד: רק המשימה</span><div class="st-rt" id="rt0">כותב…</div></div><div class="st-r st-r1"><span>עם התפקיד: הפרומפט המלא</span><div class="st-rt" id="rt1">כותב…</div></div></div>' : '<div class="st-r st-r1"><span>תשובת הצוות</span><div class="st-rt" id="rt1">כותב…</div></div>') + '<button class="abtn st-stop">עצירה</button>';
          var i = (f = new AbortController).signal,
            r = [];
          n && r.push(o((m.task.trim() || "___") + "\n\n" + ("he" === d ? "Write your answer in Hebrew." : "Write your answer in English."), e("#rt0"))), r.push(o(t, e("#rt1"))), Promise.all(r).then(function() {
            var t = e(".st-stop", a);
            t && t.remove(), f = null, h("studio")
          })
        }

        function o(e, t) {
          return u(e, {
            modelTier: "default",
            cache: !1,
            signal: i,
            onText: function(e) {
              t.textContent = e.text
            }
          }).then(function(e) {
            t.textContent = e.text || t.textContent
          }, function(e) {
            if (e && "AbortError" === e.name) t.textContent += " (נעצר)";
            else {
              var a = e && e.code;
              t.textContent = "rate_limited" === a ? "יותר מדי בקשות כרגע. נסו שוב בעוד דקה." : "not_granted" === a ? "הבדיקה החיה לא אושרה בחלון הזה." : "משהו השתבש. נסו שוב.", "not_granted" === a && (u = null)
            }
          })
        }
      }();
      else if (a.target.closest(".st-stop")) f && f.abort();
      else {
        if (a.target.closest("[data-save]")) {
          var g = o("lib", []);
          return g.unshift({
            kind: "one" === s ? "role" : "team",
            ref: "one" === s ? i : r,
            task: m.task,
            a: m.a.slice(),
            ask: m.ask.slice(),
            v3: m.v3,
            out: m.out,
            lang: d,
            t: Date.now()
          }), g.length > 60 && (g.length = 60), c("lib", g), h("studio"), k(), void _("נשמר בספרייה שלי")
        }
        if (p = a.target.closest("[data-load]")) {
          var v = o("lib", [])[+p.dataset.load];
          if (!v) return;
          "one" == (s = "team" === v.kind ? "team" : "one") ? i = v.ref : r = v.ref, m = sf({
            px: sx()
          }), m.task = v.task || "", m.tk = sx().indexOf(m.task), m.tk < 0 && (m.tk = null), m.a = (v.a || ["", "", ""]).slice(), m.ask = Array.isArray(v.ask) ? v.ask.slice() : [!0, !0, !0], m.v3 = !!v.v3, m.out = null == v.out ? null : v.out, d = v.lang || "he", w();
          return void window.scrollTo(0, 0)
        }
        if (p = a.target.closest("[data-del]")) {
          var b = o("lib", []);
          return b.splice(+p.dataset.del, 1), c("lib", b), void k()
        }
      }
    }), document.addEventListener("syncload", function() {
      "studio" === fe && k()
    }), window.openStudio = function(e) {
      i = e, c("srole", e), s = "one", m = sf(p(e)), w(), me("studio")
    }, w()
  }(),
  function() {
    var n = e("#who"),
      s = [],
      i = 0,
      r = 0,
      o = !1,
      c = null,
      d = [];

    function l(e) {
      for (var t = e.length - 1; t > 0; t--) {
        var a = Math.floor(Math.random() * (t + 1)),
          n = e[t];
        e[t] = e[a], e[a] = n
      }
      return e
    }

    function u() {
      var e = focusRoles().filter(function(e) {
        return e.wh && e.cf
      });
      e.length < 6 && (e = focusRoles(3).filter(function(e) {
        return e.wh && e.cf
      })), s = l(e.slice()).slice(0, 10), i = 0, r = 0, d = [], f()
    }

    function f() {
      if (o = !1, i >= s.length) n.innerHTML = rt(d, s.length, i) + '<div class="pg-end"><b>' + r + " / " + s.length + "</b><span>" + (r >= 8 ? "מצוין. אתם מבחינים בין תפקידים קרובים." : r >= 5 ? "טוב. ההבדלים מתחילים להתבהר." : 'שווה לעבור על "לא להתבלבל עם" בכרטיסים, ולנסות שוב.') + '</span><button class="go wh-again">סבב חדש</button></div>';
      else {
        var e = s[i],
          t = e.wh[Math.floor(Math.random() * e.wh.length)],
          h = l([e.id].concat(e.cf.map(function(e) {
            return e[0]
          }).filter(function(e) {
            return p(e)
          }).slice(0, 3)));
        c = {
          r: e,
          opts: h
        }, n.innerHTML = rt(d, s.length, i) + '<div class="wh-q"><span class="srs-type">מי מתאים?</span><p class="wh-th">💭 "' + a(t[1]) + '"</p><p class="wh-sit">' + a(t[0]) + '</p></div><div class="wh-opts">' + h.map(function(e) {
          var t = p(e);
          return '<button data-w="' + e + '">' + stIcon(t) + "<span><b>" + a(t.he) + '</b><i dir="ltr">' + a(t.en.split("·")[0].trim()) + "</i></span></button>"
        }).join("") + '</div><div class="pg-fb" hidden></div>'
      }
    }
    n.addEventListener("click", function(l) {
      if (l.target.closest(".wh-again")) u();
      else {
        if (l.target.closest(".wh-next")) return i++, void f();
        if (!l.target.closest("[data-open]")) {
          var m = l.target.closest("[data-w]");
          if (m && !o) {
            o = !0;
            var g = c.r,
              v = m.dataset.w === g.id;
            v && r++, d.push(v), h("who"), v || (y(g.id, m.dataset.w), E());
            var b = e(".dots", n);
            b && (b.outerHTML = rt(d, s.length, i + 1)), t(".wh-opts button", n).forEach(function(e) {
              e.disabled = !0, e.dataset.w === g.id ? e.classList.add("ok") : e === m && e.classList.add("no")
            });
            var w = e(".pg-fb", n);
            w.hidden = !1, w.className = "pg-fb " + (v ? "ok" : "no");
            var k = "";
            if (!v) {
              var x = g.cf.filter(function(e) {
                  return e[0] === m.dataset.w
                })[0],
                S = p(m.dataset.w);
              x && (k = '<div class="cv-cfd wh-diff"><div class="cv-cfx"><span>' + a(S.he) + "</span>" + a(x[1]) + '</div><div class="cv-cfx me"><span>' + a(g.he) + "</span>" + a(x[2]) + "</div></div>")
            }
            w.innerHTML = "<b>" + (v ? "נכון: " : "התשובה: ") + a(g.he) + ".</b> " + a(g.does) + k + '<div class="cv-sbtn"><button class="go wh-next">לשאלה הבאה</button><button class="abtn" data-open="' + g.id + '" aria-label="לכרטיס של ' + a(g.en.split("·")[0].trim()) + ", " + a(g.he) + '">לכרטיס</button></div>'
          }
        }
      }
    }), document.addEventListener("focuschange", function() {
      o || 0 !== i || u()
    }), u()
  }(),
  function() {
    var n = e("#gx");
    if (n) {
      var s = e(".gx-body", n),
        i = e(".gx-seg", n),
        r = e(".gx-n", n),
        l = e(".gx-foot", n),
        u = e(".gx-next", n),
        f = e(".gx-scroll", n),
        g = matchMedia("(prefers-reduced-motion: reduce)"),
        b = {
          ww: {
            n: "מי כתב את זה?",
            i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>'
          },
          dl: {
            n: "יום בחיים",
            i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>'
          },
          od: {
            n: "יוצא דופן",
            i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="7" r="2.6"/><circle cx="7" cy="17" r="2.6"/><rect x="14.4" y="14.4" width="5.2" height="5.2" rx="1"/></svg>'
          },
          mm: {
            n: "המפה החסרה",
            i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h6M14 6h6M4 12h4M12 12h8M4 18h9"/><rect x="15.5" y="15.5" width="5" height="5" rx="1.2" stroke-dasharray="2 1.6"/></svg>'
          }
        },
        k = ["ww", "od", "dl", "mm", "ww", "dl", "od", "ww", "mm", "dl"],
        L = {
          write: ["write", "mkt", "edu"],
          mkt: ["mkt", "write", "biz"],
          edu: ["edu", "write", "research"],
          prod: ["prod", "biz", "research"],
          biz: ["biz", "prod", "mkt"],
          research: ["research", "edu", "write"],
          photo: ["photo", "video", "audio"],
          video: ["video", "photo", "audio"],
          audio: ["audio", "video", "photo"]
        },
        T = {
          plan: "מתכננים",
          create: "יוצרים",
          refine: "משפרים",
          check: "בודקים",
          guide: "מלווים"
        },
        j = o("gx", null);
      j && "object" == typeof j || (j = {}), j.r = j.r || {}, j.seen = j.seen || [], j.n = j.n || 0;
      var C = ROLES.filter(function(e) {
          return We(e).length > 0
        }),
        R = {
          ww: function(e) {
            var t = WW.map(function(e, t) {
                return t
              }).filter(function(t) {
                var a = WW[t];
                return p(a[0]) && p(a[1]) && !e[a[0]] && !e[a[1]]
              }),
              a = t.filter(function(e) {
                return !te("ww" + e)
              });
            a.length && (t = a);
            var n = se(t, function(e) {
              return Math.max(ne(WW[e][0]), ne(WW[e][1]))
            });
            if (null == n) return null;
            var s = WW[n],
              i = Math.random() < .5,
              r = Math.random() < .5 ? 0 : 1;
            return e[s[0]] = e[s[1]] = 1, {
              k: "ww",
              key: "ww" + n,
              w: s,
              ord: i ? [1, 0] : [0, 1],
              ask: r,
              roles: [s[0], s[1]]
            }
          },
          dl: function(e) {
            var t = Object.keys(DL).filter(function(t) {
                return p(t) && !e[t]
              }),
              a = t.filter(function(e) {
                return !te("dl:" + e)
              });
            a.length && (t = a);
            var n = se(t, ne);
            return n ? (e[n] = 1, {
              k: "dl",
              key: "dl:" + n,
              id: n,
              d: DL[n],
              sw: Math.random() < .5,
              roles: [n]
            }) : null
          },
          od: function(e) {
            for (var t = 0; t < 80; t++) {
              var a = se(ROLES.filter(function(t) {
                return !e[t.id]
              }), function(e) {
                return ne(e.id)
              });
              if (!a) return null;
              var n, s, i, r = ["s", "s", "f", "d", "d"][Math.floor(5 * Math.random())],
                o = Math.random() < .4,
                c = function(e, t) {
                  return "d" === r ? We(e).some(function(e) {
                    return e.id === t
                  }) : ie(e, r) === t
                };
              if (o) {
                s = a;
                var d = "s" === r ? STAGE_ORDER : "f" === r ? Object.keys(FAMS) : DOMAINS.map(function(e) {
                  return e.id
                });
                d = d.filter(function(e) {
                  return !c(a, e)
                }), i = d[Math.floor(Math.random() * d.length)];
                var l = $(ROLES.filter(function(t) {
                  return t.id !== a.id && !e[t.id] && c(t, i)
                }));
                if (l.sort(function(e, t) {
                    return (e.f === a.f || e.s === a.s ? 0 : 1) - (t.f === a.f || t.s === a.s ? 0 : 1)
                  }), l.length < 3) continue;
                n = [l[0]].concat($(l.slice(1)).slice(0, 2))
              } else {
                if (null == (i = "d" === r ? We(a).length ? We(a)[Math.floor(Math.random() * We(a).length)].id : null : ie(a, r))) continue;
                var h = $(ROLES.filter(function(t) {
                  return t.id !== a.id && !e[t.id] && c(t, i)
                }));
                if (h.length < 2) continue;
                n = [a, h[0], h[1]];
                var u = $(ROLES.filter(function(t) {
                  return !e[t.id] && n.indexOf(t) < 0 && !c(t, i)
                }));
                if (u.sort(function(e, t) {
                    return (n.some(function(t) {
                      return t.f === e.f || t.s === e.s
                    }) ? 0 : 1) - (n.some(function(e) {
                      return e.f === t.f || e.s === t.s
                    }) ? 0 : 1)
                  }), !(s = u[0])) continue
              }
              var p = n.concat([s]),
                f = re(p);
              if (f.length && !f.some(function(e) {
                  return e.odd !== s.id
                }) && f.some(function(e) {
                  return e.dim === r && String(e.v) === String(i)
                })) return p.forEach(function(t) {
                e[t.id] = 1
              }), {
                k: "od",
                key: "od:" + a.id,
                dim: r,
                v: i,
                odd: s.id,
                set: $(p.map(function(e) {
                  return e.id
                })),
                roles: [s.id]
              }
            }
            return null
          },
          mm: function(e) {
            var t = C.filter(function(t) {
                return !e[t.id]
              }),
              a = t.filter(function(e) {
                return !te("mm:" + e.id)
              });
            a.length && (t = a);
            var n = se(t, function(e) {
              return ne(e.id)
            });
            if (!n) return null;
            var s = We(n),
              i = s[Math.floor(Math.random() * s.length)],
              r = -1;
            i.lanes.forEach(function(e, t) {
              r < 0 && e[1].indexOf(n.id) >= 0 && (r = t)
            });
            var o = function(e) {
                var t;
                e && e.id !== n.id && (t = e, !i.lanes.some(function(e) {
                  return e[1].indexOf(t.id) >= 0
                })) && c.indexOf(e) < 0 && c.push(e)
              },
              c = [];
            (n.cf || []).forEach(function(e) {
              o(p(e[0]))
            }), $(ROLES.filter(function(e) {
              return (e.cf || []).some(function(e) {
                return e[0] === n.id
              })
            })).forEach(o);
            var d = L[n.f] || [n.f];
            $(ROLES.filter(function(e) {
              return d.indexOf(e.f) >= 0 && e.s === n.s
            })).forEach(o), $(ROLES.filter(function(e) {
              return d.indexOf(e.f) >= 0
            })).forEach(o);
            var l = $(c.slice(0, 3)).slice(0, 2);
            return l.length < 2 ? null : (e[n.id] = 1, {
              k: "mm",
              key: "mm:" + n.id,
              id: n.id,
              d: i.id,
              li: r,
              opts: $([n.id, l[0].id, l[1].id]),
              roles: [n.id]
            })
          }
        },
        I = {
          ww: function(e) {
            var t = e.w,
              n = t[e.ask];
            return le(e) + '<p class="gx-task"><span>המשימה</span>' + a(t[2]) + '</p><p class="gx-q">איזה מהטקסטים כתב</p>' + ce(n) + '<div class="gx-outs">' + e.ord.map(function(e, a) {
              return '<button class="gx-out" data-a="' + e + '"><span class="gx-by" aria-hidden="true"></span><span class="gx-txt">' + de(t[3 + e], t[5 + e]) + "</span></button>"
            }).join("") + '</div><div class="gx-fb" hidden></div>'
          },
          dl: function(e) {
            var t = p(e.id),
              n = e.d,
              s = e.sw ? [
                ["1", n.a],
                ["0", n.x]
              ] : [
                ["0", n.x],
                ["1", n.a]
              ];
            return le(e) + '<div class="gx-dlh">' + stIcon(t, "lg") + "<div><b>" + a(t.he) + '</b><span dir="ltr">' + a(ee(t)) + '</span></div></div><ol class="gx-day"><li><span class="gx-t">בבוקר</span><p>' + a(n.b) + '</p></li><li><span class="gx-t">על השולחן</span><p>' + a(n.tl) + '</p></li><li class="dec"><span class="gx-t">רגע ההחלטה</span><p class="gx-dq">' + a(n.q) + '</p><div class="gx-opts">' + s.map(function(e) {
              return '<button data-d="' + e[0] + '">' + a(e[1]) + "</button>"
            }).join("") + '</div><div class="gx-fb" hidden></div></li><li class="end" hidden><span class="gx-t">בסוף היום</span><p>' + a(n.d) + "</p></li></ol>"
          },
          od: function(e) {
            return le(e) + '<p class="gx-q big">שלושה מהם חולקים משהו. מי יוצא דופן?</p><p class="gx-hint">אולי השלב בעבודה, אולי המשפחה, ואולי מפת התחום.</p><div class="gx-four">' + e.set.map(function(e) {
              var t = p(e);
              return '<button data-o="' + e + '">' + stIcon(t, "lg") + "<b>" + a(t.he) + '</b><i dir="ltr">' + a(ee(t)) + '</i><span class="gx-tag" hidden></span></button>'
            }).join("") + '</div><div class="gx-fb" hidden></div>'
          },
          mm: function(e) {
            return le(e) + '<p class="gx-q big">מי חסר במקום המסומן?</p><div class="gx-mapw">' + he(e, !1) + '</div><div class="gx-pick">' + e.opts.map(function(e) {
              var t = p(e);
              return '<button data-m="' + e + '">' + stIcon(t) + "<b>" + a(t.he) + "</b></button>"
            }).join("") + '</div><div class="gx-fb" hidden></div>'
          }
        },
        P = [],
        D = 0,
        H = [],
        z = [],
        F = !1,
        U = !1,
        _ = null,
        K = "round";
      s.addEventListener("click", function(n) {
        if ("round" === K && !F) {
          var i = P[D];
          if (i) {
            if ("ww" === i.k) {
              var r = n.target.closest("[data-a]");
              if (!r) return;
              var o = i.w,
                c = +r.dataset.a === i.ask;
              return s.classList.add("done"), t(".gx-out", s).forEach(function(t) {
                var n = +t.dataset.a,
                  s = p(o[n]);
                t.disabled = !0, t.classList.add(n === i.ask ? "me" : "other"), t === r && t.classList.add(c ? "ok" : "no"), e(".gx-by", t).innerHTML = stIcon(s) + "<b>" + a(s.he) + "</b>"
              }), ge(c, "הסימונים מראים את מה שמסגיר כל אחד מהם.", '<p class="gx-y">' + a(o[7]) + "</p>"), void me(i, c, i.roles, c ? r : null)
            }
            if ("dl" === i.k) {
              var d = n.target.closest("[data-d]");
              if (!d) return;
              var l = "1" === d.dataset.d,
                h = i.d,
                u = (p(i.id), h.nb && p(h.nb));
              t(".gx-opts button", s).forEach(function(e) {
                e.disabled = !0, "1" === e.dataset.d ? e.classList.add("ok") : e === d && e.classList.add("no")
              }), ge(l, a(h.y), u ? '<p class="gx-nb">' + stIcon(u) + "<span>הצעד האחר הוא בדיוק מה שהיה עושה <b>" + a(u.he) + "</b>.</span></p>" : "");
              var f = e(".gx-day li.end", s);
              return f.hidden = !1, g.matches || f.classList.add("in"), void me(i, l, i.roles, l ? d : null)
            }
            if ("od" === i.k) {
              var m = n.target.closest("[data-o]");
              if (!m) return;
              var v, b = m.dataset.o === i.odd,
                w = p(i.odd);
              if (t(".gx-four button", s).forEach(function(t) {
                  var a = p(t.dataset.o),
                    n = e(".gx-tag", t);
                  t.disabled = !0, n.textContent = function(e) {
                    if ("s" === i.dim) {
                      var t = STAGES[e.s];
                      return t.i + " " + t.n
                    }
                    return "f" === i.dim ? FAMS[e.f].n : We(e).some(function(e) {
                      return e.id === i.v
                    }) ? Le[i.v].i + " במפה" : "לא במפה"
                  }(a), n.hidden = !1, t.classList.add(a.id === i.odd ? "odd" : "mate"), t !== m || b || t.classList.add("no"), a.id === i.odd && b && t.classList.add("ok")
                }), "s" === i.dim) {
                var y = STAGES[i.v],
                  k = STAGES[w.s];
                v = "שלושה מהם " + T[i.v] + " " + y.i + ". " + a(w.he) + " " + a(k.n) + " " + k.i + ": " + a(k.d) + "."
              } else if ("f" === i.dim) v = "שלושה מהם ממשפחת " + a(FAMS[i.v].n) + ". " + a(w.he) + " ממשפחת " + a(FAMS[w.f].n) + ".";
              else {
                var x = Le[i.v],
                  E = We(w);
                v = "שלושה מהם נמצאים במפת התחום " + x.i + " " + a(x.n) + ". " + a(w.he) + " לא שם. הוא " + ae(E)
              }
              ge(b, b ? "" : "היוצא דופן: <b>" + a(w.he) + "</b>.", '<p class="gx-y">' + v + "</p>");
              var S = [i.odd];
              return b || S.push(m.dataset.o), void me(i, b, S, b ? m : null)
            }
            if ("mm" === i.k) {
              var L = n.target.closest("[data-m]");
              if (!L) return;
              var W = L.dataset.m === i.id,
                A = p(i.id),
                M = Le[i.d],
                q = p(L.dataset.m);
              t(".gx-pick button", s).forEach(function(e) {
                e.disabled = !0, e.dataset.m === i.id ? e.classList.add("ok") : e === L && e.classList.add("no")
              }), e(".gx-mapw", s).innerHTML = he(i, !0);
              var O = We(q),
                j = W ? "" : '<p class="gx-nb">' + stIcon(q) + "<span><b>" + a(q.he) + "</b> " + ae(O) + "</span></p>";
              ge(W, "<b>" + a(M.lanes[i.li][0]) + "</b>: " + a(A.he) + ".", '<p class="gx-y">' + a(A.does) + "</p>" + j);
              var C = [i.id];
              return W || C.push(q.id), void me(i, W, C, W ? e(".gx-n2.got", s) : null)
            }
          }
        }
      }), u.addEventListener("click", function() {
        "round" === K && F && (D++, pe())
      }), s.addEventListener("click", function(e) {
        "round" === K && (e.target.closest(".gx-again") ? ve() : e.target.closest(".gx-done") && ye())
      }), window.addEventListener("popstate", function() {
        n.hidden || history.state && history.state.gx || e("#rview").hidden && ye(!0)
      }), e(".gx-x", n).addEventListener("click", function() {
        ye()
      }), window.addEventListener("keydown", function(t) {
        "Escape" === t.key && !n.hidden && e("#rview").hidden && ye()
      }, !0), document.addEventListener("click", function(e) {
        if (e.target.closest("[data-gx]")) return e.preventDefault(), void we();
        e.target.closest("[data-bxo]") && (e.preventDefault(), Ce())
      }), window.openGame = we, window.__gx = {
        build: oe,
        splits: re,
        gen: R
      };
      var V = {
        a: null,
        b: null,
        ti: 0,
        blind: !1,
        sampler: null,
        ctrl: null,
        busy: !1,
        guess: null,
        order: [0, 1]
      };
      lt() && claude.use("sample").then(function(e) {
        V.sampler = e, n.hidden || "bx" !== K || V.busy || Ae(), Re()
      }).catch(function() {});
      var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6M16 16l4 4M19 21l2-2"/><path d="M9.5 6.5 13 3h3v3l-3.5 3.5"/><path d="M5 14l-2 2 3 3 2-2"/></svg>';
      s.addEventListener("click", function(a) {
        if ("bx" === K) {
          if (a.target.closest(".bx-shuf") || a.target.closest(".bx-shuf2")) return V.ctrl && (V.ctrl.abort(), V.ctrl = null), Se(), void Ae();
          if (a.target.closest(".gx-x2")) ye();
          else {
            var n = a.target.closest("[data-bt]");
            if (n) return V.ti = +n.dataset.bt, void t(".bx-tasks button", s).forEach(function(e) {
              e.setAttribute("aria-pressed", e === n ? "true" : "false")
            });
            if (a.target.closest(".bx-blind")) return V.blind = !V.blind, void e(".bx-blind", s).setAttribute("aria-pressed", V.blind);
            if (a.target.closest(".bx-stop")) V.ctrl && V.ctrl.abort();
            else {
              if (a.target.closest(".bx-more")) {
                var i = Ee(V.a, V.b).length;
                return V.ti = (V.ti + 1) % i, void Me()
              }
              var r = a.target.closest("[data-bg]");
              if (r && null == V.guess) {
                var o = [V.a, V.b][V.order[0]];
                V.guess = r.dataset.bg;
                var c = V.guess === o;
                t(".bx-guess button", s).forEach(function(e) {
                  e.disabled = !0, e.dataset.bg === o ? e.classList.add("ok") : e === r && e.classList.add("no")
                }), c && !g.matches && r.insertAdjacentHTML("beforeend", '<i class="burst gx-burst" aria-hidden="true"></i>'), fe([V.a, V.b], c), Q(), c || (y(V.a, V.b), E()), Te(c)
              }
            }
          }
        }
      }), u.addEventListener("click", function() {
        "bx" === K && "go" === u.dataset.bx && (u.dataset.bx = "", Me())
      }), window.openBattle = Ce, Re();
      var J = {
          tip: {
            n: "על קצה הלשון",
            i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 12h2M9 8v8M13 5v14M17 9v6M21 12h-1"/></svg>'
          },
          pairs: {
            n: "זוגות שמות",
            i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h12l-3-3M20 16H8l3 3"/></svg>'
          },
          split: {
            n: "פרידה מבלבול",
            i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/><path d="M12 4v16" stroke-dasharray="2 2.4"/></svg>'
          }
        },
        Y = {
          k: null,
          q: [],
          i: 0,
          lvl: 0,
          res: [],
          rq: {},
          opts: null
        };
      s.addEventListener("click", function(n) {
        if ("boost" === K)
          if (n.target.closest(".bs-again")) Xe(Y.k, (Y.src, "all"));
          else if (n.target.closest(".bs-done")) ye();
        else {
          if ("tip" === Y.k) {
            if (n.target.closest(".tp-hint")) {
              var i = Y.q[Y.i],
                r = e(".tp-hint", s);
              return Y.lvl >= 2 ? (Y.lvl = 3, function() {
                var t = Y.q[Y.i],
                  n = p(t.id),
                  i = [];
                (n.cf || []).forEach(function(e) {
                  var t = p(e[0]);
                  t && i.push(t)
                }), $(ROLES.filter(function(e) {
                  return e.f === n.f && e.id !== n.id
                })).forEach(function(e) {
                  i.indexOf(e) < 0 && i.push(e)
                });
                var r = {},
                  o = [n];
                r[ze(n, t.l)] = 1, i.forEach(function(e) {
                  var a = ze(e, t.l);
                  o.length < 3 && !r[a] && (r[a] = 1, o.push(e))
                }), o = $(o);
                var c = e(".tp-ch", s);
                c.innerHTML = o.map(function(e) {
                  return '<button data-tc="' + e.id + '"' + ("en" === t.l ? ' dir="ltr" lang="en"' : "") + ">" + a(ze(e, t.l)) + "</button>"
                }).join(""), c.hidden = !1, e(".tp-show", s).textContent = "לא יודע, להציג"
              }(), r.disabled = !0, void(r.textContent = "בחרו מהאפשרויות")) : (Y.lvl++, e(".tp-sk", s).innerHTML = Ue(ze(p(i.id), i.l), Y.lvl, i.l), void(r.textContent = Y.lvl >= 2 ? "רמז: שלוש אפשרויות" : "רמז: חצי מהאותיות"))
            }
            var o = n.target.closest("[data-tc]");
            if (o) return void
            function(e) {
              var a = Y.q[Y.i],
                n = e.dataset.tc === a.id;
              if (t(".tp-ch button", s).forEach(function(t) {
                  t.disabled = !0, t.dataset.tc === a.id ? t.classList.add("ok") : t === e && t.classList.add("no")
                }), Y.res.push(!!n && "h"), n) A(a.id, a.l, !0);
              else {
                W(a.id, a.l, .5);
                var i = a.id + a.l;
                Y.rq[i] || (Y.rq[i] = 1, Y.q.push({
                  id: a.id,
                  l: a.l
                }))
              }
              E(), h("game"), _e(!0)
            }(o);
            if (n.target.closest(".tp-nx")) return Y.i++, void Ge();
            if (n.target.closest(".tp-show")) return void(Y.lvl >= 3 ? function() {
              var e = Y.q[Y.i];
              Y.res.push(!1), W(e.id, e.l, .5);
              var a = e.id + e.l;
              Y.rq[a] || (Y.rq[a] = 1, Y.q.push({
                id: e.id,
                l: e.l
              })), E(), h("game"), t(".tp-ch button", s).forEach(function(t) {
                t.disabled = !0, t.dataset.tc === e.id && t.classList.add("ok")
              }), _e(!0)
            }() : _e());
            var c = n.target.closest("[data-tg]");
            if (c) return void
            function(e) {
              var t = Y.q[Y.i];
              if (Y.res.push(!!e && (!Y.lvl || "h")), e && !Y.lvl) v.r[t.id] && v.r[t.id].ls ? A(t.id, t.l) : w(t.id, t.l, -1), Y.noHint++;
              else if (e) A(t.id, t.l, !0);
              else {
                W(t.id, t.l, .5);
                var a = t.id + t.l;
                Y.rq[a] || (Y.rq[a] = 1, Y.q.push({
                  id: t.id,
                  l: t.l
                }))
              }
              E(), h("game"), Y.i++, Ge()
            }("1" === c.dataset.tg)
          }
          if ("pairs" === Y.k) {
            var d = n.target.closest("[data-ph],[data-pe]");
            if (d) return void
            function(e) {
              var n = e.dataset.ph ? "h" : "e",
                i = e.dataset.ph || e.dataset.pe;
              if (!Y.done[i + n]) {
                if (!Y.sel || Y.sel.side === n) return t(".pr-col button.sel", s).forEach(function(e) {
                  e.classList.remove("sel")
                }), e.classList.add("sel"), void(Y.sel = {
                  side: n,
                  id: i,
                  el: e
                });
                var r = Y.sel,
                  o = "h" === n ? i : r.id,
                  c = "e" === n ? i : r.id,
                  d = "h" === n ? e : r.el,
                  l = "e" === n ? e : r.el;
                Y.sel = null, d.classList.remove("sel"), l.classList.remove("sel"), o === c ? (Y.done[o + "h"] = Y.done[c + "e"] = 1, d.classList.add("got"), l.classList.add("got"), d.disabled = l.disabled = !0, g.matches || l.insertAdjacentHTML("beforeend", '<i class="burst gx-burst" aria-hidden="true"></i>'), Object.keys(Y.done).length === 2 * Y.ids.length && function() {
                  Y.ids.forEach(function(e) {
                    Y.miss[e] || (w(e, "he", -.5), w(e, "en", -.5))
                  }), E(), h("game"), Y.res = Y.ids.map(function(e) {
                    return !Y.miss[e]
                  });
                  var e = Y.res.filter(Boolean).length,
                    t = Y.ids.map(function(e) {
                      var t = p(e);
                      return '<div class="pr-row">' + stIcon(t) + "<div><p><b>" + a(t.he) + '</b> <span dir="ltr">' + a(ee(t)) + "</span>" + Z(ee(t)) + "</p><small>" + (t.enw || []).map(function(e) {
                        return '<span dir="ltr">' + a(e[0]) + "</span> = " + a(e[1])
                      }).join(", ") + "</small></div></div>"
                    }).join("");
                  Be("<b>" + e + "</b> מתוך 5 בניסיון הראשון", 5 === e ? "כל הזוגות במקום. השם בעברית מושך אחריו את האנגלית." : "הזוגות שהתבלבלו יגיעו שוב בסבבים הבאים.", '<h3 class="gx-sh">הזוגות, ומה כל מילה אומרת</h3><div class="pr-rows">' + t + "</div>")
                }()) : (Y.miss[o] = 1, Y.miss[c] = 1, W(o, "en", .5), W(c, "he", .5), E(), d.classList.add("no"), l.classList.add("no"), setTimeout(function() {
                  d.classList.remove("no"), l.classList.remove("no")
                }, 650))
              }
            }(d)
          }
          if ("split" === Y.k) {
            var f = n.target.closest("[data-sa]");
            if (f) return void
            function(n) {
              if (!Y.ans) {
                Y.ans = !0;
                var i = Y.q[Y.i],
                  r = n.dataset.sa === i.who;
                if (Y.res.push(r), Fe(), t(".sp-ab button", s).forEach(function(e) {
                    e.disabled = !0, e.dataset.sa === i.who ? e.classList.add("ok") : e === n && e.classList.add("no")
                  }), r) return g.matches || n.insertAdjacentHTML("beforeend", '<i class="burst gx-burst" aria-hidden="true"></i>'), void setTimeout(function() {
                  "split" === Y.k && Y.ans && (Y.i++, Ve())
                }, 850);
                var o = p(i.who),
                  c = xe(Y.a, Y.b),
                  d = c ? i.who === Y.a ? c.a : c.b : o.does,
                  h = e(".gx-fb", s);
                h.className = "gx-fb no", h.innerHTML = '<p class="gx-v"><span class="gx-no">זה של ' + a(o.he) + ".</span> " + a(d) + "</p>", h.hidden = !1, l.hidden = !1, u.textContent = "הבא", u.dataset.bs = "next"
              }
            }(f)
          }
        }
      }), u.addEventListener("click", function() {
        if ("boost" === K && "split" === Y.k) {
          var e = u.dataset.bs;
          u.dataset.bs = "", "go" === e ? (Y.i = 0, Ve()) : "next" === e && (Y.i++, Ve())
        }
      }), window.openBoost = Je, document.addEventListener("click", function(e) {
        var t = e.target.closest("[data-boost]");
        if (t) {
          e.preventDefault();
          var a = t.dataset.boost;
          "today" === a ? Je("tip", "today") : Je(a, "all")
        }
      }), window.bstPanelHTML = function() {
        var e = De(),
          t = 0,
          a = 0;
        e.forEach(function(e) {
          var n = v.r[e];
          n.he > 0 && t++, n.en > 0 && a++
        });
        var n, s = Pe().length,
          i = Ie().length,
          r = M().length,
          o = (n = null, ROLES.forEach(function(e) {
            var t = v.r[e.id];
            t && t.nd && t.nd > d() && (null === n || t.nd < n) && (n = t.nd)
          }), null === n ? null : n - d());

        function c(e, t, a) {
          return '<button class="bst-row" data-boost="' + e + '"><span class="gx-ki">' + J[e].i + '</span><span class="bst-t"><b>' + J[e].n + "</b><small>" + t + "</small></span>" + (a ? "<em>" + a + "</em>" : "") + "</button>"
        }
        return '<div class="bst"><h3 class="bst-h">חיזוק אישי</h3><p class="bst-sub">נבנה לפי מה שסימנתם בחזרה ולפי הטעויות במשחקים.</p>' + c("tip", r ? (1 === r ? "שם אחד מחכה לבדיקה היום" : r + " שמות מחכים לבדיקה היום") + (a || t ? " (" + (a && t ? a + " באנגלית, " + t + " בעברית" : a ? "באנגלית" : "בעברית") + ")" : "") : o ? "הכול במקום. הבדיקה הבאה " + (1 === o ? "מחר" : "בעוד " + o + " ימים") : "שם שלא עולה? סמנו אותו בחזרה, והוא יגיע לכאן", r) + c("pairs", i >= 5 ? "עברית מול אנגלית, חמישה זוגות" : "חמישה זוגות של שם בעברית ושם באנגלית", 0) + c("split", s ? s + " זוגות שהתבלבלתם בהם" : "זוגות שקל לבלבל ביניהם", s) + "</div>"
      }, document.dispatchEvent(new CustomEvent("mxchange")), document.addEventListener("gxend", Ye), Ye()
    }

    function Q() {
      c("gx", j)
    }

    function $(e) {
      for (var t = e.length - 1; t > 0; t--) {
        var a = Math.floor(Math.random() * (t + 1)),
          n = e[t];
        e[t] = e[a], e[a] = n
      }
      return e
    }

    function ee(e) {
      return e.en.split("·")[0].trim()
    }

    function te(e) {
      return j.seen.indexOf(e) >= 0
    }

    function ae(e) {
      return e.length ? "נמצא במפת " + a(e[0].n) + (e.length > 1 ? e.slice(1).map(function(e) {
        return ", וגם במפת " + a(e.n)
      }).join("") : "") + "." : "לא מופיע באף מפה."
    }

    function ne(e) {
      var t = p(e),
        a = m()[e],
        n = j.r[e] || [0, 0],
        s = 1;
      return t ? (inFocus(t) && (s += 1), a.due && (s += 2), "m" === a.st && a.s <= 2 && (s += 1.5), "u" === a.st && (s += .6), s += Math.min(4, 1.5 * n[1]) - Math.min(1.5, .3 * n[0]) + Math.min(3, .7 * q(e)), Math.max(.3, s)) : 0
    }

    function se(e, t) {
      if (!e.length) return null;
      for (var a = 0, n = e.map(function(e) {
          var n = t(e);
          return a += n, n
        }), s = Math.random() * a, i = 0; i < e.length; i++)
        if ((s -= n[i]) <= 0) return e[i];
      return e[e.length - 1]
    }

    function ie(e, t) {
      return "s" === t ? e.s : "f" === t ? e.f : null
    }

    function re(e) {
      var t = [];
      ["s", "f"].forEach(function(a) {
        var n = {};
        e.forEach(function(e) {
          var t = ie(e, a);
          n[t] = (n[t] || 0) + 1
        }), Object.keys(n).forEach(function(s) {
          3 === n[s] && t.push({
            dim: a,
            v: s,
            odd: e.filter(function(e) {
              return ie(e, a) !== s
            })[0].id
          })
        })
      });
      var a = {};
      return e.forEach(function(e) {
        We(e).forEach(function(e) {
          a[e.id] = (a[e.id] || 0) + 1
        })
      }), Object.keys(a).forEach(function(n) {
        3 === a[n] && t.push({
          dim: "d",
          v: n,
          odd: e.filter(function(e) {
            return We(e).every(function(e) {
              return e.id !== n
            })
          })[0].id
        })
      }), t
    }

    function oe() {
      var e = Math.floor(Math.random() * k.length),
        t = k.slice(e).concat(k.slice(0, e)),
        a = {},
        n = [];
      return t.forEach(function(e) {
        var t = R[e](a);
        if (!t)
          for (var s = ["ww", "dl", "mm", "od"], i = 0; i < s.length && !t; i++) t = R[s[i]](a);
        t && n.push(t)
      }), n
    }

    function ce(e) {
      var t = p(e);
      return '<span class="gx-chip">' + stIcon(t) + "<span><b>" + a(t.he) + '</b><i dir="ltr">' + a(ee(t)) + "</i></span></span>"
    }

    function de(e, t) {
      var n = a(e);
      return t.forEach(function(e) {
        var t = a(e),
          s = n.indexOf(t);
        s >= 0 && (n = n.slice(0, s) + "<mark>" + t + "</mark>" + n.slice(s + t.length))
      }), n
    }

    function le(e) {
      var t = b[e.k];
      return '<p class="gx-kind" tabindex="-1"><span class="gx-ki">' + t.i + "</span>" + t.n + "</p>"
    }

    function he(e, t) {
      var n = Le[e.d];
      return '<div class="gx-map"><div class="gx-mh"><span aria-hidden="true">' + n.i + "</span><b>" + a(n.n) + "</b></div>" + n.lanes.map(function(n, s) {
        return '<div class="gx-lane' + (s === e.li ? " here" : "") + '"><span class="gx-ll">' + a(n[0]) + '</span><div class="gx-nodes">' + n[1].map(function(n) {
          if ("string" == typeof n) {
            if (n === e.id) return t ? '<span class="gx-n2 got">' + O(m()[n]) + a(p(n).he) + "</span>" : '<span class="gx-slot" aria-label="המקום החסר">?</span>';
            var s = p(n);
            return s ? '<span class="gx-n2">' + O(m()[n]) + a(s.he) + "</span>" : ""
          }
          return '<span class="gx-n2 ext">' + a(n[0]) + "</span>"
        }).join("") + "</div></div>"
      }).join("") + "</div>"
    }

    function ue() {
      for (var e = "", t = 0; t < P.length; t++) e += '<i class="' + (t < H.length ? H[t] ? "ok" : "no" : t === D ? "cur" : "") + '"></i>';
      i.innerHTML = e, r.textContent = D < P.length ? D + 1 + "/" + P.length : ""
    }

    function pe() {
      if (F = !1, l.hidden = !0, ue(), D >= P.length) ! function() {
        l.hidden = !0;
        var t = H.filter(Boolean).length;
        j.n++, t > (j.best || 0) && (j.best = t), j.last = t, Q();
        var n = "";
        H.forEach(function(e) {
          n += '<i class="' + (e ? "on" : "") + '"></i>'
        });
        var o = t >= 9 ? "השמיים שלכם מאירים. התפקידים האלה כבר מוכרים לכם מכמה זוויות." : t >= 6 ? "יפה. עוד כמה סבבים, והם יתחילו לזהור." : "זה בדיוק המקום ללמוד. הסבב הבא יחזיר את מי שהתבלבלתם בו.",
          c = z.filter(function(e) {
            return !e.ok
          }),
          d = z.filter(function(e) {
            return e.ok
          });

        function h(e) {
          var t = p(e.id);
          return '<button class="gx-row" data-open="' + t.id + '" aria-label="' + a(t.en.split("·")[0].trim()) + ", " + a(t.he) + ". " + a(t.does) + ". " + (e.ok ? "נכון" : "להחזיר") + '">' + O(m()[t.id]) + '<span class="gx-rt"><b>' + a(t.he) + "</b><small>" + a(t.does) + '</small></span><span class="gx-rk ' + (e.ok ? "ok" : "no") + '" aria-label="' + (e.ok ? "נכון" : "להחזיר") + '">' + (e.ok ? "✓" : "↺") + "</span></button>"
        }
        s.className = "gx-body k-end", s.innerHTML = '<div class="gx-end"><div class="gx-stars" aria-hidden="true">' + n + '</div><p class="gx-score" tabindex="-1"><b>' + t + "</b> מתוך " + H.length + '</p><p class="gx-line">' + o + "</p>" + (c.length ? '<h3 class="gx-sh">לחזור אליהם</h3><p class="gx-sn">הם יופיעו יותר בסבבים הבאים. נגיעה פותחת את הכרטיס.</p><div class="gx-rows">' + c.map(h).join("") + "</div>" : "") + (d.length ? '<h3 class="gx-sh">זיהיתם נכון</h3><div class="gx-rows">' + d.map(h).join("") + "</div>" : "") + '<div class="gx-endb"><button class="go gx-again">עוד סבב</button><button class="abtn gx-done">סיום</button></div></div>', i.innerHTML = "", r.textContent = "", f.scrollTop = 0;
        var u = e(".gx-score", s);
        u && u.focus({
          preventScroll: !0
        }), document.dispatchEvent(new CustomEvent("gxend"))
      }();
      else {
        var t = P[D];
        s.innerHTML = I[t.k](t), s.className = "gx-body k-" + t.k, f.scrollTop = 0;
        var n = e(".gx-kind", s);
        n && n.focus({
          preventScroll: !0
        })
      }
    }

    function fe(e, t) {
      e.forEach(function(e) {
        (j.r[e] || (j.r[e] = [0, 0]))[t ? 0 : 1]++
      })
    }

    function me(t, a, n, i) {
      F = !0, H.push(a), ue(), fe(n, a), !a && n.length > 1 ? y(n[0], n[1]) : a || "ww" !== t.k || y(t.roles[0], t.roles[1]), a || E(), j.seen.push(t.key), j.seen.length > 48 && (j.seen = j.seen.slice(-48)), Q(), h("game"), n.forEach(function(e) {
        z.some(function(t) {
          return t.id === e
        }) ? a || z.forEach(function(t) {
          t.id === e && (t.ok = !1)
        }) : z.push({
          id: e,
          ok: a
        })
      }), a && i && !g.matches && i.insertAdjacentHTML("beforeend", '<i class="burst gx-burst" aria-hidden="true"></i>'), l.hidden = !1, u.textContent = D + 1 < P.length ? "לסיבוב הבא" : "לסיכום";
      var r = e(".gx-day li.end", s) || e(".gx-fb", s);
      r && setTimeout(function() {
        var e = r.getBoundingClientRect(),
          t = f.getBoundingClientRect();
        e.bottom > t.bottom && f.scrollBy({
          top: e.bottom - t.bottom + 12,
          behavior: g.matches ? "auto" : "smooth"
        })
      }, 60)
    }

    function ge(t, a, n) {
      var i = e(".gx-fb", s);
      i.className = "gx-fb " + (t ? "ok" : "no"), i.innerHTML = function(e, t, a) {
        return '<p class="gx-v">' + (e ? '<span class="gx-ok">נכון.</span> ' : '<span class="gx-no">לא הפעם.</span> ') + t + "</p>" + (a || "")
      }(t, a, n), i.hidden = !1
    }

    function ve() {
      K = "round", n.setAttribute("aria-label", "סבב מעורב"), P = oe(), D = 0, H = [], z = [], pe()
    }

    function be() {
      if (_ = document.activeElement, !je.hidden) {
        Ze(!0);
        try {
          history.replaceState({
            gx: 1
          }, ""), U = !0
        } catch (e) {}
      }
      if (n.hidden = !1, document.documentElement.classList.add("gx-lock"), !U) try {
        history.pushState({
          gx: 1
        }, ""), U = !0
      } catch (e) {}
    }

    function we() {
      be(), ve()
    }

    function ye(e) {
      if (!n.hidden) {
        if (n.hidden = !0, document.documentElement.classList.remove("gx-lock"), U && !e) {
          U = !1;
          try {
            history.back()
          } catch (e) {}
        }
        if (U = !1, V.ctrl && (V.ctrl.abort(), V.ctrl = null), document.dispatchEvent(new CustomEvent("gxclose")), _ && _.focus) try {
          _.focus({
            preventScroll: !0
          })
        } catch (e) {}
      }
    }

    function ke(e, t) {
      for (var a = 0; a < WW.length; a++) {
        var n = WW[a];
        if (n[0] === e && n[1] === t || n[0] === t && n[1] === e) return n
      }
      return null
    }

    function xe(e, t) {
      var a = p(e),
        n = p(t),
        s = (a.cf || []).filter(function(e) {
          return e[0] === t
        })[0];
      return s ? {
        a: s[2],
        b: s[1]
      } : (s = (n.cf || []).filter(function(t) {
        return t[0] === e
      })[0]) ? {
        a: s[1],
        b: s[2]
      } : null
    }

    function Ee(e, t) {
      var a = ke(e, t),
        n = [];
      if (a && n.push(a[2]), V.sampler) {
        var s = p(e),
          i = p(t);
        [s.px && s.px[0], i.px && i.px[0], s.px && s.px[1], i.px && i.px[1]].forEach(function(e) {
          e && n.indexOf(e) < 0 && n.push(e)
        })
      }
      return n.slice(0, 3)
    }

    function Se() {
      var e = function() {
          var e = {},
            t = [];

          function a(a, n) {
            if (p(a) && p(n) && a !== n) {
              var s = [a, n].sort().join("|");
              e[s] || (e[s] = 1, t.push([a, n]))
            }
          }
          return WW.forEach(function(e) {
            a(e[0], e[1])
          }), V.sampler && ROLES.forEach(function(e) {
            (e.cf || []).forEach(function(t) {
              a(e.id, t[0])
            })
          }), t
        }(),
        t = [V.a, V.b].sort().join("|"),
        a = e.filter(function(e) {
          return e.slice().sort().join("|") !== t
        }),
        n = se(a, function(e) {
          return Math.max(ne(e[0]), ne(e[1]))
        });
      Math.random() < .5 && (n = [n[1], n[0]]), V.a = n[0], V.b = n[1], V.ti = 0
    }

    function Ae() {
      K = "bx", V.busy = !1, n.setAttribute("aria-label", "קרב תפקידים"), i.innerHTML = "", r.textContent = "", l.hidden = !0;
      var t = !!V.sampler,
        o = Ee(V.a, V.b);
      if (!o.length) return s.className = "gx-body k-bx", void(s.innerHTML = '<p class="gx-kind" tabindex="-1"><span class="gx-ki">' + X + '</span>קרב תפקידים</p><p class="gx-y">הקרב החי בין ' + a(p(V.a).he) + " ל" + a(p(V.b).he) + ' עובד כשהאפליקציה פתוחה בתוך Claude.</p><div class="gx-endb"><button class="go bx-shuf">זוג אחר</button><button class="abtn gx-x2">סגירה</button></div>');
      V.ti >= o.length && (V.ti = 0), s.className = "gx-body k-bx", s.innerHTML = '<p class="gx-kind" tabindex="-1"><span class="gx-ki">' + X + '</span>קרב תפקידים</p><p class="gx-q big">שני תפקידים, אותה משימה</p><p class="gx-hint">' + (t ? "שניהם יכתבו עכשיו, בשידור חי, וההבדל ביניהם יקפוץ לעין." : "כאן תראו תשובות שנכתבו מראש. הקרב החי, על עוד משימות וזוגות, עובד כשהאפליקציה פתוחה בתוך Claude.") + '</p><div class="bx-vs">' + ce(V.a) + '<span class="bx-v">מול</span>' + ce(V.b) + '</div><button class="abtn bx-shuf">זוג אחר</button><p class="bx-l">המשימה</p><div class="bx-tasks">' + o.map(function(e, t) {
        return '<button data-bt="' + t + '" aria-pressed="' + (t === V.ti) + '">' + a(e) + "</button>"
      }).join("") + '</div><button class="bx-blind" aria-pressed="' + V.blind + '"><span class="bx-sw" aria-hidden="true"></span><span><b>קרב עיוור</b><small>השמות מוסתרים עד שתנחשו מי כתב מה</small></span></button>', l.hidden = !1, u.textContent = "לקרב", u.dataset.bx = "go";
      var c = e(".gx-kind", s);
      c && c.focus({
        preventScroll: !0
      }), f.scrollTop = 0
    }

    function Me() {
      var t = Ee(V.a, V.b)[V.ti],
        n = !!V.sampler,
        i = ke(V.a, V.b),
        r = [V.a, V.b];
      if (V.order = V.blind && Math.random() < .5 ? [1, 0] : [0, 1], V.guess = null, V.busy = !0, l.hidden = !0, s.innerHTML = '<p class="gx-kind" tabindex="-1"><span class="gx-ki">' + X + '</span>קרב תפקידים</p><p class="gx-task"><span>המשימה</span>' + a(t) + '</p><div class="bx-col">' + V.order.map(function(e, t) {
          return function(e, t) {
            var n = p(t);
            return '<section class="bx-p" data-p="' + e + '"><header class="bx-ph">' + (V.blind ? '<span class="bx-anon">' + (0 === e ? "א" : "ב") + "</span><b>תפקיד " + (0 === e ? "א" : "ב") + "</b>" : stIcon(n) + "<b>" + a(n.he) + "</b>") + '</header><div class="bx-t" id="bxt' + e + '"><span class="bx-wait">כותב…</span></div></section>'
          }(t, r[e])
        }).join("") + "</div>" + (n ? '<button class="abtn bx-stop">עצירה</button>' : "") + '<div class="bx-after" hidden></div>', f.scrollTop = 0, !n) return V.order.forEach(function(t, n) {
        var s = r[t],
          o = i[0] === s ? 0 : 1;
        e("#bxt" + n).innerHTML = a(i[3 + o])
      }), void qe();
      V.ctrl && V.ctrl.abort(), V.ctrl = new AbortController;
      var o = V.ctrl.signal,
        c = V.order.map(function(a, n) {
          var s = e("#bxt" + n),
            i = p(r[a]);
          return V.sampler(function(e, t) {
            var a = G(e);
            return "You are " + B(a) + " " + a + (e.dEn ? " who " + e.dEn : "") + ".\nYou care about " + N(e.stdEn) + ".\n\nTask: " + t + "\nDeliver: " + (e.outEn || e.out) + ".\n\nWork exactly the way " + B(a) + " " + a + " works, so the answer clearly shows what your role brings. Do not ask questions; assume what you need. Keep it under 110 words. No headings, no markdown. Write your answer in Hebrew."
          }(i, t), {
            modelTier: "default",
            cache: !1,
            signal: o,
            onText: function(e) {
              s.textContent = e.text
            }
          }).then(function(e) {
            s.textContent = e.text || s.textContent
          }, function(e) {
            if (e && "AbortError" === e.name) s.textContent += " (נעצר)";
            else {
              var t = e && e.code;
              s.textContent = "rate_limited" === t ? "יותר מדי בקשות כרגע. נסו שוב בעוד דקה." : "not_granted" === t ? "הקרב החי לא אושר בחלון הזה." : "משהו השתבש. נסו שוב.", "not_granted" === t && (V.sampler = null)
            }
          })
        });
      Promise.all(c).then(function() {
        V.ctrl = null;
        var t = e(".bx-stop", s);
        t && t.remove(), h("game"), qe()
      })
    }

    function qe() {
      V.busy = !1;
      var t = e(".bx-after", s);
      if (t) return V.blind ? (t.innerHTML = '<p class="bx-l">מי כתב את תפקיד א?</p><div class="bx-guess">' + [V.a, V.b].map(function(e) {
        var t = p(e);
        return '<button data-bg="' + e + '">' + stIcon(t) + "<b>" + a(t.he) + "</b></button>"
      }).join("") + "</div>", t.hidden = !1, void Oe(t)) : void Te(null)
    }

    function Te(n) {
      var i = e(".bx-after", s),
        r = p(V.a),
        o = p(V.b),
        c = xe(V.a, V.b),
        d = ke(V.a, V.b),
        l = [V.a, V.b],
        h = !!V.sampler;
      V.blind && t(".bx-p", s).forEach(function(t, n) {
        var s = p(l[V.order[n]]);
        e(".bx-ph", t).innerHTML = stIcon(s) + "<b>" + a(s.he) + "</b>"
      }), !h && d && (V.order.forEach(function(t, a) {
        var n = l[t],
          s = d[0] === n ? 0 : 1;
        e("#bxt" + a).innerHTML = de(d[3 + s], d[5 + s])
      }), s.classList.add("bx-marked"));
      var u = null == n ? "" : '<p class="gx-v">' + (n ? '<span class="gx-ok">ניחשתם נכון.</span>' : '<span class="gx-no">לא הפעם.</span>') + " תפקיד א הוא " + a(p(l[V.order[0]]).he) + ".</p>";
      u += '<p class="bx-l">מה ההבדל</p>' + (c ? '<div class="cv-cfd"><div class="cv-cfx"><span>' + a(r.he) + "</span>" + a(c.a) + '</div><div class="cv-cfx"><span>' + a(o.he) + "</span>" + a(c.b) + "</div></div>" : "") + (d ? '<p class="gx-y">' + a(d[7]) + "</p>" : c ? "" : '<p class="gx-y">' + a(r.he) + ": " + a(r.does) + " " + a(o.he) + ": " + a(o.does) + "</p>"), u += '<div class="bx-next">' + (Ee(V.a, V.b).length > 1 ? '<button class="go bx-more">משימה אחרת, אותו זוג</button>' : "") + '<button class="abtn bx-shuf2">זוג אחר</button></div><div class="bx-cards"><button class="abtn" data-open="' + r.id + '" aria-label="לכרטיס של ' + a(r.en.split("·")[0].trim()) + ", " + a(r.he) + '">לכרטיס של ' + a(r.he) + '</button><button class="abtn" data-open="' + o.id + '" aria-label="לכרטיס של ' + a(o.en.split("·")[0].trim()) + ", " + a(o.he) + '">לכרטיס של ' + a(o.he) + "</button></div>", i.innerHTML = u, i.hidden = !1, Oe(i)
    }

    function Oe(e) {
      setTimeout(function() {
        var t = e.getBoundingClientRect(),
          a = f.getBoundingClientRect();
        t.top > a.bottom - 120 && f.scrollBy({
          top: t.top - a.bottom + Math.min(t.height, 320),
          behavior: g.matches ? "auto" : "smooth"
        })
      }, 60)
    }

    function Ce(e, t) {
      be(), e && t && p(e) && p(t) ? (V.a = e, V.b = t, V.ti = 0) : Se(), Ae()
    }

    function Re() {
      var t = e("#bxEntry");
      t && (e(".gx-e-m", t).textContent = V.sampler ? "אותה משימה, שני תפקידים שכותבים במקביל, בשידור חי." : "אותה משימה, שני תפקידים. בתוך Claude זה קורה בשידור חי.")
    }

    function Ie() {
      var e = o("srs", {}),
        t = {};
      return Object.keys(e).forEach(function(e) {
        t[e.split(":")[0]] = 1
      }), ROLES.filter(function(e) {
        return t[e.id]
      }).map(function(e) {
        return e.id
      })
    }

    function Pe() {
      return Object.keys(v.cx).filter(function(e) {
        var t = e.split("|");
        return v.cx[e] > 0 && p(t[0]) && p(t[1])
      }).sort(function(e, t) {
        return v.cx[t] - v.cx[e]
      })
    }

    function De() {
      return ROLES.filter(function(e) {
        return S(e.id) > 0
      }).sort(function(e, t) {
        return S(t.id) - S(e.id)
      }).map(function(e) {
        return e.id
      })
    }

    function He(e) {
      return '<p class="gx-kind" tabindex="-1"><span class="gx-ki">' + J[e].i + "</span>" + J[e].n + "</p>"
    }

    function ze(e, t) {
      return "en" === t ? ee(e) : e.he
    }

    function Fe() {
      for (var e = "", t = 0; t < Y.q.length; t++) e += '<i class="' + (t < Y.res.length ? "h" === Y.res[t] ? "mid" : Y.res[t] ? "ok" : "no" : t === Y.i ? "cur" : "") + '"></i>';
      i.innerHTML = e, r.textContent = Y.i < Y.q.length ? Y.i + 1 + "/" + Y.q.length : ""
    }

    function Be(t, a, n) {
      i.innerHTML = "", r.textContent = "", l.hidden = !0, s.className = "gx-body k-end", s.innerHTML = '<div class="gx-end"><div class="gx-stars" aria-hidden="true">' + Y.res.map(function(e) {
        return '<i class="' + (!0 === e ? "on" : "h" === e ? "half" : "") + '"></i>'
      }).join("") + '</div><p class="gx-score" tabindex="-1">' + t + '</p><p class="gx-line">' + a + "</p>" + (n || "") + '<div class="gx-endb"><button class="go bs-again">סבב נוסף</button><button class="abtn bs-done">סיום</button></div></div>', f.scrollTop = 0, document.dispatchEvent(new CustomEvent("boostend", {
        detail: {
          k: Y.k
        }
      }));
      var o = e(".gx-score", s);
      o && o.focus({
        preventScroll: !0
      })
    }

    function Ue(e, t, n) {
      var s = "",
        i = "",
        r = 0;

      function o() {
        i && (s += '<span class="sk-w">' + i + "</span>", i = "")
      }
      for (var c = 0; c < e.length; c++) {
        var d = e[c];
        if (/\s/.test(d)) o(), s += '<span class="sk-sp"></span>', r = 0;
        else if (/[\/·\-'"().,&+]/.test(d)) o(), s += '<span class="sk-p">' + a(d) + "</span>", r = 0;
        else {
          var l = t >= 3 || t >= 1 && 0 === r || t >= 2 && r % 2 == 0;
          i += '<span class="sk-c' + (l ? " on" : "") + '">' + (l ? a(d) : "") + "</span>", r++
        }
      }
      return o(), '<div class="sk' + (t >= 3 ? " full" : "") + '" dir="' + ("en" === n ? "ltr" : "rtl") + '" lang="' + n + '" aria-label="' + (t >= 3 ? a(e) : "שם של " + e.replace(/\s/g, "").length + " אותיות") + '">' + s + "</div>"
    }

    function Ne(e) {
      var t = [];
      return e.forEach(function(e) {
        var a = v.r[e] || {},
          n = [];
        a.he > 0 && n.push("he"), a.en > 0 && n.push("en"), !n.length && a.ls && (n = a.ls.split(",")), n.length || n.push(Math.random() < .5 ? "en" : "he"), n.forEach(function(a) {
          t.push({
            id: e,
            l: a
          })
        })
      }), t
    }

    function Ge() {
      if (Y.i >= Y.q.length) ! function() {
        var e = Y.res.length,
          t = Y.noHint,
          n = {};
        Y.q.forEach(function(e) {
          n[e.id] = 1
        });
        var s = Object.keys(n).map(function(e) {
          var t = p(e);
          return '<button class="gx-row" data-open="' + e + '" aria-label="' + a(ee(t)) + ", " + a(t.he) + '">' + stIcon(t) + '<span class="gx-rt"><b>' + a(t.he) + '</b><small dir="ltr" style="text-align:start">' + a(ee(t)) + "</small></span></button>"
        }).join("");
        Be("<b>" + t + "</b> שמות עלו בלי רמז", t >= .7 * e ? "השמות מתחילים לשבת. הם יחזרו לבדיקה כשיתחילו להתעמעם." : "מה שלא עלה חזר אליכם עוד פעם בסבב, וישוב גם בסבבים הבאים.", '<h3 class="gx-sh">השמות של הסבב</h3><div class="gx-rows">' + s + "</div>")
      }();
      else {
        var t = Y.q[Y.i],
          n = p(t.id),
          i = 0 === ((v.r[t.id] || {})["en" === t.l ? "he" : "en"] || 0);
        Y.lvl = 0, Fe(), l.hidden = !0, s.className = "gx-body k-tip", s.innerHTML = He("tip") + '<div class="tp-clue">' + stIcon(n, "lg") + '<div><p class="tp-does">' + a(n.does) + "</p>" + (i ? '<p class="tp-oth">' + ("en" === t.l ? "בעברית: <b>" + a(n.he) + "</b>" : 'באנגלית: <b dir="ltr">' + a(ee(n)) + "</b>") + "</p>" : "") + '</div></div><p class="gx-q big">איך קוראים לו ' + ("en" === t.l ? "באנגלית" : "בעברית") + '?</p><p class="gx-hint">נסו להגיד את השם בראש, לפני שמבקשים רמז.</p><div class="tp-sk">' + Ue(ze(n, t.l), 0, t.l) + '</div><div class="tp-act"><button class="abtn tp-hint">רמז: אות ראשונה</button><button class="go tp-show">הצגת השם</button></div><div class="tp-ch" hidden></div><div class="tp-rev" hidden></div>', f.scrollTop = 0;
        var r = e(".gx-kind", s);
        r && r.focus({
          preventScroll: !0
        })
      }
    }

    function _e(t) {
      var n = Y.q[Y.i],
        i = p(n.id),
        r = ze(i, n.l);
      e(".tp-sk", s).innerHTML = Ue(r, 3, n.l), e(".tp-act", s).hidden = !0, t || (e(".tp-ch", s).hidden = !0);
      var o = (i.enw || []).map(function(e) {
          return '<span class="tp-pt"><b dir="ltr">' + a(e[0]) + "</b><i>" + a(e[1]) + "</i></span>"
        }).join('<span class="tp-plus" aria-hidden="true">+</span>'),
        c = e(".tp-rev", s);
      c.innerHTML = '<div class="tp-names"><b>' + a(i.he) + '</b><span dir="ltr">' + a(ee(i)) + "</span>" + Z(ee(i)) + "</div>" + (o ? '<p class="bx-l">למה זה השם</p><div class="tp-parts">' + o + "</div>" : "") + '<p class="tp-anc">' + a(i.anc) + "</p>" + ("he" === n.l && i.alt ? '<p class="tp-alt">' + a(i.alt) + "</p>" : "") + (t ? '<button class="go tp-nx">' + (Y.i + 1 < Y.q.length ? "לשם הבא" : "לסיכום") + "</button>" : '<div class="tp-grade"><button class="g0" data-tg="0">לא עלה לי</button><button class="g2" data-tg="1">' + (Y.lvl ? "עלה לי עם הרמז" : "עלה לי") + "</button></div>"), c.hidden = !1, g.matches || c.classList.add("in"), setTimeout(function() {
        var e = c.getBoundingClientRect(),
          t = f.getBoundingClientRect();
        e.bottom > t.bottom && f.scrollBy({
          top: e.bottom - t.bottom + 12,
          behavior: g.matches ? "auto" : "smooth"
        })
      }, 60)
    }

    function Ke(e) {
      return '<div class="sp-c">' + stIcon(e, "lg") + "<div><b>" + a(e.he) + '</b><span dir="ltr">' + a(ee(e)) + '</span><p class="tp-anc">' + a(e.anc) + "</p><p>" + a(e.does) + "</p></div></div>"
    }

    function Ve() {
      if (Y.i >= Y.q.length) return e = Y.res.filter(Boolean).length, t = Y.res.length, y(Y.a, Y.b, e === t ? -1 : e >= t - 1 ? -.5 : .5), E(), h("game"), void Be("<b>" + e + "</b> מתוך " + t, e === t ? "הפרדתם ביניהם בלי טעות. הזוג הזה יופיע פחות." : "הזוג הזה יחזור, עד שההבדל יהיה ברור מאליו.", '<div class="bx-cards"><button class="abtn" data-open="' + Y.a + '" aria-label="לכרטיס של ' + a(p(Y.a).en.split("·")[0].trim()) + ", " + a(p(Y.a).he) + '">לכרטיס של ' + a(p(Y.a).he) + '</button><button class="abtn" data-open="' + Y.b + '" aria-label="לכרטיס של ' + a(p(Y.b).en.split("·")[0].trim()) + ", " + a(p(Y.b).he) + '">לכרטיס של ' + a(p(Y.b).he) + "</button></div>");
      var e, t;
      Y.ans = !1, l.hidden = !0, Fe();
      var n = Y.q[Y.i],
        i = p(Y.a),
        r = p(Y.b),
        o = n.out ? "מי כתב את זה?" : n.task ? "למי הייתם נותנים את המשימה?" : "למי מתאים הרגע הזה?";
      s.innerHTML = He("split") + '<p class="gx-q big">' + o + '</p><div class="sp-it">' + (n.th ? '<p class="wh-th">💭 "' + a(n.th) + '"</p>' : "") + "<p>" + a(n.t) + '</p></div><div class="sp-ab">' + [i, r].map(function(e) {
        return '<button data-sa="' + e.id + '">' + stIcon(e) + "<b>" + a(e.he) + "</b></button>"
      }).join("") + '</div><div class="gx-fb" hidden></div>'
    }

    function Xe(t, o) {
      K = "boost", n.setAttribute("aria-label", J[t].n), "tip" === t ? function(e) {
        var t;
        if ("today" === e ? t = x() : (t = M(), De().forEach(function(e) {
            t.indexOf(e) < 0 && t.push(e)
          })), t.length < 6) {
          var a = ROLES.filter(function(e) {
            return t.indexOf(e.id) < 0 && q(e.id) > 0
          }).map(function(e) {
            return e.id
          });
          t = t.concat(a)
        }
        if (t.length < 6) {
          var n = $(Ie().filter(function(e) {
            return t.indexOf(e) < 0
          }));
          t = t.concat(n)
        }
        t.length < 6 && (t = t.concat($(focusRoles().map(function(e) {
          return e.id
        }).filter(function(e) {
          return t.indexOf(e) < 0
        })))), Y = {
          k: "tip",
          src: e,
          q: Ne(t.slice(0, 8)).slice(0, 8),
          i: 0,
          lvl: 0,
          res: [],
          rq: {},
          noHint: 0
        }, Ge()
      }(o) : "pairs" === t ? function() {
        var t = De().slice(0, 3);
        $(Ie()).forEach(function(e) {
            t.length < 5 && t.indexOf(e) < 0 && t.push(e)
          }), $(focusRoles().map(function(e) {
            return e.id
          })).forEach(function(e) {
            t.length < 5 && t.indexOf(e) < 0 && t.push(e)
          }), Y = {
            k: "pairs",
            ids: $(t.slice(0, 5)),
            sel: null,
            done: {},
            miss: {},
            res: []
          },
          function() {
            i.innerHTML = "", r.textContent = "", l.hidden = !0, s.className = "gx-body k-pairs";
            var t = $(Y.ids.slice()),
              n = $(Y.ids.slice());
            s.innerHTML = He("pairs") + '<p class="gx-q big">חברו כל שם בעברית לשם שלו באנגלית</p><p class="gx-hint">נוגעים בשם אחד, ואז בבן הזוג שלו.</p><div class="pr-grid"><div class="pr-col">' + t.map(function(e) {
              var t = p(e);
              return '<button data-ph="' + e + '">' + stIcon(t) + "<b>" + a(t.he) + "</b></button>"
            }).join("") + '</div><div class="pr-col" dir="ltr">' + n.map(function(e) {
              return '<button data-pe="' + e + '" lang="en">' + a(ee(p(e))) + "</button>"
            }).join("") + '</div></div><div class="pr-after" hidden></div>', f.scrollTop = 0;
            var o = e(".gx-kind", s);
            o && o.focus({
              preventScroll: !0
            })
          }()
      }() : function() {
        var t = function() {
          var e = Pe();
          if (e.length) return se(e, function(e) {
            return v.cx[e] + .5
          }).split("|");
          var t = se(ROLES.filter(function(e) {
              return (e.cf || []).some(function(e) {
                return p(e[0])
              })
            }), function(e) {
              return ne(e.id)
            }),
            a = (t.cf || []).filter(function(e) {
              return p(e[0])
            });
          return [t.id, a[Math.floor(Math.random() * a.length)][0]]
        }();
        Math.random() < .5 && (t = [t[1], t[0]]);
        var n = p(t[0]),
          o = p(t[1]),
          c = [];
        [n, o].forEach(function(e) {
          (e.wh || []).slice(0, 2).forEach(function(t) {
            c.push({
              who: e.id,
              t: t[0],
              th: t[1]
            })
          }), (e.px || []).slice(0, 2).forEach(function(t) {
            c.push({
              who: e.id,
              t: t,
              task: 1
            })
          })
        });
        var d = ke(n.id, o.id);
        d && (c.push({
          who: d[0],
          t: d[3],
          out: 1
        }), c.push({
          who: d[1],
          t: d[4],
          out: 1
        }));
        var h = $(c.filter(function(e) {
            return e.who === n.id
          })).slice(0, 3),
          m = $(c.filter(function(e) {
            return e.who === o.id
          })).slice(0, 3);
        Y = {
            k: "split",
            a: n.id,
            b: o.id,
            q: $(h.concat(m)),
            i: 0,
            res: [],
            ans: !1
          },
          function() {
            var t = p(Y.a),
              n = p(Y.b),
              o = xe(Y.a, Y.b),
              c = v.cx[[Y.a, Y.b].sort().join("|")] || 0;
            i.innerHTML = "", r.textContent = "", s.className = "gx-body k-split", s.innerHTML = He("split") + '<p class="gx-q big">' + (c ? "התבלבלתם ביניהם " + (c >= 2 ? "כמה פעמים" : "לאחרונה") : "שני תפקידים שקל לבלבל") + '</p><p class="gx-hint">קודם מסתכלים עליהם יחד, אחר כך שש החלטות מהירות.</p><div class="sp-two">' + Ke(t) + '<span class="bx-v">מול</span>' + Ke(n) + "</div>" + (o ? '<p class="bx-l">ההבדל במשפט</p><div class="cv-cfd"><div class="cv-cfx"><span>' + a(t.he) + "</span>" + a(o.a) + '</div><div class="cv-cfx"><span>' + a(n.he) + "</span>" + a(o.b) + "</div></div>" : ""), l.hidden = !1, u.textContent = "לבדוק את עצמי", u.dataset.bs = "go", f.scrollTop = 0;
            var d = e(".gx-kind", s);
            d && d.focus({
              preventScroll: !0
            })
          }()
      }()
    }

    function Je(e, t) {
      be(), Xe(e, t)
    }

    function Ye() {
      var t = e("#gxEntry");
      if (t) {
        var a = j.n || 0;
        e(".gx-e-m", t).textContent = a ? "שיחקתם " + a + " " + (1 === a ? "סבב" : "סבבים") + ". בפעם האחרונה: " + (j.last || 0) + " מתוך 10" : "עשרה סיבובים קצרים, ארבעה סוגי משחק. רק לגעת."
      }
    }
  }(), ue(), ke(), ct(ot), me(fe)
}();
