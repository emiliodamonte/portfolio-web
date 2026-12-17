const es=document.documentElement.lang==='es';
const localeLinks=[...document.querySelectorAll('[data-language]')];
function setFragments(){
  for(const a of localeLinks){
    a.hash=location.hash;
    a.search=location.search;
  }
}
setFragments();
addEventListener('hashchange',setFragments);
for(const a of localeLinks){
  a.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    try {localStorage.setItem('ed.locale',a.dataset.language)}catch{}
    if(a.hasAttribute('aria-current') && !document.querySelector('.errorPage'))event.preventDefault();
  })
}
const ui=es?{
  series:['Mundial','Sabores','Rituales'],join:'Unir placas',split:'Separar placas',
  fit:'Ajustar',zoom:'Ampliar',copied:'Copiado',selected:'Email seleccionado',copy:'Copiar email',
  loading:'Cargando…',replay:'Volver a ver'
}:{
  series:['World Cup','White & dark','Daily rituals'],join:'Join frames',split:'Separate frames',
  fit:'Fit image',zoom:'Zoom in',copied:'Copied',selected:'Email selected',copy:'Copy email',
  loading:'Loading…',replay:'Replay film'
};
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const all = (selector, parent=document) => Array.from(parent.querySelectorAll(selector));
const bill=document.querySelector('.bill');
const dialog = document.querySelector('dialog');

