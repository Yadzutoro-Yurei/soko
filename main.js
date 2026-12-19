'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const flavors=[
 {code:'MOMO',name:'Белый персик',label:'Нежная мякоть и лёгкая кислинка',color:'#ff9daf',juice:'белого персика',kana:'モモ'},
 {code:'YUZU',name:'Японский юдзу',label:'Яркий цитрус и горчинка цедры',color:'#ffdc41',juice:'юдзу',kana:'ユズ'},
 {code:'BUDO',name:'Виноград кёхо',label:'Сочные ягоды и терпкая кожица',color:'#b796ea',juice:'тёмного винограда',kana:'ブドウ'}
];
const stage=$('#stage'),scene=$('#scene'),dialog=$('#panel'),content=$('#content'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,box=[0,0,0],cart=[],enabled=false,audio,timer;
const sum=arr=>arr.reduce((a,b)=>a+b,0),money=n=>n.toLocaleString('ru-RU')+' ₽';
const animate=(el,frames,ms,delay=0)=>{if(!reduced.matches&&el.animate)return el.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})};
function sound(up=0){
 if(!enabled)return;
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
 const t=audio.currentTime;
 for(let j=0;j<3;j++){const o=audio.createOscillator(),g=audio.createGain(),start=t+j*.054;
 o.frequency.setValueAtTime(310+up*60+j*90,start);o.frequency.exponentialRampToValueAtTime(650+j*130,start+.07);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.043,start+.01);g.gain.exponentialRampToValueAtTime(.0001,start+.11);o.connect(g).connect(audio.destination);o.start(start);o.stop(start+.12)}
 }catch{enabled=false;$('#sound').setAttribute('aria-pressed','false')}
}
$('#sound').onclick=()=>{$('#sound').setAttribute('aria-pressed',String(enabled=!enabled));sound()};
function burst(x,y){
 if(reduced.matches)return;
 for(let i=0;i<16;i++){
 const a=i/16*2*Math.PI,r=40+Math.random()*110,b=document.createElement('i');
 b.className='pop';b.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;width:'+(6+Math.random()*16)+'px;aspect-ratio:1';document.body.appendChild(b);
 animate(b,[{transform:'scale(.3)'},{opacity:1,offset:.3},{transform:'translate('+Math.sin(a)*r+'px,'+(Math.cos(a)*r-55)+'px) scale(1.2)',opacity:0}],520+i*23)?.finished.then(()=>b.remove());setTimeout(()=>b.remove(),1100)}
}
function lettering(code){
 const shapes={
 M:'M27 169L32 32Q32 17 42 39L99 142L157 37Q166 17 167 34L174 169',
 O:'M100 27C8 27 3 173 98 173C195 173 195 27 100 27Z',
 Y:'M26 30L101 107L174 30M101 107V170',
 U:'M30 29V102C30 197 170 197 170 102V29',
 Z:'M33 30H167L29 170H171',
 B:'M38 171V29H108C177 29 177 94 109 94H40H107C194 94 190 171 105 171Z',
 D:'M36 29V171H86C198 171 198 29 87 29Z'};
 return '<svg class="type" viewBox="0 0 840 200" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="54" stroke-linecap="round" stroke-linejoin="round" transform="translate(15 0) skewX(-5)">'+[...code].map((c,i)=>'<path transform="translate('+(i*209)+',0)" d="'+shapes[c]+'"/>').join('')+'</g></svg>'
}
const can=i=>'<img draggable="false" alt="" src="'+i+'.webp">';
function showFlavor(i,dir=1,first=false){
 i=(i+3)%3;if(!first&&i===current)return;
 current=i;const f=flavors[i],root=document.documentElement;
 root.dataset.theme=i;$('meta[name=theme-color]').content=['#ffc2cb','#ffe56a','#c9aff6'][i];
 const old=scene.lastElementChild;
 if(old){old.setAttribute('aria-hidden','true');old.style.zIndex='-1';const out=animate(old,[{opacity:1},{opacity:0,translate:-dir*22+'% 0',rotate:-dir*10+'deg',scale:.82}],355);if(out)out.finished.then(()=>old.remove());else old.remove()}
 const slide=document.createElement('div');slide.className='slide';slide.setAttribute('role','img');slide.setAttribute('aria-label','SOKO '+f.code+' — '+f.name);
 slide.innerHTML=lettering(f.code)+'<div class="shadow"></div>'+[0,2,1].map((n,k)=>'<div class="plane" style="--d:'+[-.7,1.3,-1.2][k]+'"><div class="fruit f'+n+'"><img alt="" src="'+i+'f'+n+'.webp"></div></div>').join('')+'<div class="plane" style="--d:.6"><div class="can">'+can(i)+'</div></div>';
 scene.appendChild(slide);
 animate(slide.querySelector('.can'),[{translate:(first?0:dir*120)+'% 12%',rotate:-dir*29+'deg',scale:.66,opacity:0},{opacity:1,offset:.42},{translate:'0 0',rotate:'0deg',scale:1}],760);
 slide.querySelectorAll('.type path').forEach((el,j)=>animate(el,[{translate:'0 64px',opacity:0},{translate:'0 0',opacity:1}],580,45*j));
 slide.querySelectorAll('.fruit').forEach((el,j)=>animate(el,[{translate:dir*(j+1)*45+'px 68px',scale:.4,rotate:dir*42+'deg',opacity:0},{translate:'0 0',scale:1,rotate:'0deg',opacity:1}],800,65*j));
 animate($('.seal'),[{rotate:'-55deg',scale:.35,opacity:0},{rotate:'0deg',scale:1,opacity:1}],700,110);
 $('#flavor').textContent=f.name;$('#note').textContent=f.label;animate($('.product'),[{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],460);
 all('.pick').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 if(!first)sound(i)
}
flavors.forEach((f,i)=>{
 const b=document.createElement('button');b.className='pick';b.style.setProperty('--c',f.color);b.innerHTML=can(i);b.setAttribute('aria-label',f.name);b.onclick=()=>showFlavor(i,i>current?1:-1);$('.switches').appendChild(b);
 for(let j=0;j<3;j++){let pic=new Image();pic.src=i+'f'+j+'.webp'}
});
for(let i=0;i<28;i++){
 const b=document.createElement('i');b.style.cssText='left:'+(i*47%99)+'%;width:'+(6+i*7%22)+'px;aspect-ratio:1;animation-duration:'+(9+i%9)+'s;animation-delay:-'+(i*7%17)+'s';$('#bubbles').append(b)
}
showFlavor(0,1,true);
$('.prev').onclick=()=>showFlavor(current-1,-1);$('.next').onclick=()=>showFlavor(current+1);
let start=null;
stage.onpointerdown=e=>{if(e.target.closest('button')||!e.isPrimary||e.button!==0)return;stage.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY};scene.style.transition='none'};
stage.onpointermove=e=>{
 const rect=stage.getBoundingClientRect();
 if(start){scene.style.setProperty('--drag',Math.min(90,Math.max(-90,(e.clientX-start.x)*.46))+'px');return}
 if(reduced.matches||e.pointerType!=='mouse')return;
 stage.style.setProperty('--mx',((e.clientX/rect.width-.5)*24)+'px');stage.style.setProperty('--my',((e.clientY-rect.top)/rect.height-.5)*24+'px')
};
stage.onpointerleave=()=>{stage.style.setProperty('--mx','0px');stage.style.setProperty('--my','0px')};
stage.onpointercancel=stage.onpointerup=e=>{
 if(!start)return;let x=e.clientX-start.x,y=e.clientY-start.y;start=null;scene.style.transition='transform .32s ease-out';scene.style.setProperty('--drag','0px');
 if(e.type==='pointercancel')return;
 if(Math.abs(x)>38&&Math.abs(x)>Math.abs(y)*1.24){let d=x>0?-1:1;showFlavor(current+d,d)}
 else if(Math.abs(x)+Math.abs(y)<10){burst(e.clientX,e.clientY);sound(current);animate(scene.querySelector('.slide:last-child .can img'),[{rotate:'0deg'},{rotate:'-9deg',scale:1.04},{rotate:'6deg'},{rotate:'0deg'}],530)}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);if(dialog.open||scrollY>stage.offsetHeight)return;if(e.key==='ArrowRight')showFlavor(current+1);if(e.key==='ArrowLeft')showFlavor(current-1,-1)});
