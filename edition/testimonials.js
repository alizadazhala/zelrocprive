for(const root of document.querySelectorAll('.voices')){
 const slides=[...root.querySelectorAll('.voice')];
 const dots=[...root.querySelectorAll('[data-slide]')];
 const controls=root.querySelector('.voices-controls');
 const toggle=root.querySelector('[data-rotation]');
 const read=root.querySelector('.voices-read');
 const dialog=root.querySelector('dialog');
 const status=root.querySelector('.voices-status');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,paused=motion.matches,hover=false,timer,gesture;
 function schedule(){
  clearTimeout(timer);
  if(!toggle)return;
  toggle.dataset.paused=String(paused);
  toggle.setAttribute('aria-label',paused?'Play automatic rotation':'Pause automatic rotation');
  if(!paused&&!hover&&!gesture&&!document.hidden&&!dialog.open&&!root.matches(':focus-within')){
   timer=setTimeout(()=>select(current+1,false),12000);
  }
 }
 function select(n,manual=true){
  current=(n+slides.length)%slides.length;
  slides.forEach((slide,i)=>{
   slide.setAttribute('aria-hidden',String(i!==current));
   dots[i]?.setAttribute('aria-current',String(i===current));
  });
  if(manual){
   paused=true;
   status.textContent=`${current+1} of ${slides.length}. ${slides[current].querySelector('.voice-by').textContent}. ${slides[current].querySelector('blockquote').textContent}`;
  }
  schedule();
 }
 if(controls){
  controls.hidden=false;
  for(const button of controls.querySelectorAll('[data-move]'))button.onclick=()=>select(current+Number(button.dataset.move));
  dots.forEach((dot,i)=>dot.onclick=()=>select(i));
  toggle.onclick=()=>{
   paused=!paused;
   status.textContent=paused?'Rotation paused.':'Rotation resumes when the pointer and focus leave the carousel.';
   schedule();
  };
  root.addEventListener('keydown',e=>{
   if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1))}
  });
  root.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;schedule()}});
  root.addEventListener('pointerleave',()=>{hover=false;schedule()});
  root.addEventListener('focusin',schedule);
  root.addEventListener('focusout',()=>queueMicrotask(schedule));
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',()=>{if(motion.matches)paused=true;schedule()});
  const area=root.querySelector('.voices-body');
  area.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||!e.isPrimary||e.target.closest('button'))return;
   gesture={x:e.clientX,y:e.clientY,id:e.pointerId};area.setPointerCapture(e.pointerId);schedule();
  });
  area.addEventListener('pointercancel',()=>{gesture=null;schedule()});
  area.addEventListener('pointerup',e=>{
   if(!gesture||gesture.id!==e.pointerId)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   gesture=null;
   if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5)select(current+(dx<0?1:-1));
   else schedule();
  });
 }
 read.hidden=false;
 read.onclick=()=>{
  paused=true;
  dialog.querySelector('article').replaceChildren(slides[current].querySelector('template').content.cloneNode(true));
  dialog.showModal();dialog.scrollTop=0;schedule();
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{read.focus({preventScroll:true});schedule()});
 schedule();
}
