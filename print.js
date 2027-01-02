'use strict';
async function readFile(file){
  const res=await fetch(file,{cache:'no-cache'});
  if(!res.ok)throw Error(file);
  return res.json()
}
Promise.all([readFile('data.json'),readFile('media.json').catch(()=>({}))]).then(([{works,categories},media])=>{
const covers={"assets/cases/vesna-star.png": "assets/print/fast/vesna-star.webp", "assets/cases/ice-fire.png": "assets/print/fast/ice-fire.webp", "assets/cases/debuts-show.png": "assets/print/fast/debuts-show.webp", "assets/cases/debut-socfac24.png": "assets/print/fast/debut-socfac24.webp", "assets/cases/animation-gold.png": "assets/print/fast/animation-gold.webp", "assets/cases/debut-animation.png": "assets/print/fast/debut-animation.webp"};
for(const w of works)w.image=covers[w.image]||w.image;

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));

const root=document.documentElement;
const img=$('#sheet');
document.styleSheets[0].insertRule('[data-art]{background-image:url("'+img.src+'")}');
function icons(){
  $$('[data-art]').forEach(icon=>{
    const n=+icon.dataset.art;
    icon.setAttribute('aria-hidden','true');
    icon.style.setProperty('--pos',(n%4)*100/3+'% '+Math.floor(n/4)*100/3+'%');
  });
}
icons();
async function cursors(){
  await img.decode();
  const c=document.createElement('canvas'),s=44,u=img.naturalWidth/4;
  c.width=c.height=s;
  const ctx=c.getContext('2d');
  ctx.imageSmoothingQuality='high';
  for(let n=0;n<2;n++){
    ctx.clearRect(0,0,s,s);
    ctx.shadowColor='#08124d80';ctx.shadowOffsetY=1;ctx.shadowBlur=2;
    ctx.drawImage(img,u*n,0,u,u,0,0,s,s);
    root.style.setProperty(n?'--hand':'--arrow','url("'+c.toDataURL()+'") '+(n?'18 7':'9 8'));
  }
  ctx.clearRect(0,0,s,s);
  ctx.drawImage(img,u,0,u,u,-1,1,46,38);
  root.style.setProperty('--press','url("'+c.toDataURL()+'") 18 7');
  root.classList.add('clay');
}

const start=$('#start'), menu=$('#menu');
function toggleMenu(show){
  menu.hidden=!show;start.setAttribute('aria-expanded',show);
}
start.onclick=()=>toggleMenu(menu.hidden);
document.addEventListener('click',e=>{
  if(!start.contains(e.target))toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!menu.hidden){toggleMenu(false);start.focus()}
});
const story=$('#history details');
function openStory(){story.open=true}
$$('a[href="#history"]').forEach(a=>a.addEventListener('click',openStory));
function followHistory(){
  if(location.hash!=='#history')return;
  openStory();
  $('#history').scrollIntoView();
}
window.addEventListener('hashchange',followHistory);
followHistory();

const photo=$('#photo');
function frame(e){
  const r=photo.getBoundingClientRect();
  photo.style.setProperty('--x',100*(e.clientX-r.left)/r.width+'%');
  photo.style.setProperty('--y',100*(e.clientY-r.top)/r.height+'%');
}
function resetFrame(){
  photo.style.removeProperty('--x');
  photo.style.removeProperty('--y');
}
photo.onpointermove=e=>{if(e.pointerType==='mouse')frame(e)};
photo.onpointerleave=e=>{if(e.pointerType==='mouse')resetFrame()};

