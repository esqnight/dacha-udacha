'use strict';
const pickupAddress='453853, Республика Башкортостан, г. Мелеуз, ул. Комарова, 23';
// Подписи к конкретным фото имеют приоритет над названием смешанного альбома.
const plantTypes={'vk-2-3':'Лилия восточная'};
const commonNames=['Лилия','Лилия','Калла','Флокс','Клематис','Пион'];
function shadeName(color,n){
 const feminine=n<=2;
 return color.replace(/(ые|ие)(?= |$)/g,ending=>feminine?(ending==='ые'?'ая':'яя'):(ending==='ые'?'ый':'ий'));
}
const albums = [
 ['Лилии','Азиатские и ОТ-гибриды','311243816',2,'тёмно-фиолетовые|бело-розовые|красные|малиновые с белой каймой|жёлтые|ярко-розовые|кремовые|пурпурные'],
 ['Лилии','Лотосовые и восточные','311116127',2,'белые|нежно-розовые|розовые|махровые розовые|белые с золотистой полосой|белые в крапинку'],
 ['Каллы','Каллы','311141644',2,'тёмно-фиолетовые|белые|розовые|кремовые|жёлтые|бордовые|оранжевые|тёмные с белым краем|красно-жёлтые|золотистые|красные|бело-фиолетовые|фиолетовые|красно-оранжевые|светло-розовые'],
 ['Флоксы','Флоксы','308070176',3,'фиолетовые|малиновые|голубые|синие|ярко-розовые|розовые|белые|бело-розовые|сиреневые|светло-фиолетовые'],
 ['Клематисы','Клематисы','311124357',2,'белые|махровые фиолетовые|розовые|малиновые|фиолетовые|махровые белые|сине-фиолетовые|светло-розовые|бордовые'],
 ['Пионы','Пионы','311152817',7,'розовые|кремовые|бордовые|белые|бело-розовые||персиковые|красные|жёлтые']
].map(([title,sub,code,cover,colors],n)=>{
 const name=title===sub ? title : title+' · '+sub[0].toLowerCase()+sub.slice(1);
 const link='https://vk.ru/album-145581647_'+code;
 const photos=colors.split('|').flatMap((color,i)=>{
   if(!color)return [];
   const id='vk-'+(n+1)+'-'+(i+1);
   const type=plantTypes[id]||commonNames[n];
   const options=n===0?'Азиатская или ОТ-гибрид':n===1?'Лотосовая или восточная':'';
   const kind=plantTypes[id]?'':options;
   return [{id,name:type,type,kind,ref:'Фото '+(n===0?'А':n===1?'Б':'№')+(i+1),group:title,color:shadeName(color,n),link,n,pic:id}];
 });
 return {name,title,sub,link,photos,cover:'vk-'+(n+1)+'-'+cover};
});

const photos=albums.flatMap(a=>a.photos);
const items=new Map(photos.map(p=>[p.id,p]));
const label=p=>[p.name,p.kind,p.color,p.ref].filter(Boolean).join(' · ');
const gallery=Object.fromEntries([...items.keys()].map(id=>[id,'assets/'+id+'.webp']));
