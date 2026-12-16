from PIL import Image, ImageDraw, ImageFont
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; F=lambda s: ImageFont.truetype(B,s)
E='/mnt/project-files/tanukio-cartoon/assets/etikety/'
# price-tag atlas 4x2 (512x256 cells)
C=(512,256); im=Image.new('RGB',(C[0]*4,C[1]*2),(246,192,58)); d=ImageDraw.Draw(im)
tags=[('SALE','$9.99'),('2 FOR','$5'),('ONLY','$4.99'),('MEGA','-30%'),('TODAY','$19.99'),('LOW PRICE','$2.49'),('BUY 3','PAY 2'),('DEAL','$14.99')]
for i,(a,b) in enumerate(tags):
    x,y=(i%4)*C[0],(i//4)*C[1]
    d.rectangle((x+8,y+8,x+C[0]-9,y+C[1]-9),outline=(210,40,36),width=10)
    d.text((x+C[0]//2,y+70),a,font=F(54),fill=(30,30,34),anchor='mm'); d.text((x+C[0]//2,y+170),b,font=F(110),fill=(210,40,36),anchor='mm')
im.save(E+'cenovky.png')
# self checkout screen
im=Image.new('RGB',(640,480),(236,240,244)); d=ImageDraw.Draw(im)
d.rectangle((0,0,640,90),fill=(38,120,120)); d.text((24,45),'HOBBY MAX  SELF CHECKOUT',font=F(30),fill='white',anchor='lm')
d.text((320,170),'Scan your first item',font=F(40),fill=(30,30,34),anchor='mm')
d.rounded_rectangle((170,230,470,330),20,fill=(236,112,28)); d.text((320,280),'START',font=F(44),fill='white',anchor='mm')
d.text((24,430),'TOTAL',font=F(30),fill=(90,90,96),anchor='lm'); d.text((616,430),'$0.00',font=F(40),fill=(30,30,34),anchor='rm')
im.save(E+'obrazovka_sco.png')
# cashier screen
im=Image.new('RGB',(640,480),(20,30,46)); d=ImageDraw.Draw(im)
d.text((24,40),'LANE OPEN',font=F(34),fill=(120,230,140),anchor='lm')
for k,(n,p) in enumerate([('SCREWS 4x40 (200)','$6.49'),('WOOD GLUE 250ml','$4.99'),('PAINT ROLLER','$7.99')]):
    d.text((24,120+k*60),n,font=F(28),fill='white',anchor='lm'); d.text((616,120+k*60),p,font=F(28),fill='white',anchor='rm')
d.line((24,320,616,320),fill=(120,130,150),width=3); d.text((24,380),'TOTAL',font=F(40),fill='white',anchor='lm'); d.text((616,380),'$19.47',font=F(48),fill=(246,192,58),anchor='rm')
im.save(E+'obrazovka_pokl.png')
# map board back
im=Image.new('RGB',(700,550),(38,120,120)); d=ImageDraw.Draw(im)
d.text((350,200),'STORE MAP',font=F(84),fill='white',anchor='mm'); d.text((350,330),'FOLLOW THE ARROWS',font=F(44),fill=(246,192,58),anchor='mm')
d.polygon([(300,420),(400,420),(400,400),(450,450),(400,500),(400,480),(300,480)],fill=(236,112,28))
im.save(E+'mapa_zadna.png')
