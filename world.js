"use strict";
const read=(k,d="")=>{try{return localStorage.getItem("oo.v1."+k)??d}catch{return d}};
function write(k,v){try{localStorage.setItem("oo.v1."+k,v)}catch{}}
let previous=null,podcast=false;
function saveSession(){
 if(podcast){previous={podcast:true,at:audio.currentTime};return}
 if(started!==null||replaying){previous={venue:true,at:audio.currentTime};return}
 if(!source&&!ctx)return;
 previous={queue:queue.slice(),index,at:audio.currentTime,src:source?audio.currentSrc:null,
 bed:ctx?Object.keys(beds).find(k=>beds[k][0]===$("title").textContent)||rooms[currentRoom]?.bed:null,
 track:index>=0?queue[index]:collection.find(t=>t.name===$("title").textContent),level:vol.value,layer:layerVolume};
}
function endSession(){
 if(podcast)write("position",audio.ended?0:audio.currentTime);
 podcast=false;
}
function startEpisode(at){
 if(!podcast){
  saveSession();clearDesk();podcast=true;
  source="whisper.mp3";audio.src=source;
  $("mode").textContent="Nekomi & friends";
  $("title").textContent="EchoHeart Whisper · 01";
  queueView();
 }
 audio.currentTime=at;
 playFile();
}
audio.addEventListener("error",()=>{if(podcast){failed();$("podState").textContent="Recording unavailable. Use the private package."}});
audio.addEventListener("timeupdate",()=>{
 if(!podcast)return;
 $("podProgress").max=audio.duration||186;
 $("podProgress").value=audio.currentTime;
 if(Math.floor(audio.currentTime)%4===0)write("position",Math.floor(audio.currentTime));
});
$("playPod").onclick=()=>podcast?toggle.click():startEpisode(+read("position"));
$("savePod").onclick=()=>{write("podFav",read("podFav")==="yes"?"no":"yes");podUI()};
function podUI(){
 const saved=read("podFav")==="yes";
 $("savePod").textContent=saved?"♥ Saved":"♡ Save";
 $("savePod").setAttribute("aria-pressed",saved);
 const t=podcast?audio.currentTime:+read("position");
 $("playPod").textContent=podcast?audio.paused?"Resume":"Pause":t>0?"Continue · "+stamp(t):"Play episode 1";
 $("podProgress").value=t;
 $("podState").textContent=podcast?stamp(t)+" / "+stamp(audio.duration||186):t>0?"Last heard at "+stamp(t):"Episode 1 · 03:06";
}
for(const [t,title] of [[0,"Nekomi introduces the show"],[14,"Akari on drums"],[22,"Sera checks the sound"],[28,"Aoi introduces the bass"]]){
 $("chapters").append(button(stamp(t)+"　"+title,()=>startEpisode(t)));
}
$("restore").onclick=()=>{
 if(!previous)return;
 const s=previous;previous=null;clearDesk();if(s.venue){startShow(false);audio.currentTime=s.at;$("sources").close();return}if(s.podcast){startEpisode(s.at);$("sources").close();return}queue=s.queue;vol.value=s.level;layerVolume=s.layer;level();
 if(s.bed)ambience(s.bed,s.track);
 else if(s.index>=0)choose(s.index);
 else if(s.track){queue=[s.track];choose(0)}
 if(source)audio.currentTime=s.at;
 $("sources").close();
};
$("shuffle").onclick=()=>{
 for(let i=queue.length-1;i>index+1;i--){
  const j=index+1+Math.floor(Math.random()*(i-index));
  [queue[i],queue[j]]=[queue[j],queue[i]];
 }
 queueView();renderQueue();
};
function renderQueue(){
 $("restore").disabled=!previous;
 $("upNext").replaceChildren(...queue.map((t,i)=>{
  const li=el("li");li.append(button(t.name,()=>{choose(i);$("sources").close()}));return li;
 }));
}
$("sourceMenu").onclick=()=>{renderQueue();$("sources").showModal()};
$("mini").onclick=()=>{const mini=document.querySelector("footer").classList.toggle("compact");$("mini").textContent=mini?"+":"−";$("mini").setAttribute("aria-pressed",mini)};
for(const modal of document.querySelectorAll("dialog"))modal.addEventListener("click",e=>{if(e.target.closest("a"))modal.close()});
$("find").onclick=()=>{$("finder").showModal();$("searchAll").oninput()};
$("searchAll").oninput=()=>{
 $("results").replaceChildren(...Object.entries({...pages,...Object.fromEntries(Object.entries(rooms).map(([k,v])=>[k,[v.title]])),...people}).filter(([k,v])=>v[0].toLowerCase().includes($("searchAll").value.toLowerCase())).map(([k,v])=>link(v[0],"#"+k)));
};
$("recordSearch").oninput=()=>Array.from($("shelf").children).forEach(item=>{if(item.tagName!=="SELECT")item.hidden=!item.textContent.toLowerCase().includes($("recordSearch").value.toLowerCase())});
$("archiveSearch").oninput=()=>{
 const q=$("archiveSearch").value.toLowerCase();
 $("archiveResults").replaceChildren(...Object.entries(people).filter(([k,v])=>(v.join(" ")+" Girls of Phantom rock").toLowerCase().includes(q)).map(([k,v])=>link(v[0]+" · "+v[1],"#"+k)));
};
$("archiveSearch").oninput();
for(const [key,[name,role]] of Object.entries(people)){
 const a=link("","#"+key);a.append(el("strong",name),el("span",role));$("lineup").append(a);
}
for(const s of directory)$("dial").append(link(s.name+" · "+s.genre,"#radio"));
const catalogue=window.privateCases;
let lastCase="",released=[];
function showCase(){
 if(!catalogue)return;
 const elapsed=Math.max(0,Math.floor((Date.now()-Date.parse(catalogue.epoch_start_iso))/60000));
 const c=catalogue.free_cases_pool[Math.floor(elapsed/10080)%catalogue.free_cases_pool.length];
 const archive=$("caseMode").selectedIndex===1;
 const minute=archive?Infinity:elapsed%10080;
 const signature=minute+":"+c.case_id;
 if(lastCase===signature)return;
 lastCase=signature;
 released=c.timeline.filter(t=>t.offset_mins<=minute);
 const next=c.timeline.find(t=>t.offset_mins>minute);
 $("caseTitle").textContent=c.title;
 $("clueTime").textContent=released.length+" posts · "+(next?"Next clue in "+(next.offset_mins-minute)+" min":"All clues available");
 $("threads").replaceChildren(...released.map((t,i)=>{
  const post=el("article");post.append(el("small",t.author+" · "+t.author_badge),el("p",t.message),button("Pin evidence",()=>pin(i)));return post;
 }));
 $("decoder").onsubmit=e=>{
  e.preventDefault();
  const ok=$("answer").value.trim().toUpperCase()===c.required_passcode;
  $("verdict").textContent=ok?"Solved locally. Replay the full thread in the archive.":"Check the time of day and the room number.";
  if(ok)write("solved",c.case_id);
 };
}
function pin(i){
 if($("pins").querySelector('[data-pin="'+i+'"]'))return;
 const t=released[i],li=el("li",t.author+" · "+t.message);
 li.dataset.pin=i;li.append(button("Remove",()=>li.remove()));$("pins").append(li);
}
$("notes").value=read("notes");$("notes").oninput=()=>write("notes",$("notes").value);
$("clearNotes").onclick=()=>{$("notes").value="";write("notes","");$("pins").replaceChildren()};
$("investigate").onclick=()=>{$("threads").focus();$("threads").scrollIntoView({block:"center"})};
$("caseMode").onchange=showCase;

