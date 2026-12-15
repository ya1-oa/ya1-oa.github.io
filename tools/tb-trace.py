from PIL import Image
import numpy as np, json
from scipy import ndimage
import potrace
im=np.asarray(Image.open('/mnt/user-data/uploads/f161f3f0-image.png').convert('L'))
b=im<128; lab,n=ndimage.label(b)
CORE={6,7,8,15,11,14,9,10,12,16,19,20}
FRAME={1,2,3,4,5,17,18,21,22,23,24,25,26}
# include small components (eye details etc.) inside the head bbox as core
objs=ndimage.find_objects(lab)
for i,o in enumerate(objs):
    k=i+1
    if k in CORE or k in FRAME: continue
    cy=(o[0].start+o[0].stop)/2; cx=(o[1].start+o[1].stop)/2
    area=(lab[o]==k).sum()
    if area<40: continue
    (CORE if 150<cy<1000 and 150<cx<1050 else FRAME).add(k)
core=np.isin(lab,list(CORE)); frame=np.isin(lab,list(FRAME))
# bounding box of everything, square crop
ys,xs=np.where(core|frame); y0,y1,x0,x1=ys.min()-8,ys.max()+8,xs.min()-8,xs.max()+8
def path(mask):
    bm=potrace.Bitmap(~mask[y0:y1,x0:x1])
    pl=bm.trace(turdsize=6,alphamax=0.9,opticurve=True,opttolerance=0.3)
    d=[]
    for c in pl:
        s=c.start_point; d.append(f"M{s.x:.1f} {s.y:.1f}")
        for seg in c.segments:
            if seg.is_corner: d.append(f"L{seg.c.x:.1f} {seg.c.y:.1f}L{seg.end_point.x:.1f} {seg.end_point.y:.1f}")
            else: d.append(f"C{seg.c1.x:.1f} {seg.c1.y:.1f} {seg.c2.x:.1f} {seg.c2.y:.1f} {seg.end_point.x:.1f} {seg.end_point.y:.1f}")
        d.append('Z')
    return ''.join(d)
W,H=x1-x0,y1-y0
cp,fp=path(core),path(frame)
# core-only bbox
cys,cxs=np.where(core); 
json.dump({'w':int(W),'h':int(H),'core':cp,'frame':fp,'coreBox':[int(cxs.min()-x0),int(cys.min()-y0),int(cxs.max()-cxs.min()),int(cys.max()-cys.min())]},open('/tmp/insignia.json','w'))
# bitmaps for ASCII: 2 masks at 120 rows
def grid(mask,rows):
    m=mask[y0:y1,x0:x1].astype(np.float32)
    cols=int(round(rows*W/H))
    img=Image.fromarray((m*255).astype(np.uint8)).resize((cols,rows),Image.BOX)
    return np.asarray(img)
for r in (48,96):
    g=np.maximum(grid(core,r), grid(frame,r))
    gc=grid(core,r)
    # encode: 0-9 intensity; core vs frame tag by case? store two strings arrays
    np.save(f'/tmp/ins_{r}.npy',np.stack([gc,grid(frame,r)]))
print(W,H,len(cp),len(fp))
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><path fill="#000" fill-rule="evenodd" d="{cp}"/><path fill="#000" fill-rule="evenodd" d="{fp}"/></svg>'
open('/tmp/ins.svg','w').write(svg)
