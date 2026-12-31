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

/* projects: seven bars, the one you scroll to opens. The peak of the logo follows it. */
const root=document.documentElement,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},jobs=[];
/* 3D films. The page carries the first image; the video is added when it comes near, moves only on screen, and can be paused.
   loop: runs on its own. scroll and turn: follow the page (see below). Data saver, very slow connections and reduced motion: first image, and a play button. */
const net=navigator.connection||{},films=$$('[data-film]'),SAY=root.lang==='en'?['Pause the videos','Play the videos','Pause the video','Play the video']:['Mettre les vidéos en pause','Lancer les vidéos','Mettre la vidéo en pause','Lancer la vidéo'];
let light=calm||net.saveData||/2g/.test(net.effectiveType||''),still=false;try{still=sessionStorage.getItem('wbn-still')==='1'}catch(e){}
const reel=f=>{if(f.v)return f.v;const im=$('img',f),v=f.v=document.createElement('video'),t=+f.dataset.t;
  v.muted=v.defaultMuted=v.playsInline=true;v.loop=f.dataset.film==='loop';v.preload='auto';v.tabIndex=-1;v.disablePictureInPicture=v.disableRemotePlayback=true;v.setAttribute('aria-hidden','true');
  v.src=im.src.replace('.webp',!matchMedia('(max-width:700px)').matches&&v.canPlayType('video/webm; codecs="vp9"')?'.webm':'-m.mp4');
  /* start on the very image already shown, then fade in: nothing jumps */
  v.addEventListener('loadeddata',()=>{const on=()=>{f.classList.add('on');f.ready=true};if(t){v.addEventListener('seeked',on,{once:true});v.currentTime=t}else on()},{once:true});
  im.after(v);if(!v.loop)v.play().then(()=>v.pause()).catch(()=>{});return v};
const loops=films.filter(f=>f.dataset.film==='loop'),moves=f=>light?!!f.ask:!still;
const sync=f=>{const go=moves(f);f.btn.classList.toggle('off',!go);f.btn.setAttribute('aria-label',SAY[(light?2:0)+(go?0:1)]);
  if(f.see&&go)reel(f).play().catch(e=>{if(e.name==='NotAllowedError'&&!light){light=true;loops.forEach(sync)}});else if(f.v)f.v.pause()};
if(films.length){loops.forEach(f=>{const b=f.btn=document.createElement('button');b.type='button';b.className='fbtn';
    b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="pa" d="M9 5a1.8 1.8 0 0 1 1.8 1.800v10.400a1.8 1.8 0 0 1-3.6 0V6.800A1.8 1.8 0 0 1 9 5zm6 0a1.8 1.8 0 0 1 1.8 1.800v10.400a1.8 1.8 0 0 1-3.6 0V6.800A1.8 1.8 0 0 1 15 5z"/><path class="pl" d="M8 6.600v10.800a1.2 1.2 0 0 0 1.840 1l8.3-5.400a1.2 1.2 0 0 0 0-2L9.840 5.600A1.2 1.2 0 0 0 8 6.600z"/></svg>';
    b.addEventListener('click',()=>{if(light)f.ask=!f.ask;else{still=!still;try{sessionStorage.setItem('wbn-still',still?'1':'0')}catch(e){}}loops.forEach(sync)});(f.closest('.panel')||f).append(b);sync(f)});
  const start=()=>{const near=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const f=e.target;if(f.dataset.film==='loop'?moves(f):!light){near.unobserve(f);reel(f)}}),{rootMargin:'60% 0px'}),
      seen=new IntersectionObserver(es=>es.forEach(e=>{e.target.see=e.isIntersecting;sync(e.target)}),{threshold:.35});films.forEach(f=>near.observe(f));loops.forEach(f=>seen.observe(f))};
  document.readyState==='complete'?start():addEventListener('load',start,{once:true});}
/* a film that follows the page. These films read the same forwards and backwards, so going back plays the mirrored half: never a jerky rewind */
const follow=(f,goal)=>{f.goal=goal;if(!f.ready||f.busy)return;f.busy=true;const v=f.v,T=v.duration,step=()=>{if(v.seeking)return requestAnimationFrame(step);
    const c=v.currentTime,fwd=c<=T/2,d=f.goal-(fwd?c:T-c);if(Math.abs(d)<.03){v.pause();f.busy=false;return}
    if(f.jump)v.currentTime=f.goal;else{if(d>0!==fwd)v.currentTime=T-c;v.playbackRate=Math.min(4,Math.max(.3,Math.abs(d)*6));if(v.paused)v.play().catch(e=>{if(e.name==='NotAllowedError')f.jump=true})}
    requestAnimationFrame(step)};step()};
