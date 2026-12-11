'use strict';

const categories=['OBN acquisition','Seismic processing','Seismic imaging','Rock physics','Reservoir characterization'];
const models=[];
const rad=Math.PI/180;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sinc=x=>Math.abs(x)<1e-9?1:Math.sin(x)/x;
const ricker=(t,f)=>{const a=(Math.PI*f*t)**2;return (1-2*a)*Math.exp(-a);};
const db=x=>20*Math.log10(Math.max(Math.abs(x),1e-4));
const sample=(a,b,fn,n=240)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,fn(x)];});
const series=(name,a,b,fn)=>({name,points:sample(a,b,fn)});
const stat=(name,value,unit='')=>({name,value,unit});
const chart=(x,y,series,stats,options={})=>({x,y,series,stats,...options});
const control=(id,label,unit,min,max,step,value)=>({id,label,unit,min,max,step,value});
const model=(id,category,title,description,controls,compute,method,reference)=>models.push({id,category,title,description,controls,compute,method,reference});
const seg='https://wiki.seg.org/wiki/Seismic_Data_Analysis';
const trueTime=(x,t,v)=>Math.hypot(t,x/v);
const ref=(a,b)=>(b-a)/(a+b);
const impedance=(v,d)=>v*d;
const velocity=(k,g,rho)=>[Math.sqrt((k+4*g/3)/rho),Math.sqrt(g/rho)];
const mix=(a,b,f)=>a*(1-f)+b*f;

// OBN acquisition
model('node-positioning',0,'Node Positioning','Estimate direct-arrival timing and position error from shots around a node.',[
 control('depth','Water depth','m',100,4000,25,1000),control('speed','Water velocity','m/s',1400,1650,1,1500),control('shift','Node displacement','m',-100,100,1,25),control('radius','Shot radius','m',100,5000,25,1800)
],p=>{const nominal=Math.hypot(p.depth,p.radius);const residual=a=>1000*(Math.hypot(p.depth,p.radius*Math.cos(a*rad)-p.shift,p.radius*Math.sin(a*rad))-nominal)/p.speed;
return chart('Shot azimuth (°)','Travel-time residual (ms)',[series('Displaced node',0,360,residual),series('Nominal node',0,360,()=>0)],[stat('Residual at 0°',residual(0),'ms'),stat('Residual at 180°',residual(180),'ms')]);},
'Straight rays in constant-velocity water. The time residual is the difference between displaced and nominal node travel times.',seg);

model('node-orientation',0,'Node Orientation','Explore inline and crossline leakage when the horizontal sensor axes are misoriented.',[
 control('az','Arrival azimuth','°',0,360,1,55),control('turn','Orientation error','°',-90,90,1,22),control('ell','Transverse fraction','%',0,100,1,25)
],p=>{const components=a=>{const u=(a-p.az)*rad;return [Math.cos(u),p.ell/100*Math.sin(u)];};const projection=(a,turn)=>{const [x,y]=components(a);const t=turn*rad;return [x*Math.cos(t)+y*Math.sin(t),-x*Math.sin(t)+y*Math.cos(t)];};
return chart('Trial azimuth (°)','Projected amplitude',[series('Recorded radial',0,360,a=>projection(a,p.turn)[0]),series('Recorded transverse',0,360,a=>projection(a,p.turn)[1]),series('Aligned radial',0,360,a=>projection(a,0)[0])],[stat('Radial at arrival',projection(p.az,p.turn)[0]),stat('Transverse leakage',projection(p.az,p.turn)[1])]);},
'The sensor axes rotate a two-component horizontal vector. The transverse amplitude at the nominal arrival azimuth quantifies leakage.',seg);

model('azimuth-coverage',0,'Azimuth and Offset Coverage','Inspect the ray directions a rectangular source grid supplies to an ocean-bottom node.',[
 control('line','Source-line spacing','m',50,600,10,200),control('shot','Shot spacing','m',25,250,5,75),control('radius','Offset limit','m',300,3000,50,1500),control('shift','Node crossline shift','m',0,600,10,120)
],p=>{const histogram=Array(36).fill(0),points=[];for(let x=-p.radius;x<=p.radius;x+=p.shot)for(let y=Math.floor((-p.radius+p.shift)/p.line)*p.line;y<=p.radius+p.shift;y+=p.line){const cross=y-p.shift,r=Math.hypot(x,cross);if(r>p.radius||r<1)continue;const az=(Math.atan2(x,cross)/rad+360)%360;histogram[Math.floor(az/10)]++;points.push([x,cross]);}
return chart('Source easting relative to node (m)','Crossline offset (m)',[{name:'Shots within offset limit',points,scatter:true},{name:'Node',points:[[0,0]],scatter:true}],
 [stat('Accepted shots',points.length),stat('Occupied 10° sectors',histogram.filter(Boolean).length,'/ 36'),stat('Maximum sector count',Math.max(...histogram))],{equal:true});},
'Source locations are clipped to a circular offset limit. Azimuth is clockwise from north. Counts measure acquisition geometry without binning or illumination weighting.',seg);

model('seabed-coupling',0,'Seabed Coupling','See the amplitude and phase effects of a compliant node–seabed contact.',[
 control('natural','Contact resonance','Hz',2,65,1,18),control('damping','Damping ratio','',.05,1.5,.01,.35),control('focus','Frequency of interest','Hz',1,100,1,25)
],p=>{const gain=f=>{const r=f/p.natural;return Math.hypot(1,2*p.damping*r)/Math.hypot(1-r*r,2*p.damping*r);};const phase=f=>{const r=f/p.natural;return (Math.atan2(2*p.damping*r,1)-Math.atan2(2*p.damping*r,1-r*r))/rad;};
return chart('Frequency (Hz)','Amplitude (dB)',[series('Coupled sensor',0,120,f=>db(gain(f))),series('Rigid contact',0,120,()=>0)],[stat('Selected gain',db(gain(p.focus)),'dB'),stat('Selected phase',phase(p.focus),'°')]);},
'Base-excited single-degree-of-freedom oscillator. The transfer function is (1+i2ζr)/(1−r²+i2ζr).',seg);

model('scholte-wave',0,'Scholte-Wave Separation','Compare slow interface-wave moveout with acoustic arrivals and a candidate moveout mute.',[
 control('slow','Scholte velocity','m/s',200,1400,10,650),control('water','Water velocity','m/s',1450,1600,5,1500),control('depth','Water depth','m',100,2500,25,850),control('mute','Mute velocity','m/s',250,1600,10,1000)
],p=>{const direct=x=>Math.hypot(x,p.depth)/p.water;const interfaceTime=x=>p.depth/p.water+x/p.slow;return chart('Offset (m)','Arrival time (s)',[series('Direct acoustic',0,4000,direct),series('Scholte proxy',0,4000,interfaceTime),series('Candidate mute',0,4000,x=>p.depth/p.water+x/p.mute)],[stat('Arrival gap at 1 km',interfaceTime(1000)-direct(1000),'s'),stat('Interface slowness',1000/p.slow,'ms/m')]);},
'The Scholte event is an illustrative linear interface-wave arrival. Actual interface waves are dispersive and depend on sediment elasticity.',seg);

model('water-column',0,'Water-Column Statics','Compare direct-arrival times through a water-velocity gradient with a constant-speed reference.',[
 control('depth','Node depth','m',250,3500,25,1200),control('surface','Surface velocity','m/s',1450,1580,1,1510),control('gradient','Velocity gradient','m/s per km',-60,65,1,16),control('reference','Reference velocity','m/s',1400,1600,1,1500)
],p=>{const vertical=z=>p.gradient===0?z/p.surface:Math.log1p(p.gradient*z/1000/p.surface)/(p.gradient/1000);
return chart('Depth (m)','Time difference (ms)',[series('Gradient minus reference',0,p.depth,z=>1000*(vertical(z)-z/p.reference)),series('Equal time',0,p.depth,()=>0)],[stat('Node correction',1000*(vertical(p.depth)-p.depth/p.reference),'ms'),stat('Bottom velocity',p.surface+p.gradient*p.depth/1000,'m/s')]);},
'Vertical travel time integrates reciprocal speed through a linear depth profile. The plotted correction compares this integral with a constant reference.',seg);

// Processing
model('fk-aliasing',1,'F–K Aliasing','Compare a plane-wave ridge with spatial Nyquist and its sampled alias.',[
 control('velocity','Apparent velocity','m/s',300,4500,25,1050),control('spacing','Trace spacing','m',5,100,1,25),control('dt','Time interval','ms',.5,8,.5,2),control('freq','Frequency of interest','Hz',2,150,1,45)
],p=>{const limit=.5/p.spacing, fn=500/p.dt,k=f=>f/p.velocity,fold=f=>k(f)-Math.floor(k(f)*p.spacing+.5)/p.spacing;
return chart('Frequency (Hz)','Wavenumber (cycles/m)',[series('True ridge',0,fn,k),{name:'Sampled ridge',points:sample(0,fn,fold,600),scatter:true},series('+Spatial Nyquist',0,fn,()=>limit),series('−Spatial Nyquist',0,fn,()=>-limit)],[stat('First spatial alias',p.velocity*limit,'Hz'),stat('Temporal Nyquist',fn,'Hz'),stat('Aliased wavenumber',fold(p.freq),'cycles/m')]);},
'k=f/vapp, and uniformly sampled traces fold wavenumber into ±1/(2Δx). The point series avoids drawing through alias discontinuities.',seg);

