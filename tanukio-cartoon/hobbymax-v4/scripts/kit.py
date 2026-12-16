import bpy,math,bmesh,random,os
from mathutils import Vector as V
def L(r,g,b): return tuple((c/255)**2.2 for c in (r,g,b))
MATS={}
def mat(name,col,rough=0.55,metal=0.0,emit=0.0):
    k=(name,col,rough,metal,emit)
    if k in MATS: return MATS[k]
    m=bpy.data.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=col+(1,); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if emit: p.inputs['Emission Color'].default_value=col+(1,); p.inputs['Emission Strength'].default_value=emit
    MATS[k]=m; return m
IMGM={}
def imgmat(path,emit=0.0):
    if path in IMGM: return IMGM[path]
    m=bpy.data.materials.new(os.path.basename(path)); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); nt.links.new(t.outputs[0],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=0.5
    if emit: nt.links.new(t.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit
    IMGM[path]=m; return m
COL=[None]
def link(o):
    (COL[0] or bpy.context.scene.collection).objects.link(o); return o
def setcol(name):
    c=bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    COL[0]=c; return c
def box(name,loc,dim,m,b=0.012,rz=0):
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bm.to_mesh(me); bm.free()
    o=link(bpy.data.objects.new(name,me)); o.location=loc; o.scale=dim; o.rotation_euler[2]=math.radians(rz); me.materials.append(m)
    if b:
        mo=o.modifiers.new('b','BEVEL'); mo.width=b/max(min(dim),0.01); mo.segments=3; mo.limit_method='ANGLE'
    return o
def cyl(name,a,b,r,m,seg=24,caps=True):
    a=V(a);b=V(b); d=b-a
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=caps,segments=seg,radius1=r,radius2=r,depth=d.length); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    o=link(bpy.data.objects.new(name,me)); o.location=(a+b)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion=V((0,0,1)).rotation_difference(d.normalized()); me.materials.append(m); return o
FONT=[None]
def text(t,loc,size,m,face='-y',align='CENTER'):
    if FONT[0] is None: FONT[0]=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.size=size; cu.align_x=align; cu.align_y='CENTER'; cu.font=FONT[0]
    o=link(bpy.data.objects.new('txt_'+t[:12],cu)); o.location=loc
    rz={'-y':0,'+y':180,'+x':90,'-x':-90}[face]
    # text default faces +z; rotate x90 -> faces -y
    o.rotation_euler=(math.radians(90),0,math.radians(rz)); cu.materials.append(m); return o
def plane(name,center,w,h,m,face='-y'):
    me=bpy.data.meshes.new(name); bm=bmesh.new()
    vs=[bm.verts.new(p) for p in ((-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2))]
    f=bm.faces.new(vs); uv=bm.loops.layers.uv.new()
    for l,c in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): l[uv].uv=c
    bm.to_mesh(me); bm.free()
    o=link(bpy.data.objects.new(name,me)); o.location=center
    o.rotation_euler[2]=math.radians({'-y':0,'+y':180,'+x':90,'-x':-90}[face]); me.materials.append(m); return o
def offset(face,d):
    return {'-y':V((0,-d,0)),'+y':V((0,d,0)),'+x':V((d,0,0)),'-x':V((-d,0,0))}[face]
