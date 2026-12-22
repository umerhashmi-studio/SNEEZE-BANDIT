// A room is 16 units wide. Render depth never changes a hit.
export const items = {
  chicken: {name:'Chicken',factor:1.10, r:.24},
  ball: {name:'Ball',factor:.82, r:.29},
  tin: {name:'Tin',factor:1, r:.23},
  prize: {name:'Pineapple',factor:1, r:.26}
};
export const rooms = ['Produce','Stockroom','Loading bay'];
export const trays = [['chicken'],['tin','ball'],['prize','ball','chicken']];
export const dt = 1/60;
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export function fresh(room=0){
  return {room,stack:[],step:0,route:'',alarm:0,clock:0,misses:0,shots:0,done:false};
}
export function load(s,key){
  if(s.stack.length>=3 || s.stack.includes(key) || !trays[s.room].includes(key))return false;
  s.stack.unshift(key);
  return true;
}
export function goal(s){
  if(s.done)return [s.room===2?"Pineapple delivered!":"Room clear!",null,0,0];
  if(s.room===0)return s.step?['Bounce off the spring into bell 2','chicken',7.4,.52]:
    ['Hit the brass bell','chicken',8.8,2.2];
  if(s.room===1)return [
    ['Break the red tape with the ball','ball',6.7,.73],
    ['Hit the green button with the tin','tin',10.6,1.85],
    ['Tip the cart or hit the high ring','ball',11.85,.82]
  ][s.step];
  if(s.alarm<=0)return ['Lob the chicken past the guard','chicken',11.9,1.1];
  if(!s.route)return ['Break the tape or hit the high ring','ball',6.7,.73];
  return s.route==='spring'?['Bounce the prize off the spring','prize',5.3,.49]:
    ['Roll the pineapple up the ramp','prize',12.1,.42];
}
export function launch(key,angle,power){
  const a=clamp(angle,-15,75)*Math.PI/180;
  const v=(8+8*clamp(power,0,100)/100)*items[key].factor;
  return {key,x:3,y:1.55,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:items[key].r,bank:false,age:0};
}
export const botX=s=>s.alarm>0 ? 11.86 : 11+.78*Math.sin(s.clock*1.75);
export function tick(s,dt){
  s.clock+=dt;
  s.alarm=Math.max(0,s.alarm-dt);
}
// Each result is terminal except a bank. Callers own all state transitions.
export function advance(s,b){
  const {key:k,r}=b;
  const prev=b.y;
  b.age+=dt;
  b.x+=b.vx*dt; b.y+=(b.vy-6*dt)*dt; b.vy-=12*dt;
  const {x,y}=b;
  const hit=(i,j,d)=>Math.hypot(i-x,j-y)<d+r;
  const landed=(i,w,h)=>!b.bank && Math.abs(x-i)<=w && prev>=h+r && y<=h+r;
  if(s.room===0){
    if(!s.step && hit(8.8,2.2,.59))return 'bell';
    if(s.step){
      if(landed(7.4,1.04,.43)){
        b.bank=true; b.vy=9.15; b.vx=6.5; b.y=.43+r;
      }
      if(hit(12.65,3.2,.65))return b.bank?'ding':'needBank';
    }
  }else{
    const stock=s.room===1;
    const boxes=stock?!s.step:s.route!=='ramp';
    if(boxes && x>=6.72-r && x<=8.53+r && y<2.52+r){
      if(k==='ball' && y<1.39 && Math.hypot(b.vx,b.vy)>6 && !s.route)return 'seam';
      return 'dent';
    }
    if((stock?s.step===2:!s.route) && hit(9,3.8,.56))return k==='ball'?'ring':'heavy';
    if(stock){
      if(s.step===1 && hit(10.6,1.85,.65))return k==='tin'?'switch':'tin';
      if(s.step===2 && hit(11.85,.82,.71))return k==='ball'?'cart':'heavy';
    }else{
      if(k==='chicken' && (hit(botX(s),.95,.83) || x>11.4 && y<=2.55))return 'squeak';
      if(k==='prize' && s.route==='spring' && landed(5.3,.9,.36)){
        b.y=.36+r; b.bank=true; b.x=5.02;
        const flight=(13.6-b.x)/5.42;
        b.vx=5.42; b.vy=(1.29-b.y)/flight+6*flight;
      }
      if(!s.alarm && x>=botX(s)-.54 && y<2.3)return k==='chicken'?'squeak':'caught';
      if(k==='prize' && s.route==='ramp' && !b.bank && x>=11.32 && x<=13.3 && y<r+.34+(x-11.32)*.48){
        b.bank=true; b.ramp=true; b.vx=5;
      }
      if(b.ramp)b.y=.41+(x-11.32)*.408;
      if(x>=13.6){
        if(!s.alarm)return 'caught';
        if(k!=='prize'||!s.route)return 'locked';
        return y>=.84 && y<=2.02?'delivered':'roof';
      }
    }
  }
  if(y<=r || x>15.6 || y>6.55 || b.age>3)return 'miss';
}
export function resolve(s,b,result){
  s.shots++;
  if(['bell','ding','switch','cart','ring','seam','squeak','delivered'].includes(result)){
    s.misses=0;
    if(s.room<2){s.step++;s.done=s.step===(s.room===0?2:3)}
    else if(result==='squeak')s.alarm=8;
    else if(result==='delivered')s.done=true;
    else s.route=result==='ring'?'spring':'ramp';
  }else{
    s.misses++;
    // A return chute sends missed props to the tray. Keep the other slots in order.
  }
}
export function trace(s,key,a,p){
  const forecast={...s};
  const b=launch(key,a,p), points=[[b.x,b.y]];
  let result;
  for(let i=0;i<185 && !result;i++){
    tick(forecast,dt);
    result=advance(forecast,b);
    if(i%3===2 || result)points.push([b.x,b.y]);
  }
  return {points,result,b};
}
