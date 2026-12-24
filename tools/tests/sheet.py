import sys;from PIL import Image
o,c,w,*f=sys.argv[1:];c=int(c);w=int(w);im=[Image.open('/tmp/'+x+'.jpg') for x in f];im=[i.resize((w,i.height*w//i.width)) for i in im];h=im[0].height;s=Image.new('RGB',(c*w,-(-len(im)//c)*h))
for k,i in enumerate(im):s.paste(i,(k%c*w,k//c*h))
s.save('/tmp/'+o+'.jpg',quality=85)
