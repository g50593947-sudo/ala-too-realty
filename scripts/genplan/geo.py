import numpy as np,io,os,time,math,urllib.parse,subprocess,json
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
U2M=Transformer.from_crs(32643,3857,always_xy=True); M2U=Transformer.from_crs(3857,32643,always_xy=True)
W,H=21890,35276
def plan(x,y,w,h):
    out=np.full((h,w,3),255,np.uint8)
    for ty in range(max(0,y//1024),min(H-1,y+h-1)//1024+1):
        for tx in range(max(0,x//1024),min(W-1,x+w-1)//1024+1):
            t=np.asarray(Image.open(f"t_files/0/{tx}_{ty}.png").convert("RGB"))
            X0,Y0=tx*1024,ty*1024
            ax,ay=max(x,X0),max(y,Y0); bx,by=min(x+w,X0+t.shape[1]),min(y+h,Y0+t.shape[0])
            if bx>ax and by>ay: out[ay-y:by-y,ax-x:bx-x]=t[ay-Y0:by-Y0,ax-X0:bx-X0]
    return out
def wms(x0,y0,x1,y1,w,h,layers="Участки ЕНИ"):
    os.makedirs("w",exist_ok=True); f=f"w/p{x0:.0f}_{y0:.0f}_{x1:.0f}_{w}.png"
    if not os.path.exists(f):
        q=dict(map="C:/OSGeo4W64/projects/ГИСАР/ГИСАР.qgz",SERVICE="WMS",VERSION="1.1.1",REQUEST="GetMap",LAYERS=layers,STYLES="",SRS="EPSG:3857",BBOX=f"{x0},{y0},{x1},{y1}",WIDTH=w,HEIGHT=h,FORMAT="image/png",TRANSPARENT="FALSE")
        r=subprocess.run(["curl","-s","-m","30","-o",f,"http://map.darek.kg/qgis/qgis_mapserv.fcgi.exe?"+urllib.parse.urlencode(q)])
    try: return np.asarray(Image.open(f).convert("RGB")).astype(float)
    except Exception as e: os.remove(f) if os.path.exists(f) else 0; return None
S=900
def edges(a):
    g=np.abs(a-np.stack([gaussian_filter(a[...,i],4) for i in range(3)],-1)).sum(-1)
    g=np.minimum(g,np.percentile(g,97)+1); g=gaussian_filter(g,1.0); return g-g.mean()
def patch(cx,cy,A):
    """сдвиг (dx,dy) в пикселях чертежа; A: px,py,1 -> UTM"""
    x,y=int(cx-S/2),int(cy-S/2)
    P=plan(x,y,S,S).astype(float)
    gx,gy=np.meshgrid(np.arange(S)+x,np.arange(S)+y)
    E=A[0,0]*gx+A[0,1]*gy+A[0,2]; N=A[1,0]*gx+A[1,1]*gy+A[1,2]
    mx,my=U2M.transform(E.ravel(),N.ravel()); mx=np.array(mx);my=np.array(my)
    x0,x1,y0,y1=mx.min(),mx.max(),my.min(),my.max(); w=int((x1-x0)/1.35);h=int((y1-y0)/1.35)
    C=wms(x0,y0,x1,y1,w,h)
    if C is None: return None
    e=edges(C); q=map_coordinates(e,[(y1-my)/(y1-y0)*(h-1),(mx-x0)/(x1-x0)*(w-1)],order=1).reshape(S,S)
    p=edges(P)
    win=np.outer(np.hanning(S),np.hanning(S)); p=p*win; q=q*win
    c=np.fft.ifft2(np.fft.fft2(p)*np.conj(np.fft.fft2(q))).real/(np.linalg.norm(p)*np.linalg.norm(q)+1e-9)
    c=np.fft.fftshift(c); k=np.unravel_index(c.argmax(),c.shape); pk=c[k]
    c2=c.copy(); c2[max(0,k[0]-12):k[0]+13,max(0,k[1]-12):k[1]+13]=-1
    def sub(a,b,d):
        den=a-2*b+d; return 0 if den==0 else .5*(a-d)/den
    dy=k[0]-S/2+sub(c[k[0]-1,k[1]],pk,c[(k[0]+1)%S,k[1]]); dx=k[1]-S/2+sub(c[k[0],k[1]-1],pk,c[k[0],(k[1]+1)%S])
    return dx,dy,pk,pk/c2.max()
from scipy.ndimage import grey_closing
def edges(a):
    g=a.mean(-1) if a.shape[-1]==3 else a
    b=grey_closing(g,size=(5,5))-g
    thick=grey_closing(g,size=(15,15))-grey_closing(g,size=(5,5))
    b=np.where(thick>40,0,b)
    b=np.minimum(b,25); b=gaussian_filter(b,1.2); return b-gaussian_filter(b,25)
