import {items,rooms,trays,fresh,load,goal,launch,advance,trace,resolve,dt,clamp,tick,botX} from './physics.js';
import {createArt} from './art.js';
import {cue,enable} from './audio.js';
const $=id=>document.getElementById(id),game=$('game'),canvas=$('fx'),pen=canvas.getContext('2d');
const glyph={
 aim:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 12h.01',
 undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
 retry:'M3 4v6h6M4 9a8.5 8.5 0 1 1 1 8',
 pause:'M8 5v14M16 5v14',
 on:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14',
 off:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6'
};
function icon(k){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(k==='pause'?4:2.45)+'"><path d="'+glyph[k]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
let save={room:0,marks:0,run:0,clean:true,sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,contrast:false,left:false,tap:false,best:0};
const key='sneeze.bandit.01';
let local=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(key)))}catch{local=false}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(save))}catch{local=false}
 $('saveNote').textContent=local?'':'Saving unavailable in this browser';
}
function soundIcon(){$('sound').innerHTML=icon(save.sound?'on':'off')}
function toggle(){save.sound=!save.sound;enable(save.sound);cue('load');soundIcon();persist()}
soundIcon();$('sound').onclick=toggle;
const icons={};
let draw,mode='title',s,undo,flight,pull,aim,trail=[],old=[],particles=[],tag,transition=0,elapsed=0,acc=0,prev=0,shotAge=9,heading=0,messageTime=0,preview=null,selection=0,clean=true,prior=0;
const copy=x=>JSON.parse(JSON.stringify(x));
const hints=[[ [22,32],[-5,31] ],[ [4,28],[26,59],[25,66] ]];
function hint(){
 if(s.room<2)return hints[s.room][s.step];
 if(!s.alarm)return [55,30];
 if(!s.route)return [4,28];
 return s.route==='spring'?[-15,26]:[12,56];
}
function can(){return mode==='playing'&&!flight&&!transition&&!aim}
function say(text,d=2.4){$('message').textContent=text;messageTime=d}
function title(){
 mode='title';$('title').hidden=false;$('overlay').hidden=true;$('hud').hidden=true;
 $('play').lastElementChild.textContent=save.room?'Continue':save.marks?'Replay':'Play';
 persist()
}
title();
function init(){
 enable(save.sound);
 if(!draw){
  try{draw=createArt($('world'),icons)}
  catch(e){console.error(e);dialog('Graphics unavailable','<p>Enable WebGL 2 and hardware acceleration, then reopen the game.</p>',[['Back',title]]);return}
 }
 start(save.room);
}
$('play').onclick=init;
function start(room,reset=false){
 cancel();mode='playing';$('title').hidden=$('overlay').hidden=true;$('hud').hidden=false;
 s=fresh(room);prior=save.run;clean=save.clean;
 if(reset){clean=save.clean=false;persist()}
 undo=flight=pull=tag=preview=null;transition=0;shotAge=9;selection=0;trail=[];old=[];particles=[];acc=0;
 say(['Tap the chicken to load it','Load tin, then ball. Last in fires first.','Load pineapple, ball, then chicken.'][room],4.6);
 apply();ui();cue('load')
}
function apply(){
 game.classList.toggle('left',save.left);game.classList.toggle('contrast',save.contrast);
 $('pad').innerHTML=icon('aim');$('pad').setAttribute('aria-label',save.tap?'Tap target then fire':'Drag to aim');
}
function slot(k,i,tray){
 let btn=document.createElement('button');btn.className='slot';const name=k?items[k].name:'Empty';
 if(k)btn.innerHTML='<img draggable="false" alt="" src="'+icons[k]+'">';
 if(tray){
  btn.title='Load '+name;btn.disabled=s.stack.includes(k); if(btn.disabled)btn.classList.add('used');
  else if(goal(s)[1]===k&&s.stack[0]!==k)btn.classList.add('suggest');
  btn.onclick=()=>take(k,btn)
 }else{
  btn.innerHTML+='<b>'+(i+1)+'</b>';btn.title=(!i&&k?'Unload ':'Slot '+(i+1)+' · ')+name;
  btn.disabled=i>0||!k;
  if(!i&&k){btn.classList.add('focus');btn.onclick=unload}
 }
 btn.setAttribute('aria-label',btn.title);return btn
}
function ui(){
 $('room').textContent=String.fromCharCode(65+s.room)+' / '+rooms[s.room];
 $('task').textContent=goal(s)[0];
 $('pips').innerHTML=rooms.map((_,i)=>'<i class="'+(i<=s.room?'on':'')+'"></i>').join('');
 $('tray').replaceChildren(...trays[s.room].map((k,i)=>slot(k,i,true)));
 $('queue').replaceChildren(...[0,1,2].map(i=>slot(s.stack[i],i,false)));
 $('undo').disabled=!undo||!!transition;$('demo').hidden=s.misses<4||!!transition;
 $('percent').textContent=s.stack.length?(save.tap?'TAP TARGET':'DRAG TO AIM'):'LOAD A PROP'
}
function take(k,btn){
 if(!can()||!load(s,k))return;
 const r=btn.getBoundingClientRect(),field=canvas.getBoundingClientRect();
 pull={key:k,x:((r.x+r.width/2-field.x)/field.width)*16,y:Math.max(-1.6,6.6-(r.y+r.height/2-field.y)/field.width*16),age:0};
 cue(k==='chicken'?'squeak':'load');ui();
 say(s.stack[0]!==goal(s)[1]?'Last in fires first. Tap slot 1 to unload.':save.tap?'Tap the target, then press Fire':'Drag right and up, then release',2.2)
}
function unload(){
 if(!can()||!s.stack.length)return;
 pull=null;s.stack.shift();cue('ui');ui();say('Back on the tray',1)
}
function rewind(){
 if(!undo||mode!=='playing'||transition)return;
 cancel();s=undo;undo=flight=pull=preview=tag=null;old=[];particles=[];trail=[];shotAge=9;clean=save.clean=false;
 persist();ui();say('Shot undone',1.3);cue('ui')
}
$('undo').onclick=rewind;
function reset(){if(mode==='playing'&&!transition)start(s.room,true)}
$('retry').onclick=reset;
function cancel(){
 aim=null;preview=null;
 if(s){$('percent').textContent=s.stack.length?(save.tap?'TAP TARGET':'DRAG TO AIM'):'LOAD A PROP';$('pad').innerHTML=icon('aim')}
}
function begin(kind){
 if(!can())return false;
 if(!s.stack.length){say('Tap a prop to load it');return false}
 pull=null;aim={kind,a:22,p:36,valid:false};say('');return true;
}
function setAim(a,p,valid=true){
 aim.a=clamp(a,-15,75);aim.p=clamp(p,0,100);aim.valid=valid;
 heading=aim.a*Math.PI/180;
 preview=valid?trace(s,s.stack[0],aim.a,aim.p):null;
 $('percent').textContent=valid?Math.round(aim.a)+'°  ·  '+Math.round(aim.p)+'%':'CANCEL';
 if(aim.kind==='tap')$('pad').textContent='FIRE';
}
function fire(){
 if(!aim||!aim.valid||shotAge<.32){cancel();return}
 undo=copy(s);flight=launch(s.stack.shift(),aim.a,aim.p);
 trail=[[3,1.55]];old=[];shotAge=0;cancel();cue('fire');burst(3,1.55,'#91ffde',16);ui()
}
function move(e){
 if(aim?.kind!=='drag'||aim.id!==e.pointerId)return;
 const dx=(e.clientX-aim.x)*(save.left?-1:1),dy=aim.y-e.clientY;
 const dist=Math.hypot(dx,dy),full=Math.min(110,Math.min(innerWidth,innerHeight)*.24);
 setAim(Math.atan2(dy,Math.max(0,dx))*180/Math.PI,(dist-12)*100/(full-12),dist>=12&&dx>=-9);
}
function tapTarget(e){
 const f=canvas.getBoundingClientRect(),x=(e.clientX-f.left)*16/f.width,y=6.6-(e.clientY-f.top)*16/f.width;
 if(x<=3){cancel();return}
 let best=Infinity,pair;
 for(let a=-15;a<=75;a+=2)for(let p=0;p<=100;p+=3){
  const {points}=trace(s,s.stack[0],a,p);
  for(const [mx,my] of points){
   const v=(mx-x)**2+(my-y)**2+.00018*p;
   if(v<best){pair=[a,p];best=v}
  }
 }
 setAim(...pair)
}
game.addEventListener('pointerdown',e=>{
 if(mode!=='playing'||!e.isPrimary||e.button!==0)return;
 if(e.target.closest('button') && !e.target.closest('#pad'))return;
 if(aim?.demo)return;
 if(save.tap){
  if(e.target.closest('#pad')){if(aim)fire();else say('Tap a target first');return}
  if(aim?.kind==='tap'||begin('tap'))tapTarget(e);
 }else if(begin('drag')){
  game.setPointerCapture(e.pointerId);Object.assign(aim,{x:e.clientX,y:e.clientY,id:e.pointerId});move(e)
 }
});
game.onpointermove=move;
game.onpointerup=e=>{if(aim?.kind==='drag'&&aim.id===e.pointerId){move(e);fire()}};
game.onpointercancel=()=>cancel();
game.onlostpointercapture=e=>{if(aim?.id===e.pointerId)cancel()};
$('demo').onclick=()=>{
 if(s.stack[0]!==goal(s)[1]){say('Load '+items[goal(s)[1]].name+' first');return}
 if(aim)cancel();
 if(begin('tap')){setAim(...hint());say('Suggested shot • Press Fire or Space');aim.demo=true}
};
$('pad').addEventListener('pointerdown',e=>{if(aim?.demo){e.stopPropagation();fire()}});
const held=new Set();
window.onkeydown=e=>{
 const k=e.code;
 if(mode!=='playing'){if(k==='Escape'&&mode==='paused')resume();return}
 if(k==='Escape'){aim?cancel():pause();return}
 if(k==='Tab'){selection=(selection+1)%trays[s.room].length;return}
 if(k==='Space'&&document.activeElement?.matches('button:focus-visible')&&!aim&&document.activeElement!==$('pad'))return;
 if(k==='Space'||k==='Backspace'||k.startsWith('Arrow'))e.preventDefault();
 if(e.repeat)return;
 if(k==='KeyZ')rewind();
 if(k==='KeyR')reset();
 if(k==='Backspace')unload();
 if(k==='KeyE'||/^Digit[123]$/.test(k)){
  const btn=document.activeElement.closest('#tray button')&&k==='KeyE'?document.activeElement:$('tray').children[k==='KeyE'?selection:+k.slice(-1)-1];
  btn?.click();
 }
 if(k==='Space'&&!aim&&begin('keys'))setAim(22,36);
 if(k.startsWith('Arrow'))held.add(k)
};
window.onkeyup=e=>{
 held.delete(e.code);
 if(e.code==='Space'&&mode==='playing'&&['keys','tap'].includes(aim?.kind)){e.preventDefault();fire()}
};
function dialog(name,text,buttons){
 $('overlay').hidden=false;
 const d=$('dialog');d.innerHTML='<small>Sneeze Bandit</small><h1>'+name+'</h1>'+text;
 buttons.forEach(([label,fn,cls],i)=>{
  let b=document.createElement('button');b.textContent=label;b.className=cls??(i?'':'gold');b.onclick=fn;d.append(b)
 });
 d.querySelector('button').focus({preventScroll:true});
}
function help(back){
 dialog('How to play','<p>Tap a prop to inhale it. The last one loaded fires first. Tap slot 1 to put it back.</p><p>Drag from the gold pad toward the target. Drag farther for more power. Release to sneeze.</p><p>Use 1–3 to load. Hold Space and use arrows to aim. Release Space to fire. Z undoes a shot.</p><p>Trick mark • Deliver the pineapple via the ramp.</p>',[['Got it',back]])
}
$('help').onclick=()=>help(title);
function resume(){mode='playing';$('overlay').hidden=true;apply();ui();prev=performance.now()}
function pause(){
 if(mode!=='playing'&&mode!=='paused')return;
 mode='paused';cancel();held.clear();
 const toggle=(k,name)=>[name+(save[k]?' ✓':' –'),()=>{save[k]=!save[k];persist();enable(save.sound);soundIcon();pause()},'toggle'];
 dialog('Heist paused','<p>Trick mark • Use the ramp</p>',[['Resume',resume],['How to play',()=>help(pause)],['Title',title],toggle('sound','Sound'),toggle('motion','Motion'),toggle('left','Left hand'),toggle('tap','Tap aim'),toggle('contrast','Contrast')])
}
$('pause').onclick=pause;
window.addEventListener('blur',()=>{if(mode==='playing')pause()});
document.onvisibilitychange=()=>{if(document.hidden&&mode==='playing')pause()};
window.addEventListener('resize',()=>{if(aim)cancel();if(mode==='playing')pause()});
function end(){
 const count=prior+s.shots,won=1+(clean?2:0)+(flight?.ramp?4:0);
 save.best=Math.min(save.best||count,count);save.marks|=won;
 save.room=0;save.run=0;save.clean=true;persist();mode='result';
 const marks=[1,2,4].map(i=>save.marks&i?'★':'☆').join(' ');
 dialog('Pineapple delivered!','<div class="medals">'+marks+'</div><p>'+count+' shots • Best '+save.best+'</p><p>Delivery '+(won&2?' · Clean run':'')+(won&4?' · Ramp trick':'')+'</p><p>First heist complete. Try the other hatch route!</p>',[['Replay',()=>start(0)],['Title',title]])
}
const feedback={miss:'Back to the tray!',needBank:'Use the striped spring first!',dent:'Aim a heavy ball at the lower tape',heavy:'Try the bowling ball',tin:'The button needs a tin!',caught:'Guard alert! Send the chicken.',roof:'Roof hit! Aim lower.',locked:'Use the ball to unlock the hatch',switch:'Switch on!',ring:'High lock opened!',seam:'Smash!',squeak:'Chicken hat! 8 seconds',bell:'Ding! Now bank the next one.',ding:'Double ding!',cart:'Treasure found!',delivered:'Jackpot!'};
function hit(r){
 const b=flight;
 resolve(s,b,r);old=s.misses?trail:[];trail=[];say(feedback[r],1.65);
 cue(s.done?'win':s.misses?'miss':r);burst(b.x,b.y,s.misses?'#ff8064':'#ffde53',s.done?43:18);
 tag={result:r,x:b.x,y:b.y,age:0,text:s.misses?'Oops!':r==='squeak'?'SQUEAK!':r==='seam'?'CRACK!':r==='delivered'?'GOLD!':'DING!'};
 if(s.done){
  transition=1.22;
  if(s.room<2){save.room=s.room+1;save.run=prior+s.shots;save.clean=clean;persist()}
 }
 if(!s.done||s.room!==2)flight=null;
 ui()
}
function burst(x,y,c,n){
 if(!save.motion)return;
 for(let i=0;i<n;i++){
  const a=i*2.4,r=1+Math.random()*4;
  particles.push({x,y,vx:r*Math.cos(a),vy:r*Math.sin(a)+2.6,age:0,color:[c,'#fff',c,'#4effdd'][i%4]})
 }
}
function update(){
 elapsed+=dt;shotAge+=dt;messageTime-=dt;if(messageTime<=0&&$('message').textContent)say('',0);
 for(let p of particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=12*dt}
 particles=particles.filter(p=>p.age<.65);if(tag)tag.age+=dt;
 if(transition>0){
  transition=Math.max(0,transition-dt);
  if(!transition){if(s.room===2)end();else start(s.room+1)}
  return;
 }
 if(aim){
  if(held.size){
   const a=Number(held.has('ArrowUp'))-Number(held.has('ArrowDown'));
   const p=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
   setAim(aim.a+a*.58,aim.p+p*.8)
  }
 }else{
  const before=s.alarm;tick(s,dt);
  if(before&&!s.alarm){say('Guard is back • Squeak again!');ui()}
 }
 if(pull){pull.age+=dt;if(pull.age>=.24)pull=null}
 if(flight){
  const bank=flight.bank,r=advance(s,flight);
  if(!bank&&flight.bank){cue('spring');burst(flight.x,flight.y,'#ffc121',16)}
  trail.push([flight.x,flight.y]);if(r)hit(r);
 }
}
function circle(x,y,r,c){
 pen.fillStyle=c;pen.beginPath();pen.arc(x,6.6-y,r,0,Math.PI*2);pen.fill()
}
function label(x,y,text,c='#ffde61',size=.38){
 pen.save();pen.scale(.01,.01);pen.lineJoin='round';pen.textAlign='center';pen.font=Math.round(size*100)+'px Lilita, sans-serif';
 pen.lineWidth=9;pen.strokeStyle='#0a1537';pen.strokeText(text,x*100,(6.6-y)*100);
 pen.fillStyle=c;pen.fillText(text,x*100,(6.6-y)*100);pen.restore()
}
function render(){
 const t=elapsed, p=flight&&!transition?{...flight,spin:-flight.age*7,scale:Math.min(1,.28+shotAge*7)}:null;
 let visual=p,inhale=0;
 if(pull){
  const u=pull.age/.24;inhale=Math.sin(u*Math.PI);
  visual={key:pull.key,x:pull.x*(1-u)+u*2.76,y:pull.y*(1-u)+u*1.85+1.12*inhale,scale:1-u*.91,spin:5*u};
 }
 draw(s,{t,shot:visual,tag,shotAge,angle:heading,aim:!!aim,inhale,transition,motion:save.motion,botX:botX(s)});
 const w=Math.round(Math.min(2048,canvas.clientWidth*2));
 if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*9/16)}
 pen.setTransform(w/16,0,0,w/16,0,0);pen.clearRect(0,0,16,9);
 const [,wanted,x,y]=goal(s);
 if(!transition){
  const k=save.motion?.076*Math.sin(6*t):0;
  const pointer=y+(s.room===0&&!s.step?1.18:s.room===2&&s.alarm&&s.route?1:1.16)+k;
  const targetX=s.room===2&&!s.alarm?botX(s):x;
  const targetY=s.room===2&&s.alarm&&s.route==='ramp'?1.04:pointer;
  pen.beginPath();pen.moveTo(targetX-.178,6.6-targetY);pen.lineTo(targetX+.178,6.6-targetY);
  pen.lineTo(targetX,6.85-targetY);pen.closePath();pen.lineWidth=.067;pen.strokeStyle='#321953';pen.stroke();pen.fillStyle='#ffda33';pen.fill();
  if(s.room===0&&s.step)label(12.65,4.21,'2','#ffdf57',.46);
  if(s.room===2){
   if(s.alarm)label(10.36,3.28,Math.ceil(s.alarm)+'s','#63ffe4',.47);
   if(!s.route)label(14,1.46,'LOCKED','#ffb144',.282)
  }
  if(s.misses>=2 && wanted===s.stack[0]){
   const [a,p]=hint();
   label(8,4.95,'Try '+a+'°  ·  '+p+'%','#93ffe9',.32);
  }
 }
 for(let i=0;i<old.length;i+=4)circle(...old[i],.035,'#ffdaca85');
 for(let i=Math.max(0,trail.length-17);i<trail.length;i++)circle(...trail[i],.106-(trail.length-i)*.005,'#cffff7a0');
 if(preview){
  const points=preview.points;
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i],r=i===points.length-1?.135:.059;
   circle(x,y,r+.026,'#092342cf');circle(x,y,r,i%2?'#fff9dd':'#52ffe3')
  }
 }
 for(const a of particles){
  pen.save();pen.translate(a.x,6.6-a.y);pen.rotate(a.age*13+a.vx);pen.fillStyle=a.color;pen.globalAlpha=1-a.age/.65;pen.fillRect(-.042,-.075,.084,.15);pen.restore()
 }
 if(tag&&tag.age<.82&&!transition){
  pen.globalAlpha=Math.min(1,(.82-tag.age)*4);
  label(clamp(tag.x,1.5,14.4),Math.min(5.1,tag.y+.617+tag.age),tag.text,'#fff6b7',.51);pen.globalAlpha=1;
 }
 if(transition){
  label(8,4.3,s.room===2?'GETAWAY!':'ROOM CLEAR','#ffe465',.96);
  if(transition<.26&&s.room<2){pen.fillStyle='rgba(6,18,42,'+(1-transition/.26)+')';pen.fillRect(0,0,16,9)}
 }
}
function loop(now){
 const delta=Math.min(.125,(now-prev)*.001);prev=now;
 if(mode==='playing'){
  acc+=delta;
  while(acc>=dt&&mode==='playing'){acc-=dt;update()}
  if(mode==='playing')render();
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
