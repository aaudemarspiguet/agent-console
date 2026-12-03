# Cuts the deck's art into pieces the app can stretch, so the keys and the screen's opening can change size
# smoothly as the screen widens, instead of crossfading between two plate pictures (the user, 2026-12-03:
# "responsively changing and not just looking like a slideshow transition").
#
# The slab in the render is one flat colour, so the app paints it plain and lays the wells, caps, the screen's
# opening and the effort strip's slot on top. Each piece is cut from the narrow plate (design/render/deck3d.html,
# rendered to design/mockups/project/plate/narrow.png at 2x) in three slices: the two ends keep their corners,
# and a 2-point strip from the middle is stretched to any width. Every key of one kind and height shares its art.
# The key-light masks (glow-masks.py) are kept whole and stretched evenly, since the light is a soft blob.
#
# Run: python3 design/mockups/glow-masks.py && python3 design/mockups/key-slices.py   (needs Pillow and numpy)
# Writes apps/mobile/assets/deck/*.png and apps/mobile/src/deck/art.ts.
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SRC = os.path.join(ROOT, 'design/mockups/project/plate')
OUT = os.path.join(ROOT, 'apps/mobile/assets/deck')
TS = os.path.join(ROOT, 'apps/mobile/src/deck/art.ts')
T = json.load(open(f'{ROOT}/design/system/tokens.json'))
G = T['layout']['grid']; C = T['layout']['keyCap']; ISL = T['layout']['island']; ST = T['layout']['strip']
S = 2  # the plate is rendered at 2x
MARGIN = 4  # round a well: its outer highlight and shadow (the same margin as gen-boards)
END_WELL, END_CAP, END_OPENING, MID = 22, 16, 70, 2

plate = Image.open(f'{SRC}/narrow.png').convert('RGB')
glow = {p: Image.open(f'{SRC}/narrow-glow-{p}.png').convert('RGBA') for p in ('cap', 'spill')}
os.makedirs(OUT, exist_ok=True)

colW = (G['right'] - G['leftNarrow'] - G['gap'] * (G['cols'] - 1)) / G['cols']
rowH = (G['bottom'] - G['top'] - G['gap'] * (G['rows'] - 1)) / G['rows']
def well(c, r, w=1, h=1):
    return (G['leftNarrow'] + c * (colW + G['gap']), G['top'] + r * (rowH + G['gap']), w * colW + (w - 1) * G['gap'], h * rowH + (h - 1) * G['gap'])
def cap(b):
    x, y, w, h = b
    return (x + C['insetSide'], y + C['insetTop'], w - 2 * C['insetSide'], h - C['insetTop'] - C['insetBottom'])
def grow(b, m):
    x, y, w, h = b
    return (x - m, y - m, w + 2 * m, h + 2 * m)
def px(v):
    return int(round(v * S))
def crop(img, x, y, w, h):
    return img.crop((px(x), px(y), px(x + w), px(y + h)))

entries = []
def three(name, img, box, end):
    x, y, w, h = box
    parts = {'l': (x, end), 'm': (x + w / 2 - MID / 2, MID), 'r': (x + w - end, end)}
    for part, (sx, sw) in parts.items():
        crop(img, sx, y, sw, h).save(f'{OUT}/{name}-{part}.png', optimize=True)
    entries.append(f"  {camel(name)}: {{ l: require('../../assets/deck/{name}-l.png'), m: require('../../assets/deck/{name}-m.png'), r: require('../../assets/deck/{name}-r.png'), end: {end}, h: {h:g} }},")
def whole(name, img, box):
    crop(img, *box).save(f'{OUT}/{name}.png', optimize=True)
    entries.append(f"  {camel(name)}: require('../../assets/deck/{name}.png'),")
def camel(n):
    a, *b = n.split('-')
    return a + ''.join(x.title() for x in b)

one, two = well(0, 0), well(3, 1, 2, 2)  # key 1 and Allow
three('well-one', plate, grow(one, MARGIN), END_WELL)
three('well-two', plate, grow(two, MARGIN), END_WELL)
three('cap-glass', plate, cap(one), END_CAP)
three('cap-action', plate, cap(well(0, 2)), END_CAP)  # run tests
three('cap-primary', plate, cap(two), END_CAP)
whole('glow-cap', glow['cap'], cap(one))
whole('glow-spill', glow['spill'], grow(one, MARGIN))
# The screen's opening in the slab, from just outside the camera edge to just past its rim on the far side.
op = (4, 8, ISL['x'] + ISL['narrow']['w'] + T['layout']['slab']['islandOpeningGap'] + 5 - 4, T['device']['screen']['h'] - 16)
three('opening', plate, op, END_OPENING)
rowTop = G['top'] + rowH + G['gap']
whole('strip', plate, (ST['cx'] - 17, rowTop - 8, 34, 2 * rowH + G['gap'] + 16))

a = np.asarray(plate).reshape(-1, 3)
slab = '#%02X%02X%02X' % tuple(int(round(v)) for v in np.median(np.asarray(plate.crop((0, 0, 20, 20))).reshape(-1, 3), axis=0))
with open(TS, 'w') as f:
    f.write(f"""// Made by design/mockups/key-slices.py from the narrow plate render. Do not edit by hand.
import type {{ ImageSourcePropType }} from 'react-native';

export interface Slices {{
  l: ImageSourcePropType;
  m: ImageSourcePropType;
  r: ImageSourcePropType;
  /** Width of each end slice, in points. */
  end: number;
  h: number;
}}

/** The slab's colour in the render (flat, apart from a grain too faint to see). */
export const SLAB = '{slab}';
/** Round a well, the art reaches this far past the well's edge. */
export const WELL_MARGIN = {MARGIN};
/** The opening's art, in plate points: x and y of its top left, and its width beside the narrow screen. */
export const OPENING = {{ x: {op[0]:g}, y: {op[1]:g}, w: {op[2]:g}, h: {op[3]:g} }};
/** The effort strip's slot, in plate points. */
export const STRIP_ART = {{ x: {ST['cx'] - 17:g}, y: {rowTop - 8:g}, w: 34, h: {2 * rowH + G['gap'] + 16:g} }};

export const ART = {{
{chr(10).join(entries)}
}};
""")
print('slab', slab, 'pieces', len(os.listdir(OUT)))
