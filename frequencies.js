"use strict";
const $=id=>document.getElementById(id);
const audio=$("audio"),vol=$("volume"),toggle=$("toggle"),stop=$("stop");
let ctx,gain,source,queue=[],index=-1;
function navigate(){
 const links=[...document.querySelectorAll("nav a")];
 const active=links.find(a=>a.hash===location.hash)||links[0];
 for(const link of links){
  $(link.hash.slice(1)).hidden=link!==active;
  if(link===active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
 }
 if(location.hash)window.scrollTo(0,0);
}
window.addEventListener("hashchange",navigate);navigate();
$("lights").onclick=()=>{
 $("lights").setAttribute("aria-pressed",String(document.body.classList.toggle("lit")));
};
function update(on){
 document.body.classList.toggle("playing",on);
 toggle.textContent=on?"Pause":"Play";
 toggle.disabled=stop.disabled=!source&&!ctx;
}
function clearDesk(){
 const old=ctx;
 ctx=gain=null;
 if(old)old.close();
 audio.pause();
 audio.removeAttribute("src");audio.load();
 if(source)URL.revokeObjectURL(source);
 source=null;
 $("title").textContent="Ready to play";$("mode").textContent="Listening desk";
 update(false);
}
function failed(){clearDesk();$("title").textContent="Playback unavailable. Try another source."}
function level(){
 audio.volume=Number(vol.value)/100;
 if(gain)gain.gain.setTargetAtTime(audio.volume*.075,ctx.currentTime,.06);
}
vol.oninput=level;level();
stop.onclick=clearDesk;
window.addEventListener("pagehide",clearDesk);
for(const button of document.querySelectorAll("[data-tone]")){
 button.onclick=async()=>{
  clearDesk();
  try{
   const current=ctx=new AudioContext();
   gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
   for(const ratio of [1,1.5,2,2.002,2.4]){
    const wave=ctx.createOscillator();
    wave.frequency.value=Number(button.dataset.tone)*ratio;
    wave.connect(gain);wave.start();
   }
   level();
   $("mode").textContent="Lounge";$("title").textContent=button.textContent;
   await current.resume();if(ctx===current)update(true);
  }catch{failed()}
 };
}
async function playFile(){
 const key=source;
 try{await audio.play();if(key===source)update(true)}
 catch{if(key===source)failed()}
}
function choose(i){
 clearDesk();index=i;source=URL.createObjectURL(queue[i]);audio.src=source;
 $("mode").textContent="Record "+(i+1)+" / "+queue.length;
 $("title").textContent=queue[i].name;
 playFile();
}
audio.onended=()=>index+1<queue.length?choose(index+1):clearDesk();
audio.onpause=()=>{if(source&&audio.paused)update(false)};
toggle.onclick=async()=>{
 if(ctx){
  const current=ctx;
  try{
   if(current.state==="running")await current.suspend();else await current.resume();
   if(ctx===current)update(ctx.state==="running");
  }catch{if(ctx===current)failed()}
 }else if(source){
  if(audio.paused)playFile();else audio.pause();
 }
};
$("picker").onchange=e=>{
 if(!e.target.files.length)return;
 clearDesk();queue=Array.from(e.target.files);$("queue").replaceChildren();
 queue.forEach((file,i)=>{
  const li=document.createElement("li"),button=document.createElement("button");
  button.textContent=file.name;button.onclick=()=>choose(i);
  li.append(button);$("queue").append(li);
 });
};
