import * as THREE from '../vendor/three.module.min.js';
import {db,place,name,t} from './core.js';
export function scene3d({box,type,mode,selected,low,onSelect,fallback,path}){
 const campus=type==='campus',walk=mode==='walk',data=campus?db.campus:db.stadium,W=data.width,H=data.height;
 const renderer=new THREE.WebGLRenderer({antialias:!low,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:1.6));const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label',t('نموذج افتراضي. استخدم الأسهم للتحرك.','Virtual model. Use arrow keys to move.'));
 box.replaceChildren(canvas);const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(48,1,.3,2500);scene.background=new THREE.Color('#dfe9da');
 scene.add(new THREE.HemisphereLight(0xffffff,0xa1af98,2.2));const sun=new THREE.DirectionalLight(0xfff5df,2.1);sun.position.set(-130,260,140);scene.add(sun);
 const group=new THREE.Group();scene.add(group);let resources=[],pickables=[],angle=0,pitch=.73,dist=Math.max(W,H)*1.45,focus=[W/2,H/2],yaw=0,look=0,pos=[W/2,H/2],moving=false,alive=true,frame=0;
 const labels=new Map(),objects=new Map(),busMeshes=[],geom=new THREE.BoxGeometry(1,1,1);
 function mesh(g,color,x,y,z){const mat=new THREE.MeshStandardMaterial({color});const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);group.add(m);return m}
 function block(x,z,w,d,height,col){const m=mesh(geom,col,x,height/2,z);m.scale.set(w,height,d);return m}
 function line(points,color,height=1){const g=new THREE.BufferGeometry().setFromPoints(points.map(([x,z])=>new THREE.Vector3(x,height,z)));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color}));group.add(l);return l}
 function tag(id,text,x,z,y){const c=document.createElement('canvas');c.width=384;c.height=72;const ctx=c.getContext('2d');ctx.fillStyle='#193f30';ctx.fillRect(0,0,384,72);ctx.font='bold 31px Arial';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(text,192,47,370);const tex=new THREE.CanvasTexture(c);resources.push(tex);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(48,9,1);sprite.userData.id=id;group.add(sprite);labels.set(id,sprite);pickables.push(sprite)}
 const floor=block(W/2,H/2,W,H,.7,'#e2ebd9');
 if(campus){
 const tex=new THREE.TextureLoader().load('assets/transport-plan.webp');tex.colorSpace=THREE.SRGBColorSpace;resources.push(tex);const plane=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:tex}));plane.rotation.x=-Math.PI/2;plane.position.set(W/2,.8,H/2);group.add(plane);
 for(const poly of data.footprints){const shape=new THREE.Shape();poly.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:7,bevelEnabled:false});geo.rotateX(-Math.PI/2);mesh(geo,'#bea889',0,0,0)}
 data.roads.forEach(pts=>line(pts,'#85957f',1.15));
 for(const p of data.places){let m;if(p.id==='tower'){m=mesh(new THREE.CylinderGeometry(2.8,3,31,12),'#cda774',p.x,16,p.y);mesh(new THREE.CylinderGeometry(7.3,2.8,10,12),'#d2af7c',p.x,36,p.y)}
 else if(p.id==='stadium'){m=mesh(new THREE.CylinderGeometry(20,21,5,48),'#a9a99c',p.x,3,p.y);m.scale.x=1.4;block(p.x,p.y,33,18,5.8,'#53916a')}
 else m=block(p.x,p.y,p.category==='venue'?11:5,p.category==='venue'?13:5,p.category==='venue'?8:3,p.category==='venue'?'#bdab91':'#628a61');
 m.userData.id=p.id;objects.set(p.id,m);pickables.push(m);tag(p.id,name(p.label),p.x,p.y,p.id==='tower'?47:13)}
 for(let i=0;i<db.scenario.buses;i++)busMeshes.push(block(0,0,3,1.8,2.4,'#703e86'))
 }else{
 const ring=new THREE.Shape();ring.absellipse(W/2,-H/2,251,162,0,2*Math.PI,false,0);const hole=new THREE.Path();hole.absellipse(W/2,-H/2,222,135,0,2*Math.PI,true,0);ring.holes.push(hole);const g=new THREE.ExtrudeGeometry(ring,{depth:12,bevelEnabled:false});g.rotateX(-Math.PI/2);mesh(g,'#93a590',0,0,0);block(85,175,50,85,12,'#1c503c');tag('stage',t('المنصة','Stage'),85,175,22);block(143,175,43,64,4,'#b6bca3');for(const b of data.blocks){const m=block(b.x+b.w/2,b.y+b.h/2,b.w,b.h,4,db.scenario.colleges[b.code][2]);m.userData.id=b.id;objects.set(b.id,m);pickables.push(m);tag(b.id,b.code,b.x+b.w/2,b.y+b.h/2,8)}
 }
 let routeLine=null,walker=null;
 function routeChanged(){if(campus)return;if(routeLine){routeLine.geometry.dispose();routeLine.material.dispose();group.remove(routeLine)}routeLine=line(path(),'#783c84',6);if(!walker)walker=mesh(new THREE.SphereGeometry(4,10,8),'#702c77',0,7,0)}
 routeChanged();
 const mini=document.createElement('canvas');mini.width=130;mini.height=140;mini.className='mini';if(walk)box.append(mini);
 const mapImg=new Image();if(walk)mapImg.src='assets/transport-plan.webp';
 function draw(){if(!alive||document.hidden||!box.isConnected)return;if(walk){camera.position.set(pos[0],6,pos[1]);camera.lookAt(pos[0]+Math.sin(yaw)*20,6+look*15,pos[1]-Math.cos(yaw)*20);const c=mini.getContext('2d');if(mapImg.naturalWidth)c.drawImage(mapImg,0,0,130,140);c.fillStyle='#334422';c.beginPath();c.arc(pos[0]/W*130,pos[1]/H*140,5,0,7);c.fill();c.strokeStyle='yellow';c.beginPath();c.moveTo(pos[0]/W*130,pos[1]/H*140);c.lineTo(pos[0]/W*130+Math.sin(yaw)*12,pos[1]/H*140-Math.cos(yaw)*12);c.stroke()}
 else{camera.position.set(focus[0]+dist*Math.cos(pitch)*Math.sin(angle),dist*Math.sin(pitch),focus[1]+dist*Math.cos(pitch)*Math.cos(angle));camera.lookAt(focus[0],0,focus[1])}renderer.render(scene,camera)}
 function resize(){if(!alive)return;const w=box.clientWidth,h=box.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();draw()}const observer=new ResizeObserver(resize);observer.observe(box);resize();
 function choose(id,zoom){const m=objects.get(id);if(!m)return;for(const [k,obj] of objects)obj.material.emissive.setHex(k===id?0x395519:0);if(walk){pos=[m.position.x,m.position.z+16];yaw=0}else if(zoom){focus=[m.position.x,m.position.z];dist=campus?125:180}draw()}
 function move(key){if(key==='reset'){focus=[W/2,H/2];dist=Math.max(W,H)*1.45;angle=0;pitch=.73;yaw=0;look=0;if(walk)choose(selected,false)}
 else if(walk){if(key==='rotate'||key==='right')yaw+=.22;else if(key==='left')yaw-=.22;else{const sign=['up','zoomIn'].includes(key)?1:-1;pos=[Math.max(1,Math.min(W-1,pos[0]+Math.sin(yaw)*5*sign)),Math.max(1,Math.min(H-1,pos[1]-Math.cos(yaw)*5*sign))]}}
 else if(key==='zoomIn'||key==='zoomOut')dist=Math.max(55,Math.min(1400,dist*(key==='zoomIn'?.83:1.2)));else if(key==='rotate'||key==='right')angle+=.24;else if(key==='left')angle-=.24;else pitch=Math.max(.2,Math.min(1.52,pitch+(key==='up'?.12:-.12)));draw()}
 let down=null,total=0;canvas.onpointerdown=e=>{down=[e.clientX,e.clientY];total=0;canvas.setPointerCapture(e.pointerId);canvas.focus()};canvas.onpointermove=e=>{if(!down)return;const x=e.clientX-down[0],y=e.clientY-down[1];total+=Math.abs(x)+Math.abs(y);if(walk){yaw+=x*.008;look=Math.max(-1,Math.min(1,look-y*.01))}else{angle-=x*.008;pitch=Math.max(.2,Math.min(1.52,pitch+y*.006))}down=[e.clientX,e.clientY];draw()};
 canvas.onpointercancel=()=>down=null;canvas.onpointerup=e=>{down=null;if(total>5)return;const r=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);const obj=ray.intersectObjects(pickables.filter(x=>x.visible))[0]?.object;if(objects.has(obj?.userData.id))onSelect(obj.userData.id)};
 canvas.onkeydown=e=>{const k={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(k){e.preventDefault();move(k)}};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(alive)fallback()});
 return {choose(id,z){selected=id;choose(id,z)},move,routeChanged,filter(ids){for(const [id,s] of labels)s.visible=ids.includes(id);draw()},update(buses,pt){busMeshes.forEach((m,i)=>{m.visible=!!buses[i];if(buses[i])m.position.set(buses[i].position[0],2,buses[i].position[1])});if(walker&&pt)walker.position.set(pt[0],7,pt[1]);draw()},destroy(){alive=false;observer.disconnect();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss()}};
}
