import sys,subprocess,numpy as np
SR=16000
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
t=np.arange(int(.5*SR))/SR; b=sum(g*np.exp(-t*d)*np.sin(2*np.pi*f*t) for f,g,d in [(815,.7,8),(1370,.5,11),(2210,.3,16),(3120,.2,22)]); b/=np.linalg.norm(b)
n=1<<int(np.ceil(np.log2(len(a)+len(b)))); c=np.abs(np.fft.irfft(np.fft.rfft(a,n)*np.conj(np.fft.rfft(b,n)),n)[:len(a)]); e=np.sqrt(np.convolve(a*a,np.ones(len(b)),'full')[len(b)-1:len(b)-1+len(a)]+1e-9); r=c/e
out=[]
while r.max()>.3 and len(out)<40:
    i=int(r.argmax()); out.append((i/SR,round(float(r[i]),2))); r[max(0,i-SR):i+SR]=0
print(sys.argv[1].split('/')[-1],[f'{int(x//60)}:{x%60:04.1f} ({y})' for x,y in sorted(out)])
