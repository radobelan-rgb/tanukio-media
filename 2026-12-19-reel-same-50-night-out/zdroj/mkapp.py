from PIL import Image, ImageDraw, ImageFont
import sys
src='/home/user/tm/2026-12-13-app-ukazky-zaznamy/screenshots/'
a=Image.open(src+'11-bank-heads-up.png').convert('RGB')
n=a.crop((42,157,1038,356)); d=ImageDraw.Draw(n)
bg=n.getpixel((300,150-0)); print('bg',bg, n.getpixel((210,60)))
# line2 at original y ~ 265..305 -> crop y 125..170
d.rectangle((185,103,890,163),fill=n.getpixel((900,150)))
f=ImageFont.truetype('assets/Roboto-Regular.ttf',37)
d.text((192,109),'€6.50 at THE FOX, Visa •• 4821',font=f,fill=(43,43,50))
n.save('assets/notif.png')
b=Image.open(src+'14-new-expense-from-notification.png').convert('RGB')
e=b.crop((0,150,1080,660)); d=ImageDraw.Draw(e)
d.rectangle((654,160,760,205),fill=(255,255,255))
d.rectangle((275,360,560,470),fill=e.getpixel((600,420)))
fb=ImageFont.truetype('assets/DMSans-Bold.ttf',112)
d.text((281,363),'6.50',font=fb,fill=(30,32,28))
e.save('assets/expense.png'); print(e.getpixel((600,420)))
e=Image.open('assets/expense.png'); d=ImageDraw.Draw(e)
d.rectangle((446,160,760,205),fill=(255,255,255))
d.rectangle((150,225,700,280),fill=(255,255,255))
e.save('assets/expense.png')
