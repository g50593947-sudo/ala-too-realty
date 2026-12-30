# подписи на чертеже закрывают зоны. Вне изменённых мест берём ту редакцию, где подписи нет
from geo import *
from scipy.ndimage import label,distance_transform_edt
n=np.load("z1.npy");np.save("z1_raw.npy",n);o=np.load("old/z1.npy")
h=min(n.shape[0],o.shape[0]-78);w=10792; N=n[:h,:w].copy();O=o[78:78+h,:w].copy()
O[:1045-78+1]=0
real=np.zeros(N.shape,bool)
for x,y,rx,ry in [(19568,23600,700,520),(17096,26002,260,320),(6358,16492,260,220),(8290,20500,200,260)]:
    real[(y-ry)//2:(y+ry)//2,(x-rx)//2:(x+rx)//2]=True
solid=lambda z:((z>=1)&(z<=18))|(z==21)
d=(N!=O)&~real
useold=d&(solid(O)|((~solid(N))&(O>0)&(O!=200)&((N==200)|(N==0)|(N>21))))
# белые и серые поля за городом не трогаем
print("взято из апрельской",useold.mean()); N[useold]=O[useold]
n[:h,:w]=N; np.save("z1.npy",n)
for i,nme in((n,"новая"),(np.load("z1_raw.npy"),"до")): print(nme,(solid(i)).mean())
