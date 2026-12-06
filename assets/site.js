(()=>{
  const d=document,b=d.body,btn=d.querySelector('.menu-btn'),menu=d.querySelector('.menu'),main=d.querySelector('main'),footer=d.querySelector('footer'),brand=d.querySelector('.brand'),skip=d.querySelector('.skip'),head=d.querySelector('.site-head');
  if(!btn||!menu)return;
  menu.setAttribute('aria-hidden','true');
  menu.setAttribute('inert','');
  const links=[...menu.querySelectorAll('a')];
  const close=()=>{
    btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','メニューを開く');
    menu.classList.remove('open');menu.setAttribute('aria-hidden','true');menu.setAttribute('inert','');
    main?.removeAttribute('inert');footer?.removeAttribute('inert');skip?.removeAttribute('inert');brand?.removeAttribute('tabindex');
    b.style.overflow='';btn.focus();
  };
  const open=()=>{
    btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-label','メニューを閉じる');
    menu.classList.add('open');menu.removeAttribute('aria-hidden');menu.removeAttribute('inert');
    main?.setAttribute('inert','');footer?.setAttribute('inert','');skip?.setAttribute('inert','');brand?.setAttribute('tabindex','-1');
    b.style.overflow='hidden';links[0]?.focus();
  };
  btn.addEventListener('click',()=>btn.getAttribute('aria-expanded')==='true'?close():open());
  const menuKeys=e=>{
    if(btn.getAttribute('aria-expanded')!=='true')return;
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key!=='Tab')return;
    const focusables=[btn,...links.filter(x=>!x.hasAttribute('disabled'))];
    const first=focusables[0],last=focusables[focusables.length-1];
    if(e.shiftKey&&d.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&d.activeElement===last){e.preventDefault();first.focus()}
  };
  btn.addEventListener('keydown',menuKeys);menu.addEventListener('keydown',menuKeys);
  links.forEach(a=>a.addEventListener('click',close));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('reveal-pending');e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
    d.querySelectorAll('.reveal').forEach(e=>{e.classList.add('reveal-pending');io.observe(e)});
  }
  let seen=true;
  if(b.dataset.kicker==='HOME'&&!reduce&&innerWidth>760){
    try{seen=!!sessionStorage.getItem('buddha-opened')}catch{}
  }
  if(!seen){
    const o=d.createElement('div');
    o.className='opening';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','オープニング');
    o.innerHTML='<button type="button" aria-label="オープニングをスキップ">SKIP</button><p>なぜ、人は苦しむのか。</p><span>2500 YEARS / ONE QUESTION</span>';
    const previous=d.activeElement,covered=[head,main,footer,skip].filter(x=>x&&!x.hasAttribute('inert'));
    covered.forEach(x=>x.setAttribute('inert',''));b.append(o);b.style.overflow='hidden';
    const skipButton=o.querySelector('button');skipButton.focus();
    let finished=false,timer,phase;
    const done=()=>{
      if(finished)return;finished=true;clearTimeout(timer);clearTimeout(phase);
      covered.forEach(x=>x.removeAttribute('inert'));b.style.overflow='';
      try{sessionStorage.setItem('buddha-opened','1')}catch{}
      o.classList.add('leave');o.removeAttribute('aria-modal');o.setAttribute('inert','');
      if(previous&&previous!==b&&previous.isConnected)previous.focus();else btn.focus();
      setTimeout(()=>o.remove(),450);
    };
    skipButton.addEventListener('click',done);
    o.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();done()}else if(e.key==='Tab'){e.preventDefault();skipButton.focus()}});
    phase=setTimeout(()=>o.classList.add('phase2'),900);timer=setTimeout(done,2500);
  }
})();

(function(){
  const root=document.querySelector('#timeline2500');
  if(!root)return;
  const rail=root.querySelector('.timeline-rail');
  const cards=[...root.querySelectorAll('.timeline-card')];
  const filters=[...root.querySelectorAll('.timeline-filter')];
  const progress=root.querySelector('.timeline-progress span');
  const updateProgress=()=>{
    const max=rail.scrollWidth-rail.clientWidth;
    const ratio=max>0?rail.scrollLeft/max:1;
    progress.style.width=Math.max(0,Math.min(1,ratio))*100+'%';
  };
  filters.forEach(btn=>btn.addEventListener('click',()=>{
    const era=btn.dataset.era;
    filters.forEach(x=>{const on=x===btn;x.classList.toggle('is-active',on);x.setAttribute('aria-pressed',String(on));});
    cards.forEach(card=>{card.hidden=era!=='all'&&card.dataset.era!==era;});
    rail.scrollTo({left:0,behavior:'smooth'});
    requestAnimationFrame(updateProgress);
  }));
  rail.addEventListener('scroll',updateProgress,{passive:true});
  window.addEventListener('resize',updateProgress,{passive:true});
  updateProgress();
})();
