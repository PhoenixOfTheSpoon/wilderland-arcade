# usage: python3 dev-tests/pack-anim.py <folder with the sheets and the json> <name, e.g. sugar-boss-cauli> <out.webp>
# pack an animation set into one atlas: 128 px cells, 8 columns, frames in the order idle, walk, attack, special, hurt, defeat
import sys,json,os
from PIL import Image
src,name,out=sys.argv[1],sys.argv[2],sys.argv[3]
J=json.load(open(os.path.join(src,name+'-animations.json'))); C=128; order=['idle','walk','attack','special','hurt','defeat']
frames=[]; meta={}
for n in order:
    a=J['animations'][n]; im=Image.open(os.path.join(src,a['file'])).convert('RGBA'); fw,fh=J['frameWidth'],J['frameHeight']
    meta[n]=[len(frames),a['frames'],a['fps'],1 if a['loop'] else 0]
    for i in range(a['frames']):
        c,r=i%a['columns'],i//a['columns']; f=im.crop((c*fw,r*fh,c*fw+fw,r*fh+fh))
        A=f.getchannel('A').point(lambda v:0 if v<28 else v); f.putalpha(A)          # drop the faint haze round the figure
        f=f.convert('RGBa').resize((C,C),Image.LANCZOS).convert('RGBA')              # premultiplied resize: no dark fringes
        frames.append(f)
cols=8; rows=-(-len(frames)//cols); at=Image.new('RGBA',(cols*C,rows*C),(0,0,0,0))
for i,f in enumerate(frames): at.paste(f,((i%cols)*C,(i//cols)*C))
at.save(out,'WEBP',quality=80,alpha_quality=70,method=6)
hs=[f.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox() for f in frames[:1]]
print(json.dumps(meta), at.size, os.path.getsize(out), 'anchor', J['anchorNormalized'], 'view', J.get('view','front'), 'first frame box', hs[0])
