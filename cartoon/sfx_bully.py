import numpy as np, wave, sys
SR=44100; D=20; out=np.zeros(SR*D)
def add(sig,t,g=1.0):
    i=int(t*SR); n=min(len(sig),len(out)-i)
    if n>0: out[i:i+n]+=sig[:n]*g
def tone(f,d,a=0.01,r=0.1):
    t=np.arange(int(d*SR))/SR
    ph=2*np.pi*(np.cumsum(f(t))/SR if callable(f) else f*t)
    return np.sin(ph)*np.minimum(1,t/a)*np.clip((d-t)/r,0,1)
pluck=lambda f,d=0.5: tone(f,d,0.005,0.3)*np.exp(-np.arange(int(d*SR))/SR*6)
# act 1 (0-8.4): gentle minor; act 2 (8.4-20): warm major
minor=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,207.7,246.9]]
major=[[261.6,329.6,392],[196,246.9,293.7],[220,261.6,329.6],[174.6,220,261.6]]
beat=0.55; t=0; k=0
while t<D:
    prog=minor if t<8.4 else major
    ch=prog[(k//4)%4]
    for j,f in enumerate(ch): add(pluck(f*(2 if k%2 else 1),0.5),t+j*0.02,0.045)
    if t>=8.4: add(pluck([523,659,784,659][k%4],0.4),t,0.05)
    t+=beat; k+=1
# mocking laugh-ish blips scene 1
for i in range(8): add(tone(lambda x,i=i: 520+90*np.sin(2*np.pi*9*x)+(i%2)*60,0.12,0.01,0.04),0.6+i*0.17,0.06)
# confident "stop" thump + rise at scene 2
add(np.sin(2*np.pi*70*np.arange(int(0.4*SR))/SR)*np.exp(-np.arange(int(0.4*SR))/SR*9),4.3,0.6)
add(tone(lambda x: 300+500*x,0.6,0.05,0.2),4.3,0.07)
# whoosh transitions
n=np.random.randn(int(0.6*SR)); y=np.zeros_like(n)
for i in range(1,len(n)): y[i]=y[i-1]+0.04*(n[i]-y[i-1])
wh=y/np.abs(y).max()*np.sin(np.linspace(0,np.pi,len(y)))
for tt in [3.7,7.7,11.7,15.7]: add(wh,tt,0.3)
# warm chime at teacher + final sparkle
for i,f in enumerate([784,988,1175]): add(pluck(f,0.9),12.1+i*0.08,0.08)
for i,f in enumerate([1046,1318,1568,2093]): add(pluck(f,1.0),16.2+i*0.09,0.09)
out=np.tanh(out*1.6)*0.8
f=np.ones_like(out); n=int(1.0*SR); f[-n:]=np.linspace(1,0,n); out*=f
with wave.open(sys.argv[1],'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes())
