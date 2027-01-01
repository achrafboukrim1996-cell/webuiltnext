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
const sync=()=>{films.forEach(f=>{if(on&&f.near)reel(f);if(!f.v)return;if(on&&f.see)f.v.play().catch(e=>{if(e.name==='NotAllowedError'&&on){on=false;sync()}});else f.v.pause()});say()};
if(films.length){pb.forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{on=!on;if(!light)try{sessionStorage.setItem('wbn-still',on?'0':'1')}catch(e){}sync()})});say();
  const start=()=>{const eye=(k,o)=>{const io=new IntersectionObserver(es=>{es.forEach(e=>e.target[k]=e.isIntersecting);sync()},o);films.forEach(f=>io.observe(f))};eye('near',{rootMargin:'60% 0px'});eye('see',{threshold:.3})};
  document.readyState==='complete'?start():addEventListener('load',start,{once:true});}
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
/* big titles rise word by word, only those still below the fold */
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