model('nmo-stretch',1,'NMO Stretch and Mute','Compare recorded moveout and residual moveout after trial velocity correction.',[
 control('time','Zero-offset time','s',.25,3,.05,1.1),control('trueV','True RMS velocity','m/s',1400,4500,25,2300),control('trial','Trial velocity','m/s',1400,4500,25,2100),control('mute','Stretch mute','%',10,100,1,35)
],p=>{const raw=x=>trueTime(x,p.time,p.trueV);const corrected=x=>{const square=raw(x)**2-(x/p.trial)**2;return square>0?Math.sqrt(square):null;};const limit=p.trueV*p.time*Math.sqrt((1+p.mute/100)**2-1);
return chart('Offset (m)','Travel time (s)',[series('Raw moveout',0,5000,raw),series('Trial-corrected time',0,5000,corrected),series('Zero-offset event',0,5000,()=>p.time)],[stat('Offset at stretch limit',limit,'m'),stat('Exact stretch at 2 km',100*(raw(2000)/p.time-1),'%')]);},
'Hyperbolic NMO. Implied stretch uses t/t₀−1 at the true velocity. Negative inverse-NMO radicands are omitted.',seg);

model('semblance',1,'Velocity Semblance','Scan stacking velocity for a noisy synthetic common-midpoint gather.',[
 control('speed','True RMS velocity','m/s',1600,3600,25,2400),control('time','Zero-offset time','s',.5,2.5,.05,1.1),control('offset','Far offset','m',1000,4500,50,2800),control('noise','Noise amplitude','',0,.8,.02,.24),control('frequency','Wavelet frequency','Hz',10,60,1,25)
],p=>{const scan=v=>{let coherent=0,total=0;for(let j=-5;j<=5;j++){let sum=0,power=0;for(let i=0;i<20;i++){const x=p.offset*i/19,t=trueTime(x,p.time,v)+j*.004;
 const a=ricker(t-trueTime(x,p.time,p.speed),p.frequency)+p.noise*(Math.sin(891*t+9*i)+.6*Math.cos(517*t-3*i));sum+=a;power+=a*a;}coherent+=sum*sum;total+=power;}return total?coherent/(20*total):0;};
const points=sample(1400,4500,scan,155),best=points.reduce((a,b)=>a[1]>b[1]?a:b);return chart('Trial RMS velocity (m/s)','Semblance',[{name:'Velocity scan',points}],[stat('Peak trial velocity',best[0],'m/s'),stat('Peak semblance',best[1])]);},
'Twenty traces are generated from hyperbolic moveout and a deterministic noise field. Semblance is the summed stack power divided by trace count times summed individual power.',seg);

model('signature-decon',1,'Regularized Deconvolution','Inspect noise amplification and recovered bandwidth as water level changes.',[
 control('frequency','Wavelet peak','Hz',8,85,1,30),control('level','Water level','%',.1,40,.1,5),control('noise','Input spectral noise','%',0,25,1,4)
],p=>{const wave=f=>{const a=(f/p.frequency)**2;return a*Math.exp(1-a);};const filter=f=>wave(f)/(wave(f)**2+(p.level/100)**2);return chart('Frequency (Hz)','Amplitude (dB)',[series('Source spectrum',0,150,f=>db(wave(f))),series('After inverse',0,150,f=>db(wave(f)*filter(f))),series('Output noise level',0,150,f=>db(filter(f)*p.noise/100))],[stat('Filter gain at peak',filter(p.frequency),'×'),stat('Regularization floor',p.level,'%')]);},
'Ricker amplitude spectrum and a zero-phase stabilized inverse H=conj(W)/(|W|²+ε²). Output noise assumes flat input spectral amplitude.',seg);

model('q-compensation',1,'Q Compensation','See amplitude loss from constant Q and how a gain cap limits inverse-Q recovery.',[
 control('q','Quality factor','',20,300,5,85),control('time','Travel time','s',.1,5,.05,1.8),control('cap','Gain cap','dB',0,40,1,18)
],p=>{const loss=f=>-20*Math.PI*f*p.time/(p.q*Math.LN10);return chart('Frequency (Hz)','Amplitude (dB)',[series('Attenuation',0,150,loss),series('Capped compensation',0,150,f=>Math.min(p.cap,-loss(f))),series('Residual loss',0,150,f=>Math.min(0,loss(f)+p.cap))],[stat('Loss at 30 Hz',loss(30),'dB'),stat('Gain cap reached at',p.cap*p.q*Math.LN10/(20*Math.PI*p.time),'Hz')]);},
'Constant-Q amplitude attenuation A=exp(−πft/Q). Compensation is amplitude-only and does not include dispersive phase.',seg);

model('bandpass',1,'Ormsby Bandpass','Compare ideal bandpass transmission with the ringing of its time-domain impulse response.',[
 control('low','Low stop','Hz',1,15,1,5),control('rise','Low taper width','Hz',2,15,1,7),control('flat','Passband width','Hz',3,55,1,23),control('fall','High taper width','Hz',2,45,1,20)
],p=>{const f1=p.low,f2=f1+p.rise,f3=f2+p.flat,f4=f3+p.fall;const gain=f=>Math.max(0,Math.min(1,(f-f1)/(f2-f1),(f4-f)/(f4-f3)));const impulse=t=>{const u=t/1000;const integral=f=>f*f*sinc(Math.PI*f*u)**2;return ((integral(f4)-integral(f3))/p.fall-(integral(f2)-integral(f1))/p.rise)/(f4+f3-f2-f1);};
return [chart('Frequency (Hz)','Transmission',[series('Ideal Ormsby',0,140,gain)],[stat('Passband start',f2,'Hz'),stat('Passband end',f3,'Hz')]),chart('Time lag (ms)','Normalized amplitude',[series('Impulse response',-250,250,impulse)],[])];},
'A trapezoidal bandpass has linear tapers and a flat passband. The time plot is its normalized inverse Fourier transform.',seg);

model('radon',1,'Parabolic Radon Discrimination','Compare primary and multiple trajectories in a residual-moveout gather.',[
 control('primary','Primary curvature','ms/km²',-120,120,2,10),control('multiple','Multiple curvature','ms/km²',-120,220,2,90),control('offset','Maximum offset','km',1,6,.1,4),control('freq','Dominant frequency','Hz',8,80,1,25)
],p=>{const gap=(p.multiple-p.primary)*p.offset**2;return chart('Absolute offset (km)','Residual time (ms)',[series('Primary',0,p.offset,x=>p.primary*x*x),series('Multiple',0,p.offset,x=>p.multiple*x*x)],[stat('Far-offset separation',Math.abs(gap),'ms'),stat('Separation in periods',Math.abs(gap)*p.freq/1000,'cycles')]);},
'Parabolic residual moveout t=τ+qx². The comparison uses one dominant period as a resolution scale; no Radon transform is applied.',seg);

model('trace-mix',1,'Trace Mixing and Dip','Measure how a centered stack of neighboring traces suppresses or reverses dipping energy.',[
 control('dip','Event slope','ms/trace',0,15,.1,4),control('radius','Neighbors on each side','traces',1,12,1,3),control('focus','Frequency of interest','Hz',3,100,1,35)
],p=>{const n=2*p.radius+1;
const gain=f=>{
    const phase=2*Math.PI*f*p.dip/1000;
    let sum=1;
    for(let offset=1;offset<=p.radius;offset++)sum+=2*Math.cos(offset*phase);
    return sum/n;
};
return chart('Frequency (Hz)','Signed amplitude',[series('Centered equal-weight mix',0,120,gain),series('Unmixed',0,120,()=>1)],[stat('Trace count',n),stat('Selected gain',gain(p.focus)),stat('First null',p.dip?1000/(n*p.dip):'—','Hz')]);},
'The response is the average of symmetric phase shifts caused by event slope. Negative response means polarity reversal. At zero slope the gain stays one.',seg);

// Imaging
model('diffraction',2,'Diffraction and Migration','Compare the observed hyperbola with diffraction curves predicted by trial migration velocities.',[
 control('depth','Diffractor depth','m',100,2400,20,900),control('velocity','True velocity','m/s',1500,4800,25,2300),control('trial','Migration velocity','m/s',1500,4800,25,2600),control('aperture','Aperture half-width','m',200,3200,20,1400)
],p=>{const t0=2*p.depth/p.velocity, obs=x=>trueTime(2*x,t0,p.velocity), trial=x=>trueTime(2*x,t0,p.trial);
return chart('Midpoint distance (m)','Two-way time (s)',[series('Observed diffraction',-p.aperture,p.aperture,obs),series('Trial diffraction curve',-p.aperture,p.aperture,trial)],[stat('Zero-offset TWT',t0,'s'),stat('Aperture-edge mistie',1000*(trial(p.aperture)-obs(p.aperture)),'ms')]);},
'Constant-velocity zero-offset diffraction. Trial curves share the observed apex and differ in curvature. This is a migration-velocity diagnostic, not an image.',seg);

