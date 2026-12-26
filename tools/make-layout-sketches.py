"""Draw platform-accurate guide sheets for the environment-art workflow."""
from pathlib import Path
import json
import subprocess
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'artwork'/'layout-sketches'
OUT.mkdir(parents=True,exist_ok=True)

raw=subprocess.check_output(['node','tools/export-level-layouts.mjs'],cwd=ROOT,text=True,encoding='utf-8')
scenes=json.loads(raw)
width,height=3840,960

for scene in scenes:
    image=Image.new('RGB',(width,height),(248,247,239))
    draw=ImageDraw.Draw(image)
    start,end=scene['start'],scene['end']
    span=max(1,end-start)
    scale_x=width/span
    scale_y=height/scene['worldHeight']
    x_of=lambda x:(x-start)*scale_x
    y_of=lambda y:y*scale_y

    for x in range(0,width,160):
        draw.line((x,0,x,height),fill=(230,229,221),width=1)
    for y in range(0,height,120):
        draw.line((0,y,width,y),fill=(230,229,221),width=1)

    for floor in scene['floor']:
        left=max(start,floor['x'])
        right=min(end,floor['x']+floor['w'])
        if right>left:
            x1,x2=x_of(left),x_of(right)
            y=y_of(floor['y'])
            draw.rectangle((x1,y+7,x2,height),fill=(229,224,210))
            draw.line((x1,y,x2,y),fill=(63,83,63),width=18)
            draw.line((x1,y-8,x2,y-8),fill=(190,158,91),width=5)

    for platform in scene['platforms']:
        left=max(start,platform['x'])
        right=min(end,platform['x']+platform['w'])
        if right<=left:
            continue
        x1,x2=x_of(left),x_of(right)
        y=y_of(platform['y'])
        thickness=max(14,platform.get('h',28)*scale_y)
        draw.rounded_rectangle((x1,y,x2,y+thickness),radius=12,fill=(68,96,67))
        draw.line((x1+7,y-8,x2-7,y-8),fill=(220,184,104),width=6)

    trail=scene['trail']
    if len(trail)>1:
        points=[(x_of(p['x']),y_of(p['y'])) for p in trail]
        draw.line(points,fill=(222,153,68),width=5)
        for x,y in points[::4]:
            draw.ellipse((x-10,y-10,x+10,y+10),fill=(255,244,207),outline=(164,119,61),width=3)

    for target in scene['targets']:
        x,y=x_of(target['x']),y_of(target['y'])
        color=(231,130,71) if target.get('element')==0 else (89,174,205)
        draw.ellipse((x-22,y-22,x+22,y+22),fill=color,outline=(255,255,250),width=4)
    for item in scene['items']:
        x,y=x_of(item['x']),y_of(item['y'])
        draw.regular_polygon((x,y,19),5,rotation=-90,fill=(226,183,79),outline=(255,249,219))
    for gate in scene['gates']:
        x=x_of(gate['x'])
        top=y_of(gate.get('y',0))
        bottom=y_of(gate.get('y',0)+gate.get('h',scene['floorY']))
        draw.line((x,top,x,bottom),fill=(157,133,172),width=9)
    for mover in scene['movers']:
        x,y=x_of(mover['x']),y_of(mover['y'])
        draw.rounded_rectangle((x,y,x+mover['w']*scale_x,y+14),radius=7,fill=(103,143,169))

    name=OUT/f"layout-{scene['theme']}.png"
    image.save(name,optimize=True)
    print(f"{scene['theme']}  {scene['levelId']}  {name.relative_to(ROOT)}")
