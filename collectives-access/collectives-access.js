/* Universal Collectives Floating Access v2.0 — dependency-free.
 * Supply approved HTTPS destination and unmodified official artwork.
 * Optional segment layers must be exported from the same official master canvas.
 */
(function (global) {
  'use strict';
  if (global.CollectivesAccess) return;
  const ID = 'collectives-floating-access';
  const LABEL = 'Discover our Collectives';
  let current = null;
  const css = `
    :host{position:fixed;z-index:900;right:24px;right:calc(24px + env(safe-area-inset-right,0px));bottom:24px;bottom:calc(24px + env(safe-area-inset-bottom,0px) + var(--collectives-lift,0px));display:block;max-width:calc(100vw - 48px);font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color-scheme:dark;isolation:isolate;line-height:1;}
    :host([hidden]){display:none!important}
    *,*::before,*::after{box-sizing:border-box}
    a{display:flex;align-items:center;gap:0;min-height:46px;width:max-content;max-width:100%;padding:7px;min-width:46px;justify-content:center;border-radius:999px;border:1px solid rgba(205,188,255,.25);color:#fcfaff;background:rgba(35,24,57,.95);backdrop-filter:blur(15px) saturate(115%);-webkit-backdrop-filter:blur(15px) saturate(115%);box-shadow:0 5px 18px rgba(22,12,41,.19);font:600 13px/1.2 Inter,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;text-decoration:none;white-space:nowrap;transition:padding .25s ease,gap .25s ease,transform .2s ease,border-color .2s ease,box-shadow .2s ease;}
    :host([data-theme=dark]) a{background:rgba(47,33,73,.94);border-color:rgba(205,188,255,.34);box-shadow:0 5px 18px rgba(0,0,0,.28)}
    a:focus-visible{outline:2px solid #c6a8ff;outline-offset:4px;border-color:#c6a8ff}
    .mark{position:relative;width:30px;height:30px;flex:none;display:grid;place-items:center;overflow:visible}
    img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;user-select:none}
    .layers{position:absolute;inset:0;pointer-events:none;visibility:hidden}
    .layers img{position:absolute;inset:0}
    .label{display:block;overflow:hidden;max-width:0;opacity:0;transition:max-width .32s cubic-bezier(.2,.75,.25,1),opacity .22s ease}
    .enter{animation:ca-entrance .65s cubic-bezier(.2,.7,.3,1) both}
    .assembling .official{visibility:hidden}.assembling .layers{visibility:visible}
    @keyframes ca-entrance{from{opacity:0;filter:blur(7px);transform:translateY(7px)}to{opacity:1;filter:blur(0);transform:translateY(0)}}
    a:focus-visible{padding:7px 14px 7px 8px;gap:8px}a:focus-visible .label{max-width:190px;opacity:1}@media(hover:hover) and (pointer:fine){a:hover{padding:7px 14px 7px 8px;gap:8px;transform:translateY(-2px);border-color:rgba(218,201,255,.65);box-shadow:0 8px 22px rgba(22,12,41,.24)}a:hover .label{max-width:190px;opacity:1}}
    @media(max-width:768px){:host{right:16px;right:calc(16px + env(safe-area-inset-right,0px));bottom:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px) + var(--collectives-lift,0px));max-width:calc(100vw - 32px)}}
    @media(max-width:320px){a:focus-visible .label{max-width:170px}}
    @media(prefers-reduced-motion:reduce){:host,a,.label{transition:none!important}.enter{animation:none!important}}
  `;
  function validDestination(value) {
    try { const u=new URL(value); return u.protocol==='https:' && !u.username && !u.password ? u.href : null; } catch {return null;}
  }
  function validArtwork(value) {
    if(typeof value!=='string'||!value.trim())return false;
    if(/^data:image\/(?:png|webp|jpeg|svg\+xml)[;,]/i.test(value))return true;
    try {const u=new URL(value,document.baseURI);return ['https:','http:','file:','blob:'].includes(u.protocol);}catch{return false;}
  }
  function mount(options={}) {
    if(current)return current;
    if(document.getElementById(ID))return null;
    const url=validDestination(options.url);
    if(!url||options.verified!==true||!validArtwork(options.logo))return null; // fail closed; no misleading link or substitute icon
    const host=document.createElement('div');host.id=ID;host.hidden=true;
    const shadow=host.attachShadow({mode:'open'});
    const style=document.createElement('style');style.textContent=css;
    const link=document.createElement('a');link.href=url;link.setAttribute('aria-label',LABEL);
    const mark=document.createElement('span');mark.className='mark';mark.setAttribute('aria-hidden','true');
    const img=document.createElement('img');img.className='official';img.alt='';img.decoding='async';img.width=30;img.height=30;
    const layers=document.createElement('span');layers.className='layers';
    mark.append(img,layers);
    const label=document.createElement('span');label.className='label';label.textContent=LABEL;
    link.append(mark,label);shadow.append(style,link);document.body.append(host);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),dark=matchMedia('(prefers-color-scheme: dark)');
    let destroyed=false,ready=false,shown=false,raf=0,animations=[],observer=null;
    const controls=options.avoidSelector||'a[href],button,input,select,textarea,[role="button"],[data-collectives-avoid]';
    const suspend=options.suspendSelector||'dialog[open],[aria-modal="true"]:not([hidden])';
    const visible=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;};
    const theme=()=>{host.dataset.theme=options.theme==='light'||options.theme==='dark'?options.theme:dark.matches?'dark':'light';};
    function stopMotion(){animations.forEach(a=>a.cancel());animations=[];mark.classList.remove('assembling');link.classList.remove('enter');}
    function startMotion(){
      if(reduced.matches)return;
      link.classList.add('enter');
      // No geometry changes: individual full-canvas exports translate into alignment only.
      if(layers.childElementCount!==5||typeof img.animate!=='function')return;
      mark.classList.add('assembling');
      const vectors=[[0,0],...['blue','mint','yellow','red'].map(k=>options.vectors?.[k]||[0,0])];
      animations=Array.from(layers.children).map((el,i)=>el.animate([{transform:`translate(${vectors[i][0]}px,${vectors[i][1]}px)`,opacity:i===0?1:.6},{transform:'translate(0,0)',opacity:1}],{duration:650,delay:i===0?0:(i-1)*45,easing:'cubic-bezier(.2,.75,.25,1)',fill:'both'}));
      Promise.allSettled(animations.map(a=>a.finished)).then(()=>{if(!destroyed){mark.classList.remove('assembling');animations.forEach(a=>a.cancel());animations=[];}});
    }
    function place(){
      raf=0;if(destroyed||!ready)return;
      let suspended=false;try{suspended=Array.from(document.querySelectorAll(suspend)).some(visible);}catch{}
      if(suspended){if(!host.hidden)host.hidden=true;return;}
      if(host.hidden)host.hidden=false;
      const currentLift=parseFloat(host.style.getPropertyValue('--collectives-lift'))||0;
      const r=host.getBoundingClientRect();
      const base={left:r.left,right:r.right,top:r.top+currentLift,bottom:r.bottom+currentLift};
      let lift=0,obstacles=[];
      try{obstacles=Array.from(document.querySelectorAll(controls)).filter(visible).map(el=>el.getBoundingClientRect());}catch{}
      // Move above controls that would be covered; leave original site layout untouched.
      for(let i=0;i<obstacles.length+1;i++){
        let next=lift;
        for(const o of obstacles){if(base.left<o.right+8&&base.right>o.left-8&&base.top-lift<o.bottom+8&&base.bottom-lift>o.top-8)next=Math.max(next,base.bottom-o.top+8);}
        if(next===lift)break;lift=next;
      }
      if(base.top-lift<Math.max(88,innerHeight*.28)){if(!host.hidden)host.hidden=true;return;}
      host.style.setProperty('--collectives-lift',`${Math.ceil(lift)}px`);
      if(!shown){shown=true;startMotion();}
    }
    function schedule(){if(!raf&&!destroyed)raf=requestAnimationFrame(place);}
    function changeMotion(){if(reduced.matches)stopMotion();}
    const listeners=[];
    function on(target,name,fn,opts){target.addEventListener(name,fn,opts);listeners.push(()=>target.removeEventListener(name,fn,opts));}
    on(global,'resize',schedule,{passive:true});on(global,'scroll',schedule,{passive:true,capture:true});
    on(document,'focusin',schedule);on(document,'focusout',schedule);on(link,'transitionend',schedule);on(link,'pointerleave',schedule);
    on(document,'toggle',schedule,true);on(dark,'change',theme);on(reduced,'change',changeMotion);
    observer=new MutationObserver(records=>{if(records.some(record=>record.target!==host))schedule();});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','class','aria-modal','aria-expanded']});
    if(global.visualViewport){on(global.visualViewport,'resize',schedule,{passive:true});on(global.visualViewport,'scroll',schedule,{passive:true});}
    theme();
    const controller={destroy(){destroyed=true;if(raf)cancelAnimationFrame(raf);stopMotion();observer.disconnect();listeners.forEach(fn=>fn());host.remove();if(current===controller)current=null;},refresh:schedule,element:host};current=controller;
    // The official original is always the final frame. No fabricated layers.
    const assets=options.layers;
    const validLayers=assets&&['orbit','blue','mint','yellow','red'].every(k=>validArtwork(assets[k]))&&['blue','mint','yellow','red'].every(k=>Array.isArray(options.vectors?.[k])&&options.vectors[k].length===2&&options.vectors[k].every(v=>Number.isFinite(v)&&Math.abs(v)<=12));
    const layerLoad=validLayers?Promise.all(['orbit','blue','mint','yellow','red'].map(k=>new Promise(resolve=>{const x=document.createElement('img');x.alt='';x.onload=()=>resolve(x);x.onerror=()=>resolve(null);x.src=assets[k];}))).then(items=>{if(!destroyed&&items.every(Boolean))layers.append(...items);}):Promise.resolve();
    img.onload=()=>{layerLoad.finally(()=>{if(!destroyed){ready=true;schedule();}});};
    img.onerror=()=>controller.destroy();img.src=options.logo;
    return controller;
  }
  global.CollectivesAccess={mount,unmount:()=>{if(current)current.destroy();}};
})(window);
