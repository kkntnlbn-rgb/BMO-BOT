# ASMR + music bed for the 4-clip Kling honey-pancake short (~19.4s). Shot starts: 0, 4.79, 9.58, 14.37.
import numpy as np, sys, wave
SR=44100; T=19.45; N=int(SR*T); rng=np.random.default_rng(9)
L=np.zeros(N); R=np.zeros(N)
lp=lambda x,k: np.convolve(x,np.ones(k)/k,'same'); hp=lambda x,k: x-lp(x,k)
noise=lambda s: rng.standard_normal(int(s*SR))
def env(n,a=.005,d=.1): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def put(t,s,v=1,pan=0):
    i=int(t*SR); e=min(N,i+len(s)); n=e-i
    if n>0: L[i:e]+=s[:n]*v*(1-pan*.6); R[i:e]+=s[:n]*v*(1+pan*.6)
def tone(f,d,v): n=int(d*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t*3)*np.minimum(1,t/.004)*v
mel=[72,76,79,76,74,77,81,77,72,76,79,84,83,79,76,74]; bass=[48,53,45,43]; b=60/84; t=.1; k=0
while t<T-.8:
    put(t,tone(440*2**((mel[k%16]-69)/12),1.4,.05),pan=.3*np.sin(k))
    if k%4==0: put(t,tone(440*2**((bass[(k//4)%4]-69)/12),2.5,.06))
    t+=b; k+=1
def sizzle(sec,dens):
    n=int(sec*SR); imp=(rng.random(n)<dens)*rng.standard_normal(n)*2.5
    return hp(noise(sec),2)*.25+hp(np.convolve(imp,np.exp(-np.arange(200)/25),'same'),3)
# shot1: taps + crack + yolk plop
for tt in (1.3,1.55): put(tt,hp(noise(.03),4)*env(int(.03*SR),.001,.008),.5)
c=hp(noise(.25),3)*((rng.random(int(.25*SR))<.06)*3+.3); put(2.0,lp(c,2)*env(len(c),.001,.06),.55)
n=int(.25*SR); x=np.arange(n)/SR; put(3.4,np.sin(2*np.pi*(300-900*x)*x)*env(n,.002,.05),.5)
# shot2: pour gurgle + sizzle start
x=lp(noise(4.6),80)*(1+.5*np.sin(2*np.pi*7*np.arange(int(4.6*SR))/SR)); x*=np.sin(np.linspace(0,np.pi,len(x))); put(4.9,x,1.2)
sz=sizzle(9.6,.004); a=np.clip(np.arange(len(sz))/SR/1.0,0,1)*np.clip((9.6-np.arange(len(sz))/SR)/.8,0,1); put(5.0,sz*a,.1)
# shot3: bubble pops + flip whoosh + land
for i in range(16):
    n=int(.03*SR); put(9.7+rng.random()*1.8,np.sin(2*np.pi*(900+rng.random()*900)*np.arange(n)/SR)*env(n,.001,.008),.18,pan=rng.random()-.5)
n=int(.6*SR); put(11.4,lp(noise(.6),12)*np.sin(np.linspace(0,np.pi,n))**2,.9)
n=int(.3*SR); put(12.3,np.sin(2*np.pi*70*np.arange(n)/SR)*env(n,.002,.07),.6); put(12.3,sizzle(1.5,.02)*env(int(1.5*SR),.005,.5),.25)
# shot4: honey drizzle + sparkle
x=lp(noise(4.4),150)*(1+.6*np.sin(2*np.pi*3*np.arange(int(4.4*SR))/SR)); x*=np.sin(np.linspace(0,np.pi,len(x))); put(14.5,x,2.2)
for i,f in enumerate([2093,2637,3136,4186]): n=int(.8*SR); put(17.6+i*.09,np.sin(2*np.pi*f*np.arange(n)/SR)*env(n,.002,.25),.06,pan=(i-1.5)*.4)
out=np.stack([L,R],1); fn=int(.7*SR); out[-fn:]*=np.linspace(1,0,fn)[:,None]; out/=np.abs(out).max()*1.1
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
