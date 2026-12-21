import numpy as np, wave, sys
SR=44100; D=24
out=np.zeros(SR*D)
def add(sig,t,g=1.0):
    i=int(t*SR); n=min(len(sig),len(out)-i)
    if n>0: out[i:i+n]+=sig[:n]*g
def tone(f,d,a=0.01,r=0.1,typ='sine'):
    t=np.arange(int(d*SR))/SR
    if callable(f): ph=2*np.pi*np.cumsum(f(t))/SR
    else: ph=2*np.pi*f*t
    w=np.sin(ph) if typ=='sine' else np.sign(np.sin(ph))*0.5
    env=np.minimum(1,t/a)*np.minimum(1,(d-t)/r).clip(0)
    return w*env
def noise(d,lp=0.0):
    n=np.random.randn(int(d*SR)); 
    if lp: 
        y=np.zeros_like(n); 
        for i in range(1,len(n)): y[i]=y[i-1]+lp*(n[i]-y[i-1])
        n=y/np.max(np.abs(y))
    return n
# music: gentle ukulele-ish loop C-Am-F-G
notes={'C':[261.6,329.6,392],'Am':[220,261.6,329.6],'F':[174.6,220,261.6],'G':[196,246.9,293.7]}
prog=['C','Am','F','G']; beat=0.5
mel=[523,587,659,523, 659,587,523,440, 440,523,587,659, 587,523,494,392]
for bar in range(int(D/(beat*4))+1):
    ch=notes[prog[bar%4]]
    for b in range(4):
        t=bar*4*beat+b*beat
        sad = 10.3<t<12.6
        if sad: continue
        for k,f in enumerate(ch):
            add(tone(f*(1 if b%2==0 else 2),0.35,0.005,0.3)*np.exp(-np.arange(int(0.35*SR))/SR*8),t+k*0.015,0.05)
        m=mel[(bar*4+b)%16]
        add(tone(m,0.3,0.01,0.2)*np.exp(-np.arange(int(0.3*SR))/SR*6),t,0.06)
# sad melody during crying
for i,f in enumerate([392,349,330,294,262]):
    add(tone(f,0.45,0.05,0.3),10.4+i*0.42,0.08)
# wind whoosh 3-4.5
w=noise(1.8,0.02); env=np.sin(np.linspace(0,np.pi,len(w))); add(w*env,2.9,0.35)
# balloon float rising whistle
add(tone(lambda t: 500+900*t/2,2.0,0.05,0.4),3.5,0.06)
# shock "o"
add(tone(lambda t: 300+400*t,0.25),3.55,0.12)
# boing jumps
for j in [6.0,7.2,8.4,9.5]:
    add(tone(lambda t: 180+500*t*np.exp(-t*3)+30*np.sin(2*np.pi*14*t),0.45,0.005,0.2),j,0.25)
# footsteps lina 12.5-15
for k in range(int(2.5/0.35)):
    add(noise(0.05,0.3)*np.exp(-np.arange(int(0.05*SR))/SR*80),12.6+k*0.35,0.25)
# ding when lina arrives
add(tone(1318,0.6,0.002,0.5)*np.exp(-np.arange(int(0.6*SR))/SR*5),14.8,0.18)
# lift whoosh up
add(tone(lambda t: 300+600*t,0.9,0.05,0.3),15.1,0.1)
# grab sparkle
for i,f in enumerate([1046,1318,1568,2093]): add(tone(f,0.25,0.002,0.2),17.2+i*0.07,0.1)
# yay giggles
for i in range(6): add(tone(lambda t,i=i: 600+200*np.sin(2*np.pi*8*t)+i*30,0.12,0.01,0.05),18.0+i*0.15,0.08)
# put down whoosh
add(tone(lambda t: 800-500*t,0.8,0.05,0.3),19.6,0.08)
# heart pop + chime
add(tone(lambda t: 400+1200*t,0.12),22.0,0.25)
for i,f in enumerate([784,988,1175,1568]): add(tone(f,0.8,0.005,0.6)*np.exp(-np.arange(int(0.8*SR))/SR*3),22.05+i*0.1,0.1)
out=np.tanh(out*1.5)*0.8
fade=np.ones_like(out); n=int(1.2*SR); fade[-n:]=np.linspace(1,0,n); out*=fade
with wave.open(sys.argv[1],'w') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out*32767).astype(np.int16).tobytes())
