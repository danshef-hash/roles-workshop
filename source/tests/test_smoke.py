#!/usr/bin/env python3
"""Smoke checks for Role Atlas in a phone-sized browser (390 x 844, touch): every tab, the role card, every practice
mode, the English arena, the foundations, the hats map, the journey, the studio and find. Along the way: no page
errors, no console errors, no sideways scrolling.

Two checks guard saved progress:
- the storage contract: after the tour, every "ra:" key is one this file knows (KNOWN_KEYS), and every value is
  JSON, or plain text for a key the storage guard stores as text. A new key is a decision: add it here and to the
  README, and make sure it is JSON (the guard treats a value that is not JSON as damaged and restores it).
- old progress: every file in source/tests/fixtures is progress saved by an earlier version. It is loaded into a
  fresh browser, the app is used a little, and nothing that was saved may be lost.

It also reports touch targets smaller than 44 and 48 pixels (a report only, for phase 4: it never fails).

Run from the repository root (needs: pip install playwright, and a Chrome or Chromium):
    python3 source/tests/test_smoke.py [site folder]       default: the repository root; CI uses source/dist
    python3 source/tests/test_smoke.py [site folder] --make-fixture source/tests/fixtures/progress-YYYY-MM-DD.json
        plays the tour on a fixed past date and saves the progress it leaves, as a fixture for later versions.
Set CHROME_PATH to use an installed Chrome."""
import asyncio, datetime, glob, json, os, re, socket, subprocess, sys, time
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
SITE = os.path.abspath(ARGS[0]) if ARGS and os.path.isdir(ARGS[0]) else REPO
MAKE = sys.argv[sys.argv.index("--make-fixture") + 1] if "--make-fixture" in sys.argv else None
W, H = 390, 844
FAILS, PASSES = [], [0]
README = open(os.path.join(REPO, "README.md"), encoding="utf8").read()


def readme_number(pattern):
    m = re.search(pattern, README)
    return int(m.group(1)) if m else None

# Every key the app keeps under "ra:". Values are JSON unless the key is in TEXT_KEYS (the guard's RAW list).
KNOWN_KEYS = {
    "learned", "srs", "srsNew", "focus", "days", "termsKnown", "mx", "lib", "gym", "journey", "learn", "lessons", "daily", "check",
    "last", "tab", "pmode", "fmode", "theme", "welcomed", "storyhint", "swiped", "gx", "srole", "steam", "smode",
    "slang", "cloud", "__t", "__ts", "__mig",
}
TEXT_KEYS = {"last", "__t"}   # __t (the write time) is written by the guard as a plain number


def check(name, ok, info=""):
    if ok:
        PASSES[0] += 1
        print("ok   ", name, info if info else "")
    else:
        FAILS.append(name)
        print("FAIL ", name, info)


# Picks the next button to tap inside a screen: a main action (.go) first, then an answer or choice it has not tried
# in this exact state, toggles last. Never close, back, sound, copy, links, backup or "open in Claude".
PICK = r"""([rootSel, tried]) => {
  const root = document.querySelector(rootSel); if (!root) return null;
  const NO = '.gx-x,.lr-x,.lr-back,.gy-x,.gy-back,.jr-x,.rv-x,.say,[data-say],[data-gclaude],[data-dgopen],[data-cp],[data-save],[data-bk],[data-full],[data-coach],a';
  const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const sig = b => b.className + '|' + [...b.attributes].filter(a => a.name.startsWith('data-') && a.name !== 'data-pick').map(a => a.name + '=' + a.value).join(',') + '|' + b.textContent.trim().slice(0, 24);
  const c = [...root.querySelectorAll('button')].filter(b => seen(b) && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && !b.matches(NO) && !b.closest('[hidden]') && tried.indexOf(sig(b)) < 0);
  const toggle = b => b.hasAttribute('aria-pressed');
  const pick = c.find(b => b.matches('.go') && !toggle(b)) || c.find(b => !toggle(b)) || c[0];
  document.querySelectorAll('[data-pick]').forEach(e => e.removeAttribute('data-pick'));
  if (!pick) return null;
  pick.setAttribute('data-pick', '1');
  return sig(pick);
}"""
STATE = r"""(sel) => { const r = document.querySelector(sel); if (!r) return 'gone'; const h = r.innerHTML; let x = 0;
  for (let i = 0; i < h.length; i += 7) x = (x * 31 + h.charCodeAt(i)) | 0; return h.length + ':' + x; }"""
SMALL = r"""() => { const out = [];
  document.querySelectorAll('button,[role=button],a,input,select').forEach(e => {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest('[hidden]')) return;
    const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') return;
    const w = e.offsetWidth || r.width, h = e.offsetHeight || r.height;   // the size in the layout, not shrunk by a press effect
    const m = e.closest('.rv-seg') ? h : Math.min(w, h);   // the card's 11 progress bars share the width (phase 4b)
    if (m < 44) out.push([Math.round(m), (e.id ? '#' + e.id : '') + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ').filter(Boolean).slice(0, 2).join('.') + ' ' + (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 18)]);
  }); return out; }"""
# text contrast (phase 4a): every piece of text on screen against the colour behind it, with the opacity of the element
# and its parents. 4.5:1, or 3:1 for large text (24px, or 18.66px bold). Left out: disabled controls (WCAG does not ask
# them to meet a contrast), aria-hidden decoration, emoji on their own, text in the middle of an animation, and text on
# a background picture or gradient (no single colour to measure against).
CONTRAST = r"""() => { const out = [];
  const parse = c => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(x => parseFloat(x)); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const over = (t, b) => [t[0] * t[3] + b[0] * (1 - t[3]), t[1] * t[3] + b[1] * (1 - t[3]), t[2] * t[3] + b[2] * (1 - t[3]), 1];
  const page = parse(getComputedStyle(document.body).backgroundColor) || [6, 20, 48, 1];
  document.querySelectorAll('body *').forEach(el => {
    const txt = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    if (!txt || !/[\p{L}\p{N}]/u.test(txt)) return;                                   // no text, or emoji and signs only
    if (el.closest('[hidden], [aria-hidden=true], :disabled, [aria-disabled=true], script, style')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none') return;
    let op = 1, layers = [], img = false, moving = false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const es = getComputedStyle(e); op *= parseFloat(es.opacity);
      if (e.getAnimations && e.getAnimations().some(a => a.playState === 'running')) moving = true;
      if (!layers.done) { if (es.backgroundImage !== 'none') img = true; const c = parse(es.backgroundColor); if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) layers.done = true; } }
    }
    if (moving || img || op < 0.05) return;
    let bg = page; for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    const c = parse(s.color); if (!c) return;
    const fg = over([c[0], c[1], c[2], c[3] * op], bg);
    const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(s.fontSize), large = size >= 24 || (parseInt(s.fontWeight) >= 700 && size >= 18.66);
    if (ratio < (large ? 3 : 4.5)) out.push([Math.round(ratio * 100) / 100, el.tagName.toLowerCase() + '.' + String(typeof el.className === 'string' ? el.className : '').split(' ').filter(Boolean).slice(0, 2).join('.') + ' "' + txt.slice(0, 24) + '"']);
  }); return out; }"""
