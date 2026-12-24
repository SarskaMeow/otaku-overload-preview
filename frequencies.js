"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,click)=>{
 const node=document.createElement(tag);
 if(text)node.textContent=text;
 if(click)node.onclick=click;
 return node;
};
const button=(label,fn)=>el("button",label,fn);
function link(name,href){
 const a=el("a",name);a.href=href;return a;
}
const beds={
 velvet:["Velvet dusk","A low, warm fifth beneath a slow shimmer.",110],
 rain:["Violet rain","Fine rain over an open chord.",146.83],
 platform:["Moonlit platform","A high bell hanging above a low, steady hum.",130.81]
};
const people={
 nekomi:["Nekomi","Guitar and vocals","Nekomi brings guitar and vocals to Girls of Phantom. Her lavender ears match her long hair, which fades to blue at the tips."],
 sera:["Sera","Keyboards and keytar","Sera plays the keys. Look for her pink ears and short pink hair with white tips behind the keyboard."],
 akari:["Akari","Drums","Akari sits behind the kit, holding the beat for the band. Her crimson hair is gathered in a high ponytail."],
 aoi:["Aoi","Bass","Aoi plays bass alongside Akari’s drums. Glasses and a star accent frame her midnight-blue hair."]
};
for(const [key,[name,role,bio]] of Object.entries(people)){
 const d=el("details");
 d.append(el("summary",name+" · "+role),el("p",bio),link("Open profile →","#"+key));
 $("members").append(d);
}
const pages={
 podcasts:["Podcasts","EchoHeart Whisper","Original productions"],
 episode:["EchoHeart Whisper","Episode one","Podcasts"],
 mysteries:["Mysteries","The phantom chime","Underground BBS"],
 home:["Otaku Overload","","Phantom Underground"],
 music:["Phantom Frequencies","Beyond the Sound.","Music district"],
 otaku:["Otaku Discovery","","Otaku"],echo:["EchoHeart","","Original universe"],community:["Community","","Notices"],
 radio:["Neko FM","Anime, J-rock and J-pop from the Twilight dial.","01 / Phantom Frequencies · Radio studio"],
 stage:["Neon Cat Moon","Scheduled electronic instrumental · Join at the current bar or replay.","02 / Concert hall"],
 lounge:["Midnight Resonance","Four rooms for the small hours.","03 / Listening lounge"],
 artists:["Artist Archives","The people behind the sound.","04 / EchoHeart"],
 phantom:["Girls of Phantom","The fictional rock band at the heart of EchoHeart.","04 / Artist archives"],
 records:["Record Collections","Build a listening queue for this visit.","05 / Personal library"]
};
let page;
function navigate(){
 const key=location.hash.slice(1);
 const room=Object.hasOwn(rooms,key),person=Object.hasOwn(people,key);
 const venueLink=["calendar","history","upcoming"].includes(key);
 page=venueLink?"stage":room?"room":person?"profile":Object.hasOwn(pages,key)?key:"home";
 const area=room?"lounge":person||page==="phantom"?"artists":page;
 document.body.dataset.area=area;
 document.body.dataset.art=person?key:page;
 document.body.dataset.scene=room?key:area;
 for(const section of document.querySelectorAll("main>section"))section.hidden=section.id!==(page==="mysteries"?"caseDesk":["episode","podcasts"].includes(page)?"podHub":["otaku","echo","community"].includes(page)?"journal":page==="home"?"front":page==="music"?"musicPanel":page==="radio"?"studioPanel":page==="stage"?"venuePanel":page==="lounge"?"salonPanel":page);
 for(const a of document.querySelectorAll("nav a")){
  if(a.hash==="#"+(person?"phantom":room?"lounge":key||"home"))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
 }
 let data=pages[page];
 if(room){
  openRoom(key);
  data=[rooms[key].title,rooms[key].detail,"03 / Midnight Resonance"];
 }
 if($("retreat").classList.contains("immersed")){
  if(document.fullscreenElement)document.exitFullscreen();
  roomScreen(false);
 }
 if(person){
  const [name,role,bio]=people[key];
  data=[name,"Girls of Phantom","04 / Artist profile"];
  $("role").textContent=role;$("bio").textContent=bio;
  $("others").replaceChildren(...Object.keys(people).filter(k=>k!==key).map(k=>link(people[k][0],"#"+k)));
 }
 [$("headline").textContent,$("intro").textContent,$("eyebrow").textContent]=data;
 document.title=data[0]+" | Phantom Frequencies";
 window.scrollTo(0,0);
 if(page!=="stage"&&floorPanel.classList.contains("theater")){if(document.fullscreenElement)document.exitFullscreen();theater(false)}
 if(location.hash)$(page==="home"?"welcome":["otaku","echo","community"].includes(page)?"journalTitle":room?"roomName":page==="lounge"?"salonTitle":page==="stage"?"venueName":"headline").focus({preventScroll:true});
 tick();
 globalRoute(key);
 district(key);
}
const directory=[
 {id:"moe",freq:"98.4 FM",name:"LISTEN.moe (24/7 Anime & Vocaloid)",genre:"Anime & Vocaloid Stream",site:"https://listen.moe/",art:"✦"},
 {id:"gen",freq:"91.5 FM",name:"Gensokyo Radio (J-Rock & Arrangements)",genre:"Doujin Rock & Arrangements",site:"https://gensokyoradio.net/",art:"花"},
 {id:"rad",freq:"95.2 FM",name:"R/a/dio (24/7 Anime & J-Pop)",genre:"Anime & J-Pop Broadcast",site:"https://r-a-d.io/",art:"♬"},
 {id:"ani",freq:"106.8 FM",name:"Radio Animu J-Pop Stream",genre:"Kawaii Beats & Anison Pop",site:"https://www.animu.moe/",art:"音"}
];
const storageKey="otaku-overload-preview.neko.v1";
const ids=values=>Array.isArray(values)?[...new Set(values.filter(id=>directory.some(s=>s.id===id)))]:[];
let memory=false,prefs={};
try{prefs=JSON.parse(localStorage.getItem(storageKey))||{}}catch{memory=true}
const favorites=new Set(ids(prefs.stars));
let recent=ids(prefs.played),opened=ids(prefs.opened),view="all",feature=1,selectedStation=null;
function savePrefs(){
 try{
  localStorage.setItem(storageKey,JSON.stringify({stars:[...favorites],played:recent,opened}));
 }catch{memory=true}
 if(memory)$("privacyNote").textContent="Storage unavailable. Station choices last only for this visit.";
}
function art(s){
 const icon=el("span",s.art);icon.className="stationArt "+s.id;icon.setAttribute("aria-hidden","true");return icon;
}
function featureStation(){
 const s=directory[feature];
 $("featuredName").textContent=s.name.split(" (")[0];
 $("featuredGenre").textContent=s.genre;
 $("featuredArt").replaceChildren(art(s));
 $("featuredSite").href=s.site;
 $("featuredSite").onclick=e=>openProvider(s,e);
}
function openProvider(s,e){
 if(navigator.onLine===false){
  e.preventDefault();
  $("radioStatus").textContent="Your browser is offline. Reconnect and try again.";
  return;
 }
 if(document.body.classList.contains("playing"))toggle.click();
 selectedStation=s;
 opened=[s.id,...opened.filter(id=>id!==s.id)];
 savePrefs();
 $("radioStatus").textContent="Opened "+s.name+". Check the provider for playback and song details.";
 $("markPlayed").hidden=false;
 $("markPlayed").textContent="I listened · "+s.freq;
 if(view==="opened")stations();
}
$("markPlayed").onclick=()=>{
 if(!selectedStation)return;
 recent=[selectedStation.id,...recent.filter(id=>id!==selectedStation.id)];
 savePrefs();stations();
 $("markPlayed").hidden=true;
 $("radioStatus").textContent="Added to recently played on this device.";
};
function stations(){
 $("stations").replaceChildren();
 const order=view==="played"?recent:view==="opened"?opened:null;
 const entries=order?order.map(id=>directory.find(s=>s.id===id)):directory;
 for(const s of entries){
  if(view==="favorites"&&!favorites.has(s.id))continue;
  const label=s.name+" "+s.genre+" "+s.freq;
  if($("genre").selectedIndex&&!label.includes($("genre").value))continue;
  if(!label.toLowerCase().includes($("search").value.trim().toLowerCase()))continue;
  const row=el("article"),star=button(favorites.has(s.id)?"♥":"♡",()=>{
   if(favorites.has(s.id))favorites.delete(s.id);else favorites.add(s.id);
   savePrefs();stations();
   ($("star-"+s.id)||$("favorites")).focus();
  });
  star.id="star-"+s.id;star.title=s.name;star.setAttribute("aria-label","Favorite "+s.name);
  star.setAttribute("aria-pressed",String(favorites.has(s.id)));
  const action=link("Open station ↗",s.site);
  action.target="_blank";action.rel="noopener noreferrer";
  action.setAttribute("aria-label","Open "+s.name+" on provider site");
  action.onclick=e=>openProvider(s,e);
  const info=el("div");
  info.append(el("strong",s.name),el("small",s.genre));
  row.append(art(s),info,el("span",s.freq),star,action);
  $("stations").append(row);
 }
 if(!$("stations").children.length)$("stations").append(el("p",view==="played"&&!recent.length?"After listening on a station site, return here and select “I listened”.":view==="opened"&&!opened.length?"Stations you open appear here.":"No matches. Try another genre or choose All stations."));
}
$("search").oninput=$("genre").onchange=stations;
for(const control of document.querySelectorAll("[data-filter]")){
 control.onclick=()=>{
  view=view===control.dataset.filter?"all":control.dataset.filter;
  for(const item of document.querySelectorAll("[data-filter]"))item.setAttribute("aria-pressed",String(item.dataset.filter===view));
  stations();
 };
}
$("forget").onclick=()=>{
 favorites.clear();recent=[];opened=[];selectedStation=null;
 $("markPlayed").hidden=true;
 try{localStorage.removeItem(storageKey)}catch{}
 $("radioStatus").textContent="Station history and favorites cleared.";
 stations();
};
function network(){
 $("network").textContent=navigator.onLine?"External listening":"Browser offline";
 $("radioStatus").textContent=navigator.onLine?"Open a station in a separate tab. Its own player shows available track details.":"Offline. Reconnect to open a provider, or play a local record.";
}
addEventListener("offline",network);addEventListener("online",network);
$("check").onclick=network;
$("cycle").onclick=()=>{feature=(feature+1)%directory.length;featureStation()};
network();stations();featureStation();
if(memory)$("privacyNote").textContent="Preferences are temporary in this browser.";
const audio=$("audio"),vol=$("volume"),toggle=$("toggle"),stop=$("stop");
let muted=false,sleepUntil=0;
let ctx,gain,source,queue=[],index=-1,started=null;
function update(on){
 document.body.classList.toggle("playing",on);
 toggle.textContent=on?"Pause":"Play";
 stop.disabled=!source&&!ctx;
 toggle.textContent=stop.disabled?"Try score":toggle.textContent;
 $("prev").disabled=index<1;
 $("next").disabled=index<0||index+1>=queue.length;
 $("seek").disabled=!source||started!==null;
 roomState();
}
function clearDesk(){
 endSession();
 const old=ctx;
 ctx=gain=null;mixing=false;
 if(old)old.close();
 replaying=false;started=null;index=-1;
 audio.pause();audio.removeAttribute("src");audio.load();
 if(source)URL.revokeObjectURL(source);
 source=null;
 $("title").textContent="Choose a sound";$("mode").textContent="Listening desk";$("seek").value=0;
 update(false);
}
function failed(){clearDesk();$("title").textContent="Cannot play this source."}
function level(){
 audio.volume=muted?0:Number(vol.value)/100;audio.muted=muted;
 if(gain)gain.gain.setTargetAtTime((muted?0:layerVolume/100)*.08,ctx.currentTime,.06);
}
vol.oninput=()=>{
 if(ctx&&!source)layerVolume=Number(vol.value);
 if(page==="room"){$(ctx&&!source?"layerLevel":"musicLevel").value=vol.value;rememberRoom()}
 level();
};level();
stop.onclick=clearDesk;
window.addEventListener("pagehide",clearDesk);
async function ambience(key,track){
 clearDesk();
 const [name,,hz]=beds[key];
 let current;
 try{
  current=ctx=new AudioContext();
  gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
  const ratios=key==="rain"?[1,1.5,2.25]:key==="platform"?[.5,1,3,3.006]:[1,1.5,2,2.002,2.4];
  for(const ratio of ratios){
   const wave=ctx.createOscillator();
   wave.frequency.value=hz*ratio;
   if(key==="velvet"&&ratio===1)wave.type="triangle";
   wave.connect(gain);wave.start();
  }
  if(key==="rain"){
   const noise=ctx.createBufferSource(),buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
   const data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.45;
   noise.buffer=buffer;noise.loop=true;noise.connect(gain);noise.start();
  }
  level();$("mode").textContent="Lounge";$("title").textContent=name;
  const ready=current.resume();
  if(track){
   mixing=true;
   source=URL.createObjectURL(track===demo?soundcheck():track);
   audio.src=source;$("title").textContent=track.name;
   $("mode").textContent="Room mix";
   playFile();
  }
  await ready;if(ctx===current)queueView();
 }catch{if(!current||current===ctx)failed()}
}
async function playFile(){
 const key=source;
 if(started!==null)audio.currentTime=Math.max(0,(Date.now()-started)/1000);
 try{await audio.play();if(key===source){sync();update(!audio.paused)}}
 catch{if(key===source){if(replaying||started!==null)venueFailure();else failed()}}
}
toggle.onclick=async()=>{
 if(ctx){
  const current=ctx;
  try{
   if(current.state==="running"){
    if(mixing)audio.pause();
    await current.suspend();
   }else{
    if(mixing)playFile();
    await current.resume();
   }
   if(ctx===current)update(ctx.state==="running");
  }catch{if(ctx===current)failed()}
 }else if(source){
  if(audio.paused)playFile();else audio.pause();
 }else $("replay").click();
};
audio.onpause=()=>{if(source&&audio.paused)update(false)};
audio.ontimeupdate=()=>{if(audio.duration)$("seek").value=100*audio.currentTime/audio.duration};
$("seek").oninput=()=>{if(audio.duration&&started===null)audio.currentTime=audio.duration*$("seek").value/100};

