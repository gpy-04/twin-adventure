"""Render licensed source meshes to orthographic sprites; Blender 4.5 headless."""
import bpy, math, json
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
out=root/'dist'/'asset-frames';out.mkdir(parents=True,exist_ok=True)
source=root/'assets'/'source'
def setup():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=True
 sc.render.resolution_x=256;sc.render.resolution_y=256;sc.render.resolution_percentage=100
 sc.render.image_settings.file_format='PNG';sc.render.film_transparent=True
 sc.view_settings.view_transform='AgX';sc.world.color=(.35,.38,.42)
 return sc
def camera(center,scale,angle=(5,-8,3)):
 sc=bpy.context.scene;bpy.ops.object.camera_add();cam=bpy.context.object;cam.name='BakeCamera';cam.data.type='ORTHO';cam.data.ortho_scale=scale
 cam.location=Vector(center)+Vector(angle).normalized()*scale*3;cam.rotation_euler=(Vector(center)-cam.location).to_track_quat('-Z','Y').to_euler();sc.camera=cam
 for loc,power,size in [((-3,-4,6),450,4),((4,2,5),650,3),((1,-5,2),90,3)]:
  bpy.ops.object.light_add(type='AREA',location=Vector(center)+Vector(loc)*scale*.4);light=bpy.context.object;light.data.energy=power*(scale/3)**2;light.data.shape='DISK';light.data.size=size*scale*.4;light.rotation_euler=(Vector(center)-light.location).to_track_quat('-Z','Y').to_euler()
def bounds(objects):
 pts=[o.matrix_world@Vector(v) for o in objects if o.type=='MESH' for v in o.bound_box]
 low=Vector(tuple(min(v[k] for v in pts) for k in range(3)));high=Vector(tuple(max(v[k] for v in pts) for k in range(3)))
 return low,high
def material_tex(name,asset):
 mat=bpy.data.materials.new(name);mat.use_nodes=True;n=mat.node_tree.nodes;link=mat.node_tree.links;bs=n.get('Principled BSDF');bs.inputs['Roughness'].default_value=.83
 for kind,target in [('Diffuse','Base Color'),('nor_gl','Normal')]:
  tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(source/f'{asset}-{kind}.jpg'),check_existing=True);tex.projection='BOX';tex.projection_blend=.25
  coord=n.get('Texture Coordinate') or n.new('ShaderNodeTexCoord');link.new(coord.outputs['Generated'],tex.inputs['Vector'])
  if kind=='Diffuse':link.new(tex.outputs['Color'],bs.inputs[target])
  else:tex.image.colorspace_settings.name='Non-Color';normal=n.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.45;link.new(tex.outputs['Color'],normal.inputs['Color']);link.new(normal.outputs['Normal'],bs.inputs[target])
 return mat
report=[]
for name,file in [('slime','Enemy'),('beetle','Crab'),('bee','Bee'),('ghost','Enemy')]:
 sc=setup();bpy.ops.import_scene.gltf(filepath=str(source/'quaternius'/f'{file}.gltf'));objects=list(bpy.context.scene.objects);low,high=bounds(objects);size=high-low;center=(high+low)/2
 actions=[(o.name,o.animation_data.action.name) for o in objects if o.animation_data and o.animation_data.action]
 # glTF NLA actions retain their original authored animation.
 for obj in objects:
  if obj.animation_data:
   tracks=obj.animation_data.nla_tracks
   if tracks:
    chosen=next((tr for tr in tracks if any(w in tr.name.lower() for w in ['walk','run','fly'])),tracks[0])
    for track in tracks:track.mute=track!=chosen
 camera(center,max(size)*1.55,(5,-8,2.1));sc.render.resolution_x=192;sc.render.resolution_y=192
 for i in range(8):
  sc.frame_set(1+i*4);sc.render.filepath=str(out/f'{name}-{i}.png');bpy.ops.render.render(write_still=True)
 report.append(dict(name=name,meshes=sum(o.type=='MESH' for o in objects),actions=actions,bounds=list(size)))
for name,file,tex in [('rock','Rock_1','mossy_rock'),('ledge','RockPlatforms_Medium','rock_face'),('tree','Tree',None)]:
 sc=setup();bpy.ops.import_scene.gltf(filepath=str(source/'quaternius'/f'{file}.gltf'));objects=list(sc.objects);low,high=bounds(objects);size=high-low;center=(high+low)/2
 if tex:
  mat=material_tex(name,tex)
  for obj in objects:
   if obj.type=='MESH':obj.data.materials.clear();obj.data.materials.append(mat)
 camera(center,max(size)*1.3,(1.4,-8,2.5));sc.render.resolution_x=512;sc.render.resolution_y=512;sc.render.filepath=str(out/f'{name}.png');bpy.ops.render.render(write_still=True)
if (source/'tree'/'tree.gltf').exists():
 sc=setup();bpy.ops.import_scene.gltf(filepath=str(source/'tree'/'tree.gltf'));objects=list(sc.objects);low,high=bounds(objects);size=high-low;center=(high+low)/2
 camera(center,max(size)*1.25,(3,-8,1.5));sc.render.resolution_x=512;sc.render.resolution_y=768;sc.render.filepath=str(out/'trunk.png');bpy.ops.render.render(write_still=True)
(out/'audit.json').write_text(json.dumps(report,indent=2))
print('ASSET_BAKE_COMPLETE',json.dumps(report))
