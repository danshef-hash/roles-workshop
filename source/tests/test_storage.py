#!/usr/bin/env python3
"""Browser checks for how Role Atlas keeps progress (v2026-12-09):
the move from the shared "promptlang:" prefix to "ra:", the second copy in IndexedDB, restores from it, the warning when
saving fails, backup files, transfer codes, and working offline.

Run from the repository root:  python3 source/tests/test_storage.py [site folder]   (default: the repository root)
Set CHROME_PATH to use an installed Chrome, for example CHROME_PATH=/usr/bin/google-chrome
Needs: pip install playwright (and a Chrome or Chromium)."""
import asyncio, base64, json, os, socket, subprocess, sys, tempfile, time
from playwright.async_api import async_playwright

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", ".."))
FAILS, PASSES = [], [0]


def check(name, ok, info=""):
    if ok: PASSES[0] += 1; print("ok   ", name, info if info else "")
    else: FAILS.append(name); print("FAIL ", name, info)


NOW = int(time.time() * 1000)
DAY = int((time.time() - time.timezone) // 86400)
OLD = {   # progress as the version before the move saved it
    "promptlang:learned": json.dumps({"copy": NOW, "content": NOW, "proof": NOW}),
    "promptlang:srs": json.dumps({"copy:a": {"b": 3, "d": DAY + 3, "r": 3}, "content:a": {"b": 1, "d": DAY, "r": 1}}),
    "promptlang:focus": json.dumps({"o": "all", "l": 2}),
    "promptlang:gym": json.dumps({"xp": 137, "r": {}, "days": {}, "best": {}, "day": {"d": 0, "xp": 0}, "n": {}}),
    "promptlang:journey": json.dumps({"v": 1, "n": 3, "met": {"copy": NOW}, "miss": {}, "ask": {}, "days": {}}),
    "promptlang:learn": json.dumps({"done": {"l1": NOW}, "lv": {}, "deep": []}),
    "promptlang:last": "copy",
    "promptlang:theme": json.dumps("dark"),
    "promptlang:done": json.dumps({"u-text-1": NOW}),   # Prompt Lingo's own key
    "plc:srs": json.dumps({"t1": {"b": 2}}),             # Prompt Lingo's course
}
APP_KEYS = [k for k in OLD if k.startswith("promptlang:") and k != "promptlang:done"]

IDB_READ = """() => new Promise(res => { try { const r = indexedDB.open('role-atlas'); r.onsuccess = () => { try {
  const q = r.result.transaction('copy').objectStore('copy').get('snap'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null);
} catch (e) { res(null); } }; r.onerror = () => res(null); } catch (e) { res(null); } })"""
LS_ALL = "() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }"
QUOTA = """(() => { const P = Storage.prototype, o = P.setItem, g = P.getItem;
  P.setItem = function (k, v) { if (this === localStorage && String(k).indexOf('ra:') === 0 && g.call(localStorage, 'test:fail') === '1')
    throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); return o.apply(this, arguments); }; })();"""


async def main():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    BASE = f"http://localhost:{PORT}"; URL = BASE + "/index.html"
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"), args=["--no-sandbox"])

            async def fresh(seed=None, init=None):
                ctx = await b.new_context(viewport={"width": 390, "height": 844}, has_touch=True)
                if init: await ctx.add_init_script(init)
                pg = await ctx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(BASE + "/manifest.webmanifest")      # same address, no scripts: a place to seed old progress
                if seed: await pg.evaluate("s => { for (const k in s) localStorage.setItem(k, s[k]); }", seed)
                await pg.goto(URL); await pg.wait_for_timeout(1500)
                return ctx, pg, errs

            async def settle(pg, ms=1500):
                await pg.wait_for_load_state("load"); await pg.wait_for_timeout(ms)

            async def cdp_storage(pg, op, key=None, value=None):
                """change localStorage from outside the page, the way the OS or a crash would (the app's code never sees it)"""
                c = await pg.context.new_cdp_session(pg)
                sid = {"securityOrigin": BASE, "isLocalStorage": True}
                if op == "clear": await c.send("DOMStorage.clear", {"storageId": sid})
                else: await c.send("DOMStorage.setDOMStorageItem", {"storageId": sid, "key": key, "value": value})
                await c.detach()

            # --- 1. the move from the shared prefix
            ctx, pg, errs = await fresh(OLD)
            ls = await pg.evaluate(LS_ALL)
            check("move: every progress key is copied to its own prefix", all(ls.get("ra:" + k[11:]) == OLD[k] for k in APP_KEYS),
                  str([k for k in APP_KEYS if ls.get("ra:" + k[11:]) != OLD[k]]))
            check("move: the old keys are left exactly as they were", all(ls.get(k) == v for k, v in OLD.items()))
            check("move: Prompt Lingo's own key is not copied", "ra:done" not in ls and "ra:plc:srs" not in ls)
            mig = json.loads(ls.get("ra:__mig") or "{}")
            check("move: done once, and marked", mig.get("from") == "promptlang:" and mig.get("n") == len(APP_KEYS), str(mig))
            check("move: the app shows the progress it had", await pg.evaluate("isLearned('copy') && isLearned('proof') && !isLearned('graphic')")
                  and "137" in await pg.locator("#home").inner_text())
            check("move: 'continue from the card' still points to the last role", await pg.locator('#home [data-open="copy"]').count() >= 1)

            # --- 2. Prompt Lingo writing its old keys no longer touches Role Atlas
            before_old = {k: v for k, v in (await pg.evaluate(LS_ALL)).items() if k.startswith("promptlang:")}
            await pg.evaluate("toggleLearned('graphic')"); await pg.wait_for_timeout(200)
            await pg.click('.ap-tabs [data-tab="bank"]'); await pg.wait_for_timeout(300)
            await pg.locator('#list [data-rid="photog"]').click(); await pg.wait_for_timeout(500)
            if await pg.locator("[data-coach]").is_visible(): await pg.locator("[data-coach]").click(); await pg.wait_for_timeout(200)
            await pg.locator(".rv-x").click(); await pg.wait_for_timeout(300)
            after_old = {k: v for k, v in (await pg.evaluate(LS_ALL)).items() if k.startswith("promptlang:")}
            check("prefix: Role Atlas no longer writes the old keys", before_old == after_old)
            await pg.evaluate("() => { localStorage.setItem('promptlang:last', 'u-img-3'); localStorage.setItem('promptlang:learned', '{}'); }")
            await pg.reload(); await settle(pg)
            check("prefix: Prompt Lingo's writes do not change Role Atlas", await pg.evaluate("isLearned('copy') && isLearned('graphic')")
                  and await pg.locator('#home [data-open="photog"]').count() >= 1)
            ls2 = await pg.evaluate(LS_ALL)
            check("move: does not run again", ls2.get("ra:learned") != "{}" and json.loads(ls2["ra:__mig"]) == mig)

            # --- 3. the second copy stays in step
            await pg.evaluate("toggleLearned('illus')"); await pg.wait_for_timeout(700)
            snap = await pg.evaluate(IDB_READ); ls3 = await pg.evaluate(LS_ALL)
            check("copy: every write reaches the second copy", snap and "illus" in json.loads(snap["keys"]["ra:learned"])
                  and all(snap["keys"].get(k) == v for k, v in ls3.items() if k.startswith("ra:") and k != "ra:__t"))
            check("copy: both copies carry the same time", snap and str(snap["t"]) == ls3.get("ra:__t"), f'{snap and snap["t"]} {ls3.get("ra:__t")}')

            # --- 4. localStorage wiped: everything comes back from the second copy, with one reload
            navs = []
            pg.on("framenavigated", lambda f: navs.append(f.url) if f == pg.main_frame else None)
            await cdp_storage(pg, "clear")
            await pg.reload(); await settle(pg, 2500)
            check("restore: a wiped localStorage comes back from the second copy", await pg.evaluate("isLearned('copy') && isLearned('illus')")
                  and "137" in await pg.locator("#home").inner_text())
            check("restore: one extra reload, no loop", len(navs) == 2, str(len(navs)))
            check("restore: a message says so", await pg.locator("#raOk").count() == 1 and await pg.locator("#raOk").is_visible())

            # --- 5. a damaged key is repaired from the copy
            good = (await pg.evaluate(LS_ALL))["ra:srs"]
            await cdp_storage(pg, "set", "ra:srs", "{broken")
            await pg.evaluate("sessionStorage.clear()")
            await pg.reload(); await settle(pg, 2500)
            check("restore: a damaged key is repaired from the second copy", (await pg.evaluate(LS_ALL)).get("ra:srs") == good)
            check("no page errors (move, copy, restores)", not errs, "; ".join(errs[:3]))
            await ctx.close()

            # --- 6. saving fails: a warning that stays, the copy keeps saving, and the next open restores
            ctx, pg, errs = await fresh(OLD, init=QUOTA)
            await pg.wait_for_timeout(500)
            await pg.evaluate("localStorage.setItem('test:fail', '1')")
            await pg.evaluate("toggleLearned('director')"); await pg.wait_for_timeout(700)
            check("full: a warning appears and stays", await pg.locator("#raWarn").is_visible() and "השמירה הרגילה" in await pg.locator("#raWarn").inner_text())
            ls = await pg.evaluate(LS_ALL); snap = await pg.evaluate(IDB_READ)
            check("full: the change is not in localStorage, but is in the second copy", "director" not in ls["ra:learned"]
                  and snap and "director" in snap["keys"]["ra:learned"])
            check("full: the warning has a backup button", await pg.locator("#raWarn [data-dgopen]").count() == 1)
            await pg.evaluate("localStorage.setItem('test:fail', '0')")
            await pg.reload(); await settle(pg, 2500)
            check("full: the next open brings the change back", await pg.evaluate("isLearned('director') && isLearned('copy')"))
            check("no page errors (full storage)", not errs, "; ".join(errs[:3]))
            await ctx.close()

            # --- 7. backup files: an old-format file restores into this app only; new files carry the new keys
            ctx, pg, errs = await fresh(OLD)
            await pg.evaluate("localStorage.setItem('mg1', 'MIND-GAUGE-STATE')")
            old_file = {"app": "danshef-apps-backup", "v": 1, "created": "2026-12-01T10:00:00.000Z", "origin": BASE, "from": "x", "keys": {
                "promptlang:learned": json.dumps({"editor": NOW, "colorist": NOW}), "promptlang:gym": json.dumps({"xp": 555}),
                "promptlang:done": json.dumps({"OTHER": 1}), "mg1": "OLD-MIND-GAUGE"}}
            tmp = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False); json.dump(old_file, tmp); tmp.close()
            await pg.evaluate("DG.open()"); await pg.wait_for_timeout(300)
            await pg.locator('[data-dg="file"]').set_input_files(tmp.name); await pg.wait_for_timeout(500)
            btn = pg.locator('[data-dg="restore-app"]')
            check("file: an old file is recognised as having this app's data", await btn.count() == 1)
            if await btn.count():
                await btn.click(); await pg.wait_for_timeout(150); await pg.locator('[data-dg="restore-app"]').click()
                await pg.wait_for_timeout(1200); await settle(pg, 2500)
                ls = await pg.evaluate(LS_ALL)
                check("file: restoring only this app maps the old keys", await pg.evaluate("isLearned('editor') && isLearned('colorist') && !isLearned('copy')")
                      and json.loads(ls["ra:gym"]).get("xp") == 555)
                check("file: other apps are left alone", ls.get("mg1") == "MIND-GAUGE-STATE" and ls.get("promptlang:done") == OLD["promptlang:done"])
            txt = await pg.evaluate("(() => { let t = null; const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(x => window.__bk = x); return o.call(URL, b); }; DG.open(); document.querySelector('[data-dg=\"dl\"]').click(); return 1; })()")
            await pg.wait_for_timeout(600)
            bk = json.loads(await pg.evaluate("window.__bk") or "{}")
            check("file: a new backup carries the new keys", "ra:learned" in bk.get("keys", {}) and "ra:gym" in bk.get("keys", {}))
            check("no page errors (files)", not errs, "; ".join(errs[:3]))
            await ctx.close()

            # --- 8. transfer codes: one code, readable by the version from before the move; old codes still load
            ctx, pg, errs = await fresh(OLD)
            code = await pg.evaluate("RAX.code()")
            data = json.loads(base64.b64decode(code[4:]).decode("utf-8"))
            check("code: uses the old key names, so the copy inside Claude can read it", code.startswith("RW1:") and data.get("promptlang:learned") == OLD["promptlang:learned"]
                  and not any(k.startswith("ra:") for k in data) and "promptlang:theme" not in data)
            await ctx.close()
            ctx, pg, errs = await fresh()
            await pg.locator("#home details.hm-bk summary").click(); await pg.wait_for_timeout(200)
            await pg.locator("#bkIn").fill(code); await pg.locator('#home [data-bk="in"]').click()
            await pg.wait_for_timeout(1200); await settle(pg)
            check("code: pasting it in a fresh install restores the progress", await pg.evaluate("isLearned('copy') && isLearned('proof')") and "137" in await pg.locator("#home").inner_text())
            r1 = "ROLES1:" + base64.b64encode(json.dumps({"learned": json.dumps({"gaffer": NOW})}).encode()).decode()
            res = await pg.evaluate("c => RAX.load(c)", r1)
            check("code: an old ROLES1 code still loads", res.get("ok") and "gaffer" in (await pg.evaluate(LS_ALL)).get("ra:learned", ""))
            res = await pg.evaluate("RAX.load('RW1:@@@')")
            check("code: a broken code is refused with a message", not res.get("ok") and res.get("msg"))
            check("no page errors (codes)", not errs, "; ".join(errs[:3]))
            await ctx.close()

            # --- 9. a fresh install, and working offline
            ctx, pg, errs = await fresh()
            ls = await pg.evaluate(LS_ALL)
            check("fresh: no old keys, marked as moved with nothing to move", json.loads(ls.get("ra:__mig", "{}")).get("n") == 0 and not any(k.startswith("promptlang:") for k in ls))
            await pg.wait_for_timeout(800)
            check("fresh: the second copy exists", (await pg.evaluate(IDB_READ)) is not None)
            await pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); await pg.wait_for_timeout(1500)
            await ctx.set_offline(True); await pg.reload(); await settle(pg)
            check("offline: the app opens without internet", await pg.locator(".ap-tabs").is_visible() and await pg.locator("#home").inner_text() != "")
            check("no page errors (fresh, offline)", not errs, "; ".join(errs[:3]))
            await ctx.close()
            await b.close()
    finally:
        srv.terminate()
    print(("OK: " if not FAILS else "FAILED: ") + f"{PASSES[0]} passed, {len(FAILS)} failed")
    sys.exit(1 if FAILS else 0)

asyncio.run(main())
