"use strict";
// Fixed elapsed-time recurrence. All starts must include an offset.
const moonShow={
 venue:"Neon Cat Moon",zone:"Asia/Tokyo",first:"2026-12-19T00:00:00+09:00",
 period:120,duration:64,title:"Last Train in Violet",render:soundcheck,
 phases:[[0,"Scheduled performance underway"],[64,"Performance ended"],[69,"Concert replay available"],[78,"Venue open"],[86,"Upcoming performance"],[96,"Soundcheck"],[104,"Pre-show countdown"]],
 cues:[[0,"Opening chords","rose"],[8,"Rhythm section","fire"],[32,"Upper register","ice"],[48,"Return","violet"],[56,"Final chords","rose"]]
};
function occurrence(show,now){
 const first=Date.parse(show.first),step=show.period*1000;
 if(now<first)return {next:first,phase:"Upcoming performance",live:false,history:[]};
 const start=first+Math.floor((now-first)/step)*step;
 const position=(now-start)/1000,live=position<show.duration;
 const phase=show.phases.filter(([s])=>s<=position).at(-1)[1];
 const last=live?start-step:start;
 return {start,position,live,phase,next:start+step,
 history:[last,last-step,last-step*2].filter(t=>t>=first)};
}