model('fresnel',2,'Fresnel Footprint','Compare unmigrated first Fresnel radii across depth and frequency.',[
 control('velocity','Interval velocity','m/s',1400,4800,20,2300),control('frequency','Dominant frequency','Hz',5,100,1,30),control('depth','Target depth','m',150,4500,25,1600)
],p=>{const radius=(z,f)=>{const wavelength=p.velocity/f;return Math.sqrt(z*wavelength/2+wavelength**2/16);};return chart('Depth (m)','First Fresnel radius (m)',[series('Selected frequency',0,4500,z=>radius(z,p.frequency)),series('Half frequency',0,4500,z=>radius(z,p.frequency/2)),series('Double frequency',0,4500,z=>radius(z,p.frequency*2))],[stat('Radius at target',radius(p.depth,p.frequency),'m'),stat('Wavelength',p.velocity/p.frequency,'m')]);},
'Constant-velocity zero-offset footprint. A two-way path difference of half a wavelength defines the first-zone boundary.',seg);

model('migration-aperture',2,'Migration Aperture and Dip','Estimate the surface aperture needed to image a dipping reflector.',[
 control('depth','Target depth','m',200,4500,25,1500),control('dip','Target dip','°',0,75,1,35),control('available','Available half-aperture','m',100,6000,50,2000)
],p=>{const need=dip=>p.depth*Math.tan(dip*rad);return chart('Reflector dip (°)','Half-aperture (m)',[series('Required aperture',0,75,need),series('Available aperture',0,75,()=>p.available)],[stat('Required for target',need(p.dip),'m'),stat('Maximum geometric dip',Math.atan(p.available/p.depth)/rad,'°')]);},
'Constant velocity and a zero-offset ray normal to a planar reflector. Finite bandwidth, acquisition holes and velocity complexity are omitted.',seg);

model('depth-conversion',2,'Depth Conversion','Convert a set of time picks to depth and see the effect of a velocity-scale error.',[
 control('water','Water thickness','m',0,2000,25,850),control('vp','Seabed velocity','m/s',1500,3500,25,2000),control('gradient','Velocity gradient','s⁻¹',0,.9,.02,.35),control('scale','Velocity bias','%',-30,30,1,10),control('time','Target two-way time','s',.2,5,.05,2.2)
],p=>{const waterTime=2*p.water/1500;const depth=(t,s)=>t<=waterTime?750*t:p.water+(p.gradient===0?p.vp*s*(t-waterTime)/2:p.vp/p.gradient*Math.expm1(p.gradient*s*(t-waterTime)/2));
return chart('Two-way time (s)','Depth (m)',[series('Reference',0,5,t=>depth(t,1)),series('Biased sediment velocity',0,5,t=>depth(t,1+p.scale/100))],[stat('Reference target depth',depth(p.time,1),'m'),stat('Depth error',depth(p.time,1+p.scale/100)-depth(p.time,1),'m')]);},
'Integrates vertical travel time for constant water velocity and linear sediment velocity versus sub-seabed depth. The bias scales sediment velocity only.',seg);

model('dix-velocity',2,'Dix Interval Velocity','Inspect how uncertainty in the deeper RMS velocity propagates into interval velocity.',[
 control('shallow','Shallow RMS velocity','m/s',1500,3300,25,2050),control('deep','Deep RMS velocity','m/s',1500,4300,25,2425),control('t1','Shallow TWT','s',.3,2,.05,1),control('lag','Time separation','s',.05,2,.05,.4)
],p=>{const t2=p.t1+p.lag, solve=v=>{const squared=(v*v*t2-p.shallow*p.shallow*p.t1)/p.lag;return squared>=0?Math.sqrt(squared):null;};
return chart('Deeper RMS pick (m/s)','Interval velocity (m/s)',[series('Dix estimate',1500,4300,solve),{name:'Selected pick',points:[[p.deep,solve(p.deep)]],scatter:true}],[stat('Selected interval velocity',solve(p.deep)??'Undefined','m/s'),stat('Minimum valid deeper RMS',p.shallow*Math.sqrt(p.t1/t2),'m/s')]);},
'Dix equation for horizontal isotropic layers. Negative squared interval velocities indicate inconsistent RMS picks, so the curve is omitted there.',seg);

model('vti-moveout',2,'VTI Nonhyperbolic Moveout','Estimate long-offset departure from hyperbolic NMO as anisotropy changes.',[
 control('time','Zero-offset time','s',.4,3,.05,1.3),control('velocity','NMO velocity','m/s',1500,4500,25,2400),control('eta','Anellipticity η','',0,.35,.01,.12),control('offset','Offset of interest','m',0,6000,50,3600)
],p=>{const hyper=x=>trueTime(x,p.time,p.velocity),vti=x=>{const q=(x/p.velocity)**2,t2=p.time*p.time;return Math.sqrt(t2+q-2*p.eta*q*q/(t2+(1+2*p.eta)*q));};
return chart('Offset (m)','Two-way time (s)',[series('Hyperbolic NMO',0,6500,hyper),series('VTI approximation',0,6500,vti)],[stat('Long-offset difference',1000*(vti(p.offset)-hyper(p.offset)),'ms'),stat('VTI arrival at selected offset',vti(p.offset),'s')]);},
'The Alkhalifah–Tsvankin homogeneous VTI nonhyperbolic travel-time approximation uses vNMO and η.', 'https://doi.org/10.1190/1.1443888');

model('fwi-cycle-skipping',2,'FWI Cycle Skipping','Find the starting velocities and frequencies for which the direct-arrival error exceeds half a cycle.',[
 control('trueV','True velocity','m/s',1500,4500,25,2500),control('startV','Starting velocity','m/s',1400,4600,25,2250),control('path','Propagation distance','m',200,8000,50,2500),control('freq','Frequency of interest','Hz',1,70,1,10)
],p=>{const error=v=>p.path*(1/v-1/p.trueV);const cycles=error(p.startV)*p.freq;
return chart('Frequency (Hz)','Arrival error (cycles)',[series('Starting model',0,75,f=>f*error(p.startV)),series('+Half cycle',0,75,()=>.5),series('−Half cycle',0,75,()=>-.5)],[stat('Time error',1000*error(p.startV),'ms'),stat('Selected mismatch',cycles,'cycles'),stat('Half-cycle frequency',error(p.startV)?0.5/Math.abs(error(p.startV)):'—','Hz')]);},
'Travel times use one straight constant-velocity ray. A half-cycle mismatch is a diagnostic for cycle skipping, not a guarantee of inversion convergence.',seg);

// Rock physics
const mineralRef='https://wiki.seg.org/wiki/Rock_physics';
function gassmann(dry,shear,mineral,phi,fluid){
 const d=phi/fluid+(1-phi)/mineral-dry/mineral**2;
 return [dry+(1-dry/mineral)**2/d,shear];
}
const wood=(brine,gas,s)=>1/((1-s)/brine+s/gas);
model('gassmann',3,'Gassmann Fluid Substitution','Replace brine with gas in an elastic porous frame and inspect the velocity response.',[
 control('porosity','Porosity','%',5,40,1,24),control('dry','Dry bulk modulus','GPa',3,28,.5,11),control('shear','Dry shear modulus','GPa',3,24,.5,10),control('gas','Gas saturation','%',0,100,1,25)
],p=>{const phi=p.porosity/100, rock=s=>{const [k,g]=gassmann(p.dry,p.shear,37,phi,wood(2.5,.08,s));return velocity(k,g,2.65*(1-phi)+phi*mix(1.04,.19,s));};
return chart('Gas saturation (%)','Velocity (km/s)',[series('Vp',0,100,s=>rock(s/100)[0]),series('Vs',0,100,s=>rock(s/100)[1])],[stat('Vp at saturation',rock(p.gas/100)[0],'km/s'),stat('Vs at saturation',rock(p.gas/100)[1],'km/s')]);},
'Low-frequency Gassmann substitution with a fixed isotropic dry frame and Wood mixing for the pore fluid. Saturated shear modulus remains the dry value.',mineralRef);