const demo={name:moonShow.title};
const collection=[demo],lists=[["All records",collection]];
let selected=0;
function queueView(){
 $("queue").replaceChildren();
 queue.forEach((track,i)=>{
  const item=el("li");
  const start=button(track.name,()=>choose(i));
  if(index===i)start.setAttribute("aria-current","true");
  item.append(start);
  if(i>0)item.append(button("Move up",()=>{[queue[i-1],queue[i]]=[queue[i],queue[i-1]];if(index===i)index--;else if(index===i-1)index++;if(index>=0)$("mode").textContent="Record "+(index+1)+" / "+queue.length;queueView()}));
  if(i!==index)item.append(button("Remove",()=>{
   if(index>i)index--;
   queue.splice(i,1);if(index>=0)$("mode").textContent="Record "+(index+1)+" / "+queue.length;queueView();
  }));
  $("queue").append(item);
 });
 update(ctx?ctx.state==="running":!audio.paused);
}
function choose(i){
 if(!queue[i])return;
 clearDesk();index=i;
 const track=queue[i];
 source=URL.createObjectURL(track===demo?soundcheck():track);
 audio.src=source;
 $("mode").textContent="Record "+(i+1)+" / "+queue.length;
 $("title").textContent=track.name;
 playFile();queueView();
}
function shelf(){
 $("lists").replaceChildren(...lists.map(([name])=>el("option",name)));
 $("lists").selectedIndex=selected;
 const tracks=lists[selected][1];
 $("playList").disabled=!tracks.length;
 $("shelf").replaceChildren();
 for(const [i,track] of tracks.entries()){
  const card=el("article"),play=button(track.name,()=>{queue=tracks.slice();choose(i)});
  play.dataset.sleeve=track===demo?"demo":"local";
  play.className="cover cover"+collection.indexOf(track)%4;
  play.title="Play "+track.name;
  card.append(play,button("+ Queue",()=>{
   queue.push(track);if(index>=0)$("mode").textContent="Record "+(index+1)+" / "+queue.length;queueView();$("notice").textContent="Queued "+track.name;
  }));
  if(selected)card.append(button("Remove",()=>{tracks.splice(i,1);shelf()}));
  $("shelf").append(card);
 }
 if(selected){
  const add=el("select");
  add.setAttribute("aria-label","Add a record to playlist");
  add.append(el("option","Add from all records…"));
  for(const track of collection)add.append(el("option",track.name));
  add.onchange=()=>{
   if(add.selectedIndex)tracks.push(collection[add.selectedIndex-1]);
   shelf();
  };
  $("shelf").prepend(add);
 }
}
$("create").onclick=()=>{
 const name=$("listname").value.trim();
 if(!name||lists.some(list=>list[0]===name)){$("notice").textContent="Choose a new playlist name.";return}
 selected=lists.push([name,[]])-1;$("listname").value="";$("notice").textContent="";shelf();
};
$("lists").onchange=e=>{selected=e.target.selectedIndex;shelf()};
$("picker").onchange=e=>{
 for(const file of e.target.files){
  collection.push(file);
  if(selected)lists[selected][1].push(file);
 }
 e.target.value="";shelf();
};
$("playList").onclick=()=>{queue=lists[selected][1].slice();choose(0)};
$("prev").onclick=()=>choose(index-1);
$("next").onclick=()=>choose(index+1);
audio.onended=()=>{
 if(!audio.ended)return;
 if(index>=0&&$("again").checked){audio.currentTime=0;playFile();return}
 if(index>=0&&queue[index+1])choose(index+1);
 else {clearDesk();queueView()}
};
stop.onclick=()=>{clearDesk();queueView()};
let replaying=false,calendarKey;
const localTime=new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
const hallTime=new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit",timeZone:moonShow.zone});
const stamp=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
$("piece").textContent=moonShow.title;
$("zone").textContent="Your time · "+localTime.resolvedOptions().timeZone;
$("timeline").max=moonShow.duration;
for(const [s,label] of moonShow.cues)$("sections").append(el("li",stamp(s)+"　"+label));
function calendar(slot){
 const key=slot.next+":"+slot.live;
 if(calendarKey===key)return;
 calendarKey=key;
 $("shows").replaceChildren();
 $("archive").replaceChildren();
 for(let i=0;i<3;i++){
  const t=slot.next+i*moonShow.period*1000,row=el("div");
  row.className="dateRow";
  row.append(el("b",localTime.format(t)),el("span",hallTime.format(t)+" · "+moonShow.zone));
  $("shows").append(row);
 }
 for(const t of slot.history){
  const row=el("div");
  row.className="dateRow";
  row.append(el("span",localTime.format(t)),button("Replay",()=>{startShow(false);$("enterFloor").click()}));
  $("archive").append(row);
 }
}
function sync(){
 if(started===null)return;
 const offset=(Date.now()-started)/1000;
 if(offset>=moonShow.duration||offset<0){clearDesk();queueView();return}
 if(!audio.paused&&audio.readyState&&Math.abs(audio.currentTime-offset)>.14)audio.currentTime=offset;
}
function tick(){
 sync();
 if(page!=="stage"||document.hidden)return;
 const now=Date.now(),slot=occurrence(moonShow,now);
 const left=Math.ceil(((slot.live?slot.start+moonShow.duration*1000:slot.next)-now)/1000);
 if($("phase").textContent!==slot.phase)$("phase").textContent=slot.phase;
 $("clock").textContent=(slot.live?"Ends in ":"Starts in ")+stamp(left);
 $("join").disabled=!slot.live||started!==null&&!audio.paused;
 $("pauseShow").disabled=started===null&&!replaying;
 $("pauseShow").textContent=!$("pauseShow").disabled&&audio.paused?"Resume":"Pause";
 $("venueVol").value=vol.value;
 calendar(slot);
 const t=replaying?audio.currentTime:slot.live?slot.position:0;
 const active=replaying||slot.live;
 const cue=active?moonShow.cues.filter(([s])=>s<=t).at(-1):null;
 $("viewMode").textContent=replaying?"Replay":started!==null?"In sync":"Stage view";
 $("cue").textContent=cue?cue[1]+" · "+stamp(t):"Between sets";
 $("timeline").value=t;
 document.querySelector(".rig").dataset.look=cue?cue[2]:slot.phase==="Pre-show countdown"?"violet":"idle";
 Array.from($("sections").children).forEach((node,i)=>{
  if(moonShow.cues[i]===cue)node.setAttribute("aria-current","true");
  else node.removeAttribute("aria-current");
 });
}
function startShow(scheduled){
 const slot=occurrence(moonShow,Date.now());
 if(scheduled&&!slot.live)return;
 $("venueError").textContent="";
 try{
  const media=moonShow.render();
  saveSession();
  clearDesk();replaying=!scheduled;
  if(scheduled)started=slot.start;
  source=URL.createObjectURL(media);audio.src=source;
  $("mode").textContent=scheduled?"Scheduled":"Replay";
  $("title").textContent=moonShow.title;
  queueView();playFile();tick();
 }catch{venueFailure()}
}
function venueFailure(){
 clearDesk();queueView();
 $("venueError").textContent="Audio unavailable. Check playback permissions and try Replay.";
}
audio.addEventListener("error",()=>{if(audio.error&&mixing)failed();else if(audio.error&&(started!==null||replaying))venueFailure()});
$("join").onclick=()=>startShow(true);
$("replay").onclick=()=>startShow(false);
$("pauseShow").onclick=()=>{if(replaying||started!==null)toggle.click()};
$("venueVol").oninput=()=>{vol.value=$("venueVol").value;level()};
$("lights").onclick=()=>$("lights").setAttribute("aria-pressed",String(!document.body.classList.toggle("dark")));
const floorPanel=$("floor");
$("still").onclick=()=>$("still").setAttribute("aria-pressed",String(floorPanel.classList.toggle("quiet")));
$("enterFloor").onclick=()=>{
 floorPanel.scrollIntoView();
 ($("join").disabled?$("replay"):$("join")).focus({preventScroll:true});
};
function theater(on){
 floorPanel.classList.toggle("theater",on);
 for(const node of document.querySelectorAll("header,footer,.marquee,.billboard"))node.inert=on;
 $("expand").textContent=on?"Exit fullscreen":"Fullscreen";
}
$("expand").onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(floorPanel.classList.contains("theater"))return theater(false);
 try{await floorPanel.requestFullscreen()}catch{theater(true)}
};
document.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement===floorPanel||floorPanel.classList.contains("theater"))theater(document.fullscreenElement===floorPanel)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.fullscreenElement&&floorPanel.classList.contains("theater"))theater(false)});
document.addEventListener("visibilitychange",tick);
window.addEventListener("hashchange",navigate);
setInterval(()=>{if(started!==null||page==="stage")tick();if(sleepUntil)timer();if(page==="room")partyClock();},400);
initRooms();shelf();queueView();




