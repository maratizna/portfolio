'use strict';
async function readFile(file){
  const res=await fetch(file,{cache:'no-cache'});
  if(!res.ok)throw Error(file);
  return res.json()
}
Promise.all([readFile('data.json'),readFile('media.json').catch(()=>({}))]).then(([{works,categories},media])=>{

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
cursors().catch(()=>root.classList.remove("clay"));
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
const photo=$('#photo');
function frame(e){
  const r=photo.getBoundingClientRect();
  photo.style.setProperty('--x',100*(e.clientX-r.left)/r.width+'%');
  photo.style.setProperty('--y',100*(e.clientY-r.top)/r.height+'%');
}
photo.onpointermove=e=>{if(e.pointerType==='mouse')frame(e)};
photo.onpointerleave=()=>{photo.style.removeProperty('--x');photo.style.removeProperty('--y')};
photo.onclick=()=>{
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
    if(media[w.id]?.video){
      const wrap=el('div','','videoCard'),play=el('button','','playNow'),icon=el('i');
      if(w.id==='concert24')wrap.classList.add('centerPlay');
      play.setAttribute('aria-label','Смотреть видео — '+w.title);
      icon.dataset.art=5;play.append(icon);
      play.onclick=()=>{setupMedia(w);expandMedia()};
      wrap.append(card,play);parent.append(wrap);
    }else parent.append(card);
  });
  icons();
}
list(shelf,featured);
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
  if(!library.open){maximize(false);library.showModal();}
  $('#library .scroll').scrollTop=0;
  $('.filters [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
}
$$('[data-cat]').forEach(b=>b.onclick=()=>{if(menu.contains(b))start.focus();catalog(b.dataset.cat)});
function showProject(items,i){
  const w=items[i];
  for(const [id,value] of Object.entries({heading:w.title,lead:w.short,caption:w.imageNote,path:categories[w.cat]+' / '+w.year,category:w.catLabel+' · '+w.year})){
    $('#'+id).textContent=value||'';
  }
  setupMedia(w);
  $('#open').hidden=!w.link;
  if(w.link)$('#open').href=w.link;
  const desc=$('#desc');desc.replaceChildren();
  for(const [key,value] of [['Задача',w.task],['Что сделал',w.solution],['Результат',w.result],['Моя роль',w.role],['Инструменты',w.tools?.join(' · ')],['Детали',w.facts?.join(' · ')]]){
    if(value)desc.append(el('h3',key),el('p',value));
  }
  $('.turn').hidden=items.length<2;
  $('#back').onclick=()=>showProject(items,(i+items.length-1)%items.length);
  $('#forward').onclick=()=>showProject(items,(i+1)%items.length);
  if(!project.open)project.showModal();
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


const maxButton=$('#max'),viewer=$('#viewer'),stage=$('.stage');
function maximize(on){
  library.classList.toggle('maximized',on);
  maxButton.setAttribute('aria-pressed',String(on));
  maxButton.title=on?'Вернуть размер':'Развернуть окно';
  maxButton.setAttribute('aria-label',maxButton.title);
}
maxButton.onclick=()=>maximize(!library.classList.contains('maximized'));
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
function setupMedia(w){
  currentWork=w;
  const cfg=media[w.id]||{};
  frames=[w.image,...(cfg.gallery||[])];page=0;
  player=videoSource(cfg.video||w.link);
  mode=cfg.screen?'screen':player?.src?'movie':player?.link?'disk':'photo';
  $('#expand').textContent=({screen:'Раскрыть страницу ↓',movie:'Смотреть видео',disk:'Открыть на Диске ↗',photo:frames.length>1?'Открыть галерею':'Увеличить'})[mode];
  $('#preview').setAttribute('aria-label',$('#expand').textContent);
  $('#preview').classList.toggle('hasVideo',mode==='movie');
  $('#preview').classList.toggle('centerPlay',w.id==='concert24');
  $('#open').textContent=mode==='movie'&&w.link?.includes('vkvideo.ru')?'Открыть в VK Видео ↗':'Открыть проект ↗';
  updateSlide();
}
for(const pager of $$('.pager')){
  const left=el('button','←'),right=el('button','→'),counter=el('span');
  left.setAttribute('aria-label','Предыдущий кадр');right.setAttribute('aria-label','Следующий кадр');
  counter.setAttribute('aria-live','polite');
  left.onclick=()=>stepFrame(-1);right.onclick=()=>stepFrame(1);
  pager.append(left,counter,right);
}
function stepFrame(by){
  page=(page+by+frames.length)%frames.length;
  updateSlide();
  if(viewer.open)showFrame();
}
function updateSlide(){
  $('#image').src=frames[page];$('#image').alt=currentWork.title;
  $('#caption').textContent=page?'Кадр '+(page+1)+' из '+frames.length:currentWork.imageNote||'';
  $$('.pager').forEach(p=>{
    p.hidden=frames.length<2;
    p.querySelector('span').textContent=(page+1)+' / '+frames.length;
  });
}
function showFrame(){
  stage.replaceChildren();
  stage.className='stage '+mode;
  $('#viewerTitle').textContent=currentWork.title;
  $('#mediaCaption').textContent=mode==='screen'?'Снимок страницы':mode==='movie'?'':$('#caption').textContent;
  $('#zoom').hidden=mode==='movie';
  $('#zoom').textContent='Увеличить';
  const src=mode==='movie'?(media[currentWork.id]?.video||currentWork.link):currentWork.link;
  $('#separate').hidden=mode!=='movie'||!player?.vk;
  if(mode==='movie'&&player?.vk)$('#separate').href=player.src.replace('autoplay=1','autoplay=0');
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
    const pic=new Image();pic.alt=currentWork.title;
    pic.onerror=()=>stage.replaceChildren(el('p','Не удалось загрузить изображение. Закрой просмотр и открой проект по ссылке.'));
    pic.src=mode==='screen'?media[currentWork.id].screen:frames[page];stage.append(pic);
  }
  stage.scrollTo(0,0);
}
function expandMedia(){
  if(mode==='disk'){window.open(player.link,'_blank','noopener');return}
  showFrame();viewer.showModal();
  stage.tabIndex=0;stage.focus({preventScroll:true});
}
$('#preview').onclick=$('#expand').onclick=expandMedia;
$('#zoom').onclick=()=>{
  const level=stage.scrollTop/(stage.scrollHeight||1);
  const expanded=stage.classList.toggle('zoomed');
  $('#zoom').textContent=expanded?'Уместить':'Увеличить';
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


}).catch(e=>{document.querySelector('#loadError').hidden=false;console.error(e)});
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
