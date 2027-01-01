{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=v=>Math.min(1,Math.max(0,v));

/* menu */
const bg=$('.burger'),mn=$('.menu');
if(bg){const set=o=>{mn.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
  bg.addEventListener('click',()=>set(!mn.classList.contains('open')));
  mn.addEventListener('click',e=>e.target.closest('a')&&set(false));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&mn.classList.contains('open')){set(false);bg.focus()}});
  matchMedia('(min-width:1001px)').addEventListener('change',e=>e.matches&&set(false));}

/* the nav underlines the section on screen */
const nl=$$('.nav>a[href^="#"]:not(.logo,.btn)').map(a=>[document.getElementById(a.hash.slice(1)),a]).filter(x=>x[0]);
if(nl.length){const io=new IntersectionObserver(es=>es.forEach(e=>{const a=nl.find(x=>x[0]===e.target)[1];e.isIntersecting?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54% 0px'});nl.forEach(x=>io.observe(x[0]))}

const root=document.documentElement,jobs=[];
/* 3D films. The page carries the first image; the video is added when it comes near, and moves only on screen.
   Every .pause button stops or starts all the films. Data saver, very slow connections and reduced motion: still images until someone presses play. */
const net=navigator.connection||{},films=$$('[data-film]'),pb=$$('.pause'),light=calm||net.saveData||/2g/.test(net.effectiveType||'');
let on=!light;try{if(sessionStorage.getItem('wbn-still')==='1')on=false}catch(e){}
const reel=f=>{if(f.v)return f.v;const im=$('img',f),v=f.v=document.createElement('video'),t=+f.dataset.t;
  v.muted=v.defaultMuted=v.playsInline=v.loop=true;v.preload='auto';v.tabIndex=-1;v.disablePictureInPicture=v.disableRemotePlayback=true;v.setAttribute('aria-hidden','true');
  /* the small file is enough for phones and for half-width cards on ordinary screens */
  v.src=im.src.replace('.webp',innerWidth>700&&f.clientWidth*devicePixelRatio>1000&&v.canPlayType('video/webm; codecs="vp9"')?'.webm':'-m.mp4');
  /* start on the very image already shown, then fade in: nothing jumps */
  v.addEventListener('loadeddata',()=>{const go=()=>f.classList.add('on');if(t){v.addEventListener('seeked',go,{once:true});v.currentTime=t}else go()},{once:true});
  im.after(v);return v};
const say=()=>pb.forEach(b=>{b.textContent=b.dataset.say.split('|')[on?0:1]});
let wait=0;
const sync=()=>{/* one new video at a time, those on screen first: starting several at once freezes the page for a moment */const due=on?films.filter(f=>f.near&&!f.v):[];if(due.length&&!wait){reel(due.find(f=>f.see)||due[0]);if(due.length>1)wait=setTimeout(()=>{wait=0;sync()},280)}
  films.forEach(f=>{if(!f.v)return;if(on&&f.see)f.v.play().catch(e=>{if(e.name==='NotAllowedError'&&on){on=false;sync()}});else f.v.pause()});say()};
if(films.length){pb.forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{on=!on;if(!light)try{sessionStorage.setItem('wbn-still',on?'0':'1')}catch(e){}sync()})});say();
  const start=()=>{const eye=(k,o)=>{const io=new IntersectionObserver(es=>{es.forEach(e=>e.target[k]=e.isIntersecting);sync()},o);films.forEach(f=>io.observe(f))};eye('near',{rootMargin:'60% 0px'});eye('see',{threshold:.3})};
  document.readyState==='complete'?start():addEventListener('load',start,{once:true});}
/* 3D gallery: the screens stand on a curve around the visitor and pass one by one, each slowing down in the middle.
   A click, a swipe, an arrow or a name stops on that example; the button makes it turn again. The mouse or the keyboard on the example in the middle holds it. */
const rg=$('[data-ring]');
if(rg){const fl=$('.floor',rg),tabs=$$('[role=tab]',rg),pages=$$('.one',rg),hb=$('.hold',rg),K=.94,D=5.8,TAU=Math.PI*2;
  const L=$$('li',fl).map((e,i)=>{const m=$('.scr img',e),k=$('.mir img',e);/* until the capture is there: its blurred copy */m.parentNode.style.background=`url(${k.src}) 0 0/100% auto`;return{e,i,m,k,a:m.getAttribute('height')/m.getAttribute('width'),r:parseFloat(e.style.getPropertyValue('--r'))||0,ph:0}}),N=L.length;
  let u=0,v=0,n=0,p=0,to=null,run=!calm,held=false,seen=false,act=-1,raf=0,last=0,drag=null,moved=false,W,H,R,S,P,len=0;
  try{if(sessionStorage.getItem('wbn-still')==='1')run=false}catch(e){}
  const mod=x=>((x%N)+N)%N,spot=i=>L[mod(i)].c+Math.floor(i/N)*len,put=(e,k,x)=>e.style.setProperty(k,x);
  const size=()=>{S=fl.clientWidth;const T=fl.clientHeight,phone=S<620;W=Math.min(T*.672/1.2,S*(phone?.68:.5));H=W*1.2;R=W*3.5;P=W*2.7;const gap=W*(phone?.17:.29);
    put(rg,'--W',W+'px');put(rg,'--H',H+'px');put(rg,'--p',P+'px');put(rg,'--gap',gap+'px');put(rg,'--bar',Math.max(5,W*.03)+'px');
    let c=0;L.forEach((o,i)=>{o.w=o.r?Math.min(W*1.42,S*.86):W;o.h=o.r?o.w/o.r:H;if(i)c+=o.w/2;o.c=c;c+=o.w/2+gap;put(o.e,'--w',o.w+'px');put(o.e,'--h',o.h+'px')});len=c+L[0].w/2};
  const draw=()=>{const i=Math.floor(u),x=spot(i)+(spot(i+1)-spot(i))*(u-i);
    L.forEach(o=>{let d=o.c-x;d-=Math.round(d/len)*len;const t=d/R,q=(Math.abs(d)-o.w/2)/R,z=R*(1-Math.cos(t)),off=q>0&&(q>1.2||R*Math.sin(q)*P/(P-R*(1-Math.cos(q)))>S/2+W*.2);
      if(off){if(o.on){o.on=false;o.e.style.visibility='hidden'}/* out of sight: back to the top of its page */if(Math.abs(d)>W*3)o.ph=0;return}
      if(!o.on){o.on=true;o.e.style.visibility='visible'}
      o.e.style.transform=`translate3d(${(R*Math.sin(t)).toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-t*57.29578).toFixed(3)}deg)`;
      const y=`translate3d(0,${(-o.max*(1-Math.cos(o.ph))*50).toFixed(3)}%,0)`;if(y!==o.y)o.m.style.transform=o.k.style.transform=o.y=y});
    const a=mod(Math.round(u));if(a!==act){act=a;tabs.forEach((b,k)=>{b.setAttribute('aria-selected',k===a);b.tabIndex=k===a?0:-1;b.firstElementChild.firstElementChild.style.transform=''});pages.forEach((b,k)=>b.classList.toggle('on',k===a))}
    tabs[a].firstElementChild.firstElementChild.style.transform=`scaleX(${run&&!held&&to===null?(p+.5)%1:1})`};
  const fit=()=>{size();L.forEach(o=>o.max=Math.max(0,1-o.h/((o.w+6)*o.a)));draw()};
  const busy=()=>seen&&(run||to!==null||drag);
  const step=now=>{raf=0;/* the first frame can carry a time older than the click that asked for it */const dt=Math.min(.1,Math.max(.001,(now-last)/1000));last=now;
    if(drag);else if(to!==null){/* critically damped spring */const w=6.2,k=Math.ceil(dt/.012),h=dt/k;for(let j=0;j<k;j++){v+=(-w*w*(u-to)-2*w*v)*h;u+=v*h}if(Math.abs(u-to)<.0006&&Math.abs(v)<.004){u=n=to;to=null;v=p=0;if(Math.abs(u)>N*50)u=n=mod(u)}}
    else if(run&&!held){p+=dt/D;if(p>=1){p--;n++}u=n+p-K*Math.sin(TAU*p)/TAU;v=(1-K*Math.cos(TAU*p))/D}
    /* the page shown on the screen in the middle scrolls gently */
    const o=L[mod(Math.round(u))];if(run&&!drag&&o.max)o.ph+=dt*Math.min(.55,.3*o.h/(o.max*o.w*o.a));
    draw();if(busy())raf=requestAnimationFrame(step)};
  const wake=()=>{if(!raf&&busy()){last=performance.now();raf=requestAnimationFrame(step)}};
  const say=()=>{const k=run?0:1;hb.lastElementChild.textContent=hb.dataset.say.split('|')[k];hb.setAttribute('aria-label',hb.dataset.long.split('|')[k]);hb.classList.toggle('off',!run)};
  const go=x=>{run=false;say();if(calm||!seen){u=n=x;to=null;v=p=0;draw()}else{to=x;wake()}};
  const pick=i=>{const c=to??Math.round(u);let d=mod(i-c);if(d>N/2)d-=N;go(c+d)},by=d=>go((to??Math.round(u))+d);
  const hold=x=>{if(held===x)return;held=x;if(run){if(x)to=Math.round(u);wake()}},turn=x=>{if(x){run=true;held=false;say();wake()}else go(Math.round(u))};
  rg.classList.add('on');fit();say();new ResizeObserver(fit).observe(fl);
  hb.addEventListener('click',()=>turn(!run));$('.pv',rg).addEventListener('click',()=>by(-1));$('.nx',rg).addEventListener('click',()=>by(1));
  tabs.forEach((b,i)=>{b.addEventListener('click',()=>pick(i));b.addEventListener('keydown',e=>{const k={ArrowRight:mod(i+1),ArrowLeft:mod(i-1),Home:0,End:N-1}[e.key];if(k!==undefined){e.preventDefault();pick(k);tabs[k].focus()}})});
  /* the button that stops the films stops the gallery too */
  pb.forEach(b=>b.addEventListener('click',()=>{if(on!==run)turn(on)}));
  /* mouse: hold on the middle screen and on its text. Keyboard: hold as long as the focus is inside */
  fl.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!drag)hold(e.target.closest('li')===L[mod(Math.round(u))].e)});fl.addEventListener('pointerleave',()=>hold(false));
  const sy=$('.says',rg);sy.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&hold(true));sy.addEventListener('pointerleave',()=>hold(false));
  rg.addEventListener('focusin',e=>{if(e.target!==hb&&e.target.matches(':focus-visible'))hold(true)});rg.addEventListener('focusout',()=>hold(false));
  /* drag and swipe */
  fl.addEventListener('pointerdown',e=>{if(e.button)return;moved=false;const x0=e.clientX,y0=e.clientY,u0=u,id=e.pointerId;let px=x0,pt=e.timeStamp,sp=0;
    const mv=e=>{if(e.pointerId!==id)return;const dx=e.clientX-x0;if(!moved){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-y0))return;moved=true;drag=true;to=null;run=false;say();fl.setPointerCapture(id);wake()}
      const s=W*(S<620?1.17:1.29);sp=.6*sp+.4*(-(e.clientX-px)/s/Math.max(.004,(e.timeStamp-pt)/1000));px=e.clientX;pt=e.timeStamp;u=u0-dx/s},
    up=e=>{if(e.pointerId!==id)return;['pointermove','pointerup','pointercancel'].forEach((k,i)=>fl.removeEventListener(k,i?up:mv));if(drag){drag=null;if(e.timeStamp-pt>90)sp=0;v=sp;const t=Math.round(u+Math.max(-1.4,Math.min(1.4,sp*.22)));go(t)}};
    fl.addEventListener('pointermove',mv);fl.addEventListener('pointerup',up);fl.addEventListener('pointercancel',up)});
  fl.addEventListener('dragstart',e=>e.preventDefault());
  fl.addEventListener('click',e=>{if(moved){moved=false;return}const li=e.target.closest('li');if(!li)return;const o=L.find(x=>x.e===li);o.i===mod(Math.round(u))?turn(!run):pick(o.i)});
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;wake()},{threshold:.2}).observe(fl);
  /* captures: the one in the middle first, then its neighbours, two at a time */
  new IntersectionObserver(async(e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const far=i=>{const d=mod(i-Math.round(u));return Math.min(d,N-d)},left=[...L];
    while(left.length){left.sort((a,b)=>far(a.i)-far(b.i));await Promise.all(left.splice(0,2).map(x=>{x.m.loading='eager';return x.m.decode().catch(()=>{})}))}},{rootMargin:'120% 0px'}).observe(fl);
}/* big titles rise word by word, only those still below the fold */
if(!calm){$$('main h2').forEach(h=>{if(h.getBoundingClientRect().top<innerHeight||h.children.length)return;
    h.setAttribute('aria-label',h.textContent);h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w" aria-hidden="true"><i style="--i:${i}"></i></span>`).join(' ');h.textContent;
    const ws=h.getAttribute('aria-label').split(' ');$$('i',h).forEach((x,i)=>x.textContent=ws[i]);h.classList.add('rise');
    new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){h.classList.add('in');o.disconnect()}},{rootMargin:'0px 0px -12% 0px'}).observe(h)});
  /* section edges: neon bars hang over the next section, or rise into the one before */
  $$('.drip').forEach(d=>{const up=!!d.closest('.go'),cs=$$('i',d),K=[.55,.82,1,.82,.55];jobs.push(()=>{const b=d.parentNode.getBoundingClientRect(),H=innerHeight,y=up?b.top:b.bottom;if(y<-H*.6||y>H*1.6)return;
    const q=clamp((H*1.05-y)/(H*.8));cs.forEach((c,i)=>c.style.height=Math.max(0,(up?1-q:q)*K[i]*H*(d.dataset.r||.42))+'px')})});}
