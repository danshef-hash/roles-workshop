/* Screen readers (phase 4c). A screen reader picks its voice by the lang of the element: in this Hebrew page, English
   outside lang="en" is read by the Hebrew voice. The app writes a great deal of English into the page as it goes
   (role names, prompts, words, tiles), so this marks it as it appears: an element whose whole text has an English
   word and no Hebrew gets lang="en", on the highest such element under anything that already says its language.
   It only adds lang to elements, so nothing moves on the screen. What it marks has data-al, and the mark comes off
   again if Hebrew is later written into that element. */
(function() {
  var HE = /[֐-׿]/,
    EN = /[A-Za-z]{3,}/,
    SKIP = { SCRIPT: 1, STYLE: 1, TITLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };

  function hebrew(e, memo) {
    if (memo.has(e)) return memo.get(e);
    var h = HE.test(e.textContent || "");
    memo.set(e, h);
    return h
  }

  function scan(root, memo) {
    if (!root || !root.ownerDocument && root !== document) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
      n, todo = [];
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (!EN.test(t) || HE.test(t)) continue;
      var p = n.parentNode;
      if (!p || p.nodeType !== 1 || SKIP[p.tagName.toUpperCase()]) continue;
      var top = null;
      for (var e = p; e && e.nodeType === 1 && e !== document.body && e !== document.documentElement; e = e.parentNode) {
        if (e.hasAttribute("lang") && !e.hasAttribute("data-al")) {
          if (e.getAttribute("lang") === "en") top = null;   /* already English */
          break
        }
        if (hebrew(e, memo)) break;
        top = e
      }
      if (top && !top.hasAttribute("lang")) todo.push(top)
    }
    todo.forEach(function(e) {
      e.setAttribute("lang", "en");
      e.setAttribute("data-al", "")
    })
  }

  function unmark(e, memo) {   /* a marked element that now has Hebrew in it */
    for (; e && e.nodeType === 1; e = e.parentNode)
      if (e.hasAttribute("data-al")) {
        if (hebrew(e, memo)) {
          e.removeAttribute("lang");
          e.removeAttribute("data-al");
          scan(e, memo)   /* the English parts inside it get their own mark */
        }
        return
      }
  }

  function start() {
    scan(document.body, new Map());
    new MutationObserver(function(list) {
      var memo = new Map();
      list.forEach(function(m) {
        var t = m.target.nodeType === 1 ? m.target : m.target.parentNode;
        unmark(t, memo);
        if (m.type === "characterData") scan(t, memo);
        else m.addedNodes.forEach(function(a) {
          if (a.nodeType === 1) scan(a, memo);
          else if (a.nodeType === 3 && a.parentNode) scan(a.parentNode, memo)
        })
      })
    }).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    })
  }
  document.body ? start() : document.addEventListener("DOMContentLoaded", start)
})();
