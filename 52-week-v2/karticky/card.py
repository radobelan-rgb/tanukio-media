# Printable 52-week "flip it" stamp cards (€2 / €5 / €10): A4 portrait + 9:16 phone. Amounts go DOWN each week.
from PIL import Image, ImageDraw, ImageFont
import sys
LIL='../assets/LilitaOne.ttf'; NUN='../assets/Nunito.ttf'
INK=(30,42,38); GREEN=(23,96,74); ORANGE=(242,140,40); BG=(243,238,228); PAPER=(255,253,247); MUTED=(110,124,118)
def f(path,size,w=None):
    ft=ImageFont.truetype(path,size)
    if w: 
        try: ft.set_variation_by_axes([w])
        except Exception: pass
    return ft
def card(step,W,H,out):
    im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im); u=W/1080
    total=step*1378
    d.text((W/2,120*u),'52-WEEK CHALLENGE',font=f(LIL,int(86*u)),fill=GREEN,anchor='mm')
    d.text((W/2,215*u),f'FLIPPED · €{step} STEPS',font=f(LIL,int(56*u)),fill=ORANGE,anchor='mm')
    d.text((W/2,290*u),'Start big while you\'re motivated. It gets easier every week.',font=f(NUN,int(30*u),800),fill=MUTED,anchor='mm')
    cols=4; rows=13; mx=70*u; top=350*u; bottom=H-260*u
    cw=(W-2*mx)/cols; ch=(bottom-top)/rows
    for i in range(52):
        c=i%cols; r=i//cols; x=mx+c*cw; y=top+r*ch
        d.rounded_rectangle([x+8*u,y+8*u,x+cw-8*u,y+ch-8*u],radius=int(16*u),fill=PAPER,outline=INK,width=max(2,int(4*u)))
        amt=step*(52-i)
        d.text((x+20*u,y+20*u),f'W{i+1}',font=f(NUN,int(min(ch*0.24,28*u)),800),fill=MUTED,anchor='lt')
        d.text((x+cw-24*u,y+ch/2+6*u),f'€{amt}',font=f(LIL,int(min(ch*0.42,50*u))),fill=INK,anchor='rm')
    d.text((W/2,H-195*u),f'Total by December: €{total:,}',font=f(LIL,int(58*u)),fill=GREEN,anchor='mm')
    d.text((W/2,H-120*u),'Stamp or cross out a box every week.',font=f(NUN,int(32*u),800),fill=INK,anchor='mm')
    d.text((W/2,H-65*u),'tanukio · free on Google Play',font=f(LIL,int(30*u)),fill=ORANGE,anchor='mm')
    im.save(out)
for s in (2,5,10):
    card(s,2480,3508,f'52-week-flip-eur{s}-A4.png')
    card(s,1080,1920,f'52-week-flip-eur{s}-phone.png')
print('ok')