$$('.panel').forEach(p=>new IntersectionObserver(e=>p.classList.toggle('run',e[0].isIntersecting),{threshold:.15}).observe(p));
if(jobs.length){let tick=false;const run=()=>{tick=false;jobs.forEach(j=>j())},ask=()=>{if(!tick){tick=true;requestAnimationFrame(run)}};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',run);run();}
/* page change: five neon bars close over the page, then open on the next one */
const ct=$('.curtain');
if(ct&&!calm){const K='wbn-curtain';let from=null;try{from=sessionStorage.getItem(K);sessionStorage.removeItem(K)}catch(e){}
  if(from){ct.classList.add('shut');requestAnimationFrame(()=>requestAnimationFrame(()=>{ct.classList.add('go','open')}));setTimeout(()=>ct.className='curtain',1100)}
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.dataset.go||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
    const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/^https?:$/.test(u.protocol)||u.pathname===location.pathname)return;
    e.preventDefault();ct.className='curtain go shut';try{sessionStorage.setItem(K,'1')}catch(e){}setTimeout(()=>{a.dataset.go=1;a.click();delete a.dataset.go},620);setTimeout(()=>ct.className='curtain',4000)});
  addEventListener('pageshow',e=>{if(e.persisted)ct.className='curtain'});}

/* automation demo */
const dm=$('.demo');
if(dm){const D=JSON.parse($('#demo-data').textContent),box=$('.msgs'),li=$$('.bars li'),facts=i=>D[i].data.forEach((x,k)=>{$('small',li[k]).textContent=x}),nm=$('#chat-name'),tabs=$$('.tabs button');let run=0,cur=0,started=false;
  const add=(m,anim)=>{const p=document.createElement('p');p.textContent=m[1];if(m[0])p.className='us';if(anim)p.classList.add('new');box.append(p);/* messages stack from the bottom: drop the oldest once it passes the top edge */
    while(box.children.length>1&&box.firstElementChild.getBoundingClientRect().top<box.getBoundingClientRect().top+10)box.firstElementChild.remove();};
  const wait=t=>new Promise(r=>setTimeout(r,t));
  const full=i=>{run++;cur=i;facts(i);nm.textContent=D[i].name;box.replaceChildren();li.forEach(x=>x.classList.add('on'));D[i].msgs.forEach(m=>add(m))};
  const play=async i=>{const me=++run;cur=i;li.forEach(x=>x.classList.remove('on'));facts(i);nm.textContent=D[i].name;box.replaceChildren();li.forEach(x=>x.classList.remove('on'));
    await wait(350);for(const m of D[i].msgs){if(me!==run)return;add(m,true);for(const k of m[2]){await wait(520);if(me!==run)return;li[k].classList.add('on')}await wait(m[0]?1300:1000)}};
  const pick=i=>{tabs.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});calm?full(i):play(i)};
  tabs.forEach((b,i)=>{b.addEventListener('click',()=>pick(i));b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const k=(i+d+tabs.length)%tabs.length;pick(k);tabs[k].focus()}})});
  $('#replay').addEventListener('click',()=>pick(cur));
  full(0);
  if(!calm)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!started){started=true;o.disconnect();play(0)}},{threshold:.7}).observe(dm);}

