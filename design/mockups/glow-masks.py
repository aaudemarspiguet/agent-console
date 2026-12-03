# Makes the key-light masks the app tints with each session's bot colour (handoff T19).
# The lit plate (plate/*-lit.png) bakes one colour into each key, but the app deals colours per session, so this
# keeps only how much light each pixel gains (lit minus unlit, normalised per key) as white with alpha, split into
# the part on the cap (which moves when pressed) and the spill in the well round it.
# Run: python3 design/mockups/glow-masks.py   (needs Pillow and numpy)
import json, sys
from PIL import Image, ImageDraw, ImageChops
import numpy as np
import os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
T=json.load(open(f'{ROOT}/design/system/tokens.json'))
G=T['layout']['grid']; C=T['layout']['keyCap']; S=2
WELL=T['layout']['keyWell']['radius']
CAP_R=max(WELL/2, WELL-min(C['insetTop'],C['insetSide']))
out=os.path.join(ROOT,'design/mockups/project/plate')  # read by key-slices.py, which cuts the app's art
def keys(wide):
    left=G['leftWide'] if wide else G['leftNarrow']
    colW=(G['right']-left-G['gap']*(G['cols']-1))/G['cols']; rowH=(G['bottom']-G['top']-G['gap']*(G['rows']-1))/G['rows']
    for r in range(2):
        for c in range(3):
            x=left+c*(colW+G['gap']); y=G['top']+r*(rowH+G['gap'])
            yield (x,y,colW,rowH),(x+C['insetSide'],y+C['insetTop'],colW-2*C['insetSide'],rowH-C['insetTop']-C['insetBottom'])
for name,wide in (('narrow',False),('wide',True)):
    a=np.asarray(Image.open(f'{ROOT}/design/mockups/project/plate/{name}.png').convert('RGB')).astype(float)
    b=np.asarray(Image.open(f'{ROOT}/design/mockups/project/plate/{name}-lit.png').convert('RGB')).astype(float)
    d=np.clip(b-a,0,None).max(axis=2)
    alpha=np.zeros_like(d); capm=Image.new('L',(a.shape[1],a.shape[0]),0); dr=ImageDraw.Draw(capm)
    for (x,y,w,h),(cx,cy,cw,ch) in keys(wide):
        m=4
        sl=(slice(int((y-m)*S),int((y+h+m)*S)),slice(int((x-m)*S),int((x+w+m)*S)))
        reg=d[sl]; peak=np.percentile(reg,99.5) or 1
        alpha[sl]=np.clip(reg/peak,0,1)
        dr.rounded_rectangle([cx*S,cy*S,(cx+cw)*S-1,(cy+ch)*S-1],radius=CAP_R*S,fill=255)
    capa=np.asarray(capm).astype(float)/255
    for part,mul in (('cap',capa),('spill',1-capa)):
        A=(alpha*mul*255).astype(np.uint8)
        img=np.dstack([np.full_like(A,255)]*3+[A])
        Image.fromarray(img,'RGBA').save(f'{out}/{name}-glow-{part}.png',optimize=True)
    print(name,'ok')
