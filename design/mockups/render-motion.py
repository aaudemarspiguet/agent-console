"""Records the screen-widen motion from the web build, for a look before an update goes to the phone.

Run by .github/workflows/render-motion-stills.yml against `expo export --platform web` served on :8765.
The page's clock is stepped 40 ms at a time (25 fps), so every frame of the spring is caught however slow
the screenshots are. Writes narrow.png, wide.png and seq-NNN.png frames into the folder given as argv[1].
"""
import os
import sys

from playwright.sync_api import sync_playwright

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
W, H = 874, 402  # iPhone landscape, points
STEP = 40

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
    page.on('console', lambda m: m.type == 'error' and print('console:', m.text[:300]))
    page.on('pageerror', lambda e: print('pageerror:', str(e)[:300]))
    page.clock.install()
    page.goto('http://127.0.0.1:8765/?demo')
    for _ in range(60):  # let it load and settle, real time for the network, page time for the app
        page.wait_for_timeout(100)
        page.clock.run_for(100)
    key = page.get_by_role('button', name='Session 1', exact=True)
    n = 0

    def hold(frames):
        global n
        for _ in range(frames):
            page.screenshot(path=f'{out}/seq-{n:03d}.png')
            n += 1
            page.clock.run_for(STEP)

    hold(12)
    page.screenshot(path=f'{out}/narrow.png')
    key.click()
    hold(30)
    page.screenshot(path=f'{out}/wide.png')
    hold(10)
    key.click()
    hold(30)
    print('frames', n)
    browser.close()
