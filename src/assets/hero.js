/* WeBuiltNext hero: five glass bars, ray-traced in one fragment shader.
   No library. The headline is the real <h1>, in front. A copy in a texture gives the glass its shadow and a faint echo. */
{
const root=document.querySelector('[data-hero]'),cv=root&&root.querySelector('canvas');
const gl=cv&&cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const still=matchMedia('(prefers-reduced-motion: reduce)');
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform vec2 uRes;uniform float uTime,uG,uTxtY,uTxtA,uLit,uFloor;uniform vec4 uC[5];uniform vec2 uT[5];uniform float uZ[5];uniform sampler2D uTxt;
const vec3 NEON=vec3(.51,.98,.145);const float D=4.2;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
/* capsule: x = entry, y = exit, x<0 = miss */
vec2 cap(vec3 ro,vec3 rd,vec3 pa,vec3 pb,float r){
  vec3 ba=pb-pa,oa=ro-pa;float bb=dot(ba,ba),bd=dot(ba,rd),bo=dot(ba,oa),ro_=dot(rd,oa),oo=dot(oa,oa);
  float a=bb-bd*bd,b=bb*ro_-bo*bd,c=bb*oo-bo*bo-r*r*bb,h=b*b-a*c;
  if(h<0.)return vec2(-1.);h=sqrt(h);vec2 res=vec2(-1.);
  float t=(-b-h)/a,y=bo+t*bd;
  if(y>0.&&y<bb)res.x=t;else{vec3 oc=y<=0.?oa:ro-pb;float q=dot(rd,oc),k=q*q-dot(oc,oc)+r*r;if(k<0.)return vec2(-1.);res.x=-q-sqrt(k);}
  t=(-b+h)/a;y=bo+t*bd;
  if(y>0.&&y<bb)res.y=t;else{vec3 oc=y<=0.?oa:ro-pb;float q=dot(rd,oc),k=q*q-dot(oc,oc)+r*r;res.y=-q+sqrt(max(k,0.));}
  return res;}
float box(float v,float a,float b,float s){return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v));}
vec3 env(vec3 r){
  float az=atan(r.x,r.z),el=r.y;vec3 c=vec3(.012);
  c+=vec3(1.,1.,.97)*3.1*box(az,.55,1.02,.035)*box(el,-.42+az*.35,.72,.05)*mix(.35,1.,smoothstep(-.5,.7,el))*mix(1.25,.45,smoothstep(.55,1.02,az));
  c+=vec3(.95,1.,.95)*1.1*box(az,1.22,1.32,.02)*box(el,-.6,.8,.1);
  c+=vec3(.9,1.,.92)*1.5*box(az,-1.34,-1.12,.03)*box(el,-.3,.85,.12);
  c+=vec3(1.)*1.5*box(el,.74,.93,.05)*box(az,-1.2,1.6,.3);
  c+=NEON*2.6*smoothstep(-.35,-.95,el);
  return c;}
vec3 text(vec2 p){float asp=uRes.x/uRes.y;vec2 uv=vec2(p.x/asp*.5+.5,.5-(p.y-uTxtY)*.5);
  if(uv.y<0.||uv.y>1.||uv.x<0.||uv.x>1.)return vec3(0.);return texture2D(uTxt,uv).rgb*uTxtA;}
void ends(int i,out vec3 a,out vec3 b,out float r){
  vec4 c=uC[0];vec2 t=uT[0];float z=uZ[0];
  if(i==1){c=uC[1];t=uT[1];z=uZ[1];}else if(i==2){c=uC[2];t=uT[2];z=uZ[2];}else if(i==3){c=uC[3];t=uT[3];z=uZ[3];}else if(i==4){c=uC[4];t=uT[4];z=uZ[4];}
  a=vec3(c.x-t.x,c.y-c.z,z-t.y);b=vec3(c.x+t.x,c.y+c.z,z+t.y);r=c.w;}
