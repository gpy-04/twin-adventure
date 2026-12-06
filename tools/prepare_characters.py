"""Extract the supplied character views locally, preserving illustration pixels."""
from PIL import Image, ImageFilter
from collections import deque
from pathlib import Path
import sys

out = Path(__file__).resolve().parents[1] / 'assets'
files = [
    ('boy', sys.argv[1], [(155,75,570,1042),(860,75,1195,1042),(1470,75,1895,1042)]),
    ('girl',sys.argv[2], [(152,55,590,1028),(850,55,1200,1028),(1428,55,1900,1028)])
]
if len(sys.argv)>3:
    files.append(('tubao',sys.argv[3],[(260,130,685,1012),(850,130,1200,1012),(1370,130,1790,1012)]))
for name, file, boxes in files:
    source = Image.open(file).convert('RGB')
    for view, box in zip(['front','side','back'],boxes):
        im=source.crop(box)
        w,h=im.size
        pixels=im.load()
        seen=bytearray(w*h)
        queue=deque()
        def visit(x,y):
            index=y*w+x
            if seen[index]: return
            r,g,b=pixels[x,y]
            if min(r,g,b)>205 and max(r,g,b)-min(r,g,b)<22:
                seen[index]=1
                queue.append((x,y))
        for x in range(w): visit(x,0);visit(x,h-1)
        for y in range(h): visit(0,y);visit(w-1,y)
        while queue:
            x,y=queue.popleft()
            if x>0:visit(x-1,y)
            if x<w-1:visit(x+1,y)
            if y>0:visit(x,y-1)
            if y<h-1:visit(x,y+1)
        rgba=im.convert('RGBA')
        alpha=Image.frombytes('L',(w,h),bytes(0 if v else 255 for v in seen))
        # Remove disconnected background guidelines; the largest dark-connected
        # component is the character, including all its pale enclosed clothing.
        mask=alpha.load(); checked=bytearray(w*h); components=[]
        for y in range(h):
            for x in range(w):
                k=y*w+x
                if checked[k] or mask[x,y]==0:continue
                q=deque([(x,y)]);checked[k]=1;component=[]
                while q:
                    a,b=q.popleft();component.append((a,b))
                    for c,d in ((a-1,b),(a+1,b),(a,b-1),(a,b+1)):
                        if 0<=c<w and 0<=d<h and not checked[d*w+c] and mask[c,d]:
                            checked[d*w+c]=1;q.append((c,d))
                components.append(component)
        keep=max(components,key=len)
        clean=Image.new('L',(w,h));cp=clean.load()
        for x,y in keep:cp[x,y]=255
        rgba.putalpha(clean)
        rgba=rgba.crop(rgba.getbbox())
        rgba.thumbnail((280,640),Image.Resampling.LANCZOS)
        rgba.save(out/f'{name}-{view}.png',optimize=True)
        print(name,view,rgba.size)

# A local home-screen icon; no fonts or remote dependencies.
icon=Image.new('RGBA',(180,180),'#e4f3ed')
from PIL import ImageDraw
d=ImageDraw.Draw(icon)
d.rounded_rectangle((9,9,171,171),radius=39,fill='#28745b')
for i,name in enumerate(['boy','girl']):
    sprite=Image.open(out/f'{name}-front.png')
    sprite.thumbnail((66,144),Image.Resampling.LANCZOS)
    icon.alpha_composite(sprite,(26+i*65,180-sprite.height-18))
icon.convert('RGB').save(out.parent/'icon.png')