function bindSteps(container, surface, move) {
  for (const button of all('[data-step]',container)) {
    button.onclick = () => move(Number(button.dataset.step));
  }
  container.addEventListener('keydown', e => {
    if(surface.classList.contains('large') && e.target===surface || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      move(e.key==='ArrowLeft' ? -1 : 1);
    }
  });
  let start, swiped = false;
  surface.addEventListener('pointerdown', e => {
    swiped = false;
    start = !surface.classList.contains("large") && e.isPrimary && e.button===0 ? e : null;
  });
  surface.addEventListener('pointercancel',()=>start=null);
  surface.addEventListener('pointerup', e => {
    if(!start || e.pointerId!==start.pointerId) return;
    const dx=e.clientX-start.clientX, dy=e.clientY-start.clientY;
    start = null;
    if(Math.abs(dx)>45 && Math.abs(dx)>1.4*Math.abs(dy)) {
      swiped=true;
      move(dx>0 ? -1 : 1);
    }
  });
  surface.addEventListener('click',e=>{if(swiped && e.detail) e.preventDefault()},true);
}
if(bill){
  const strip=bill.querySelector('.posters'),cards=all('.zoom',strip);
  const phone=matchMedia('(max-width:700px)');
  let index=0;
  function setGroup(delta=0){
    const size=phone.matches?1:3;
    const at=Math.floor(index/size)*size;
    const retain=strip.contains(document.activeElement);
    index=(at+delta*size+cards.length)%cards.length;
    cards.forEach((a,i)=>{
      a.hidden=i<index||i>=index+size;
      if(!a.hidden && delta && motion.matches){
        a.animate([{opacity:.15, transform:'translateX('+delta*10+'px)'},{opacity:1,transform:'none'}],
        {duration:360,delay:(i-index)*50,fill:'backwards',easing:'cubic-bezier(.18,.7,.22,1)'});
      }
    });
    if(retain)cards[index].focus({preventScroll:true});
    bill.querySelector('.series').textContent=ui.series[Math.floor(index/3)];
    bill.querySelector('.count').textContent='0'+(index/size+1)+' / 0'+(cards.length/size);
  }
  bindSteps(bill,strip,setGroup);
  phone.addEventListener('change',()=>setGroup());
  setGroup();
}
const mobileLayout=matchMedia('(max-width:700px)');
for (const rail of all('.rail')){
  const line=rail.querySelector('.sequence');
  const frames=Array.from(line.children);
  let frame=0;
  function advance(amount=0){
    const focus=line.contains(document.activeElement);
    frame=(frame+frames.length+amount)%frames.length;
    frames.forEach((el,i)=>el.hidden=mobileLayout.matches && i!==frame);
    rail.querySelector('.count').textContent=(frame+1)+' / '+frames.length;
    if(focus && mobileLayout.matches)(frames[frame].matches('a')?frames[frame]:frames[frame].querySelector('a')).focus({preventScroll:true});
    if(amount && motion.matches && mobileLayout.matches)
      frames[frame].animate([{opacity:.5,transform:'translateX('+amount*15+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  }
  bindSteps(rail,line,amount=>{if(mobileLayout.matches)advance(amount)});
  mobileLayout.addEventListener('change',()=>advance());
  advance();
}
const tabs=all('.pick button');
function preview(tab){
  if(tab.getAttribute('aria-pressed')==='true')return;
  for (const button of tabs) {
    const on=button===tab;
    button.setAttribute('aria-pressed',on);
    const sheet=document.getElementById(button.getAttribute('aria-controls'));
    sheet.hidden=!on;
    if(on && motion.matches)sheet.animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});
  }
}
tabs.forEach((button,i)=>{
  button.onclick=()=>preview(button);
  button.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
      e.preventDefault();
      const target=tabs[(i+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)+tabs.length)%tabs.length];
      target.focus();
      preview(target);
    }
  });
});
const join=document.querySelector('.join');
if(join){
  join.hidden=false;
  join.onclick=()=>{
    const split=document.querySelector('.duo').classList.toggle('apart');
    join.setAttribute('aria-pressed',split);
    join.textContent=split?ui.join:ui.split;
  };
}
if(dialog){
  let pieces=all('.zoom');const viewer=dialog.querySelector('.viewer');
  let active=0;
  const scale=dialog.querySelector('.scale');
  function magnify(large){
    viewer.classList.toggle('large',large);
    scale.setAttribute('aria-pressed',large);
    scale.textContent=large?ui.fit:ui.zoom;
    viewer.scrollTo(0,0);
  }
  scale.onclick=()=>magnify(!viewer.classList.contains('large'));
  let drag=null,moved=false;
  viewer.addEventListener('pointerdown',e=>{
    moved=false;
    if(!viewer.classList.contains('large')||e.pointerType!=='mouse'||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,left:viewer.scrollLeft,top:viewer.scrollTop};
  });
  viewer.addEventListener('pointermove',e=>{
    if(!drag||!e.buttons)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>5){
      moved=true;
      viewer.setPointerCapture(e.pointerId);
      viewer.scrollTo(drag.left-dx,drag.top-dy);
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])viewer.addEventListener(type,()=>drag=null);
  viewer.onclick=e=>{
    if(moved || e.defaultPrevented || e.target.tagName!=='IMG')return;
    const box=viewer.getBoundingClientRect(),img=e.target;
    const ratio=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight);
    const x=(e.clientX-box.left-box.width/2)/(img.naturalWidth*ratio)+.5;
    const y=(e.clientY-box.top-box.height/2)/(img.naturalHeight*ratio)+.5;
    scale.click();
    if(viewer.classList.contains('large'))viewer.scrollTo(x*img.clientWidth-box.width/2,y*img.clientHeight-box.height/2);
  };
  function show(index){
    active=(index+pieces.length)%pieces.length;
    const link=pieces[active], image=new Image();
    image.alt=link.querySelector('img').alt;
    image.src=link.href;
    image.draggable=false;
    magnify(false);
    viewer.replaceChildren(image);
    image.onload=()=>{
      viewer.style.setProperty('--full',image.naturalWidth+'px');
      viewer.classList.toggle('panorama',image.naturalWidth>image.naturalHeight*3);
    };
    dialog.querySelector('.description').textContent=image.alt;
    dialog.querySelector('.count').textContent=(active+1)+' / '+pieces.length;
    if(motion.matches)image.animate({opacity:[.3,1]},220);
  }
  pieces.forEach((link,index)=>link.addEventListener('click',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    pieces=all('.zoom').filter(a=>!a.closest('.look[hidden]'));
    show(pieces.indexOf(link));
    dialog.showModal();
  }));
  const expand=document.querySelector('.expand');
  if(expand){
    expand.hidden=false;
    expand.onclick=()=>{
      expand.closest('figure').querySelector('.zoom').click();
      magnify(true);
      viewer.focus();
    };
  }
  dialog.querySelector('.close').onclick=()=>dialog.close();
  bindSteps(dialog,viewer,d=>show(active+d));
}
const copy=document.querySelector('#copy');
if(navigator.clipboard && copy){
  copy.hidden=false;
  let timer;
  copy.onclick=async()=>{
    const addr=document.querySelector('.email').href.slice(7);
    try{
      await navigator.clipboard.writeText(addr);
      copy.textContent=ui.copied;
    }catch{
      const selection=window.getSelection();
      const range=new Range();
      range.selectNodeContents(document.querySelector('.email').firstChild);
      selection.removeAllRanges(); selection.addRange(range);
      copy.textContent=ui.selected;
    }
    clearTimeout(timer);
    timer=setTimeout(()=>copy.textContent=ui.copy,2200);
  };
}
const player=document.querySelector('.screen video');
if(player){
  const cover=document.querySelector('.cover'),scenes=document.querySelector('.scenes');
  const cueButtons=all('button',scenes);
  const failure=document.querySelector('.film-error');
  cover.hidden=false;
  scenes.hidden=false;
  player.controls=false;
  let cue=null;
  function fail(){
    cover.hidden=true;
    player.controls=true;
    failure.hidden=false;
    scenes.hidden=true;
  }
  function start(time){
    cover.querySelector('span').lastChild.textContent=ui.loading;
    cue=time;
    if(player.readyState>0){
      player.currentTime=time;
      cue=null;
    }
    player.play().catch(error=>{
      if(error.name==='NotAllowedError'){
        player.controls=true;
        cover.hidden=true;
      }else if(error.name!=='AbortError')fail();
    });
  }
  cover.onclick=()=>start(0);
  for(const button of cueButtons)button.onclick=()=>start(Number(button.dataset.time));
  player.onloadedmetadata=()=>{
    if(cue!==null){player.currentTime=cue;cue=null}
  };
  player.onplaying=()=>{
    const focus=document.activeElement===cover;
    player.controls=true;
    cover.hidden=true;
    if(focus)player.focus({preventScroll:true});
  };
  player.ontimeupdate=()=>{
    const i=player.currentTime>=20?2:player.currentTime>=8.4?1:0;
    cueButtons.forEach((button,j)=>{
      if(i===j)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    });
  };
  player.onended=()=>{
    const focus=document.activeElement===player;
    player.controls=false;
    cover.querySelector('span').lastChild.textContent=ui.replay;
    cover.hidden=false;
    cueButtons.forEach(b=>b.removeAttribute('aria-current'));
    if(focus)cover.focus({preventScroll:true});
  };
  player.onerror=fail;
  player.querySelector('source').onerror=fail;
}

