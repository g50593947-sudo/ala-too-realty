from tiles import *
import shutil,sys
OUT="out"; V="2026-04"; Q=52
z1=None
def cover(z):
    c=np.array([[0,0,1],[W,0,1],[0,H,1],[W,H,1]]).T; e=A@c; mx,my=U2M.transform(e[0],e[1]); s=2*R/2**z
    return range(int((min(mx)+R)/s),int((max(mx)+R)/s)+1),range(int((R-max(my))/s),int((R-min(my))/s)+1)
def save(im,z,x,y):
    d=f"{OUT}/{V}/{z}/{x}"; os.makedirs(d,exist_ok=True); im.save(f"{d}/{y}.webp","WEBP",quality=Q,method=4)
def white(a):  # Казахстан и пустые поля прозрачны
    return a
def block(k):
    x14,y14=k; big={}
    def rec(z,x,y):
        if z==16: a=draw(z,x,y); im=None if a is None or not a[...,3].any() else Image.fromarray(a)
        else:
            kids=[(rec(z+1,2*x+i,2*y+j),i,j) for i in(0,1) for j in(0,1)]
            if all(q[0] is None for q in kids): return None
            c=Image.new("RGBA",(1024,1024),(255,255,255,0))
            for q,i,j in kids:
                if q: c.paste(q,(i*512,j*512))
            im=c.resize((512,512),Image.BOX)
        if im: save(im,z,x,y)
        return im
    im=rec(13,x14,y14)
    if im: im.save(f"tmp13/{x14}_{y14}.png")
def zone(k):
    global z1
    if z1 is None: z1=np.load("z1.npy",mmap_mode="r")
    x,y=k; px,py=src(15,x,y); i=np.rint(px/2).astype(int); j=np.rint(py/2).astype(int)
    m=(i>=0)&(j>=0)&(i<z1.shape[1])&(j<z1.shape[0]); o=np.zeros((512,512),np.uint8); o[m]=z1[j[m],i[m]]
    if o.any():
        d=f"{OUT}/{V}/zones/{x}"; os.makedirs(d,exist_ok=True); Image.fromarray(o).save(f"{d}/{y}.png",optimize=True)
if __name__=="__main__":
    t=time.time(); shutil.rmtree(OUT,ignore_errors=True); os.makedirs("tmp13",exist_ok=True)
    xs,ys=cover(13); print(len(xs)*len(ys))
    with ProcessPoolExecutor(6) as ex:
        list(ex.map(block,[(x,y) for x in xs for y in ys])); print("чертёж",time.time()-t,flush=True)
        xs,ys=cover(15); list(ex.map(zone,[(x,y) for x in xs for y in ys],chunksize=16)); print("зоны",time.time()-t,flush=True)
    for z in (12,11,10):
        X,Y=cover(z)
        os.makedirs(f"tmp{z}",exist_ok=True)
        for x in X:
            for y in Y:
                c=Image.new("RGBA",(1024,1024),(255,255,255,0)); ok=False
                for i in(0,1):
                    for j in(0,1):
                        f=f"tmp{z+1}/{2*x+i}_{2*y+j}.png"
                        if os.path.exists(f): c.paste(Image.open(f),(i*512,j*512)); ok=True
                if ok: im=c.resize((512,512),Image.BOX); im.save(f"tmp{z}/{x}_{y}.png"); save(im,z,x,y)
    print("всё",time.time()-t)
