#!/usr/bin/env python3
"""Build Role Atlas (סדנת התפקידים) from source/src into source/dist: one self-contained index.html, sw.js and the
manifest, plus the static files the site needs (icons, .nojekyll), so source/dist is a complete copy of the site.

    python3 source/build.py             build into source/dist
    python3 source/build.py --publish   build, then copy the built files to the repository root (what GitHub Pages serves)

No dependencies beyond Python 3. The build only joins files, each after a /* src/name */ comment: it never minifies
or rewrites code, so what runs on the phone is the source as written."""
import base64, os, re, shutil, sys

ROOT = os.path.dirname(os.path.abspath(__file__))   # source/
REPO = os.path.dirname(ROOT)
SRC = os.path.join(ROOT, "src")
DIST = os.path.join(ROOT, "dist")

# Bump on every release that changes a published file (index.html, sw.js or the manifest). The phone downloads the
# new version only when this value changes. Format: roles-YYYY-MM-DD plus a letter for more releases on the same day.
VERSION = "roles-2026-12-09p"

# Each {{slot}} in shell.html is filled with these files, joined in this order. The order matters: the files run as
# one script per slot, top to bottom, and later files use what earlier ones define.
SLOTS = {
    "guard": ["guard.js"],              # first script in <head>: wraps localStorage before anything else runs
    "guard_css": ["guard.css"],         # the banner the guard shows when saving fails or progress was restored
    "style": ["@fonts", "style.css", "levels.css", "names.css", "daily.css", "check.css", "studio.css"],   # @fonts = the @font-face rules built from FONTS below
    "gym_css": ["gym.css"],             # English arena
    "dark_css": ["dark.css"],           # dark palette (the only theme)
    "learn_css": ["learn.css"],         # foundations and hats map
    "journey_css": ["journey.css"],     # role journey
    "touch_css": ["touch.css"],         # touch targets of 44px: after every other style, so it wins (phase 4b)
    "main": ["voice.js", 
        "data_roles.js",        # FAMS (the 9 families) and the first 104 roles: names, what they do, standards, when, not
        "data_meta.js",         # STAGES, ROLEMETA (icon and stage per role), edit examples, TIER, OUTS, FOCUS
        "focus.js",             # helpers for the focus filter (tierOf, inFocus, setFocus ...)
        "data_names.js",        # ALT (other Hebrew names) and ABBR (abbreviations)
        "data_card.js",         # ROLEX_RAW: questions, output, terms, before/after roles, default output; highlight helpers
        "learned.js",           # the "learned" marks
        "data_card_more.js",    # RX8: task examples, situations, comparisons, English words, sentences, English fields
        "data_teams.js",        # TEAMS and RX10 (one-line anchor and before/after example per role)
        "data_lessons_map.js",  # LESSONS (the 7 principles), DOMAINS (the map), PROC_RAW (work steps per role)
        "data_roles_more1.js",  # +17 roles, with their steps, tiers and map places
        "data_roles_more2.js",  # +7 roles and +4 teams
        "data_link.js",         # links each role to its work steps and map domain
        "data_words.js", "data_px_en.js",        # WW and DL: word and sentence exercises
        "mastery.js",           # MASTERY: one level per role (new, recognises, recalls in English, uses), from saved progress
        "app.js",               # the app: home, bank, find, studio, practice, role card, daily review
    ],
    "gym": ["gym.js"],                  # English arena
    "learn": ["learn.js"],              # foundations (8 lessons) and the hats map (12 areas)
    "journey": ["journey.js", "daily.js", "check.js"],   # role journey; the daily workout; the monthly check
    "lang": ["lang.js"],                # marks English text lang="en" as it appears, for screen readers (phase 4c)
    "sw_register": ["sw-register.js"],  # registers sw.js for offline use
    "dataguard_css": ["dataguard.css"],
    "dataguard": ["dataguard.js"],      # DataGuard: the same file as in the other apps on this address (backup to a file)
}

# Embedded fonts, in this order: (file in src/fonts, family, weight, unicode range)
HEB = "U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F"
LAT = ("U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,"
       "U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD")
FONTS = [
    ("karantina-700-hebrew.woff2", "Karantina", 700, HEB),
    ("karantina-700-latin.woff2", "Karantina", 700, LAT),
    ("plex-hebrew-400-hebrew.woff2", "Plex Hebrew", 400, HEB),
    ("plex-hebrew-400-latin.woff2", "Plex Hebrew", 400, LAT),
    ("plex-hebrew-600-hebrew.woff2", "Plex Hebrew", 600, HEB),
    ("plex-hebrew-600-latin.woff2", "Plex Hebrew", 600, LAT),
    ("plex-hebrew-700-hebrew.woff2", "Plex Hebrew", 700, HEB),
    ("plex-hebrew-700-latin.woff2", "Plex Hebrew", 700, LAT),
    ("plex-mono-500-latin.woff2", "Plex Mono", 500, LAT),
    ("plex-mono-600-latin.woff2", "Plex Mono", 600, LAT),
]