const wk=$('.work');
if(wk&&!calm&&innerHeight>=560){
  const st=$('.work-stage',wk),cs=$$('.cap',wk),N=cs.length;let here=0;wk.classList.add('on');wk.style.setProperty('--n',N);
  const at=i=>wk.getBoundingClientRect().top+scrollY+(wk.offsetHeight-innerHeight)*(i+.02)/(N-1+.04);
  jobs.push(()=>{const b=wk.getBoundingClientRect(),vh=innerHeight;if(b.bottom<-vh||b.top>vh*1.5)return;
    const f=clamp(-b.top/(b.height-vh))*(N-1+.04)-.02,tall=st.clientHeight>st.clientWidth;
    const L=(tall?st.clientHeight:st.clientWidth),gap=tall?6:Math.max(8,L*.009),thin=tall?Math.min(42,L*.056):Math.max(46,L*.044),open=L-(thin+gap)*(N-1);
    st.style.setProperty('--open',open+'px');
    /* opening amounts: two neighbours trade width, the total never changes */
    const lo=Math.max(0,Math.min(N-1,Math.floor(f))),k=ss(.34,.66,f-lo),pk=here=lo+k;
    cs.forEach((c,i)=>{c.classList.toggle('near',Math.abs(i-pk)<1);const o=i===lo?1-k:i===lo+1?k:0,d=Math.abs(i-pk),size=thin+(open-thin)*o,cross=o>.0?1-(1-o)*.12:Math.max(.44,.88-(d-1)*.115);
      c.style.cssText=`--c:${c.dataset.c};`+(tall?`height:${size}px;width:${Math.max(cross,.62)*100}%`:`width:${size}px;height:${cross*100}%`)+`;border-radius:${thin/2+(36-Math.min(36,thin/2))*o}px`;
      const inn=c.firstElementChild,vis=ss(.55,.95,o);inn.style.opacity=vis;inn.style.visibility=vis>.02?'visible':'hidden';c.lastElementChild.style.opacity=1-ss(0,.3,o);c.lastElementChild.style.visibility=o>.5?'hidden':'visible';
      if(o>.05){const go=clamp((f-i+(i?.42:0))/(i?.84:.42));$$('img[data-pan]',c).forEach(m=>{const v=m.parentNode.clientHeight,mx=Math.max(0,m.clientHeight-v);m.style.transform=`translateY(${-Math.min(mx,v*1.15)*ss(.12,1,go)}px)`})}});
  });
  cs.forEach((c,i)=>c.lastElementChild.addEventListener('click',()=>scrollTo({top:at(i),behavior:'smooth'})));
  /* captures: the open project first, then the others one project at a time, nearest first */
  const left=cs.map((c,i)=>[i,$$('.shots img',c)]);
  new IntersectionObserver(async(e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();
    while(left.length){left.sort((a,b)=>Math.abs(a[0]-here)-Math.abs(b[0]-here));await Promise.all(left.shift()[1].map(m=>{m.loading='eager';return m.decode().catch(()=>{})}))}},{rootMargin:'120% 0px'}).observe(wk);
}
/* method: the four screens of the film close into one site as the steps go by */
const mk=$('.make');
if(mk&&!calm&&innerHeight>=560){mk.classList.add('on');const li=$$('.steps li',mk),mf=$('.film',mk);
  jobs.push(()=>{const b=mk.getBoundingClientRect(),vh=innerHeight;if(b.bottom<-vh||b.top>vh*1.5)return;
    const f=clamp(-b.top/(b.height-vh))*3.6;follow(mf,3.44*ss(.15,3.2,f));
    const a=Math.min(3,Math.max(0,Math.floor(f+.2)));li.forEach((x,i)=>x.classList.toggle('now',i===a));mk.dataset.step=a;});}
/* big titles rise word by word, only those still below the fold */
if(!calm){$$('main h2').forEach(h=>{if(h.getBoundingClientRect().top<innerHeight||h.children.length)return;
    h.setAttribute('aria-label',h.textContent);h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="w" aria-hidden="true"><i style="--i:${i}"></i></span>`).join(' ');h.textContent;
    const ws=h.getAttribute('aria-label').split(' ');$$('i',h).forEach((x,i)=>x.textContent=ws[i]);h.classList.add('rise');
    new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){h.classList.add('in');o.disconnect()}},{rootMargin:'0px 0px -12% 0px'}).observe(h)});
  /* agency: the glass bars turn until they face us as the logo, the photo fills them, then they grow until they are the whole screen */
  const ag=$('.agency');if(ag&&innerHeight>=560){ag.classList.add('on');const ph=$('.photo',ag),im=$('img',ph),tx=$('.in',ag),fl=$('.film',ag),FACE=+fl.dataset.t,X=[500,697.5,893.7,1090,1287.5],Y=[437,285,150,285,437]; /* inside of the five tubes, in pixels of the 1920 x 1080 film */
    jobs.push(()=>{const b=ag.getBoundingClientRect(),H=innerHeight,W=ph.clientWidth;if(b.top>H||b.bottom<0)return;
      const f=clamp(-b.top/(b.height-H)),near=clamp(1-b.top/H),g=ss(.13,.66,f),s=Math.min(H*.7/819,W*.86/921)*(.8+.2*near);let d='';
      follow(fl,FACE+(3.44-FACE)*(1-ss(.1,.96,near)));fl.style.transform=`translate(${W/2-960.7*s}px,${H/2-559.5*s}px) scale(${s})`;fl.style.opacity=1-ss(.13,.3,f);
      if(g<1)for(let i=0;i<5;i++){const w0=133.5*s,h0=531*s,x0=W/2+(X[i]-960.7)*s,y0=H/2+(Y[i]-559.5)*s,w=w0+(W/5+2-w0)*g,h=h0+(H*1.02-h0)*g,x=x0+(i*W/5-1-x0)*g,y=y0+(-H*.01-y0)*g,r=Math.min(w,h)/2*(1-ss(.75,1,g));
        d+=`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`}
      ph.style.clipPath=g<1?`path("${d}")`:'none';ph.style.opacity=ss(.02,.12,f);im.style.transform=`scale(${1.35-.3*ss(0,.8,f)})`;
      const v=ss(.58,.82,f);ag.style.setProperty('--v',v);tx.style.opacity=v;tx.style.transform=`translateY(${(1-v)*70}px)`;});}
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
    $('#wa-live').textContent=m;$('#wa').href='https://wa.me/212687943019?text='+encodeURIComponent(m);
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
