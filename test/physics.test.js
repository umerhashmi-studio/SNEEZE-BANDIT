import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,launch,advance,tick,dt,trace,resolve,goal} from '../src/physics.js';
function shoot(s,angle,power,result){
 const k=s.stack.shift();
 const predicted=trace(s,k,angle,power);
 const b=launch(k,angle,power);
 let r;
 for(let i=0;i<185&&!r;i++){tick(s,dt);r=advance(s,b)}
 assert.equal(r,result);
 assert.equal(predicted.result,r);
 assert.equal(predicted.b.x,b.x);
 assert.equal(predicted.b.y,b.y);
 resolve(s,b,r);
 return b;
}
test('Produce requires both bells and a spring',()=>{
 const s=fresh();
 load(s,'chicken');shoot(s,22,32,'bell');assert.equal(s.done,false);
 load(s,'chicken');shoot(s,-5,31,'ding');assert.equal(s.done,true);
});
test('Stockroom requires mass, then a tin, then either release',()=>{
 for(const high of [false,true]){
  const s=fresh(1);
  load(s,'tin');load(s,'ball');assert.equal(load(s,'ball'),false);
  shoot(s,4,28,'seam');shoot(s,26,59,'switch');
  load(s,'ball');high?shoot(s,41,72,'ring'):shoot(s,25,66,'cart');
  assert.equal(s.done,true);
 }
});
for(const high of [false,true])test('Loading bay via '+(high?'spring':'ramp'),()=>{
 const s=fresh(2);
 for(const k of ['prize','ball','chicken'])assert.equal(load(s,k),true);
 assert.equal(load(s,'tin'),false);
 shoot(s,55,30,'squeak');assert.equal(s.alarm,8);
 high?shoot(s,41,72,'ring'):shoot(s,4,28,'seam');
 const b=high?shoot(s,-15,26,'delivered'):shoot(s,12,56,'delivered');
 assert.equal(b.bank,true);assert.equal(!!b.ramp,!high);assert.equal(s.done,true);
});
test('An expired distraction protects the unlocked van',()=>{
 const s=fresh(2);s.route='ramp';s.alarm=3;tick(s,4);
 assert.equal(goal(s)[1],'chicken');
 load(s,'prize');shoot(s,12,56,'caught');assert.equal(s.done,false);
});
test('Wrong item cannot open the tape',()=>{
 const s=fresh(1);load(s,'tin');shoot(s,4,28,'dent');assert.equal(s.step,0)
});
test('The HUD can read the goal during every clear transition',()=>{
 for(const room of [0,1,2]){
  const s={...fresh(room),step:room===1?3:2,done:true};
  assert.ok(goal(s)[0]);
 }
});
