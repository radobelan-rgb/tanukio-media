from PIL import Image, ImageDraw, ImageFont
A='/mnt/project-files/tanukio-cartoon/assets/'
at=Image.new('RGB',(2048,768))
for i in range(8):
    at.paste(Image.open(A+f'etikety/etiketa_{i}.png').convert('RGB'),((i%4)*512,(i//4)*384))
at.save(A+'etikety/atlas.png')
# English in-store map of the big store
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
S=7; ox,oy=30,90
def P(x,y): return (ox+(x+50)*S, oy+(-y)*S)
W=P(80,0)[0]+30; H=P(0,-90)[1]+40
im=Image.new('RGB',(W,H),(250,248,240)); d=ImageDraw.Draw(im); f=lambda n: ImageFont.truetype(F,n)
d.rectangle((0,0,W,70),fill=(210,58,48)); d.text((W//2,35),'HOBBY MAX  STORE MAP',font=f(34),fill='white',anchor='mm')
def R(x0,y0,x1,y1,**k):
    a,b=P(x0,y0),P(x1,y1); d.rectangle((min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])),**k)
R(-50,0,50,-90,fill=(236,232,222),outline=(40,40,40),width=3); R(50,-5,80,-60,fill=(214,232,200),outline=(60,120,60),width=3)
for k in range(13): R(-13+4.2*k-0.6,-14.5,-13+4.2*k+0.6,-41.5,fill=(70,96,112))
for k in range(16): R(-41+5.5*k-0.6,-50.5,-41+5.5*k+0.6,-80.2,fill=(70,96,112))
R(41,-12,42.2,-26,fill=(70,96,112)); R(45,-12,46.2,-26,fill=(70,96,112))
for x,y,t in [(-29,-28,'SEASONAL'),(-4,-28,'ELECTRICAL · PAINT'),(25,-28,'TOOLS · TIMBER'),(-20,-65,'BATHROOM · FLOORING'),(20,-65,'BUILDING · HOME'),(65,-35,'GARDEN')]:
    d.text(P(x,y),t,font=f(20),fill=(30,30,30),anchor='mm',stroke_width=4,stroke_fill=(250,248,240))
d.text(P(43.6,-19),'14',font=f(18),fill=(210,58,48),anchor='mm')
c=P(35,-3); d.ellipse((c[0]-12,c[1]-12,c[0]+12,c[1]+12),fill=(210,58,48)); d.text((c[0],c[1]+26),'YOU ARE HERE',font=f(18),fill=(210,58,48),anchor='mm')
im=im.resize((600,int(600*H/W)))
im.save(A+'etikety/mapa_velka.png'); print(im.size)
