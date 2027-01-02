const OVER=10;

export function bindCapsule(nav){
  const cap=nav.querySelector('.nav-cap');
  let drag=null;
  let last='';
  let moveTimer;
  const items=()=>[...nav.querySelectorAll(':scope > .tab')];
  const active=()=>items().find(b=>b.getAttribute('aria-current')==='true');
  const put=b=>{cap.style.left=(b.offsetLeft-OVER/2)+'px';cap.style.width=(b.offsetWidth+OVER)+'px';};
  const nearest=x=>items().reduce((best,b)=>!best||Math.abs(b.offsetLeft+b.offsetWidth/2-x)<Math.abs(best.offsetLeft+best.offsetWidth/2-x)?b:best,null);

  const place=()=>{
    if(drag&&drag.on) return;
    const b=active();
    if(!b){nav.classList.remove('cap-on','cap-ready');last='';return;}
    const key=b.offsetLeft+'|'+b.offsetWidth;
    if(!b.offsetWidth||key===last) return;
    const first=!nav.classList.contains('cap-on');
    put(b);
    last=key;
    if(first){
      nav.classList.add('cap-on');
      void nav.offsetWidth;
      nav.classList.add('cap-ready');
      return;
    }
    cap.classList.add('cap-mv');
    clearTimeout(moveTimer);
    moveTimer=setTimeout(()=>cap.classList.remove('cap-mv'),380);
  };

  const finish=commit=>{
    const d=drag;
    drag=null;
    if(!d||!d.on) return;
    nav.classList.remove('cap-drag');
    items().forEach(b=>b.classList.remove('drag-sel'));
    const pick=commit?d.pick:null;
    const cur=active();
    const end=pick||cur;
    if(end) put(end);
    else nav.classList.remove('cap-on','cap-ready');
    if(pick&&pick!==cur) pick.click();
    last='';
    setTimeout(place,450);
  };

  nav.addEventListener('pointerdown',e=>{
    if(e.button>0) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,on:false,pick:null};
  });

  nav.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x;
    const left=nav.getBoundingClientRect().left;
    if(!drag.on){
      if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(e.clientY-drag.y)) return;
      if(!nav.classList.contains('cap-on')){
        put(nearest(drag.x-left));
        nav.classList.add('cap-on');
      }
      drag.on=true;
      nav.setPointerCapture(drag.id);
      nav.classList.add('cap-drag');
    }
    const x=e.clientX-left;
    const all=items();
    const width=parseFloat(cap.style.width);
    const min=all[0].offsetLeft-OVER/2;
    const max=all[all.length-1].offsetLeft+all[all.length-1].offsetWidth+OVER/2-width;
    cap.style.left=Math.max(min,Math.min(max,x-width/2))+'px';
    const pick=nearest(x);
    if(pick!==drag.pick){
      all.forEach(b=>b.classList.toggle('drag-sel',b===pick));
      drag.pick=pick;
    }
  });

  nav.addEventListener('pointerup',()=>finish(true));
  nav.addEventListener('pointercancel',()=>finish(false));
  new ResizeObserver(()=>{last='';place();}).observe(nav);
  return place;
}
