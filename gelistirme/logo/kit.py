import json,os,cairosvg
P=json.load(open('/home/claude/logo4/parts.json'))
WM,TAG,CX,R0,L,RT,BL=P['wm'],P['tag'],P['cx'],P['r'],P['left'],P['right'],P['baseline']
GRAD='''<linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a2cf0"/><stop offset=".3" stop-color="#4e5ef4"/><stop offset=".7" stop-color="#3d8bee"/><stop offset="1" stop-color="#2fd6df"/></linearGradient>
<linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a2cf0"/><stop offset=".5" stop-color="#4e6cf4"/><stop offset="1" stop-color="#2fd6df"/></linearGradient>
<mask id="sm" maskUnits="userSpaceOnUse" x="0" y="0" width="286" height="286"><rect width="286" height="286" rx="60" fill="#fff"/><g fill="none" stroke="#000" stroke-width="50" stroke-linecap="round"><path d="M98 116C99 81 150 68 216 66"/><path d="M180 166C177 200 126 217 64 219"/></g></mask>'''
STROKES='<g fill="none" stroke="#fff" stroke-width="50" stroke-linecap="round"><path d="M98 116C99 81 150 68 216 66"/><path d="M180 166C177 200 126 217 64 219"/></g>'
TH={'koyu-zemin':('#ffffff','#b2b8cc',None),'acik-zemin':('#0b0b12','#5b6175',None),'mono-siyah':('#0b0b12','#0b0b12','#0b0b12'),'mono-beyaz':('#ffffff','#ffffff','#ffffff')}
def icon(x,y,s,mono):
    k=s/286
    body=f'<rect width="286" height="286" mask="url(#sm)" fill="{mono}"/>' if mono else f'<rect width="286" height="286" rx="60" fill="url(#sg)"/>{STROKES}'
    return f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.5f})">{body}</g>'
def word(x,y,k,txt,tagc,dot,tag=True):
    t=f'<path fill="{tagc}" d="{TAG}"/>' if tag else ''
    return f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.5f})"><path fill="{txt}" d="{WM}"/><circle cx="{CX:.2f}" cy="{R0:.2f}" r="{R0:.2f}" fill="{dot}"/>{t}</g>'
def svg(w,h,body,bg=None):
    b=f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" width="{w:.0f}" height="{h:.0f}"><defs>{GRAD}</defs>{b}{body}</svg>'
WW=RT-L
def variants(th):
    txt,tagc,mono=TH[th]; dot=mono or 'url(#dg)'
    v={}
    v['yatay']=svg(286+46+WW,286,icon(0,0,286,mono)+word(332-L,0,1,txt,tagc,dot))
    hs=BL+3; v['yatay-altyazisiz']=svg(hs+30+WW,hs,icon(0,0,hs,mono)+word(hs+30-L,0,1,txt,tagc,dot,False))
    ic=200; v['dikey']=svg(WW,ic+56+286,icon((WW-ic)/2,0,ic,mono)+word(-L,ic+56,1,txt,tagc,dot))
    v['yazi']=svg(WW,286,word(-L,0,1,txt,tagc,dot))
    v['yazi-altyazisiz']=svg(WW,BL+3,word(-L,0,1,txt,tagc,dot,False))
    return v
out='marka'; 
for d in ['svg','pdf','png/logo','png/ikon','favicon','sosyal']: os.makedirs(f'{out}/{d}',exist_ok=True)
def save(name,s,png_w=None):
    open(f'{out}/svg/{name}.svg','w').write(s)
    cairosvg.svg2pdf(bytestring=s.encode(),write_to=f'{out}/pdf/{name}.pdf')
    if png_w: cairosvg.svg2png(bytestring=s.encode(),write_to=f'{out}/png/logo/{name}.png',output_width=png_w)
for th in TH:
    for k,s in variants(th).items(): save(f'solitech-{k}-{th}',s,2400 if not k.startswith('dikey') else 1600)
for th,m in [('renkli',None),('mono-siyah','#0b0b12'),('mono-beyaz','#ffffff')]:
    s=svg(286,286,icon(0,0,286,m)); save(f'solitech-ikon-{th}',s,1024)
ic=svg(286,286,icon(0,0,286,None))
for n in [16,32,48,64,128,180,192,256,512,1024]:
    cairosvg.svg2png(bytestring=ic.encode(),write_to=f'{out}/png/ikon/solitech-ikon-{n}.png',output_width=n,output_height=n)
# app store: full-bleed square (no transparent corners)
full=svg(286,286,'<rect width="286" height="286" fill="url(#sg)"/>'+STROKES)
for n,nm in [(1024,'app-store-1024'),(512,'google-play-512'),(180,'apple-touch-icon-180')]:
    cairosvg.svg2png(bytestring=full.encode(),write_to=f'{out}/favicon/{nm}.png',output_width=n,output_height=n)
open(f'{out}/favicon/favicon.svg','w').write(ic)
json.dump({k:v for k,v in variants('koyu-zemin').items()},open('dark.json','w'))
json.dump({k:v for k,v in variants('acik-zemin').items()},open('light.json','w'))