// Keep quick vertical swipes native. A deliberate hold moves the colour window.
let holdTimer,origin,dragging=false,ignoreTap=false;
function endHold(){
  clearTimeout(holdTimer);
  if(dragging){
    resetFrame();
    photo.classList.remove('dragging');
  }
  dragging=false;
  origin=null;
}
photo.addEventListener('touchstart',e=>{
  endHold();
  ignoreTap=e.touches.length!==1;
  if(ignoreTap)return;
  origin=e.touches[0];
  holdTimer=setTimeout(()=>{
    dragging=ignoreTap=true;
    photo.classList.add('dragging');
    frame(origin);
  },240);
},{passive:true});
photo.addEventListener('touchmove',e=>{
  if(!origin)return;
  const t=e.touches[0];
  if(!dragging){
    if(Math.hypot(t.clientX-origin.clientX,t.clientY-origin.clientY)>8){
      ignoreTap=true;
      endHold();
    }
    return;
  }
  if(e.cancelable)e.preventDefault();
  frame(t);
},{passive:false});
photo.addEventListener('touchend',endHold);
photo.addEventListener('touchcancel',endHold);
photo.oncontextmenu=e=>e.preventDefault();
photo.onclick=e=>{
  if(ignoreTap&&e.detail){ignoreTap=false;return}
  const show=photo.getAttribute('aria-pressed')!=='true';
  photo.setAttribute('aria-pressed',show);
  photo.setAttribute('aria-label',show?'Вернуть растр':'Показать портрет в цвете')
};
const shelf=$('#shelf'), featured=works.filter(w=>w.featured), library=$('#library'),project=$('#project');
const cats={all:'Все',...categories};
function el(tag,txt='',cls=''){
  const node=document.createElement(tag);node.textContent=txt;
  if(cls)node.className=cls;
  return node
}
function list(parent,items){
  parent.replaceChildren();
  items.forEach((w,i)=>{
    const card=el('button','','work'),sleeve=el('span','','sleeve'),cover=new Image();
    cover.alt='';cover.src=w.image;
    if(w.id==='vesna26')cover.style.objectPosition='9% 50%';
    sleeve.append(cover);
    card.append(sleeve,el('strong',w.title),el('span',w.catLabel+' · '+w.year,'meta'));
    card.onclick=()=>showProject(items,i);
    if(mediaMode(w)==='movie'){
      const wrap=el('div','','videoCard'),play=el('button','','playNow'),icon=el('i');
      play.setAttribute('aria-label','Смотреть видео — '+w.title);
      icon.dataset.art=5;play.append(icon);
      play.onclick=()=>{setupMedia(w);expandMedia()};
      wrap.append(card,play);parent.append(wrap);
    }else parent.append(card);
  });
  icons();
}
list(shelf,featured);
const portrait=new Image();
portrait.src=getComputedStyle($('.negative')).backgroundImage.slice(5,-2);
Promise.allSettled([portrait.decode(),img.decode(),document.fonts.ready,
  ...$$('#shelf img').map(cover=>cover.decode())]).then(()=>{
  window.dispatchEvent(new Event('portfolio-ready'));
});
$('#amount').textContent=works.length;
function arrows(){
  $('#prev').disabled=shelf.scrollLeft<2;
  $('#next').disabled=shelf.scrollWidth-shelf.clientWidth-shelf.scrollLeft<2;
}
shelf.addEventListener('scroll',arrows);
new ResizeObserver(arrows).observe(shelf);
function slide(direction){
  if(shelf.children.length<2)return;
  const step=shelf.children[1].offsetLeft-shelf.children[0].offsetLeft;
  shelf.scrollBy({left:step*direction,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
$('#prev').onclick=()=>slide(-1);$('#next').onclick=()=>slide(1);
for(const [id,title] of Object.entries(cats)){
  const filter=el('button',title);filter.dataset.cat=id;$('.filters').append(filter);
}
function catalog(cat){
  const items=works.filter(w=>cat==='all'||w.cat===cat);
  $('#library-title').textContent='Все работы · '+items.length;
  list($('#grid'),items);
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===cat));
  if(!library.open){maximize(library,false);library.showModal();}
  $('#library .scroll').scrollTop=0;
  $('.filters [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
}
$$('[data-cat]').forEach(b=>b.onclick=()=>{if(menu.contains(b))start.focus();catalog(b.dataset.cat)});
function showProject(items,i){
  const w=items[i];
  for(const [id,value] of Object.entries({heading:w.title,lead:w.short,path:categories[w.cat]+' / '+w.year,category:w.catLabel+' · '+w.year})){
    $('#'+id).textContent=value||'';
  }
  setupMedia(w);
  $('#open').hidden=!w.link||!!videoSource(w.link);
  if(w.link)$('#open').href=w.link;
  const desc=$('#desc');desc.replaceChildren();
  for(const [key,value] of [['Задача',w.task],['Что сделал',w.solution],['Результат',w.result],['Моя роль',w.role],['Инструменты',w.tools?.join(' · ')],['Детали',w.facts?.join(' · ')]]){
    if(value)desc.append(el('h3',key),el('p',value));
  }
  $('.turn').hidden=items.length<2;
  $('#back').onclick=()=>showProject(items,(i+items.length-1)%items.length);
  $('#forward').onclick=()=>showProject(items,(i+1)%items.length);
  if(!project.open){maximize(project,false);project.showModal()}
  $('#project .scroll').scrollTop=0;
  $('#project .close').focus({preventScroll:true});
}
$$('dialog').forEach(modal=>{
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.onclick=e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  };
});


const viewer=$('#viewer'),stage=$('.stage');
function maximize(dialog,on){
  const button=dialog.querySelector('.bar [aria-pressed]');
  dialog.classList.toggle('maximized',on);
  button.setAttribute('aria-pressed',String(on));
  button.title=on?'Вернуть размер':'Развернуть окно';
  button.setAttribute('aria-label',button.title);
}
for(const dialog of [library,project]){
  dialog.querySelector('.bar [aria-pressed]').onclick=()=>maximize(dialog,!dialog.classList.contains('maximized'));
}
function videoSource(link){
  if(!link)return null;
  let u;
  try{u=new URL(link)}catch{return null}
  if(u.protocol!=='https:')return null;
  const host=u.hostname.replace(/^(www|m)\./,''),path=u.pathname;
  if(['youtube.com','youtu.be','youtube-nocookie.com'].includes(host)){
    const id=host==='youtu.be'?path.slice(1):u.searchParams.get('v')||path.split('/')[2];
    if(/^[\w-]{11}$/.test(id))return {src:'https://www.youtube-nocookie.com/embed/'+id};
  }
  if(['vk.com','vkvideo.ru','vk.ru'].includes(host)){
    const m=path.match(/^\/video(-?\d+)_(\d+)$/);
    const oid=m?m[1]:u.searchParams.get('oid'), id=m?m[2]:u.searchParams.get('id');
    if(!/^-?\d+$/.test(oid)||!/^\d+$/.test(id))return null;
    const playerURL=new URL('/video_ext.php',host==='vkvideo.ru'?'https://vkvideo.ru':'https://vk.com');
    const query=new URLSearchParams({oid,id});
    const hash=u.searchParams.get('hash');
    if(hash&&/^[a-f0-9]+$/i.test(hash))query.set('hash',hash);
    playerURL.search=query+'&hd=2&autoplay=1&js_api=1';
    return {src:playerURL.href,vk:true};
  }
  if(/\.(mp4|webm|m4v)$/i.test(path)||host.endsWith('.downloader.disk.yandex.ru')||host==='downloader.disk.yandex.ru')return {src:u.href,native:true};
  if(['disk.yandex.ru','disk.yandex.com','yadi.sk'].includes(host))return {link:u.href};
  return null;
}
let currentWork,frames=[],page=0,mode='photo',player;
function mediaMode(w){
  const cfg=media[w.id]||{};
  if(cfg.screen)return 'screen';
  if(cfg.gallery?.length&&!cfg.video)return 'photo';
  const video=videoSource(cfg.video||w.link);
  if(video?.src)return 'movie';
  return video?.link?'disk':'photo';
}
function setupMedia(w){
  currentWork=w;
  const cfg=media[w.id]||{};
  frames=[w.image,...(cfg.gallery||[])];page=0;
  player=videoSource(cfg.video||w.link);
  mode=mediaMode(w);
  if(mode!=='photo')frames.length=1;
  $('#preview').classList.toggle('gallery',frames.length>1);
  $('#expand').textContent=({screen:'Раскрыть страницу ↓',movie:'Смотреть видео',disk:'Открыть на Диске ↗',photo:frames.length>1?'Открыть галерею':'Увеличить'})[mode];
  $('#preview').setAttribute('aria-label',$('#expand').textContent);
  $('#preview').classList.toggle('hasVideo',mode==='movie');
  updateSlide();
}
for(const pager of $$('.pager')){
  const left=el('button'),right=el('button'),counter=el('span');
  for(const button of [left,right]){
    const arrow=el('i');
    arrow.dataset.art=10;
    button.append(arrow);
  }
  left.setAttribute('aria-label','Предыдущий кадр');right.setAttribute('aria-label','Следующий кадр');
  counter.setAttribute('aria-live','polite');
  left.onclick=()=>stepFrame(-1);right.onclick=()=>stepFrame(1);
  pager.append(left,counter,right);
}
icons();
function stepFrame(by){
  page=(page+by+frames.length)%frames.length;
  updateSlide();
  if(viewer.open)showFrame();
}
// A fresh node for every request prevents old pixels and late responses
// from becoming visible after rapid navigation.
function loadPicture(box,src){
  const pic=new Image();
  pic.alt=currentWork.title;
  pic.decoding='async';
  if(box===stage)stage.replaceChildren(pic);
  else{pic.id='image';$('#image').replaceWith(pic)}
  box.setAttribute('aria-busy','true');
  const notice=el('span','','loading');
  notice.setAttribute('role','status');
  notice.setAttribute('aria-label','Загружаем изображение');
  box.querySelector('.loading')?.remove();
  box.append(notice);
  const slow=setTimeout(()=>{
    if(notice.isConnected)notice.textContent='Лепим быстрее…';
  },2200);
  pic.src=src;
  pic.decode().then(()=>{
    if(!pic.isConnected)return;
    notice.remove();
    box.setAttribute('aria-busy','false');
  }).catch(()=>{
    if(!pic.isConnected)return;
    box.setAttribute('aria-busy','false');
    box.classList.add('failed');
    notice.classList.add('retry');
    notice.removeAttribute('aria-label');
    notice.textContent='Не загрузилось. Повторить';
    if(box===stage){
      const retry=el('button',notice.textContent);
      retry.onclick=()=>{
        if(mode==='photo'&&project.open)updateSlide();
        loadPicture(box,src);
      };
      notice.replaceChildren(retry);
    }
  }).finally(()=>clearTimeout(slow));
  box.classList.remove('failed');
}
function updateSlide(){
  loadPicture($('#preview'),frames[page]);
  $$('.pager').forEach(p=>{
    p.hidden=frames.length<2;
    p.querySelector('span').textContent=(page+1)+' / '+frames.length;
  });
}
function showFrame(){
  stage.replaceChildren();
  stage.className='stage '+mode;
  stage.removeAttribute('aria-busy');
  $('#viewerTitle').textContent=currentWork.title;
  $('#zoom').hidden=mode==='movie';
  zoomLabel(false);
  const src=mode==='movie'?(media[currentWork.id]?.video||currentWork.link):currentWork.link;
  $('#source').hidden=!src||mode==='photo';
  if(src)$('#source').href=src;
  $('#source').textContent=mode==='screen'?'Перейти на сайт ↗':player?.vk?'VK Видео ↗':'Открыть видео отдельно ↗';
  if(mode==='movie'){
    const node=el(player.native?'video':'iframe');
    node.title=currentWork.title;
    if(player.native){node.controls=true;node.playsInline=true;node.preload='metadata'}
    else{node.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';node.allowFullscreen=true;node.referrerPolicy='strict-origin-when-cross-origin'}
    node.src=player.src;stage.append(node);
  }else{
    loadPicture(stage,mode==='screen'?media[currentWork.id].screen:frames[page]);
  }
  stage.scrollTo(0,0);
}
function expandMedia(){
  if(mode==='disk'){window.open(player.link,'_blank','noopener');return}
  showFrame();viewer.showModal();
  stage.tabIndex=0;stage.focus({preventScroll:true});
}
$('#preview').onclick=()=>$('#preview').classList.contains('failed')?updateSlide():expandMedia();
$('#expand').onclick=expandMedia;
function zoomLabel(expanded){
  const btn=$('#zoom');
  btn.title=btn.textContent=expanded?'Уместить':'Увеличить';
  btn.setAttribute('aria-label',btn.title);
  btn.setAttribute('aria-pressed',String(expanded));
}
$('#zoom').onclick=()=>{
  const level=stage.scrollTop/(stage.scrollHeight||1);
  const expanded=stage.classList.toggle('zoomed');
  zoomLabel(expanded);
  stage.scrollTo((stage.scrollWidth-stage.clientWidth)/2,stage.scrollHeight*level);
};
const fullButton=$('#full');
function fullState(on){
  viewer.classList.toggle('screenMode',on);
  fullButton.setAttribute('aria-pressed',String(on));
  fullButton.title=on?'Выйти из полноэкранного режима':'Развернуть на весь экран';
  fullButton.setAttribute('aria-label',fullButton.title);
}
document.addEventListener('fullscreenchange',()=>fullState(document.fullscreenElement===root));
fullButton.onclick=async()=>{
  if(document.fullscreenElement===root){await document.exitFullscreen();return}
  if(viewer.classList.contains('screenMode')){fullState(false);return}
  try{await root.requestFullscreen()}catch{fullState(true)}
};
viewer.addEventListener('close',()=>{
  stage.replaceChildren();
  if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
  fullState(false);
});
document.addEventListener('keydown',e=>{
  if((!project.open&&!viewer.open)||frames.length<2||stage.classList.contains('zoomed')&&viewer.open)return;
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();stepFrame(e.key==='ArrowRight'?1:-1)}
});
let gesture=null;
stage.addEventListener('touchstart',e=>{gesture=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{
  if(!gesture||mode!=='photo'||stage.classList.contains('zoomed')||frames.length<2)return;
  const dx=e.changedTouches[0].clientX-gesture.clientX,dy=e.changedTouches[0].clientY-gesture.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)stepFrame(dx>0?-1:1);
  gesture=null;
},{passive:true});


// Browser-owned scrollbars can replace a custom pointer. Leave scrolling,
// keyboard and touch on the real scroll areas, and mirror only the tracks.
function addTrack(box,across=false){
  const main=box===root;
  const rail=el('div','','rail'+(main?' page':'')+(across?' across':''));
  const grip=el('span');
  rail.setAttribute('aria-hidden','true');
  rail.append(grip);
  rail.scrollArea=box;
  (main?document.body:box.parentElement).append(rail);
  const position=across?'scrollLeft':'scrollTop',axis=across?'clientX':'clientY';
  const size=across?'width':'height';
  let range=0,travel=0,drag=null;
  function paint(){
    if(!rail.hidden)grip.style.transform='translate'+(across?'X':'Y')+'('+box[position]*travel/range+'px)';
  }
  function measure(){
    const visible=across?box.clientWidth:box.clientHeight;
    const total=across?box.scrollWidth:box.scrollHeight;
    range=total-visible;
    rail.hidden=range<=0||!visible;
    if(rail.hidden)return;
    const length=visible-(box===stage?12:0);
    if(!main){
      rail.style.top=box.offsetTop+(across?box.clientHeight-9:0)+'px';
      if(across)rail.style.left=box.offsetLeft+'px';
      rail.style[size]=length+'px';
    }
    const thumb=Math.min(length,Math.max(32,length*visible/total));
    travel=length-thumb;
    grip.style[size]=thumb+'px';
    paint();
  }
  function move(e){
    if(drag===null||!travel)return;
    const pos=e[axis]-rail.getBoundingClientRect()[across?'left':'top']-drag;
    box.scrollTo({[across?'left':'top']:range*pos/travel,behavior:'instant'});
  }
  rail.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();
    rail.setPointerCapture(e.pointerId);
    drag=e.target===grip?e[axis]-grip.getBoundingClientRect()[across?'left':'top']:grip.getBoundingClientRect()[size]/2;
    box.classList.add('dragScroll');
    move(e);
  };
  rail.onpointermove=move;
  rail.onlostpointercapture=()=>{drag=null;box.classList.remove('dragScroll')};
  if(!main)rail.addEventListener('wheel',e=>{
    if(e.ctrlKey)return;
    e.preventDefault();
    const delta=across?(e.deltaX||e.deltaY):e.deltaY;
    box[position]+=delta*(e.deltaMode===1?16:1);
  },{passive:false});
  (main?document:box).addEventListener('scroll',paint,{passive:true});
  const resize=new ResizeObserver(measure);
  if(main)resize.observe(document.body);
  else{
    const watch=()=>{
      resize.disconnect();
      resize.observe(box);
      resize.observe(box.parentElement);
      for(const child of box.children)resize.observe(child);
      measure();
    };
    new MutationObserver(watch).observe(box,{childList:true});
    watch();
  }
  window.addEventListener('resize',measure);
  measure();
}
cursors().then(()=>{
  if(!CSS.supports('scrollbar-width','none'))return;
  const fine=matchMedia('(pointer:fine) and (forced-colors:none)');
  function enableTracks(){
    if(!fine.matches)return;
    fine.removeEventListener('change',enableTracks);
    for(const area of [root,...$$('.scroll'),stage])addTrack(area);
    for(const area of [shelf,$('.filters'),stage])addTrack(area,true);
  }
  fine.addEventListener('change',enableTracks);
  enableTracks();
}).catch(()=>root.classList.remove('clay'));

