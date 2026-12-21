# Emotional piano score + rip SFX for the 20s teddy story (no voice).
import numpy as np, sys, wave
SR=44100; T=20.0; N=int(SR*T)
L=np.zeros(N); R=np.zeros(N)
def f(n): return 440*2**((n-69)/12)
def note(t,m,dur=1.6,v=0.25,pan=0.0):
    n=int(SR*dur); tt=np.arange(n)/SR; fr=f(m)
    s=sum(a*np.sin(2*np.pi*fr*k*tt)*np.exp(-tt*(2.2+k*1.3)) for k,a in [(1,1),(2,.45),(3,.2),(4,.08)])
    s*=np.minimum(1,tt/0.005)*v
    i=int(t*SR); e=min(N,i+n); k=e-i
    if k>0: L[i:e]+=s[:k]*(1-pan)/1.0; R[i:e]+=s[:k]*(1+pan)/1.0
def arp(t0,chord,step,reps,v=.2):
    t=t0
    for r in range(reps):
        for j,m in enumerate(chord):
            note(t,m,2.0,v,pan=(j%3-1)*.3); t+=step
    return t
# 0-3.1 happy C major
arp(0.0,[60,64,67,72],0.19,2,.17); note(0,48,3,.18); note(1.5,43,2,.15)
# rip at 3.3s
n=int(.45*SR); tt=np.arange(n)/SR
rip=np.random.randn(n)*np.exp(-tt*7)*(1+0.6*np.sin(2*np.pi*55*tt)); rip=np.convolve(rip,np.ones(6)/6,'same')*.35
i=int(3.3*SR); L[i:i+n]+=rip; R[i:i+n]+=rip
note(3.4,47,2.5,.2); note(3.4,53,2.5,.12)  # dissonant sting
# 4.0-12.6 sad A minor
sad=[(4.0,[57,60,64],45),(6.2,[53,57,60],41),(8.4,[50,53,57],38),(10.4,[52,56,59],40)]
for t0,ch,b in sad:
    note(t0,b,3,.2); 
    for j,m in enumerate(ch): note(t0+j*0.35,m+12,2.6,.13,pan=(j-1)*.3)
note(5.0,76,2.5,.1); note(7.2,72,2.5,.1); note(9.4,74,2.5,.1); note(11.4,71,2.5,.1)
# 12.6-16 hopeful (F -> G sus)
note(12.6,41,3,.18); arp(12.6,[65,69,72,77],0.28,1,.14); note(14.3,43,3,.18); arp(14.3,[67,72,74,79],0.28,1,.14)
# 16-20 warm resolution C major + sparkle
note(16.0,36,4,.2); note(16.0,48,4,.15)
arp(16.0,[60,64,67,72,76,79],0.22,1,.16); note(17.6,84,2.5,.08); note(18.0,88,2.2,.06)
for k in range(6): note(17.8+k*0.07,96+[0,4,7,12,7,4][k],.6,.03)
# simple reverb
out=np.stack([L,R],1)
for d,g in [(0.031,.35),(0.047,.3),(0.071,.25),(0.113,.2),(0.167,.15)]:
    s=int(d*SR); out[s:]+=out[:-s]*g*0.6
fade=np.ones(N); fn=int(1.5*SR); fade[-fn:]=np.linspace(1,0,fn); out*=fade[:,None]
out/=np.abs(out).max()*1.12
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
