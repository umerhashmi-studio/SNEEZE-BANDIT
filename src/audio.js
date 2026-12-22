let ctx,master;
export function enable(on){
 try{
  if(!ctx){
   ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
  }
  master.gain.value=on?.42:0;
  ctx.resume().catch(()=>{});
 }catch{}
}
function sound(f,to,d,amp,delay=0,type='sine'){
 if(!ctx)return;
 const t=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator();
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.013);
 g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(master);o.start(t);o.stop(t+d)
}
function air(){
 if(!ctx)return;
 const n=ctx.sampleRate*.26|0,b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=(Math.random()-.5)*.59*(1-i/n)**2;
 const o=ctx.createBufferSource(),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=2130;
 o.buffer=b;o.connect(f).connect(master);o.start()
}
export function cue(id){
 switch(id){
  case 'fire':air();sound(574,63,.385,.52,0,'triangle');sound(156,44,.37,.52);break;
  case 'load':sound(252,869,.24,.32,0,'triangle');break;
  case 'spring':sound(233,843,.359,.54);sound(1051,310,.293,.26,.06);break;
  case 'miss':sound(334,94,.47,.33,0,'triangle');break;
  case 'seam':air();sound(147,46,.37,.51);break;
  case 'squeak':sound(723,1426,.169,.3);sound(1260,632,.192,.41,.122);break;
  case 'win':case 'bell':case 'ding':
   (id==='win'?[523,659,784,1046,1318]:[880,1320,1760]).forEach((f,i)=>sound(f,f,.69,.297,.077*i));break;
  default:sound(452,598,.151,.38);
 }
}
