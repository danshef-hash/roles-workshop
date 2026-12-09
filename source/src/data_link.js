! function() {
  var e = {};
  ROLES.forEach(function(t) {
    e[t.id] = t
  }), PROC_RAW.forEach(function(t) {
    var a = t.split("|");
    e[a[0]] && (e[a[0]].proc = a[1].split(";"))
  }), DOMAINS.forEach(function(t) {
    t.lanes.forEach(function(a) {
      a[1].forEach(function(a) {
        "string" == typeof a && e[a] && !e[a].dom && (e[a].dom = t.id)
      })
    })
  })
}();
