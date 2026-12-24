// Opt-in homepage comparison. No changes to the normal seasonal preview.
(() => {
  const url = new URL(location.href);
  const variants = {
    hub: ['Employee Hub','Employee portal with policies, HR, requests and IT help'],
    meeting: ['Consultation','Two professionals reviewing an intranet approval process'],
    workflow: ['Workflow','Illustration of documents moving through an approval workflow'],
    current: ['Current','Current homepage photograph']
  };
  let key = url.searchParams.get('hero');
  if (!Object.hasOwn(variants,key)) return;
  const base = new URL('images/',document.currentScript.src);
  const style = document.createElement('style');
  style.textContent = `
    .hero-visual { animation:none!important }
    .nexa-banner-flake {display:none!important}
    #hero-options {position:fixed;z-index:99999;bottom:20px;left:20px;background:#081c2e;color:white;border:1px solid #9e8656;box-shadow:0 6px 22px #00142936;padding:6px;display:flex;gap:3px;border-radius:18px;font:600 13px/1.2 system-ui}
    #hero-options button {border:0;cursor:pointer;background:transparent;color:white;padding:12px 14px;border-radius:12px}
    #hero-options button:hover {background:#27435a}
    #hero-options button[aria-pressed=true] {background:#efd49c;color:#071521}
    #hero-options button:focus-visible{outline:3px solid #61cbed}
    #hero-mobile {display:none}
    @media(max-width:1023px) {
      #hero-options {left:8px;right:8px;bottom:42px;display:grid;grid-template-columns:1fr 1fr}
      #hero-options button{padding:10px 4px}
      #hero-mobile {display:block;margin:0 auto 22px;width:min(90%,460px);border:1px solid #c9a55c;border-radius:22px}
    }`;
  function install(){
    const panel=document.querySelector('.premium-system-visual');
    if(!panel)return false;
    const toolbar=document.createElement('div');
    toolbar.id='hero-options';
    toolbar.setAttribute('role','group');
    toolbar.setAttribute('aria-label','Compare homepage images');
    const mobile=document.createElement('img');
    mobile.id='hero-mobile';
    const heading=document.querySelector('main h1');
    const original=getComputedStyle(panel).backgroundImage.match(/url\("([^"]+)"/)?.[1] || new URL('production-home-hero.webp',base).href;
    const buttons=new Map();
    function select(id){
      const src=id==='current'?original:new URL('hero-'+id+'.webp',base).href;
      mobile.alt=variants[id][1];mobile.src=src;
      panel.style.backgroundImage='linear-gradient(145deg,rgba(7,21,33,.05),rgba(11,95,147,.08)),url("'+src+'")';
      buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(id===k)));
      url.searchParams.set('hero',id);
      history.replaceState(history.state,'',url);
    }
    for(const [id,[label]] of Object.entries(variants)){
      const btn=document.createElement('button');
      btn.type='button';btn.textContent=label;
      btn.onclick=()=>select(id);
      buttons.set(id,btn);toolbar.append(btn);
    }
    document.head.append(style);
    heading?.before(mobile);
    document.body.append(toolbar);select(key);
    const cleanup=new MutationObserver(()=>{
      if(!panel.isConnected){toolbar.remove();style.remove();mobile.remove();cleanup.disconnect()}
    });
    cleanup.observe(document.getElementById('root'),{childList:true,subtree:true});
    return true;
  }
  const ready=new MutationObserver(()=>{if(install())ready.disconnect()});
  if(!install())ready.observe(document.getElementById('root'),{childList:true,subtree:true});
})();