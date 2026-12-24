// Optional staging preview. Use ?hero=carousel or ?hero=manual.
(() => {
  const mode = new URLSearchParams(location.search).get('hero');
  if (!['carousel','manual'].includes(mode)) return;
  const base=new URL('images/',document.currentScript.src);
  const slides=[
    ['hub','SharePoint intranets','Employee portal with quick links to policies, HR, requests and IT support'],
    ['workflow','Workflow automation','Documents moving through an automated approval workflow'],
    ['meeting','Microsoft 365 consulting','Two professionals discussing an intranet approval process']
  ];
  function install(){
    const old=document.querySelector('.hero-visual');
    const title=document.querySelector('main h1');
    if(!old || !title) return false;
    const section=title.closest('section');
    const grid=title.closest('.max-w-7xl');
    const previous=old.parentElement.parentElement;
    if(!grid || !section)return false;
    const style=document.createElement('style');
    style.textContent=`
      .ny-grid.ny-grid {display:grid;grid-template-columns:minmax(0,1fr);align-items:center;gap:32px;max-width:1440px}
      .ny-grid>*{min-width:0}
      .ny-grid h1,.ny-grid p,.ny-grid a,.ny-grid span{overflow-wrap:anywhere;white-space:normal}
      .ny-grid h1{font-size:clamp(2rem,6vw,3.6rem);text-wrap:balance}
      .ny-grid a{min-width:0}
      .ny-frame{position:relative;width:100%;min-width:0;max-width:740px;justify-self:center;overflow:hidden;border:2px solid #d6b878;border-radius:clamp(22px,3.4vw,52px);background:#0b2133;box-shadow:0 25px 60px #0004;container-type:inline-size}
      .ny-pictures{position:relative;aspect-ratio:4/3;overflow:hidden;touch-action:pan-y pinch-zoom}
      .ny-pictures img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .65s ease;user-select:none}
      .ny-pictures img[aria-hidden=true]{opacity:0}
      .ny-frame .ny-badge{position:absolute;top:4%;left:4%;display:flex;align-items:center;gap:2cqw;border-radius:3.5cqw;padding:1.7cqw 2.6cqw;background:#fff;box-shadow:0 6px 20px #07152133;pointer-events:none}
      .ny-badge>span:first-child{width:6.2cqw;height:6.2cqw;border-radius:1.8cqw}
      .ny-badge svg{width:3.7cqw;height:3.7cqw}
      .ny-badge>span:last-child>span{font-size:clamp(8px,1.72cqw,13px);line-height:1.25;letter-spacing:.105em;margin:0}
      .ny-badge>span:last-child>span+span{font-size:clamp(7px,1.45cqw,11px);margin-top:.45cqw}
      .ny-bar{position:absolute;bottom:4%;right:4%}
      .ny-bar button{display:grid;place-items:center;width:44px;height:44px;border:1px solid #ffffff99;border-radius:50%;color:#fff;background:#071521cd;box-shadow:0 2px 10px #0002}
      .ny-bar button:hover,.ny-bar button:focus-visible{background:#e7c886;color:#071521}
      .ny-bar button:focus-visible{outline:2px solid white;outline-offset:1px}
      @media(min-width:1100px){
        .ny-grid.ny-grid{grid-template-columns:minmax(0,47fr) minmax(0,53fr);gap:clamp(36px,3vw,52px)}
        .ny-grid h1{font-size:clamp(45px,4.05vw,64px)}
      }
      @media(max-width:1099px){.ny-grid.ny-grid{max-width:800px}.ny-grid>div:first-child{max-width:100%}}
      @media(max-width:420px){.ny-grid h1{font-size:clamp(1.8rem,8.6vw,2.25rem)}}
      @media(prefers-reduced-motion:reduce){.ny-pictures img{transition:none}}
    `;
    const frame=document.createElement('div');
    frame.className='ny-frame';
    frame.setAttribute('role','region');
    frame.setAttribute('aria-roledescription','carousel');
    frame.setAttribute('aria-label','Microsoft 365 services');
    frame.innerHTML='<div class="ny-pictures"></div><div class="ny-bar"></div>';
    const pictures=frame.firstChild,bar=frame.lastChild;
    const badge=old.querySelector('.premium-system-visual > div')?.cloneNode(true);
    if(badge){badge.classList.add('ny-badge');frame.append(badge)}
    const images=slides.map(([id,name,alt],i)=>{
      const img=new Image(1448,1086);
      img.alt=alt; img.fetchPriority=i?'low':'high';
      img.setAttribute('aria-hidden',String(i!==0));
      img.draggable=false;
      pictures.append(img);
      return img;
    });
    const source=i=>new URL('hero-'+slides[i][0]+'.webp',base).href;
    images[0].onload=()=>images.slice(1).forEach((img,i)=>{if(!img.src)img.src=source(i+1)});
    images[0].src=source(0);
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let index=0,playing=mode==='carousel'&&!motion.matches,hover=false,visible=false,timer,serial=0;
    const events=new AbortController(),options={signal:events.signal};
    function button(name,action){
      const btn=document.createElement('button');
      btn.type='button';btn.onclick=action;bar.append(btn);
      btn.setAttribute('aria-label',name);btn.title=name;
      return btn;
    }
    const icon=d=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>';
    const toggle=button('Pause slideshow',()=>{playing=!playing;hover=false;refresh()});
    function schedule(){
      clearTimeout(timer);
      if(playing&&!hover&&visible&&!document.hidden)timer=setTimeout(()=>move(1,false),7000);
    }
    function refresh(){
      const name=playing?'Pause slideshow':'Play slideshow';
      toggle.title=name;toggle.setAttribute('aria-label',name);
      toggle.innerHTML=icon(playing?'M9 5v14M15 5v14':'M6 4v16l13-8z');
      images.forEach((img,i)=>img.setAttribute('aria-hidden',String(index!==i)));
      schedule();
    }
    async function move(step,manual){
      if(manual) playing=false;
      clearTimeout(timer);
      const target=(index+step+slides.length)%slides.length;
      const ticket=++serial;
      if(!images[target].src)images[target].src=source(target);
      try{await images[target].decode()}catch{playing=false;refresh();return}
      if(ticket!==serial||!frame.isConnected)return;
      index=target;refresh();
    }
    frame.onmouseenter=()=>{hover=matchMedia('(hover:hover)').matches;schedule()};
    frame.onmouseleave=()=>{hover=false;schedule()};
    frame.onfocusin=()=>{hover=true;schedule()};
    frame.onfocusout=()=>{hover=false;schedule()};
    frame.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1,true)}};
    let x;
    pictures.onpointerdown=e=>{x=e.clientX;pictures.setPointerCapture(e.pointerId)};
    pictures.onpointerup=e=>{if(Math.abs(e.clientX-x)>50)move(e.clientX<x?1:-1,true)};
    motion.addEventListener('change',()=>{if(motion.matches){playing=false;refresh()}},options);
    document.addEventListener('visibilitychange',schedule,options);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.2});
    document.head.append(style);previous.style.display='none';grid.classList.add('ny-grid');grid.append(frame);
    refresh();observer.observe(frame);
    const cleanup=new MutationObserver(()=>{if(!frame.isConnected){events.abort();clearTimeout(timer);observer.disconnect();style.remove();cleanup.disconnect()}});
    cleanup.observe(document.getElementById('root'),{subtree:true,childList:true});
    return true;
  }
  const ready=new MutationObserver(()=>{if(install())ready.disconnect()});
  if(!install())ready.observe(document.getElementById('root'),{subtree:true,childList:true});
})();