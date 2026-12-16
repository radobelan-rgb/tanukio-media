import bpy,math,random,sys,os,bmesh
sys.path.insert(0,'/tmp/lt/env'); from kit import *
from mathutils import Vector as V, Matrix as M
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
A='/mnt/project-files/tanukio-cartoon/assets/'
random.seed(7)
FZ=-0.95; HC=9.0; CZ=FZ+HC
FLOOR=mat('podlaha',L(122,118,112),0.25); TRACK=mat('okruh',L(150,144,134),0.28)
for _m,_c2 in((FLOOR,L(98,94,88)),(TRACK,L(120,114,104))):
    _nt=_m.node_tree; _p=_nt.nodes['Principled BSDF']; _c1=tuple(_p.inputs['Base Color'].default_value)
    _tc=_nt.nodes.new('ShaderNodeTexCoord'); _nz=_nt.nodes.new('ShaderNodeTexNoise'); _nz.inputs['Scale'].default_value=0.35; _nz.inputs['Detail'].default_value=8
    _nt.links.new(_tc.outputs['Object'],_nz.inputs['Vector'])
    _mx=_nt.nodes.new('ShaderNodeMix'); _mx.data_type='RGBA'; _mx.inputs[6].default_value=_c1; _mx.inputs[7].default_value=_c2+(1,)
    _nt.links.new(_nz.outputs['Fac'],_mx.inputs[0])
    _nz2=_nt.nodes.new('ShaderNodeTexNoise'); _nz2.inputs['Scale'].default_value=0.06; _nz2.inputs['Detail'].default_value=4; _nt.links.new(_tc.outputs['Object'],_nz2.inputs['Vector'])
    _cr=_nt.nodes.new('ShaderNodeMapRange'); _cr.inputs['From Min'].default_value=0.5; _cr.inputs['From Max'].default_value=0.7; _cr.inputs['To Min'].default_value=1.0; _cr.inputs['To Max'].default_value=0.72
    _nt.links.new(_nz2.outputs['Fac'],_cr.inputs['Value'])
    _mul=_nt.nodes.new('ShaderNodeMix'); _mul.data_type='RGBA'; _mul.blend_type='MULTIPLY'; _mul.inputs[0].default_value=1.0
    _nt.links.new(_mx.outputs[2],_mul.inputs[6]); _nt.links.new(_cr.outputs[0],_mul.inputs[7]); _nt.links.new(_mul.outputs[2],_p.inputs['Base Color'])
    _ro=_nt.nodes.new('ShaderNodeMapRange'); _ro.inputs['To Min'].default_value=0.1; _ro.inputs['To Max'].default_value=0.32
    _nt.links.new(_nz.outputs['Fac'],_ro.inputs['Value']); _nt.links.new(_ro.outputs[0],_p.inputs['Roughness'])
WALL=mat('stena',L(214,198,172),0.85); CEIL=mat('strop',L(188,192,196),0.8); TRUSS=mat('vaznik',L(214,216,218),0.5,0.4)
UPR=mat('stlpik',L(206,202,192),0.5,0.2); BEAM=mat('nosnik',L(232,110,30),0.45); SHELF=mat('polica',L(196,200,204),0.4,0.5)
RED=mat('cervena',L(210,58,48),0.4); YEL=mat('zlta',L(246,192,58),0.45); WHITE=mat('biela',L(240,236,228),0.5); INK=mat('cierna',L(28,26,24),0.6)
METAL=mat('kov',L(190,196,204),0.25,1.0); BLUE=mat('modra',L(36,84,140),0.45); GREEN=mat('zelena',L(60,130,70),0.5)
PAL=mat('paleta',L(196,154,100),0.75); SHRINK=mat('strecova_folia',L(214,212,204),0.12,0.0); CARD=mat('karton',L(184,146,100),0.8); WRAP=mat('folia',L(205,190,165),0.35)
LAMP=mat('lampa',L(255,250,240),0.5,0,5.0)
ATL=imgmat(A+'etikety/atlas.png')
FLG=imgmat(A+'etikety/vlajky.png')
CEN=imgmat(A+'etikety/cenovky.png')
FLAGI={n:i for i,n in enumerate(['ELECTRICAL','PAINT','TOOLS','TIMBER','BATHROOM','FLOORING','BUILDING','HOME','FASTENERS','GARDEN','SEASON','SALE'])}
def matc(c,r=0.55): return mat('p',L(*c),r)
# ---------------- bmesh helpers (all products of a module baked into one mesh) ----------------
class MB:
    def __init__(s): s.bm=bmesh.new(); s.uv=s.bm.loops.layers.uv.new(); s.mats=[]
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def box(s,c,d,m,rz=0):
        r=bmesh.ops.create_cube(s.bm,size=1,matrix=M.Translation(c)@M.Rotation(rz,4,'Z')@M.Diagonal((d[0],d[1],d[2],1)))
        i=s.mi(m)
        for f in {f for v in r['verts'] for f in v.link_faces}: f.material_index=i
    def cyl(s,c,r,h,m,seg=12):
        res=bmesh.ops.create_cone(s.bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=h,matrix=M.Translation(c))
        i=s.mi(m)
        for f in {f for v in res['verts'] for f in v.link_faces}: f.material_index=i; f.smooth=True
    def cylx(s,c,r,h,m,seg=12):  # lying along x
        res=bmesh.ops.create_cone(s.bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=h,matrix=M.Translation(c)@M.Rotation(math.pi/2,4,'Y'))
        i=s.mi(m)
        for f in {f for v in res['verts'] for f in v.link_faces}: f.material_index=i; f.smooth=True
    def label(s,c,w,h,nx,idx):  # quad facing normal nx (+1 => +x, -1 => -x), atlas cell idx
        x=c[0]; y0,y1=c[1]-w/2,c[1]+w/2; z0,z1=c[2]-h/2,c[2]+h/2
        pts=[(x,y0,z0),(x,y1,z0),(x,y1,z1),(x,y0,z1)] if nx>0 else [(x,y1,z0),(x,y0,z0),(x,y0,z1),(x,y1,z1)]
        vs=[s.bm.verts.new(p) for p in pts]; f=s.bm.faces.new(vs); f.material_index=s.mi(ATL)
        u0=(idx%4)/4; v0=1-(idx//4+1)/2
        for l,(u,v) in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): l[s.uv].uv=(u0+u*0.25,v0+v*0.5)
    def yquad(s,c,w,h,ny,m,idx,cols=4,rows=3):  # quad facing ny (+1 => +y), atlas grid cell
        x0,x1=c[0]-w/2,c[0]+w/2; y=c[1]; z0,z1=c[2]-h/2,c[2]+h/2
        pts=[(x1,y,z0),(x0,y,z0),(x0,y,z1),(x1,y,z1)] if ny>0 else [(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)]
        vs=[s.bm.verts.new(p) for p in pts]; f=s.bm.faces.new(vs); f.material_index=s.mi(m)
        u0=(idx%cols)/cols; v0=1-(idx//cols+1)/rows
        for l,(u,v) in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): l[s.uv].uv=(u0+u/cols,v0+v/rows)
    def obj(s,name,coll):
        me=bpy.data.meshes.new(name); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(m)
        o=bpy.data.objects.new(name,me); coll.objects.link(o); return o