// Persistent desk and listening-room controls

$("mute").onclick=()=>{
 muted=!muted;
 $("mute").setAttribute("aria-pressed",String(muted));
 $("mute").textContent=muted?"Unmute":"Mute";
 level();
};
function timer(){
 const remaining=sleepUntil-Date.now();
 if(sleepUntil&&remaining<=0){
  clearDesk();queueView();sleepUntil=0;$("sleep").value="0";
 }
 $("timer").textContent=sleepUntil?"Desk stops in "+Math.ceil(remaining/60000)+" min":"";
}
$("sleep").onchange=()=>{
 sleepUntil=+$("sleep").value?Date.now()+Number($("sleep").value)*60000:0;
 timer();
};
function timeLabel(){
 const stamp=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
 $("elapsed").textContent=audio.duration&&Number.isFinite(audio.duration)?stamp(audio.currentTime)+" / "+stamp(audio.duration):"";
}
audio.addEventListener("timeupdate",timeLabel);
audio.addEventListener("emptied",timeLabel);
$("artistFind").oninput=()=>{
 const term=$("artistFind").value.trim().toLowerCase();
 let count=0;
 for(const [key,[name,role]] of Object.entries(people)){
  const hit=(name+" "+role).toLowerCase().includes(term);
  $("members").children[Object.keys(people).indexOf(key)].hidden=!hit;
  if(hit)count++;
 }
 $("matches").textContent=count+" members";
};
$("clearQueue").onclick=()=>{
 if(index>=0)clearDesk();
 queue=[];queueView();$("notice").textContent="Queue cleared. Your playlists are unchanged.";
};