PUBLISHED = ["index.html", "sw.js", "manifest.webmanifest"]                 # built here, copied to the root by --publish
STATIC = ["icon-192.png", "icon-512.png", "icon-maskable.png", ".nojekyll"]  # kept at the root, copied into dist

SW = """/* סדנת התפקידים: offline cache. Built by source/build.py: change VERSION there, on every release. */
const VERSION = "@VERSION@";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === "navigate";
  e.respondWith(caches.open(VERSION).then(async c => {
    const key = isPage ? "./index.html" : req;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (await c.match("./index.html")) || Response.error();
  }));
});
"""


def fail(msg):
    sys.exit("build failed: " + msg)


def read(name):
    p = os.path.join(SRC, name)
    if not os.path.isfile(p):
        fail("missing source file " + name)
    with open(p, encoding="utf8", newline="") as f:
        return f.read()


def font_faces():
    out = "/* src/fonts: the embedded fonts, from FONTS in build.py */\n"
    for file, family, weight, rng in FONTS:
        p = os.path.join(SRC, "fonts", file)
        if not os.path.isfile(p):
            fail("missing font " + file)
        with open(p, "rb") as f:
            b64 = base64.b64encode(f.read()).decode()
        out += (f"@font-face{{font-family:'{family}';font-style:normal;font-weight:{weight};font-display:swap;"
                f"src:url(data:font/woff2;base64,{b64}) format('woff2');unicode-range:{rng}}}\n")
    return out


def slot_text(name, tag):
    """the files of one slot, each after a comment with its name, so the page shows where every part comes from"""
    parts = []
    for f in SLOTS[name]:
        if f == "@fonts":
            parts.append(font_faces())
            continue
        want = ".js" if tag == "script" else ".css"
        if not f.endswith(want):
            fail(f"{f} is in the {tag} slot {name}")
        text = read(f)
        # text that would end the <script> or <style> element early and break the page
        if re.search(r"</%s" % tag, text, re.I) or (tag == "script" and "<!--" in text):
            fail(f"{f} contains </{tag} or <!--, which would break the page")
        if not text.endswith("\n"):
            text += "\n"
        parts.append(f"/* src/{f} */\n" + text)
    return "\n" + "".join(parts)


def build_html():
    shell = read("shell.html")
    found = re.findall(r"<(script|style)>\{\{(\w+)\}\}</\1>", shell)
    names = [n for _, n in found]
    if sorted(names) != sorted(SLOTS) or len(set(names)) != len(names):
        fail("the {{slots}} in shell.html do not match SLOTS in build.py")
    if len(re.findall(r"\{\{", shell)) != len(found):
        fail("shell.html has a {{slot}} outside a <script> or <style> element")
    return re.sub(r"<(script|style)>\{\{(\w+)\}\}</\1>",
                  lambda m: "<%s>%s</%s>" % (m.group(1), slot_text(m.group(2), m.group(1)), m.group(1)), shell)


def check_unused():
    used = {"shell.html", "manifest.webmanifest"} | {f for fs in SLOTS.values() for f in fs}
    extra = sorted(n for n in os.listdir(SRC) if os.path.isfile(os.path.join(SRC, n)) and n not in used)
    if extra:
        fail("files in source/src that the build does not use: " + ", ".join(extra))
    fonts = {f for f, *_ in FONTS}
    extra = sorted(n for n in os.listdir(os.path.join(SRC, "fonts")) if n not in fonts)
    if extra:
        fail("fonts in source/src/fonts that the build does not use: " + ", ".join(extra))


def write(name, text):
    with open(os.path.join(DIST, name), "w", encoding="utf8", newline="") as f:
        f.write(text)


def main():
    if not re.fullmatch(r"roles-\d{4}-\d{2}-\d{2}[a-z]", VERSION):
        fail("VERSION should look like roles-2026-12-09a")
    check_unused()
    os.makedirs(DIST, exist_ok=True)
    html = build_html()
    write("index.html", html)
    write("sw.js", SW.replace("@VERSION@", VERSION))
    write("manifest.webmanifest", read("manifest.webmanifest"))
    for name in STATIC:
        shutil.copyfile(os.path.join(REPO, name), os.path.join(DIST, name))
    print("built source/dist: index.html", len(html.encode()), "bytes, VERSION", VERSION)
    if "--publish" in sys.argv:
        for name in PUBLISHED:
            shutil.copyfile(os.path.join(DIST, name), os.path.join(REPO, name))
        print("published to the repository root:", ", ".join(PUBLISHED))


if __name__ == "__main__":
    main()
