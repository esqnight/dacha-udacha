'use strict';
const $=s=>document.querySelector(s);
const icon=(name,cls='')=>'<svg class="'+cls+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
function read(key){try{return JSON.parse(localStorage.getItem('dacha27-v2-'+key))||{}}catch{return {}}}
function save(){try{localStorage.setItem('dacha27-v2-state',JSON.stringify({cart,faves:[...faves],method}))}catch{}}
const old=read('state');
let cart=Object.fromEntries(Object.entries(old.cart||{}).filter(([id,q])=>items.has(id)&&Number.isInteger(q)&&q>0&&q<=999));
let faves=new Set(Array.isArray(old.faves)?old.faves.filter(i=>items.has(i)):[]);
const methods=['Самовывоз','Почта России','СДЭК'];
let method=methods.includes(old.method)?old.method:methods[0];
const basket=()=>Object.keys(cart).map(k=>items.get(k));
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const cost=()=>basket().reduce((a,p)=>a+(priceOf(p)||0)*cart[p.id],0);
const unpriced=()=>basket().filter(p=>!priceOf(p));
const messageLink=(url,txt)=>'<a class="ext" href="'+url+'" target="_blank" rel="noopener">'+txt+icon('arr','diag')+'</a>';
const photo=(p,alt='',lazy=true)=>'<img alt="'+alt+'" src="'+gallery[p.pic]+'" '+(lazy?'loading="lazy"':'')+'>';
const action=(what,id,text,css='',title='')=>'<button type="button" data-do="'+what+'" data-id="'+id+'" class="'+css+'" '+(title?'aria-label="'+title+'"':'')+'>'+text+'</button>';
const fav=p=>action('fav',p.id,icon('heart'),'round favorite'+(faves.has(p.id)?' selected':''),faves.has(p.id)?'Убрать из избранного':'В избранное');
const qty=p=>'<div class="amount">'+action('minus',p.id,'−','','Уменьшить количество')+'<span>'+cart[p.id]+'</span>'+action('plus',p.id,'+','','Увеличить количество')+'</div>';
const price=p=>priceOf(p)?'<span class="price">'+priceText(p)+'</span>':'<span class="ask">По запросу</span>';
function buy(p){return '<div class="buy">'+price(p)+(cart[p.id]?qty(p):action('plus',p.id,icon('plus'),'round','В корзину · '+label(p)))+'</div>'}
function card(p,mini=false){
 const isPhoto=p.n!==undefined;
 const cap=mini?p.color:isPhoto?p.type+' · '+p.color:p.type;
 return '<article class="card" data-card="'+p.id+'">'+fav(p)+action('detail',p.id,'<span class="media '+(isPhoto?'photo':'')+'">'+photo(p)+'</span><strong>'+p.name+'</strong><span class="muted">'+cap+'</span>','detail',label(p))+buy(p)+'</article>';
}
function updateCounts(){
 $('#count').textContent=count();$('.bag').setAttribute('aria-label','Корзина · '+count());
 $('#fcount').hidden=!faves.size;$('#fcount').textContent=faves.size;
}
const groups=['Все растения','Пионы','Лилии','Хризантемы','Кустарники','Другие цветы','Из альбомов'];
let group=0;
$('#category').innerHTML=groups.map((g,i)=>'<option value="'+i+'">'+g+'</option>').join('');
$('#category').onchange=()=>{group=Number($('#category').value);$('#search').value='';catalog()};
function catalog(){
 $('#category').value=String(group);
 const q=$('#search').value.trim().toLowerCase().replaceAll('ё','е');
 const list=(group===groups.length-1?photos:group===0&&q?[...plants,...photos]:plants.filter(p=>!group||p.group===groups[group]))
 .filter(p=>q.split(/\s+/).every(word=>(label(p)+' '+(p.desc||'')+' '+(p.group||'')).toLowerCase().replaceAll('ё','е').includes(word)));
 const sort=Number($('#sort').value);
 if(sort===2)list.sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true}));
 else if(sort)list.sort((a,b)=>a.price&&b.price?sort*(a.price-b.price):Number(!a.price)-Number(!b.price));
 $('#filters').innerHTML=groups.map((g,i)=>'<button class="chip" data-do="group" data-id="'+i+'" aria-pressed="'+(group===i)+'">'+g+'</button>').join('');
 $('#products').innerHTML=list.map(p=>card(p)).join('')||'<div class="empty">По этому запросу растений нет.'+action('reset','','Сбросить поиск','pill')+'</div>';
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
 ['Белый','#fffefa',/^белые|кремов|махровые белые/],
 ['Сиреневый','#a591d7',/фиолет|сирен|синие|голуб/],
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
 (list.length>3?'<p>Других позиций — '+(list.length-3)+'</p>':'')+'<div class="between grand">По известным ценам <strong class="price">'+(cost()?money(cost()):'По запросу')+'</strong></div>'+action('cart','','Открыть корзину '+icon('arr'),'pill full'):
 '<div class="fan">'+['vk-5-2','vk-6-7','vk-2-1'].map(id=>photo(items.get(id))).join('')+'</div><p>Здесь появятся выбранные растения и предварительная сумма заказа.</p><a class="pill full" href="#catalog">Выбрать растения '+icon('arr')+'</a>';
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
  render(a.name,'<div class="between">'+switcher+messageLink(a.link,'Альбом ВК')+'</div><div class="grid">'+a.photos.map(p=>card(p,true)).join('')+'</div><div class="info">Номера фото указаны для этой подборки. Добавьте нужные фото в корзину и сохраните подборку для питомника.</div>'+cartBtn(),true);
 }
 if(page==='favorites')render('Избранное',faves.size?'<div class="grid">'+[...faves].map(id=>card(items.get(id))).join('')+'</div>'+cartBtn():empty('Нажмите на сердечко у растения, чтобы сохранить его здесь.'),true);
 if(page==='detail'){
 const p=items.get(id),fromAlbum=p.n!==undefined;
 render(p.name,'<div class="focus"><div class="media '+(fromAlbum?'photo':'')+'">'+photo(p,label(p),false)+fav(p)+'</div><div class="between"><strong>'+p.type+'</strong>'+price(p)+'</div><p>'+(fromAlbum?'На снимке — '+p.color+'. Прикрепите к заявке подборку фотографий, чтобы уточнить сорт и цену.':p.desc)+'</p><div class="info">'+'Возможность отправки этого растения подтвердит питомник.'+'</div><div>'+messageLink(p.link,p.link.includes('album')?'Все фото в альбоме ВК':'Витрина ВКонтакте')+'</div><div class="between">'+(cart[id]?qty(p)+action('cart','','Корзина · '+count(),'pill'):action('plus',id,'Добавить в корзину '+icon('bag'),'pill'))+'</div></div>')
 }
 if(page==='cart')render('Корзина',cartView());
 if(page==='request')render('Заявка на весну 2027',requestView());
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
 if(method==='Самовывоз')return 'Мелеуз, ул. Комарова, 23. Дату согласуйте с питомником.';
 return 'Возможность отправки и стоимость доставки подтвердит Светлана.';
}
function cartView(){
 if(!count())return empty('Здесь появятся выбранные растения.');
 return basket().map(p=>'<div class="row">'+photo(p)+'<div class="lineitem">'+label(p)+'<span class="muted">'+(priceOf(p)?money(p.price*cart[p.id]):'Цена по запросу')+'</span></div>'+qty(p)+action('del',p.id,icon('x'),'','Убрать из корзины')+'</div>').join('')+
 '<h4>Как получить растения?</h4><div class="choice">'+methods.map((m,i)=>'<button data-do="method" class="chip" data-id="'+i+'" aria-pressed="'+(m===method)+'">'+m+'</button>').join('')+'</div><div class="info">'+note()+'</div>'+
 '<div class="between grand"><span>'+(unpriced().length?'По известным ценам':'Сумма за растения')+'</span><strong class="price">'+(cost()?money(cost()):'По запросу')+'</strong></div><p class="muted">'+(unpriced().length?'Уточнить цену по позициям — '+unpriced().length+'. ':'')+'Доставка не включена.</p>'+action('request','','Подготовить заявку '+icon('arr'),'pill full')+action('browse','','Продолжить выбор','line full')
}
function requestText(){
 return ['Здравствуйте, Светлана! Хочу оформить предзаказ на весну 2027 г.','',...basket().map(p=>'• '+label(p)+' × '+cart[p.id]+(priceOf(p)?' — '+money(p.price*cart[p.id]):' — уточнить цену')),'',cost()?'По известным ценам без доставки — '+money(cost())+'.':'', 'Получение — '+method+'.','Подскажите, пожалуйста, наличие, условия получения и итоговую стоимость.'].join('\n').replace(/\n{3,}/g,'\n\n')
}
function requestView(){
 const pics=basket().some(p=>!p.price);
 return '<p>Проверьте список и отправьте его Светлане в ВК. '+(pics?'Приложите подборку, чтобы было видно выбранные цветы. ':'')+'Заявка ещё не отправлена.</p><textarea readonly aria-label="Текст заявки" rows="9">'+requestText()+'</textarea><div class="ctaRow">'+action('copy','','Скопировать текст','pill')+action('download','','Скачать подборку','pill outline')+'</div><p class="muted" style="margin-top:15px">Подборка сохраняется как изображение. Отправку и цену подтверждает питомник.</p><div class="ctaRow">'+messageLink('https://vk.ru/club145581647','Открыть «Дачу Удачу» в ВК')+'</div>';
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
  txt(p.type,x+165,y+29,'600 17px Manrope,Arial','#475243',302);
  txt(p.name+' × '+cart[p.id],x+165,y+66,'500 25px Lora,Georgia,serif','#29121e',300);
  txt(p.color||money(p.price*cart[p.id]),x+165,y+103,'600 19px Manrope,Arial','#a23549',295);

 });
 txt('По известным ценам — '+(cost()?money(cost()):'по запросу'),42,cv.height-83,'600 25px Manrope,Arial');
 txt('Уточните наличие, цену растений и условия получения.',42,cv.height-37,'500 20px Manrope,Arial');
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
