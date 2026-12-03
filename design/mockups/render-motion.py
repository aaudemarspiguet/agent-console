"""Records the screen-widen motion from the web build, for a look before an update goes to the phone.

Run by .github/workflows/render-motion-stills.yml against `expo export --platform web` served on :8765.
Writes narrow.png, wide.png, frame-NN.png bursts and motion.webm into the folder given as argv[1].
"""
import os
import sys
import time

from playwright.sync_api import sync_playwright

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
W, H = 874, 402  # iPhone landscape, points

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    ctx = browser.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2,
                              record_video_dir=out, record_video_size={'width': W * 2, 'height': H * 2})
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and print('console:', m.text[:300]))
    page.on('pageerror', lambda e: print('pageerror:', str(e)[:300]))
    page.goto('http://127.0.0.1:8765/?demo')
    page.wait_for_timeout(6000)
    page.screenshot(path=f'{out}/narrow.png')
    keys = page.get_by_role('button')
    print('buttons:', [keys.nth(i).get_attribute('aria-label') for i in range(keys.count())])
    key = page.get_by_role('button', name='1', exact=False).first

    def burst(tag, seconds=1.2):
        start = time.time()
        n = 0
        while time.time() - start < seconds:
            page.screenshot(path=f'{out}/{tag}-{n:02d}.png')
            n += 1
        print(tag, 'frames', n)

    key.click()
    burst('widen')
    page.wait_for_timeout(800)
    page.screenshot(path=f'{out}/wide.png')
    key.click()
    burst('narrow')
    page.wait_for_timeout(1000)
    # once more at full speed for the video, no screenshots in the way
    key.click()
    page.wait_for_timeout(1500)
    key.click()
    page.wait_for_timeout(1500)
    ctx.close()
    browser.close()
