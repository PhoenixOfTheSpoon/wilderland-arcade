# usage: python3 dev-tests/pack-anim.py <folder with the sheets and the json> <name, e.g. sugar-boss-cauli> <out.webp>
# pack an animation set into one atlas: 128 px cells, 8 columns, frames in the order idle, walk, attack, special, hurt, defeat
import sys,json,os
from PIL import Image
src,name,out=sys.argv[1],sys.argv[2],sys.argv[3]
CELL=int(sys.argv[4]) if len(sys.argv)>4 else 128   # optional 4th argument: the cell size in the atlas (bosses 128, ordinary enemies 80)
J=json.load(open(os.path.join(src,name+'-animations.json'))); C=CELL; order=[n for n in ['idle','walk','attack','special','hurt','defeat'] if n in J['animations']]   # a set may have no 'special' (the ordinary enemies)
frames=[]; meta={}
for n in order:
    a=J['animations'][n]; im=Image.open(os.path.join(src,a['file'])).convert('RGBA'); fw,fh=J['frameWidth'],J['frameHeight']
    meta[n]=[len(frames),a['frames'],a['fps'],1 if a['loop'] else 0]
    # SAME SIZE IN EVERY ANIMATION: every animation starts on the standing pose, so its first frame should be as wide as idle's first frame.
    # A sheet drawn smaller or bigger (the cabbage's attack sheet was 12% small) is scaled about the anchor so the figure does not shrink mid-fight.
    f0=im.crop((0,0,fw,fh)).getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); w0=f0[2]-f0[0]
    if n=='idle': W0=w0
    k=W0/w0 if abs(W0/w0-1)>.04 and n in ('walk','attack','special') else 1   # hurt and defeat do NOT start on the standing pose (a flinch, a fall), so their width says nothing about the drawing's size: never scaled (37r; before that a few were, by 5 to 30%)
    if k!=1: print('  scaled',n,'by',round(k,3))
    ax,ay=J['anchorPixels']['x'],J['anchorPixels']['y']
    for i in range(a['frames']):
        c,r=i%a['columns'],i//a['columns']; f=im.crop((c*fw,r*fh,c*fw+fw,r*fh+fh))
        if k!=1:
            g2=f.convert('RGBa').resize((round(fw*k),round(fh*k)),Image.LANCZOS).convert('RGBA'); f=Image.new('RGBA',(fw,fh),(0,0,0,0)); f.paste(g2,(round(ax-ax*k),round(ay-ay*k)))
        A=f.getchannel('A').point(lambda v:0 if v<28 else v); f.putalpha(A)          # drop the faint haze round the figure
        f=f.convert('RGBa').resize((C,C),Image.LANCZOS).convert('RGBA')              # premultiplied resize: no dark fringes
        frames.append(f)
cols=8; rows=-(-len(frames)//cols); at=Image.new('RGBA',(cols*C,rows*C),(0,0,0,0))
for i,f in enumerate(frames): at.paste(f,((i%cols)*C,(i//cols)*C))
at.save(out,'WEBP',quality=80,alpha_quality=70,method=6)
hs=[f.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox() for f in frames[:1]]
print(json.dumps(meta), at.size, os.path.getsize(out), 'anchor', J['anchorNormalized'], 'view', J.get('view','front'), 'first frame box', hs[0])
