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
      .ny-grid{display:grid;align-items:center;gap:34px}
      .ny-frame{width:100%;min-width:0;max-width:640px;justify-self:center;overflow:hidden;border:1px solid #d6b878;border-radius:32px;background:#0b2133;box-shadow:0 25px 60px #0004}
      .ny-pictures{position:relative;aspect-ratio:4/3;overflow:hidden;background:#122b40;touch-action:pan-y pinch-zoom}
      .ny-pictures img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .65s ease}
      .ny-pictures img[aria-hidden=true]{opacity:0}
      .ny-bar{display:flex;align-items:center;padding:12px 15px 12px 23px;gap:5px;color:white}
      .ny-bar strong{font-size:clamp(14px,1.2vw,18px);line-height:1.2;flex:1}
      .ny-bar small{display:block;color:#e7c886;letter-spacing:.15em;font:600 11px/1.8 system-ui;margin-bottom:2px}
      .ny-bar button{display:grid;place-items:center;min-width:44px;height:44px;border:1px solid #ffffff42;border-radius:50%;color:#fff;background:#ffffff08}
      .ny-bar button:hover,.ny-bar button:focus-visible{background:#e7c886;color:#071521}
      .ny-bar button:focus-visible{outline:2px solid white;outline-offset:1px}
      @media(min-width:1024px){.ny-grid{grid-template-columns:1.03fr 1fr}.ny-grid h1{font-size:clamp(50px,4.25vw,65px)}}
      @media(max-width:520px){.ny-frame{border-radius:22px}.ny-bar{padding:10px 8px 10px 14px;gap:3px}}
      @media(prefers-reduced-motion:reduce){.ny-pictures img{transition:none}}
    `;
    const frame=document.createElement('div');
    frame.className='ny-frame';
    frame.setAttribute('role','region');
    frame.setAttribute('aria-roledescription','carousel');
    frame.setAttribute('aria-label','Microsoft 365 services');
    frame.innerHTML='<div class="ny-pictures"></div><div class="ny-bar"><strong></strong></div>';
    const pictures=frame.firstChild,bar=frame.lastChild,label=bar.firstChild;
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
    const toggle=button('Pause slideshow',()=>{playing=!playing;refresh()});
    const prev=button('Previous image',()=>move(-1,true));
    const next=button('Next image',()=>move(1,true));
    prev.innerHTML=icon('M15 5l-7 7 7 7');next.innerHTML=icon('M9 5l7 7-7 7');
    function schedule(){
      clearTimeout(timer);
      if(playing&&!hover&&visible&&!document.hidden)timer=setTimeout(()=>move(1,false),7000);
    }
    function refresh(){
      const name=playing?'Pause slideshow':'Play slideshow';
      toggle.title=name;toggle.setAttribute('aria-label',name);
      toggle.innerHTML=icon(playing?'M9 5v14M15 5v14':'M6 4v16l13-8z');
      label.setAttribute('aria-live',playing?'off':'polite');
      label.innerHTML='<small>0'+(index+1)+' / 03</small>'+slides[index][1];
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
    frame.onmouseenter=()=>{hover=true;schedule()};
    frame.onmouseleave=()=>{hover=false;schedule()};
    frame.onfocusin=e=>{if(e.target.matches(':focus-visible')&&playing){playing=false;refresh()}};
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