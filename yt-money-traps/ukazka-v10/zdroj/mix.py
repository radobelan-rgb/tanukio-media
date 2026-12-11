import json,subprocess
E=json.load(open('audio/events.json'))
ins=[];f=[];n=0
def add(path):
    global n; ins.extend(['-i',path]); n+=1; return n-1
d=E['dur']; vl=[]
for l in E['lines']:
    i=add(f"vo/{l['id']}.mp3"); f.append(f"[{i}]aresample=48000,aformat=channel_layouts=stereo,adelay={int(l['t']*1000)}:all=1[v{i}]"); vl.append(f"[v{i}]")
f.append(''.join(vl)+f"amix=inputs={len(vl)}:normalize=0,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000,apad=whole_dur={d},asplit=2[vo][key]")
gain={'hit':0.9,'stamp':1.0,'rise':0.5,'coins':0.5,'coin':0.6,'door':0.5,'lock':0.7,'whoosh':0.45,'pop':0.45,'tick':0.5,'chalk':0.45,'tap':0.3,'ding':0.45,'shutter':0.5,'sign':0.45,'swap':0.4,'sad':0.4,'ring':0.4}
sl=[]
for s in E['sfx']:
    i=add(f"audio/sfx-{s['k']}.mp3"); f.append(f"[{i}]aresample=48000,aformat=channel_layouts=stereo,volume={gain[s['k']]},adelay={int(max(0,s['t'])*1000)}:all=1[s{i}]"); sl.append(f"[s{i}]")
f.append(''.join(sl)+f"amix=inputs={len(sl)}:normalize=0[sfx]")
m=add('audio/music-full.wav')
f.append(f"[{m}]aresample=48000,aformat=channel_layouts=stereo,volume=0.5,afade=t=in:d=0.8,afade=t=out:st={d-2.5}:d=2.5[mraw];[mraw][key]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=450[mus]")
f.append(f"[vo][sfx][mus]amix=inputs=3:normalize=0,alimiter=limit=0.89,apad=whole_dur={d+0.2},atrim=0:{d+0.1}[out]")
r=subprocess.run(['ffmpeg','-y','-loglevel','error']+ins+['-filter_complex',';'.join(f),'-map','[out]','-ar','48000','out/mix-raw.wav'],capture_output=True,text=True); print(r.stderr[-800:])
subprocess.run("ffmpeg -y -loglevel error -i out/mix-raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,apad=whole_dur=%s -ar 48000 out/music.wav"%(d+0.1)+"",shell=True)