# screen readers (phase 4c): English text must sit inside lang="en", or a Hebrew voice reads it; Hebrew must not sit
# inside lang="en"; and every control that opens a role says its English name. A text counts as English when it has a
# word of 3+ Latin letters and no Hebrew, and its element has no Hebrew either: an English word inside a Hebrew
# sentence ("כתוב <b>policy</b> ברורה") is read with the sentence, as it is when the sentence has no markup.
SR = r"""() => { const out = [];
  const desc = e => e.tagName.toLowerCase() + '.' + String(typeof e.className === 'string' ? e.className : (e.className && e.className.baseVal) || '').split(' ').filter(Boolean).slice(0, 2).join('.');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent.trim(), he = /[֐-׿]/.test(t); if (!he && !/[A-Za-z]{3,}/.test(t)) continue;
    const el = n.parentElement; if (!el || el.closest('[hidden], script, style, [aria-hidden=true], title')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const lang = (el.closest('[lang]') || document.documentElement).getAttribute('lang');
    if (!he && lang !== 'en' && !/[֐-׿]/.test(el.textContent)) out.push('text ' + desc(el.parentElement) + ' > ' + desc(el) + ' "' + t.slice(0, 26) + '"');
    if (he && lang === 'en') out.push('hebrew in English ' + desc(el.parentElement) + ' > ' + desc(el) + ' "' + t.slice(0, 26) + '"');
  }
  document.querySelectorAll('[data-open], [data-rid], [data-stpick], [data-r], [data-dn]').forEach(e => {
    if (e.closest('[hidden], [aria-hidden=true]') || !e.matches('button, a, [role=button], [tabindex], circle')) return;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
    const name = (e.getAttribute('aria-label') || (e.querySelector('title') || {}).textContent || e.textContent || '').trim();
    const id = e.dataset.open || e.dataset.rid || e.dataset.stpick || e.dataset.r, role = id && window.ROLES && ROLES.find(x => x.id === id);
    const ok = role ? name.toLowerCase().indexOf(role.en.split('·')[0].trim().toLowerCase()) >= 0 : /[A-Za-z]{3,}/.test(name);
    if (!ok) out.push('name ' + desc(e) + ' "' + name.slice(0, 30) + '"');
  }); return out; }"""
LS_ALL = "() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }"


class Tour:
    def __init__(self, pg):
        self.pg, self.errors, self.console, self.small, self.lowc, self.sr = pg, [], [], {}, {}, {}
        pg.on("pageerror", lambda e: self.errors.append(str(e)))
        pg.on("console", self.on_console)
        self.missing = []   # files the page asked for and did not get
        pg.context.on("response", lambda r: self.missing.append(f"{r.status} {r.url}") if r.status >= 400 and not r.url.endswith("/favicon.ico") else None)

    def on_console(self, m):
        url = str((m.location or {}).get("url", ""))
        # the browser asks for /favicon.ico on its own for the manifest page used to seed progress: not the app's error
        if m.type == "error" and not url.endswith("/favicon.ico"):
            self.console.append(m.text + (" " + url if url else ""))

    async def wait(self, ms=220):
        await self.pg.wait_for_timeout(ms)

    async def tap(self, sel, timeout=4000):
        await self.pg.locator(sel).first.click(timeout=timeout)
        await self.wait()

    async def visible(self, sel):
        return await self.pg.evaluate("s => { const e = document.querySelector(s); return !!e && !e.hidden && !e.closest('[hidden]'); }", sel)

    async def text(self, sel):
        return await self.pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.trim() : ''; }", sel)

    async def open_layers(self):
        return await self.pg.evaluate("() => ['#sheet', '#rview', '#gx', '#gym', '#lrn', '#jrn', '#dw', '#mc'].filter(s => { const e = document.querySelector(s); return e && !e.hidden; })")

    CLOSE = [("#rview", "#rview .rv-x"), ("#gx", "#gx .gx-x"), ("#gym", "#gym .gy-x"), ("#lrn", "#lrn .lr-x"),
             ("#jrn", "#jrn .jr-x"), ("#sheet", "#sheet [data-close]"), ("#sheet", "#sheetBg"), ("#dw", "#dw .dw-x"), ("#mc", "#mc .mc-x")]

    async def close_all(self, keep=()):
        """close whatever is open (except the layers in keep): Escape first, then each layer's own close button"""
        for _ in range(4):
            if not [l for l in await self.open_layers() if l not in keep]:
                return
            if not keep:
                await self.pg.keyboard.press("Escape")
                await self.wait(350)
            for layer, btn in self.CLOSE:
                if layer in keep or layer not in await self.open_layers():
                    continue
                if layer == "#rview" and await self.visible("[data-coach]"):
                    await self.pg.locator("[data-coach]").first.click(timeout=1500)
                if await self.visible(btn):
                    try:
                        await self.pg.locator(btn).first.click(timeout=1500)
                        await self.wait(300)
                    except Exception:
                        pass

    async def section(self, name, fn):
        """run one part of the tour; if it breaks, report it, put the app back on its feet and go on"""
        try:
            await fn()
        except Exception as e:
            msg = str(e).split("\n")
            where = next((l.strip() for l in msg if "waiting for locator" in l), "")
            check(f"{name}: runs to the end", False, (msg[0] + " " + where)[:240])
            await self.close_all()
            if await self.open_layers():
                await self.pg.reload(); await self.wait(1500)

    async def note_small(self):
        for size, what in await self.pg.evaluate(SMALL):
            self.small[what] = min(size, self.small.get(what, 99))
        for ratio, what in await self.pg.evaluate(CONTRAST):
            self.lowc[what] = min(ratio, self.lowc.get(what, 99))
        for what in await self.pg.evaluate(SR):
            self.sr.setdefault(what.split(' "')[0], what)

    async def no_sideways(self, where):
        sw = await self.pg.evaluate("() => document.documentElement.scrollWidth")
        check(f"{where}: no sideways scrolling", sw <= W + 1, f"page is {sw}px wide")

    async def play(self, root, steps, where, min_states=3):
        """tap through a screen the way a person would; counts the different states it reached"""
        tried, states, first_err = {}, set(), len(self.errors)
        keep = tuple(await self.open_layers())   # the screen being played; anything a tap opens on top of it is closed again
        for _ in range(steps):
            st = await self.pg.evaluate(STATE, root)
            if st == "gone":
                break
            states.add(st)
            sig = await self.pg.evaluate(PICK, [root, tried.get(st, [])])
            if sig is None:
                break
            tried.setdefault(st, []).append(sig)
            try:
                await self.pg.click("[data-pick]", timeout=2500)
            except Exception:
                pass
            await self.wait(160)
            await self.note_small()
            if [l for l in await self.open_layers() if l not in keep]:
                await self.close_all(keep)
        states.add(await self.pg.evaluate(STATE, root))
        check(f"{where}: reacts to taps", len(states) >= min_states, f"{len(states)} different screens")
        check(f"{where}: no page errors", len(self.errors) == first_err, " | ".join(self.errors[first_err:])[:300])
        return len(states)