model('patchy-saturation',3,'Patchy and Uniform Saturation','Compare uniform Wood mixing with the Gassmann–Hill patchy saturation limit.',[
 control('porosity','Porosity','%',8,38,1,23),control('dry','Dry bulk modulus','GPa',3,25,.5,10),control('shear','Dry shear modulus','GPa',3,22,.5,9),control('gas','Gas saturation','%',0,100,1,25)
],p=>{const phi=p.porosity/100, water=gassmann(p.dry,p.shear,37,phi,2.5)[0], gas=gassmann(p.dry,p.shear,37,phi,.08)[0], s4=4*p.shear/3;
const uniform=s=>gassmann(p.dry,p.shear,37,phi,wood(2.5,.08,s))[0],patchy=s=>1/((1-s)/(water+s4)+s/(gas+s4))-s4;
return chart('Gas saturation (%)','Saturated bulk modulus (GPa)',[series('Uniform saturation',0,100,s=>uniform(s/100)),series('Patchy limit',0,100,s=>patchy(s/100))],[stat('Uniform',uniform(p.gas/100),'GPa'),stat('Patchy',patchy(p.gas/100),'GPa')]);},
'Patchy saturation uses the harmonic average of saturated P-wave moduli for brine and gas patches with equal shear modulus.',mineralRef);

model('mineral-mixing',3,'Mineral Elastic Bounds','Compare Voigt, Reuss and Hill moduli across a quartz–clay mixture.',[
 control('quartz','Quartz bulk modulus','GPa',28,49,1,37),control('clay','Clay bulk modulus','GPa',10,28,1,20),control('fraction','Clay fraction','%',0,100,1,25)
],p=>{const voigt=f=>mix(p.quartz,p.clay,f),reuss=f=>1/((1-f)/p.quartz+f/p.clay),hill=f=>(voigt(f)+reuss(f))/2;
return chart('Clay fraction (%)','Bulk modulus (GPa)',[series('Voigt',0,100,f=>voigt(f/100)),series('Reuss',0,100,f=>reuss(f/100)),series('Hill midpoint',0,100,f=>hill(f/100))],[stat('Hill estimate',hill(p.fraction/100),'GPa'),stat('Bound width',voigt(p.fraction/100)-reuss(p.fraction/100),'GPa')]);},
'The Voigt bound is the arithmetic mean and the Reuss bound is the harmonic mean. The Hill estimate averages both bounds.',mineralRef);

model('avo',3,'AVO Intercept, Gradient and Curvature','Compare two- and three-term Shuey reflectivity for an elastic interface.',[
 control('vp1','Upper Vp','km/s',1.5,4.5,.05,2.45),control('vp2','Lower Vp','km/s',1.5,4.5,.05,2.22),control('vs1','Upper Vs/Vp','',.25,.68,.01,.52),control('vs2','Lower Vs/Vp','',.25,.68,.01,.56),control('rho1','Upper density','g/cm³',1.8,3,.01,2.26),control('rho2','Lower density','g/cm³',1.8,3,.01,2.12)
],p=>{const v=(p.vp1+p.vp2)/2,s1=p.vs1*p.vp1,s2=p.vs2*p.vp2,s=(s1+s2)/2;
const dv=(p.vp2-p.vp1)/v,ds=(s2-s1)/s,dr=2*(p.rho2-p.rho1)/(p.rho2+p.rho1);
const A=.5*(dv+dr),B=.5*dv-2*(s/v)**2*(dr+2*ds),C=.5*dv;
const two=a=>A+B*Math.sin(a*rad)**2,three=a=>two(a)+C*(Math.tan(a*rad)**2-Math.sin(a*rad)**2);
const critical=p.vp2>p.vp1?Math.asin(p.vp1/p.vp2)/rad:90;
const maxAngle=Math.min(45,critical-.25);
return chart('Incidence angle (°)','PP reflection coefficient',[series('Two-term Shuey',0,maxAngle,two),series('Three-term Shuey',0,maxAngle,three),series('Zero',0,maxAngle,()=>0)],[stat('Intercept',A),stat('Gradient',B),stat('Exact acoustic impedance contrast',ref(impedance(p.vp1,p.rho1),impedance(p.vp2,p.rho2)))]);},
'The small-contrast Shuey approximation is shown up to 45° and below the transmitted P critical angle. Large elastic contrasts reduce its accuracy.','https://doi.org/10.1190/1.1441936');

model('critical-angle',3,'Critical Angle and Acoustic Reflectivity','Compare precritical reflection and postcritical phase for an acoustic boundary.',[
 control('upper','Upper Vp','m/s',1400,4600,20,2000),control('lower','Lower Vp','m/s',1400,5200,20,3000),control('rho1','Upper density','g/cm³',1,3,.02,1.95),control('rho2','Lower density','g/cm³',1,3,.02,2.4)
],p=>{const z1=p.upper*p.rho1,z2=p.lower*p.rho2;const r=a=>{const c=Math.cos(a*rad),q=1-(p.lower/p.upper*Math.sin(a*rad))**2;
if(q>=0)return [ref(z1*Math.sqrt(q),z2*c),0];const u=z2*c,v=z1*Math.sqrt(-q);return [(u*u-v*v)/(u*u+v*v),-2*u*v/(u*u+v*v)];};const critical=p.lower>p.upper?Math.asin(p.upper/p.lower)/rad:null;
return [chart('Incidence angle (°)','Reflection magnitude',[series('Magnitude',0,89,a=>Math.hypot(...r(a)))],[stat('Normal incidence',r(0)[0]),stat('Critical angle',critical??'None','°')]),chart('Incidence angle (°)','Wrapped phase (°)',[{name:'Reflection phase',points:sample(0,89,a=>Math.hypot(...r(a))<1e-8?null:Math.atan2(r(a)[1],r(a)[0])/rad),scatter:true}],[],{emptyMessage:'Reflection phase is undefined at zero amplitude.'})];},
'Exact fluid–fluid plane-wave pressure reflection using normal acoustic impedances and complex transmitted cosine beyond the critical angle.',seg);

model('effective-pressure',3,'Effective Stress and Velocity','Explore how pore pressure and compliant contacts influence dry-frame velocity.',[
 control('overburden','Confining stress','MPa',15,100,1,55),control('biot','Biot coefficient','',.5,1,.01,.85),control('k','Frame K at 20 MPa','GPa',3,30,.5,12),control('g','Frame G at 20 MPa','GPa',3,24,.5,10),control('exponent','Contact-law exponent','',.12,.7,.01,.33)
],p=>{const pressure=u=>p.overburden-p.biot*u;const vp=u=>{const stress=pressure(u);if(stress<=0)return null;const ratio=(stress/20)**p.exponent;return velocity(p.k*ratio,p.g*ratio,2.25)[0];};const end=Math.min(85,p.overburden/p.biot*.98);
return chart('Pore pressure (MPa)','Dry-frame Vp (km/s)',[series('Stress-sensitive frame',0,end,vp)],[stat('Effective stress at max plotted pressure',pressure(end),'MPa'),stat('Zero-pore-pressure Vp',vp(0),'km/s')]);},
'Empirical dry bulk and shear moduli scale as a power of positive effective pressure σ−αp with fixed density.',mineralRef);

model('avo-crossplot',3,'Intercept–Gradient Crossplot','Compare synthetic AVO trends for a family of reservoir sands and a shale background.',[
 control('shale','Background Vp','km/s',2,4,.05,2.8),control('porosity','Maximum porosity','%',12,39,1,30),control('dry','Dry frame bulk modulus','GPa',3,24,.5,10),control('gas','Gas saturation','%',0,100,1,65)
],p=>{const pair=(phi,s)=>{const g=9;const [k]=gassmann(p.dry,g,37,phi,wood(2.5,.08,s)),density=2.65*(1-phi)+phi*mix(1.04,.19,s);
const [v,vs]=velocity(k,g,density), upperVp=p.shale,upperVs=upperVp*.52;
const dv=2*(v-upperVp)/(v+upperVp),ds=2*(vs-upperVs)/(vs+upperVs),dr=2*(density-2.35)/(density+2.35),ratio=(vs+upperVs)/(v+upperVp);
return [.5*(dv+dr),.5*dv-2*ratio*ratio*(dr+2*ds)];};const family=s=>Array.from({length:20},(_,i)=>pair(.08+(p.porosity/100-.08)*i/19,s));
return chart('Intercept','Gradient',[{name:'Brine sand',points:family(0)},{name:'Selected fluid',points:family(p.gas/100)}],[stat('Maximum porosity',p.porosity,'%'),stat('Gas saturation',p.gas,'%')]);},
'Each curve sweeps porosity at a fixed dry frame using Gassmann and Wood substitution. Shuey A and B describe the contrast with a common shale.',mineralRef);

