from PIL import Image, ImageDraw, ImageFont
C=256; W,H=4*C,3*C
im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
R=(206,40,36); K=(30,30,34)
names=['ELECTRICAL','PAINT','TOOLS','TIMBER','BATHROOM','FLOORING','BUILDING','HOME','FASTENERS','GARDEN','SEASON','SALE']
words=['LIGHT','PAINT','TOOLS','WOOD','BATH','FLOOR','BUILD','HOME','SCREWS','GARDEN','SEASON','SALE']
def icon(i,x,y):
    cx,cy=x+C//2,y+100
    n=names[i]
    if n=='ELECTRICAL':
        d.ellipse((cx-38,cy-55,cx+38,cy+20),fill=(246,192,58),outline=K,width=6); d.rectangle((cx-18,cy+18,cx+18,cy+45),fill=K)
    elif n=='PAINT':
        d.rectangle((cx-40,cy-30,cx+40,cy+45),fill=(60,110,170),outline=K,width=6); d.arc((cx-40,cy-70,cx+40,cy+10),180,360,fill=K,width=6); d.rectangle((cx-40,cy-30,cx+40,cy-12),fill=(240,240,240),outline=K,width=4)
    elif n=='TOOLS':
        d.line((cx-45,cy+45,cx+30,cy-30),fill=K,width=16); d.rectangle((cx+5,cy-60,cx+60,cy-25),fill=(232,110,30),outline=K,width=5)
    elif n=='TIMBER':
        for k in range(3): d.rectangle((cx-60,cy-40+k*30,cx+60,cy-16+k*30),fill=(200,150,90),outline=K,width=5)
    elif n=='BATHROOM':
        d.arc((cx-50,cy-60,cx+30,cy+20),180,270,fill=K,width=12); d.line((cx-50,cy-20,cx-50,cy+45),fill=K,width=12)
        for k in range(4): d.line((cx+5+k*10,cy-10,cx-5+k*12,cy+40),fill=(60,130,200),width=6)
    elif n=='FLOORING':
        for a in range(3):
            for b in range(3): d.rectangle((cx-54+a*36,cy-50+b*32,cx-22+a*36,cy-22+b*32),fill=(180,140,100) if (a+b)%2 else (230,220,200),outline=K,width=3)
    elif n=='BUILDING':
        for r in range(3):
            o=0 if r%2==0 else 22
            for c in range(3): d.rectangle((cx-66+o+c*44,cy-40+r*28,cx-26+o+c*44,cy-16+r*28),fill=(190,80,50),outline=K,width=3)
    elif n=='HOME':
        d.polygon([(cx,cy-60),(cx-60,cy-5),(cx+60,cy-5)],fill=(210,58,48),outline=K); d.rectangle((cx-42,cy-5,cx+42,cy+45),fill=(240,236,228),outline=K,width=5); d.rectangle((cx-12,cy+10,cx+12,cy+45),fill=K)
    elif n=='FASTENERS':
        d.rectangle((cx-35,cy-60,cx+35,cy-38),fill=(150,150,160),outline=K,width=5); d.rectangle((cx-12,cy-38,cx+12,cy+30),fill=(170,170,180),outline=K,width=5)
        for k in range(5): d.line((cx-14,cy-30+k*13,cx+14,cy-24+k*13),fill=K,width=4)
        d.polygon([(cx-12,cy+30),(cx+12,cy+30),(cx,cy+52)],fill=K)
    elif n=='GARDEN':
        d.ellipse((cx-45,cy-60,cx+5,cy-10),fill=(80,150,90),outline=K,width=5); d.ellipse((cx-5,cy-50,cx+45,cy),fill=(80,150,90),outline=K,width=5); d.rectangle((cx-30,cy,cx+30,cy+45),fill=(190,100,60),outline=K,width=5)
    elif n=='SEASON':
        d.polygon([(cx,cy-60),(cx-50,cy+40),(cx+50,cy+40)],fill=(60,130,70),outline=K); d.ellipse((cx-10,cy-72,cx+10,cy-52),fill=(246,192,58))
    else:
        d.ellipse((cx-55,cy-55,cx+55,cy+55),fill=R); d.text((cx,cy),'%',font=F(80),fill='white',anchor='mm')
for i in range(12):
    x,y=(i%4)*C,(i//4)*C
    d.rectangle((x,y,x+C-1,y+C-1),fill=R); d.rectangle((x+18,y+18,x+C-19,y+C-19),fill='white')
    icon(i,x,y); d.text((x+C//2,y+200),words[i],font=F(34 if len(words[i])<6 else 28),fill=K,anchor='mm')
im.save('/mnt/project-files/tanukio-cartoon/assets/etikety/vlajky.png'); im.save('/tmp/lt/big/vlajky_prev.png')
