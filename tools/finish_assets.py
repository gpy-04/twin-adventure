"""Pack rendered sprites and prepare real-material color maps for Canvas."""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageChops
import numpy as np
root=Path(__file__).resolve().parents[1];frames=root/'dist'/'asset-frames';assets=root/'assets'
for name in ['slime','beetle','bee','ghost']:
 ims=[Image.open(frames/f'{name}-{i}.png').convert('RGBA') for i in range(8)]
 boxes=[im.getbbox() for im in ims];box=(min(b[0] for b in boxes),min(b[1] for b in boxes),max(b[2] for b in boxes),max(b[3] for b in boxes))
 atlas=Image.new('RGBA',(128*8,128))
 for i,im in enumerate(ims):
  im=im.crop(box);im.thumbnail((112,106),Image.Resampling.LANCZOS)
  atlas.alpha_composite(im,(i*128+(128-im.width)//2,116-im.height))
 atlas.save(assets/f'enemy-{name}.png',optimize=True)
for name in ['rock','ledge','tree','trunk']:
 file=frames/f'{name}.png'
 if file.exists():
  im=Image.open(file).convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((512,768),Image.Resampling.LANCZOS);im.save(assets/f'prop-{name}.png',optimize=True)
for name in ['mossy_rock','forest_floor','wood_planks','rock_face']:
 im=Image.open(assets/'source'/f'{name}-Diffuse.jpg').convert('RGB').resize((512,512),Image.Resampling.LANCZOS)
 normal=Image.open(assets/'source'/f'{name}-nor_gl.jpg').convert('RGB').resize((512,512),Image.Resampling.LANCZOS)
 n=np.asarray(normal,dtype=float)/127.5-1
 light=np.maximum(.16,n[:,:,0]*-.35+n[:,:,1]*.65+n[:,:,2]*.67)
 lit=np.asarray(im,dtype=float)*(.52+.65*light[:,:,None]);im=Image.fromarray(np.uint8(np.clip(lit,0,255)))
 im=ImageEnhance.Color(im).enhance(.85);im.save(assets/f'tex-{name}.png',optimize=True)
sheet=Image.new('RGB',(1024,600),(223,226,211))
for j,name in enumerate(['slime','beetle','bee','ghost']):sheet.paste(Image.open(assets/f'enemy-{name}.png'),(0,j*128),Image.open(assets/f'enemy-{name}.png'))
sheet.save(root/'screenshots'/'enemy-art-sheet.png')
print('Packed licensed 3D sprites and four photoreal materials.')
