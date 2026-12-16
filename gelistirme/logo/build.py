from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
FD='/usr/share/fonts/opentype/inter/'
def run(fontfile,text,size,track_em,x0,baseline):
    f=TTFont(FD+fontfile); gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f['head'].unitsPerEm; s=size/upm
    pen=SVGPathPen(gs); x=x0; boxes=[]
    for i,ch in enumerate(text):
        g=cmap[ord(ch)]; t=TransformPen(pen,(s,0,0,-s,x,baseline)); gs[g].draw(t)
        bp=BoundsPen(gs); gs[g].draw(bp); bx=bp.bounds
        boxes.append((ch,x+bx[0]*s,baseline-bx[3]*s,x+bx[2]*s,baseline-bx[1]*s) if bx else (ch,x,0,x,0))
        x+=gs[g].width*s+(track_em*size if i<len(text)-1 else 0)
    return pen.getCommands(),boxes
ICON=286; GAP=46
F=238; TR=-0.012
# first pass to get metrics
d,b=run('InterDisplay-ExtraBold.otf','solıtech',F,TR,0,0)
top_l=min(bb[2] for bb in b if bb[0] in 'lth')
ii=[bb for bb in b if bb[0]=='ı'][0]; stem=ii[3]-ii[1]
r=stem*0.56; gap=stem*0.30
# dot top = 0 ; dot bottom = 2r ; stem top = 2r+gap  -> ı top (x-height) at y=2r+gap
xh=-ii[2]   # x-height above baseline
baseline=2*r+gap+xh
X=ICON+GAP
d,b=run('InterDisplay-ExtraBold.otf','solıtech',F,TR,X,baseline)
ii=[bb for bb in b if bb[0]=='ı'][0]; cx=(ii[1]+ii[3])/2
wm_left=min(bb[1] for bb in b); wm_right=max(bb[3] for bb in b); wmw=wm_right-wm_left
asc_top=min(bb[2] for bb in b)
# tagline: fit width
tag="Solutions for Information Technologies"
lo,hi=10,120
for _ in range(30):
    m=(lo+hi)/2; td,tb=run('InterDisplay-Medium.otf',tag,m,0.0,0,0)
    w=max(x[3] for x in tb)-min(x[1] for x in tb)
    lo,hi=(m,hi) if w<wmw else (lo,m)
ts=lo; td,tb=run('InterDisplay-Medium.otf',tag,ts,0,0,0); tl=min(x[1] for x in tb); tbot=max(x[4] for x in tb)
td,tb=run('InterDisplay-Medium.otf',tag,ts,0,wm_left-tl,ICON-tbot)
W=X+wmw+ (wm_left-X); 
print('baseline',round(baseline),'asc_top',round(asc_top),'wmw',round(wmw),'tag',round(ts,1),'W',round(wm_right))
mark=open('mark.svg').read()
inner=mark.split('>',1)[1].rsplit('</svg>',1)[0]
def lock(txt,tagc,bg=None,tagline=True):
    W=wm_right+2
    bgr=f'<rect x="-70" y="-70" width="{W+140}" height="{ICON+140}" fill="{bg}"/>' if bg else ''
    H2=ICON if tagline else round(baseline+12)
    vb=f'-70 -70 {W+140} {ICON+140}' if bg else f'0 0 {W:.1f} {H2}'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{bgr}
<svg width="{ICON}" height="{ICON}" viewBox="0 0 286 286">{inner}</svg>
<defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a2cf0"/><stop offset=".5" stop-color="#4e6cf4"/><stop offset="1" stop-color="#2fd6df"/></linearGradient></defs>
<path fill="{txt}" d="{d}"/><circle cx="{cx:.2f}" cy="{r:.2f}" r="{r:.2f}" fill="url(#dg)"/>
{('<path fill="'+tagc+'" d="'+td+'"/>') if tagline else ''}</svg>'''
import os; os.makedirs('out',exist_ok=True)
open('out/solitech-logo-koyu-zemin.svg','w').write(lock('#ffffff','#b2b8cc'))
open('out/solitech-logo-acik-zemin.svg','w').write(lock('#0b0b12','#5b6175'))
open('out/sunum-koyu.svg','w').write(lock('#ffffff','#b2b8cc','#07070c'))
open('out/sunum-acik.svg','w').write(lock('#0b0b12','#5b6175','#ffffff'))
# wordmark-only (no icon) & mark
open('out/solitech-ikon.svg','w').write(mark)

open('out/solitech-baslik-koyu-zemin.svg','w').write(lock('#ffffff','',tagline=False))
open('out/solitech-baslik-acik-zemin.svg','w').write(lock('#0b0b12','',tagline=False))
print('ratio',(wm_right+140)/(ICON+140))
import json
dw,bw=run('InterDisplay-ExtraBold.otf','solıtech',F,TR,0,baseline)
iw=[bb for bb in bw if bb[0]=='ı'][0]; cxw=(iw[1]+iw[3])/2
L=min(bb[1] for bb in bw); R=max(bb[3] for bb in bw)
tdw,tbw=run('InterDisplay-Medium.otf',tag,ts,0,L-tl,ICON-tbot)
json.dump(dict(wm=dw,cx=cxw,r=r,left=L,right=R,baseline=baseline,tag=tdw,icon=inner,ICON=ICON),open('parts.json','w'))
