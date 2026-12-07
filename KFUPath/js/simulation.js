import {db,place} from './core.js';
export function interpolate(points,fraction){
 const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
 let remaining=Math.min(1,Math.max(0,fraction))*lengths.reduce((a,b)=>a+b,0);
 for(let i=0;i<lengths.length;i++){if(remaining<=lengths[i]||i===lengths.length-1){const f=remaining/(lengths[i]||1);return points[i].map((v,j)=>v+(points[i+1][j]-v)*f)}remaining-=lengths[i]}
 return points[0];
}
export function fleetAt(sec){
 return Array.from({length:db.scenario.buses},(_,i)=>{
 const r=db.routes[i%db.routes.length],leg=r.travel+r.dwell,cycle=2*leg;
 const offset=(Math.floor(i/db.routes.length)*cycle/9+i%6*db.scenario.seed)%cycle;
 const phase=(sec+offset)%cycle,from=phase<leg?0:1,local=phase%leg;
 const stop=r.stops.map(place),pt=p=>[p.x,p.y],path=[pt(stop[0]),...r.via,pt(stop[1])];
 const f=Math.max(0,(local-r.dwell)/r.travel),docked=local<r.dwell;
 return {id:'B'+String(i+1).padStart(2,'0'),route:r.id,from,docked,to:r.stops[1-from],position:interpolate(path,from?1-f:f),eta:r.stops.map((_,n)=>from===n&&docked?0:((n*leg-phase+cycle)%cycle))};
 });
}
export function occupancy(lot,sec){const i=db.parking.indexOf(lot);return Math.round(lot.capacity*(.52+.22*Math.sin(sec/65+i+db.scenario.seed)+.12*Math.cos(sec/27+i)))}
export const simulation={sec:0,speed:1,paused:matchMedia('(prefers-reduced-motion:reduce)').matches,listeners:new Set(),timer:0,last:0,
 subscribe(fn){this.listeners.add(fn);if(!this.timer){this.last=performance.now();this.timer=setInterval(()=>{const n=performance.now();if(!this.paused&&!document.hidden)this.sec+=(n-this.last)*this.speed/1000;this.last=n;this.emit()},200)}fn(this.sec);return()=>{this.listeners.delete(fn);if(!this.listeners.size){clearInterval(this.timer);this.timer=0}}},
 emit(){for(const fn of this.listeners)fn(this.sec)},reset(){this.sec=0;this.last=performance.now();this.emit()}
};
