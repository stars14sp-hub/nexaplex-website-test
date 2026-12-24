// Staging only. Run on a fresh homepage visit, outside the React root.
(() => {
  if (new URLSearchParams(location.search).has('hero')) return;
  const home = location.pathname.replace(/\/$/, '');
  if (!/^\/nexaplex-website-test(\/production-preview)?$/.test(home) || location.hash) return;
  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Happy New Year 2027 from NexaPlex');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host {position:fixed;z-index:2147483646;right:clamp(12px,3vw,60px);bottom:calc(44px + env(safe-area-inset-bottom));width:min(390px,33vw,62dvh);font:600 14px/1.25 system-ui,sans-serif;pointer-events:none}
      button {pointer-events:auto;cursor:pointer;display:block;position:relative;background:none;border:0;padding:0;color:inherit;font:inherit;touch-action:manipulation}
      button:focus-visible {outline:3px solid #1175d8;outline-offset:4px}
      .scene {filter:drop-shadow(0 12px 14px #05183238)}
      .globe {position:relative;margin:auto;width:100%;border-radius:50% 50% 25% 25%}
      img {display:block;width:100%;height:auto;user-select:none}
      canvas {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .sparkles {position:fixed;pointer-events:none;width:100vw;height:100dvh}
      .globe:hover {filter:brightness(1.06)}
      @media(prefers-reduced-motion:reduce){ .globe {cursor:default;pointer-events:none} }
      .actions {position:absolute;top:0;right:0}
      .actions button {border-radius:32px;box-shadow:0 3px 14px #071c3626;min-height:44px}
      .close {width:44px;background:white;color:#10233f;font:24px/1 system-ui}
      .actions button:hover {box-shadow:0 0 0 2px #dfb36b}
      @media(max-width:850px) { :host {width:min(290px,76vw,46dvh);right:calc(50% - min(145px,38vw,23dvh))} }
      @media(max-height:490px) { :host {width:210px;right:10px;bottom:36px} .globe{width:min(210px,52dvh)} }
      @media(prefers-reduced-motion:no-preference) { .scene {animation:arrive .6s ease-out} }
      @keyframes arrive {from {opacity:0;translate:0 16px} to {opacity:1;translate:0 0}}
    </style>
    <div class="scene">
      <button type="button" class="globe" aria-label="Replay New Year sparkles" title="Click for sparkles">
        <img alt="" width="1254" height="1254" draggable="false"><canvas width="800" height="800" aria-hidden="true"></canvas>
      </button>
      <div class="actions">
        <button class="close" aria-label="Close New Year greeting">×</button>
      </div>
    </div>`;
  const image = root.querySelector('img');
  const globe = root.querySelector('.globe');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = root.querySelector('canvas').getContext('2d');
  const listeners = new AbortController();
  const options = {signal:listeners.signal};
  let frame, last, start, animation, timer;
  const random = Math.random;
  const flakes = Array.from({length:165},() => ({
    x:90+610*random(),y:600*random(),z:random(),phase:random()*6.28,vx:0,vy:0
  }));
  function draw(time) {
    const dt = Math.min(.04,Math.max(0,(time-last)/1000));
    last = time;
    const elapsed = (time-start)/1000;
    ctx.clearRect(0,0,800,800);
    if (motion.matches || elapsed>=4.9) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(393,334,316,0,2*Math.PI);
    ctx.clip();
    ctx.beginPath();ctx.rect(0,0,800,601);ctx.clip();
    const fade = Math.min(1,4.9-elapsed);
    for(const p of flakes) {
      p.vx *= Math.exp(-2.1*dt);
      p.vy += (46+86*p.z-p.vy)*(1-Math.exp(-2.45*dt));
      p.y += dt*p.vy;
      p.x += dt*(p.vx + 27*Math.sin(p.phase+time*.0018));
      if(p.y>608){p.y=0;p.x=130+random()*530}
      if(p.y<0){p.y=0;p.vy*=-.25}
      if(p.x<80 || p.x>710){p.vx*=-.55;p.x=Math.max(80,Math.min(710,p.x))}
      ctx.globalAlpha=fade*(.35+.6*p.z)*(p.y<390 && p.x>200 && p.x<600 ? .58 : 1);
      ctx.fillStyle=p.phase<1?'#ffe2a3':'white';
      ctx.beginPath();ctx.arc(p.x,p.y,1+3*p.z*p.z,0,Math.PI*2);ctx.fill();
    }
    // Radiating gold sparks follow the two fireworks inside the glass.
    for(const [x,y,delay] of [[189,197,0],[638,250,.45]]){
      const t=elapsed-delay;
      if(t<0||t>1.6)continue;
      ctx.fillStyle='#ffe4a0';
      for(let i=0;i<62;i++){
        const a=i*2.4, r=(1-Math.exp(-2*t))*(40+i%9*4);
        ctx.globalAlpha=Math.sin(Math.PI*t/1.6)**2;
        ctx.fillRect(x+r*Math.cos(a),y+r*Math.sin(a)+13*t*t,3,3);
      }
    }
    ctx.restore();
    frame=requestAnimationFrame(draw);
  }
  // One finite, click-through layer, shared by the opening and every replay.
  let skyFrame, sky;
  function clearSky(){
    cancelAnimationFrame(skyFrame);
    sky?.remove();
    sky=null;
  }
  function sparkle(replay){
    clearSky();
    const w=innerWidth, h=innerHeight;
    const box=globe.getBoundingClientRect();
    const originX=box.left+box.width*.49, originY=box.top+box.height*.42;
    sky=document.createElement('canvas');
    sky.setAttribute('aria-hidden','true');
    sky.className='sparkles';
    const scale=Math.min(1.5,devicePixelRatio||1,Math.sqrt(3200000/(w*h)));
    // Cap the drawing buffer on large or high-density monitors.
    sky.width=w*scale; sky.height=h*scale;
    const c=sky.getContext('2d');
    if(!c)return clearSky();
    root.prepend(sky);
    c.scale(scale,scale);
    const count=Math.round(Math.min(200,Math.max(72,w/8))*(replay?1:.55));
    const stars=Array.from({length:count},(_,i)=>({
      x:(i+random())*w/count,y:random()*h*.94,
      delay:random()*.55,phase:random()*6.28,
      radius:(i%3===0?5+random()*7:1.8+random()*2.6)*(w<600 ? .8 : 1),
      gold:i%3!==1, drift:18+random()*50, fall:55+random()*120
    }));
    const began=performance.now();
    function paint(now){
      const sec=(now-began)/1000;
      if(sec>4.4||motion.matches)return clearSky();
      c.clearRect(0,0,w,h);
      for(const p of stars){
        const t=sec-p.delay;
        if(t<=0||t>3.8)continue;
        const flight=1-Math.pow(1-Math.min(1,t/1.45),3);
        const x=originX+(p.x-originX)*flight+Math.sin(p.phase+t*2)*p.drift*flight;
        const y=originY+(p.y-originY)*flight-4*flight*(1-flight)*h*.24+p.fall*t*t/12;
        const light=.68+.32*Math.sin(p.phase+t*5);
        const r=p.radius*light;
        c.globalAlpha=Math.min(1,t*4,(3.8-t)*.85)*(.6+.4*light);
        c.fillStyle=p.gold?'#ffcf69':'#fffdf0';
        c.shadowBlur=6;
        c.shadowColor=p.gold?'#e99818':'#95bad8';
        c.beginPath();
        if(p.radius>4.4){
          c.moveTo(x,y-r*1.25);
          c.quadraticCurveTo(x+r*.1,y-r*.12,x+r,y);
          c.quadraticCurveTo(x+r*.1,y+r*.12,x,y+r*1.25);
          c.quadraticCurveTo(x-r*.1,y+r*.12,x-r,y);
          c.quadraticCurveTo(x-r*.1,y-r*.12,x,y-r*1.25);
        }else c.arc(x,y,r,0,Math.PI*2);
        c.fill();
      }
      skyFrame=requestAnimationFrame(paint);
    }
    skyFrame=requestAnimationFrame(paint);
  }
  function celebrate(replay=false) {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    animation?.cancel();
    if(motion.matches || !ctx) return;
    sparkle(replay);
    animation=globe.animate([0,-2.8,2.5,-1.7,1,-.45,0].map(a=>({transform:'rotate('+a+'deg)'})),{duration:780,easing:'ease-in-out'});
    for(const p of flakes){p.vx=(random()-.5)*820;p.vy=-180-random()*820}
    start=last=performance.now();
    frame=requestAnimationFrame(draw);
  }
  function close(){
    listeners.abort();
    clearSky();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    animation?.cancel();
    host.remove();
  }
  globe.onclick=()=>celebrate(true);
  function syncMotion(){
    globe.disabled=motion.matches;
    globe.title=motion.matches?'':'Click for sparkles';
    if(motion.matches){
      clearTimeout(timer);
      animation?.cancel();
      clearSky();
    }
  }
  syncMotion();
  motion.addEventListener('change',syncMotion,options);
  root.querySelector('.close').onclick=close;
  image.onload=()=>{
    if(location.pathname.replace(/\/$/,'')!==home || scrollY>100) return;
    document.body.append(host);
    if(!motion.matches) timer=setTimeout(celebrate,600);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close()},options);
    document.addEventListener('click',e=>{if(e.target.closest?.('a[href]'))close()},options);
    window.addEventListener('scroll',()=>{if(scrollY>100)close()},options);
    window.addEventListener('popstate',close,options);
  };
  image.src=new URL('new-year-2027.webp?v=2',document.currentScript.src).href;
})();