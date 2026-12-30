# пустые прозрачные картинки там, где чертежа нет: иначе браузер получает ошибку 404
# python blank.py out/<редакция> <прошлая редакция>
import sys,os
from PIL import Image
new,old=sys.argv[1:3]; k=0
for d,_,fs in os.walk(old):
    for f in fs:
        t=os.path.join(new,os.path.relpath(os.path.join(d,f),old))
        if os.path.exists(t): continue
        os.makedirs(os.path.dirname(t),exist_ok=True); k+=1
        if f.endswith("png"): Image.new("L",(512,512),0).save(t,optimize=True)
        else: Image.new("RGBA",(512,512),(255,255,255,0)).save(t,"WEBP",quality=50)
print("добавлено пустых",k)