// Reservoir characterization
model('thin-bed',4,'Thin-Bed Tuning','Compare top and base reflections with the composite wavelet as bed thickness changes.',[
 control('thickness','Bed thickness','m',1,90,1,17),control('vp','Bed velocity','m/s',1500,4200,25,2350),control('frequency','Dominant frequency','Hz',8,85,1,31),control('top','Top reflectivity','',-.6,.6,.01,-.22),control('base','Base reflectivity','',-.6,.6,.01,.22)
],p=>{const delay=2*p.thickness/p.vp,top=t=>p.top*ricker(t/1000,p.frequency),base=t=>p.base*ricker(t/1000-delay,p.frequency);
const max=Math.max(130,delay*1000+100);return chart('Time from bed top (ms)','Amplitude',[series('Top',-120,max,top),series('Base',-120,max,base),series('Composite',-120,max,t=>top(t)+base(t))],[stat('Top-to-base TWT',1000*delay,'ms'),stat('Quarter wavelength',p.vp/(4*p.frequency),'m')]);},
'Two reflectivity spikes convolved with an identical zero-phase Ricker wavelet. Quarter wavelength is a reference scale and depends on wavelet and contrast.',seg);

model('wedge-response',4,'Wedge Amplitude','Sweep bed thickness and compare the composite trace peak with the modeled impedance contrasts.',[
 control('vp','Bed velocity','m/s',1500,4000,25,2350),control('frequency','Frequency','Hz',8,75,1,28),control('top','Top reflectivity','',-.6,.6,.01,-.21),control('base','Base reflectivity','',-.6,.6,.01,.24)
],p=>{const composite=h=>{const delay=2*h/p.vp;let peak=0;for(let i=0;i<=140;i++){const t=-.1+(delay+.2)*i/140;peak=Math.max(peak,Math.abs(p.top*ricker(t,p.frequency)+p.base*ricker(t-delay,p.frequency)));}return peak;};
const points=sample(0,100,composite,180),best=points.reduce((a,b)=>a[1]>b[1]?a:b);
return chart('Bed thickness (m)','Peak absolute amplitude',[{name:'Composite peak',points},series('Largest isolated reflection',0,100,()=>Math.max(Math.abs(p.top),Math.abs(p.base)))],[stat('Largest sampled peak at',best[0],'m'),stat('Peak amplitude',best[1])]);},
'Synthetic wedge with two convolved interfaces. The peak is measured over a time window containing both events.',seg);

model('four-d',4,'4D Time Shift and Difference','Explore the combined effects of a monitor amplitude change and travel-time shift.',[
 control('frequency','Baseline frequency','Hz',8,85,1,32),control('shift','Monitor time shift','ms',-20,20,.2,3),control('scale','Monitor amplitude','%',30,170,1,88)
],p=>{const a=t=>ricker(t/1000,p.frequency),b=t=>p.scale/100*ricker((t-p.shift)/1000,p.frequency);
let diff=0, energy=0;for(let i=-120;i<=120;i++){diff+=(b(i)-a(i))**2;energy+=a(i)**2;}
return chart('Time lag (ms)','Amplitude',[series('Baseline',-120,120,a),series('Monitor',-120,120,b),series('Monitor − baseline',-120,120,t=>b(t)-a(t))],[stat('Difference RMS / baseline RMS',100*Math.sqrt(diff/energy),'%'),stat('Monitor shift',p.shift,'ms')]);},
'Subtracts two zero-phase synthetic events. The normalized difference uses the baseline RMS as the denominator over the plotted window.',seg);

model('net-pay',4,'Net Pay and Cutoff Sensitivity','See how porosity, shale volume, and water-saturation cutoffs affect net pay.',[
 control('gross','Gross interval','m',10,150,1,60),control('phi','Minimum porosity','%',5,30,1,13),control('shale','Maximum shale volume','%',10,70,1,42),control('water','Maximum water saturation','%',15,90,1,58)
],p=>{const count=360, profile=Array.from({length:count},(_,i)=>{const x=i/count;return [clamp(18+7*Math.sin(39*x)+4*Math.cos(93*x),3,34),clamp(39+23*Math.cos(27*x)+9*Math.sin(81*x),2,92),clamp(51+18*Math.sin(45*x-1)+12*Math.cos(68*x),4,98)];});
const net=phi=>p.gross*profile.filter(([v,sh,sw])=>v>=phi&&sh<=p.shale&&sw<=p.water).length/count;
return chart('Minimum porosity (%)','Net pay (m)',[series('Combined cutoffs',0,35,net),series('Gross thickness',0,35,()=>p.gross)],[stat('Net pay',net(p.phi),'m'),stat('Net-to-gross',net(p.phi)/p.gross)]);},
'Three deterministic synthetic logs are screened at each depth sample. A sample counts as pay only when all three cutoffs pass.',mineralRef);

model('impedance-overlap',4,'Acoustic Impedance Overlap','Compare two facies populations and the theoretical error from a single impedance cutoff.',[
 control('sand','Sand mean impedance','MRayl',3,12,.1,6.3),control('shale','Shale mean impedance','MRayl',3,12,.1,7.5),control('spread','Common standard deviation','MRayl',.1,2,.05,.6),control('cutoff','Classification cutoff','MRayl',3,12,.1,6.9)
],p=>{const pdf=(x,m)=>Math.exp(-.5*((x-m)/p.spread)**2)/(p.spread*Math.sqrt(2*Math.PI));
const wrong=(m,low)=>sample(m-8*p.spread,m+8*p.spread,x=>pdf(x,m),1000).reduce((acc,[x,y])=>acc+((low?x<p.cutoff:x>=p.cutoff)?y:0),0)*16*p.spread/1000;
const sandLow=p.sand<=p.shale;return chart('Acoustic impedance (MRayl)','Probability density (1/MRayl)',[series('Sand',1,15,x=>pdf(x,p.sand)),series('Shale',1,15,x=>pdf(x,p.shale)),{name:'Cutoff',points:[[p.cutoff,0],[p.cutoff,1/(p.spread*Math.sqrt(2*Math.PI))]]}],[stat('Equal-prior error',50*(wrong(p.sand,!sandLow)+wrong(p.shale,sandLow)),'%'),stat('Mean separation',Math.abs(p.sand-p.shale)/p.spread,'σ')]);},
'Synthetic Gaussian facies distributions with a common spread and equal prior probabilities. Error integrates the distributions on the wrong sides of the cutoff.',mineralRef);

model('spectral-tuning',4,'Spectral Tuning and Thickness','Trace the spectral peaks and notches created by two nearby interfaces.',[
 control('thickness','Bed thickness','m',2,120,1,23),control('velocity','Bed velocity','m/s',1600,4200,20,2400),control('wavelet','Wavelet frequency','Hz',10,80,1,28),control('ratio','Base/top absolute contrast','×',.1,1.5,.05,1)
],p=>{const delay=2*p.thickness/p.velocity,law=f=>Math.hypot(1-p.ratio*Math.cos(2*Math.PI*f*delay),p.ratio*Math.sin(2*Math.PI*f*delay));const source=f=>{const q=(f/p.wavelet)**2;return q*Math.exp(1-q);};
return chart('Frequency (Hz)','Amplitude relative to top reflection',[series('Interface pair',0,150,law),series('With Ricker wavelet',0,150,f=>law(f)*source(f))],[stat('First positive interference minimum',1/delay,'Hz'),stat('First interference maximum',.5/delay,'Hz')]);},
'Opposite-polarity top and base reflections form a two-spike interference spectrum. Minima are exact zeros only for equal-magnitude interfaces.',seg);

model('survey-repeatability',4,'4D Repeatability','Measure NRMS and predictability for timing, gain and noise mismatch between surveys.',[
 control('frequency','Source frequency','Hz',8,75,1,28),control('shift','Monitor shift','ms',-25,25,.25,4),control('gain','Monitor gain','%',40,160,1,105),control('noise','Monitor noise amplitude','%',0,60,1,10)
],p=>{const a=t=>ricker(t/1000,p.frequency), b=t=>p.gain/100*ricker((t-p.shift)/1000,p.frequency)+p.noise/100*(Math.sin(t*1.78)+.55*Math.cos(t*.79));let aa=0,bb=0,ab=0;
for(let i=-100;i<=100;i++){const x=a(i),y=b(i);aa+=x*x;bb+=y*y;ab+=x*y;}
return chart('Time lag (ms)','Amplitude',[series('Baseline',-100,100,a),series('Monitor',-100,100,b),series('Difference',-100,100,t=>b(t)-a(t))],[stat('NRMS',200*Math.sqrt(Math.max(0,aa+bb-2*ab))/(Math.sqrt(aa)+Math.sqrt(bb)),'%'),stat('Predictability',100*ab**2/(aa*bb),'%')]);},
'NRMS is twice the difference RMS divided by the sum of both trace RMS values. Predictability is squared normalized correlation at zero lag.', 'https://doi.org/10.1190/1.1814560');

