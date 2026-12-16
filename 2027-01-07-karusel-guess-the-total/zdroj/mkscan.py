import sys
from PIL import Image, ImageDraw, ImageFont
src,out,name,amt=sys.argv[1:5]
e=Image.open(src).convert('RGB'); d=ImageDraw.Draw(e); bg=(255,255,255)
F='/home/user/dl/dm/DMSans.ttf'
d.rectangle((228,200,770,262),fill=bg); d.rectangle((80,166,195,184),fill=bg)
fs=ImageFont.truetype(F,13); fs.set_variation_by_name('Bold')
w=d.textlength(name,font=fs); d.text((136-w/2,167),name,font=fs,fill=(20,20,20))
fm=ImageFont.truetype(F,44); fm.set_variation_by_name('Medium')
d.text((232,203),'Receipt · '+name,font=fm,fill=(30,32,28))
amt_bg=e.getpixel((700,470)); d.rectangle((275,400,760,530),fill=amt_bg)
fb=ImageFont.truetype(F,112); fb.set_variation_by_name('Bold')
d.text((285,398),amt,font=fb,fill=(30,32,28))
e.save(out)