async def serve():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=SITE,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    return srv, f"http://localhost:{port}"


async def new_page(b, base, seed=None, clock=None, init=None):
    ctx = await b.new_context(viewport={"width": W, "height": H}, has_touch=True, is_mobile=False)
    if init:
        await ctx.add_init_script(init)
    pg = await ctx.new_page()
    t = Tour(pg)
    if clock is not None:
        await pg.clock.set_fixed_time(clock)
    if seed:   # the manifest is on the same address and runs no scripts: a place to seed saved progress
        await pg.goto(base + "/manifest.webmanifest")
        await pg.evaluate("s => { for (const k in s) localStorage.setItem(k, s[k]); }", seed)
    await pg.goto(base + "/index.html")
    await t.wait(1500)
    return ctx, pg, t


async def open_more(t):
    """the practice tab keeps every way to practise except the daily workout in 'more ways to practise'"""
    await t.tap('nav.ap-tabs button[data-tab="prac"]')
    if not await t.pg.evaluate("() => document.getElementById('prMore').open"):
        await t.tap("#prMore > summary")


async def tour(t, skip=()):
    """the whole tour; skip names arena modes to leave out (source/tools/compare.py skips the ones run by a clock)"""
    pg = t.pg

    async def first_run():
        check("first run: the welcome card shows", await pg.locator("[data-welcome]").count() > 0)
        if await pg.locator("[data-welcome]").count():
            await t.tap("[data-welcome]")
        await t.note_small()

    async def tabs():
        check("practice: the other ways to practise start folded", not await pg.evaluate("() => document.getElementById('prMore').open"))
        for tab in ["home", "bank", "find", "studio", "prac"]:
            await t.tap(f'nav.ap-tabs button[data-tab="{tab}"]')
            txt = await t.text(f'section[data-sec="{tab}"]')
            check(f"tab {tab}: opens with content", await t.visible(f'section[data-sec="{tab}"]') and len(txt) > 100, f"{len(txt)} characters")
            await t.no_sideways(f"tab {tab}")
            await t.note_small()

    async def home():
        await t.tap('nav.ap-tabs button[data-tab="home"]')
        await levels_on_home(t, "home")
        await t.tap("[data-skyfam]")
        check("home: a family in the sky opens its list", await t.visible("#sheet") and await pg.locator("#sheet [data-open]").count() > 0)
        check("home: the family list counts who recalls the English name", "שולפים באנגלית" in await t.text("#sheet .fs-sub"), await t.text("#sheet .fs-sub"))
        await t.tap("#sheet [data-open]")
        check("home: a role in that list opens its card", await t.visible("#rview"))
        await t.close_all()
        check("home: the 7 principles are no longer a separate list on home", await pg.locator('section[data-sec="home"] [data-lesson]').count() == 0)
        check("home: everything closes again", not await t.open_layers(), ", ".join(await t.open_layers()))

    async def bank():
        await t.tap('nav.ap-tabs button[data-tab="bank"]')
        rows = await pg.locator("#list .rrow").count()
        check("bank: lists roles", rows > 0, f"{rows} rows")
        first = await pg.evaluate("""() => { const r = document.querySelector('#list .rrow'), role = ROLES.find(x => x.id === r.dataset.rid);
          return [r.querySelector('.rr-he bdi[lang=en]')?.textContent, role.en.split('·')[0].trim(), r.querySelector('.rr-en')?.textContent, role.he]; }""")
        check("bank: the English name comes first, the Hebrew name under it", first[0] == first[1] and first[2] == first[3], str(first))
        await pg.fill("#q", "CTA"); await t.wait(400)
        found = await pg.locator("#list .rrow").count()
        check("bank: search for a term finds roles", 0 < found < rows, f"{found} rows")
        await pg.fill("#q", ""); await t.wait(400)
        await t.tap('#famChips [data-ff="write"]')
        fam = await pg.locator("#list .rrow").count()
        check("bank: a family filter changes the list", fam > 0 and fam != rows, f"{fam} rows")
        await t.tap('#famChips [data-ff="all"]')
        check("bank: 'all' brings the whole list back", await pg.locator("#list .rrow").count() == rows)
        await t.tap("[data-focus-open]:visible")
        check("bank: the focus picker opens", await t.visible("#sheet") and await pg.locator('#sheet [data-fl="2"]').count() > 0)
        await t.tap('#sheet [data-fl="2"]')
        await t.tap("#sheet [data-close]")
        wider = await pg.locator("#list .rrow").count()
        saved = json.loads(await pg.evaluate("() => localStorage.getItem('ra:focus') || 'null'") or "null")
        check("bank: a wider focus lists more roles and is saved", wider > rows and bool(saved) and saved.get("l") == 2, f"{rows} -> {wider} rows, saved {saved}")

    async def card():
        await t.tap('nav.ap-tabs button[data-tab="bank"]')
        await t.tap("#list .rrow")
        check("card: opens from the bank", await t.visible("#rview"))
        if await t.visible("[data-coach]"):
            await t.tap("[data-coach]")
        hero = await pg.evaluate("() => { const h = document.querySelector('#rview .hero-name'); return [h.getAttribute('lang'), h.textContent, document.querySelector('#rview .hero-he .nm-he')?.textContent]; }")
        check("card: the title is the English name, then the Hebrew name", hero[0] == "en" and bool(hero[1]) and bool(hero[2]), str(hero))
        steps = await pg.locator("#rview .mlv-steps .mlv-s").count()
        nxt = await t.text("#rview .mlv-next")
        check("card: shows the three level steps and the next step", steps == 3 and len(nxt) > 20, f"{steps} steps, next: {nxt[:60]}")
        segs = await pg.locator("#rview .rv-seg > *").count()
        who0, seen = await t.text("#rview .rv-who"), set()
        for _ in range(segs - 1):
            seen.add(await t.text("#rview .rv-card"))
            await t.tap("#rview .rv-next")
            await t.note_small()
        seen.add(await t.text("#rview .rv-card"))
        check("card: every screen of the card is different", segs >= 5 and len(seen) == segs, f"{len(seen)} of {segs} screens")
        check("card: still the same role on its last screen", await t.text("#rview .rv-who") == who0)
        await t.no_sideways("card")
        last = await t.text("#rview .rv-card")
        await t.tap("#rview .rv-prev")
        check("card: back goes to the screen before", await t.text("#rview .rv-card") != last and await t.text("#rview .rv-who") == who0)
        await t.tap("#rview .rv-next")
        await t.tap("#rview .rv-next")
        check("card: after the last screen, next opens the next role", await t.text("#rview .rv-who") != who0, await t.text("#rview .rv-n"))
        await t.tap("#rview .rv-x")
        check("card: closes", not await t.visible("#rview"))

    async def personas():
        """a prompt persona (Devil's advocate) says so on its card and in the list; a job title (Photographer) does not"""
        await pg.evaluate("() => window.openRoleView('devil')"); await t.wait(400)
        got = await pg.evaluate("() => [document.querySelector('#rview .hero-he .perstag')?.textContent, !!document.querySelector('#rview .pers-note')]")
        check("personas: the card of a persona shows the tag and what it means", got[0] == "דמות לפרומפט" and got[1], str(got))
        await t.tap("#rview .rv-x")
        await pg.evaluate("() => window.openRoleView('photog')"); await t.wait(400)
        got = await pg.evaluate("() => document.querySelectorAll('#rview .perstag, #rview .pers-note').length")
        check("personas: the card of a job title has no persona tag", got == 0, f"{got} found")
        await t.tap("#rview .rv-x")
        await t.tap('nav.ap-tabs button[data-tab="bank"]')
        await pg.fill("#q", "Devil"); await t.wait(400)
        row = await pg.evaluate("() => { const r = document.querySelector('#list .rrow[data-rid=devil]'); return r && [!!r.querySelector('.perstag'), r.getAttribute('aria-label')]; }")
        check("personas: the list row shows the tag and says it to a screen reader", bool(row) and row[0] and "דמות לפרומפט" in row[1], str(row))
        await pg.fill("#q", ""); await t.wait(400)

    async def find():
        await t.tap('nav.ap-tabs button[data-tab="find"]')
        await t.tap('.fd-sw button[data-fm="wiz"]')
        await t.tap("#roleWiz [data-s]")
        await t.tap("#roleWiz [data-f]")
        pick = "#roleWiz [data-open], #roleWiz .rrow, #roleWiz [data-r]"
        hits = await pg.locator(pick).count()
        check("find: two taps give roles", hits > 0, f"{hits} roles")
        if hits:
            await t.tap(pick)
            check("find: a role from the answer opens its card", await t.visible("#rview"))
            await t.close_all()
        await t.tap('.fd-sw button[data-fm="map"]')
        await t.tap("#roleMap [data-st]")
        await t.tap("#roleMap [data-r]")
        check("find: a role on the map opens", await t.visible("#roleSheet") or await t.visible("#rview"))
        await t.close_all()
        await t.no_sideways("find")

    async def studio():
        await t.tap('nav.ap-tabs button[data-tab="studio"]')
        cp = lambda: pg.locator("#studio [data-cp]").first.get_attribute("data-cp")
        p0 = await cp()
        check("studio: builds a full prompt with no typing", bool(p0) and "Task: ___" not in p0 and len(p0) > 80)
        typing = await pg.evaluate("() => [...document.querySelectorAll('#studio input, #studio textarea, #studio select')].filter(e => e.getClientRects().length && !e.closest('details:not([open])')).length")
        check("studio: no field to type in unless 'write it yourself' is opened", typing == 0, f"{typing} fields")
        await t.tap("#studio [data-stpick-open]")
        check("studio: the role picker lists every role, English first", await pg.locator("#sheet [data-stpick]").count() == await pg.evaluate("ROLES.length") and await pg.locator("#sheet [data-stpick] bdi[lang=en]").count() > 0)
        await t.tap('#sheet [data-stpick="ux"]')
        role = await pg.evaluate("() => { const r = ROLES.find(x => x.id === 'ux'); return [r.en.split('·')[0].trim(), r.pxEn, r.qEn, r.px]; }")
        p1 = await cp()
        check("studio: picking a role puts it in the prompt with its first task, in English", role[0].split(" ")[0].lower() in p1.lower() and ("Task: " + role[1][0]) in p1, p1[:80])
        await t.tap('#studio [data-stx="2"]')
        pe = await cp()
        check("studio: a task example goes into the prompt in English", ("Task: " + role[1][2]) in pe, pe[-200:])
        check("studio: the English prompt has no Hebrew in it", not re.search("[\u0590-\u05FF]", pe), pe)
        check("studio: the task buttons stay in Hebrew", await t.text('#studio [data-stx="2"]') == role[3][2])
        await t.tap('#studio [data-view="he"]')
        ph = await cp()
        check("studio: the Hebrew prompt keeps the Hebrew task", ("המשימה: " + role[3][2]) in ph, ph[-160:])
        await t.tap('#studio [data-view="en"]')
        await t.tap('#studio [data-stq="0"]')
        p2 = await cp()
        check("studio: a question switched off is not asked", role[2][0] not in p2 and role[2][1] in p2)
        await t.tap('#studio [data-sto="3"]')
        check("studio: 'three versions' goes into the prompt", "3 different versions" in await cp())
        await t.tap('#studio [data-sm="team"]')
        p3 = await cp()
        check("studio: a team gives a different prompt, with a task example", bool(p3) and p3 != p0 and "Task: ___" not in p3)
        check("studio: the team prompt is in English too", not re.search("[\u0590-\u05FF]", p3 or ""), (p3 or "")[-160:])
        await t.tap('#studio [data-sm="one"]')
        await t.tap('#studio [data-stpick-open]')
        await t.tap('#sheet [data-stpick="ux"]')
        await t.tap('#studio [data-stq="1"]')
        await t.tap('#studio [data-sto="3"]')
        await t.tap("#studio [data-save]")
        lib = json.loads(await pg.evaluate("() => localStorage.getItem('ra:lib') || '[]'"))
        check("studio: a prompt saved to the library keeps its choices", bool(lib) and lib[0].get("ref") == "ux" and lib[0].get("ask") == [True, False, True] and lib[0].get("v3") is True, str(lib[:1])[:160])
        await t.tap('#studio [data-stq="1"]')
        await t.tap("#studio [data-load]")
        check("studio: loading it from the library brings the choices back", await pg.locator('#studio [data-stq="1"][aria-pressed=false]').count() == 1 and await pg.locator('#studio [data-sto="3"][aria-pressed=true]').count() == 1)
        await t.close_all()
        await t.no_sideways("studio")

    async def practice():
        await open_more(t)
        await t.tap('.pm-sw button[data-pm="srs"]')
        await t.play("#srs", 14, "daily review")
        for pm, root in [("terms", "#terms"), ("who", "#who"), ("game", "#placeGame")]:
            await t.tap(f'.pm-sw button[data-pm="{pm}"]')
            check(f"practice {pm}: opens", await t.visible(root) and len(await t.text(root)) > 10)
            await t.play(root, 8, f"practice {pm}")
        await t.tap('.pm-sw button[data-pm="srs"]')

    async def boosts():
        for boost in ["tip", "pairs", "split"]:
            await t.close_all()
            await open_more(t)
            await t.tap('.pm-sw button[data-pm="srs"]')
            check(f"boost {boost}: offered", await pg.locator(f'[data-boost="{boost}"]').count() > 0)
            await t.tap(f'[data-boost="{boost}"]')
            layers = await t.open_layers()
            root = layers[0] if layers else "#srs"
            await t.play(root, 10, f"boost {boost}", min_states=2)
            await t.close_all()

    async def mixed():
        await open_more(t)
        await t.tap("#gxEntry")
        check("mixed round: opens", await t.visible("#gx"))
        await t.play("#gx", 30, "mixed round")
        await t.no_sideways("mixed round")
        await t.close_all()
        check("mixed round: closes", not await t.visible("#gx"))
        await t.tap("#bxEntry")
        check("role battle: opens", await t.visible("#gx"))
        await t.play("#gx", 8, "role battle", min_states=2)
        await t.close_all()

    async def arena():
        await open_more(t)
        await t.tap("#gyEntry")
        check("arena: opens", await t.visible("#gym"))
        modes = await pg.evaluate("() => [...document.querySelectorAll('#gym [data-gym]')].filter(b => !b.classList.contains('dis') && b.getAttribute('aria-disabled') !== 'true').map(b => b.dataset.gym)")
        check("arena: offers its modes", len(modes) >= 8, ", ".join(modes))
        for mode in [m for m in modes if m not in skip]:
            async def one():
                if not await t.visible(f'#gym [data-gym="{mode}"]'):
                    await t.close_all()
                    await open_more(t)
                    await t.tap("#gyEntry")
                await t.tap(f'#gym [data-gym="{mode}"]')
                await t.play("#gym", 10, f"arena {mode}", min_states=2)
                await t.no_sideways(f"arena {mode}")
                if await t.visible("#gym .gy-back"):
                    await t.tap("#gym .gy-back")
            await t.section(f"arena {mode}", one)
        await t.close_all()
        check("arena: closes", not await t.visible("#gym"))

    async def arena_trouble():
        """the arena counts trouble in ra:mx the way the app does (phase 3b): every role starts listed with 2 points in
        English; a right answer takes one point off its role, a miss adds half a point"""
        await t.close_all()
        await pg.evaluate("""() => { const d = Math.floor((Date.now() - 6e4 * new Date().getTimezoneOffset()) / 864e5), r = {};
            ROLES.forEach(x => { r[x.id] = { he: 0, en: 2, lap: 0, slow: 0, ls: 'en', nb: 0, nd: d }; });
            localStorage.setItem('ra:mx', JSON.stringify({ r: r, cx: {}, today: { d: 0, ids: [] } }));
            document.dispatchEvent(new CustomEvent('syncload')); }""")
        await open_more(t)
        await t.tap("#gyEntry")
        modes = await pg.evaluate("() => [...document.querySelectorAll('#gym [data-gym]')].filter(b => !b.classList.contains('dis') && b.getAttribute('aria-disabled') !== 'true').map(b => b.dataset.gym)")
        mode = next((m for m in ("zoom", "listen") if m in modes), None)
        check("arena trouble: a multiple-choice mode is open to play", bool(mode), ", ".join(modes))
        if not mode:
            return
        await t.tap(f'#gym [data-gym="{mode}"]')
        opt = "#gym [data-gzo], #gym [data-glo]"
        mx = "() => { const v = JSON.parse(localStorage.getItem('ra:mx')); return Object.fromEntries(Object.entries(v.r).map(([k, x]) => [k, x.en])); }"
        seen = {"right": 0, "miss": 0}
        for i in range(6):
            if not await pg.locator(opt).count():
                break
            before = await pg.evaluate(mx)
            first = pg.locator(opt).first
            await first.click(); await t.wait(300)
            right = "ok" in (await first.get_attribute("class") or "")
            after = await pg.evaluate(mx)
            moved = {k: round(after[k] - before.get(k, 0), 2) for k in after if after[k] != before.get(k)}
            want = -1 if right else 0.5
            seen["right" if right else "miss"] += 1
            check(f"arena trouble: a {'right answer takes a point off' if right else 'miss adds half a point'} (round {i + 1})",
                  len(moved) == 1 and list(moved.values())[0] == want, str(moved))
            if not await t.visible("#gym .gy-next"):
                break
            await t.tap("#gym .gy-next")
        check("arena trouble: played both a right answer and a miss, or at least three rounds", sum(seen.values()) >= 3, str(seen))
        await t.close_all()

    async def foundations():
        await open_more(t)
        await t.tap("#lrEntry")
        check("foundations: opens", await t.visible("#lrn"))
        check("foundations: the 7 principles come first", await pg.locator("#lrn .lr-pr [data-pr]").count() == 7)
        await t.tap('#lrn [data-pr="0"]')
        check("foundations: a principle opens in a sheet over the foundations", await t.visible("#sheet") and await t.visible("#lrn"))
        await t.tap("#sheet [data-la]")
        done = await pg.evaluate("() => Object.keys(JSON.parse(localStorage.getItem('ra:lessons') || '{}')).length")
        await t.tap("#sheet .ls-nav .abtn[data-close]")
        await t.wait(400)
        check("foundations: answering it ticks it on the foundations page", done >= 1 and "1 מתוך 7" in await t.text("#lrn .lr-pr-h"), await t.text("#lrn .lr-pr-h"))
        lessons = await pg.locator("#lrn [data-ls]").count()
        check("foundations: lists its lessons", lessons > 0, f"{lessons} lessons")
        said = readme_number(r"\((\d+) שיעורים")
        check("README: the number of foundation lessons is right", said == lessons, f"README {said}, app {lessons}")
        for i in range(lessons):
            if not await t.visible(f'#lrn [data-ls="{i}"]'):
                await t.tap("#lrn .lr-back")
            await t.tap(f'#lrn [data-ls="{i}"]')
            await t.play("#lrn", 6, f"foundations lesson {i + 1}", min_states=2)
            await t.no_sideways(f"foundations lesson {i + 1}")
            if await t.visible("#lrn .lr-back"):
                await t.tap("#lrn .lr-back")
        await t.close_all()

    async def hats():
        await open_more(t)
        await t.tap("#htEntry")
        n = await pg.locator("#lrn [data-h]").count()
        check("hats map: lists its areas", n > 0, f"{n} areas")
        said = readme_number(r"ל-(\d+) תחומים")
        check("README: the number of hat areas is right", said == n, f"README {said}, app {n}")
        for i in range(n):
            if not await t.visible("#lrn [data-h]"):
                await t.tap("#lrn .lr-back")
            await t.tap(f"#lrn [data-h] >> nth={i}")
            levels = await pg.locator("#lrn [data-v]").count()
            texts = set()
            for v in range(levels):
                await t.tap(f'#lrn [data-v="{v}"]')
                texts.add(await t.text("#lrn .lr-body"))
            check(f"hats map: area {i + 1} shows a different page for each of its {levels} levels", levels >= 2 and len(texts) == levels)
            await t.no_sideways(f"hats map area {i + 1}")
            await t.tap("#lrn .lr-back")
        await t.close_all()

    async def journey():
        await open_more(t)
        await t.tap("#jrEntry")
        check("journey: opens", await t.visible("#jrn"))
        if await pg.evaluate("() => __JR.doneToday()"):   # the daily workout already ran today's station
            check("journey: today's station is done, and it says so", len(await t.text("#jrn")) > 20)
            await t.play("#jrn", 12, "journey after today's station", min_states=2)
        else:
            check("journey: offers doors", await pg.locator("#jrn [data-door]").count() > 0)
            await t.play("#jrn", 45, "journey station", min_states=6)
        await t.no_sideways("journey")
        await t.close_all()
        check("journey: closes", not await t.visible("#jrn"))

    async def daily():
        await t.tap('nav.ap-tabs button[data-tab="prac"]')
        check("practice: the daily workout card is first, with its three parts", await pg.locator("#dwCard .dw-plan .step").count() == 3)
        await t.tap('nav.ap-tabs button[data-tab="home"]')
        check("home: one button for the daily workout", await pg.locator(".sky-hero [data-dw], [data-dw].sky-go").count() == 1 and "האימון של היום" in await t.text("[data-dw].sky-go"))
        await t.tap("[data-dw].sky-go")
        check("daily: opens its layer with three steps", await t.visible("#dw") and await pg.locator("#dw .dw-steps li").count() == 3)
        first = await pg.evaluate("() => DAILY.info()")
        seen = []

        async def play_until(root, done_sel, limit=70):
            for _ in range(limit):
                if await pg.locator(done_sel).count():
                    return True
                sig = await pg.evaluate(PICK, [root, []])
                if sig is None:
                    break
                try:
                    await pg.click("[data-pick]", timeout=2500)
                except Exception:
                    pass
                await t.wait(150)
                if [l for l in await t.open_layers() if l not in ("#dw", root)]:
                    await t.close_all(keep=("#dw", root))
            return await pg.locator(done_sel).count() > 0

        for _ in range(8):   # follow the parts in whatever order today's progress gives
            if await t.visible("#gx"):
                seen.append("names")
                check("daily: the names part ends with a button back to the workout", await play_until("#gx", "#gx .dw-cont"))
                await t.tap("#gx .dw-cont")
            elif await t.visible("#jrn"):
                seen.append("new")
                check("daily: the station ends with a button back to the workout", await play_until("#jrn", "#jrn .dw-cont"))
                await t.tap("#jrn .dw-cont")
            elif await pg.locator("#dw #srs .srs-card").count():
                seen.append("review")
                for _ in range(80):
                    if not await pg.locator("#dw #srs .srs-card").count():
                        break
                    if await pg.locator("#dw .srs-flip").is_visible():
                        await t.tap("#dw .srs-flip")
                    await t.tap("#dw .srs-grade button >> nth=2")
                check("daily: the review ends with a button to go on", await pg.locator("#dw [data-dwnext]").count() == 1)
                await t.tap("#dw [data-dwnext]")
            elif await pg.locator("#dw [data-dwgo]").count():
                await t.tap("#dw [data-dwgo]")
            else:
                break
        want = [k for k in ("review", "names", "new") if first[k]["todo"]]
        check("daily: runs each part that had something to do, in order", seen == want, f"ran {seen}, expected {want}")
        check("daily: the parts open on top of the workout layer", await t.visible("#dw"))
        check("daily: the summary shows the main number", "שולף באנגלית" in await t.text("#dw .dw-end"))
        saved = json.loads(await pg.evaluate("() => localStorage.getItem('ra:daily') || '{}'"))
        check("daily: saves the day, its start and that it finished", saved.get("d") and saved.get("fin") == saved.get("d") and len(saved.get("start", [])) == 4, str(saved))
        await t.tap("#dw [data-dwstop]")
        check("daily: closes", not await t.visible("#dw"))
        info = await pg.evaluate("() => DAILY.info()")
        check("daily: roles met today wait for tomorrow's review", info["review"]["todo"] == 0 and info["new"]["todo"] == 0, str(info))
        check("home: says the workout is done", "סיימתם את האימון של היום" in await t.text('section[data-sec="home"]'))
        await t.no_sideways("daily")

    async def back_home():
        await t.tap('nav.ap-tabs button[data-tab="home"]')
        check("home: still shows after the tour", len(await t.text('section[data-sec="home"]')) > 100)

    for name, fn in [("first run", first_run), ("tabs", tabs), ("home", home), ("bank", bank), ("card", card), ("personas", personas), ("find", find),
                     ("studio", studio), ("boosts", boosts), ("practice", practice), ("mixed round", mixed), ("arena", arena), ("arena trouble", arena_trouble),
                     ("foundations", foundations), ("hats map", hats), ("daily workout", daily), ("journey", journey), ("home again", back_home)]:
        await t.section(name, fn)