const journal={
 otaku:[
 ["Manga · The missing panel","Draw a closed door, then a wet umbrella leaning against a chair. You supplied the arrival yourself. Add a middle panel of a hand turning a key. Does the pause make the arrival feel cautious or familiar?"],
 ["Anime · Listen off screen","Sketch a station platform. Imagine the doors closing before you see the train. Now reverse that order. Try describing the same departure once from inside the carriage and once from the empty platform."],
 ["Festival notebook","In the festival illustration, find the lantern nearest the viewer. Follow the smaller lights toward the crowd. Try laying out three panels using their changing scale to lead the eye."],
 ["Streetwear & collecting","Choose two colors from the bookshop spread. Imagine a jacket and a pin that share one of those colors. Which element would still be recognizable at thumbnail size?"],
 ["Arcade · Pattern memory","Memorize the sequence, then repeat it after it disappears."] ],
 echo:[
 ["Sakuraoka","Begin at the academy gate. Follow the light music club to the classroom and listen to the group’s campus catch-up."],
 ["The light music room","Nekomi plays guitar and sings. Sera plays keyboards and keytar, Akari plays drums and Aoi plays bass. Explore each musician in the character index."],
 ["The Sub-Stage","Explore the preserved cavern illustration. Further story chapters, familiar histories and publications await editorial approval."] ],
 community:[
 ["Café notice","The reading table is open to guests. Try the manga challenge with a friend and compare what you each imagined between panels."],
 ["House rules","Keep names and locations private. Ask before sharing someone’s work. Leave space for other interpretations and mark spoilers."],
 ["Help & reporting","There is no message submission or reporting inbox in this preview. If you encounter unwanted contact on a linked service, leave the conversation and use that provider’s block and report controls. No community events are booked."] ]
};
function features(){
 const box=$("features");box.replaceChildren();
 journal[page].forEach(([name,text],i)=>{
  const piece=el("article");piece.append(el("h2",name),el("p",text));box.append(piece);
  if(page==="echo"){
   const img=el("img");img.src=["gate","class","cavern"][i]+".webp";img.alt=name;img.loading="lazy";piece.prepend(img);
   if(i===1)for(const [k,[n]] of Object.entries(people))piece.append(link(n+" → ","#"+k));
  }
  if(page==="otaku"&&i===4){
   const status=el("p");status.role="status";let code="",attempt="",ready=false;
   piece.append(status,button("Start",()=>{
    ready=false;attempt="";code=Array.from({length:5},()=>Math.random()<.5?"夜":"星").join("");
    status.textContent=code;setTimeout(()=>{status.textContent="Your turn";ready=true},2700);
   }));
   for(const symbol of ["夜","星"])piece.append(button(symbol,()=>{
    if(!ready)return;
    attempt+=symbol;status.textContent=attempt;
    if(attempt.length===5){status.textContent+=attempt===code?" · Matched!":" · Try again";ready=false}
   }));
  }
 });
}
const worldClock={zone:moonShow.zone,dayparts:["midnight","morning","afternoon","evening"]};
const hour=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",hourCycle:"h23",timeZone:worldClock.zone});
function worldTick(){
 if(document.hidden)return;
 document.body.dataset.audio=podcast?"pod":ctx?"room":replaying||started!==null?"venue":"music";
 const now=Date.now();
 document.body.dataset.light=worldClock.dayparts[Math.floor(Number(hour.format(now))/6)];
 if(page==="mysteries")showCase();
 if(page==="music"){
  const slot=occurrence(moonShow,now);
  $("concertClock").textContent=slot.phase+" · "+stamp(slot.live?slot.position:Math.ceil((slot.next-now)/1000));
 }
 if(["podcasts","episode"].includes(page))podUI();
 $("achievements").textContent=read("solved")?"Guest case solved · "+read("solved"):"Guest mode · Local preferences";
}
function district(key){
 const primary=["podcasts","episode"].includes(page)?"podcasts":page==="profile"?"phantom":["room","radio","stage","records","artists","lounge"].includes(page)?"music":page;
 for(const a of menu.querySelectorAll("a"))if(a.hash==="#"+primary)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
 if(Object.hasOwn(journal,page))features();
 $("recent").textContent=recent.length?"Recently heard · "+recent.map(id=>directory.find(s=>s.id===id)?.name).join(", "):"Listening history appears after you mark a station as heard.";
 $("chapters").hidden=page!=="episode";
 if(["podcasts","episode","mysteries","phantom","music"].includes(page)){
  const h=document.querySelector("main>section:not([hidden]) h1");
  if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
 }
 worldTick();
}
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
$("rest").checked=read("still")==="1";
function motion(){
 const off=document.hidden||reduced.matches||$("rest").checked;
 document.body.classList.toggle("static",off);
 for(const anim of document.getAnimations())if(anim.effect?.getTiming().iterations===Infinity)off?anim.pause():anim.play();
}
$("rest").onchange=()=>{write("still",+$("rest").checked);motion()};
reduced.addEventListener("change",motion);
document.addEventListener("visibilitychange",()=>{motion();worldTick()});
for(const node of document.querySelectorAll(".living,.hero")){
 node.addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse"||document.body.classList.contains("static"))return;
  const x=(e.clientX-node.getBoundingClientRect().left)/node.clientWidth;
  node.style.setProperty("--pan",(46+8*x)+"%");node.style.setProperty("--glint",Math.min(92,x*100)+"%");
 });
}
let meter,context,frame,stream;
const bins=new Uint8Array(32);
function pulse(){
 cancelAnimationFrame(frame);
 if((!meter&&!podcast)||audio.paused||document.hidden||document.body.classList.contains("static"))return;
 if(!podcast)meter.getByteFrequencyData(bins);
 document.body.style.setProperty("--pulse",podcast?(window.whisperLevels?.[Math.floor(audio.currentTime*12)]||0)/100:bins[4]/255);
 frame=requestAnimationFrame(pulse);
}
audio.addEventListener("playing",()=>{
 if(podcast){pulse();return}
 if(!audio.captureStream)return;
 try{
  stream?.disconnect();
  context??=new AudioContext();
  context.resume().catch(()=>{});
  meter=context.createAnalyser();meter.fftSize=64;
  stream=context.createMediaStreamSource(audio.captureStream());stream.connect(meter);pulse();
 }catch{meter=null}
});
audio.addEventListener("pause",()=>{cancelAnimationFrame(frame);document.body.style.removeProperty("--pulse");context?.suspend().catch(()=>{})});
document.addEventListener("visibilitychange",pulse);
reduced.addEventListener("change",pulse);
$("rest").addEventListener("change",pulse);
setInterval(worldTick,1000);
for(let i=0;i<3;i++){
 const spark=el("i");spark.className="spark";$("podArt").append(spark);
}
motion();navigate();