// Middle-click to latch, or hold and drag. Keep links and form controls native.
let stopPan=null;
document.addEventListener('mousedown',e=>{
  if(stopPan){stopPan();if(e.button===1)e.preventDefault();return}
  if(e.button!==1||!root.classList.contains('clay')||
     e.target.closest('a,input,textarea,select,video,[contenteditable]'))return;
  const dialog=e.target.closest('dialog');
  const box=e.target.closest('.rail')?.scrollArea||e.target.closest('.scroll,.stage,#shelf,.filters')||
    (dialog?dialog.querySelector('.scroll,.stage'):root);
  if(!box||(!dialog&&$('dialog[open]')))return;
  const horizontal=box.scrollWidth>box.clientWidth&&box.scrollHeight<=box.clientHeight;
  if(!horizontal&&box.scrollHeight<=box.clientHeight)return;
  e.preventDefault();
  const marker=el('span','','panPoint'+(horizontal?' horizontal':''));
  marker.style.left=e.clientX+'px';marker.style.top=e.clientY+'px';
  for(let n=0;n<2;n++){const arrow=el('i');arrow.dataset.art=10;marker.append(arrow)}
  (dialog||document.body).append(marker);icons();
  box.classList.add('dragScroll');
  const controller=new AbortController(),options={signal:controller.signal};
  let speed=0,last=performance.now(),raf,dragged=false;
  function tick(now){
    const step=speed*Math.min(40,now-last);
    if(step)box.scrollBy({top:horizontal?0:step,left:horizontal?step:0,behavior:'instant'});
    last=now;raf=requestAnimationFrame(tick);
  }
  stopPan=()=>{
    controller.abort();cancelAnimationFrame(raf);marker.remove();
    box.classList.remove('dragScroll');stopPan=null;
  };
  window.addEventListener('mousemove',move=>{
    const d=horizontal?move.clientX-e.clientX:move.clientY-e.clientY;
    speed=Math.sign(d)*Math.min(2,Math.max(0,Math.abs(d)-10)/190);
    if(speed)dragged=true;
  },options);
  window.addEventListener('mouseup',up=>{if(up.button===1&&dragged)stopPan()},options);
  window.addEventListener('keydown',key=>{
    if(key.key==='Escape'){key.preventDefault();key.stopPropagation()}
    stopPan();
  },{...options,capture:true});
  for(const name of ['blur','wheel','resize'])window.addEventListener(name,stopPan,options);
  dialog?.addEventListener('close',stopPan,options);
  raf=requestAnimationFrame(tick);
});