async def levels_on_home(t, where):
    """the main number and the four levels on home agree with MASTERY"""
    pg = t.pg
    want = await pg.evaluate("() => [MASTERY.recalled(), MASTERY.counts()]")
    main = await t.text(".sky-main b")
    check(f"{where}: the main number is the roles recalled in English", main == str(want[0]) and "שולף באנגלית" in await t.text(".sky-main"), f"shows {main}, MASTERY {want[0]}")
    rows = await pg.evaluate("() => [...document.querySelectorAll('.lvls .prow b')].map(b => parseInt(b.textContent))")
    check(f"{where}: four levels, from 'uses' down to 'new', adding up to every role", rows == [want[1][3], want[1][2], want[1][1], want[1][0]] and sum(rows) == await pg.evaluate("ROLES.length"), f"{rows} / {want[1]}")
    return want


# saved progress with 46 roles met, 24 of them recalled in English (some due today): enough for the monthly check
DEMO = r"""() => {
  const day = Math.floor((Date.now() - 6e4 * new Date().getTimezoneOffset()) / 864e5);
  const ids = ROLES.slice().sort((a, b) => (TIER[a.id] || 3) - (TIER[b.id] || 3)).map(r => r.id);
  const srs = {}, learned = {}, met = {};
  ids.slice(0, 46).forEach((id, i) => {
    learned[id] = Date.now() - 864e6; met[id] = day - 20 + (i % 15);
    srs[id + ":a"] = { b: i < 24 ? 3 + (i % 3) : 1 + (i % 2), due: day + (i % 4 === 0 ? 0 : 2) };
  });
  const out = { "ra:srs": srs, "ra:learned": learned, "ra:journey": { v: 1, n: 3, met: met, miss: {}, ask: {}, days: {} }, "ra:welcomed": true, "ra:storyhint": true };
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, JSON.stringify(v)]));
}"""


