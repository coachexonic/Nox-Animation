import subprocess,numpy as np,sys
W,H=540,960
p=subprocess.Popen(['ffmpeg','-v','error','-i',sys.argv[1],'-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE)
n=0;hits=[]
while True:
  b=p.stdout.read(W*H)
  if len(b)<W*H:break
  a=np.frombuffer(b,np.uint8).reshape(H,W).astype(float)
  if np.abs(a[:H-382]-a[382:]).mean()<4.5: hits.append(n)
  n+=1
print(sys.argv[1].split('/')[-1],n,'frames, tiled:',len(hits),hits[:40])