# ---------------- product fillers for one shelf side ----------------
DEPT={
 'ELECTRICAL':dict(kind='boxes',cols=[(236,236,232),(60,110,170),(40,40,46),(246,192,58)]),
 'PAINT':dict(kind='cans',cols=[(210,58,48),(60,110,170),(246,192,58),(80,150,90),(240,240,240),(150,90,160)]),
 'TOOLS':dict(kind='tools',cols=[(232,110,30),(40,40,46),(200,40,40),(60,110,170)]),
 'TIMBER':dict(kind='planks',cols=[(214,176,122),(200,160,105),(222,190,140)]),
 'BATHROOM':dict(kind='boxes',cols=[(240,240,238),(170,200,215),(220,225,228)]),
 'FLOORING':dict(kind='rolls',cols=[(170,140,110),(120,100,80),(200,190,170),(110,120,130)]),
 'BUILDING':dict(kind='sacks',cols=[(200,200,196),(170,150,120),(230,120,40)]),
 'HOME':dict(kind='boxes',cols=[(230,200,170),(120,160,150),(200,120,110),(240,236,228)]),
 'FASTENERS':dict(kind='screws',cols=[(246,192,58),(60,110,170),(210,58,48)]),
}
def fill_side(mb,dept,x,nx,y0,y1,z,hmax,depth=0.5):
    cfg=DEPT[dept]; k=cfg['kind']; cols=cfg['cols']; xf=x+nx*depth  # front edge
    y=y0+0.04
    if k=='cans':
        c=random.choice(cols); idx=random.choice([0,1])
        r=0.085
        while y+2*r<y1-0.02:
            if random.random()<0.06: y+=2*r+0.02; c=random.choice(cols); continue
            for row in range(3):
                cx=xf-nx*(r+0.01+row*2*r+0.01)+random.uniform(-0.01,0.01); cy=y+r
                mb.cyl((cx,cy,z+0.12),r,0.24,METAL,14); mb.cyl((cx,cy,z+0.245),r*0.97,0.012,matc(c,0.4),14)
                if row==0: mb.label((cx+nx*(r+0.003),cy,z+0.12),r*1.5,0.15,nx,idx)
            if hmax>0.55:
                cx=xf-nx*(r+0.02); mb.cyl((cx,cy,z+0.38),r,0.24,METAL,14); mb.label((cx+nx*(r+0.003),cy,z+0.38),r*1.5,0.15,nx,idx)
            y+=2*r+0.012
            if random.random()<0.25: c=random.choice(cols); idx=random.choice([0,1])
            if random.random()<0.18 and hmax>0.36 and y+0.34<y1:  # paint buckets
                for row in range(2):
                    cx=xf-nx*(0.16+row*0.32); mb.cyl((cx,y+0.16,z+0.17),0.15,0.34,matc(random.choice([(240,240,236),(236,112,28)]),0.5),16)
                    if row==0: mb.label((cx+nx*0.152,y+0.16,z+0.17),0.2,0.16,nx,idx)
                y+=0.34
    elif k in('boxes','tools','screws'):
        while y<y1-0.12:
            if k=='screws': w,h,dp=0.16,0.12,0.2
            else: w=random.uniform(0.18,0.42); h=random.uniform(0.15,min(0.5,hmax-0.05)); dp=random.uniform(0.25,depth-0.02)
            if y+w>y1-0.02: break
            c=random.choice(cols); li=random.choice([3,2] if k=='screws' else [1,2,4,6,7])
            stack=max(1,int((hmax-0.05)//(h+0.005))) if k=='screws' else (2 if h<0.22 and hmax>0.5 else 1)
            facings=random.choice([1,2,3]) if k!='screws' else 3
            for st in range(stack):
                zz=z+st*(h+0.004)
                for fd in range(facings):
                    cx=xf-nx*(dp/2+0.01+fd*(dp+0.01))
                    if abs(cx-x)>depth+0.02 or nx*(cx-x)<0: break
                    mb.box((cx,y+w/2,zz+h/2),(dp,w-0.012,h),matc(c,0.6),random.uniform(-0.03,0.03))
                mb.label((xf-nx*0.008+nx*0.002,y+w/2,zz+h*0.55),(w-0.03),min(h*0.6,(w-0.03)*0.75),nx,li)
            y+=w+0.01
            if random.random()<0.07: y+=w  # gap = sold out
            if k=='boxes' and random.random()<0.1 and hmax>0.3 and y+0.3<y1:  # cable reel lying on its side
                mb.cylx((xf-nx*0.2,y+0.15,z+0.14),0.14,0.18,matc(random.choice(cols),0.5),16); y+=0.3
    elif k=='planks':
        xx=xf-0.01*nx
        while nx*(xx-x)>0.08:
            c=random.choice(cols); hh=random.choice([0.022,0.045,0.07]); ww=random.choice([0.1,0.15,0.2])
            n=int(min(hmax,0.42)//hh)-random.randint(0,3)
            for st in range(max(1,n)):
                mb.box((xx-nx*ww/2,(y0+y1)/2+random.uniform(-0.04,0.04),z+hh/2+st*hh),(ww-0.004,(y1-y0)-0.1,hh-0.003),matc(c,0.75),random.uniform(-0.004,0.004))
            xx-=nx*(ww+0.01)
    elif k=='rolls':
        while y<y1-0.3:
            c=random.choice(cols); r=random.uniform(0.09,0.14)
            for st in range(int(min(hmax,0.45)//(2*r))):
                mb.cylx((xf-nx*(depth/2),y+r,z+r+st*2*r),r,depth*0.95,matc(c,0.8),14)
            y+=2*r+0.01
    elif k=='sacks':
        while y<y1-0.3:
            c=random.choice(cols); w=0.55
            for st in range(int(min(hmax,0.5)//0.13)):
                mb.box((xf-nx*(depth/2),y+w/2,z+0.065+st*0.13),(depth*0.9,w-0.03,0.12),matc(c,0.85),random.uniform(-0.05,0.05))
            mb.label((xf+nx*0.005,y+w/2,z+0.2),0.3,0.22,nx,5)
            y+=w
BAY=2.7
def make_module(name,dept_l,dept_r,seed,coll,top=True):
    """double-sided gondola bay along y (length BAY), centered at origin, floor at z=0. Left side faces -x, right side faces +x."""
    random.seed(seed); mb=MB()
    H=6.2
    for yy in(-BAY/2,BAY/2):
        hu=H if top else 2.3
        for xx in(-0.55,0.55): mb.box((xx,yy,hu/2),(0.08,0.08,hu),UPR)
        for nx in(-1,1):  # bay marker flags sticking into the aisle
            dp=dept_l if nx<0 else dept_r; fi=FLAGI.get(dp,11)
            mb.box((nx*0.72,yy,2.42 if top else 2.05),(0.3,0.01,0.3),RED)
            for ny in(-1,1): mb.yquad((nx*0.72,yy+ny*0.0062,2.42 if top else 2.05),0.29,0.29,ny,FLG,fi)
    slat=dept_l in('TOOLS','HOME','BATHROOM','FASTENERS')
    mb.box((0,0,1.15),(0.03,BAY,2.3),mat('slatwall',L(172,98,58),0.6) if slat else mat('zad',L(214,212,206),0.6))
    if slat:
        for z in range(12): mb.box((0,0,0.2+z*0.17),(0.04,BAY,0.012),mat('slatline',L(120,66,40),0.6))
    lv=[0.12,0.58,1.04,1.5,1.96]
    peg={-1:slat and random.random()<0.7, 1:(dept_r in('TOOLS','HOME','BATHROOM','FASTENERS')) and random.random()<0.7}
    for i,z in enumerate(lv):
        for nx in(-1,1):
            if peg[nx] and i in(2,3): continue
            mb.box((nx*0.29,0,z-0.02),(0.56,BAY-0.04,0.03),SHELF)
            mb.box((nx*0.575,0,z-0.035),(0.02,BAY-0.04,0.06),SHELF)
    for i,z in enumerate(lv):
        hmax=(lv[i+1]-z-0.06) if i+1<len(lv) else 0.45
        for nx,dp in((-1,dept_l),(1,dept_r)):
            if peg[nx] and i in(2,3):
                if i==2:   # pegboard hooks with hanging blister packs, two rows
                    for zz in(1.42,1.86):
                        yy=-BAY/2+0.15; cols=DEPT[dp]['cols']
                        while yy<BAY/2-0.12:
                            c=random.choice(cols); n=random.randint(3,6)
                            mb.box((nx*0.2,yy,zz),(0.36,0.006,0.006),METAL)
                            for j in range(n):
                                mb.box((nx*(0.05+j*0.05),yy,zz-0.13),(0.02,0.13,0.2),matc(c,0.35))
                            mb.label((nx*(0.05+n*0.05-0.035+0.012),yy,zz-0.12),0.1,0.08,nx,random.choice([2,3,6]))
                            yy+=0.2
                continue
            fill_side(mb,dp,0.03*nx,nx,-BAY/2+0.04,BAY/2-0.04,z,hmax,0.52)
    # price strips
    for z in lv:
        for nx in(-1,1): mb.box((nx*0.59,0,z-0.04),(0.004,BAY-0.06,0.035),YEL)
    # pallet storage
    if top:
        CARDS2=[mat('karton',L(*c),0.8) for c in((184,146,100),(198,160,112),(170,132,90),(214,190,150),(232,228,220))]
        for z in(2.55,3.75,4.95):
            for xx in(-0.55,0.55): mb.box((xx,0,z),(0.06,BAY,0.12),BEAM)
            for py in(-0.66,0.66):
                if random.random()<0.05: continue
                mb.box((0,py,z+0.13),(1.15,1.2,0.14),PAL)
                if random.random()<0.3:
                    hh=random.uniform(0.6,0.95); mb.box((0,py,z+0.2+hh/2),(1.12,1.16,hh),SHRINK,random.uniform(-0.02,0.02)); continue
                cw=random.choice([0.38,0.57,1.14]); ch=random.uniform(0.25,0.42); nl=int(random.uniform(0.6,1.0)//ch)
                for lyr in range(max(1,nl)):
                    for ix in range(int(1.14//cw)):
                        for iy in range(2):
                            if lyr==nl-1 and random.random()<0.2: continue
                            mb.box((-0.57+cw/2+ix*cw,py-0.29+iy*0.58,z+0.2+ch/2+lyr*ch),(cw-0.01,0.57,ch-0.006),random.choice(CARDS2),random.uniform(-0.03,0.03))
                for nx in(-1,1):
                    if random.random()<0.35: mb.label((nx*0.575,py,z+0.2+0.2),0.36,0.27,nx,random.choice([1,4,5,7]))
    o=mb.obj(name,coll); return o
def make_card(name,img_l,img_r,coll):
    """LOD2: box the size of a bay, each face textured with a render of the full module"""
    mb=MB(); mb.box((0,0,3.1),(1.1,BAY,6.2),UPR)
    o=mb.obj(name,coll)
    for nx,img in((-1,img_l),(1,img_r)):
        me=bpy.data.meshes.new(name+'f'); bm=bmesh.new(); uv=bm.loops.layers.uv.new()
        x=nx*0.556; pts=[(x,-BAY/2,0),(x,BAY/2,0),(x,BAY/2,6.2),(x,-BAY/2,6.2)] if nx>0 else [(x,BAY/2,0),(x,-BAY/2,0),(x,-BAY/2,6.2),(x,BAY/2,6.2)]
        f=bm.faces.new([bm.verts.new(p) for p in pts])
        for l,c in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): l[uv].uv=c
        bm.to_mesh(me); bm.free(); me.materials.append(imgmat(img))
        fo=bpy.data.objects.new(name+'_tvar',me); coll.objects.link(fo); fo.parent=o
    return o
def asset_coll(name):
    c=bpy.data.collections.new(name); bpy.data.collections['ASSETS'].children.link(c); return c
assets=bpy.data.collections.new('ASSETS'); s.collection.children.link(assets)
PAIRS=[('ELECTRICAL','ELECTRICAL'),('PAINT','PAINT'),('TOOLS','TOOLS'),('TIMBER','TIMBER'),('BATHROOM','BATHROOM'),('FLOORING','FLOORING'),('BUILDING','BUILDING'),('HOME','HOME'),('FASTENERS','FASTENERS'),('TOOLS','FASTENERS')]
MOD={}
for a,b in PAIRS:
    for v in range(3):
        n=f'MOD_{a}_{b}_{v}'; c=asset_coll(n); make_module(n,a,b,hash(n)%1000,c); MOD[(a,b,v)]=c
for a in ('HOME','ELECTRICAL'):
    for v in range(2):
        n=f'LOW_{a}_{v}'; c=asset_coll(n); make_module(n,a,a,hash(n)%1000,c,top=False); MOD[('LOW',a,v)]=c
ENDCAP=[]
for v in range(6):
    random.seed(100+v); mb=MB(); mb.box((0,0,0.07),(1.2,0.8,0.14),PAL)
    c=random.choice([(210,58,48),(60,110,170),(246,192,58),(80,150,90),(240,236,228),(232,110,30)]); li=random.choice([1,2,4,6,7])
    h=random.uniform(0.22,0.32); w=random.choice([0.38,0.58]); nx=int(1.15//w)
    for st in range(int(random.uniform(1.0,1.5)//h)):
        for i in range(nx):
            for j in range(2):
                mb.box((-0.575+w/2+i*w,-0.2+j*0.39,0.14+h/2+st*h),(w-0.015,0.37,h-0.01),matc(c,0.55))
            yy=0.39+0.004; mb.bm  # label on +y face
            x=-0.575+w/2+i*w; z=0.14+h*0.55+st*h
            vs=[mb.bm.verts.new(p) for p in ((x+w*0.4,yy,z-h*0.3),(x-w*0.4,yy,z-h*0.3),(x-w*0.4,yy,z+h*0.3),(x+w*0.4,yy,z+h*0.3))]
            f=mb.bm.faces.new(vs); f.material_index=mb.mi(ATL); u0=(li%4)/4; v0=1-(li//4+1)/2
            for l,(u,vv) in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): l[mb.uv].uv=(u0+u*0.25,v0+vv*0.5)
    top=0.14+int(random.uniform(1.0,1.5)//h)*h
    mb.box((0,0.3,top+0.35),(0.9,0.03,0.5),YEL); ci=random.randrange(8)
    for ny in(-1,1): mb.yquad((0,0.3+ny*0.0165,top+0.35),0.86,0.43,ny,CEN,ci,cols=4,rows=2)
    c2=asset_coll(f'ENDCAP_{v}'); mb.obj(f'ENDCAP_{v}',c2); ENDCAP.append(c2)
print('modules done')
# ---------------- render LOD cards: ortho side view of each module (variant 0) ----------------
CARDDIR=A+'karty_lod/'; os.makedirs(CARDDIR,exist_ok=True)
cs=bpy.data.scenes.new('karty'); cs.render.engine='CYCLES'; cs.cycles.samples=24; cs.cycles.use_denoising=True
cs.render.resolution_x,cs.render.resolution_y=270,620; cs.view_settings.view_transform='AgX'; cs.view_settings.exposure=-0.3
wc=bpy.data.worlds.new('kw'); cs.world=wc; wc.use_nodes=True; wc.node_tree.nodes['Background'].inputs[1].default_value=1.0
wc.node_tree.nodes['Background'].inputs[0].default_value=(1,0.97,0.92,1)
cam=bpy.data.objects.new('kc',bpy.data.cameras.new('kc')); cs.collection.objects.link(cam); cs.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=6.2; cam.data.shift_x=0
inst=bpy.data.objects.new('ki',None); inst.instance_type='COLLECTION'; cs.collection.objects.link(inst)
CARDS={}
if not os.environ.get('NOCARDS'):
  for a,b in PAIRS:
    inst.instance_collection=MOD[(a,b,0)]
    for side,nx in(('L',-1),('R',1)):
        cam.location=(nx*6,0,3.1); cam.rotation_euler=(math.pi/2,0,math.pi/2 if nx>0 else -math.pi/2)
        p=CARDDIR+f'{a}_{b}_{side}.png'
        if not os.path.exists(p):
            cs.render.filepath=p; bpy.ops.render.render(write_still=True,scene='karty')
        CARDS[(a,b,side)]=p
  bpy.data.scenes.remove(cs)
  for a,b in PAIRS:
    c=asset_coll(f'KARTA_{a}_{b}'); make_card(f'KARTA_{a}_{b}',CARDS[(a,b,'L')],CARDS[(a,b,'R')],c); MOD[(a,b,'card')]=c
print('cards done')
# ---------------- store shell ----------------
setcol('STAVBA')
box('podlaha',(0,-45,FZ-0.01),(100,90,0.02),FLOOR,0)
mb=MB(); JM=mat('skara',L(60,58,56),0.6)
for x in range(-48,50,6): mb.box((x,-45,FZ+0.0045),(0.012,90,0.002),JM)
for y in range(-6,-90,-6): mb.box((0,y,FZ+0.0045),(100,0.012,0.002),JM)
for i in range(70):  # tyre marks / scuffs
    x=random.uniform(-48,48); y=random.uniform(-88,-4); a=random.uniform(0,3.14)
    mb.box((x,y,FZ+0.005),(random.uniform(0.6,2.5),0.05,0.001),mat('smuha',L(118,112,104),0.5),a)
mb.obj('skary_smuhy',COL[0])
def fplane(c,w,h,m,dz):
    me=bpy.data.meshes.new('okruh'); bm=bmesh.new(); bm.faces.new([bm.verts.new((c[0]+a*w/2,c[1]+b*h/2,FZ+dz)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('okruh',me); COL[0].objects.link(o); me.materials.append(m)
fplane((0,-10.5),96,6,TRACK,0.002); fplane((0,-46),96,7,TRACK,0.003); fplane((-46,-46),6,74,TRACK,0.0025); fplane((46.5,-46),7,74,TRACK,0.0035)
box('strop',(0,-45,CZ),(100,90,0.1),CEIL,0)
box('stena_zad',(0,-90,FZ+HC/2),(100,0.3,HC),WALL,0); box('stena_zap',(-50,-45,FZ+HC/2),(0.3,90,HC),WALL,0)
box('stena_vych_a',(50,-9.5,FZ+HC/2),(0.3,19,HC),WALL,0); box('stena_vych_b',(50,-56,FZ+HC/2),(0.3,68,HC),WALL,0)
box('stena_vych_nad',(50,-20.5,FZ+4+(HC-4)/2),(0.3,3,HC-4),WALL,0)
box('stena_pred_a',(-14,0,FZ+HC/2),(72,0.3,HC),WALL,0); box('stena_pred_b',(49,0,FZ+HC/2),(2,0.3,HC),WALL,0)
box('stena_pred_nad',(35,0,FZ+6+(HC-6)/2),(26,0.3,HC-6),WALL,0)
ORANGE=mat('fasada',L(236,112,28),0.6); DARK=mat('ram',L(50,52,56),0.4,0.6)
box('fasada_a',(-14,0.2,FZ+HC/2+0.3),(72,0.1,HC+0.6),ORANGE,0); box('fasada_b',(49,0.2,FZ+HC/2+0.3),(2,0.1,HC+0.6),ORANGE,0); box('fasada_nad',(35,0.2,FZ+6+(HC-6)/2+0.3),(26,0.1,HC-6+0.6),ORANGE,0)
box('fasada_vych',(50.2,-2.5,FZ+HC/2+0.3),(0.1,5,HC+0.6),ORANGE,0)
for i in range(11):
    if i in(4,5,6): continue
    box('ram_okno',(22+i*2.6,0.05,FZ+3),(0.12,0.2,6),DARK,0)
for x in(31.6,38.4): box('ram_dvere',(x,0.05,FZ+3),(0.2,0.25,6),DARK,0)
box('ram_dvere_hore',(35,0.05,FZ+2.75),(6.9,0.25,0.18),DARK,0)
box('ram_horny',(35,0.05,FZ+6),(26,0.2,0.15),DARK,0)
for xa,xb in((22,31.6),(38.4,48)): box('ram_stred',((xa+xb)/2,0.05,FZ+3.2),(xb-xa,0.2,0.08),DARK,0)
box('striska',(35,2.6,FZ+6.3),(18,5.2,0.45),DARK,0)
box('striska_lem',(35,5.15,FZ+6.3),(18,0.1,0.5),ORANGE,0)
for x in(26.5,43.5): cyl('striska_stlp',(x,4.9,FZ),(x,4.9,FZ+6.1),0.16,DARK,16)
for x in range(27,44,3):
    box('striska_svetlo',(x+0.5,2.6,FZ+6.06),(0.8,0.8,0.03),mat('downl',L(255,236,200),0.3,0,8.0),0)
box('logo_ramp',(35,0.75,FZ+8.3),(26,1.2,3.4),WHITE,0.06)
lg=text('HOBBY MAX',(35,1.37,FZ+8.05),2.3,mat('logo',L(236,112,28),0.35,0,0.6),'+y'); lg.data.extrude=0.12; lg.data.bevel_depth=0.015
text('DIY · GARDEN · HOME',(35,1.37,FZ+7.05),0.45,INK,'+y')
lg2=text('HOBBY MAX',(5,0.33,FZ+6.6),1.7,WHITE,'+y'); lg2.data.extrude=0.06
for x in range(-44,20,6): box('okno_pas',(x,0.28,FZ+3.6),(4.6,0.04,1.1),mat('okno_tmave',L(44,58,74),0.08,0.4),0); box('okno_ram',(x,0.24,FZ+3.6),(4.8,0.03,1.3),DARK,0)
TEAL=mat('pas',L(38,120,120),0.6)
for c,d in(((0,-89.8,FZ+6.8),(100,0.05,1.0)),((-49.8,-45,FZ+6.8),(0.05,90,1.0)),((-11,-0.2,FZ+6.8),(78,0.05,1.0))): box('pas_stena',c,d,TEAL,0)
GLASS=mat('sklo',L(200,225,235),0.05); GLASS.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=0.95
for i in range(10):
    if i in(4,5): continue
    box('sklo_fasada',(23.3+i*2.6,0,FZ+3),(2.5,0.03,6),GLASS,0)
box('sklo_dvere_L',(32.9,0.03,FZ+1.33),(2.3,0.03,2.66),GLASS,0); box('sklo_dvere_P',(37.1,-0.03,FZ+1.33),(2.3,0.03,2.66),GLASS,0); box('sklo_nad_dvermi',(35,0,FZ+4.4),(6.6,0.03,3.1),GLASS,0)
# trusses + lights
for y in range(-3,-90,-6):
    box('vaznik',(0,y,CZ-0.5),(100,0.25,0.6),TRUSS,0)
for x in range(-48,50,3): box('trapez',(x,-45,CZ-0.08),(0.12,90,0.1),TRUSS,0)
PIPE=mat('sprinkler',L(200,40,36),0.4,0.3); DUCT=mat('vzduchotechnika',L(200,204,208),0.3,0.9)
for y in range(-5,-90,-9): cyl('sprinkler',(-49,y,CZ-1.0),(49,y,CZ-1.0),0.05,PIPE,10)
for x in(-30,2,30): cyl('potrubie',(x,-2,CZ-1.4),(x,-88,CZ-1.4),0.45,DUCT,20)
for x in [-13+4.2*k+2.1 for k in range(12)]+[39.5]:
    for y in range(-15,-42,4): box('led_pas',(x,y-1.75,CZ-2.6),(0.12,3.4,0.05),LAMP,0)
for x in [-41+5.5*k+2.75 for k in range(15)]:
    for y in range(-51,-80,4): box('led_pas',(x,y-1.75,CZ-2.6),(0.12,3.4,0.05),LAMP,0)
for y in range(-6,-88,-8):
    for x in range(-44,46,8):
        box('lampa',(x,y,CZ-1.6),(0.25,3.0,0.06),LAMP,0)
        l=bpy.data.objects.new('svetlo',bpy.data.lights.new('svetlo','AREA')); COL[0].objects.link(l)
        l.location=(x,y,CZ-1.65); l.data.shape='RECTANGLE'; l.data.size=0.25; l.data.size_y=3.0; l.data.energy=750; l.data.color=(1,0.92,0.82)
# ---------------- gondola rows (instances, LOD by distance to camera route) ----------------
ROUTE=[(35,-1),(35,-9),(43.6,-9),(-46,-9),(-46,-46),(48,-46),(48,-28),(43.6,-28),(43.6,-12),(48,-18),(54,-18),(65,-28),(54,-18),(46,-9),(-24,-9),(-24,-5)]
def dseg(p,a,b):
    p,a,b=V(p),V(a),V(b); ab=b-a; t=max(0,min(1,(p-a).dot(ab)/max(ab.length_squared,1e-9))); return (a+ab*t-p).length
def near(p): return min(dseg(p,a,b) for a,b in zip(ROUTE,ROUTE[1:]))
setcol('REGALY'); stats={'full':0,'card':0}
def place(coll,loc,rz=0):
    o=bpy.data.objects.new('regal',None); o.instance_type='COLLECTION'; o.instance_collection=coll
    o.location=loc; o.rotation_euler[2]=rz; COL[0].objects.link(o); return o
def row(x,y0,n,da,db,end_signs=True):
    for i in range(n):
        y=y0-BAY/2-i*BAY; d=near((x,y))
        rz=math.pi if random.random()<0.5 else 0
        a,b=(db,da) if rz else (da,db)
        if d<14: place(MOD[(da,db,random.randrange(3))],(x,y,FZ),rz); stats['full']+=1
        else: place(MOD.get((da,db,'card'),MOD[(da,db,0)]),(x,y,FZ),0); stats['card']+=1
    # end caps (promo stacks) on both ends
    for yy,sg in((y0+0.45,1),(y0-n*BAY-0.45,-1)):
        place(ENDCAP[random.randrange(len(ENDCAP))],(x,yy,FZ),0 if sg>0 else math.pi)
FRONT=[('ELECTRICAL','ELECTRICAL')]*3+[('PAINT','PAINT')]*3+[('TOOLS','TOOLS')]*4+[('TIMBER','TIMBER')]*3
for k in range(13):
    x=-13+4.2*k; da,db=FRONT[k]; row(x,-14.5,10,da,db)
BACK=[('BATHROOM','BATHROOM')]*4+[('FLOORING','FLOORING')]*4+[('BUILDING','BUILDING')]*4+[('HOME','HOME')]*4
for k in range(16):
    x=-41+5.5*k; da,db=BACK[k]; row(x,-50.5,11,da,db)
# aisle 14 racks (fasteners) x 41..42.2 and 45..46.2, y -12..-26 (5 bays)
for i in range(5):
    y=-12.2-BAY/2-i*BAY
    place(MOD[('TOOLS','FASTENERS',i%3)],(41.6,y,FZ),0)      # right side (+x) faces aisle 14
    place(MOD[('FASTENERS','TOOLS',i%3)] if ('FASTENERS','TOOLS',0) in MOD else MOD[('TOOLS','FASTENERS',(i+1)%3)],(45.6,y,FZ),math.pi)
print('racks',stats)
# seasonal zone (front-west) pallets and towers
setcol('SEZONA')
for k in range(6):
    for i in range(9): place(MOD[('LOW',random.choice(['HOME','ELECTRICAL']),random.randrange(2))],(-40+4.2*k,-15.85-i*BAY,FZ),0)
for i in range(14):
    x=random.uniform(-41,-18); y=random.choice([-14.6,-41.6])+random.uniform(-0.3,0.3)
    box('sez_paleta',(x,y,FZ+0.07),(1.2,0.8,0.14),PAL,0.005)
    h=random.uniform(0.6,1.6); box('sez_tovar',(x,y,FZ+0.14+h/2),(1.15,0.75,h),matc(random.choice([(210,58,48),(60,130,70),(246,192,58),(240,236,228)])),0.02)

# wall racking (west + back), simple pallet boxes
# perimeter wall racking = same modules (half hidden in wall), LOD by route distance
WALLD=[('HOME','HOME'),('BUILDING','BUILDING'),('FLOORING','FLOORING'),('BATHROOM','BATHROOM')]
for i in range(26):
    y=-14-BAY/2-i*BAY; d=WALLD[(i//7)%4]; m=MOD[(d[0],d[1],random.randrange(3))] if near((-49,y))<14 else MOD.get((d[0],d[1],'card'),MOD[(d[0],d[1],0)])
    place(m,(-49.4,y,FZ),0)
for i in range(34):
    x=-45+BAY/2+i*BAY; d=WALLD[(i//9)%4]; m=MOD[(d[0],d[1],random.randrange(3))] if near((x,-89))<14 else MOD.get((d[0],d[1],'card'),MOD[(d[0],d[1],0)])
    place(m,(x,-89.4,FZ),math.pi/2)
# department banners on walls above the racking
for y,t in((-25,'HOME & STORAGE'),(-45,'BUILDING MATERIALS'),(-65,'FLOORING'),(-80,'BATHROOM')):
    box('banner',(-49.6,y,FZ+7.4),(0.06,12,1.4),BEAM,0); text(t,(-49.55,y,FZ+7.4),0.8,WHITE,'+x')
for x,t in((-30,'GARDEN TOOLS'),(-5,'BUILDING MATERIALS'),(20,'KITCHEN'),(40,'DOORS & WINDOWS')):
    box('banner',(x,-89.6,FZ+7.4),(14,0.06,1.4),BEAM,0); text(t,(x,-89.55,FZ+7.4),0.8,WHITE,'+y')
# open cartons, loose pallets and boxes along aisles (aisle clutter)
for i in range(40):
    if random.random()<0.5: x=-13+4.2*random.randrange(12)+random.choice([0.95,3.25]); y=random.uniform(-16,-40)
    else: x=-41+5.5*random.randrange(15)+random.choice([0.95,4.55]); y=random.uniform(-52,-78)
    r=random.random()
    if r<0.4:
        box('otvorena_krabica',(x,y,FZ+0.2),(0.5,0.4,0.4),CARD,0.01); box('klapa',(x+0.3,y,FZ+0.42),(0.02,0.4,0.25),CARD,0.005)
    elif r<0.7:
        box('paleta_volna',(x,y,FZ+0.07),(0.8,1.2,0.14),PAL,0.005); hh=random.uniform(0.3,1.1); box('paleta_tovar',(x,y,FZ+0.14+hh/2),(0.78,1.15,hh),random.choice([SHRINK,CARD]),0.02)
    else:
        for j in range(random.randint(2,4)): box('krabica_zem',(x+random.uniform(-0.2,0.2),y+random.uniform(-0.3,0.3),FZ+0.15+j*0.28),(0.45,0.35,0.28),CARD,0.01,random.uniform(-20,20))
# ---------------- hanging signs ----------------
setcol('TABULE')
SIGN=mat('tabula',L(36,84,140),0.45)
def hang(x,y,w,h,z,lines,face='+y',bg=SIGN,fg=WHITE):
    box('tabula',(x,y,z),(w if face in('+y','-y') else 0.06,0.06 if face in('+y','-y') else w,h),bg,0)
    for dx in(-w*0.35,w*0.35):
        p=(x+dx,y,z) if face in('+y','-y') else (x,y+dx,z); cyl('lanko',(p[0],p[1],z+h/2),(p[0],p[1],CZ),0.006,INK)
    for f2 in((face,{'+y':'-y','-y':'+y','+x':'-x','-x':'+x'}[face])):
        for j,(t,sz,col) in enumerate(lines):
            o=V((x,y,z+h*0.22-j*h*0.42))+offset(f2,0.035); text(t,o,sz,col,f2)
for name,x in(('ELECTRICAL',-8.8),('PAINT',3.8),('TOOLS',18.5),('TIMBER',33)):
    hang(x,-12.8,7,1.2,6.4,[(name,0.75,WHITE)],bg=BEAM)
for name,x in(('BATHROOM',-32.75),('FLOORING',-10.75),('BUILDING',11.25),('HOME',33.25)):
    hang(x,-48.6,8,1.2,6.4,[(name,0.75,WHITE)],bg=BEAM)
hang(-29,-28,9,1.4,6.6,[('SEASONAL DEALS',0.7,WHITE)],bg=RED)
box('banner_zap',(-49.8,-10.5,FZ+5),(0.05,14,2.2),RED,0); text('HOBBY MAX',(-49.75,-10.5,FZ+5.2),1.2,WHITE,'+x'); text('EVERYTHING FOR YOUR HOME',(-49.75,-10.5,FZ+4.3),0.4,YEL,'+x')
for k in range(12):
    x=-13+4.2*k+2.1; hang(x,-14.2,1.6,0.9,5.9,[(f'AISLE {k+1}',0.26,WHITE),('',0.1,WHITE)])
x13=39.5; hang(x13,-14.2,1.6,0.9,5.9,[('AISLE 13',0.26,WHITE)])
for k in range(15):
    x=-41+5.5*k+2.75; hang(x,-50.2,1.6,0.9,5.9,[(f'AISLE {k+15}',0.26,WHITE)])
hang(43.6,-11.6,2.4,1.0,4.6,[('AISLE 14',0.3,WHITE),('FASTENERS',0.2,YEL)])
for i in range(14):
    if i<7: x=-13+4.2*random.randrange(12)+2.1; y=random.uniform(-18,-38)
    else: x=-41+5.5*random.randrange(15)+2.75; y=random.uniform(-54,-76)
    hang(x,y,1.3,0.7,5.6,[(random.choice(['LOW PRICE','NEW','SALE','-20%','BEST BUY']),0.22,RED)],bg=YEL)
# ---------------- stops / props ----------------
setcol('REKVIZITY')
# 1 aisle 14 tape
TAPE=mat('paska',L(246,192,58),0.4)
for z in(0.2,0.75): box('paska',(43.6,-12.0,FZ+z+0.2),(3.0,0.012,0.08),TAPE,0)
box('cedula_zatvorene',(43.6,-11.98,FZ+0.9),(1.4,0.02,0.55),WHITE,0)
text('AISLE CLOSED',(43.6,-11.96,FZ+1.02),0.15,RED,'+y'); text('PLEASE FOLLOW THE ARROWS',(43.6,-11.96,FZ+0.8),0.075,INK,'+y')
for x in(42.1,45.1): cyl('kuzel',(x,-11.9,FZ),(x,-11.9,FZ+0.7),0.12,BEAM)
# entrance map + banner
MEGA=mat('mega',L(220,40,36),0.4,0,1.2); MEGAT=mat('megat',L(255,250,235),0.3,0,4.0)
box('mega_banner',(35,-0.5,FZ+4.4),(6,0.06,1.1),MEGA,0); text('MEGA SALE TODAY',(35,-0.54,FZ+4.4),0.6,MEGAT,'-y'); text('MEGA SALE TODAY',(35,-0.46,FZ+4.4),0.6,MEGAT,'+y')
box('mapa',(38.5,-3.5,FZ+1.55),(1.5,0.06,1.25),WHITE,0)
plane('mapa_obraz',(38.5,-3.465,FZ+1.55),1.4,1.1,imgmat(A+'etikety/mapa_velka.png'),'+y')
cyl('mapa_noha',(38.5,-3.5,FZ),(38.5,-3.5,FZ+0.95),0.04,INK)
plane('mapa_zadna',(38.5,-3.535,FZ+1.55),1.4,1.1,imgmat(A+'etikety/mapa_zadna.png'),'-y')
# 2 bulbs pallet BUY 2 GET 1
mb=MB(); mb.box((0,0,0.07),(1.2,0.8,0.14),PAL)
for i in range(6):
    for j in range(4):
        for st in range(3): mb.box((-0.5+i*0.2,-0.3+j*0.2,0.14+0.1+st*0.2),(0.18,0.18,0.19),matc((250,246,236),0.5))
        mb.label((-0.5+i*0.2,-0.395,0.14+0.12),0.16,0.12,-1,6) if False else None
o=mb.obj('ziarovky',COL[0]); o.location=(15,-12.8,FZ)
box('stojan_21',(15,-12.3,FZ+1.25),(1.0,0.04,0.7),YEL,0); text('BUY 2',(15,-12.27,FZ+1.38),0.3,RED,'+y'); text('GET 1 FREE',(15,-12.27,FZ+1.1),0.17,INK,'+y')
cyl('stojan_noha',(15,-12.3,FZ+0.75),(15,-12.3,FZ+0.9),0.015,INK)
# 3 $50 gift card stand
box('gc_stojan',(-28,-12.6,FZ+1.35),(1.0,0.06,1.1),mat('gc',L(40,40,46),0.4),0)
text('SPEND $50',(-28,-12.56,FZ+1.7),0.17,YEL,'+y'); text('GET A $10 GIFT CARD!',(-28,-12.56,FZ+1.48),0.095,WHITE,'+y')
text('$36.02 TO GO',(-28,-12.56,FZ+1.12),0.09,mat('led',L(90,255,140),0.4,0,4.0),'+y')
cyl('gc_noha',(-28,-12.6,FZ),(-28,-12.6,FZ+0.8),0.04,INK)
# 4 ProClub kiosk (west side, faces west)
box('kiosk_telo',(-43.6,-30,FZ+0.75),(0.5,0.7,1.5),mat('kiosk',L(230,226,214),0.4),0.03)
box('kiosk_obrazovka',(-43.86,-30,FZ+1.3),(0.01,0.55,0.4),mat('kscr',L(60,120,200),0.3,0,2.0),0)
text('JOIN PROCLUB',(-43.87,-30,FZ+1.42),0.07,WHITE,'-x'); text("MEMBERS SAVE ON TODAY'S MEGA DEAL",(-43.87,-30,FZ+1.28),0.03,YEL,'-x')
hang(-43.6,-30,2.2,0.5,3.2,[('PROCLUB',0.3,WHITE)],face='+x',bg=RED)
# 5 drill under spotlight (cross aisle)
cyl('podstavec',(-10,-44.2,FZ),(-10,-44.2,FZ+0.9),0.3,mat('pod',L(40,40,46),0.4),seg=48)
box('vrtacka_telo',(-10,-44.2,FZ+1.1),(0.5,0.16,0.22),mat('vrt',L(230,120,30),0.35),0.02)
box('vrtacka_rukovat',(-9.88,-44.2,FZ+0.93),(0.12,0.12,0.3),mat('vrtc',L(40,40,40),0.5),0.02)
cyl('vrtacka_hrot',(-10.25,-44.2,FZ+1.1),(-10.45,-44.2,FZ+1.1),0.018,METAL)
box('vrt_tabula',(-10,-43.6,FZ+1.75),(1.4,0.04,0.65),YEL,0)
text('MR. RACCOON, YOU HAVE THE BITS.',(-10,-43.63,FZ+1.92),0.07,INK,'-y'); text('COMPLETE THE SET!',(-10,-43.63,FZ+1.75),0.11,RED,'-y'); text('DRILL $89 · SAVE $25',(-10,-43.63,FZ+1.56),0.09,INK,'-y')
sp=bpy.data.objects.new('reflektor_vrt',bpy.data.lights.new('reflektor_vrt','SPOT')); COL[0].objects.link(sp); sp.location=(-10,-45.5,FZ+5); sp.rotation_euler=(math.radians(-15),0,0); sp.data.energy=1500; sp.data.spot_size=math.radians(22); sp.data.color=(1,0.9,0.75)
# 6 LED board over cross aisle, facing west
box('led_tabula',(15,-46,FZ+4.4),(0.12,5.5,0.7),mat('ledbg',L(15,15,18),0.4),0)
text('MEGA DEAL SOON, MR. RACCOON.',(14.93,-46,FZ+4.53),0.2,mat('ledt',L(255,150,40),0.4,0,5.0),'-x'); text('MEMBERS SAVE EXTRA.',(14.93,-46,FZ+4.27),0.16,mat('ledt',L(255,150,40),0.4,0,5.0),'-x')
for dy in(-2.4,2.4): cyl('drot',(15,-46+dy,FZ+4.75),(15,-46+dy,CZ),0.006,INK)
# 7 loose screws bin in aisle 14
GALV=mat('galv',L(176,182,188),0.3,0.8)
box('kos_stojan',(43.6,-22,FZ+0.4),(1.0,0.62,0.8),mat('kos',L(70,80,92),0.45,0.3),0.01)
mb=MB()
for i in range(3):
    for j in range(2):
        bx,by=-0.33+i*0.33,-0.15+j*0.3
        mb.box((bx,by,0.06),(0.31,0.28,0.12),GALV)
        for k in range(45): mb.cyl((bx+random.uniform(-0.12,0.12),by+random.uniform(-0.11,0.11),0.12+random.uniform(0,0.012)),0.006,0.035,METAL if (i+j)%2 else mat('mosadz',L(200,160,70),0.3,1.0),6)
o=mb.obj('skrutky',COL[0]); o.location=(43.6,-22,FZ+0.8)
cyl('kos_tyc',(43.6,-22,FZ+0.92),(43.6,-22,FZ+1.75),0.015,INK)
box('kos_hlavicka',(43.6,-22,FZ+1.9),(0.9,0.03,0.34),YEL,0)
for f,yo in(('+y',0.017),('-y',-0.017)):
    text('LOOSE SCREWS',(43.6,-22+yo,FZ+1.97),0.085,INK,f); text('$0.20 EACH · $5 MINIMUM PER BAG',(43.6,-22+yo,FZ+1.84),0.04,RED,f)
for yy,f in((-21.689,'+y'),(-22.311,'-y')):
    box('kos_cena',(43.6,yy,FZ+0.62),(0.5,0.01,0.16),YEL,0)
    text('$0.20 EACH',(43.6,yy+(0.006 if f=='+y' else -0.006),FZ+0.66),0.055,INK,f); text('LOOSE SCREWS: $5 MINIMUM PER BAG',(43.6,yy+(0.006 if f=='+y' else -0.006),FZ+0.58),0.024,RED,f)
# floor arrows along route
setcol('SIPKY')
ARR=mat('sipka',L(240,120,20),0.45)
def arrow(x,y,ang):
    me=bpy.data.meshes.new('sipka'); bm=bmesh.new()
    pts=[(-0.2,0),(0.2,0),(0.2,0.6),(0.45,0.6),(0,1.15),(-0.45,0.6),(-0.2,0.6)]
    bm.faces.new([bm.verts.new((px,py,0)) for px,py in pts]); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('sipka',me); COL[0].objects.link(o); o.location=(x,y,FZ+0.004); o.rotation_euler[2]=ang; me.materials.append(ARR)
AR=[(35,-1),(35,-9),(-46,-9),(-46,-46),(48,-46),(48,-28),(43.6,-28),(43.6,-14)]
for a,b in zip(AR,AR[1:]):
    a,b=V(a),V(b); d=b-a; n=int(d.length/4); ang=math.atan2(d.y,d.x)-math.pi/2
    for i in range(n): p=a+d*((i+0.5)/n); arrow(p.x,p.y,ang)
# ---------------- garden center ----------------
setcol('ZAHRADA')
GX0,GX1,GY0,GY1,GH=50,80,-5,-60,6.5
PAV=mat('dlazba',L(150,140,130),0.7); _nt=PAV.node_tree; _p=_nt.nodes['Principled BSDF']
_b=_nt.nodes.new('ShaderNodeTexBrick'); _b.inputs['Scale'].default_value=4.0; _b.inputs['Color1'].default_value=L(158,146,134)+(1,); _b.inputs['Color2'].default_value=L(134,124,114)+(1,); _b.inputs['Mortar'].default_value=L(96,90,84)+(1,)
_b.inputs['Mortar Size'].default_value=0.004; _b.inputs['Brick Width'].default_value=0.2; _b.inputs['Row Height'].default_value=0.1
_tc=_nt.nodes.new('ShaderNodeTexCoord'); _nt.links.new(_tc.outputs['Object'],_b.inputs['Vector']); _nt.links.new(_b.outputs['Color'],_p.inputs['Base Color'])
box('z_podlaha',(65,-32.5,FZ-0.01),(30,55,0.02),PAV,0)
box('z_stena_v',(GX1,-32.5,FZ+GH/2),(0.2,55,GH),GLASS,0); box('z_stena_s',(65,GY0,FZ+GH/2),(30,0.2,GH),GLASS,0); box('z_stena_j',(65,GY1,FZ+GH/2),(30,0.2,GH),GLASS,0)
box('z_strecha',(65,-32.5,FZ+GH),(30,55,0.03),GLASS,0)
ZK=mat('zkov',L(70,96,80),0.4,0.5)
for x in range(50,81,5): box('z_rebro',(x,-32.5,FZ+GH-0.1),(0.12,55,0.2),ZK,0)
for x in range(50,81,5):
    for y in range(-5,-61,5): box('z_stlp',(x,y,FZ+GH/2),(0.12,0.12,GH),ZK,0)
for y in range(-5,-61,5): box('z_vaznik',(65,y,FZ+GH-0.2),(30,0.15,0.3),mat('zkov',L(60,90,70),0.4,0.5),0)
for z in(2.2,4.4): box('z_pricka',(65,GY0+0.12,FZ+z),(30,0.1,0.1),ZK,0)
box('z_tabula',(65,GY0+0.25,FZ+GH+0.75),(22,0.2,1.5),mat('zelena_t',L(60,130,70),0.5),0.03)
text('GARDEN CENTER',(65,GY0+0.37,FZ+GH+0.75),1.0,WHITE,'+y')
pass  # sky backdrop removed (world gradient now)
sun=bpy.data.objects.new('slnko',bpy.data.lights.new('slnko','SUN')); COL[0].objects.link(sun); sun.rotation_euler=(math.radians(50),math.radians(15),math.radians(200)); sun.data.energy=3.5; sun.data.color=(1,0.85,0.65)
POT=mat('kvetinac',L(180,90,60),0.7); LEAF=[mat('list',L(*c),0.6) for c in((60,130,60),(80,150,70),(40,110,60),(120,160,70))]
FLOW=[mat('kvet',L(*c),0.5) for c in((220,60,90),(250,200,60),(240,240,240),(150,90,200))]
mb=MB()
for i in range(40):
    x,y=(i%8)*0.3-1.05,(i//8)*0.3-0.6; mb.cyl((x,y,0.08),0.1,0.16,POT,10)
    res=bmesh.ops.create_icosphere(mb.bm,subdivisions=2,radius=0.14,matrix=M.Translation((x,y,0.28)))
    im=mb.mi(random.choice(LEAF))
    for f in {f for v in res['verts'] for f in v.link_faces}: f.material_index=im; f.smooth=True
    if random.random()<0.6:
        res=bmesh.ops.create_icosphere(mb.bm,subdivisions=1,radius=0.06,matrix=M.Translation((x+0.05,y,0.4)))
        im=mb.mi(random.choice(FLOW))
        for f in {f for v in res['verts'] for f in v.link_faces}: f.material_index=im
mb.box((0,0,-0.03),(2.5,1.6,0.06),mat('stol_drevo',L(150,108,68),0.7))
for xx in(-1.2,1.2):
    for yy in(-0.75,0.75): mb.box((xx,yy,-0.45),(0.05,0.05,0.8),UPR)
pc=asset_coll('ASSET_stol_rastliny'); mb.obj('stol_rastliny',pc)
for k,x in enumerate((54,58.5,72,76.5)):
    for j in range(8):
        o=bpy.data.objects.new('stol',None); o.instance_type='COLLECTION'; o.instance_collection=pc; o.location=(x,-37-j*2.8,FZ+0.83); o.rotation_euler[2]=math.pi/2; COL[0].objects.link(o)
    hang(x+2.25 if k%2==0 else x-2.25,-35 if k%2==0 else -39,1.6,0.8,4.2,[(f'AISLE {30+k}',0.24,WHITE)],bg=GREEN)
hang(65,-8,8,1.3,4.8,[('GARDEN',0.8,WHITE)],bg=GREEN,face='+y')
# mower podium
# hero robot mower: low wide plinth, big stylized model (rounded shell, skirt, bumper, LED strip, display)
cyl('kosacka_podium',(65,-28,FZ),(65,-28,FZ+0.16),0.7,mat('podlem',L(60,150,95),0.4),seg=64)
cyl('kosacka_podium_lem',(65,-28,FZ+0.16),(65,-28,FZ+0.17),0.64,mat('podium',L(236,232,222),0.35),seg=64)
# robot mower: Meshy model from an unbranded reference (real 2026 ~$1,000 class proportions, 62x45x27 cm), linked asset
MZ=FZ+0.17
with bpy.data.libraries.load(A+'kosacka/kosacka.blend',link=True) as (src,dst): dst.collections=['KOSACKA']
o=bpy.data.objects.new('kosacka',None); o.instance_type='COLLECTION'; o.instance_collection=dst.collections[0]
o.location=(65,-28,MZ); o.rotation_euler[2]=math.radians(-65); COL[0].objects.link(o)
box('kosacka_tabula',(65,-29.2,FZ+1.9),(3.2,0.05,1.8),YEL,0)
text('ROBOT MOWER',(65,-29.17,FZ+2.5),0.26,INK,'+y'); text('$1,000',(65.8,-29.17,FZ+2.08),0.24,mat('sedy',L(120,120,120),0.5),'+y'); text('$100',(64.3,-29.17,FZ+2.08),0.4,RED,'+y')
box('pas90',(65,-29.16,FZ+1.45),(3.0,0.02,0.55),RED,0); text('90% OFF · LAST ONE',(65,-29.14,FZ+1.45),0.3,WHITE,'+y')
box('odpocet',(65,-29.18,FZ+3.15),(1.8,0.04,0.45),mat('odp',L(15,15,18),0.4),0); text('DEAL ENDS IN 0:42',(65,-29.15,FZ+3.15),0.17,mat('ledr',L(255,60,40),0.4,0,5.0),'+y')
box('display_model',(65,-27.22,FZ+0.1),(0.8,0.12,0.18),WHITE,0); text('DISPLAY MODEL',(65,-27.155,FZ+0.14),0.06,INK,'+y'); text('LAST BOXED UNIT: AISLE 31 >',(65,-27.155,FZ+0.065),0.04,RED,'+y')
sp=bpy.data.objects.new('reflektor_kos',bpy.data.lights.new('reflektor_kos','SPOT')); COL[0].objects.link(sp); sp.location=(65,-25,FZ+5.5); sp.rotation_euler=(math.radians(25),0,0); sp.data.energy=3500; sp.data.spot_size=math.radians(22); sp.data.color=(1,0.92,0.8)
for x,y in((61.5,-25),(68.5,-25),(61.5,-31),(68.5,-31),(57,-14),(73,-14),(57,-20),(73,-20)):
    o=bpy.data.objects.new('stol',None); o.instance_type='COLLECTION'; o.instance_collection=pc; o.location=(x,y,FZ+0.83); COL[0].objects.link(o)
for i in range(8):
    x=random.choice([53,77]); y=-10-i*2.2
    box('hnojivo',(x,y,FZ+0.45),(1.1,1.0,0.75),mat('hn',L(140,110,70),0.8),0.05)
for x in(57,73):
    for y in(-15,-30,-45):
        l=bpy.data.objects.new('zahrada_svetlo',bpy.data.lights.new('zahrada_svetlo','AREA')); COL[0].objects.link(l)
        l.location=(x,y,FZ+GH-0.5); l.data.size=4; l.data.energy=1800; l.data.color=(1,0.88,0.7)
# potted trees + big plants in garden
mb=MB(); TR=mat('kmen',L(110,80,56),0.8)
mb.cyl((0,0,0.2),0.28,0.4,mat('kvetinac2',L(60,60,62),0.6),14); mb.cyl((0,0,1.0),0.05,1.4,TR,8)
for k in range(3):
    res=bmesh.ops.create_icosphere(mb.bm,subdivisions=2,radius=0.55-k*0.1,matrix=M.Translation((random.uniform(-0.2,0.2),random.uniform(-0.2,0.2),1.7+k*0.45)))
    im=mb.mi(random.choice(LEAF))
    for f in {f for v in res['verts'] for f in v.link_faces}: f.material_index=im; f.smooth=True
tc=asset_coll('ASSET_strom'); mb.obj('strom',tc)
for i in range(46):
    x=random.choice([random.uniform(52,56),random.uniform(74,78.5)]); y=random.uniform(-6.5,-58)
    if -34>y>-60 and (52<x<56 or 74<x<79) : x+=0
    o=bpy.data.objects.new('strom',None); o.instance_type='COLLECTION'; o.instance_collection=tc; o.location=(x,y,FZ); sc=random.uniform(0.7,1.5); o.scale=(sc,sc,sc); o.rotation_euler[2]=random.uniform(0,6.28); COL[0].objects.link(o)
for i in range(60):
    x=random.uniform(51,79); y=random.uniform(-6,-12)
    o=bpy.data.objects.new('strom',None); o.instance_type='COLLECTION'; o.instance_collection=tc; o.location=(x,y,FZ); sc=random.uniform(0.4,0.8); o.scale=(sc,sc,sc); COL[0].objects.link(o)
for i in range(10):
    box('zemina_paleta',(random.choice([61,69]),-40-i*1.8,FZ+0.07),(1.2,1.0,0.14),PAL,0.005)
    for st in range(5): box('zemina_vrece',(random.choice([61,69])+0.0,-40-i*1.8,FZ+0.2+st*0.13),(1.15,0.95,0.12),mat('vrece',L(60,110,60),0.7),0.04)
# ---------------- clutter: carts, ladders, flatbeds, promo boards ----------------
setcol('DOPLNKY')
CARTM=mat('vozik',L(180,186,192),0.3,0.9); CARTO=mat('vozik_ruc',L(236,112,28),0.5)
def cart_asset():
    mb=MB(); W0,W1,L0,L1,Z0,Z1=0.46,0.56,0.78,0.92,0.45,0.95
    for z,w,l in((Z0,W0,L0),(Z0+0.17,W0+0.033,L0+0.047),(Z0+0.33,W0+0.067,L0+0.093),(Z1,W1,L1)):
        mb.box((w/2,0,z),(0.016,l,0.016),CARTM); mb.box((-w/2,0,z),(0.016,l,0.016),CARTM); mb.box((0,l/2,z),(w,0.016,0.016),CARTM); mb.box((0,-l/2,z),(w,0.016,0.016),CARTM)
    for i in range(9):
        t=i/8
        for sx in(-1,1): mb.box((sx*(W0+W1)/4,-L1/2+0.05+t*(L1-0.1),(Z0+Z1)/2),(0.008,0.008,Z1-Z0),CARTM)
    for i in range(7):
        t=i/6; mb.box((-W1/2+0.04+t*(W1-0.08),L1/2,(Z0+Z1)/2),(0.008,0.008,Z1-Z0),CARTM); mb.box((-W1/2+0.04+t*(W1-0.08),-L1/2,(Z0+Z1)/2),(0.008,0.008,Z1-Z0),CARTM)
    mb.box((0,0,Z0-0.005),(W0,L0,0.01),CARTM)
    for sx in(-1,1):
        mb.box((sx*0.2,0,0.14),(0.025,0.95,0.025),CARTM)                       # base rails
        mb.box((sx*0.2,0.38,0.3),(0.025,0.025,0.34),CARTM); mb.box((sx*0.2,-0.4,0.3),(0.025,0.025,0.34),CARTM)
        mb.box((sx*0.26,-0.475,0.99),(0.022,0.022,0.2),CARTM); mb.box((sx*0.26,-0.51,1.08),(0.022,0.08,0.022),CARTM)  # handle posts
        for y in(-0.42,0.42): mb.cyl((sx*0.2,y,0.06),0.055,0.035,INK,12); mb.box((sx*0.2,y,0.11),(0.03,0.05,0.05),CARTM)
    mb.box((0,0,0.16),(0.42,0.7,0.012),CARTM)                                    # bottom tray
    mb.cylx((0,-0.55,1.08),0.024,0.58,CARTO,12)                                  # orange grip
    mb.box((0,-0.43,0.98),(0.4,0.02,0.1),CARTO)                                  # child seat flap
    c=asset_coll('ASSET_vozik'); mb.obj('vozik',c); return c
def ladder_asset():
    mb=MB()
    for x in(-0.4,0.4): mb.box((x,0,1.2),(0.06,1.6,0.06),CARTO,math.radians(0)) 
    for i in range(10): mb.box((0,-0.7+i*0.14,0.15+i*0.24),(0.8,0.2,0.04),mat('schod',L(150,154,160),0.5,0.6))
    for x in(-0.4,0.4):
        mb.box((x,-0.75,1.25),(0.05,0.05,2.5),CARTO); mb.box((x,0.75,0.6),(0.05,0.05,1.2),CARTO)
    mb.box((0,-0.75,2.5),(0.85,0.05,0.05),CARTO); mb.box((0,-0.3,2.4),(0.9,0.7,0.04),mat('plosina',L(150,154,160),0.5,0.6))
    c=asset_coll('ASSET_rebrik'); mb.obj('rebrik',c); return c
def flatbed_asset():
    mb=MB(); mb.box((0,0,0.3),(0.7,1.6,0.04),CARTO); mb.box((0,0.78,0.85),(0.7,0.04,1.1),CARTO)
    for x in(-0.3,0.3):
        for y in(-0.7,0.7): mb.cyl((x,y,0.1),0.1,0.05,INK,10)
    c=asset_coll('ASSET_plosinovy'); mb.obj('plosinovy',c); return c
CART=cart_asset(); LAD=ladder_asset(); FLAT=flatbed_asset()
def inst(c,loc,rz=0):
    o=bpy.data.objects.new(c.name,None); o.instance_type='COLLECTION'; o.instance_collection=c; o.location=loc; o.rotation_euler[2]=rz; COL[0].objects.link(o); return o
for i in range(12): inst(CART,(26+i*0.0,-2.2-i*0.28,FZ),0)    # nested cart row by entrance
for i in range(10): inst(CART,(24.6,-2.2-i*0.28,FZ),0)
for p,r in(((10,-9.5),1.4),((-15,-10.8),3.0),((-46.5,-36),0.2),((20,-45.2),1.7),((47.2,-35),3.2),((-35,-46.8),4.4),((60,-18),2.0)): inst(CART,(p[0],p[1],FZ),r)
for x,y in((-0.4,-16),(16.4,-40),(29,-52),(-24.5,-78),(7.8,-60)): inst(LAD,(x,y,FZ),0 if y>-45 else math.pi)
for x,y,r in((9,-7.4,1.57),(-38,-11.6,1.57),(31,-47.4,1.57),(46.5,-60,0)): inst(FLAT,(x,y,FZ),r)
def promo(x,y,price,rz=0):
    e=bpy.data.objects.new('promo',None); COL[0].objects.link(e); e.location=(x,y,FZ); e.rotation_euler[2]=rz
    b=box('promo_tab',(x,y,FZ+1.55),(1.1,0.04,0.8),YEL,0); b.parent=None
    box('promo_noha',(x,y,FZ+0.6),(0.04,0.04,1.2),INK,0)
    for f,o in(('+y',0.025),('-y',-0.025)): text(price,(x,y+o,FZ+1.5),0.32,RED,f); text('MEGA SALE',(x,y+o,FZ+1.82),0.12,INK,f)
for x,p in((22,'$9.97'),(-6,'$24.99'),(-20,'$4.49'),(-36,'$12.97')): promo(x,-13.3,p)
for x,p in((-30,'$59'),(5,'$7.99'),(30,'$19.97')): promo(x,-49.2,p)
# ---------------- exterior: parking, cars, lamps, outdoor pallets ----------------
setcol('EXTERIER')
ASPH=mat('asfalt',L(70,72,76),0.85); _n=ASPH.node_tree; _ns=_n.nodes.new('ShaderNodeTexNoise'); _ns.inputs['Scale'].default_value=0.15; _r=_n.nodes.new('ShaderNodeValToRGB')
_r.color_ramp.elements[0].color=L(58,60,64)+(1,); _r.color_ramp.elements[1].color=L(92,94,98)+(1,); _n.links.new(_ns.outputs['Fac'],_r.inputs[0]); _n.links.new(_r.outputs[0],_n.nodes['Principled BSDF'].inputs['Base Color'])
box('asfalt',(30,40,FZ-0.03),(160,80,0.04),ASPH,0)
box('chodnik',(30,3.5,FZ+0.06),(100,7,0.14),mat('chodnik',L(178,174,166),0.8),0)
box('obrubnik',(30,7.05,FZ+0.07),(100,0.2,0.18),mat('obrubnik',L(205,202,196),0.7),0.01)
TRK=mat('kmen',L(96,70,50),0.8); LEAF=[mat('lista',L(70,130,60),0.7),mat('lista2',L(96,150,64),0.7),mat('lista3',L(60,112,58),0.7)]
for x in list(range(-46,20,8))+[52,58]:
    box('kvetinac',(x,5.6,FZ+0.35),(1.4,1.4,0.6),mat('beton',L(150,148,144),0.8),0.03)
    cyl('kmen',(x,5.6,FZ+0.6),(x,5.6,FZ+2.6),0.09,TRK,10)
    for k in range(3):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=random.uniform(0.8,1.15),location=(x+random.uniform(-0.4,0.4),5.6+random.uniform(-0.4,0.4),FZ+2.9+k*0.5)); o=bpy.context.object; o.data.materials.append(random.choice(LEAF)); bpy.ops.object.shade_smooth()
        for c in list(o.users_collection): c.objects.unlink(o)
        COL[0].objects.link(o)
for r in range(3):
    for x in(-12.5,58):
        box('ostrovcek',(x,14+r*14,FZ+0.07),(1.6,5,0.14),mat('trava',L(90,140,70),0.9),0.02)
for r in range(3):
    for i in range(24): box('ciara',(-10+i*3.0,14+r*14,FZ-0.008),(0.12,5,0.004),WHITE,0)
CARC=[(200,40,40),(40,80,160),(230,230,230),(40,40,44),(150,150,156),(60,120,80),(240,200,60)]
cars=[]
def cr(pts,n=4):
    P=[pts[-1]]+pts+[pts[0],pts[1]]; out=[]
    for i in range(1,len(pts)+1):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(n):
            t=k/n; out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t**3) for j in range(2)))
    return out
def prof(mb,pts,w,m):
    pts=cr(pts)
    vs=[mb.bm.verts.new((-w/2,y,z)) for y,z in pts]; f=mb.bm.faces.new(vs); f.material_index=mb.mi(m)
    r=bmesh.ops.extrude_face_region(mb.bm,geom=[f]); nv=[e for e in r['geom'] if isinstance(e,bmesh.types.BMVert)]
    bmesh.ops.translate(mb.bm,verts=nv,vec=(w,0,0))
    bmesh.ops.recalc_face_normals(mb.bm,faces=list(mb.bm.faces))
SHAPES=[  # hatchback, sedan, SUV
 dict(body=[(2.1,0.28),(2.2,0.62),(2.05,0.84),(0.95,0.98),(-1.7,1.0),(-2.05,0.92),(-2.12,0.3)],cab=[(0.95,0.95),(0.15,1.45),(-1.35,1.47),(-1.95,0.98)],w=1.76),
 dict(body=[(2.3,0.28),(2.38,0.6),(2.2,0.8),(1.0,0.92),(-1.5,0.95),(-2.25,0.9),(-2.35,0.3)],cab=[(1.0,0.9),(0.2,1.4),(-0.9,1.42),(-1.6,0.95)],w=1.8),
 dict(body=[(2.2,0.35),(2.3,0.78),(2.1,1.02),(1.05,1.12),(-1.9,1.15),(-2.2,1.08),(-2.25,0.35)],cab=[(1.05,1.08),(0.35,1.68),(-1.95,1.7),(-2.15,1.12)],w=1.86)]
for v,c in enumerate(CARC):
    sh=SHAPES[v%3]; mb=MB(); cm=mat('auto',L(*c),0.2,0.6); gl=mat('auto_sklo',L(24,30,38),0.05,0.4)
    prof(mb,sh['body'],sh['w'],cm); prof(mb,sh['cab'],sh['w']-0.14,gl)
    top=max(z for y,z in sh['cab']); ys=[y for y,z in sh['cab'] if z>top-0.06]
    mb.box((0,(max(ys)+min(ys))/2,top+0.03),(sh['w']-0.2,max(ys)-min(ys)+0.1,0.07),cm)
    yf=max(y for y,z in sh['body']); yb=min(y for y,z in sh['body'])
    for x in(-0.55,0.55): mb.box((x,yf-0.02,0.66),(0.38,0.05,0.12),mat('svetlo_auto',L(250,250,240),0.2,0,1.5)); mb.box((x,yb+0.02,0.72),(0.34,0.05,0.1),mat('zadne_svetlo',L(200,30,30),0.3,0,0.8))
    mb.box((0,yf+0.02,0.36),(sh['w']-0.1,0.08,0.18),INK); mb.box((0,yb-0.02,0.36),(sh['w']-0.1,0.08,0.18),INK)
    for x in(-sh['w']/2+0.12,sh['w']/2-0.12):
        for y in(yf-0.75,yb+0.72): mb.cylx((x,y,0.33),0.33,0.24,INK,20); mb.cylx((x*1.02,y,0.33),0.2,0.25,METAL,16)
    cc=asset_coll(f'ASSET_auto_{v}'); co=mb.obj(f'auto_{v}',cc)
    bv=co.modifiers.new('bevel','BEVEL'); bv.width=0.12; bv.segments=5; bv.limit_method='ANGLE'; bv.angle_limit=math.radians(50)
    co.data.shade_smooth() if hasattr(co.data,'shade_smooth') else None
    bv.harden_normals=True
    cars.append(cc)
for r in range(3):
    for i in range(23):
        if random.random()<0.45: continue
        inst(random.choice(cars),(-10+i*3.0+1.5,14+r*14+random.choice([-1.4,1.4]),FZ),random.choice([0,math.pi])+random.uniform(-0.05,0.05))
for x in range(-50,22,3): box('fasada_skara',(x,0.27,FZ+HC/2+0.3),(0.04,0.02,HC+0.6),mat('skara_f',L(190,90,20),0.6),0)
box('stojisko_strecha',(12,30,FZ+2.3),(8,2.4,0.1),DARK,0)
for x in(8.2,15.8): box('stojisko_stlp',(x,30,FZ+1.15),(0.08,0.08,2.3),DARK,0)
for i in range(14): inst(CART,(8.8+i*0.45,30,FZ),math.pi/2)
for i in range(6):
    lx=-5+i*12
    if lx==7: continue
    cyl('lampa_park',(lx,21,FZ),(lx,21,FZ+8),0.1,DARK,10); box('lampa_hlava',(lx,21,FZ+8),(0.5,1.2,0.15),DARK,0)
for i in range(14):
    x=-44+i*3.2; box('vonk_paleta',(x,2.2,FZ+0.07),(1.2,1.0,0.14),PAL,0.005)
    h=random.uniform(0.5,1.2); box('vonk_tovar',(x,2.2,FZ+0.14+h/2),(1.15,0.95,h),random.choice([mat('dlazdice',L(170,160,150),0.8),mat('tehla',L(170,90,60),0.8),mat('vrece2',L(220,220,214),0.8)]),0.02)
# ---------------- checkouts ----------------
setcol('POKLADNE')
POK=mat('pok',L(120,126,134),0.35,0.3); POKF=mat('pok_front',L(38,120,120),0.45); BELT=mat('pas_pokl',L(28,28,30),0.7); NUMM=mat('cislo_pokl',L(255,250,240),0.3,0,3.0)
for i in range(7):
    x=-42+i*3.2
    if abs(x-(-24))<2.5: continue   # self checkout zone around the monitor
    box('pokl_pult',(x,-5.6,FZ+0.42),(0.9,3.0,0.84),POK,0.03); box('pokl_bok',(x-0.452,-5.6,FZ+0.42),(0.01,2.9,0.6),POKF,0)
    box('pokl_pruh',(x-0.457,-5.6,FZ+0.62),(0.01,2.9,0.06),mat('pruh_or',L(236,112,28),0.4),0)
    box('pokl_pas',(x,-6.1,FZ+0.855),(0.62,1.9,0.02),BELT,0.005)
    box('pokl_kraj',(x,-6.1,FZ+0.87),(0.04,1.9,0.06),METAL,0.005) if False else None
    for dx in(-0.33,0.33): box('pokl_lista',(x+dx,-6.1,FZ+0.89),(0.03,1.9,0.06),METAL,0.005)
    box('pokl_vaha',(x,-4.75,FZ+0.86),(0.55,0.4,0.04),METAL,0.005)
    box('pokl_zasobnik',(x,-4.25,FZ+0.6),(0.85,0.5,0.06),METAL,0.01)
    box('pokl_kabina',(x+0.95,-5.0,FZ+0.55),(0.8,1.3,1.1),POK,0.03)
    box('pokl_obr',(x+0.65,-5.0,FZ+1.25),(0.04,0.38,0.28),INK,0.005); plane('pokl_ui',(x+0.627,-5.0,FZ+1.25),0.34,0.25,imgmat(A+'etikety/obrazovka_pokl.png',1.2),'-x')
    box('pokl_terminal',(x-0.25,-5.15,FZ+0.98),(0.1,0.16,0.18),INK,0.01)
    cyl('pokl_stlp',(x-0.42,-7.15,FZ+0.84),(x-0.42,-7.15,FZ+2.3),0.03,METAL)
    box('pokl_cislo',(x-0.42,-7.15,FZ+2.45),(0.34,0.34,0.34),mat('pokl_lampa',L(38,120,120),0.4),0.02)
    for f,dy in(('+y',0.172),('-y',-0.172)): text(str(i+1),(x-0.42,-7.15+dy,FZ+2.45),0.24,NUMM,f)
    for k in range(3): box('pokl_impulz',(x-0.6,-6.6+k*0.35,FZ+0.3+k*0.0),(0.25,0.3,0.6),matc(random.choice([(210,58,48),(246,192,58),(60,110,170)])),0.02)
# self-checkout kiosks around the store monitor (scene 9.2)
for k,(x,y) in enumerate(((-25.4,-5.2),(-22.6,-5.2),(-25.4,-7.4),(-22.6,-7.4))):
    box('sco_telo',(x,y,FZ+0.45),(0.7,0.6,0.9),POK,0.03); box('sco_pruh',(x,y-0.302,FZ+0.7),(0.7,0.01,0.08),mat('pruh_or',L(236,112,28),0.4),0); box('sco_vaha',(x+0.35,y,FZ+0.92),(0.45,0.55,0.04),METAL,0.005)
    cyl('sco_noha',(x,y,FZ+0.9),(x,y,FZ+1.25),0.03,METAL)
    box('sco_skener',(x-0.12,y,FZ+0.905),(0.3,0.3,0.01),mat('skener',L(30,40,30),0.1,0.2),0); box('sco_skener_lux',(x-0.12,y,FZ+0.912),(0.2,0.02,0.002),mat('skener_l',L(255,40,30),0.3,0,6.0),0)
    box('sco_terminal',(x-0.28,y-0.22,FZ+0.98),(0.09,0.14,0.16),INK,0.01)
    for dx in(0.58,0.95): cyl('sco_tasky',(x+dx,y-0.25,FZ+0.92),(x+dx,y-0.25,FZ+1.3),0.012,METAL)
    box('sco_odklad',(x+0.77,y,FZ+0.9),(0.45,0.55,0.03),METAL,0.005); box('sco_odklad_noha',(x+0.77,y,FZ+0.45),(0.4,0.5,0.9),POK,0.02)
    box('sco_obr',(x,y-0.02,FZ+1.38),(0.42,0.05,0.3),INK,0.01); plane('sco_ui',(x,y-0.047,FZ+1.38),0.38,0.27,imgmat(A+'etikety/obrazovka_sco.png',1.2),'-y')
for x0,x1 in((-11.5,-0.5),(9.5,20.5)):
    for k in range(int((x1-x0)//2.7)): place(MOD[('LOW','HOME',k%2)],(x0+1.35+k*2.7,-0.85,FZ),math.pi/2)
POST=[((236,112,28),'WEEKLY DEALS','NEW EVERY MONDAY'),((38,120,120),'RENT A VAN','FROM $19 / HOUR'),((60,110,170),'GIFT CARDS','THE PERFECT DIY GIFT'),((210,58,48),'JOIN PROCLUB','MEMBERS SAVE MORE*'),((80,150,90),'KEY CUTTING','WHILE YOU WAIT')]
for k,(c,t1,t2) in enumerate(POST):
    x=-41+k*5.8
    box('plagat',(x,-0.2,FZ+3.5),(3.2,0.03,1.5),matc(c,0.6),0); text(t1,(x,-0.225,FZ+3.7),0.36,WHITE,'-y'); text(t2,(x,-0.225,FZ+3.25),0.17,WHITE,'-y')
for k in range(4): box('skrinka',(-46.5+k*0.62,-0.55,FZ+0.95),(0.6,0.7,1.9),mat('skrinky',L(150,156,164),0.4,0.5),0.01)
for k in range(4):
    for j in range(3): box('skrinka_dvere',(-46.5+k*0.62,-0.91,FZ+0.35+j*0.62),(0.5,0.01,0.55),mat('skrinky_d',L(120,126,134),0.4,0.5),0.005)
box('automat',(-14.2,-0.6,FZ+0.95),(1.0,0.8,1.9),mat('automat',L(210,40,36),0.4),0.03); box('automat_okno',(-14.35,-1.01,FZ+1.15),(0.6,0.01,1.2),mat('automat_sklo',L(240,240,230),0.2,0,1.5),0)
box('lavicka',(-17,-0.7,FZ+0.42),(2.0,0.45,0.06),mat('lavica',L(160,118,78),0.6),0.01)
for x in(-17.8,-16.2): box('lavicka_noha',(x,-0.7,FZ+0.2),(0.06,0.4,0.4),INK,0)
for i in range(8): inst(CART,(-11.0+0.0,-1.6-i*0.0,FZ),0) if False else None
for i in range(8): inst(CART,(-12.8,-1.0-i*0.27,FZ),math.pi)
for k in range(5): place(MOD[('LOW','ELECTRICAL',k%2)],(-30.5+k*2.7,-0.85,FZ),math.pi/2)
text('WELCOME TO HOBBY MAX  ·  OPEN DAILY 7-22',(8,-0.25,FZ+6.8),0.42,WHITE,'-y')
box('rohoz',(35,-2.2,FZ+0.006),(6.4,3.2,0.012),mat('rohoz',L(52,54,58),0.95),0.003)
for k in range(5):
    x=27.2+k*1.3; box('kvet_paleta',(x,-5.5,FZ+0.07),(1.2,0.8,0.14),PAL,0.005)
    for a in range(4):
        for b in range(3):
            px,py=x-0.45+a*0.3,-5.8+b*0.3; cyl('kvet_kv',(px,py,FZ+0.14),(px,py,FZ+0.32),0.1,mat('kvetinac_t',L(190,100,60),0.7))
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=0.13,location=(px,py,FZ+0.42)); o=bpy.context.object; o.data.materials.append(random.choice([mat('kvet_r',L(220,60,90),0.6),mat('kvet_y',L(246,200,60),0.6),mat('kvet_w',L(240,236,228),0.6),mat('kvet_p',L(150,90,190),0.6)])); bpy.ops.object.shade_smooth()
            for cc in list(o.users_collection): cc.objects.unlink(o)
            COL[0].objects.link(o)
promo(29.8,-6.6,'$3.99')
# customer service desk (east of checkouts) and wall graphics on the dead front wall
box('servis_pult',(5,-5.0,FZ+0.55),(7,1.0,1.1),mat('servis',L(38,120,120),0.45),0.04)
box('servis_doska',(5,-5.0,FZ+1.12),(7.2,1.2,0.05),mat('servis_doska',L(214,190,150),0.5),0.02)
for x in(3,7): box('servis_obr',(x,-4.8,FZ+1.35),(0.5,0.04,0.35),INK,0.01)
box('servis_tabula',(5,-0.3,FZ+3.4),(8,0.06,1.3),mat('servis',L(38,120,120),0.45),0)
text('CUSTOMER SERVICE',(5,-0.34,FZ+3.55),0.5,WHITE,'-y'); text('RETURNS · KEY CUTTING · PAINT MIXING',(5,-0.34,FZ+3.0),0.22,WHITE,'-y')
WG=[((246,192,58),'BUILD IT YOURSELF.',(-46,-36)),((60,110,170),'NEW SEASON. NEW PROJECTS.',(-36.5,-27)),((210,58,48),'PRICES SO LOW IT HURTS.',(-14,-2)),((80,150,90),'GROW SOMETHING.',(10,20))]
for c,t,(xa,xb) in WG:
    box('graf_stena',((xa+xb)/2,-0.22,FZ+6.0),(xb-xa,0.04,2.6),matc(c,0.6),0)
    text(t,((xa+xb)/2,-0.26,FZ+6.0),0.75 if len(t)<20 else 0.6,WHITE,'-y')
for i in range(10):
    x=random.uniform(-46,20)
    if -43<x<-12 or 0<x<10: continue
    box('stena_paleta',(x,-1.2,FZ+0.07),(1.2,0.8,0.14),PAL,0.005); h=random.uniform(0.8,1.5)
    box('stena_tovar',(x,-1.2,FZ+0.14+h/2),(1.15,0.75,h),matc(random.choice([(210,58,48),(60,130,70),(246,192,58),(60,110,170)])),0.02)
box('monitor',(-24,-6.2,FZ+3.2),(0.9,0.08,0.55),mat('mon',L(20,20,22),0.3),0.01)
plane('monitor_obr',(-24,-6.245,FZ+3.2),0.82,0.47,imgmat(A+'etikety/cctv.png',1.0),'-y')
cyl('monitor_drzak',(-24,-6.15,FZ+3.45),(-24,-6.15,CZ),0.03,INK); box('monitor_kĺb',(-24,-6.15,FZ+3.5),(0.12,0.12,0.1),INK,0.01)
hang(-24,-6.5,6,0.8,5.0,[('SELF CHECKOUT',0.4,WHITE)],bg=SIGN)
# ---------------- world, render ----------------
assets.hide_render=True
lc=bpy.context.view_layer.layer_collection.children['ASSETS']; lc.exclude=True
w=bpy.data.worlds.new('svet'); s.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs[1].default_value=1.0
nt=w.node_tree; gc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); ramp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(gc.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs['Z'],ramp.inputs[0])
ramp.color_ramp.elements[0].position=0.0; ramp.color_ramp.elements[0].color=(0.78,0.8,0.82,1)
ramp.color_ramp.elements[1].position=0.4; ramp.color_ramp.elements[1].color=(0.2,0.42,0.92,1)
nt.links.new(ramp.outputs[0],bg.inputs[0])
s.render.engine='CYCLES'; s.cycles.samples=64; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.use_light_tree=True
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=-0.7
s.render.resolution_x,s.render.resolution_y=1920,1080
# soft distance haze in compositing is added later; cameras
setcol('KAMERY'); EYE=FZ+1.56
def cam(name,loc,target,lens=20):
    c=bpy.data.objects.new(name,bpy.data.cameras.new(name)); COL[0].objects.link(c); c.location=loc
    c.rotation_euler=(V(target)-V(loc)).to_track_quat('-Z','Y').to_euler(); c.data.lens=lens; c.data.clip_start=0.05; c.data.clip_end=300; return c
cam('CAM_3.1_vchod_zvonka',(35,6.5,EYE),(35,0,FZ+2.2),20)
cam('CAM_exterier_celok',(12,40,5),(28,0,3.5),18)
cam('CAM_vchod_zvnutra',(30,-14,EYE),(33,0,FZ+2.4),18)
cam('CAM_3.2_vchod_mapa',(34,-2.5,EYE),(40,-10,EYE-0.4),20)
cam('CAM_3.3_ulicka14_paska',(41.5,-8.5,EYE),(43.6,-14,EYE-0.8),20)
cam('CAM_3.4_ziarovky',(19,-9.5,EYE),(15,-12.5,FZ+0.8),22)
cam('CAM_4.1_karta50',(-24,-9.5,EYE),(-28,-12.6,FZ+1.4),24)
cam('CAM_4.5_okruh_dlhy',(5,-9.5,EYE),(-45,-10,EYE-0.6),22)
cam('CAM_ulicka_pohlad',(-0.4,-11.5,EYE),(-0.4,-42,EYE+0.6),18)
cam('CAM_5.1_kiosk',(-47.2,-27,EYE),(-43.6,-30,FZ+1.2),22)
cam('CAM_6.1_vrtacka',(-15,-46.5,EYE),(-10,-44,FZ+1.2),22)
cam('CAM_6.4_LED',(2,-46,EYE),(15,-46,FZ+4.4),22)
cam('CAM_7.1_ulicka14_zozadu',(43.6,-28,EYE),(43.6,-14,EYE-0.6),20)
cam('CAM_7.1_skratka_13',(44.5,-28.8,EYE),(39.5,-18,EYE-0.4),20)
cam('CAM_8.4_kosacka',(65,-24.2,EYE),(65,-28.6,FZ+1.3),20)
cam('CAM_8.4b_kosacka_detail',(65.4,-26.7,FZ+1.25),(65,-28.05,FZ+0.3),35)
cam('CAM_9.2_pokladne',(-21.5,-11.5,EYE),(-24,-4,FZ+1.9),20)
cam('CAM_pokladne_celok',(-11,-11.2,EYE),(-30,-4,FZ+1.6),18)
cam('CAM_prehlad_hala',(-47,-4,5.2),(15,-40,0.0),14)
t=bpy.data.objects.new('CAM_podorys_zhora',bpy.data.cameras.new('CAM_podorys_zhora')); COL[0].objects.link(t)
t.location=(15,-45,40); t.data.type='ORTHO'; t.data.ortho_scale=132; t.data.clip_start=31; t.data.clip_end=60
CH=A+'tanukio_postava.blend'
with bpy.data.libraries.load(CH,link=True) as (src,dst): dst.collections=['POSTAVA_POV']
pov=dst.collections[0]
OLD=M.Translation((0,-0.12,0.66))@V((math.radians(70),math.radians(-2),math.radians(180))).to_track_quat().to_matrix().to_4x4() if False else None
from mathutils import Euler
OLD=M.Translation((0,-0.12,0.66))@Euler((math.radians(70),math.radians(-2),math.radians(180))).to_matrix().to_4x4()
setcol('LABKY_POV')
for cn in ('CAM_3.3_ulicka14_paska','CAM_6.1_vrtacka','CAM_3.4_ziarovky'):
    c=bpy.data.objects[cn]; c.data.lens=20
    # keep camera position/yaw, use the paws pitch (70 deg) so the arms sit like in the look test
    yaw=c.rotation_euler.to_matrix().col[2]; ang=math.atan2(-yaw.y,-yaw.x)
    c.rotation_euler=Euler((math.radians(70),0,ang-math.pi/2+math.radians(0)))
    c.rotation_euler=Euler((math.radians(70),math.radians(-2),c.rotation_euler.z))
    e=bpy.data.objects.new('labky_'+cn,None); e.instance_type='COLLECTION'; e.instance_collection=pov
    COL[0].objects.link(e); e.matrix_world=(M.Translation(c.location)@c.rotation_euler.to_matrix().to_4x4())@OLD.inverted()
s.camera=bpy.data.objects['CAM_4.5_okruh_dlhy']
for m in bpy.data.materials:
    if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes:
        p=m.node_tree.nodes['Principled BSDF']
        if not p.inputs['Base Color'].is_linked: m.diffuse_color=tuple(p.inputs['Base Color'].default_value)
        else: m.diffuse_color=(0.8,0.78,0.74,1)
FONT[0].pack()
bpy.ops.wm.save_as_mainfile(filepath='/mnt/project-files/tanukio-cartoon/assets/hobbymax_velky.blend',relative_remap=True)
print('SAVED',len(s.objects),stats)