# a stand-in for the device's speech (phase 4d): two English voices, a network one listed first and an installed one;
# it notes which voice spoke, and a network voice fails when the page is offline or when __netFails is set
FAKE_SPEECH = """(() => {
  const list = [{ name: 'Google US English', lang: 'en-US', localService: false, voiceURI: 'net', default: false },
                { name: 'Local English', lang: 'en-GB', localService: true, voiceURI: 'local', default: true }];
  window.__spoken = []; window.__netFails = false; window.__voices = null;
  class U { constructor(t) { this.text = t; this.voice = null; this.lang = ''; this.rate = 1; } }
  const synth = {
    getVoices: () => window.__voices || list,
    speak(u) { window.__spoken.push(u.voice ? u.voice.name : '(default)');
      setTimeout(() => { const net = u.voice && u.voice.localService === false;
        if (net && (!navigator.onLine || window.__netFails)) u.onerror && u.onerror({ error: 'network' }); else u.onend && u.onend({}); }, 10); },
    cancel() {}, pause() {}, resume() {}, speaking: false, pending: false, addEventListener() {}, removeEventListener() {}, onvoiceschanged: null };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = U;
})();"""


async def voice_offline(b, base):
    """the voice picks an installed voice without internet, tries once more when a voice fails, and says so when no
    English voice can speak (phase 4d)"""
    ctx, pg, t = await new_page(b, base, init=FAKE_SPEECH)
    if await pg.locator("[data-welcome]").count():
        await t.tap("[data-welcome]")
    await pg.evaluate("() => window.openRoleView('copy')"); await t.wait(400)
    if await t.visible("[data-coach]"):
        await t.tap("[data-coach]")
    say = pg.locator("#rview [data-say]").first
    spoken = "() => window.__spoken.slice()"

    async def tap_say():
        await say.click(); await t.wait(300)
        return await pg.evaluate(spoken)
    got = await tap_say()
    check("voice: with internet, the same voice as before (American English first)", got[-1:] == ["Google US English"], str(got))
    await ctx.set_offline(True)
    got = await tap_say()
    check("voice: without internet, an installed voice", got[-1:] == ["Local English"], str(got))
    await ctx.set_offline(False)
    await pg.evaluate("() => { window.__netFails = true; window.__spoken = []; }")
    got = await tap_say()
    check("voice: a voice that fails is tried once more with an installed one", got == ["Google US English", "Local English"], str(got))
    await pg.evaluate("() => { window.__netFails = false; window.__spoken = []; window.__voices = [speechSynthesis.getVoices()[0]]; }")
    await ctx.set_offline(True)
    got = await tap_say()
    msg = await t.text("#toast")
    check("voice: no installed English voice and no internet: a message instead of silence", got == [] and "אין במכשיר קול באנגלית" in msg, f"{got} {msg[:40]}")
    await pg.evaluate("() => { window.__voices = null; window.__spoken = []; }")
    await pg.evaluate("() => { const x = document.createElement('button'); x.dataset.gysay = 'Copywriter'; document.getElementById('gym').appendChild(x); x.click(); x.remove(); }")
    await t.wait(300)
    got = await pg.evaluate(spoken)
    check("voice: the arena speaks through the same voice, installed when offline", got == ["Local English"], str(got))
    check("voice: no page errors", not t.errors, " | ".join(t.errors[:2]))
    await ctx.close()


