"use strict";
// Keys double as stable deep links and illustration fragments in rooms.svg.
const rooms={
 midnight:{title:"The Midnight Lounge",detail:"Sink into velvet beneath the arched windows.",bed:"velvet",sound:"Warm strings",pick:"After hours"},
 platform:{title:"Moonlit Terrace",detail:"A high bell above the last trains of the night.",bed:"platform",sound:"Glass bells",pick:"Night train"},
 velvet:{title:"The Velvet Room",detail:"Headphones on. Bring a record from your collection.",bed:"velvet",sound:"Warm strings",pick:"Headphone session"},
 rain:{title:"Rainfall Sanctuary",detail:"A warm cup by the window. Rain against the glass.",bed:"rain",sound:"Soft static",pick:"Window seat"}
};
const preferenceKey="phantom.rooms.v1.";
let currentRoom,layerVolume=35,mixing=false;
function rememberRoom(){
 const state={music:$("musicLevel").value,layer:$("layerLevel").value,blend:$("blend").checked,quiet:$("retreat").classList.contains("calm")};
 try{localStorage.setItem(preferenceKey+currentRoom,JSON.stringify(state))}catch{}
}
function setQuiet(on){
 $("retreat").classList.toggle("calm",on);
 $("calm").setAttribute("aria-pressed",String(on));
}
function openRoom(key){
 currentRoom=key;
 const spec=rooms[key];
 $("roomName").textContent=spec.title;
 $("roomNumber").textContent="0"+(Object.keys(rooms).indexOf(key)+1);
 $("mood").textContent=spec.detail;
 $("layerName").textContent="Ambient demo · "+spec.sound;
 $("ambient").textContent="Listen to "+spec.sound.toLowerCase()+" only";
 $("selection").replaceChildren(...collection.map(track=>el("option",track===demo?spec.pick+" · "+demo.name+" (demo)":track.name)));
 if(key==="velvet"&&collection.length>1)$("selection").selectedIndex=1;
 let prefs;
 try{prefs=JSON.parse(localStorage.getItem(preferenceKey+key))}catch{}
 $("musicLevel").value=prefs?.music??vol.value;
 $("layerLevel").value=prefs?.layer??35;
 $("blend").checked=prefs?.blend===true;
 setQuiet(prefs?.quiet===true);
 roomState();
 partyClock();
}
function roomState(){
 $("roomToggle").textContent=stop.disabled?"Play selection":toggle.textContent;
 $("roomStop").disabled=stop.disabled;
 const label=stop.disabled?"Ready":$("title").textContent+(mixing?" + ambience":"");
 if($("roomStatus").textContent!==label)$("roomStatus").textContent=label;
}
function partyClock(){
 if(page!=="room"||document.hidden)return;
 const now=Date.now(),slot=occurrence(moonShow,now);
 $("party").disabled=!slot.live;
 $("partyTime").textContent=slot.live?"In progress · "+stamp(slot.position):"Starts in "+stamp(Math.ceil((slot.next-now)/1000));
}
function roomScreen(on){
 $("retreat").classList.toggle("immersed",on);
 for(const node of document.querySelectorAll("header,footer,.invite"))node.inert=on;
 $("immerse").textContent=on?"Exit fullscreen":"Fullscreen";
}
function initRooms(){
 for(const [key,spec] of Object.entries(rooms)){
  const door=link("","#"+key);
  door.append(el("small","0"+(1+$("doors").childElementCount)+"　/　"+spec.sound),el("strong",spec.title+" ↗"));
  $("doors").append(door);
 }
 $("ambient").onclick=()=>{
  layerVolume=Number($("layerLevel").value);
  vol.value=layerVolume;
  ambience(rooms[currentRoom].bed);
 };
 $("listen").onclick=()=>{
  const track=collection[$("selection").selectedIndex];
  vol.value=$("musicLevel").value;
  layerVolume=Number($("layerLevel").value);
  level();
  if($("blend").checked)ambience(rooms[currentRoom].bed,track);
  else{
   clearDesk();
   try{
    source=URL.createObjectURL(track===demo?soundcheck():track);
    audio.src=source;$("title").textContent=track.name;
    $("mode").textContent="Room selection";
    playFile();queueView();
   }catch{failed()}
  }
 };
 $("musicLevel").oninput=()=>{if(!ctx||source)vol.value=$("musicLevel").value;level();rememberRoom()};
 $("layerLevel").oninput=()=>{layerVolume=Number($("layerLevel").value);if(ctx&&!source)vol.value=layerVolume;level();rememberRoom()};
 $("blend").onchange=rememberRoom;
 $("calm").onclick=()=>{setQuiet(!$("retreat").classList.contains("calm"));rememberRoom()};
 $("roomToggle").onclick=()=>stop.disabled?$("listen").click():toggle.click();
 $("roomStop").onclick=()=>stop.click();
 $("party").onclick=()=>startShow(true);
 $("immerse").onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  if($("retreat").classList.contains("immersed"))return roomScreen(false);
  try{await $("retreat").requestFullscreen()}catch{roomScreen(true)}
 };
 document.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement===$("retreat")||$("retreat").classList.contains("immersed"))roomScreen(document.fullscreenElement===$("retreat"))});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("retreat").classList.contains("immersed"))roomScreen(false)});
}