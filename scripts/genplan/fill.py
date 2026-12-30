from zones import *
z=np.load("z0.npy"); t=time.time()
def disk(r): y,x=np.ogrid[-r:r+1,-r:r+1]; return x*x+y*y<=r*r
def op(m,r):  # открытие через расстояния
    e=distance_transform_edt(m)>r; return distance_transform_edt(~e)<=r
# тонкая серая обводка улиц — не «транспортная зона»
gray=z==10; big=op(gray,7); z[gray&~big]=0
road=op(z==200,1.6); z[z==200]=0
near=distance_transform_edt(~road)<=7
z[road]=200; z[(z==0)&near]=200
# лес за городом и «зона не установлена» одного цвета: вторая заштрихована
c=(z==21); fr=uniform_filter(c.astype(np.float32),21); z[c&(fr>.93)]=27
unk=z==0
d,i=distance_transform_edt(unk,return_indices=True)
m=unk&(d<=14); f=z[i[0],i[1]]; z[m]=f[m]
z[:967]=0; z[12607:,:1898]=0; z[:,10792:]=0
np.save("z1.npy",z); print(time.time()-t)
u,c=np.unique(z,return_counts=True); print({int(a):round(b/z.size*100,2) for a,b in zip(u,c)})
pal=np.zeros((256,3),np.uint8); pal[1:27]=Z; pal[200]=(60,60,60); pal[0]=(255,0,255); pal[27]=(0,0,255)
im=Image.new("RGB",(900+700,1477),"white"); im.paste(Image.fromarray(pal[z[::12,::12]]),(0,0)); im.paste(Image.fromarray(pal[z[11600:12300,6200:6900]]),(900,0)); im.paste(Image.fromarray(pal[z[10000:10700,6200:6900]]),(900,720)); im.save("v2.png")
