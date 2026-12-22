import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const pi=Math.PI, sin=Math.sin,cos=Math.cos;
const skin=0x9487df,rose=0xf885a7,scarf=0xea1745,ink=0x191536,cream=0xfff3d1,
 gold=0xffa712,mint=0x39f2d0,teal=0x008bab,steel=0x77839b,black=0x12081e;
const mats=new Map(), geos=new Map();
function shared(id,fn){
 if(!geos.has(id))geos.set(id,fn()); return geos.get(id)
}
function mat(c){
 if(c.isMaterial)return c;
 if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,
  specular:[steel,gold,teal,scarf,black].includes(c)?0x625752:0x24243a,
  shininess:c===skin?16:47}));
 return mats.get(c);
}
const light=c=>new T.MeshBasicMaterial({color:c});
const glow=light(0xffdf61), ice=light(0x5effe2), white=light(0xfff8d6);
function place(p,v,x=0,y=0,z=0){
 p.add(v);v.position.set(x,y,z);return v;
}
const group=(p,...xyz)=>place(p,new T.Group(),...xyz);
const mesh=(p,g,c,...xyz)=>place(p,new T.Mesh(g,mat(c)),...xyz);
function orb(p,c,x,y,z,s,h=s,d=s){
 let v=mesh(p,shared('s',()=>new T.SphereGeometry(1,22,15)),c,x,y,z);
 v.scale.set(s,h,d);return v;
}
function box(p,c,x,y,z,w,h,d,r=.07){
 const key=[w,h,d,r].join();
 return mesh(p,shared(key,()=>new RoundedBoxGeometry(w,h,d,2,r)),c,x,y,z)
}
const ring=(p,c,x,y,z,r,w)=>mesh(p,shared('t'+r+','+w,()=>new T.TorusGeometry(r,w,9,36)),c,x,y,z);
function tube(p,c,pts,r){
 return mesh(p,shared('p'+pts+r,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(t=>new T.Vector3(...t))),16,r,10)),c)
}
function star(p,x,y,z,size,c=gold){
 let geo=shared('star',()=>{
  let a=new T.Shape();
  for(let i=0;i<10;i++){
   let t=i*pi/5, k=i%2?.51:1;
   a[i?'lineTo':'moveTo'](sin(t)*k,cos(t)*k)
  }return new T.ExtrudeGeometry(a,{depth:.1,bevelThickness:.04,bevelSize:.04,bevelSegments:1});
 });
 const v=mesh(p,geo,c,x,y,z);v.scale.setScalar(size);return v
}
export function prop(p,k){
 let a=group(p);
 if(k==='ball'){
  orb(a,0x7819b5,0,0,0,.337);
  star(a,.077,-.03,.331,.161);
  for(let [x,y] of [[-.14,.075],[-.025,.168],[-.17,.187]])orb(a,black,x,y,Math.sqrt(.114-x*x-y*y),.046,.046,.019)
 }else if(k==='tin'){
  for(let i=0;i<3;i++)box(a,[steel,scarf,steel][i],0,(i-1)*.259,0,.467,i===1?.48:.081,.445,.036);
  box(a,cream,0,0,.221,.412,.265,.027);
  star(a,0,0,.24,.112,scarf);
  a.rotation.y=-.33;
 }else if(k==='chicken'){
  orb(a,gold,-.038,-.095,0,.247,.236,.201);
  orb(a,gold,.039,.089,0,.12,.21,.12);
  orb(a,gold,.09,.237,0,.168,.172,.143);
  for(let i=0;i<3;i++)orb(a,scarf,i*.075-.043,.392-.02*Math.abs(i-1),0,.06,.081,.058);
  orb(a,cream,.14,.29,.1,.079);orb(a,black,.165,.281,.168,.035);
  orb(a,0xff5303,.229,.175,.089,.114,.111,.094);
  orb(a,ink,.273,.175,.153,.06,.082,.044);
  orb(a,0xffcb29,-.1,-.12,.141,.142,.101,.083);
  for(let j of [-1,1])orb(a,0xff5303,j*.12,-.326,0,.103,.043,.11);
 }else{
  orb(a,0xeb8100,0,-.074,0,.256,.31,.256);
  for(let j=-2;j<=2;j++)for(let i=0;i<9;i++){
   const t=(i+.5*j)*2*pi/9,r=.215-j*j*.014;
   let v=box(a,gold,sin(t)*r,j*.103-.066,cos(t)*r,.146,.14,.081,.034);
   v.rotation.order='YXZ';v.rotation.set(-j*.28,t,.78)
  }
  for(let i=-2;i<=2;i++){
   const q=orb(a,i%2?gold:0xffc627,.071*i,.284-.028*Math.abs(i),0,.059,.173,.09);
   q.rotation.z=-.481*i
  }
 }
 return a;
}
function pippo(scene){
 const root=group(scene,1.47,0,.15),body=group(root),head=group(body);
 const ears=[],eyes=[],arms=[],feet=[],tails=[];
 for(let j of [-1,1]){
  let foot=group(root,j*.374,.206,j*.28);
  orb(foot,skin,0,.12,0,.32,.403,.341);
  orb(foot,skin,.046,0,.04,.38,.224,.389);
  for(let i=-1;i<=1;i++)orb(foot,0xffd0b1,.206+i*.124,-.075,.311-i*.065,.077,.081,.067);
  feet.push(foot)
 }
 orb(body,skin,0,.852,0,.603,.667,.577);
 for(let j of [-1,1]){
  let arm=group(body,j*.425,1.093,j*-.42);arms.push(arm);
  tube(arm,skin,[[0,0,0],[j*.196,-.132,.12],[j*.33,-.09,.21]],.139);
  orb(arm,skin,j*.365,-.03,.223,.163,.162,.124);
  for(let i=-1;i<2;i++)orb(arm,skin,j*(.494-.028*i*i),i*.113,.23,.094,.062,.066).rotation.z=i*j*.5;
  orb(arm,skin,j*.36,.123,.265,.062,.091,.059);
 }
 for(let i=0;i<2;i++){
  let tail=group(body,-.341,1.381,-.24);tails.push(tail);
  tube(tail,scarf,[[0,0,0],[-.43,-.07,0],[-.75,-.03-.16*i,.01],[-1.055+.106*i,.11-.205*i,.108]],.076).scale.z=.46
 }
 orb(body,scarf,0,1.337,.007,.519,.175,.541);
 orb(body,0xc70f3a,-.472,1.33,.12,.123);
 orb(head,skin,0,0,0,.778,.654,.68);
 for(let j of [-1,1]){
  const left=j<0;
  const e=group(head,left?-.6:.493,.03,left?.132:-.409);
  ears.push(e);
  orb(e,skin,0,0,0,.472,.685,.18);
  orb(e,rose,.011,.008,.066,.412,.595,.137);
  const carrier=group(head,left?.227:.604,.02,left?.563:.261);
  carrier.rotation.y=left?.17:.91;
  orb(carrier,ink,0,0,0,.287,.245,.102).rotation.z=.253*j;
  const eye=group(carrier,.043,-.006,.056);
  orb(eye,cream,0,0,0,.17,.164,.083);
  const pupil=group(eye,.042,0,.063);
  orb(pupil,0xb46523,0,0,0,.105,.133,.05);
  orb(pupil,black,.021,.003,.022,.083,.112,.062);
  orb(pupil,white,.01,.059,.084,.03);orb(pupil,white,.058,-.03,.075,.012);
  const brow=orb(carrier,black,-.013,.174,.102,.184,.04,.04);
  const cheek=orb(head,skin,left?.157:.576,-.219,left?.48:.22,.234,.179,.175);
  eyes.push({eye,pupil,brow,cheek,j});
 }
 orb(head,ink,.47,.029,.456,.207,.119,.109);
 const smile=orb(head,0x5b1539,.41,-.307,.458,.124,.112,.067);
 const hat=group(head,-.118,.532,0);
 orb(hat,gold,0,.06,0,.501,.375,.5);
 for(let i=0;i<42;i++){
  let a=2*pi*i/42;
  orb(hat,0xffae15,.468*cos(a),.052,.468*sin(a),.056,.102,.056);
 }
 orb(hat,0xffc121,-.064,.454,0,.121);
 // Tapered procedural trunk. The end ring follows the launch tangent.
 const trunk=group(head), count=22,segments=14,vertices=new Float32Array((count+1)*segments*3),idx=[];
 for(let i=0;i<count;i++)for(let j=0;j<segments;j++){
  const a=i*segments+j,b=i*segments+(j+1)%segments;
  idx.push(a,b,b+segments,a,b+segments,a+segments);
 }
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
 geo.setIndex(idx);mesh(trunk,geo,skin).frustumCulled=false;
 const tip=group(trunk);
 ring(tip,rose,0,0,0,.12,.032);
 orb(tip,0x62204c,0,0,0,.124,.124,.023);
 for(let i of [-1,1])orb(tip,black,i*.05,0,.02,.035,.065,.014);
 return (t,angle,aim,breath,kick,walk,reduced)=>{
  const amp=reduced?.12:1;
  const recoil=Math.exp(-((kick-.096)**2)/.009),lag=Math.exp(-((kick-.215)**2)/.016);
  const charge=aim?1:breath;
  const bob=.033*sin(t*4)*amp, lift=walk?.062*Math.abs(sin(14*t)):0;
  body.position.set(-.14*recoil*amp,bob-.058*charge+lift,0);
  feet.forEach((f,i)=>{f.position.y=.206+(walk?.155*Math.max(0,sin(t*14+i*pi)):0)});
  head.position.set(.046,1.943+.086*charge+.016*sin(t*3),0);
  hat.rotation.z=.2+.19*lag*amp;hat.position.y=.532+lag*.117*amp;
  smile.scale.y=.077+.084*recoil+.054*charge;
  ears.forEach((e,i)=>{
   e.rotation.z=(i?-.21:.24)+amp*(.064*sin(t*4)+lag*.39-.14*charge);
   e.rotation.y=(i?.42:-.22)+.19*recoil;
  });
  for(const {eye,pupil,brow,cheek,j} of eyes){
   eye.scale.y=kick<.177||t%3.73<.097?.074:1;
   pupil.position.y=.059*sin(angle)+(aim?0:.019*sin(t*2));
   brow.rotation.z=j*(.254+charge*.23);cheek.scale.y=.179+.088*charge;
  }
  arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.278+.53*charge+.696*recoil+.093*sin(t*5)*amp));
  tails.forEach((a,i)=>a.rotation.z=amp*(sin(t*7-i)*.11-.41*lag-.19*charge)+i*.128);
  const extend=aim||kick<.175, ax=extend?angle:.88+.21*sin(t*3)-lag*1.4;
  const endX=extend?1.53-head.position.x-body.position.x:1.382+.096*breath;
  const endY=extend?1.55-head.position.y-body.position.y+.079:-.055-lag*.457+.098*sin(4*t);
  
  function xy(u){
   let v=1-u;
   return [.532*v**3+3*.89*u*v*v+3*(endX-.335*cos(ax))*u*u*v+endX*u**3,
    -.1*v**3-3*(extend?.14:.48)*u*v*v+3*(endY-.335*sin(ax))*u*u*v+endY*u**3]
  }
  for(let i=0;i<=count;i++){
   let u=i/count,[x,y]=xy(u),[xx,yy]=xy(u+.001);
   const a=Math.atan2(yy-y,xx-x),r=.174-.084*u+.041*u**9+.022*charge*sin(pi*u);
   for(let j=0;j<segments;j++){
    let f=2*pi*j/segments;
    vertices.set([x-sin(a)*r*cos(f),y+cos(a)*r*cos(f),.524+r*sin(f)],(i*segments+j)*3)
   }
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
  tip.position.set(endX,endY,.524);tip.rotation.set(0,1.27,ax,'ZYX');
 }
}
function wheel(p,x,y,z,r){
 orb(p,ink,x,y,z,r,r,r*.534);
 ring(p,steel,x,y,z+.41*r,.64*r,.081*r);
 orb(p,gold,x,y,z+.489*r,.427*r,.427*r,.093)
}
function van(scene){
 const v=group(scene,14.66,0,0); v.rotation.y=.55;
 box(v,scarf,0,1.16,0,2.52,1.48,1.68,.228);
 box(v,cream,0,2.04,0,2.51,1.117,1.66,.232);
 box(v,scarf,0,2.525,0,2.26,.244,1.441,.108);
 box(v,steel,0,.55,0,2.558,.221,1.703);
 for(let j of [-1,1]){
  box(v,ink,.511*j,2,.823,.843,.696,.115,.135);
  box(v,0x265381,.511*j,2,.856,.766,.611,.104,.121);
  wheel(v,.79*j,.39,.796,.39);
 }
 const h=group(v,-1.253,1.392,0); h.rotation.y=-pi/2;
 box(h,ink,0,0,0,1.55,1.88,.144,.104);
 const gate=box(h,glow,0,0,.083,1.28,1.624,.092);
 box(h,0x3a1927,0,0,.127,1.11,1.475,.079);
 const door=group(h,0,.91,.198);
 box(door,scarf,0,-.91,0,1.505,1.82,.122);
 box(door,ink,0,-.61,.058,1.183,.74,.079);
 box(door,gold,0,-1.363,.074,.3,.078,.05);
 for(let j of [-1,1])orb(h,glow,j*.704,-.52,.177,.08,.104,.069);
 const ramp=group(scene,12.436,.265,.421);
 ramp.rotation.z=.265;
 box(ramp,steel,0,0,0,2.182,.142,.995);
 for(let j of [-1,1])box(ramp,gold,0,0,.482*j,2.205,.157,.064);
 return {v,door,ramp,gate}
}
function guard(scene){
 const bot=group(scene),core=group(bot,0,.885,0);
 orb(core,teal,0,0,0,.578,.614,.55);
 ring(core,steel,0,-.145,0,.551,.035).rotation.x=pi/2;
 for(let j of [-1,1])wheel(bot,j*.328,.299,.231,.288);
 ring(core,ink,0,0,.441,.313,.086);
 ring(core,gold,0,0,.505,.268,.035);
 orb(core,glow,0,0,.489,.25,.25,.101);
 const pupil=orb(core,ink,0,0,.579,.122,.148,.064);
 orb(core,white,-.039,.067,.64,.039);
 orb(core,steel,0,.561,0,.201,.094,.21);
 const siren=orb(core,scarf,0,.656,0,.153,.177,.153);
 const hat=prop(core,'chicken');hat.position.set(0,.981,0);hat.rotation.z=.36;
 return {core,bot,pupil,siren,hat}
}
function bell(scene,x,y){
 const g=group(scene,x,y,0);
 box(g,ink,0,2.6,-.1,.049,4,.052);
 ring(g,gold,0,.647,0,.154,.055);
 orb(g,gold,0,.09,0,.503,.531,.476);
 mesh(g,shared('b',()=>new T.CylinderGeometry(.472,.625,.473,32)),gold,0,-.182,0);
 ring(g,gold,0,-.426,0,.626,.054).rotation.x=pi/2;
 orb(g,0xff7116,0,-.517,0,.178);
 star(g,0,-.064,.565,.212,cream);
 return g;
}
function spring(scene){
 const g=group(scene);
 box(g,ink,0,.076,0,1.92,.136,.687);
 for(let j=-3;j<=3;j++)ring(g,steel,j*.226,.197,0,.142,.035);
 for(let i=-5;i<=5;i++)box(g,i%2?scarf:cream,i*.18,.35,0,.191,.175,.677,.033);
 return g;
}
function stack(scene){
 const g=group(scene,7.627,0,0);
 for(let i of [-1,1])for(let j of [0,1]){
  const b=group(g,i*.46,.627+1.26*j,0);b.rotation.y=-.065;
  box(b,0xd87732,0,0,0,.91,1.242,.746,.045);
  box(b,0xffb357,0,0,.371,.852,1.145,.042);
  box(b,0xe68b3b,0,0,.402,.233,1.184,.023);
  box(b,j?0x963838:scarf,0,0,.424,.91,.293,.035);
  for(let k=-1;k<=1;k++)box(b,j?0xbb6246:cream,k*.27,0,.451,.084,.288,.015,.005).rotation.z=-.42;
  box(b,cream,.18,-.341,.415,.325,.174,.018);
  for(let k=0;k<5;k++)box(b,ink,.072+k*.05,-.341,.428,.019,.118,.014);
 }
 return g;
}
function cart(scene){
 let g=group(scene,11.85,.82,0);
 for(let j of [-1,1])wheel(g,.48*j,-.58,0,.231);
 box(g,ink,0,-.28,0,1.55,.182,.746);
 box(g,teal,0,.14,0,1.567,.711,.726);
 for(let j=-4;j<=4;j++)box(g,steel,j*.172,.144,.368,.062,.678,.032);
 box(g,scarf,0,.55,0,1.742,.117,.817);
 let prize=prop(g,'prize'); prize.position.y=.808;prize.scale.setScalar(1.26);
 return g;
}
function shadow(scene,x,w){
 const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d');
 const grad=ctx.createRadialGradient(48,48,1,48,48,48);
 grad.addColorStop(0,'#06032ad9');grad.addColorStop(.58,'#0c062787');grad.addColorStop(1,'#10063400');
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
 return mesh(scene,shared('shadow'+w,()=>new T.PlaneGeometry(w,.43)),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,-.036,-.81)
}
function lighting(scene){
 scene.add(new T.HemisphereLight(0xfff6ff,0x9476ee,1.59));
 for(let [x,y,z,c,p] of [[4,7,4,0xffe0ab,2.177],[-4,3,-3,0x74e4ff,3.34],[3,5,-5,0xff76af,3.6]]){
  const l=new T.DirectionalLight(c,p); l.position.set(x,y,z);scene.add(l)
 }
}
export function createArt(canvas,icons){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 const scene=new T.Scene(), camera=new T.OrthographicCamera(0,16,6.6,-2.4,.1,80);
 lighting(scene);
 camera.position.set(0,2,24);camera.rotation.x=-Math.atan(2/24);
 const studio=new T.Scene(), cam=new T.OrthographicCamera(-.55,.55,.55,-.55,.1,20);
 cam.position.z=5;lighting(studio);renderer.setSize(128,128,false);
 const props={};
 for(const k of ['chicken','prize','ball','tin']){
  let o=prop(studio,k);renderer.render(studio,cam);
  icons[k]=canvas.toDataURL(); scene.add(o); props[k]=o;
 }
 const pose=pippo(scene),boxes=stack(scene),car=van(scene),robot=guard(scene);
 const pad=spring(scene),trolley=cart(scene);
 const bells=[bell(scene,8.8,2.2),bell(scene,12.65,3.2)];
 const sw=group(scene,10.6,1.85,0);
 box(sw,ink,0,-.91,0,.21,1.86,.224);
 box(sw,teal,0,0,0,1.284,1.25,.39,.18);
 orb(sw,ice,0,0,.19,.436,.436,.11);
 star(sw,0,0,.32,.237,ink);
 const hoop=group(scene,9,3.8,0);
 box(hoop,steel,0,1.82,-.11,.085,2.52,.076);
 ring(hoop,ink,0,0,0,.558,.129);
 ring(hoop,glow,0,0,.075,.546,.084);
 star(hoop,0,0,0,.325);
 const shade=[shadow(scene,1.28,3.07),shadow(scene,7.627,2.72),shadow(scene,14.48,4.14),shadow(scene,11,1.68),shadow(scene,11.85,2.51),shadow(scene,7.4,2.47),shadow(scene,0,1)];
 return (s,v)=>{
  const {room,step,route}=s,{t,shot,shotAge,angle,aim,inhale,transition,motion,botX}=v;
  const width=Math.round(Math.min(1920,canvas.clientWidth*Math.min(2,devicePixelRatio)));
  if(width && canvas.width!==width)renderer.setSize(width,Math.round(width*9/16),false);
  const play=room===2,stock=room===1,active=!!s.alarm;
  const age=motion?(v.tag?.age??9):9;
  const reaction=v.tag?.result,smash=reaction==='seam'&&age<.37;
  const escape=motion&&play&&s.done?Math.max(0,1.02-transition):0;
  const surprised=active&&motion?Math.max(0,1-(8-s.alarm)/.52):0;
  pose(t,angle,aim,inhale,shotAge,transition,!motion);
  boxes.visible=shade[1].visible=smash||(stock?!step:play&&route!=='ramp');
  boxes.rotation.z=reaction==='dent'&&age<.4?sin(age*35)*(.4-age)*.15:0;
  boxes.scale.y=smash?1-(age/.37)**2:1;
  boxes.children.forEach((part,i)=>{part.rotation.z=smash?(i>1?-1:1)*age*2.3:0});
  boxes.position.x=7.627+(smash?age*1.78:0);
  bells.forEach((b,i)=>{b.visible=!room && i===step;b.rotation.z=.053*sin(t*3)});
  sw.visible=stock&&step===1;trolley.visible=shade[4].visible=stock&&step===2;
  trolley.rotation.z=transition&&reaction==='cart'&&motion?-Math.min(age*2.3,.94):0;
  trolley.children.at(-1).position.y=.808+(transition&&stock&&motion?1.42*sin(age*2.57):0);
  hoop.visible=stock&&step===2||play&&!route; hoop.rotation.y=.38*sin(t*4);
  pad.visible=shade[5].visible=(!room&&step===1)||play&&route==='spring';
  shade[5].position.x=pad.position.x=play?5.3:7.4;
  car.v.position.x=14.66+escape*escape*7.2;
  car.v.position.y=escape?.07*sin(escape*22):0;
  shade[2].position.x=car.v.position.x;
  car.v.visible=car.ramp.visible=shade[2].visible=robot.bot.visible=shade[3].visible=play;
  const open=route?(s.done?Math.max(0,1-age*3.6):(['seam','ring'].includes(reaction)?Math.min(1,age*4.4):1)):0;
  car.door.rotation.x=-2.27*open;
  car.ramp.scale.x=Math.max(.003,open);
  car.ramp.visible=play&&route==='ramp';
  shade[3].position.x=robot.bot.position.x=active?10.36+surprised*.5:botX;
  robot.bot.position.y=active?1.12+.12*sin(t*8)+.44*sin(pi*surprised):0;
  robot.core.rotation.y=active?.62+surprised*pi*2:-.62;
  robot.core.rotation.z=.08*sin(t*5)+(active?.34:0);
  robot.siren.material=active?ice:sin(t*8)>0?lightRed:mat(scarf);
  robot.pupil.position.x=.042*sin(t*4);
  robot.hat.visible=active;robot.hat.position.y=.981+.31*surprised;
  shade[6].visible=!!shot;
  for(const k in props){
   const o=props[k];o.visible=shot?.key===k;if(!o.visible)continue;
   o.position.set(shot.x,shot.y+.08,1); o.rotation.z=shot.spin;
   o.scale.setScalar(shot.scale);shade[6].position.x=shot.x;
   shade[6].material.opacity=Math.max(.15,1-shot.y/4);
  }
  renderer.render(scene,camera)
 }
}
const lightRed=light(0xff2856);