/* contact: the sentence becomes a WhatsApp message or an e-mail */
const f=$('#brief');
if(f){const T=JSON.parse($('#brief-data').textContent),nom=$('#b-name'),act=$('#b-who'),need=$('#b-need'),when=$('#b-when'),more=$('#b-more'),all=[nom,act,need,when,more];
  try{const s=JSON.parse(sessionStorage.getItem('wbn-brief')||'null');if(s)all.forEach((e,i)=>{if(s[i]!=null)e.value=s[i];if(e.selectedIndex===-1)e.selectedIndex=0})}catch(e){}
  const t=e=>e.options[e.selectedIndex].text,upd=()=>{
    const m=T.tpl.replace('{who}',t(act)).replace('{need}',t(need)).replace('{when}',t(when)).replace('{name}',()=>nom.value.trim()?T.name.replace('{n}',()=>nom.value.trim()):T.hello)+(more.value.trim()?'\n\n'+more.value.trim():'');
    $('#wa-live').textContent=m;$('#wa').href='https://wa.me/212709415380?text='+encodeURIComponent(m);
    $('#mail').href='mailto:contact@webuiltnext.com?subject='+encodeURIComponent(T.subject)+'&body='+encodeURIComponent(m);
    try{sessionStorage.setItem('wbn-brief',JSON.stringify(all.map(e=>e.value)))}catch(e){}};
  all.forEach(e=>e.addEventListener('input',upd));f.addEventListener('submit',e=>{e.preventDefault();$('#wa').click()});
  $$('[data-need]').forEach(a=>a.addEventListener('click',()=>{need.value=a.dataset.need;upd()}));upd();}

