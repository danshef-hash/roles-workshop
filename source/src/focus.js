function tierOf(e, t) {
  t = t || FOCUS.o;
  var a = OUTS[t];
  return a.x[e.id] ? a.x[e.id] : !a.f || a.f.indexOf(e.f) >= 0 ? TIER[e.id] || 3 : 0
}

function inFocus(e) {
  var t = tierOf(e);
  return t > 0 && t <= FOCUS.l
}

function focusRoles(e, t) {
  return ROLES.filter(function(a) {
    var n = tierOf(a, t);
    return n > 0 && n <= (e || FOCUS.l)
  })
}

function byTier(e, t) {
  return (tierOf(e) || 9) - (tierOf(t) || 9)
}

function starsOf(e) {
  var t = tierOf(e);
  return t ? ["", "★★★", "★★", "★"][t] : ""
}

function setFocus(e) {
  for (var t in e) FOCUS[t] = e[t];
  try {
    localStorage.setItem("ra:focus", JSON.stringify(FOCUS))
  } catch (e) {}
  document.dispatchEvent(new CustomEvent("focuschange"))
}

function roleKnown(e) {
  try {
    var t = (JSON.parse(localStorage.getItem("ra:srs")) || {})[e.id + ":a"];
    return !!(t && t.b >= 3)
  } catch (e) {
    return !1
  }
}