async def monthly_check(b, base):
    """the monthly check: locked, ready, put off, no hints, no feedback, score, back to 'recognises', resume, next month"""
    ctx, pg, t = await new_page(b, base)
    if await pg.locator("[data-welcome]").count():
        await t.tap("[data-welcome]")
    check("check: locked for a new user", await pg.evaluate("MCHECK.status()") == "locked" and "נפתחת אחרי" in await t.text("#mcCard"))
    seed = await pg.evaluate(DEMO)
    await ctx.close()

    when = datetime.datetime(2026, 12, 15, 10, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=2)))
    ctx, pg, t = await new_page(b, base, seed=seed, clock=when)
    check("check: ready once enough roles were met", await pg.evaluate("MCHECK.status()") == "ready")
    check("check: home shows the December banner", "הבדיקה של דצמבר מחכה" in await t.text(".mc-ban"))
    await t.tap('.mc-ban [data-mc="later"]')
    check("check: 'later' hides the banner for today", await pg.locator(".mc-ban").count() == 0)
    await t.tap('nav.ap-tabs button[data-tab="prac"]')
    await t.tap('#mcCard [data-mc="go"]')
    check("check: opens with 20 roles", await t.visible("#mc") and await t.text("#mc .mc-n") == "1 / 20")
    pick = """() => { const e = MCHECK.state().m['2026-12'], id = e.ids[e.ans.indexOf(null)], r = ROLES.find(x => x.id === id);
      return [id, r.does, r.he, r.en, __nameTiles(id).target.map(x => x.t), MASTERY.levelOf(id)]; }"""
    right, wrong_l2, feedback = 0, [], False
    for i in range(20):
        rid, does, he, en, target, lv = await pg.evaluate(pick)
        body = await t.text("#mc .mc-body")
        if i in (0, 7):
            await t.note_small()   # its tiles and buttons count for the touch and contrast checks of the tour
        if i == 0:
            check("check: an item shows only what the role does", await t.text("#mc .mc-does") == does and he not in body and en.split("·")[0].strip() not in body)
            check("check: no hint button", await pg.locator("#mc .gy-hint, #mc [data-hint]").count() == 0)
        if i < 6:
            for part in target:
                idx = await pg.evaluate("p => [...document.querySelectorAll('#mc [data-mct]')].findIndex(b => b.textContent === p && !b.disabled)", part)
                await pg.locator("#mc [data-mct]").nth(idx).click()
            await t.tap('#mc [data-mc="ok"]')
            right += 1
        else:
            if lv >= 2:
                wrong_l2.append(rid)
            await t.tap('#mc [data-mc="dunno"]')
        if i < 19 and ("✓" in await t.text("#mc .mc-body") or "✗" in await t.text("#mc .mc-body") or await pg.locator("#mc .gx-fb:not([hidden]), #mc .ok, #mc .no").count()):
            feedback = True
        if i == 2:   # leave in the middle and come back
            await t.tap("#mc .mc-x")
            await t.tap('nav.ap-tabs button[data-tab="home"]')
            check("check: half done, home says so", "באמצע" in await t.text(".mc-ban") or await pg.evaluate("MCHECK.status()") == "going")
            await t.tap('nav.ap-tabs button[data-tab="prac"]')
            await t.tap('#mcCard [data-mc="go"]')
            check("check: comes back at the next item", await t.text("#mc .mc-n") == "4 / 20")
    check("check: nothing says right or wrong before the end", not feedback)
    check("check: the score at the end", await t.text("#mc .mc-big b") == str(right) and await pg.locator("#mc .mc-list li").count() == 20)
    await t.note_small()
    TOUR_SMALL.update(t.small)
    low = sorted((r, w) for w, r in t.lowc.items())
    check("check: every text has enough contrast", not low, " | ".join(f"{r} {w}" for r, w in low[:6]))
    saved = json.loads(await pg.evaluate("() => localStorage.getItem('ra:check')"))
    m = saved.get("m", {}).get("2026-12", {})
    check("check: saved with its answers and when it ended", m.get("fin") and m.get("ans", []).count(1) == right and len(m.get("ids", [])) == 20)
    if wrong_l2:
        back = await pg.evaluate("ids => ids.map(id => [MASTERY.levelOf(id), JSON.parse(localStorage.getItem('ra:srs'))[id + ':a']])", wrong_l2)
        check("check: a recalled role that did not come goes back to 'recognises' and is due for review", all(l == 1 and c.get("en") == 0 for l, c in back), str(back[:2]))
    await t.tap('#mc [data-mc="close"]')
    check("check: the practice card shows the score", f"{right} מתוך 20" in await t.text("#mcCard"))
    await t.tap('nav.ap-tabs button[data-tab="home"]')
    check("check: no banner once it is done", await pg.locator(".mc-ban").count() == 0)
    check("check: no page errors", not t.errors, " | ".join(t.errors)[:300])
    kept = {k: v for k, v in (await pg.evaluate(LS_ALL)).items() if k.startswith("ra:")}
    await ctx.close()

    ctx, pg, t = await new_page(b, base, seed=kept, clock=datetime.datetime(2027, 1, 2, 10, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=2))))
    check("check: a new month brings a new check", await pg.evaluate("MCHECK.status()") == "ready" and "ינואר" in await t.text(".mc-ban"))
    await t.tap('nav.ap-tabs button[data-tab="prac"]')
    await t.tap('#mcCard [data-mc="hist"]')
    check("check: earlier results stay", "דצמבר" in await t.text("#mc .mc-end"))
    await t.tap('#mc [data-mc="close"]')
    await t.no_sideways("check")
    check("check: no page errors in the new month", not t.errors, " | ".join(t.errors)[:300])
    await ctx.close()


