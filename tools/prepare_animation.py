"""Build a local cutout atlas from the supplied illustrations; no generative edits."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops

root = Path(__file__).resolve().parents[1]
# Source landmarks in a common 640 px high illustration space.
specs = {
 'boy': dict(shoulders=[(75,255),(193,255)], elbows=[(44,345),(224,345)], hips=[(93,424),(174,424)], knees=[(85,529),(184,529)], neck=229, face=(134,144,196)),
 'girl': dict(shoulders=[(78,255),(198,255)], elbows=[(44,346),(232,346)], hips=[(97,424),(180,424)], knees=[(92,531),(190,531)], neck=235, face=(138,143,196)),
 'tubao': dict(shoulders=[(91,267),(205,267)], elbows=[(57,355),(243,355)], hips=[(107,435),(193,435)], knees=[(105,541),(199,541)], neck=244, face=(143,155,202)),
}
for name,s in specs.items():
 im=Image.open(root/'assets'/f'{name}-front.png').convert('RGBA')
 im=im.resize((round(im.width*640/im.height),640),Image.Resampling.LANCZOS)
 w=im.width; mid=(s['hips'][0][0]+s['hips'][1][0])/2
 atlas=Image.new('RGBA',(320*11,640))
 masks=[]
 def polygon(points):
  mask=Image.new('L',im.size); ImageDraw.Draw(mask).polygon(points,fill=255); masks.append(mask)
 # Head/neck, torso, upper/lower arms L/R, upper/lower legs L/R, frightened head.
 polygon([(0,0),(w,0),(w,s['neck']),(0,s['neck'])])
 ls,rs=s['shoulders']; le,re=s['elbows']; lh,rh=s['hips']; lk,rk=s['knees']
 polygon([(ls[0]-3,s['neck']-2),(rs[0]+3,s['neck']-2),(rs[0]+18,315),(rs[0]+22,418),(w*.74,443),(w*.25,443),(ls[0]-23,418),(ls[0]-18,315)])
 for side,(sh,el) in enumerate(zip(s['shoulders'],s['elbows'])):
  edge=0 if side==0 else w
  inner=sh[0]+10 if side==0 else sh[0]-10
  polygon([(edge,s['neck']+4),(sh[0],s['neck']+4),(inner,sh[1]+23),(el[0]+(13 if side==0 else -13),el[1]+12),(edge,el[1]+12)])
  polygon([(edge,el[1]-10),(el[0]+(14 if side==0 else -14),el[1]-10),(el[0]+(5 if side==0 else -5),410),(el[0]+(-2 if side==0 else 2),477),(edge,477)])
 for side,(hip,knee) in enumerate(zip(s['hips'],s['knees'])):
  left=w*.18 if side==0 else mid-1; right=mid+1 if side==0 else w*.82
  polygon([(left,423),(right,423),(right,knee[1]+12),(left,knee[1]+12)])
  polygon([(left,knee[1]-10),(right,knee[1]-10),(right,640),(left,640)])
 masks.append(masks[0])
 for i,mask in enumerate(masks):
  part=im.copy();part.putalpha(ImageChops.multiply(im.getchannel('A'),mask))
  if i==10:
   # Preserve face outline/hair; replace only eyes, brows and mouth for the reaction.
   d=ImageDraw.Draw(part);cx,ey,my=s['face']; skin=(246,207,181,255)
   d.ellipse((cx-20,my-12,cx+20,my+18),fill=skin)
   d.ellipse((cx-10,my-5,cx+10,my+17),fill=(109,53,44,255),outline=(156,87,67,255),width=2)
   d.ellipse((cx-6,my+7,cx+6,my+14),fill=(222,132,121,255))
   for ex in [cx-35,cx+35]:
    d.ellipse((ex-18,ey-23,ex+18,ey+20),fill=(255,252,245,255),outline=(91,66,56,255),width=2)
    d.ellipse((ex-6,ey-9,ex+6,ey+9),fill=(64,49,44,255))
    d.ellipse((ex-3,ey-8,ex+1,ey-4),fill='white')
    d.arc((ex-18,ey-43,ex+17,ey-20),195,340,fill=(94,68,55,255),width=4)
   d.ellipse((cx+59,ey-10,cx+66,ey+4),fill=(151,212,227,255))
  atlas.alpha_composite(part,(i*320,0))
 atlas.save(root/'assets'/f'{name}-rig.png',optimize=True)
print('Created three articulated character atlases (11 parts each).')
