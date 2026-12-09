#!/usr/bin/env python3
"""Compare how two builds of Role Atlas behave, for changes that should not change behaviour (splitting files,
formatting, renaming, moving data around).

    python3 source/tools/compare.py OLD_SITE NEW_SITE

OLD_SITE and NEW_SITE are folders with index.html, for example a copy of the published site from before the change
and source/dist. Both are played through the same tour as source/tests/test_smoke.py, in a fresh phone-sized browser,
with Math.random seeded and the page's clock and timers faked (time moves only between steps, by the same amount in
both builds), and with reduced motion (the app then skips its animations, which run on the screen's own clock), so the
same build gives the same page every time, however fast it runs. After every step the
page and the saved progress are recorded, and at the end the app's data (ROLES, TEAMS and the rest) as loaded in the
browser. Every step must match (the page is compared without its <script> and <style> text, which is the code). On a difference it prints the first step that differs and the text around it.
Exits with code 1 if anything differs. Set CHROME_PATH to use an installed Chrome.

    python3 source/tools/compare.py OLD_SITE NEW_SITE --styles

also records, at every step, the computed colours of every element on the page and of its ::before and ::after
(colour, background, borders, shadows, opacity and the rest in STYLE_PROPS), so a change to the CSS that should not
change how anything looks can be checked the same way (phase 4a: removing the unused light theme)."""
import asyncio, datetime, hashlib, json, os, socket, subprocess, sys, time, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tests"))
STYLES = "--styles" in sys.argv
sys.argv = [sys.argv[0]] + [a for a in sys.argv[1:] if a != "--styles"]
import test_smoke as T   # noqa: E402  (the tour and its helpers)
from playwright.async_api import async_playwright   # noqa: E402

# Arena modes that run on a real-time clock: what they show depends on timing, so they are left out. The radio moves to
# its next line when the speech ends, and speech ends on the computer's own clock, not the page's faked one.
TIMED = ("radio",)
INFO = []
SEED = """(() => { let s = 20261209; Math.random = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x80000000; }; })();"""
WHEN = datetime.datetime(2026, 12, 9, 9, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=2)))
SNAP = """() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); }
  const page = document.body.cloneNode(true); page.querySelectorAll('script, style').forEach(e => e.remove());   // the page, not the code
  return [page.innerHTML, JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]))]; }"""
DATA = """() => JSON.stringify(['FAMS', 'ROLES', 'RTASK', 'STAGES', 'STAGE_ORDER', 'ROLEMETA', 'EDITZOOM', 'COMPARE', 'SENTSTEPS', 'TIER', 'OUTS',
  'OUT_ORDER', 'LEVELS', 'TIERNAME', 'FOCUS', 'ALT', 'ABBR', 'ROLEX_RAW', 'EMPH', 'TEAMS', 'LESSONS', 'DOMAINS', 'PROC_RAW', 'WW', 'DL', '__LEARN']
  .map(k => [k, window[k] === undefined ? null : window[k]]))"""

STYLE_PROPS = ["color", "background-color", "background-image", "border-top-color", "border-right-color", "border-bottom-color",
               "border-left-color", "box-shadow", "text-shadow", "outline-color", "opacity", "fill", "stroke", "caret-color",
               "accent-color", "color-scheme", "text-decoration-color", "filter", "backdrop-filter"]
STYLESNAP = """props => { const out = [];
  const one = (s) => props.map(p => s.getPropertyValue(p)).join('|');
  document.querySelectorAll('html, body, body *').forEach(e => {
    out.push(e.tagName + (e.id ? '#' + e.id : '') + ':' + one(getComputedStyle(e)));
    for (const ps of ['::before', '::after']) { const s = getComputedStyle(e, ps); if (s.content && s.content !== 'none') out.push(ps + ':' + one(s)); }
  });
  return out.join('\\n'); }"""


