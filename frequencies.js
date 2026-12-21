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
const rooms={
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
 home:["Otaku Overload","Public preview","Soundcheck / Music district"],
 radio:["Neko FM","Find your station in the underground.","01 / Phantom Frequencies"],
 stage:["Neon Cat Moon","Scheduled electronic instrumental · Join at the current bar or replay.","02 / Concert hall"],
 lounge:["Midnight Resonance","Three rooms. Three shades of night.","03 / Listening lounge"],
 artists:["Artist Archives","The people behind the sound.","04 / EchoHeart"],
 phantom:["Girls of Phantom","The fictional rock band at the heart of EchoHeart.","04 / Artist archives"],
 records:["Record Collections","Build a listening queue for this visit.","05 / Personal library"]
};
let page;
function navigate(){
 const key=location.hash.slice(1);
 const room=Object.hasOwn(rooms,key),person=Object.hasOwn(people,key);
 page=room?"room":person?"profile":Object.hasOwn(pages,key)?key:"radio";
 const area=room?"lounge":person||page==="phantom"?"artists":page;
 document.body.dataset.area=area;
 document.body.dataset.scene=room?key:area;
 for(const section of document.querySelectorAll("main>section"))section.hidden=section.id!==page;
 for(const a of document.querySelectorAll("nav a")){
  if(a.hash==="#"+area)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
 }
 let data=pages[page];
 if(room){
  data=[...rooms[key].slice(0,2),"03 / Midnight Resonance"];
  $("roomName").textContent=key==="rain"?"Rain on glass":key==="platform"?"Last departure":"Warm strings";
  $("ambient").onclick=()=>ambience(key);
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
 if(location.hash)$("headline").focus({preventScroll:true});
 tick();
}
const directory=[
 ["Gensokyo Radio","Doujin · Rock","https://gensokyoradio.net/"],
 ["R/a/dio","Anime · J-Pop","https://r-a-d.io/"],
 ["LISTEN.moe","Anime · Vocaloid"],
 ["Radio Animu","Anison · J-Pop"]
];
const favorites=new Set();
let only=false;
function stations(){
 $("stations").replaceChildren();
 for(const [name,genre,site] of directory){
  if(only&&!favorites.has(name))continue;
  if($("genre").selectedIndex&&!genre.includes($("genre").value))continue;
  if(!(name+" "+genre).toLowerCase().includes($("search").value.trim().toLowerCase()))continue;
  const row=el("article"),star=button(favorites.has(name)?"♥":"♡",()=>{
   if(favorites.has(name))favorites.delete(name);else favorites.add(name);
   stations();
   (Array.from($("stations").querySelectorAll("button")).find(b=>b.title===name)||$("favorites")).focus();
  });
  star.title=name;star.setAttribute("aria-label","Favorite "+name);
  star.setAttribute("aria-pressed",String(favorites.has(name)));
  const action=site?link("Open station ↗",site):el("span","Catalogue only");
  if(site){
   action.target="_blank";action.rel="noopener noreferrer";
   action.onclick=()=>{$("radioStatus").textContent=name+" opens externally. Check playback there. This desk continues independently."};
  }
  row.append(star,el("strong",name),el("small",genre),action);
  $("stations").append(row);
 }
 if(!$("stations").children.length)$("stations").append(el("p","No matches. Try another genre or turn off Favorites."));
}
$("search").oninput=$("genre").onchange=stations;
$("favorites").onclick=()=>{$("favorites").setAttribute("aria-pressed",String(only=!only));stations()};
stations();
const audio=$("audio"),vol=$("volume"),toggle=$("toggle"),stop=$("stop");
let ctx,gain,source,queue=[],index=-1,started=null;
function update(on){
 document.body.classList.toggle("playing",on);
 toggle.textContent=on?"Pause":"Play";
 stop.disabled=!source&&!ctx;
 toggle.textContent=stop.disabled?"Try score":toggle.textContent;
 $("prev").disabled=index<1;
 $("next").disabled=index<0||index+1>=queue.length;
 $("seek").disabled=!source||started!==null;
}
function clearDesk(){
 const old=ctx;
 ctx=gain=null;
 if(old)old.close();
 started=null;index=-1;
 audio.pause();audio.removeAttribute("src");audio.load();
 if(source)URL.revokeObjectURL(source);
 source=null;
 $("title").textContent="Choose a sound";$("mode").textContent="Listening desk";$("seek").value=0;
 update(false);
}
function failed(){clearDesk();$("title").textContent="Cannot play this source."}
function level(){
 audio.volume=Number(vol.value)/100;
 if(gain)gain.gain.setTargetAtTime(audio.volume*.08,ctx.currentTime,.06);
}
vol.oninput=level;level();
stop.onclick=clearDesk;
window.addEventListener("pagehide",clearDesk);
async function ambience(key){
 clearDesk();
 const [name,,hz]=rooms[key];
 try{
  const current=ctx=new AudioContext();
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
  await current.resume();if(ctx===current)update(true);
 }catch{failed()}
}
async function playFile(){
 const key=source;
 if(started!==null)audio.currentTime=Math.max(0,(Date.now()-started)/1000);
 try{await audio.play();if(key===source){sync();update(!audio.paused)}}
 catch{if(key===source)failed()}
}
toggle.onclick=async()=>{
 if(ctx){
  const current=ctx;
  try{
   if(current.state==="running")await current.suspend();else await current.resume();
   if(ctx===current)update(ctx.state==="running");
  }catch{if(ctx===current)failed()}
 }else if(source){
  if(audio.paused)playFile();else audio.pause();
 }else $("replay").click();
};
audio.onpause=()=>{if(source&&audio.paused)update(false)};
audio.ontimeupdate=()=>{if(audio.duration)$("seek").value=100*audio.currentTime/audio.duration};
$("seek").oninput=()=>{if(audio.duration&&started===null)audio.currentTime=audio.duration*$("seek").value/100};

const demo={name:"Last Train in Violet"};
const collection=[demo],lists=[["All records",collection]];
let selected=0;
function queueView(){
 $("queue").replaceChildren();
 queue.forEach((track,i)=>{
  const item=el("li");
  const start=button(track.name,()=>choose(i));
  if(index===i)start.setAttribute("aria-current","true");
  item.append(start);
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
 if(index>=0&&queue[index+1])choose(index+1);
 else {clearDesk();queueView()}
};
stop.onclick=()=>{clearDesk();queueView()};
function sync(){
 if(started===null)return;
 const offset=(Date.now()-started)/1000;
 if(offset>=64||offset<0){clearDesk();return}
 if(!audio.paused&&audio.readyState&&Math.abs(audio.currentTime-offset)>.14)audio.currentTime=offset;
}
const format=new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit",second:"2-digit"});
function tick(){
 sync();
 if(page!=="stage"||document.hidden)return;
 const now=Date.now(),bar=now-now%120000,live=now-bar<64000;
 const left=Math.ceil((bar+(live?64000:120000)-now)/1000);
 $("clock").textContent=(live?"Ends in ":"Starts in ")+Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
 $("join").disabled=!live;
 $("shows").textContent=[1,2,3].map(n=>format.format(bar+120000*n)).join(" · ");
 document.body.classList.toggle("show",live);
}
$("join").onclick=()=>{
 const now=Date.now();
 if(now%120000>=64000)return;
 clearDesk();started=now-now%120000;source=URL.createObjectURL(soundcheck());audio.src=source;
 $("mode").textContent="Scheduled";$("title").textContent=demo.name;
 queueView();playFile();
};
$("replay").onclick=()=>{queue=[demo];choose(0)};
$("lights").onclick=()=>$("lights").setAttribute("aria-pressed",String(!document.body.classList.toggle("dark")));
document.addEventListener("visibilitychange",tick);
window.addEventListener("hashchange",navigate);
setInterval(()=>{if(started!==null||page==="stage")tick()},400);
shelf();queueView();navigate();
