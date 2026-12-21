"""Drives index.html in a headless browser and saves screenshots as UI evidence."""
import pathlib
from playwright.sync_api import sync_playwright
url = pathlib.Path("index.html").resolve().as_uri(); d = "evidence/screenshots/"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 420, "height": 800}); pg.goto(url)
    pg.screenshot(path=d + "01-list.png")
    pg.click('[data-status="open"]'); pg.click('[data-open="BOOKING-0006"]'); pg.screenshot(path=d + "02-detail-open.png")
    pg.click('[data-go="confirm"]'); pg.screenshot(path=d + "03-confirmation.png")
    pg.click('[data-go="done"]'); pg.screenshot(path=d + "03b-confirmation-done.png")
    pg.click('[data-go="list"]'); pg.click('[data-status="all"]'); pg.fill("#q", "zzz"); pg.screenshot(path=d + "04-empty-state.png")
    pg.fill("#q", ""); pg.click('[data-open="BOOKING-0003"]'); pg.screenshot(path=d + "05-detail-closed.png")
    print("cancel button disabled on closed booking:", pg.is_disabled('[data-go="confirm"]'))
    b.close()