class Recorder(T.Tour):
    def __init__(self, pg):
        super().__init__(pg)
        self.snaps, self.last = [], "start"

    async def tap(self, sel, timeout=4000):
        self.last = "tap " + sel
        await super().tap(sel, timeout)

    async def wait(self, ms=220):
        # page timers move only here, by the same amount in both builds; at least 400 ms, longer than the app's short
        # closing timers (a sheet hides 230 ms after it closes), since a tap that waits for one gets no time otherwise
        await self.pg.clock.run_for(max(ms, 400))
        await self.pg.wait_for_timeout(40)
        html, ls = await self.pg.evaluate(SNAP)
        if STYLES:
            html += "\n<!-- computed styles -->\n" + await self.pg.evaluate(STYLESNAP, STYLE_PROPS)
        self.snaps.append((self.last, hashlib.sha1((html + ls).encode()).hexdigest(), zlib.compress(html.encode()), ls))


async def run(b, site):
    s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"], cwd=site,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    results = []
    T.check = lambda name, ok, info="": results.append((name, bool(ok))) or (None if ok else INFO.append(name + ": " + str(info)))
    try:
        # reduced motion: the app then skips its real-time animations (Web Animations run on the screen's clock, not the page's)
        ctx = await b.new_context(viewport={"width": T.W, "height": T.H}, has_touch=True, reduced_motion="reduce")
        await ctx.add_init_script(SEED)
        pg = await ctx.new_page()
        await pg.clock.install(time=WHEN - datetime.timedelta(seconds=10))   # fake timers: what a page timer does
        await pg.clock.pause_at(WHEN)                                          # cannot depend on how fast a build runs
        t = Recorder(pg)
        await pg.goto(f"http://localhost:{port}/index.html")
        await pg.clock.run_for(1500)
        await pg.wait_for_timeout(300)
        data0 = await pg.evaluate(DATA)
        await T.tour(t, skip=TIMED)
        await t.wait(600)
        await ctx.close()
        return t.snaps, data0, results, t.errors
    finally:
        srv.terminate()


def around(a, b):
    i = next((k for k in range(min(len(a), len(b))) if a[k] != b[k]), min(len(a), len(b)))
    return a[max(0, i - 120): i + 160], b[max(0, i - 120): i + 160]


async def main():
    if len(sys.argv) < 3 or not all(os.path.isfile(os.path.join(d, "index.html")) for d in sys.argv[1:3]):
        sys.exit(__doc__)
    old, new = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"), args=["--no-sandbox"])
        A = await run(b, old)
        B = await run(b, new)
        await b.close()
    (sa, da, ra, ea), (sb, db, rb, eb) = A, B
    same = True
    print(f"steps: {len(sa)} and {len(sb)}")
    if da != db:
        same = False
        x, y = around(da, db)
        print("DIFFERENT data as loaded in the browser\n  old: " + x + "\n  new: " + y)
    else:
        print(f"data as loaded in the browser: identical ({len(da)} characters of JSON)")
    for i, (x, y) in enumerate(zip(sa, sb)):
        if x[1] != y[1]:
            same = False
            print(f"DIFFERENT page at step {i + 1} (after: {x[0]} / {y[0]})")
            if x[3] != y[3]:
                print("  saved progress differs:\n  old: " + x[3][:400] + "\n  new: " + y[3][:400])
            else:
                h1, h2 = around(zlib.decompress(x[2]).decode(), zlib.decompress(y[2]).decode())
                print("  old: " + h1 + "\n  new: " + h2)
            break
    else:
        if len(sa) != len(sb):
            same = False
            print("DIFFERENT number of steps")
        else:
            print(f"every step: identical page and identical saved progress ({len(sa)} steps)")
    if ra != rb:
        same = False
        print("DIFFERENT results of the tour's checks:", [r for r in ra if r not in rb][:5], [r for r in rb if r not in ra][:5])
    else:
        print(f"the tour's {len(ra)} checks: same results ({sum(1 for _, ok in ra if ok)} passed in both)")
        both = [n for n, ok in ra if not ok]
        if both:
            print("  failed in both (the tour runs on a frozen clock here, so a check that needs time to pass can fail):", "; ".join(both)[:300])
            print("  " + " | ".join(INFO[:2])[:400])
    if ea or eb:
        print("page errors:", ea[:3], eb[:3])
    print("SAME BEHAVIOUR" if same else "BEHAVIOUR DIFFERS")
    sys.exit(0 if same else 1)


if __name__ == "__main__":
    asyncio.run(main())
