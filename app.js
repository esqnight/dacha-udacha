'use strict';
const $=s=>document.querySelector(s);
const icon=(name,cls='')=>'<svg class="'+cls+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
function read(key){try{return JSON.parse(localStorage.getItem('dacha27-v2-'+key))||{}}catch{return {}}}
function save(){try{localStorage.setItem('dacha27-v2-state',JSON.stringify({cart,faves:[...faves],method}))}catch{}}
const old=read('state');
let cart=Object.fromEntries(Object.entries(old.cart||{}).filter(([id,q])=>items.has(id)&&Number.isInteger(q)&&q>0&&q<=999));
let faves=new Set(Array.isArray(old.faves)?old.faves.filter(i=>items.has(i)):[]);
const methods=['Самовывоз','Почта России','Ozon','Курьер по Башкортостану'];
let city='';
let method=methods.includes(old.method)?old.method:methods[0];
const basket=()=>Object.keys(cart).map(k=>items.get(k));
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const messageLink=(url,txt)=>'<a class="ext" href="'+url+'" target="_blank" rel="noopener">'+txt+icon('arr','diag')+'</a>';
const photo=(p,alt='',lazy=true)=>'<img alt="'+alt+'" src="'+gallery[p.pic]+'" '+(lazy?'loading="lazy"':'')+'>';
const action=(what,id,text,css='',title='')=>'<button type="button" data-do="'+what+'" data-id="'+id+'" class="'+css+'" '+(title?'aria-label="'+title+'"':'')+'>'+text+'</button>';
const fav=p=>action('fav',p.id,icon('heart'),'round favorite'+(faves.has(p.id)?' selected':''),faves.has(p.id)?'Убрать из избранного':'В избранное');
const qty=p=>'<div class="amount">'+action('minus',p.id,'−','','Уменьшить количество')+'<span>'+cart[p.id]+'</span>'+action('plus',p.id,'+','','Увеличить количество')+'</div>';
function buy(p){
 return '<div class="buy">'+(cart[p.id]?qty(p):action('plus',p.id,icon('plus')+' В корзину','addPlant','В корзину · '+label(p)))+'</div>';
}
function card(p){
 const kind=p.kind?'<span class="kind">'+p.kind+'</span>':'';
 return '<article class="card" data-card="'+p.id+'">'+fav(p)+action('detail',p.id,'<span class="media photo">'+photo(p)+'</span><strong>'+p.name+'</strong>'+kind+'<span class="muted">'+p.color+' · '+p.ref.replace(' ',' ')+'</span>','detail',label(p))+buy(p)+'</article>';
}
function updateCounts(){
 $('#count').textContent=count();$('.bag').setAttribute('aria-label','Корзина · '+count());
 $('#fcount').hidden=!faves.size;$('#fcount').textContent=faves.size;
}
const groups=['Все цветы','Лилии','Каллы','Флоксы','Клематисы','Пионы'];
let group=0,limit=15;
$('#category').innerHTML=groups.map((g,i)=>'<option value="'+i+'">'+g+'</option>').join('');
$('#category').onchange=()=>{group=Number($('#category').value);$('#search').value='';catalog()};
function catalog(expand=false){
 if(expand!==true)limit=15;
 $('#category').value=String(group);
 const q=$('#search').value.trim().toLowerCase().replaceAll('ё','е');
 const list=photos.filter(p=>!group||p.group===groups[group])
 .filter(p=>q.split(/\s+/).every(word=>(label(p)+' '+p.group+' '+(p.kind?albums[p.n].sub:'')).toLowerCase().replaceAll('ё','е').includes(word)));
 const sort=Number($('#sort').value);
 if(sort===2)list.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 if(sort===3)list.sort((a,b)=>a.color.localeCompare(b.color,'ru'));
 if(!sort&&!group&&!q)list.sort((a,b)=>albums[a.n].photos.indexOf(a)-albums[b.n].photos.indexOf(b));
 const more=$('#showMore');
 more.hidden=list.length<=limit;
 more.textContent='Показать ещё · '+Math.min(15,Math.max(0,list.length-limit));
 $('#filters').innerHTML=groups.map((g,i)=>'<button class="chip" data-do="group" data-id="'+i+'" aria-pressed="'+(group===i)+'">'+g+'</button>').join('');
 $('#products').innerHTML=list.slice(0,limit).map(p=>card(p)).join('')||'<div class="empty">По этому запросу растений нет.'+action('reset','','Сбросить поиск','pill')+'</div>';
}
$('#albumsGrid').innerHTML=albums.map((a,i)=>action('album',i,'<div>'+photo({pic:a.cover})+'<span class="round">'+icon('arr','diag')+'</span></div><strong>'+a.title+'</strong><small>'+(i<2?a.sub:a.photos.length+' фото в подборке')+'</small>','album')).join('');
$('#sort').onchange=catalog;$('#search').oninput=catalog;
function changeAlbum(step){
 if(!panel.open||current?.page!=='album')return;
 const id=(+current.id+step+albums.length)%albums.length;
 go('album',String(id),'back');
}
const shades=[
 ['Розовый','#eb91a6',/розов|персик/],
 ['Белый','#fffefa',/^бел|кремов|махровый белый/],
 ['Сиреневый','#a591d7',/фиолет|сирен|синий|голуб/],
 ['Красный','#a21e44',/красн|бордо|пурпур|малин/],
 ['Жёлтый и оранжевый','#ffb53a',/жёлт|оранж|золотист/]
];
let shade=0,turn=0;
function palette(){
 const [title,,pattern]=shades[shade];
 const matches=photos.filter(p=>pattern.test(p.color));
 const rows=albums.map((a,i)=>matches.filter(p=>p.n===i)).filter(r=>r.length);
 const sequence=[];
 for(let n=0;sequence.length<matches.length;n++)rows.forEach(r=>{if(r[n])sequence.push(r[n])});
 $('#swatches').innerHTML=shades.map(([name,col],i)=>'<button data-do="shade" data-id="'+i+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(shade===i)+'" style="--tint:'+col+'"></button>').join('');
 $('#shadeTitle').textContent=title+' · '+matches.length+' фото';
 const choices=Array.from({length:5},(_,i)=>sequence[(i+turn)%sequence.length]);
 $('#mosaic').innerHTML=choices.map(p=>action('detail',p.id,photo(p)+'<span>'+albums[p.n].title+' '+icon('arr','diag')+'</span>','tile',label(p))).join('');
}
function summary(){
 const list=basket();
 $('#summary').innerHTML=list.length?list.slice(0,3).map(p=>'<div class="row">'+photo(p)+'<div class="lineitem">'+label(p)+'</div><b>× '+cart[p.id]+'</b></div>').join('')+
 (list.length>3?'<p>Других позиций — '+(list.length-3)+'</p>':'')+'<div class="between grand">Всего растений <strong>'+count()+' шт.</strong></div>'+action('cart','','Открыть корзину '+icon('arr'),'pill full'):
 '<div class="fan">'+['vk-5-2','vk-6-7','vk-2-1'].map(id=>photo(items.get(id))).join('')+'</div><p>Здесь появятся выбранные растения и их количество.</p><a class="pill full" href="#catalog">Выбрать растения '+icon('arr')+'</a>';
}
const panel=$('#panel'),content=$('#content');
let historyStack=[],current=null,toastTimer;
function toast(s){
 const t=$('#toast');(panel.open?panel:document.body).append(t);t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400);
}
function render(title,html,wide=false){
 panel.classList.toggle('wide',wide);$('#dialogtitle').textContent=title;$('#return').hidden=!historyStack.length;
 content.innerHTML=html;
 if(!panel.open)panel.showModal();
}
function empty(s){return '<div class="empty">'+s+action('browse','','Выбрать растения','pill')+'</div>'}
function go(page,id,mode='push'){
 let scroll=0;
 if(mode==='push'&&panel.open&&current)historyStack.push({...current,scroll:panel.scrollTop});
 if(mode==='replace')scroll=panel.scrollTop;
 current={page,id};
 if(page==='album'){
  const a=albums[id];
  const switcher='<div class="albumNav">'+action('prev','',icon('arr','back'),'round','Предыдущий альбом')+'<span>0'+(+id+1)+' / 06</span>'+action('next','',icon('arr'),'round','Следующий альбом')+'</div>';
  render(a.name,'<div class="between">'+switcher+messageLink(a.link,'Альбом ВК')+'</div><div class="grid">'+a.photos.map(p=>card(p)).join('')+'</div><div class="info">Номера фото указаны для этой подборки. Добавьте нужные фото в корзину и сохраните подборку для питомника.</div>'+cartBtn(),true);
 }
 if(page==='favorites')render('Избранное',faves.size?'<div class="grid">'+[...faves].map(id=>card(items.get(id))).join('')+'</div>'+cartBtn():empty('Нажмите на сердечко у растения, чтобы сохранить его здесь.'),true);
 if(page==='detail'){
 const p=items.get(id);
 const kind=p.kind?'<div class="info">'+p.kind+'. В альбоме собраны разные виды. Светлана уточнит вид по выбранной фотографии.</div>':'';
 render(p.name,'<div class="focus"><div class="media photo">'+photo(p,label(p),false)+fav(p)+'</div><div class="between"><strong>'+p.color+'</strong><span>'+p.ref+'</span></div>'+kind+'<p>Приложите подборку к заявке. Светлана подтвердит наличие, стоимость и возможность отправки.</p><div>'+messageLink(p.link,'Все фото в альбоме ВК')+'</div><div class="between">'+(cart[id]?qty(p)+action('cart','','Корзина · '+count(),'pill'):action('plus',id,'Добавить в корзину '+icon('bag'),'pill'))+'</div></div>')
 }
 if(page==='cart'){
  render('Корзина',cartView());
  const field=$('#city');
  if(field){field.value=city;field.oninput=()=>city=field.value}
 }
 if(page==='request'){render('Заявка на весну 2027',requestView()); content.querySelector('textarea').value=requestText()}
 panel.scrollTop=scroll;
}
function cartBtn(){return count()?action('cart','','В корзину · '+count()+icon('arr'),'pill stickyBuy'):''}
function back(){
 const last=historyStack.pop();
 if(!last){panel.close();return}
 go(last.page,last.id,'back');panel.scrollTop=last.scroll
}
panel.addEventListener('close',()=>{current=null;historyStack=[];document.body.append($('#toast'));$('#toast').classList.remove('show')});
panel.addEventListener('click',e=>{if(e.target!==panel)return;const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()});
function note(){
 if(method===methods[0])return pickupAddress+'. Дату согласуйте с питомником.';
 if(method===methods[3])return 'Курьер доставляет заказы по городам Республики Башкортостан. Дату и стоимость согласуйте со Светланой.';
 return 'Светлана уточнит возможность отправки выбранных растений и стоимость доставки.';
}
function cartView(){
 if(!count())return empty('Здесь появятся выбранные растения.');
 const destination=method===methods[0]?'':'<label class="city">Город получения'+(method===methods[3]?' в Башкортостане':'')+'<input id="city" type="text" maxlength="70" autocomplete="address-level2" placeholder="Укажите город"></label>';
 return basket().map(p=>'<div class="row">'+photo(p)+'<div class="lineitem">'+label(p)+'</div>'+qty(p)+action('del',p.id,icon('x'),'','Убрать из корзины')+'</div>').join('')+
 '<h4>Как получить растения?</h4><div class="choice">'+methods.map((m,i)=>'<button data-do="method" class="chip" data-id="'+i+'" aria-pressed="'+(m===method)+'">'+m+'</button>').join('')+'</div><div class="info">'+note()+'</div>'+destination+
 '<div class="between grand"><span>Всего растений</span><strong>'+count()+' шт.</strong></div><p class="muted">Наличие и стоимость уточнит Светлана.</p>'+action('request','','Подготовить заявку '+icon('arr'),'pill full')+action('browse','','Продолжить выбор','line full')
}
const destinationText=()=>method===methods[0]?pickupAddress:city.trim();
function requestText(){
 return ['Здравствуйте, Светлана! Хочу оформить предзаказ на весну 2027 г.','',...basket().map(p=>'• '+label(p)+' × '+cart[p.id]+' шт.'),'','Получение — '+method+(destinationText()?', '+destinationText():'')+'.','Подскажите, пожалуйста, наличие, условия получения и итоговую стоимость.'].join('\n')
}
function requestView(){

 return '<p>Проверьте список и отправьте его Светлане в ВК. Приложите подборку, чтобы было видно выбранные цветы. Заявка ещё не отправлена.</p><textarea readonly aria-label="Текст заявки" rows="9"></textarea><div class="ctaRow">'+action('copy','','Скопировать текст','pill')+action('download','','Скачать подборку','pill outline')+'</div><p class="muted" style="margin-top:15px">Подборка сохраняется как изображение. Отправку и цену подтверждает питомник.</p><div class="ctaRow">'+messageLink('https://vk.ru/club145581647','Открыть «Дачу Удачу» в ВК')+'</div>';
}

