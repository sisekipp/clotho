from lib import *
from shapely.geometry import box
def both(g): return g.union(mir(g))
def threads(g,wide=1.0):
    A=[(52,44),(58,108),(-54,84),(-54,142)]
    C=[(0,60),(0,80),(0,120),(0,166)]
    w=[22,17,11,9.5,9.5]
    a=stroke(A,w); b=mir(a); c=stroke(C,[2,7,9,9.5,9.5])
    gap=3.4; low=box(-200,70,200,300)
    t=c.difference(b.buffer(gap)).union(b)
    t=t.difference(a.buffer(gap).intersection(low)).union(a)
    g=g.union(t)
    for x,y in [(-54,152),(54,152),(0,174)]:
        g=g.union(Point(x,y).buffer(17)).difference(Point(x,y).buffer(7))
    return g
HOOD=[(0,-160),(10,-126),(76,-94),(80,-22),(83,18),(70,48),(48,72),(34,62),(20,58),(0,58)]
def locks(ws):
    L=[([(5,-122),(30,-98),(66,-76),(67,-12)],4.6),([(5,-104),(26,-84),(55,-66),(56,-2)],4.2)]
    return unary_union([both(stroke(p,[0,w,w*1.1,0])) for p,w in L])
def A_():
    face=sym([(0,-88),(18,-68),(43,-54),(45,-14),(45,18),(24,44),(0,54)])
    g=sym(HOOD).difference(face).difference(locks(1))
    brow=stroke([(39,-27),(28,-43),(12,-40),(6,-25),(4,-14),(5,-4),(8,7)],[2,8,7.5,6,5,5.5])
    # heavy lidded eye: solid lid, half a pupil
    lid=poly([(8,-12),(15,-26),(31,-26),(40,-12),(32,-17),(16,-17),(8,-12)])
    pup=Point(24,-14).buffer(5.6).intersection(box(0,-18,60,0))
    low=stroke([(12,-8),(18,-3),(29,-3),(36,-8)],[1,3,1])
    nose=poly([(-9,6),(-4,1),(4,1),(9,6),(5,12),(-5,12),(-9,6)])
    lips=unary_union([poly([(-15,25),(-8,18),(-3,18),(0,21),(3,18),(8,18),(15,25),(7,26),(-7,26),(-15,25)]),
                      poly([(-12,28.5),(-5,29.5),(5,29.5),(12,28.5),(7,39),(-7,39),(-12,28.5)])])
    return threads(unary_union([g,both(brow),both(lid),both(pup),both(low),nose,lips]))
def B_():
    g=sym(HOOD)
    face=sym([(0,-90),(18,-70),(45,-56),(47,-14),(47,20),(24,46),(0,56)])
    inner=sym([(0,-78),(16,-62),(39,-50),(41,-14),(41,16),(21,40),(0,49)])
    g=g.difference(face).union(inner).difference(locks(1))
    eye=poly([(6,-14),(13,-29),(31,-29),(38,-15),(30,-3),(14,-3),(6,-14)])
    iris=Point(22,-16).buffer(5.5)
    brow=stroke([(5,-30),(12,-42),(26,-44),(35,-34)],[1,4,1])
    nose=stroke([(4,-8),(5,0),(6,4),(10,9),(6,13),(3,13),(0,13)],[1,3.2,3,3])
    lips=unary_union([poly([(-14,26),(-8,20),(-3,20),(0,23),(3,20),(8,20),(14,26),(7,26.5),(-7,26.5),(-14,26)]),
                      poly([(-11,29.5),(-5,30),(5,30),(11,29.5),(6,38),(-6,38),(-11,29.5)])])
    g=g.difference(both(eye)).union(both(iris)).difference(both(brow)).difference(both(nose)).difference(lips)
    return threads(g)
