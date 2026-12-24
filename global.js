"use strict";
const entries={
 otaku:["Otaku discovery　 /　 Field note 01","The summer festival","Look for the rows of paper lanterns in the festival illustration. At a Japanese summer matsuri, stalls called yatai often sell snacks and offer small games. In a manga panel, try reading the scene from the nearest stall to the distant crowd. Which detail tells you where the next scene will happen?","echo","Explore EchoHeart"],
 echo:["EchoHeart　 /　 Original universe","Behind the music","Girls of Phantom are at the heart of EchoHeart. Start with the band, then explore the individual profiles of Nekomi, Sera, Akari and Aoi.","phantom","Meet Girls of Phantom"],
 community:["Community　 /　 Notice board","Before the doors open","Chat, account access and direct messages are closed in this preview. You can still explore the district, listen privately and join scheduled demo performances.","home","Return to the district"],
 radio:["Music　 /　 Studio","Neko FM","Browse the Twilight dial and keep your favorite stations on this device.","radio","Visit the studio"],
 lounge:["Music　 /　 Listening rooms","Midnight Resonance","Settle into one of four listening rooms with the demo or a record of your own.","lounge","Choose a room"]
};
const picks=["otaku","radio","echo","lounge"];
let pick=Math.floor(Date.now()/86400000)%picks.length;
function editorial(){
 const [,title,body,route,label]=entries[picks[pick]];
 $("pickName").textContent=title;
 $("pickText").textContent=body.split(". ")[0].replace(/\.$/,"")+".";
 $("pickLink").href="#"+(picks[pick]==="otaku"?"otaku":route);
 $("pickLink").textContent=picks[pick]==="otaku"?"Read the field note →":label+" →";
}
$("rotate").onclick=()=>{pick=(pick+1)%picks.length;editorial()};
function tonight(){
 if(page!=="home"||document.hidden)return;
 const now=Date.now(),slot=occurrence(moonShow,now);
 $("nextTime").textContent=slot.live?"Underway · "+stamp(slot.position):"Starts in "+stamp(Math.ceil((slot.next-now)/1000));
}
const menu=$("globalNav"),drawer=$("drawer"),narrow=matchMedia("(max-width:1060px)");
const groups=Array.from(menu.querySelectorAll("details"));
function drawerState(open){
 drawer.setAttribute("aria-expanded",String(open));
 drawer.textContent=open?"× Close":"☰ Menu";
 menu.classList.toggle("opened",open);
 for(const item of document.querySelectorAll("main,footer,#localNav,#account,.brand"))item.inert=open;
 if(!open)groups.forEach(group=>group.open=false);
}
drawer.onclick=()=>drawerState(!menu.classList.contains("opened"));
narrow.addEventListener("change",()=>drawerState(false));
for(const group of groups)group.ontoggle=()=>{
 if(group.open)groups.forEach(item=>{if(item!==group)item.open=false});
};
document.addEventListener("keydown",e=>{
 if(e.key!=="Escape")return;
 const opened=groups.find(group=>group.open);
 if(opened){opened.open=false;opened.querySelector("summary").focus()}
 else if(menu.classList.contains("opened")){drawerState(false);drawer.focus()}
});
document.addEventListener("click",e=>{
 if(!menu.contains(e.target)&&!drawer.contains(e.target)&&!menu.classList.contains("opened"))groups.forEach(group=>group.open=false);
});
menu.addEventListener("click",e=>{
 const a=e.target.closest("a");
 if(!a)return;
 drawerState(false);
 if(a.hash===location.hash)navigate();
});
$("account").onclick=()=>$("sanctuary").showModal();
function globalRoute(key){
 drawerState(false);
 $("localNav").hidden=!["music","radio","lounge","room","artists","records"].includes(page);
 if(["otaku","community","echo"].includes(page)){
  const [tag,title,body,route,label]=entries[page];
  $("kicker").textContent=tag;$("journalTitle").textContent=title;
  $("story").textContent=body;$("storyLink").href="#"+route;
  $("storyLink").textContent=label+" →";
 }
 if(page==="stage"&&["calendar","history","upcoming"].includes(key)){
  const details=$("archive").closest("details");
  details.open=key==="history";
  const target=details.open?details.querySelector("summary"):key==="upcoming"?$("phase"):$("zone");
  target.tabIndex=-1;target.focus();target.scrollIntoView({block:"center"});
 }
 tonight();
}
editorial();navigate();
setInterval(tonight,1000);
document.addEventListener("visibilitychange",tonight);