async function download(btn){
 btn.disabled=true;btn.textContent='Собираем…';
 try{
 const list=basket(),cv=document.createElement('canvas');
 cv.width=1050;cv.height=300+Math.ceil(list.length/2)*188;
 const c=cv.getContext('2d');
 c.fillStyle='#fbf8f5';c.fillRect(0,0,cv.width,cv.height);
 function txt(s,x,y,font,clr='#341a25',w=960){c.fillStyle=clr;c.font=font;c.fillText(s,x,y,w)}
 txt('Дача Удача',42,69,'500 47px Lora,Georgia,serif');txt('ВЕСНА 2027   /   '+method.toUpperCase(),44,116,'bold 22px Manrope,Arial');
 const ims=await Promise.all(list.map(async p=>{const im=new Image();im.src=gallery[p.pic];await im.decode();return im}));
 list.forEach((p,i)=>{
  const x=40+i%2*495,y=150+188*Math.floor(i/2),im=ims[i];
  const z=148/Math.max(im.naturalWidth,im.naturalHeight);
  c.drawImage(im,x+(148-im.naturalWidth*z)/2,y+(148-im.naturalHeight*z)/2,im.naturalWidth*z,im.naturalHeight*z);
  txt(p.kind||albums[p.n].title,x+165,y+29,'600 17px Manrope,Arial','#475243',302);
  txt(p.name+' × '+cart[p.id],x+165,y+66,'500 25px Lora,Georgia,serif','#29121e',300);
  txt(p.color+' · '+p.ref,x+165,y+103,'600 19px Manrope,Arial','#a23549',295);

 });
 txt('Всего растений — '+count()+' шт.',42,cv.height-83,'600 25px Manrope,Arial');
 txt(destinationText()||'Уточните наличие, цену растений и условия получения.',42,cv.height-37,'500 20px Manrope,Arial');
 const a=document.createElement('a');a.download='Дача Удача — подборка.jpg';a.href=cv.toDataURL('image/jpeg',.93);
 if(a.href.length<50)throw Error();
 a.click();
 }catch{toast('Не удалось сохранить. Можно скопировать список.')}
 finally{btn.disabled=false;btn.textContent='Скачать подборку'}
}
function update(id){
 save();updateCounts();summary();
 if(panel.open){
  const focus=document.activeElement,sel=focus?.dataset.do;
  go(current.page,current.id,'replace');
  if(sel)content.querySelector('[data-do="'+sel+'"][data-id="'+id+'"]')?.focus({preventScroll:true});
 }
 const node=$('#products [data-card="'+id+'"]');if(node)node.outerHTML=card(items.get(id));
}
const menu=force=>$('.mob').setAttribute('aria-expanded',$('#nav').classList.toggle('show',force));
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-do]');if(!btn){if(e.target.closest('a'))menu(false);return}
 const {do:task,id}=btn.dataset;
 if(task==='menu'){menu(!$('#nav').classList.contains('show'));return}
 menu(false);
 if(['cart','detail','album','favorites','request'].includes(task))return go(task,id);
 if(task==='shade'){shade=Number(id);turn=0;palette();$('#swatches [aria-pressed=true]').focus({preventScroll:true});return}
 if(task==='more'){turn++;palette();return}
 if(task==='prev'||task==='next')return changeAlbum(task==='prev'?-1:1);
 if(task==='close')return panel.close();
 if(task==='return')return back();
 if(task==='browse'){panel.close();$('#catalog').scrollIntoView();return}
 if(task==='expand'){limit+=15;catalog(true);return}
 if(task==='group'||task==='reset'){group=Number(id)||0;$('#search').value='';catalog();return}
 if(task==='method'){method=methods[id];save();go('cart','','replace');return}
 if(task==='fav'){if(faves.has(id))faves.delete(id);else faves.add(id);update(id);return}
 if(['plus','minus','del'].includes(task)){
  const before=cart[id]||0;
  const n=task==='del'?0:Math.min(999,before+(task==='plus'?1:-1));
  if(n>0)cart[id]=n;else delete cart[id];

  update(id);
  if(!before&&n>0)toast('В корзине · '+items.get(id).name);
  return
 }
 if(task==='copy'){

  const ta=content.querySelector('textarea');ta.focus();ta.select();
  try{await navigator.clipboard.writeText(ta.value);toast('Заявка скопирована')}
  catch{toast(document.execCommand?.('copy')?'Заявка скопирована':'Выделенный текст можно скопировать вручную')}
 }
 if(task==='download')await download(btn);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let touch;
