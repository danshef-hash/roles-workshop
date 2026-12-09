var LEARNED = function() {
  try {
    return JSON.parse(localStorage.getItem("ra:learned")) || {}
  } catch (e) {
    return {}
  }
}();

function isLearned(e) {
  return !!LEARNED[e]
}

function toggleLearned(e) {
  LEARNED[e] ? delete LEARNED[e] : LEARNED[e] = Date.now();
  try {
    localStorage.setItem("ra:learned", JSON.stringify(LEARNED))
  } catch (e) {}
  document.dispatchEvent(new CustomEvent("learnedchange", {
    detail: e
  }))
}
