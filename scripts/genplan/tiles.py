# тайлы 512 px в проекции веб-карты: чертёж (webp) и зоны (png)
from geo import *
import sys
from concurrent.futures import ProcessPoolExecutor
A=np.load("A.npy"); Ai=np.linalg.inv(A[:,:2]); R=20037508.342789244
def src(z,x,y,n=512):
    s=2*R/2**z; g=np.linspace(0,n-1,9)
    gx,gy=np.meshgrid(-R+(x+(g+.5)/n)*s,R-(y+(g+.5)/n)*s)
    E,N=M2U.transform(gx.ravel(),gy.ravel()); p=Ai@(np.array([E,N])-A[:,2:3])
    c=np.mgrid[0:n,0:n]/((n-1)/8)
    return [map_coordinates(p[k].reshape(9,9),c,order=1) for k in(0,1)]
def draw(z,x,y):
    n=512;px,py=src(z,x,y); x0,y0=int(px.min())-3,int(py.min())-3; x1,y1=int(px.max())+4,int(py.max())+4
    if x1<0 or y1<0 or x0>W or y0>H: return None
    P=plan(x0,y0,x1-x0,y1-y0).astype(np.float32)
    o=np.stack([map_coordinates(P[...,k],[py-y0,px-x0],order=1) for k in range(3)],-1)
    a=(px>=0)&(px<21585)&(py>=1934)&(py<35271)&~((px<3796)&(py>25214))
    return np.dstack([o,a*255]).clip(0,255).astype(np.uint8)
