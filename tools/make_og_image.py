"""Regenerate assets/og-image.png, the 1200x630 picture shown when the link is shared.

It renders the site's first screen (without the navigation bar and snow) and saves it.
Run from the project folder after changing the hero:
    py tools/make_og_image.py
Needs: pip install playwright && py -m playwright install chromium
"""
import functools, pathlib, threading, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_address[1]}/"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
    page.emulate_media(reduced_motion="reduce")
    page.goto(url, wait_until="networkidle")
    time.sleep(1)
    page.add_style_tag(content=(
        ".nav,#snow,.hearts,.to-top{display:none!important}"
        ".hero{min-height:630px!important;height:630px;padding-top:40px!important;padding-bottom:60px!important}"
        ".hero h1{font-size:54px!important}"
    ))
    time.sleep(0.5)
    out = ROOT / "assets" / "og-image.png"
    page.screenshot(path=str(out), clip={"x": 0, "y": 0, "width": 1200, "height": 630})
    browser.close()
server.shutdown()
print("Saved", out)
