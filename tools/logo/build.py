import os,sys
from mark import *
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
RED='#dc1f3a'
M=rough(A_(),1.4,9,4)
def place(g,k,x,y): return affinity.affine_transform(g,[k,0,0,k,x,y])
W,_=text('CLOTHO','fonts/Anton-Regular.ttf',196,0,0,3)
b=W.bounds; W=affinity.translate(W,-b[0],-b[1]); W=affinity.scale(W,506/W.bounds[2],168/W.bounds[3],origin=(0,0))
W=rough(affinity.translate(W,282,58),2.0,13,7)
def tag(y,parts):
    x=284;ink=[];lab=[];box_=[]
    for s,hl in parts:
        g,bx=text(s,'fonts/JetBrainsMono.ttf',20,x,y,0,700); x0,x1=bx[0][0],bx[-1][1]
        if hl:
            r=rough(Polygon([(x0-7,y-18),(x1+4,y-17.5),(x1+4,y+6.5),(x0-7,y+7)]),1.6,11,int(y)+len(s)); box_.append(r); lab.append(g)
        else: ink.append(g)
        x=x1
    return ink,lab,box_
rows=[tag(272,[('node editors',1),(' for the Blood language.',0)]),tag(310,[('one thread, ',0),('many nodes',1),('.',0)])]
ink=unary_union([g for r in rows for g in r[0]]);lab=unary_union([g for r in rows for g in r[1]]);bx=unary_union([g for r in rows for g in r[2]])
ink=ink.simplify(.06);lab=lab.simplify(.06)
T='Clotho. Node editors for the Blood language. One thread, many nodes.'
def banner(bg,fg,w=860,h=372,k=1,ox=0,oy=0,rx=14):
    m=place(M,.93,150,182); red=path(m)+path(W)+path(bx)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img"><title>{T}</title><rect width="{w}" height="{h}" rx="{rx}" fill="{bg}"/><g transform="translate({ox} {oy}) scale({k})" fill-rule="evenodd"><path fill="{RED}" d="{red}"/><path fill="{fg}" d="{path(ink)}"/><path fill="#fbf9f7" d="{path(lab)}"/></g></svg>\n'
def w(n,s): open(f'{out}/{n}','w').write(s)
w('banner-light.svg',banner('#fbf9f7','#17130f'))
w('banner-dark.svg',banner('#0b0b0d','#f1ece8'))
w('social-preview.svg',banner('#0b0b0d','#f1ece8',1280,640,1.4,38,60,0))
w('mark.svg',f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-190 -180 380 380" role="img"><title>Clotho</title><path fill="{RED}" fill-rule="evenodd" d="{path(M)}"/></svg>\n')