model('converted-wave-moveout',0,'PS Conversion Point','Compare PP and PS travel time and how far the conversion point moves from the midpoint.',[
 control('depth','Conversion depth','m',150,4000,25,1200),control('p','P-wave velocity','m/s',1700,4500,25,2600),control('ratio','Vp/Vs','',1.45,2.7,.01,1.8),control('offset','Offset of interest','m',0,5500,50,2600)
],p=>{
 const vs=p.p/p.ratio;
 const ps=x=>{
    let left=0,right=(1-1e-10)/p.p;
    const horizontal=(ray,v)=>p.depth*ray*v/Math.sqrt(1-(ray*v)**2);
    for(let i=0;i<48;i++){
        const ray=(left+right)/2;
        if(horizontal(ray,p.p)+horizontal(ray,vs)<x)left=ray;else right=ray;
    }
    const ray=(left+right)/2, cp=horizontal(ray,p.p);
    return [Math.hypot(p.depth,cp)/p.p+Math.hypot(p.depth,x-cp)/vs,cp];
 };
 const [time,position]=ps(p.offset);
 return [chart('Offset (m)','Travel time (s)',[series('PP',0,5500,x=>Math.hypot(2*p.depth,x)/p.p),series('PS',0,5500,x=>ps(x)[0])],[stat('PS time at offset',time,'s'),stat('Conversion-point shift from midpoint',position-p.offset/2,'m')]),
 chart('Offset (m)','Distance from source (m)',[series('PS conversion point',0,5500,x=>ps(x)[1]),series('Common midpoint',0,5500,x=>x/2)],[])];
},'A horizontal interface in a homogeneous isotropic medium. A bisection solver enforces common horizontal slowness for the downgoing P and upgoing S legs.',seg);

model('predictive-decon',1,'Predictive Multiple Suppression','Compare periodic water-layer reverberations before and after a two-tap prediction operator.',[
 control('water','Reverberation interval','ms',40,300,5,110),control('ratio','Multiple amplitude ratio','',-.9,.9,.02,-.48),control('frequency','Wavelet frequency','Hz',8,65,1,24),control('lag','Prediction lag','ms',40,300,5,110),control('estimate','Estimated multiple ratio','',-.9,.9,.02,-.40)
],p=>{const primary=t=>ricker((t-80)/1000,p.frequency);
 const input=t=>Array.from({length:13},(_,order)=>p.ratio**order*primary(t-order*p.water)).reduce((a,b)=>a+b,0);
 const filtered=t=>input(t)-p.estimate*input(t-p.lag);
 return chart('Time (ms)','Amplitude',[series('Primary',0,1000,primary),series('With reverberation',0,1000,input),series('After prediction filter',0,1000,filtered)],[stat('Lag mismatch',p.lag-p.water,'ms'),stat('Ratio mismatch',p.estimate-p.ratio)]);
},'A primary plus a finite geometric train is filtered by 1−âz⁻ᵀ. Exact matched lag and ratio cancel the interior multiple train.',seg);

model('imaging-psf',2,'Imaging Point-Spread Function','Compare lateral resolution and sidelobes for uniform and tapered angular apertures.',[
 control('velocity','Propagation velocity','m/s',1400,4500,25,2400),control('frequency','Dominant frequency','Hz',8,80,1,30),control('angle','Half-angle aperture','°',5,75,1,33),control('taper','Cosine taper blend','%',0,100,1,70)
],p=>{const kmax=2*p.frequency*Math.sin(p.angle*rad)/p.velocity;
 const uniform=x=>sinc(2*Math.PI*kmax*x);
 const tapered=x=>mix(uniform(x),uniform(x)+.5*(uniform(x+.5/kmax)+uniform(x-.5/kmax)),p.taper/100)/(1+p.taper/100*uniform(.5/kmax));
 const span=Math.min(1500,2.5/kmax);
 return chart('Lateral position (m)','Normalized image amplitude',[series('Uniform aperture',-span,span,uniform),series('Tapered aperture',-span,span,tapered)],[stat('Uniform first-zero radius',.5/kmax,'m'),stat('Maximum lateral wavenumber',kmax,'cycles/m')]);
},'The lateral impulse response is the inverse Fourier transform of an ideal two-way angular wavenumber band. Cosine tapering trades width for sidelobe suppression.',seg);

model('hashin-shtrikman',3,'Hashin–Shtrikman Bounds','Estimate isotropic bulk-modulus bounds for a quartz–clay aggregate.',[
 control('hardK','Stiff phase bulk modulus','GPa',32,55,1,37),control('hardG','Stiff phase shear modulus','GPa',24,50,1,44),control('softK','Soft phase bulk modulus','GPa',8,30,1,19),control('softG','Soft phase shear modulus','GPa',3,22,1,8),control('fraction','Soft-phase fraction','%',0,100,1,30)
],p=>{const upper=f=>p.hardK+f/(1/(p.softK-p.hardK)+(1-f)/(p.hardK+4*p.hardG/3));
 const lower=f=>p.softK+(1-f)/(1/(p.hardK-p.softK)+f/(p.softK+4*p.softG/3));
 return chart('Soft-phase fraction (%)','Effective bulk modulus (GPa)',[series('HS upper bound',0,100,f=>upper(f/100)),series('HS lower bound',0,100,f=>lower(f/100)),series('Hill average',0,100,f=>(mix(p.hardK,p.softK,f/100)+1/mix(1/p.hardK,1/p.softK,f/100))/2)],
 [stat('Upper bound',upper(p.fraction/100),'GPa'),stat('Lower bound',lower(p.fraction/100),'GPa')]);
},'Variational bounds for two well-ordered, isotropic elastic phases. The Hill average is shown as an independent empirical comparison.',mineralRef);

model('avo-inversion-design',4,'AVO Angle Coverage and Uncertainty','Estimate ideal intercept and gradient uncertainty as usable angle coverage changes.',[
 control('angles','Independent angle samples','',3,65,1,13),control('near','Minimum angle','°',0,20,1,5),control('far','Current maximum angle','°',22,55,1,36),control('noise','Amplitude noise standard deviation','',.002,.15,.002,.025)
],p=>{const stats=far=>{let sum=0,sum2=0;
 for(let i=0;i<p.angles;i++){const x=Math.sin(mix(p.near,far,i/(p.angles-1))*rad)**2;sum+=x;sum2+=x*x;}
 const d=p.angles*sum2-sum*sum;return [p.noise*Math.sqrt(sum2/d),p.noise*Math.sqrt(p.angles/d)];};
 const uncertainty=stats(p.far);
 return chart('Maximum angle (°)','Coefficient standard error',[series('Intercept',p.near+1,55,f=>stats(f)[0]),series('Gradient',p.near+1,55,f=>stats(f)[1])],[stat('Intercept SE',uncertainty[0]),stat('Gradient SE',uncertainty[1]),stat('Angle span',p.far-p.near,'°')]);
},'Two-term linear inversion R=A+B sin²θ. Standard errors come from σ²(XᵀX)⁻¹, assuming independent equal-variance errors and known angles. No amplitude modeling error is included.',seg);

// Advanced acquisition, processing and interpretation
model('dual-sensor-noise',0,'OBN Dual-Sensor Noise and Leakage','Compare fixed PZ summation with minimum-noise weights under calibration error.',[
 control('pz','Vertical sensor gain error','%',-40,40,1,15),control('delay','Vertical sensor timing error','ms',-12,12,.25,2),control('pressure','Pressure noise RMS','',.01,.5,.01,.12),control('vertical','Vertical noise RMS','',.01,.5,.01,.22),control('corr','Noise correlation','',-.9,.9,.05,.25),control('depth','Water depth','m',50,2500,25,250)
],p=>{
 const np=p.pressure**2,nz=p.vertical**2,c=p.corr*p.pressure*p.vertical;
 const wp=(nz-c)/(np+nz-2*c);
 const leakage=(f,w)=>{
  const phase=2*Math.PI*f*p.delay/1000, gain=1+p.pz/100;
  return Math.hypot(w-(1-w)*gain*Math.cos(phase),(1-w)*gain*Math.sin(phase))
     *Math.abs(Math.sin(2*Math.PI*f*p.depth/1500));
 };
 return chart('Frequency (Hz)','Downgoing residual (dB)',[
  series('Equal weights',0,120,f=>db(leakage(f,.5))),
  series('Minimum noise weights',0,120,f=>db(leakage(f,wp)))
 ],[stat('Pressure weight',wp),stat('Weighted noise RMS',Math.sqrt(wp**2*np+(1-wp)**2*nz+2*wp*(1-wp)*c)),stat('Equal-weight noise RMS',Math.sqrt((np+nz+2*c)/4))]);
},'Unit-sum generalized least-squares weights minimize output noise variance for a real, frequency-independent noise covariance. The modeled residual combines receiver gain and phase mismatch with a normalized water-column reverberation proxy. Minimum-noise weighting does not impose downgoing cancellation.',seg);

