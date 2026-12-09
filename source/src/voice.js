/* The voice (phase 4d): one place that picks a voice and speaks, for the app and the arena.
   A device lists voices of two kinds: installed ones (localService) and ones that speak through the network
   (Chrome's "Google US English" on a computer, for one). The first American English voice is often a network one,
   so without internet nothing was heard. Now:
   - with internet: the same voice as before (American English first, then any English);
   - without internet: only an installed voice (American English first);
   - a voice that fails is tried once more with an installed voice;
   - no installed English voice and no internet: a short message instead of silence.
   Speaking needs no permission and saves nothing. */
var VOICE = (function() {
  var ok = !!(window.speechSynthesis && window.SpeechSynthesisUtterance),
    said = 0;

  function voices() {
    try {
      return speechSynthesis.getVoices() || []
    } catch (e) {
      return []
    }
  }

  function online() {
    return navigator.onLine !== false
  }

  function pick(lang, localOnly) {   /* the voice for "en" or "he", or null */
    var v = voices().filter(function(x) {
      return lang === "he" ? /^(he|iw)/i.test(x.lang) : /^en/i.test(x.lang)
    });
    if (localOnly || !online()) v = v.filter(function(x) {
      return x.localService !== false
    });
    return v.filter(function(x) {
      return lang === "he" || /^en-US/i.test(x.lang)
    })[0] || v[0] || null
  }

  function none(lang) {   /* voices are listed, but none can speak this language now */
    return voices().length > 0 && !pick(lang)
  }

  function tell(lang) {
    var t = document.getElementById("toast"),
      now = Date.now();
    if (!t || now - said < 8000) return;
    said = now;
    t.textContent = lang === "he" ? "אין במכשיר קול בעברית שעובד בלי אינטרנט." : "אין במכשיר קול באנגלית שעובד בלי אינטרנט. אפשר להוריד קול בהגדרות ההקראה של המכשיר.";
    t.classList.add("on");
    clearTimeout(tell.t);
    tell.t = setTimeout(function() {
      t.classList.remove("on")
    }, 3200)
  }

  /* speak text; resolves true when it was spoken (or seems to have been), false when it could not be */
  function say(text, o) {
    o = o || {};
    var lang = o.lang || "en",
      rate = o.rate || .95;
    return new Promise(function(res) {
      if (!ok || !text) return res(false);
      if (none(lang)) {
        tell(lang);
        return res(false)
      }
      var tried = false,
        done = false;

      function finish(v) {
        if (!done) {
          done = true;
          res(v)
        }
      }

      function go(voice) {
        try {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(text);
          u.lang = lang === "he" ? "he-IL" : "en-US";
          if (voice) u.voice = voice;
          u.rate = rate;
          u.onend = function() {
            finish(true)
          };
          u.onerror = function(e) {
            if (e && (e.error === "interrupted" || e.error === "canceled")) return finish(false);
            var local = pick(lang, true);
            if (!tried && local && local !== voice) {   /* once more, with an installed voice */
              tried = true;
              return go(local)
            }
            if (!local) tell(lang);
            finish(false)
          };
          speechSynthesis.speak(u);
          setTimeout(function() {
            finish(true)
          }, Math.max(4000, text.length * 140 / rate))
        } catch (e) {
          finish(false)
        }
      }
      go(pick(lang))
    })
  }

  function stop() {
    try {
      ok && speechSynthesis.cancel()
    } catch (e) {}
  }
  if (ok) try {   /* Chrome lists its voices a moment after the page loads */
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener("voiceschanged", function() {}) : 0;
    voices()
  } catch (e) {}
  return {
    ok: ok,
    pick: pick,
    say: say,
    stop: stop
  }
})();