// Populate the media cache gradually. Skip speculative traffic on slow connections.
async function warmMedia(){
  if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
  await navigator.serviceWorker.register('./media-cache.js');
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)await new Promise(resolve=>
    navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
  const connection=navigator.connection;
  if(connection?.saveData||/2g|3g/.test(connection?.effectiveType))return;
  const cached=await caches.open('marat-portfolio-media-v1');
  const present=new Set((await cached.keys()).map(r=>r.url.split('?')[0]));
  const queue=new Set([portrait.src,img.src,...$$('.portfolioIcon,link[rel=icon]').map(e=>e.src||e.href),
    ...performance.getEntriesByType('resource').map(e=>e.name).filter(url=>/\.(woff2|ttf)$/.test(url)),
    ...works.map(w=>w.image),
    ...Object.values(media).flatMap(m=>m.gallery||[]),
    ...Object.values(media).map(m=>m.screen).filter(Boolean)]);
  for(const src of queue){
    if(document.hidden||connection?.saveData)break;
    const url=new URL(src,document.baseURI);
    if(url.origin!==location.origin||present.has(url.href))continue;
    await fetch(url,{priority:'low'}).then(r=>r.body?.cancel()).catch(()=>{});
  }
}
window.addEventListener('portfolio-ready',()=>warmMedia().catch(()=>{}),{once:true});

}).catch(e=>{window.dispatchEvent(new Event('portfolio-error'));document.querySelector('#loadError').hidden=false;console.error(e)});
(function(){ const doc=document;

  var ownerBtn = doc.getElementById('ownerPanelBtn');
  var ownerLabel = doc.getElementById('ownerPanelLabel');
  var OWNER_TOKEN_KEY = 'portfolio_admin_token';
  var OWNER_LOGIN = 'maratizna';
  var OWNER_REPO = 'maratizna/portfolio';
  function setOwnerVisible(show, label) {
    if (!ownerBtn) return;
    ownerBtn.hidden = !show;
    if (label && ownerLabel) ownerLabel.textContent = label;
  }
  function ownerHint() {
    var raw = String(window.location.search || '') + String(window.location.hash || '');
    return /(?:^|[?&#])owner(?:=1)?(?:$|[&#])/.test(raw);
  }
  function checkOwner() {
    var token = '';
    try { token = localStorage.getItem(OWNER_TOKEN_KEY) || ''; } catch (e) {}
    if (!token) {
      setOwnerVisible(ownerHint(), 'Войти как владелец');
      return;
    }
    setOwnerVisible(false);
    var headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
    fetch('https://api.github.com/user', { headers: headers, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('auth'); return r.json(); })
      .then(function (user) {
        if (!user || user.login !== OWNER_LOGIN) throw new Error('owner');
        return fetch('https://api.github.com/repos/' + OWNER_REPO, { headers: headers, cache: 'no-store' });
      })
      .then(function (r) { if (!r.ok) throw new Error('repo'); return r.json(); })
      .then(function (repo) {
        var canWrite = !!(repo && repo.permissions && (repo.permissions.push || repo.permissions.admin));
        if (canWrite) setOwnerVisible(true, 'Панель управления');
        else setOwnerVisible(false);
      })
      .catch(function () { setOwnerVisible(false); });
  }
  checkOwner();
  window.addEventListener('storage', function (e) {
    if (e.key === OWNER_TOKEN_KEY) checkOwner();
  });
  window.addEventListener('hashchange', function () {
    if (ownerHint()) checkOwner();
  });
})();
