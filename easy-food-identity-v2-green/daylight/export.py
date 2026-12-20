"""Rebuild the live brand book, A4 menu, social artwork and offline kit.

Run with Python 3 and Playwright installed. Uses Chromium on PATH or the
Playwright browser installed with 'playwright install chromium'.
"""
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import shutil
from struct import unpack
from zipfile import ZipFile, ZIP_DEFLATED

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1]
KIT = SITE / "Easy-Food-Daylight.zip"


def prepare(page, path):
    page.goto("/" + path.relative_to(SITE).as_posix(), wait_until="load")
    page.evaluate("""async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(el => el.hasAttribute('src')).map(el => {
        el.loading = 'eager';
        return el.decode();
      }));
    }""")


def export_pdf(page, filename):
    # Chromium embeds WebP as raw pixels in print. Use JPEG for the two
    # photographs and template previews. Leave vector lettering and logos intact.
    page.evaluate("""async () => {
      document.querySelectorAll('a[href]').forEach(a => a.removeAttribute('href'));
      await Promise.all([...document.querySelectorAll('img[src$=".webp"]')].map(async img => {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        img.removeAttribute('srcset');
        img.src = c.toDataURL('image/jpeg', 0.94);
        await img.decode();
      }));
    }""")
    page.pdf(path=HERE / filename, prefer_css_page_size=True, print_background=True)


def render(browser, origin):
    page = browser.new_page(base_url=origin, viewport={"width": 1080, "height": 1920})
    prepare(page, HERE / "templates.html")
    for section in ("menu", "post", "story"):
        # Capture each piece at an integer origin. A4 uses fractional CSS pixels.
        page.locator(".art").evaluate_all(
            "(els, id) => els.forEach(el => el.hidden = el.id !== id)", section)
        frame = page.locator("#" + section)
        assert frame.evaluate("el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight")
        png = frame.screenshot(animations="disabled")
        if section != "menu":
            assert unpack(">II", png[16:24]) == (1080, 1080 if section == "post" else 1920)
            (HERE / f"social-{section}.png").write_bytes(png)
        preview = page.evaluate("""async data => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + data;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = 620;
          canvas.height = Math.round(canvas.width * image.height / image.width);
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/webp', 0.94).split(',')[1];
        }""", base64.b64encode(png).decode())
        (HERE / f"{section}-preview.webp").write_bytes(base64.b64decode(preview))

    page.locator(".art").evaluate_all("els => els.forEach(el => el.hidden = false)")
    export_pdf(page, "menu.pdf")
    page.emulate_media(media="print")
    prepare(page, HERE.parent / "index.html")
    assert page.locator(".folio").evaluate_all(
        "els => els.length === 7 && els.every(el => el.scrollHeight <= el.clientHeight + 1)")
    export_pdf(page, "brand-book.pdf")
    page.close()


def package():
    with ZipFile(KIT, "w", compression=ZIP_DEFLATED) as z:
        for name in ("README.txt", "brand-book.pdf", "menu.pdf", "social-post.png",
                     "social-story.png", "packaging.svg", "palette.css"):
            z.write(HERE / name, name)
        for name in ("logo.svg", "logo-light.svg", "icon.svg", "icon-light.svg", "morning.webp", "saj.webp",
                     "pack.webp", "window.webp"):
            z.write(SITE / "assets/daylight" / name, "assets/daylight/" + name)
        for font in ("Alexandria", "BricolageGrotesque"):
            for suffix in ("-Variable.woff2", "-OFL.txt"):
                name = "assets/fonts/" + font + suffix
                z.write(SITE / name, name)
        layout = (HERE / "templates.html").read_text(encoding="utf-8")
        z.writestr("templates.html", layout.replace("../../assets/", "assets/"))


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=SITE)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        try:
            render(browser, f"http://127.0.0.1:{server.server_port}")
        finally:
            browser.close()
            server.shutdown()
    package()
    print(f"Built {KIT.name} ({KIT.stat().st_size / 1e6:.2f} MB)")