model('regularized-deghosting',1,'Regularized Marine Deghosting','Quantify notch recovery, inverse gain and noise amplification under depth mismatch.',[
 control('depth','True receiver depth','m',2,45,.5,12),control('error','Assumed depth error','%',-35,35,1,8),control('angle','Emergence angle','°',0,65,1,25),control('speed','Water velocity','m/s',1420,1580,5,1500),control('loading','Diagonal loading','',.001,.3,.001,.035)
],p=>{
 const delay=2*p.depth*Math.cos(p.angle*rad)/p.speed;
 const terms=f=>{
  const a=2*Math.PI*f*delay,b=a*(1+p.error/100);
  const trueGain=2*Math.abs(Math.sin(a/2)), modelGain=2*Math.abs(Math.sin(b/2));
  const inverse=modelGain/(modelGain**2+p.loading);
  return [trueGain,trueGain*inverse,inverse];
 };
 return [
  chart('Frequency (Hz)','Transfer magnitude (dB)',[
   series('Ghost response',0,180,f=>db(terms(f)[0])),series('Recovered signal',0,180,f=>db(terms(f)[1])),series('Ideal recovery',0,180,()=>0)
  ],[stat('First true notch',1/delay,'Hz'),stat('First assumed notch',1/(delay*(1+p.error/100)),'Hz')],{title:'Signal recovery'}),
  chart('Frequency (Hz)','Noise gain (dB)',[series('Inverse-filter gain',0,180,f=>db(terms(f)[2]))],
   [stat('Analytical gain ceiling',db(1/(2*Math.sqrt(p.loading))),'dB')],{title:'Noise amplification'})
 ];
},'For a pressure ghost H=1−exp(−iωτ), the stabilized inverse is Ĥ*/(|Ĥ|²+λ). This model shows the magnitude of H times that inverse and the corresponding noise gain. Exact notch energy remains unresolved.',seg);

model('backus-vti',3,'Backus VTI and Directional Velocity','Upscale two alternating isotropic layers and solve the VTI Christoffel eigenproblem.',[
 control('vp1','Layer 1 Vp','m/s',2000,5000,25,3000),control('vs1','Layer 1 Vs / Vp','',.3,.65,.01,.52),control('rho1','Layer 1 density','g/cm³',1.8,3,.02,2.25),control('vp2','Layer 2 Vp','m/s',2000,5500,25,4200),control('vs2','Layer 2 Vs / Vp','',.3,.65,.01,.56),control('rho2','Layer 2 density','g/cm³',1.8,3,.02,2.55),control('share','Layer 2 fraction','%',0,100,1,45)
],p=>{
 const f=p.share/100, mean=(a,b)=>mix(a,b,f);
 const a=p.rho1*p.vp1**2,b=p.rho2*p.vp2**2;
 const m=a*p.vs1**2,n=b*p.vs2**2,L=a-2*m,M=b-2*n;
 const c33=1/mean(1/a,1/b),c44=1/mean(1/m,1/n),c66=mean(m,n);
 const coupling=mean(L/a,M/b),c13=c33*coupling,c11=mean(a-L*L/a,b-M*M/b)+c33*coupling**2;
 const rho=mean(p.rho1,p.rho2);
 const modes=angle=>{
  const s=Math.sin(angle*rad),c=Math.cos(angle*rad);
  const u=c11*s*s+c44*c*c,v=c44*s*s+c33*c*c;
  const d=Math.hypot(u-v,2*(c13+c44)*s*c);
  return [Math.sqrt((u+v+d)/(2*rho)),Math.sqrt((u+v-d)/(2*rho)),Math.sqrt((c66*s*s+c44*c*c)/rho)];
 };
 const epsilon=(c11-c33)/(2*c33),gamma=(c66-c44)/(2*c44);
 const delta=((c13+c44)**2-(c33-c44)**2)/(2*c33*(c33-c44));
 return chart('Phase angle from vertical (°)','Phase velocity (m/s)', ['qP','qSV','SH'].map((name,i)=>series(name,0,90,a=>modes(a)[i])),
 [stat('Thomsen ε',epsilon),stat('Thomsen δ',delta),stat('Thomsen γ',gamma),stat('Vertical qP',modes(0)[0],'m/s')]);
},'Backus averaging assumes horizontal layers thin relative to wavelength. The symmetric Christoffel matrix gives qP, qSV and SH phase velocities. The calculation does not approximate phase velocity with weak-anisotropy kinematics.','https://doi.org/10.1029/JZ067i011p04427');

model('vti-moveout',2,'VTI Nonhyperbolic Moveout','Estimate long-offset residuals from a VTI perturbation and compare them against hyperbolic moveout.',[
 control('time','Two-way zero-offset time','s',.4,4,.05,1.5),control('velocity','NMO velocity','m/s',1500,5000,25,2550),control('eta','Anellipticity η','',0,.4,.005,.12),control('offset','Maximum offset','m',500,11000,100,6000),control('frequency','Dominant frequency','Hz',10,80,1,30)
],p=>{
 const t=x=>{const q=(x/p.velocity)**2,t0=p.time**2;return Math.sqrt(t0+q-2*p.eta*q*q/(t0+(1+2*p.eta)*q));};
 const residual=x=>1000*(t(x)-trueTime(x,p.time,p.velocity));
 const quarter=250/p.frequency;
 return chart('Offset (m)','Residual moveout (ms)',[series('VTI − hyperbolic',0,p.offset,residual),series('−¼ dominant period',0,p.offset,()=>-quarter)],
 [stat('Far-offset residual',residual(p.offset),'ms'),stat('Far-offset phase error',.36*p.frequency*residual(p.offset),'°')]);
},'Uses the Alkhalifah–Tsvankin rational nonhyperbolic approximation for horizontally layered VTI media. The phase metric is signed and unwrapped. The quarter period is a coherency reference.','https://doi.org/10.1190/1.1443888');

model('q-compensation',1,'Constant-Q Dispersion and Stabilized Compensation','Separate attenuation, phase dispersion and amplification limits for inverse-Q processing.',[
 control('q','Quality factor Q','',12,200,1,65),control('time','Propagation time','s',.2,4,.05,1.8),control('ref','Phase reference frequency','Hz',10,80,1,30),control('cap','Compensation gain cap','dB',3,45,1,18)
],p=>{
 const loss=f=>20/Math.log(10)*Math.PI*f*p.time/p.q;
 const phase=f=>360*f*p.time*Math.log(f/p.ref)/(Math.PI*p.q);
 return [
  chart('Frequency (Hz)','Amplitude (dB)',[series('Propagated signal',2,150,f=>-loss(f)),series('Capped inverse gain',2,150,f=>Math.min(loss(f),p.cap)),
   series('Residual attenuation',2,150,f=>Math.min(loss(f),p.cap)-loss(f))],
   [stat('Gain-cap frequency',p.cap/loss(1),'Hz'),stat('Residual attenuation at 80 Hz',Math.min(loss(80),p.cap)-loss(80),'dB')],{title:'Amplitude and noise gain'}),
  chart('Frequency (Hz)','Relative unwrapped phase (°)',[series('Dispersive term',2,150,phase)],
   [stat('Phase at 80 Hz',phase(80),'°')],{title:'Weak-loss phase dispersion'})
 ];
},'Uses exp(−πft/Q) for amplitude and the first-order constant-Q log-frequency phase term under an exp(−iωt) propagation convention. Gain is capped independently of phase. The residual is the recovered amplitude relative to the input.','https://doi.org/10.1029/JB084iB09p04737');

model('fwi-cycle-skipping',2,'FWI Misfit and Cycle Skipping','Inspect how bandwidth and low-frequency content modify time-shift objective minima.',[
 control('low','Low-band center','Hz',2,20,.5,5),control('high','High-band center','Hz',20,65,1,28),control('share','Low-band energy','%',0,100,1,30),control('band','Fractional Gaussian bandwidth','%',5,55,1,18),control('shift','Trial residual shift','ms',-350,350,1,55)
],p=>{
 const corr=(f,ms)=>Math.cos(2*Math.PI*f*ms/1000)*Math.exp(-.5*(2*Math.PI*f*p.band/100*ms/1000)**2);
 const high=x=>1-corr(p.high,x),combined=x=>mix(high(x),1-corr(p.low,x),p.share/100);
 return chart('Time-shift error (ms)','Normalized least-squares objective',[
   series('High band',-350,350,high),series('Combined bands',-350,350,combined),
   {name:'Trial residual',points:[[p.shift,combined(p.shift)]],scatter:true}
 ],[stat('Trial objective',combined(p.shift)),stat('High-band half period',500/p.high,'ms'),stat('Low-band half period',500/p.low,'ms')]);
},'A pure time shift of an energy-normalized waveform gives misfit 1−autocorrelation. Gaussian spectral lobes yield Gaussian-enveloped cosines. This is a single-arrival objective experiment and omits wave-equation modeling and multipathing.',seg);

