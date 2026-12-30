from geo import *
A=np.load("A.npy")  # прежняя привязка — хорошее начало для новой редакции; c0=np.array([13500,24600])
pts=[(x,y) for y in range(3500,33000,2300) for x in range(1500,20500,2100)]
pts.sort(key=lambda p:np.hypot(p[0]-c0[0],p[1]-c0[1]))
good=[];t=time.time()
def run(p):
    # пропускаем пустые места без линий участков
    try: return p,patch(*p,A)
    except Exception as e: return p,None
def fit(g):
    X=np.array([[a,b,1] for a,b,_,_ in g]);Y=np.array([[c,d] for _,_,c,d in g]); w=np.ones(len(g))
    for _ in range(15):
        B=np.linalg.lstsq(X*w[:,None],Y*w[:,None],rcond=None)[0]; r=np.hypot(*(Y-X@B).T); w=1/np.sqrt(1+(r/3)**2)
    return B.T,r
rad=[0,3500,6500,10000,14000,20000,40000]
for a,b in zip(rad,rad[1:]):
    ring=[p for p in pts if a<=np.hypot(p[0]-c0[0],p[1]-c0[1])<b]
    with ThreadPoolExecutor(3) as ex: res=list(ex.map(run,ring))
    for p,r in res:
        if r is None: continue
        dx,dy,pk,ra=r
        if ra>1.5 and pk>.12:
            # кадастр сдвинут на (dx,dy) в кадре чертежа: точка p+(dx,dy) чертежа = земля A(p)
            e=A@[p[0],p[1],1]; good.append((p[0]+dx,p[1]+dy,e[0],e[1]))
    if len(good)>=6: A,r=fit(good); print(b,len(ring),len(good),"медиана м",np.median(r).round(2),"p90",np.percentile(r,90).round(2),"max",r.max().round(1),f"{time.time()-t:.0f}s",flush=True)
np.save("A.npy",A); np.save("good.npy",np.array(good)); print(A)
print("масштаб",np.hypot(A[0,0],A[1,0]),np.hypot(A[0,1],A[1,1]),"поворот",math.degrees(math.atan2(A[1,0],A[0,0])))
i=np.argsort(-r)[:10]
for k in i: print(np.round(good[k][:2]),r[k].round(1))