function menu(open){$('header').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',String(open))}
$('#menu').onclick=()=>menu(!$('header').classList.contains('open'));document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
$('.ticker').innerHTML=Array(5).fill('<span>'+flavors.map(f=>'<svg><use href="#star"/></svg>'+f.code+' '+f.kana).join('')+'</span>').join('');
const counter=(idx,qty,label,full=false)=>'<div class="count"><button data-index="'+idx+'" data-n="-1" aria-label="Убрать одну позицию: '+label+'" '+(!qty?'disabled':'')+'>−</button><b>'+qty+'</b><button data-index="'+idx+'" data-n="1" aria-label="Добавить: '+label+'" '+(full?'disabled':'')+'>+</button></div>';
function drawBox(){
 const count=sum(box);
 $('#rows').innerHTML=flavors.map((f,i)=>'<div class="row"><img alt="" src="'+i+'f0.webp"><div>'+f.name+'</div>'+counter(i,box[i],f.name,count===6)+'</div>').join('');
 const filled=box.flatMap((n,i)=>Array(n).fill(i));
 for(let j=0;j<6;j++){
 let el=$('.slots').children[j];if(!el){el=document.createElement('div');el.className='slot';$('.slots').append(el)}
 if(el.dataset.flavor!==String(filled[j])){el.innerHTML=filled[j]===undefined?'':can(filled[j]);el.dataset.flavor=String(filled[j])}
 }
 $('#progress').textContent='В боксе '+count+' из 6';$('#pack').disabled=count!==6;$('#pack').textContent=count===6?'В корзину · 1 350 ₽':'Выбрано '+count+' из 6'
}
function change(e,fn){
 const b=e.target.closest('button[data-n]');if(!b)return;const {index,n}=b.dataset,where=b.closest('#rows,#content');fn(+index,+n);sound(1);where.querySelector('[data-index="'+index+'"][data-n="'+n+'"]:enabled')?.focus({preventScroll:true})
}
$('#rows').onclick=e=>change(e,(i,n)=>{box[i]+=n;drawBox()});
$('#equal').onclick=()=>{box=[2,2,2];drawBox();sound(2)};
drawBox();
function sync(){
 $('#total').textContent=sum(cart.map(p=>p.qty*(p.mix?6:1)));
 try{localStorage.setItem('soko-cart-1',JSON.stringify(cart))}catch{}
}
try{const saved=JSON.parse(localStorage.getItem('soko-cart-1'));if(Array.isArray(saved)&&saved.every(p=>Number.isSafeInteger(p.qty)&&p.qty>0&&p.qty<=99&&(p.mix?Array.isArray(p.mix)&&p.mix.length===3&&p.mix.every(n=>Number.isInteger(n)&&n>=0)&&sum(p.mix)===6:[0,1,2].includes(p.i))))cart=saved}catch{}
sync();
function notice(text){const t=$('#toast');clearTimeout(timer);t.textContent=text;t.classList.add('show');timer=setTimeout(()=>t.classList.remove('show'),2100)}
function add(i,mix=null){
 const match=cart.find(p=>mix?p.mix&&p.mix.join()===mix.join():!p.mix&&p.i===i);
 if(match?.qty>=99){notice('В корзине уже 99 таких позиций');return}
 if(match)match.qty++;else cart.push({i,mix,qty:1});
 sync();sound(2);notice((mix?'Бокс из 6 банок':flavors[i].name)+' — в корзине');
 animate($('.basket'),[{scale:1},{scale:1.18},{scale:1}],450);
 const rect=$(mix?'#pack':'#add').getBoundingClientRect();burst(rect.x+rect.width/2,rect.y)
}
$('#add').onclick=()=>add(current);$('#pack').onclick=()=>{if(sum(box)===6){add(null,[...box]);box=[0,0,0];drawBox()}};
function panel(title,html){
 $('#heading').textContent=title;content.innerHTML=html;if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
}
$('#close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#details').onclick=()=>{
 const f=flavors[current];panel(f.name,'<div class="preview">'+can(current)+'</div><p><strong>SOKO '+f.code+' · 330 мл</strong></p><p>Газированная вода, сок '+f.juice+', сахар, лимонная кислота, натуральный ароматизатор.</p><p>Пример состава для вымышленного продукта.</p><button class="action" id="plus">В корзину · 250 ₽</button>');
 $('#plus').onclick=()=>{dialog.close();add(current)}
};
function drawCart(){
 if(!cart.length){panel('Корзина пуста','<p>Выбери вкус или собери бокс из шести банок.</p><button id="empty" class="action">Выбрать вкус</button>');$('#empty').onclick=()=>{dialog.close();location.hash='flavors';$('.hero').scrollIntoView()};return}
 const price=p=>p.qty*(p.mix?1350:250);
 panel('Корзина',cart.map((p,j)=>{
 const label=p.mix?'Бокс × 6':flavors[p.i].name,info=p.mix?p.mix.map((n,k)=>n?flavors[k].code+' × '+n:'').filter(Boolean).join(' · '):'330 мл';
 return '<div class="row">'+can(p.mix?p.mix.findIndex(n=>n>0):p.i)+'<div>'+label+'<small>'+info+'</small>'+money(price(p))+'</div>'+counter(j,p.qty,label,p.qty>=99)+'</div>'
 }).join('')+'<div class="sum">Итого <b>'+money(sum(cart.map(price)))+'</b></div><p>Демонстрация магазина. Оплата и доставка отключены, данные никуда не отправляются.</p><button class="action" id="order">Оформить демозаказ</button>');
 $('#order').onclick=()=>{sound(3);cart=[];sync();panel('Демозаказ готов!','<p>Ты прошёл весь путь от выбора вкуса до оформления. Заказ никуда не отправлен, деньги не списаны.</p><button class="action" id="done">Вернуться к витрине</button>');$('#done').onclick=()=>dialog.close()}
}
content.addEventListener('click',e=>change(e,(i,n)=>{cart[i].qty+=n;if(cart[i].qty<1)cart.splice(i,1);sync();drawCart()}));
$('[data-cart]').onclick=drawCart;
if(!reduced.matches&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){animate(target,[{translate:'0 47px',opacity:0},{translate:'0 0',opacity:1}],720);io.unobserve(target)}}),{threshold:.12});
 all('.copy,.visual,#faq h2,details').forEach(t=>io.observe(t))
}
