# Render HOBBY MAX shots on Rado's PC (GPU). Usage:
# blender.exe -b assets/hobbymax_velky.blend -P render_pc.py -- OUTDIR [CAM ...]
import bpy,sys,time,os
a=sys.argv[sys.argv.index('--')+1:]; out=a[0]; cams=a[1:]
s=bpy.context.scene
p=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA'):
    try:
        p.compute_device_type=t; p.get_devices(); ok=[d for d in p.devices if d.type==t]
        if ok:
            for d in p.devices: d.use=(d.type==t)
            break
    except Exception as e: print('no',t,e)
s.cycles.device='GPU'; print('DEVICE',p.compute_device_type,[d.name for d in p.devices if d.use])
s.cycles.samples=128; s.cycles.use_denoising=True; s.cycles.denoiser='OPTIX' if p.compute_device_type=='OPTIX' else 'OPENIMAGEDENOISE'
s.render.resolution_x,s.render.resolution_y=1920,1080; s.render.resolution_percentage=100
s.render.use_persistent_data=True
if not cams: cams=sorted(o.name for o in s.objects if o.type=='CAMERA' and o.name!='CAM_podorys_zhora')
os.makedirs(out,exist_ok=True); log=open(os.path.join(out,'casy.txt'),'a')
for n in cams:
    s.camera=s.objects[n]; s.render.filepath=os.path.join(out,n+'.png'); t=time.time()
    bpy.ops.render.render(write_still=True); dt=time.time()-t
    print('R',n,round(dt,1),flush=True); log.write(f'{n}\t{dt:.1f} s\n'); log.flush()
