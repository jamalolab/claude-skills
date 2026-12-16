# usage: python3 cutout.py in.png out.png   — white-background AI illustration -> transparent PNG (2x)
import numpy as np, cv2, sys
from PIL import Image
im=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(np.int16); h,w,_=im.shape
mn=im.min(2); mx=im.max(2)
bg=((mn>226)&((mx-mn)<20)).astype(np.uint8)
n,lab=cv2.connectedComponents(bg,connectivity=4)
border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
rem=np.isin(lab,list(border))
sh=((mn>185)&((mx-mn)<16)).astype(np.uint8)                       # soft floor shadows touching the bg
n2,l2=cv2.connectedComponents(sh,connectivity=4)
rem|=np.isin(l2,list(set(np.unique(l2[rem]))-{0}))
pw=((mn>236)&((mx-mn)<14)).astype(np.uint8)                        # enclosed white (floor under desks, gaps)
n4,l4,st4,_=cv2.connectedComponentsWithStats(pw,4)
for i in range(1,n4):
    if st4[i,4]>0.012*h*w: rem|=(l4==i)
    elif st4[i,4]>0.0015*h*w:
        m=(l4==i)
        if im[m].mean()>247: rem|=m                                    # pure white only -> keeps shaded white shoes
fg=(~rem).astype(np.uint8)
n3,l3,st,_=cv2.connectedComponentsWithStats(fg,8)
keep=np.zeros_like(fg)
for i in range(1,n3):
    if st[i,4]>max(300,0.0005*h*w): keep[l3==i]=1
a=cv2.GaussianBlur(cv2.erode(keep*255,np.ones((3,3),np.uint8)),(0,0),0.9)
out=Image.fromarray(np.dstack([im.astype(np.uint8),a]),'RGBA'); out=out.crop(out.getbbox())
out.resize((out.width*2,out.height*2),Image.LANCZOS).save(sys.argv[2]); print(sys.argv[2],out.size)
