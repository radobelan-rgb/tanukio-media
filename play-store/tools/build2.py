import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import json
LANG=sys.argv[2] if len(sys.argv)>2 else 'en'
R=sys.argv[3] if len(sys.argv)>3 else '/home/claude/tanukio-media/play-store/raw-2026-12/'
HL=json.load(open('/home/claude/work/l10n/headlines.json'))[LANG]
M='/home/claude/tanukio-media/play-store/mascot/'
OUT=sys.argv[1]
W,H=1080,1920
INK=(20,48,42); ACC=(15,107,82)
BOLD='/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
XB='/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'
import os
if not os.path.exists(XB): XB=BOLD
def bg():
    top=(247,252,249); bot=(170,221,193)
    im=Image.new('RGB',(W,H))
    d=ImageDraw.Draw(im)
    for y in range(H):
        t=(y/H)**1.4
        d.line([(0,y),(W,y)],fill=tuple(int(top[i]*(1-t)+bot[i]*t) for i in range(3)))
    # soft blob
    blob=Image.new('L',(W,H),0); bd=ImageDraw.Draw(blob)
    bd.ellipse((-300,900,900,2300),fill=90); blob=blob.filter(ImageFilter.GaussianBlur(120))
    im=Image.composite(Image.new('RGB',(W,H),(133,205,181)),im,blob)
    return im.convert('RGBA')
def load_shot(shot):
    s=Image.open(R+shot).convert('RGBA')
    if shot=='a-scan-result-fields.png':
        # drop the cropped purple card at the top: find first row below y=150 that is mostly light background
        import numpy as np
        a=np.asarray(s.convert('RGB')).astype(int)
        y=150
        while y<900:
            row=a[y,60:-60]
            purple=((row[:,2]-row[:,1])>12).mean()
            if purple<0.05 and y>200:
                # require a run of 20 clean rows
                if all((((a[yy,60:-60,2]-a[yy,60:-60,1])>12).mean()<0.05) for yy in range(y,y+20)): break
            y+=4
        top=s.crop((0,0,s.width,110)); rest=s.crop((0,y,s.width,s.height))
        n=Image.new('RGBA',(s.width,110+rest.height)); n.paste(top,(0,0)); n.paste(rest,(0,110)); s=n
    return s
def receipt_img():
    import glob,numpy as np
    fs=glob.glob(R+'zz-demo-receipt*.jpg')+glob.glob(R+'../zz-demo-receipt*.jpg')
    im=Image.open(fs[0]).convert('RGB'); a=np.asarray(im).astype(int)
    m=(a.min(axis=2)>200)
    ys,xs=np.where(m); im=im.crop((xs.min(),ys.min(),xs.max(),ys.max()))
    return im.convert('RGBA')
def phone(shot, width):
    s=load_shot(shot)
    sw=width-36; s=s.resize((sw,int(s.height*sw/s.width)),Image.LANCZOS)
    ph=Image.new('RGBA',(width,s.height+36),(0,0,0,0))
    d=ImageDraw.Draw(ph)
    d.rounded_rectangle((0,0,width-1,ph.height-1),radius=96,fill=(18,24,22,255))
    mask=Image.new('L',s.size,0); ImageDraw.Draw(mask).rounded_rectangle((0,0,s.width-1,s.height-1),radius=80,fill=255)
    ph.paste(s,(18,18),mask)
    # camera dot
    d.ellipse((width//2-14,30,width//2+14,58),fill=(10,10,10,255))
    return ph
def shadow(img,off=(0,30),blur=40,alpha=90):
    sh=Image.new('RGBA',(img.width+200,img.height+200),(0,0,0,0))
    a=img.split()[3].point(lambda v: alpha if v>0 else 0)
    sh.paste((10,40,30,255),(100,100),a)
    return sh.filter(ImageFilter.GaussianBlur(blur))
def text(im, lines, y):
    d=ImageDraw.Draw(im)
    size=104
    while True:
        f=ImageFont.truetype(XB,size)
        if max(d.textlength(' '.join(w for w,_ in ln),font=f) for ln in lines)<=990 or size<60: break
        size-=4
    for ln in lines:
        # ln: list of (word, accent)
        full=' '.join(w for w,_ in ln)
        tw=d.textlength(full,font=f); x=(W-tw)/2
        for i,(w,a) in enumerate(ln):
            s=w+(' ' if i<len(ln)-1 else '')
            d.text((x,y),s,font=f,fill=ACC if a else INK); x+=d.textlength(s,font=f)
        y+=int(size*1.19)
    return y
def frame(name, lines, shot, mascot, mside='left', mh=520, mdy=0, receipt=False):
    im=bg()
    y=text(im,lines,130); y=max(y,130+2*124)
    ph=phone(shot,800)
    shift=110 if mascot else 0
    px=(W-ph.width)//2+(shift if mside=='left' else -shift); py=y+60
    sh=shadow(ph); im.alpha_composite(sh,(px-100,py-100+30))
    im.alpha_composite(ph,(px,py))
    if receipt:
        r=receipt_img(); rw=290; r=r.resize((rw,int(r.height*rw/r.width)),Image.LANCZOS)
        r=r.rotate(-6,expand=True,resample=Image.BICUBIC)
        rx=W-r.width+20 if mside=='right' else -20; ry=py+120
        rs=shadow(r,blur=22,alpha=80); im.alpha_composite(rs,(rx-100,ry-100+18)); im.alpha_composite(r,(rx,ry))
    if mascot:
        m=Image.open(M+mascot).convert('RGBA')
        m=m.resize((int(m.width*mh/m.height),mh),Image.LANCZOS)
        gut=(W-800)//2+shift
        ov=70
        mx= gut+ov-m.width if mside=='left' else W-gut-ov
        my=H-m.height+mdy+10
        ms=shadow(m,blur=25,alpha=70); im.alpha_composite(ms,(mx-100,my-100+15))
        im.alpha_composite(m,(mx,my))
    im.convert('RGB').save(f'{OUT}/{name}.png')
os.makedirs(OUT,exist_ok=True)
T=lambda s: [[(w.strip('*'), w.startswith('*')) for w in l.split()] for l in s.split('|')]
frame('01-scan',T(HL[0]),'a-scan-result-fields.png','pose-scanning-phone.png','right',500,receipt=True)
frame('02-home',T(HL[1]),'b-home.png','pose-thumbs-up.png','left',500)
frame('03-budget',T(HL[2]),'d-budget.png','pose-reading-receipt.png','right',500)
frame('04-stats',T(HL[3]),'c-stats-categories-trend.png','pose-magnifying-glass.png','left',500)
frame('05-reserve',T(HL[4]),'e-reserve.png','bust-cash.png','left',400)
frame('06-warranty',T(HL[5]),'g-warranties.png','pose-warranty-shield.png','left',500)
frame('08-private',T(HL[7]),'j-backup.png','pose-main-standing.png','left',500)
frame('07-history',T(HL[6]),'i-history.png','pose-holding-receipt.png','right',500)