model('avo-posterior',4,'Bayesian AVO Intercept and Gradient','Inspect posterior trade-offs under correlated angle noise and a geological prior.',[
 control('near','Near angle','°',0,20,1,5),control('far','Far angle','°',22,55,1,38),control('samples','Angle samples','',4,41,1,17),control('noise','Amplitude noise SD','',.005,.1,.005,.025),control('rho','Adjacent noise correlation','',0,.95,.05,.45),control('prior','Gradient prior SD','',.02,.6,.01,.2),control('bias','Far-angle amplitude bias','',-.1,.1,.005,.025)
],p=>{
 let aa=1/.15**2,ab=0,bb=1/p.prior**2,ay=0,by=0,previousX=0,previousY=0;
 for(let i=0;i<p.samples;i++){
  const x=Math.sin(rad*mix(p.near,p.far,i/(p.samples-1)))**2;
  const y=-.08+.23*x+p.bias*(i/(p.samples-1))**2;
  const a=i?1-p.rho:1,b=i?x-p.rho*previousX:x,data=i?y-p.rho*previousY:y;
  const scale=1/(p.noise**2*(i?1-p.rho**2:1));
  aa+=scale*a*a;ab+=scale*a*b;bb+=scale*b*b;ay+=scale*a*data;by+=scale*b*data;
  previousX=x;previousY=y;
 }
 const det=aa*bb-ab**2,A=(bb*ay-ab*by)/det,B=(aa*by-ab*ay)/det;
 const u=Math.sqrt(bb/det),v=-ab/(det*u),w=Math.sqrt(1/bb);
 const ellipse=sample(0,2*Math.PI,t=>t,120).map(([t])=>[A+Math.sqrt(5.991)*u*Math.cos(t),B+Math.sqrt(5.991)*(v*Math.cos(t)+w*Math.sin(t))]);
 return chart('Intercept A','Gradient B',[
   {name:'95% joint credible contour',points:ellipse},{name:'Posterior mean',points:[[A,B]],scatter:true},
   {name:'Synthetic truth',points:[[-.08,.23]],scatter:true}
 ],[stat('Posterior intercept',A),stat('Posterior gradient',B),stat('Gradient SD',Math.sqrt(aa/det)),stat('Posterior correlation',-ab/Math.sqrt(aa*bb))]);
},'Gaussian two-term AVO with AR(1) noise, whitened by first differences and weighted by the innovation variance. Priors are zero-centered and independent, with intercept SD 0.15. The 95% ellipse is conditional on the model and excludes the imposed systematic bias from its noise term.',seg);

model('stratified-ray-tracing',0,'Stratified Water-Column Ray Tracing','Trace a refracted source-to-node ray and quantify timing error from a straight-path assumption.',[
 control('depth','Node depth','m',100,4000,50,1500),control('offset','Maximum offset','m',100,5000,100,3500),control('top','Surface velocity','m/s',1450,1570,1,1500),control('gradient','Vertical velocity gradient','m/s/km',-55,55,1,25)
],p=>{
 const speed=z=>p.top+p.gradient*z/1000;
 const dz=p.depth/64, speeds=Array.from({length:64},(_,i)=>speed(dz*(i+.5)));
 const upper=.99999999/Math.max(...speeds);
 const trace=(parameter,geometry=false)=>{
  let x=0,t=0;
  const points=[[0,0]];
  for(const [i,v] of speeds.entries()){
   const s=parameter*v,c=Math.sqrt(1-s*s);
   x+=dz*s/c;t+=dz/(v*c);
   if(geometry)points.push([x,-(i+1)*dz]);
  }
  return {x,t,points};
 };
 const traceOffset=(x,geometry=false)=>{
  if(x===0)return trace(0,geometry);
  let lo=0,hi=upper;
  for(let i=0;i<33;i++){
   const mid=(lo+hi)/2;
   if(trace(mid).x<x)lo=mid;else hi=mid;
  }
  return trace((lo+hi)/2,geometry);
 };
 const end=traceOffset(p.offset,true), reference=x=>Math.hypot(x,p.depth)/speed(p.depth/2);
 return [
  chart('Horizontal distance (m)','Depth below sea surface (m)',[{name:'Refracted ray',points:end.points},series('Straight ray',0,p.offset,x=>-p.depth*x/p.offset)],
   [stat('Refracted travel time',end.t,'s'),stat('Straight-reference travel time',reference(p.offset),'s')],{title:'Ray geometry'}),
  chart('Offset (m)','Timing residual (ms)',[{name:'Refracted − straight reference',points:sample(0,p.offset,x=>1000*(traceOffset(x).t-reference(x)),40)}],
   [stat('Far-offset residual',1000*(end.t-reference(p.offset)),'ms')],{title:'Residual versus offset'})
 ];
},'Conserved horizontal slowness and Snell’s law across 64 constant-speed sublayers. The solver finds a monotonic transmitted ray by bisection. The straight reference uses the midpoint speed. Reflections and turning branches are omitted.',seg);

model('layered-reverberation',1,'Layered Reflection and Internal Multiples','Compare the full normal-incidence slab response against a primary-only approximation.',[
 control('top','Upper impedance','MRayl',2,15,.1,4.5),control('layer','Layer impedance','MRayl',2,15,.1,8),control('base','Lower impedance','MRayl',2,18,.1,5),control('thickness','Layer thickness','m',2,180,1,25),control('velocity','Layer velocity','m/s',1400,5500,25,2700),control('q','Layer quality factor','',15,300,1,80)
],p=>{
 const r01=ref(p.top,p.layer),r12=ref(p.layer,p.base),tau=2*p.thickness/p.velocity;
 const response=f=>{
  const a=2*Math.PI*f*tau, attenuation=Math.exp(-Math.PI*f*tau/p.q);
  const x=r12*attenuation*Math.cos(a),y=-r12*attenuation*Math.sin(a);
  const d=1+r01*x,e=r01*y;
  const full=Math.hypot(r01+x,y)/Math.hypot(d,e);
  const primary=Math.hypot(r01+(1-r01*r01)*x,(1-r01*r01)*y);
  return [full,primary];
 };
 return chart('Frequency (Hz)','Reflection magnitude',[
   series('Including internal multiples',0,160,f=>response(f)[0]),series('Primary only',0,160,f=>response(f)[1])
 ],[stat('Layer two-way time',1000*tau,'ms'),stat('Fringe spacing',1/tau,'Hz'),
    stat('Full reflection at 40 Hz',response(40)[0]),stat('Primary reflection at 40 Hz',response(40)[1])]);
},'The pressure reflection coefficient is (r₀₁ + r₁₂z)/(1 + r₀₁r₁₂z), with two-way propagation z = exp(−iωτ−πfτ/Q). The primary approximation keeps the top reflection and the first transmitted base reflection. The loss term omits phase dispersion.',seg);

model('co2-rock-physics',4,'CO₂ Substitution and Seismic Detectability','Evaluate acoustic impedance and Vp/Vs sensitivity to CO₂ saturation and mixing geometry.',[
 control('por','Porosity','%',8,36,1,24),control('frame','Dry bulk modulus','GPa',4,24,.5,9),control('shear','Dry shear modulus','GPa',3,18,.5,7),control('brine','Brine modulus','GPa',2,3,.05,2.5),control('co2','CO₂ modulus','GPa',.03,.25,.005,.08),control('sat','CO₂ saturation','%',0,100,1,30)
],p=>{
 const phi=p.por/100, mineral=37, fluidCO2Density=.65, brineDensity=1.03;
 const saturated=fluid=>p.frame+(1-p.frame/mineral)**2/
   (phi/fluid+(1-phi)/mineral-p.frame/mineral**2);
 const bounds=s=>{
  const rho=(1-phi)*2.65+phi*mix(brineDensity,fluidCO2Density,s);
  const uniform=saturated(1/mix(1/p.brine,1/p.co2,s));
  const patchy=1/mix(1/(saturated(p.brine)+4*p.shear/3),1/(saturated(p.co2)+4*p.shear/3),s)-4*p.shear/3;
  return [uniform,patchy].map(k=>{const [vp,vs]=velocity(k,p.shear,rho);return {ai:rho*vp,ratio:vp/vs};});
 };
 const initial=bounds(0)[0].ai, metric=(s,i)=>100*(bounds(s/100)[i].ai/initial-1);
 return [
  chart('CO₂ saturation (%)','Acoustic impedance change (%)',[
   series('Uniform fluid mixing',0,100,s=>metric(s,0)),series('Patchy limit',0,100,s=>metric(s,1))
  ],[stat('Uniform ΔAI',metric(p.sat,0),'%'),stat('Patchy ΔAI',metric(p.sat,1),'%')],{title:'Impedance contrast relative to brine'}),
  chart('CO₂ saturation (%)','Vp/Vs',[
   series('Uniform fluid mixing',0,100,s=>bounds(s/100)[0].ratio),series('Patchy limit',0,100,s=>bounds(s/100)[1].ratio)
  ],[stat('Baseline Vp/Vs',bounds(0)[0].ratio),stat('Uniform Vp/Vs',bounds(p.sat/100)[0].ratio),
  stat('Patchy Vp/Vs',bounds(p.sat/100)[1].ratio)],{title:'Elastic ratio'})
 ];
},'Gassmann fluid substitution with fixed quartz mineral modulus, frame moduli and fluid densities. Wood mixing gives the uniform limit. Hill averaging of the saturated P-wave moduli gives a patchy limit at constant shear modulus. Pressure and temperature dependence are not simulated.',seg);
