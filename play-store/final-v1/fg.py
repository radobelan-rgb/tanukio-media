from PIL import Image, ImageDraw, ImageFont, ImageFilter
import sys
sys.path.insert(0,'/home/claude/work')
R='/home/claude/tanukio-media/play-store/raw-2026-12/'; M='/home/claude/tanukio-media/play-store/mascot/'
W,H=1024,500; INK=(20,48,42); ACC=(15,107,82)
XB='/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'; SB='/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'
im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
for x in range(W):
    t=x/W; a=(247,252,249); b=(170,221,193)
    d.line([(x,0),(x,H)],fill=tuple(int(a[i]*(1-t)+b[i]*t) for i in range(3)))
im=im.convert('RGBA')
# phone
s=Image.open(R+'b-home.png').convert('RGBA'); sw=300; s=s.resize((sw,int(s.height*sw/s.width)),Image.LANCZOS)
ph=Image.new('RGBA',(sw+16,s.height+16),(0,0,0,0)); pd=ImageDraw.Draw(ph); pd.rounded_rectangle((0,0,ph.width-1,ph.height-1),44,fill=(18,24,22,255))
mk=Image.new('L',s.size,0); ImageDraw.Draw(mk).rounded_rectangle((0,0,s.width-1,s.height-1),36,fill=255); ph.paste(s,(8,8),mk)
ph=ph.rotate(-8,expand=True,resample=Image.BICUBIC)
sh=Image.new('RGBA',ph.size,(0,0,0,0)); sh.paste((10,40,30,90),(0,0),ph.split()[3]); sh=sh.filter(ImageFilter.GaussianBlur(18))
im.alpha_composite(sh,(640,70)); im.alpha_composite(ph,(630,50))
m=Image.open(M+'pose-holding-receipt.png').convert('RGBA'); mh=430; m=m.resize((int(m.width*mh/m.height),mh),Image.LANCZOS)
im.alpha_composite(m,(500,H-mh+10))
d=ImageDraw.Draw(im)
d.text((60,120),'Tanukio',font=ImageFont.truetype(XB,112),fill=INK)
f=ImageFont.truetype(SB,40)
d.text((64,270),'Snap receipts.',font=f,fill=INK)
d.text((64,320),'Plan your month.',font=f,fill=ACC)
im.convert('RGB').save('out/feature-graphic-1024x500.png')