/* pages without the form: remember the service, the contact sentence starts with it */
else $$('a[data-need]').forEach(a=>a.addEventListener('click',()=>{try{const s=JSON.parse(sessionStorage.getItem('wbn-brief')||'[]');for(let i=0;i<5;i++)s[i]??=null;s[2]=a.dataset.need;sessionStorage.setItem('wbn-brief',JSON.stringify(s))}catch(e){}}));

/* arriving from another page on a section (#contact): be there at once, do not scroll through the whole page */
const nv=performance.getEntriesByType('navigation')[0],tg=location.hash.length>1&&document.getElementById(location.hash.slice(1));
if(tg&&(!nv||nv.type==='navigate')){let mine=true;const to=()=>{if(!mine)return;root.style.scrollBehavior='auto';tg.scrollIntoView();requestAnimationFrame(()=>root.style.scrollBehavior='')};
  ['wheel','touchstart','keydown','pointerdown'].forEach(e=>addEventListener(e,()=>mine=false,{once:true,passive:true}));to();addEventListener('load',()=>{to();setTimeout(()=>{to();mine=false},120)})}

/* footer bars follow the pointer */
const w=$('.word');
if(w&&!calm&&matchMedia('(hover:hover)').matches){const b=$$('.b',w);w.addEventListener('pointermove',e=>{b.forEach(x=>{const r=x.getBoundingClientRect(),d=(e.clientX-r.left-r.width/2)/(r.width*1.6);x.style.transform=`translateY(${-70*Math.exp(-d*d)}px)`})});w.addEventListener('pointerleave',()=>b.forEach(x=>x.style.transform=''));}
}
