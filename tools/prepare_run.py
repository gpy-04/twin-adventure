"""Articulate the original side illustrations into profile running parts."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
root=Path(__file__).resolve().parents[1]
specs={
 'boy':dict(center=114,neck=221,shoulder=(132,270),elbow=(133,355),hip=(112,421),knee=(116,533),shirt=(225,218,198,255),hem=416),
 'girl':dict(center=117,neck=225,shoulder=(133,270),elbow=(133,355),hip=(112,422),knee=(116,534),shirt=(224,184,181,255),hem=417),
 'tubao':dict(center=120,neck=243,shoulder=(139,285),elbow=(137,372),hip=(114,437),knee=(118,543),shirt=(116,92,72,255),hem=434)
}
for name,s in specs.items():
 im=Image.open(root/'assets'/f'{name}-side.png').convert('RGBA')
 im=im.resize((round(im.width*640/im.height),640),Image.Resampling.LANCZOS)
 w=im.width; sx,sy=s['shoulder'];ex,ey=s['elbow'];hx,hy=s['hip'];kx,ky=s['knee'];neck=s['neck'];hem=s['hem']
 polygons=[[(0,0),(w,0),(w,neck+3),(0,neck+3)],
  [(0,neck-3),(w,neck-3),(w,hem+6),(0,hem+6)],
  [(sx-26,sy-30),(w,sy-30),(w,ey+12),(ex-28,ey+12)],
  [(ex-25,ey-8),(w,ey-8),(w,hem+47),(ex-38,hem+47)],
  [(20,hy-8),(w,hy-8),(w,ky+12),(20,ky+12)],
  [(20,ky-10),(w,ky-10),(w,640),(20,640)]]
 atlas=Image.new('RGBA',(320*6,640))
 for i,poly in enumerate(polygons):
  mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon(poly,fill=255)
  part=im.copy();part.putalpha(ImageChops.multiply(im.getchannel('A'),mask))
  if i==1:
   # Sleeve moves separately; fill only the area it hid on the sweater.
   d=ImageDraw.Draw(part);d.polygon([(sx-22,sy-8),(sx+26,sy+2),(sx+26,hem-5),(sx-15,hem-5)],fill=s['shirt'])
   d.line([(sx-21,sy+5),(sx-18,hem-7)],fill=tuple(max(0,v-15) for v in s['shirt'][:3])+(255,),width=2)
  atlas.alpha_composite(part,(320*i,0))
 atlas.save(root/'assets'/f'{name}-run.png',optimize=True)
print('Created 3 profile run atlases from the supplied side views.')
