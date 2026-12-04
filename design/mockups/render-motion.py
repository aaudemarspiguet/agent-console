"""Records the screen's drum roll and resting pip from the web build, for a look before an update goes to the phone.

Run by .github/workflows/render-motion-stills.yml against `expo export --platform web` served on :8765.
The page's clock is stepped 40 ms at a time (25 fps), so every frame of a roll or a pop is caught however slow
the screenshots are. Writes seq-NNN.png frames and stills into the folder given as argv[1]:
list.png, session1.png, session2.png (the demo, after each roll has settled) and request.png, transcript.png,
session.png, result.png (the boards' scenes, motion off).
"""
import os
import sys

from playwright.sync_api import sync_playwright

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
W, H = 874, 402  # iPhone landscape, points
STEP = 40
BASE = 'http://127.0.0.1:8765/'

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
    page.on('console', lambda m: m.type == 'error' and print('console:', m.text[:300]))
    page.on('pageerror', lambda e: print('pageerror:', str(e)[:300]))
    page.clock.install()
    page.goto(BASE + '?demo')
    for _ in range(40):  # let it load, real time for the network
        page.wait_for_timeout(100)
    # From here the page's time moves only when stepped, so a slow click or screenshot cannot skip frames.
    page.clock.pause_at(page.evaluate('Date.now()') + 1000)
    page.clock.run_for(3000)
    n = 0

    def hold(frames):
        global n
        for _ in range(frames):
            page.screenshot(path=f'{out}/seq-{n:03d}.png')
            n += 1
            page.clock.run_for(STEP)

    def press(name):
        page.get_by_role('button', name=name, exact=True).click()

    hold(10)
    page.screenshot(path=f'{out}/list.png')
    press('Session 1')  # list to a session: the content rolls, the pip pops up
    hold(30)
    page.screenshot(path=f'{out}/session1.png')
    press('Session 2')  # another agent: the text rolls, the old pip ducks and the new one pops
    hold(32)
    page.screenshot(path=f'{out}/session2.png')
    press('Session 2')  # back to the list: the content rolls, the pip ducks and stays down
    hold(24)
    # A key with nothing to do: the screen jitters toward the camera inside its opening, clipped at the frame.
    press('send')
    for i in range(4):
        page.screenshot(path=f'{out}/jiggle-{i}.png')
        page.screenshot(path=f'{out}/seq-{n:03d}.png')
        n += 1
        page.clock.run_for(STEP)
    hold(8)
    print('frames', n)

    # The same deck with the camera on the right, where the plate is mirrored: the number keys must still read 1 2 3.
    for scene, name in (('Island3', 'request'), ('Island6', 'transcript'), ('Island8', 'session'), ('Island7', 'result'), ('Pair', 'pair'), ('Empty', 'empty'),
                        ('Empty', 'empty-right'), ('Island8', 'session-right')):
        p = browser.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
        p.goto(f'{BASE}?scene={scene}' + ('&side=right' if name.endswith('-right') else ''))
        p.wait_for_timeout(2500)
        if name == 'pair':
            # The camera box is black on black on the web (no camera): tint it so its corners show in the still.
            print('pair box radii', p.evaluate('''() => [...document.querySelectorAll('div')]
                .filter((d) => getComputedStyle(d).backgroundColor === 'rgb(0, 0, 0)' && getComputedStyle(d).borderBottomLeftRadius !== '0px'
                    && d.getBoundingClientRect().top > 100 && d.getBoundingClientRect().width < 260)
                .map((d) => { const c = getComputedStyle(d); d.style.backgroundColor = '#3A3A3C';
                    return [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomLeftRadius, c.borderBottomRightRadius]; })'''))
            p.wait_for_timeout(200)
        p.screenshot(path=f'{out}/{name}.png')
        p.close()

    # Pair before any PC is paired: number keys, a saved reply and Redirect only jiggle, and Pair stays.
    p = browser.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
    p.goto(f'{BASE}?scene=Pair')
    p.wait_for_timeout(2500)
    for key in ('Session 1', 'Session 4', 'Saved reply: run tests', 'cancel'):
        p.get_by_role('button', name=key, exact=True).click()
        p.wait_for_timeout(400)
    p.wait_for_timeout(3500)  # longer than any card would have stayed
    p.screenshot(path=f'{out}/pair-after-keys.png')
    p.close()
    # Paired: a tap on the list's link mark opens Pair, and a tap on the screen goes back to the list.
    p = browser.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
    p.goto(f'{BASE}?scene=Empty')
    p.wait_for_timeout(2500)
    p.get_by_role('button', name='Pair a PC').click()
    p.wait_for_timeout(2500)
    p.screenshot(path=f'{out}/pair-opened.png')
    p.get_by_text('Pair with your PC').click()
    p.wait_for_timeout(2500)
    p.screenshot(path=f'{out}/pair-closed.png')
    p.close()
    browser.close()