content.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
content.addEventListener('touchend',e=>{
 if(!touch)return;
 const t=e.changedTouches[0],x=t.clientX-touch.clientX;
 if(Math.abs(x)>60&&Math.abs(x)>Math.abs(t.clientY-touch.clientY)*1.5)changeAlbum(x<0?1:-1);
 touch=null;
},{passive:true});
panel.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight')changeAlbum(1);
 if(e.key==='ArrowLeft')changeAlbum(-1);
});
function motion(){
 const cv=$('#air'),c=cv.getContext('2d'),hero=$('.hero'),art=$('#art');
 if(!c)return;
 let dx=0,dy=0;
 function paint(){
 const w=hero.clientWidth,h=hero.clientHeight;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 c.clearRect(0,0,w,h);
 const focus=w<=730?w*.5:w*.745;
 const level=h-(w<=730?Math.min(w*.44,203):h*.44);
 const radius=Math.min(w*(w<=730?.55:.245),367);
 for(let i=0;i<137;i++){
  const angle=i*2.399963,dr=radius*(.68+((i*71)%149)/175),z=1+(i%7);
  const x=focus+dr*Math.cos(angle)*1.27+dx*z*1.3,y=level+dr*Math.sin(angle)*.84+dy*z;
  const sz=.35+(i%13)**2/113;
  if(y<90||x<30)continue;
  c.beginPath();c.arc(x,y,sz,0,Math.PI*2);c.fillStyle='rgba(255,215,146,'+(.13+(i%6)/10)+')';c.fill();
 }
 art.style.setProperty('--x',dx*8+'px');art.style.setProperty('--y',dy*6+'px');
 }
 paint();window.addEventListener('resize',paint);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&matchMedia('(hover: hover)').matches){
 hero.onpointermove=e=>{const b=hero.getBoundingClientRect();dx=(e.clientX-b.left)/b.width*2-1;dy=(e.clientY-b.top)/b.height*2-1;paint()};
 hero.onpointerleave=()=>{dx=dy=0;paint()};
 document.addEventListener('pointermove',e=>{
 const card=e.target.closest('.card,.album');if(!card)return;
 const b=card.getBoundingClientRect(),rx=((e.clientY-b.top)/b.height-.5)*-4,ry=((e.clientX-b.left)/b.width-.5)*5;
 card.style.transform='perspective(850px) translateY(-3px) rotateX('+rx+'deg) rotateY('+ry+'deg)';
 card.onpointerleave=()=>card.style.transform='';
 });
 }
}
catalog();palette();updateCounts();summary();motion();
function scrollBar(){document.querySelector('header').classList.toggle('compact',window.scrollY>45)}
scrollBar();window.addEventListener('scroll',scrollBar,{passive:true});
