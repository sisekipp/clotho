import numpy as np, math
from shapely.geometry import Polygon, MultiPolygon, Point
from shapely.ops import unary_union
from shapely import affinity
def bez(p,n=40):
    """p: list of points; cubic segments chained: P0 C C P C C P ..."""
    out=[]
    for i in range(0,len(p)-1,3):
        a,b,c,d=[np.array(q,float) for q in p[i:i+4]]
        t=np.linspace(0,1,n,endpoint=False)[:,None]
        out.append((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d)
    out.append(np.array([p[-1]],float))
    return np.vstack(out)
def poly(p): return Polygon(bez(p)).buffer(0)
def sym(p):
    """half outline from top to bottom on the right side, mirrored"""
    r=bez(p); l=r[::-1]*[-1,1]
    return Polygon(np.vstack([r,l])).buffer(0)
def stroke(p,w):
    """w: list of widths along the curve"""
    c=bez(p); d=np.gradient(c,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-9
    n=np.c_[-d[:,1],d[:,0]]; ww=np.interp(np.linspace(0,1,len(c)),np.linspace(0,1,len(w)),w)[:,None]/2
    # union of quads is robust against self overlap
    q=[Polygon([c[i]+n[i]*ww[i],c[i+1]+n[i+1]*ww[i+1],c[i+1]-n[i+1]*ww[i+1],c[i]-n[i]*ww[i]]).buffer(.05) for i in range(len(c)-1)]
    return unary_union(q)
def mir(g): return affinity.scale(g,-1,1,origin=(0,0))
def noise(seed,step):
    rng=np.random.default_rng(seed); tab=rng.uniform(-1,1,(256,256))
    def f(x,y):
        x/=step;y/=step;i,j=math.floor(x),math.floor(y);u,v=x-i,y-j
        u=u*u*(3-2*u);v=v*v*(3-2*v);g=lambda a,b:tab[a%256,b%256]
        return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
    return f
def rough(g,amp=1.2,step=9,seed=1,tol=.45,seg=3):
    a,b=noise(seed,step),noise(seed+99,step)
    def ring(r):
        r=r.segmentize(seg); pts=np.array(r.coords)
        return [(x+amp*a(x,y),y+amp*b(x,y)) for x,y in pts]
    out=[]
    for p in polys(g): out.append(Polygon(ring(p.exterior),[ring(i) for i in p.interiors if Polygon(i).area>1.5]).buffer(0))
    return unary_union(out).simplify(tol)
def polys(g):
    if g.is_empty: return []
    return [g] if g.geom_type=='Polygon' else [p for p in g.geoms if p.geom_type=='Polygon' and p.area>1]
def path(g):
    s=''
    for p in polys(g):
        for r in [p.exterior,*p.interiors]:
            c=list(r.coords)[:-1]; s+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in c)+'Z'
    return s
def text(s,font,size,x,y,track=0,wght=None):
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    f=TTFont(font)
    if wght:
        from fontTools.varLib.instancer import instantiateVariableFont
        f=instantiateVariableFont(f,{'wght':wght})
    gs=f.getGlyphSet();cm=f.getBestCmap();k=size/f['head'].unitsPerEm;res=None
    boxes=[]
    for ch in s:
        gn=cm[ord(ch)];pen=DecomposingRecordingPen(gs);gs[gn].draw(pen);cur=None;pts=[]
        g=Polygon()
        def close():
            nonlocal g,pts
            if len(pts)>2: g=g.symmetric_difference(Polygon(pts).buffer(0))
            pts=[]
        for op,a in pen.value:
            if op=='moveTo': pts=[a[0]]
            elif op=='lineTo': pts.append(a[0])
            elif op=='qCurveTo':
                a=list(a);p0=pts[-1]
                on=[]
                for i,c in enumerate(a[:-1]):
                    e=a[-1] if i==len(a)-2 else ((c[0]+a[i+1][0])/2,(c[1]+a[i+1][1])/2)
                    for t in np.linspace(0,1,9)[1:]:
                        pts.append(((1-t)**2*p0[0]+2*(1-t)*t*c[0]+t*t*e[0],(1-t)**2*p0[1]+2*(1-t)*t*c[1]+t*t*e[1]))
                    p0=e
            elif op=='curveTo':
                p0=pts[-1]
                for q in bez([p0,*a],10)[1:]: pts.append(tuple(q))
            elif op in('closePath','endPath'): close()
        adv=gs[gn].width*k
        boxes.append((x,x+adv))
        g=affinity.affine_transform(g,[k,0,0,-k,x,y])
        res=g if res is None else unary_union([res,g]); x+=adv+track
    return res,boxes