def keeps(old, new, path=""):
    """everything saved before is still there: object keys stay, lists do not get shorter (values may change)"""
    if isinstance(old, dict):
        if not isinstance(new, dict):
            return [path or "(top)"]
        out = []
        for k in old:
            out += [path + "/" + k] if k not in new else keeps(old[k], new[k], path + "/" + k)
        return out
    if isinstance(old, list):
        return [path] if not isinstance(new, list) or len(new) < len(old) else []
    return []


async def main():
    srv, base = await serve()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"), args=["--no-sandbox"])

            if MAKE:   # play the tour on a fixed past date and keep what it saved
                when = datetime.datetime(2026, 12, 1, 9, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=2)))
                ctx, pg, t = await new_page(b, base, clock=when)
                await tour(t)
                await t.wait(800)
                ls = {k: v for k, v in (await pg.evaluate(LS_ALL)).items() if k.startswith("ra:")}
                os.makedirs(os.path.dirname(os.path.abspath(MAKE)), exist_ok=True)
                with open(MAKE, "w", encoding="utf8") as f:
                    json.dump({"made": when.isoformat(), "site_version": open(os.path.join(SITE, "sw.js"), encoding="utf8").read().split('"')[1],
                               "keys": dict(sorted(ls.items()))}, f, ensure_ascii=False, indent=1)
                print("fixture written:", MAKE, len(ls), "keys")
                await ctx.close(); await b.close()
                return

            # --- 1. the full tour
            ctx, pg, t = await new_page(b, base)
            await tour(t)
            await t.wait(600)
            TOUR_SMALL.update(t.small)
            low = sorted((r, w) for w, r in t.lowc.items())
            check("tour: every text on screen has enough contrast (4.5:1, large text 3:1)", not low, " | ".join(f"{r} {w}" for r, w in low[:6]))
            sr = sorted(t.sr.values())
            json.dump(sr, open(os.environ["SR_DUMP"], "w"), ensure_ascii=False, indent=0) if os.environ.get("SR_DUMP") else None
            check("tour: a screen reader reads English in English, and every role control says its English name", not sr, " | ".join(sr[:6]))
            check("tour: no page errors", not t.errors, " | ".join(t.errors)[:400])
            check("tour: no console errors", not t.console, " | ".join(t.console)[:400])
            check("tour: every file the page asks for exists", not t.missing, " | ".join(t.missing)[:300])

            # --- 2. the storage contract
            ls = await pg.evaluate(LS_ALL)
            mine = {k[3:]: v for k, v in ls.items() if k.startswith("ra:")}
            unknown = sorted(set(mine) - KNOWN_KEYS)
            check("storage: every ra: key is a known one", not unknown, "new keys: " + ", ".join(unknown))
            bad = []
            for k, v in mine.items():
                if k in TEXT_KEYS:
                    continue
                try:
                    json.loads(v)
                except Exception:
                    bad.append(k)
            check("storage: every value is JSON (or a key kept as text)", not bad, ", ".join(bad))
            others = sorted(k for k in ls if not k.startswith("ra:") and not k.startswith("dg:"))
            check("storage: the tour writes nothing outside ra: (and DataGuard's dg:)", not others, ", ".join(others))
            await ctx.close()

            # --- 3. progress saved by earlier versions
            fixtures = sorted(glob.glob(os.path.join(HERE, "fixtures", "progress-*.json")))
            check("old progress: there is at least one fixture", len(fixtures) > 0)
            for fx in fixtures:
                name = os.path.basename(fx)
                with open(fx, encoding="utf8") as f:
                    seed = json.load(f)["keys"]
                ctx, pg, t = await new_page(b, base, seed=seed)
                check(f"{name}: the welcome card does not show again", await pg.locator("[data-welcome]").count() == 0)
                lv = await levels_on_home(t, name)
                check(f"{name}: levels come from the saved progress", lv[1][1] + lv[1][2] + lv[1][3] > 0, str(lv[1]))
                learned = json.loads(seed.get("ra:learned", "{}"))
                if learned:
                    rid = sorted(learned)[0]
                    check(f"{name}: a learned role still counts as learned", await pg.evaluate("id => isLearned(id)", rid), rid)
                if learned:
                    todo = await pg.evaluate("() => DAILY.info().review.todo")
                    check(f"{name}: roles met on an earlier day get review cards in the daily workout", todo > 0, f"{todo} cards")
                for tab in ["home", "bank", "prac"]:
                    await t.tap(f'nav.ap-tabs button[data-tab="{tab}"]')
                await open_more(t)
                await t.tap('.pm-sw button[data-pm="srs"]')
                await t.wait(600)
                now = await pg.evaluate(LS_ALL)
                lost = [k for k in seed if k not in now]
                check(f"{name}: every saved key is still there", not lost, ", ".join(lost))
                partly = []
                for k, v in seed.items():
                    if k in now and k[3:] not in TEXT_KEYS:
                        try:
                            gone = keeps(json.loads(v), json.loads(now[k]))
                        except Exception:
                            gone = ["(not JSON)"]
                        partly += [k + p for p in gone]
                check(f"{name}: nothing inside the saved values was lost", not partly, ", ".join(partly)[:300])
                check(f"{name}: no page errors", not t.errors, " | ".join(t.errors)[:300])
                await ctx.close()

            # --- 4. the monthly check
            await monthly_check(b, base)

            # --- 4b. the voice without internet
            await voice_offline(b, base)
            await b.close()

            # --- 5. touch targets seen in the tour: at least 44 by 44 (phase 4b; the card's progress bars: 44 tall)
            tiny = sorted(((s, w) for w, s in TOUR_SMALL.items()), key=lambda x: x[0])
            check("tour: every tap target is at least 44 by 44 pixels", not tiny, " | ".join(f"{s}px {w}" for s, w in tiny[:8]))
    finally:
        srv.terminate()
    print(("OK: " if not FAILS else "FAILED: ") + f"{PASSES[0]} passed, {len(FAILS)} failed")
    if FAILS:
        sys.exit(1)


TOUR_SMALL = {}

if __name__ == "__main__":
    asyncio.run(main())
