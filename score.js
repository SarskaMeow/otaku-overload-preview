// Last Train in Violet. Fixed original 32-bar score at 120 bpm.
// Render once on demand, without downloads or a background audio service.
let master;
function soundcheck(){
 if(master)return master;
 const rate=22050,n=rate*64,mix=new Float32Array(n);
 function note(start,midi,duration,level,type){
  const hz=440*2**((midi-69)/12),at=Math.round(start*rate);
  for(let i=0;i<duration*rate&&at+i<n;i++){
   const t=i/rate,phase=2*Math.PI*hz*t;
   let voice=Math.sin(phase)+.22*Math.sin(phase*2.001)+.08*Math.sin(phase*3);
   if(type==="kick")voice=Math.sin(phase+18*(1-Math.exp(-30*t)));
   if(type==="hat")voice=Math.sin(i*i*3.377);
   const env=Math.min(1,t/.008,(duration-t)/.035)*Math.exp(-3*t/duration);
   mix[at+i]+=voice*env*level;
  }
 }
 const chords=[[45,60,64,71,76],[41,60,64,69,72],[48,60,64,67,74],[43,59,62,69,74],
               [45,60,64,67,72],[41,57,60,67,72],[38,57,62,65,72],[40,56,59,62,71]];
 for(let bar=0;bar<32;bar++){
  const c=chords[bar%8],t=bar*2;
  note(t,c[0],2.5,.21);
  for(let j=1;j<5;j++)note(t+j*.016,c[j],2.6,.067);
  for(let beat=0;beat<8;beat++){
   const when=t+beat/4;
   const pitch=c[[1,2,3,4,2,3,1,2][beat]]+(bar>=16&&bar<24?12:0);
   if(bar<28||beat%2===0){
    note(when,pitch,.65,.11);
    note(when+.375,pitch,.6,.035);
   }
   if(bar>=4&&bar<28){
    if([0,4,7].includes(beat))note(when,31,.34,.29,"kick");
    if(beat%2)note(when,0,.095,.06,"hat");
    if(beat===2||beat===6)note(when,0,.18,.12,"hat");
   }
  }
 }
 const bytes=new ArrayBuffer(44+n*2),v=new DataView(bytes);
 function tag(i,s){for(const ch of s)v.setUint8(i++,ch.charCodeAt(0))}
 tag(0,"RIFF");v.setUint32(4,36+n*2,true);tag(8,"WAVEfmt ");
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
 tag(36,"data");v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)v.setInt16(44+i*2,30000*Math.tanh(mix[i])*Math.min(1,(n-i)/rate/2),true);
 master=new Blob([bytes],{type:"audio/wav"});
 return master;
}