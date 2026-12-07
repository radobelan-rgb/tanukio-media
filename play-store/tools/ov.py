import sys,glob
from PIL import Image
d=sys.argv[1]; fs=sorted(glob.glob(d+'/0*.png'))
w=360;h=640;g=24
S=Image.new('RGB',(4*w+5*g,2*h+3*g),(255,255,255))
for i,f in enumerate(fs):
    im=Image.open(f).resize((w,h),Image.LANCZOS); S.paste(im,(g+(i%4)*(w+g),g+(i//4)*(h+g)))
S.save(sys.argv[2])
