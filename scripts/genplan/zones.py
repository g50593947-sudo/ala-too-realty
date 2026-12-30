# зона в каждой точке чертежа: 1 пиксель = 2x2 исходных
from geo import *
from scipy.ndimage import distance_transform_edt,binary_opening,uniform_filter,label
import sys
Z=[(255,235,123),(243,179,79),(239,150,92),(254,108,108),(231,83,71),(177,87,175),(214,107,153),(171,125,125),(131,130,170),(156,156,156),(255,255,207),(135,204,176),(0,168,132),(113,191,214),(205,205,239),(125,150,69),(138,198,134),(138,172,98),(223,234,254),(209,248,253),(205,231,222),
(230,218,196),(226,169,240),(255,254,233),(201,211,221),(240,249,228)]
Z=np.array(Z,np.int16)
from concurrent.futures import ProcessPoolExecutor
def tile(k):
    tx,ty=k; a=np.asarray(Image.open(f"t_files/0/{tx}_{ty}.png").convert("RGB")).astype(np.int16)[::2,::2]
    best=np.full(a.shape[:2],99,np.int16);o=np.zeros(a.shape[:2],np.uint8)
    for i,c in enumerate(Z):
        d=np.abs(a-c).max(-1); m=d<best; best[m]=d[m]; o[m]=i+1
    o[best>5]=0
    dark=(a.max(-1)<115)&((a.max(-1)-a.min(-1))<12); o[dark]=200
    return tx,ty,o
if __name__=="__main__":
    out=np.zeros(((H+1)//2,(W+1)//2),np.uint8)
    ks=[(x,y) for y in range(35) for x in range(22)]
    with ProcessPoolExecutor(5) as ex:
        for tx,ty,o in ex.map(tile,ks,chunksize=8): out[ty*512:ty*512+o.shape[0],tx*512:tx*512+o.shape[1]]=o
    np.save("z0.npy",out)
    u,c=np.unique(out,return_counts=True)
    for a,b in zip(u,c): print(a,round(b/out.size*100,2),"%")
