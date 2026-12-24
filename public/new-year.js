// Staging only. Run on a fresh homepage visit, outside the React root.
(() => {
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
      .globe {margin:auto;width:100%;border-radius:50% 50% 25% 25%}
      img {display:block;width:100%;height:auto;user-select:none}
      canvas {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .actions {display:flex;justify-content:center;align-items:center;gap:9px;margin-top:10px}
      .actions button {border-radius:32px;box-shadow:0 3px 14px #071c3626;min-height:44px}
      .close {width:44px;background:white;color:#10233f;font:24px/1 system-ui}
      .shake {display:flex;align-items:center;gap:9px;background:#0a203d;color:#fff9ea;padding:0 18px;border:1px solid #e6bf77}
      .shake span {font-size:21px;color:#ffe1a8}
      .actions button:hover {box-shadow:0 0 0 2px #dfb36b}
      @media(max-width:850px) { :host {width:min(290px,76vw,46dvh);right:calc(50% - min(145px,38vw,23dvh))} }
      @media(max-height:490px) { :host {width:210px;right:10px;bottom:36px} .globe{width:min(210px,52dvh)} }
      @media(prefers-reduced-motion:no-preference) { .scene {animation:arrive .6s ease-out} }
      @keyframes arrive {from {opacity:0;translate:0 16px} to {opacity:1;translate:0 0}}
    </style>
    <div class="scene">
      <button class="globe" aria-label="Happy New Year 2027 from NexaPlex. Shake the snow globe">
        <img alt="" width="1254" height="1254" draggable="false"><canvas width="800" height="800" aria-hidden="true"></canvas>
      </button>
      <div class="actions">
        <button class="close" aria-label="Close New Year greeting">×</button>
        <button class="shake"><span aria-hidden="true">❄</span>Shake the globe</button>
      </div>
    </div>`;
  const image = root.querySelector('img');
  const globe = root.querySelector('.globe');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = root.querySelector('canvas').getContext('2d');
  const listeners = new AbortController();
  const options = {signal:listeners.signal};
  let frame, last, start, animation;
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
  function play(shake) {
    cancelAnimationFrame(frame);
    animation?.cancel();
    if(motion.matches || !ctx){
      globe.style.filter=globe.style.filter?'':'brightness(1.12)';
      return;
    }
    if(shake){
      animation=globe.animate([0,-4,4,-3,2,-1,0].map(a=>({transform:'rotate('+a+'deg)'})),{duration:600,easing:'ease-in-out'});
      for(const p of flakes){p.vx=(random()-.5)*820;p.vy=-180-random()*820}
    }
    start=last=performance.now();
    frame=requestAnimationFrame(draw);
  }
  function close(){
    listeners.abort();
    cancelAnimationFrame(frame);
    animation?.cancel();
    host.remove();
  }
  globe.onclick=root.querySelector('.shake').onclick=()=>play(true);
  root.querySelector('.close').onclick=close;
  image.onload=()=>{
    if(location.pathname.replace(/\/$/,'')!==home || scrollY>100) return;
    document.body.append(host);
    if(!motion.matches)play(false);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close()},options);
    document.addEventListener('click',e=>{if(!e.composedPath().includes(host))close()},options);
    window.addEventListener('scroll',()=>{if(scrollY>100)close()},options);
    window.addEventListener('popstate',close,options);
  };
  image.src=new URL('new-year-2027.webp',document.currentScript.src).href;
})();