vec3 floorCol(vec3 pos,vec3 rd){
  vec3 g=vec3(0.);
  float n=noise(vec2(pos.x*5.,pos.z*34.))*.6+noise(vec2(pos.x*16.,pos.z*90.))*.4;
  for(int i=0;i<5;i++){vec3 a,b;float r;ends(i,a,b,r);
    float gap=max(a.y-r-uFloor,0.);float dx=pos.x-a.x,dz=pos.z-a.z+.1;
    g+=NEON*exp(-dx*dx/(.028+gap*.10)-dz*dz/(.42+gap*.6))*(.95/(1.+gap*3.2));}
  /* streaked mirror of the bars */
  vec3 rr=reflect(rd,vec3(0,1,0));rr.x+=(n-.5)*.05;rr.y+=(n-.5)*.10;rr=normalize(rr);
  vec3 m=vec3(0.);
  for(int i=0;i<5;i++){vec3 a,b;float r;ends(i,a,b,r);vec2 h=cap(pos,rr,a,b,r);
    if(h.x>0.){vec3 q=pos+rr*h.x;float up=(q.y-a.y+r)/(2.*r);m+=NEON*.55*exp(-max(up,0.)*1.1)+env(reflect(rr,normalize(q-vec3(a.x,clamp(q.y,a.y,b.y),a.z))))*.05;}}
  float fade=exp(-pos.z*pos.z*.10)*exp(-pow(abs(pos.x-uC[2].x)*.42,2.));
  return (g*(.45+.75*n)+m*(.5+.8*n))*uLit*fade+vec3(.010)*n*fade;}
