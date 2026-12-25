"""End-to-end test for Unisverse.

Starts a local server for the project, then drives headless Chromium through every
section, button and game at 9 screen sizes (phones, tablet, laptops, 1080p, 1440p, dark mode).
It also checks for console errors, Content Security Policy violations, sideways scrolling,
third-party requests and hostile gift links.

Run from the project folder:
    py tests/e2e_test.py
Screenshots are written to tests/screenshots/ (ignored by git).
Needs: pip install playwright && py -m playwright install chromium
"""
import sys, time, threading, functools, pathlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "tests" / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_address[1]}/"
results = []

def check(name, cond, extra=""):
    results.append((name, bool(cond), extra))

def run(p, label, viewport, mobile=False, dark=False):
    br = p.chromium.launch()
    ctx = br.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile, device_scale_factor=1,
                        color_scheme="dark" if dark else "light")
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=URL.rstrip("/"))
    pg = ctx.new_page()
    errors = []
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    reqs = []
    pg.on("request", lambda r: reqs.append(r.url))
    pg.goto(URL, wait_until="networkidle")
    time.sleep(1.2)
    pg.screenshot(path=f"{OUT}/{label}-hero.png")
    # horizontal overflow
    ow = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check(f"{label}: no sideways scroll", ow <= 0, f"overflow={ow}")

    if label == "desktop":
        # Enter
        pg.click("#enter-btn"); time.sleep(1)
        check("enter scrolls", pg.evaluate("scrollY") > 300)
        # Thoughts
        t0 = pg.text_content("#thought-text")
        seen = {t0}
        for _ in range(10):
            pg.click("#thought-btn"); seen.add(pg.text_content("#thought-text"))
        check("thoughts change & no repeats in 11", len(seen) == 11, str(len(seen)))
        # Smile
        pg.click("#smile-btn"); time.sleep(0.7)
        check("smile ticket out", "out" in pg.get_attribute("#ticket", "class"))
        check("smile count", pg.text_content("#smile-count") == "1")
        # Garden
        pg.locator(".flower").nth(0).scroll_into_view_if_needed()
        pg.locator(".flower").nth(3).click()
        check("flower note", pg.text_content("#note-name") == "Sunflower", pg.text_content("#note-name"))
        pg.click("#note-collect"); time.sleep(0.8); pg.locator(".flower").nth(5).click(); pg.click("#note-collect"); time.sleep(0.8)
        check("bouquet 2", pg.text_content("#bouquet-count") == "2 / 12" and pg.locator("#bouquet-flowers .mini").count() == 2, pg.text_content("#bouquet-count"))
        pg.click("#note-send"); time.sleep(0.3)
        check("share panel opens for flower", pg.evaluate("document.querySelector('#share-dlg').open"))
        link = pg.input_value("#share-link")
        check("flower gift link", "?flower=lavender&note=" in link, link)
        pg.fill("#share-from", "Sita")
        link = pg.input_value("#share-link")
        check("name in link", link.endswith("&from=Sita"), link)
        check("message signed", "With love, Sita" in pg.text_content("#share-msg"))
        check("whatsapp href", pg.get_attribute("#share-wa", "href").startswith("https://wa.me/?text="))
        pg.click("#share-copy-link"); time.sleep(0.3)
        clip = pg.evaluate("navigator.clipboard.readText()").replace("\r\n", "\n")
        check("copy link copies only the link", clip == link, clip)
        pg.click("#share-copy-msg"); time.sleep(0.3)
        clip = pg.evaluate("navigator.clipboard.readText()").replace("\r\n", "\n")
        check("copy message has text then link on own line", clip.endswith("\n\n" + link) and "lavender" in clip, clip[:120])
        check("sent count", pg.text_content("#sent-count") == "1", pg.text_content("#sent-count"))
        pg.screenshot(path=f"{OUT}/desktop-share-flower.png")
        pg.click("#share-close")
        pg.click("#bouquet-share"); time.sleep(0.3)
        blink = pg.input_value("#share-link")
        check("bouquet gift link", "?bouquet=sunflower.lavender&from=Sita" in blink, blink)
        pg.screenshot(path=f"{OUT}/desktop-share-bouquet.png")
        pg.click("#share-close")
        # Open the gift links as a friend would
        friend = ctx.new_page(); ferr = []
        friend.on("pageerror", lambda e: ferr.append(str(e)))
        friend.goto(link, wait_until="networkidle"); time.sleep(0.8)
        check("friend sees flower", friend.evaluate("document.querySelector('#received').open") and friend.text_content("#received-title") == "A little lavender for you", friend.text_content("#received-title"))
        check("friend sees sender", friend.text_content("#received-from") == "Sita sent you" and friend.is_visible("#from-ribbon"))
        friend.screenshot(path=f"{OUT}/friend-flower.png")
        friend.goto(blink, wait_until="networkidle"); time.sleep(0.8)
        check("friend sees bouquet", friend.locator("#received-art .mini").count() == 2 and "2 flowers" in friend.text_content("#received-title"), friend.text_content("#received-title"))
        friend.screenshot(path=f"{OUT}/friend-bouquet.png")
        friend.click("#received-back"); time.sleep(1)
        check("send one back closes and goes to garden", not friend.evaluate("document.querySelector('#received').open"))
        friend.goto(URL + "?flower=__proto__&bouquet=toString.constructor.__proto__&note=-99", wait_until="networkidle"); time.sleep(0.5)
        check("object-key gift links ignored", not friend.evaluate("document.querySelector('#received').open"))
        friend.goto(URL + "?flower=<script>&bouquet=x.y&from=%3Cb%3Ehi%3C/b%3E", wait_until="networkidle"); time.sleep(0.5)
        check("bad gift links are ignored safely", not friend.evaluate("document.querySelector('#received').open") and "<b>" not in friend.inner_html("#from-ribbon"), friend.inner_html("#from-ribbon"))
        check("friend page no errors", not ferr, str(ferr))
        friend.close()
        pg.click("#bouquet-clear")
        check("bouquet cleared", pg.text_content("#bouquet-count") == "0 / 12")
        # Cards
        pg.locator("#cards").scroll_into_view_if_needed()
        sl0 = pg.eval_on_selector("#cards", "e=>e.scrollLeft")
        pg.click("#cards-next"); time.sleep(0.8)
        sl1 = pg.eval_on_selector("#cards", "e=>e.scrollLeft")
        check("cards next scrolls", sl1 > sl0, f"{sl0}->{sl1}")
        pg.click("#cards-prev"); time.sleep(0.8)
        check("cards prev scrolls", pg.eval_on_selector("#cards", "e=>e.scrollLeft") < sl1)
        # Gifts
        gifts = pg.locator(".gift")
        for i in range(gifts.count()):
            gifts.nth(i).click()
        time.sleep(0.7)
        check("all gifts open", pg.locator(".gift.open").count() == 6)
        check("gift msgs", all(pg.locator(".gift-msg").nth(i).text_content() for i in range(6)))
        pg.screenshot(path=f"{OUT}/desktop-gifts.png")
        pg.locator(".rewrap").first.click()
        check("rewrap", pg.locator(".gift.open").count() == 5)
        # Surprise
        pg.click("#surprise-btn"); time.sleep(1.2)
        check("surprise open", pg.evaluate("document.querySelector('#surprise').open"))
        s1 = pg.text_content("#surprise-text")
        pg.screenshot(path=f"{OUT}/desktop-surprise.png")
        pg.click("#surprise-again")
        check("surprise again changes", pg.text_content("#surprise-text") != s1)
        pg.click("#surprise-close")
        check("surprise closed", not pg.evaluate("document.querySelector('#surprise').open"))
        # Games: memory - solve
        pg.locator("#games").scroll_into_view_if_needed()
        deck = pg.evaluate("[...document.querySelectorAll('#g-memory .mc-front')].map(e=>e.textContent)")
        pairs = {}
        for i, e in enumerate(deck): pairs.setdefault(e, []).append(i)
        # one mismatch first
        a, b = list(pairs.values())[0][0], list(pairs.values())[1][0]
        pg.locator(".mcard").nth(a).click(); pg.locator(".mcard").nth(b).click(); time.sleep(1.0)
        check("mismatch flips back", pg.locator(".mcard.up").count() == 0)
        for e, (i, j) in pairs.items():
            pg.locator(".mcard").nth(i).click(); pg.locator(".mcard").nth(j).click(); time.sleep(0.05)
        time.sleep(0.6)
        check("memory win", "matched them all" in pg.text_content("#g-memory .game-status"), pg.text_content("#g-memory .game-status"))
        check("memory best", "moves" in pg.text_content("#g-memory [data-best]"))
        pg.screenshot(path=f"{OUT}/desktop-memory.png")
        pg.click("#g-memory [data-replay]")
        check("memory replay", pg.locator(".mcard.matched").count() == 0)
        # Emoji
        pg.click("#t-emoji")
        check("emoji tab shown", pg.is_visible("#g-emoji") and not pg.is_visible("#g-memory"))
        for r in range(8):
            pg.locator("#g-emoji .cg-opt").first.click()
            pg.click("#g-emoji .cg-next")
        check("emoji done", "/ 8" in pg.text_content("#g-emoji .cg-prompt"), pg.text_content("#g-emoji .cg-prompt"))
        pg.click("#g-emoji [data-replay]")
        check("emoji replay", pg.locator("#g-emoji .cg-opt").count() == 4)
        # Quiz - answer all correctly via data
        pg.click("#t-quiz")
        for r in range(8):
            q = pg.text_content("#g-quiz .cg-prompt")
            ans = pg.evaluate("""(q)=>import('/js/data/content.js').then(m=>{const x=m.quiz.find(z=>z.q===q);return x.o[x.a]})""", q)
            pg.locator("#g-quiz .cg-opt", has_text=ans).first.click()
            pg.click("#g-quiz .cg-next")
        check("quiz perfect", pg.text_content("#g-quiz .cg-prompt").strip() == "8 / 8", pg.text_content("#g-quiz .cg-prompt"))
        pg.screenshot(path=f"{OUT}/desktop-quiz.png")
        # Wheel
        pg.click("#t-wheel")
        pg.click("#g-wheel .spin-btn"); time.sleep(4.6)
        check("wheel result", len(pg.text_content("#g-wheel .wheel-text")) > 10 and pg.text_content("#g-wheel [data-spins]") == "1", pg.text_content("#g-wheel .wheel-kind"))
        pg.screenshot(path=f"{OUT}/desktop-wheel.png")
        # Stars
        pg.click("#t-stars"); time.sleep(0.3)
        pg.click("#g-stars .stars-start")
        box = pg.locator("#g-stars canvas").bounding_box()
        t_end = time.time() + 31.5
        while time.time() < t_end:
            # chase lowest item
            x = pg.evaluate("0")
            pg.mouse.move(box["x"] + box["width"] * (0.5 + 0.4 * __import__('math').sin(time.time() * 2)), box["y"] + box["height"] - 40)
            time.sleep(0.1)
        time.sleep(0.5)
        check("stars ended", pg.is_visible("#g-stars .stars-overlay") and "caught" in pg.text_content("#g-stars .stars-overlay p"), pg.text_content("#g-stars .stars-overlay p"))
        pg.screenshot(path=f"{OUT}/desktop-stars.png")
        # pause on tab switch
        pg.click("#g-stars .stars-start"); time.sleep(1); pg.click("#t-memory"); pg.click("#t-stars")
        check("stars paused on tab switch", "Paused" in pg.text_content("#g-stars .stars-overlay h4"))
        # Letter
        pg.locator("#envelope").scroll_into_view_if_needed()
        pg.click("#envelope"); time.sleep(1.4)
        check("letter open", pg.is_visible("#letter") and pg.get_attribute("#envelope", "aria-expanded") == "true")
        pg.screenshot(path=f"{OUT}/desktop-letter.png")
        pg.click("#letter-close")
        check("letter closed", not pg.is_visible("#letter"))
        # Finale share (no navigator.share on desktop chromium headless? check)
        pg.locator("#finale").scroll_into_view_if_needed(); time.sleep(0.5)
        pg.click("#share-btn"); time.sleep(0.3)
        check("site share panel", pg.input_value("#share-link") == URL + "?from=Sita", pg.input_value("#share-link"))
        pg.screenshot(path=f"{OUT}/desktop-share-site.png")
        pg.click("#share-close")
        pg.click("#copy-link-btn"); time.sleep(0.2)
        check("copy link is the clean address", pg.evaluate("navigator.clipboard.readText()") == URL, pg.evaluate("navigator.clipboard.readText()"))
        pg.click("#replay-snow")
        pg.screenshot(path=f"{OUT}/desktop-finale.png")
        # Wish
        pg.locator("#wish-form").scroll_into_view_if_needed()
        pg.click("#wish-form button[type=submit]")
        check("empty wish not sent", pg.locator(".twinkle.wished").count() == 0)
        pg.fill("#wish-input", "Happiness for everyone"); pg.press("#wish-input", "Enter"); time.sleep(2)
        check("wish becomes a star", pg.locator(".twinkle.wished").count() == 1 and pg.input_value("#wish-input") == "")
        season = pg.get_attribute("html", "data-season") or "christmas"
        replies_key = "nyWishReplies" if season == "newyear" else "wishReplies"
        replies = pg.evaluate(f"import('/js/data/content.js').then(m => m.{replies_key})")
        check("wish reply", pg.text_content("#wish-reply") in replies, pg.text_content("#wish-reply"))
        pg.screenshot(path=f"{OUT}/desktop-wish.png")
        # Countdown, fonts, no third-party requests
        countdown = pg.text_content("#countdown")
        check("countdown", "Christmas" in countdown or "2027" in countdown or "New Year" in countdown, countdown)
        check("fonts self-hosted and loaded", pg.evaluate("document.fonts.check('16px Nunito') && document.fonts.check('30px \"Dancing Script\"') && document.fonts.check('30px \"Great Vibes\"')"))
        check("no third-party requests", not [u for u in reqs if not u.startswith(URL) and not u.startswith("data:")], str([u for u in reqs if not u.startswith(URL)][:3]))
        # Toggles
        pg.click("#music-btn"); check("music on", pg.get_attribute("#music-btn", "aria-pressed") == "true")
        time.sleep(4); pg.click("#music-btn"); check("music off", pg.get_attribute("#music-btn", "aria-pressed") == "false")
        pg.click("#sfx-btn"); check("sfx off", pg.get_attribute("#sfx-btn", "aria-pressed") == "false")
        pg.click("#sfx-btn")
        # Back to top
        check("to-top visible", "show" in pg.get_attribute("#to-top", "class"))
        pg.click("#to-top"); time.sleep(1.5)
        check("to-top works", pg.evaluate("scrollY") < 50, str(pg.evaluate("scrollY")))
        # Nav link
        pg.click(".nav-links a[href='#garden']"); time.sleep(1.2)
        check("nav link scroll", abs(pg.evaluate("document.querySelector('#garden').getBoundingClientRect().top")) < 120)
        # keyboard tabs
        pg.focus("#t-memory"); pg.keyboard.press("ArrowRight")
        check("tab arrow keys", pg.evaluate("document.activeElement.id") == "t-emoji")
    elif label in ("fhd", "qhd", "laptop"):
        for sec in ["welcome", "garden", "gifts", "games", "finale"]:
            pg.locator(f"#{sec}").scroll_into_view_if_needed(); time.sleep(0.4)
            pg.screenshot(path=f"{OUT}/{label}-{sec}.png")
    else:
        # mobile full-page sections screenshots
        for sec in ["welcome", "thoughts", "smile", "garden", "gifts", "games", "letter-sec", "finale"]:
            pg.locator(f"#{sec}").scroll_into_view_if_needed(); time.sleep(0.4)
            pg.screenshot(path=f"{OUT}/{label}-{sec}.png")
        pg.locator("#garden").scroll_into_view_if_needed(); pg.locator(".flower").nth(1).click(); pg.click("#note-send"); time.sleep(0.4)
        pg.screenshot(path=f"{OUT}/{label}-share.png"); pg.click("#share-close")
        pg.click("#t-stars"); pg.click("#g-stars .stars-start")
        box = pg.locator("#g-stars canvas").bounding_box()
        (pg.touchscreen.tap if mobile else pg.mouse.click)(box["x"] + 30, box["y"] + box["height"] - 30)
        time.sleep(1)
        pg.screenshot(path=f"{OUT}/{label}-stars.png")
        ow = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f"{label}: no sideways scroll after interaction", ow <= 0, f"overflow={ow}")
    check(f"{label}: no console errors", not errors, " | ".join(errors[:5]))
    br.close()

SCREENS = [
    ("desktop", {"width": 1366, "height": 860}, False, False),   # full interaction run
    ("mobile", {"width": 390, "height": 844}, True, False),
    ("dark", {"width": 1280, "height": 820}, False, True),
    ("tablet", {"width": 768, "height": 1024}, True, False),
    ("iphonese", {"width": 375, "height": 667}, True, False),
    ("promax", {"width": 430, "height": 932}, True, False),
    ("fhd", {"width": 1920, "height": 1080}, False, False),
    ("qhd", {"width": 2560, "height": 1440}, False, False),
    ("laptop", {"width": 1280, "height": 720}, False, False),
]

with sync_playwright() as p:
    try:
        for label, viewport, mobile, dark in SCREENS:
            run(p, label, viewport, mobile=mobile, dark=dark)
    except Exception:
        import traceback
        traceback.print_exc()
        results.append(("test run finished without crashing", False, "see traceback"))

for n, ok, extra in results:
    print(("PASS " if ok else "FAIL ") + n + (f"  [{extra}]" if extra and not ok else ""))
print(sum(1 for r in results if r[1]), "/", len(results), "passed")
server.shutdown()
sys.exit(0 if all(r[1] for r in results) else 1)
