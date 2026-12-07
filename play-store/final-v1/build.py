import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R='/home/claude/tanukio-media/play-store/raw-2026-12/'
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
def phone(shot, width):
    s=Image.open(R+shot).convert('RGBA')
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
    f=ImageFont.truetype(XB,104)
    for ln in lines:
        # ln: list of (word, accent)
        full=' '.join(w for w,_ in ln)
        tw=d.textlength(full,font=f); x=(W-tw)/2
        for i,(w,a) in enumerate(ln):
            s=w+(' ' if i<len(ln)-1 else '')
            d.text((x,y),s,font=f,fill=ACC if a else INK); x+=d.textlength(s,font=f)
        y+=124
    return y
def frame(name, lines, shot, mascot, mside='left', mh=520, mdy=0):
    im=bg()
    y=text(im,lines,130)
    ph=phone(shot,800)
    shift=70 if mascot else 0
    px=(W-ph.width)//2+(shift if mside=='left' else -shift); py=y+60
    sh=shadow(ph); im.alpha_composite(sh,(px-100,py-100+30))
    im.alpha_composite(ph,(px,py))
    if mascot:
        m=Image.open(M+mascot).convert('RGBA')
        m=m.resize((int(m.width*mh/m.height),mh),Image.LANCZOS)
        mx= -40 if mside=='left' else W-m.width+40
        my=H-m.height+mdy
        ms=shadow(m,blur=25,alpha=70); im.alpha_composite(ms,(mx-100,my-100+15))
        im.alpha_composite(m,(mx,my))
    im.convert('RGB').save(f'{OUT}/{name}.png')
os.makedirs(OUT,exist_ok=True)
T=lambda s: [[(w.strip('*'), w.startswith('*')) for w in l.split()] for l in s.split('|')]
frame('01-scan',T('Snap a receipt.|*Done.'),'a-scan-result.png','pose-scanning-phone.png','right',560)
frame('02-home',T('See where your|*money goes'),'b-home.png','pose-thumbs-up.png','left',540)
frame('03-budget',T('Plan your month,|*stick to it'),'d-budget.png','pose-reading-receipt.png','right',540)
frame('04-stats',T('Spot your|*spending trends'),'c-stats-categories-trend.png','pose-magnifying-glass.png','left',540)
frame('05-reserve',T('Build your|*safety net'),'e-reserve.png','bust-cash.png','left',400)
frame('06-warranty',T('Never miss a|*warranty again'),'g-warranties.png','pose-warranty-shield.png','left',540)
frame('08-private',T('Private by design.|*No *account *needed.'),'b-home-dark.png','pose-main-standing.png','left',520)
frame('07-history',T('Every euro,|*neatly sorted'),'i-history.png','pose-holding-receipt.png','right',560)