void main(){
  vec2 p=(gl_FragCoord.xy*2.-uRes)/uRes.y;
  vec3 ro=vec3(0,0,D),rd=normalize(vec3(p,-D));
  vec3 col=text(p);float cov=0.;
  col=vec3(0.);float halo=exp(-pow((p.x-uC[2].x)*.75,2.)-pow((p.y-uFloor)*1.5,2.));
  col+=NEON*.035*halo*uLit*(1.-step(.5,max(col.r,col.g)));
  if(rd.y<0.){float t=(uFloor-ro.y)/rd.y;vec3 q=ro+rd*t;if(q.z>-9.)col=max(col,floorCol(q,rd));}
  for(int i=0;i<5;i++){vec3 a,b;float r;ends(i,a,b,r);vec2 tip=vec2(a.x,a.y-r*.45)*D/(D-a.z);float d=length((p-tip)*vec2(1.,.85))/r;col+=NEON*uLit*.085*exp(-d*.62)*(1.-uG);}
  float best=1e5;vec3 A,B;float R=0.;float t1=0.;
  for(int i=0;i<5;i++){vec3 a,b;float r;ends(i,a,b,r);vec2 h=cap(ro,rd,a,b,r);if(h.x>0.&&h.x<best){best=h.x;t1=h.y;A=a;B=b;R=r;}}
  if(best<1e4){
    vec3 q=ro+rd*best,ba=B-A;vec3 n=(q-A-ba*clamp(dot(q-A,ba)/dot(ba,ba),0.,1.))/R;
    float nv=clamp(dot(n,-rd),0.,1.),fr=pow(1.-nv,4.);
    /* through the glass */
    vec3 rf=refract(rd,n,1./1.075);vec2 ex=cap(q-rf*.0,rf,A,B,R);vec3 q2=q+rf*max(ex.y,0.);
    vec3 n2=(q2-A-ba*clamp(dot(q2-A,ba)/dot(ba,ba),0.,1.))/R;
    vec3 out_=refract(rf,-n2,1.075);if(dot(out_,out_)<.1)out_=reflect(rf,-n2);
    float zt=-.62;float k=(zt-q2.z)/min(out_.z,-.05);vec3 hp=q2+out_*k;
    vec2 tp=(hp.xy-ro.xy)*D/(D-zt);tp=mix(tp,p,smoothstep(.22,.62,nv)*.95);
    vec3 bg;bg.r=text(tp).r;bg.g=text(tp+vec2(.004,0.)).g;bg.b=text(tp+vec2(.008,0.)).b;
    float edge=smoothstep(.12,.6,nv);
    vec3 g=bg*.14*edge;
    float up=max(q.y-(A.y-R),0.)/R;                       /* height above the tip, in radii */
    vec3 r1=reflect(rd,n),r2=reflect(rf,-n2);
    g+=env(r1)*(.27+.73*fr);
    g+=env(vec3(r2.x,r2.y,abs(r2.z)))*.05*edge;
    float rim=pow(1.-nv,2.6);
    g+=NEON*uLit*(rim*1.35*exp(-up*.34)+1.15*exp(-up*2.4)*(.35+rim*1.2)+.16*exp(-up*.7)+rim*.10);
    g+=vec3(.75,1.,.45)*uLit*.35*exp(-pow((up-.16)*6.,2.))*(1.-rim);
    float pk=max(g.r,max(g.g,g.b));g*=1./(1.+max(pk-.7,0.)*.62);
    cov=smoothstep(0.,.22,nv);
    col=mix(col,g,mix(cov,1.,.55));
    col=mix(col,NEON,uG*mix(cov,1.,uG));
  }
  /* the real <h1> sits in front: darken the glass softly behind its letters */
  float sh=0.;for(int i=0;i<12;i++){float a=float(i)*.5236,q=mod(float(i),2.)<.5?.022:.05;vec3 s=text(p+vec2(cos(a),sin(a)+.25)*q);sh+=max(s.r,s.g);}
  col*=1.-.74*smoothstep(0.,.75,sh/12.)*(1.-uG);
  col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/170.*(1.-uG);
  gl_FragColor=vec4(col,1.);
}`;
const boot=()=>{
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
  const U={};for(const n of['uRes','uTime','uG','uTxtY','uTxtA','uLit','uFloor','uC','uT','uZ','uTxt'])U[n]=gl.getUniformLocation(pr,n);
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);

  const stage=root.querySelector('.stage'),lines=[...root.querySelectorAll('h1 span')],tc=document.createElement('canvas');
  const copy=root.querySelector('.hero-copy'),h1=root.querySelector('h1'),LOGO=[160,72,0,72,160];   /* tops of the bars in the logo */
  let W=0,H=0,low=-.66,asp=1,q=1,wide=true,dirty=true;
  const bars=LOGO.map((_,i)=>({x:0,y:0,h:0,r:0,vy:0,oy:0,tx:0,tz:0,dly:Math.abs(i-2)*.09}));
  const mouse={x:9,y:9,on:0};
  const size=()=>{
    W=stage.clientWidth;H=stage.clientHeight;asp=W/H;wide=asp>1.05;low=1-2*(copy.offsetTop-34)/H;
    const d=Math.min(devicePixelRatio||1,wide?1.5:2)*q;cv.width=Math.round(W*d);cv.height=Math.round(H*d);gl.viewport(0,0,cv.width,cv.height);
    /* headline -> texture, at the exact place of the real <h1> */
    const moved=h1.style.translate;h1.style.translate='none';const td=Math.min(devicePixelRatio||1,2);tc.width=Math.min(4096,Math.round(W*td));tc.height=Math.round(H*td);
    const c=tc.getContext('2d'),s=tc.width/W,b=stage.getBoundingClientRect();c.fillStyle='#000';c.fillRect(0,0,tc.width,tc.height);c.textBaseline='alphabetic';
    for(const l of lines){const st=getComputedStyle(l),r=l.getBoundingClientRect(),fs=parseFloat(st.fontSize);
      c.font=`800 ${fs*s}px Manrope, Arial, sans-serif`;if('letterSpacing'in c)c.letterSpacing=parseFloat(st.letterSpacing)*s+'px';if('wordSpacing'in c)c.wordSpacing=(parseFloat(st.wordSpacing)||0)*s+'px';
      c.fillStyle=l.dataset.c;const m=c.measureText(l.textContent);
      const asc=m.fontBoundingBoxAscent,desc=m.fontBoundingBoxDescent;
      c.fillText(l.textContent,(r.left-b.left)*s,(r.top-b.top+r.height/2)*s+(asc-desc)/2);}
    h1.style.translate=moved;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,tc);dirty=true;};
  const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
  const eC=new Float32Array(20),eT=new Float32Array(10),eZ=new Float32Array(5);let yaw=0;
  let t0=performance.now(),last=t0,seen=true,slow=0,frames=0,prevP=-1;
  const draw=now=>{
    const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000,fixed=still.matches;
    const rect=root.getBoundingClientRect(),P=cl(-rect.top/Math.max(1,rect.height-H));
    /* wide screens: the bars fit between the nav (100px) and the text at the bottom (low) */
    const top=1-200/H,s=wide?Math.min(.00305,asp*.00205,(top-low)/490):Math.min(.0023,asp*2*.86/537),r=44.5*s,gap=(wide?126:112)*s;
    const cx=0,cy=wide?Math.min(.13,top-245*s):.36,floor=wide?-.80:-.44;
    const gather=ss(.02,.42,P),grow=ss(.30,.86,P),lit=fixed?1:ss(.35,1.7,t);
    const turn=Math.sin(Math.min(1,P/.62)*Math.PI)*.62,goalYaw=(fixed?0:Math.sin(t*.35)*.10+(mouse.on?mouse.x/asp*.22:0))+turn;yaw=fixed?goalYaw:yaw+(goalYaw-yaw)*Math.min(1,dt*5);const Y=yaw*(1-grow),co=Math.cos(Y),si=Math.sin(Y),push=gather*(1-grow)*.55;
    bars.forEach((b,i)=>{
      const k=i-2,intro=fixed?1:1-Math.pow(1-cl((t-b.dly)/1.25),4);
      const x0=cx+k*gap,y0=cy+(245-LOGO[i]-165)*s,h0=(165-44.5)*s;
      /* cursor pushes the nearest bars up, a spring brings them back */
      const near=mouse.on*Math.exp(-Math.pow((mouse.x-x0)/(gap*1.1),2)),goal=near*.13+(fixed?0:Math.sin(t*.9+i*1.05)*.018);
      if(!fixed){b.vy+=((goal-b.oy)*46-b.vy*7.5)*dt;b.oy+=b.vy*dt;
        b.tx+=((mouse.on?(mouse.x-x0)*.007:0)-b.tx)*dt*4;b.tz+=((mouse.on?-(mouse.y)*.10:.04)-b.tz)*dt*4;}
      const lag=ss(.30+Math.abs(k)*.05,.80+Math.abs(k)*.05,P),pitch=asp*2/5;
      b.x=mix(x0*co,k*pitch,grow);eZ[i]=x0*si*(1-grow)+push;
      b.y=mix(y0+b.oy-(1-intro)*1.9,0,Math.max(lag,0));
      b.h=mix(h0,3.4,lag*lag);b.r=mix(r,pitch*.56,grow);
      eC.set([b.x,b.y,b.h,b.r],i*4);eT.set([b.tx*(1-gather),b.tz*(1-gather)],i*2);});
    if(!cv.width)return;
    gl.uniform2f(U.uRes,cv.width,cv.height);gl.uniform1f(U.uTime,t%10);gl.uniform1f(U.uG,ss(.52,.88,P));
    gl.uniform1f(U.uTxtY,P*1.5);gl.uniform1f(U.uTxtA,1-ss(.12,.34,P));gl.uniform1f(U.uLit,lit*(1+.9*gather));gl.uniform1f(U.uFloor,floor-grow*.6);
    gl.uniform4fv(U.uC,eC);gl.uniform2fv(U.uT,eT);gl.uniform1fv(U.uZ,eZ);gl.uniform1i(U.uTxt,0);gl.drawArrays(gl.TRIANGLES,0,3);
    h1.style.translate=`0 ${-P*.75*H}px`;h1.style.opacity=1-ss(.12,.34,P);h1.style.visibility=P>.35?'hidden':'';
    copy.style.opacity=1-ss(.04,.2,P);copy.style.transform=`translateY(${-P*60}vh)`;copy.style.visibility=P>.22?'hidden':'';
    prevP=P;};
  const loop=now=>{
    if(!seen)return;const f0=last;draw(now);
    if(still.matches)return;
    /* step the resolution down on slow machines */
    if(++frames>20&&now-f0>30){if(++slow>25&&q>.5){q-=.2;slow=0;frames=0;size();}}
    requestAnimationFrame(loop);};
  size();root.classList.add('live');requestAnimationFrame(loop);
  const ro=new ResizeObserver(()=>{size();if(still.matches)draw(performance.now())});ro.observe(stage);ro.observe(copy);
  new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!seen){seen=true;last=performance.now();requestAnimationFrame(loop)}else seen=v}).observe(root);
  addEventListener('scroll',()=>{if(still.matches&&seen)draw(performance.now())},{passive:true});
  if(matchMedia('(hover:hover)').matches){root.addEventListener('pointermove',e=>{const b=stage.getBoundingClientRect();mouse.x=((e.clientX-b.left)/W*2-1)*asp;mouse.y=1-(e.clientY-b.top)/H*2;mouse.on=1});root.addEventListener('pointerleave',()=>mouse.on=0);}
  cv.addEventListener('webglcontextlost',()=>root.classList.remove('live'));
};
if(gl)document.fonts.load('800 80px Manrope').catch(()=>{}).then(()=>{try{boot()}catch(e){console.warn('Hero 3D off:',e.message);root.classList.remove('live')}});
}
