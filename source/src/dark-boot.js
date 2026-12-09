(function() {
  var d = document.documentElement;
  d.setAttribute("data-theme", "dark");
  try {
    localStorage.setItem("ra:theme", JSON.stringify("dark"))
  } catch (e) {}
  new MutationObserver(function() {
    if (d.getAttribute("data-theme") !== "dark") d.setAttribute("data-theme", "dark")
  }).observe(d, {
    attributes: true,
    attributeFilter: ["data-theme"]
  })
})()
