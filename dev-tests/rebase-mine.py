# usage: python3 /tmp/rebase_mine.py   (run inside the repo with ONE local commit ahead of origin/main)
# Rebases my top commit on origin/main; on conflicts in the three shared files it takes THEIR version and re-applies my edits, with the next free build letter.
import subprocess, re, sys
def sh(c, ok=True):
    r=subprocess.run(c, shell=True, capture_output=True, text=True)
    if ok and r.returncode: print(c, r.stdout[-400:], r.stderr[-400:]); sys.exit(1)
    return r
HTML='Wilderland Arcade.dc.html'
mine=sh("git rev-parse HEAD").stdout.strip()
my_html=sh(f"git show {mine}:'{HTML}'").stdout; my_qol=sh(f"git show {mine}:qol.js").stdout; my_hand=sh(f"git show {mine}:HANDOFF.md").stdout
base=sh("git merge-base HEAD origin/main").stdout.strip()
b_html=sh(f"git show {base}:'{HTML}'").stdout; b_qol=sh(f"git show {base}:qol.js").stdout; b_hand=sh(f"git show {base}:HANDOFF.md").stdout
myB=re.search(r"var B = '([^']+)'", my_html).group(1)
# my loader-list additions = files in my list that the base list does not have, each with the file it follows
def lst(h): return re.findall(r'"([a-z0-9-]+\.js)"', h.split('\n')[9])
bl, ml = lst(b_html), lst(my_html); adds=[(f, ml[ml.index(f)-1]) for f in ml if f not in bl]
# my What's New items = items at the top of my list that the base does not have
def top_items(q):
    i=q.index("items:[")+7; out=[]; 
    while q[i]=='[':
        d=0; j=i
        while True:
            c=q[j]
            if c=="'" :
                j+=1
                while q[j]!="'" or q[j-1]=='\\': j+=1
            elif c=='[': d+=1
            elif c==']':
                d-=1
                if d==0: break
            j+=1
        out.append(q[i:j+1]); i=j+1
        if q[i:i+2]==', ': i+=2
        if len(out)>6: break
    return out
bi=top_items(b_qol); new_items=[x for x in top_items(my_qol) if x not in bi]
new_hand=[l for l in my_hand.split('\n') if l not in set(b_hand.split('\n')) and l.strip()]
r=sh("git -c user.name=Claude -c user.email=noreply@anthropic.com rebase origin/main", ok=False)
conf=sh("git diff --name-only --diff-filter=U").stdout.split('\n')
if r.returncode:
    for f in [HTML,'qol.js','HANDOFF.md']:
        if f in conf: sh(f"git checkout --ours -- '{f}'")
    other=[f for f in conf if f and f not in (HTML,'qol.js','HANDOFF.md')]
    if other: print('UNRESOLVED', other); sys.exit(2)
    h=open(HTML).read(); theirB=re.search(r"var B = '([^']+)'", h).group(1)
    if HTML in conf:
        for f,after in adds:
            if f'"{f}"' not in h: assert h.count(f'"{after}"')==1,(f,after); h=h.replace(f'"{after}"', f'"{after}", "{f}"')
        # 28r: re-apply my OTHER edits to the main file too (before this, only the loader list came back and every other edit of mine was silently dropped).
        import difflib
        bL, mL = b_html.split('\n'), my_html.split('\n'); lost=[]
        skip=lambda l: ("var B = '" in l) or l.startswith("const BUILD = '")
        for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None, bL, mL, autojunk=False).get_opcodes():
            if tag=='equal': continue
            if tag=='replace' and i2-i1==j2-j1:
                for k in range(i2-i1):
                    bl_, ml_ = bL[i1+k], mL[j1+k]
                    if skip(bl_): continue
                    if h.count(bl_+'\n')==1: h=h.replace(bl_+'\n', ml_+'\n')
                    else: lost.append(ml_[:140])
            elif tag=='insert' and i1>0 and h.count(bL[i1-1]+'\n')==1:
                h=h.replace(bL[i1-1]+'\n', bL[i1-1]+'\n'+'\n'.join(mL[j1:j2])+'\n')
            else: lost.extend(x[:140] for x in mL[j1:j2])
        if lost: print('MAIN FILE EDITS NOT RE-APPLIED (the other chat changed the same lines; put these back by hand):'); [print('   ', x) for x in lost]
    q=open('qol.js').read()
    if 'qol.js' in conf:
        k=q.index("items:[")+7; q=q[:k]+''.join(x+', ' for x in new_items)+q[k:]
    ha=open('HANDOFF.md').read()
    if 'HANDOFF.md' in conf:
        ha=ha.rstrip('\n')+'\n\n'+'\n'.join(new_hand)+'\n'   # 28r: my new lines go at the END (they used to be put above the first old '19x · ' entry, in the middle of the file)
    open(HTML,'w').write(h); open('qol.js','w').write(q); open('HANDOFF.md','w').write(ha)
h=open(HTML).read(); cur=re.search(r"var B = '([^']+)'", h).group(1)
# next free build: one letter after the highest of (theirs now in file)
def nxt(b):
    m=re.match(r'(.*-)(\d+)([a-z])$', b); return (m.group(1)+m.group(2)+chr(ord(m.group(3))+1)) if m.group(3) != 'z' else (m.group(1)+str(int(m.group(2))+1)+'a')   # …19y, 19z, 20a
theirs=sh(f"git show origin/main:'{HTML}'").stdout; tB=re.search(r"var B = '([^']+)'", theirs).group(1)
newB=nxt(tB)
h=h.replace(cur,newB); assert h.count(newB)==2; open(HTML,'w').write(h)
q=open('qol.js').read(); q=re.sub(r"WN = \{v:'[^']+'", "WN = {v:'"+newB+"'", q, count=1); open('qol.js','w').write(q)
short=lambda b: b.split('-')[-1]
for f in ['HANDOFF.md','NEXT-CHAT-PROMPT.md','OVERNIGHT-QUEUE.md','MORNING-REPORT.md']:
    t=open(f).read()
    if f=='HANDOFF.md':
        t='\n'.join((l.replace(short(myB)+' · ', short(newB)+' · ',1) if l in new_hand and l.startswith(short(myB)+' · ') else l) for l in t.split('\n'))
    if f=='NEXT-CHAT-PROMPT.md':
        t=re.sub(r"latest is \d+[a-z]", "latest is "+short(newB), t); t=re.sub(r"Latest is \S+, so next is \S+", "Latest is "+newB+", so next is "+nxt(newB), t)
    if f=='OVERNIGHT-QUEUE.md': t=t.replace('build '+myB, 'build '+newB)
    open(f,'w').write(t)
sh("git add -A")
if r.returncode: sh("GIT_EDITOR=true git -c user.name=Claude -c user.email=noreply@anthropic.com rebase --continue")
else: sh("git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q --amend --no-edit", ok=False)
print('BUILD', newB, 'conflicts', [c for c in conf if c])
