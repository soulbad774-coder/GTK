import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { createTerrainSystem, createAtmosphereSystem } from './world.js';
import { createMissionSystem } from './missions.js';
import { createScenerySystem } from './scenery.js';

const $ = s => document.querySelector(s);
const canvas=$('#world'), hint=$('#hint'), menu=$('#menu');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9db8b0);
scene.fog=new THREE.Fog(0x9db8b0,24,105);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,520);
const renderer=new THREE.WebGLRenderer({canvas,antialias:matchMedia('(max-width:700px)').matches===false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
scene.add(new THREE.HemisphereLight(0xc8ddf0,0x29352b,1.15));
const sun=new THREE.DirectionalLight(0xffe1bd,2.25);sun.position.set(-12,20,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;sun.shadow.bias=-.00025;scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),new THREE.MeshStandardMaterial({color:0x536b50,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.15;ground.receiveShadow=true;scene.add(ground);

/* Distant 3D Himalayan massif: volumetric terrain, not flat silhouette cards. */
function mountainRange(){
 const width=260,depth=125,cols=180,rows=90,positions=[],colors=[],indices=[];
 const peaks=[[-92,35,27,19],[-54,44,35,24],[-8,31,25,17],[42,49,34,25],[92,37,30,20]];
 const noise=(x,z)=>Math.sin(x*.17+z*.11)*1.8+Math.cos(x*.09-z*.21)*1.4+Math.sin(x*.37+z*.29)*.65;
 for(let iz=0;iz<=rows;iz++)for(let ix=0;ix<=cols;ix++){
  const x=(ix/cols-.5)*width,z=-depth+iz/rows*depth;
  let y=1.2+noise(x,z)*.6;
  for(const [px,py,sx,sz] of peaks){const d=((x-px)/sx)**2+((z+65)/sz)**2;y+=py*Math.exp(-d*1.35);}
  y=Math.max(.4,y);
  positions.push(x,y,z);
  const snowline=THREE.MathUtils.smoothstep(y,19,39);
  const stone=new THREE.Color(0x555d59),ridgeGreen=new THREE.Color(0x53675a),snowTone=new THREE.Color(0xd7dedb);
  const c=ridgeGreen.clone().lerp(stone,THREE.MathUtils.clamp((y-8)/28,0,.8)).lerp(snowTone,snowline);
  const shade=.88+.12*Math.sin(x*.13+z*.18);c.multiplyScalar(shade);colors.push(c.r,c.g,c.b);
  if(ix<cols&&iz<rows){const a=iz*(cols+1)+ix,b=a+1,c0=a+cols+1,d=c0+1;indices.push(a,c0,b,b,c0,d);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geo,mat);mesh.position.z=-8;mesh.receiveShadow=true;scene.add(mesh);
}
mountainRange();

/* Procedural Himalayan sky dome, soft sun glow and drifting cloud banks. */
scene.background=null;
const skyUniforms={top:{value:new THREE.Color(0x477a91)},horizon:{value:new THREE.Color(0xd6c6a3)},sunDir:{value:new THREE.Vector3(-.45,.48,-.75).normalize()},sunColor:{value:new THREE.Color(0xffd49a)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(480,32,18),new THREE.ShaderMaterial({
 uniforms:skyUniforms,side:THREE.BackSide,depthWrite:false,
 vertexShader:`varying vec3 vSkyDir; void main(){vSkyDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`uniform vec3 top;uniform vec3 horizon;uniform vec3 sunDir;uniform vec3 sunColor;varying vec3 vSkyDir;void main(){float h=smoothstep(-.12,.62,vSkyDir.y);vec3 col=mix(horizon,top,h);float sun=pow(max(dot(normalize(vSkyDir),normalize(sunDir)),0.0),180.0);float halo=pow(max(dot(normalize(vSkyDir),normalize(sunDir)),0.0),8.0);col+=sunColor*(sun*.9+halo*.12);gl_FragColor=vec4(col,1.0);}`
}));
sky.renderOrder=-1000;scene.add(sky);
const cloudMaterial=new THREE.MeshStandardMaterial({color:0xe5e8e1,transparent:true,opacity:.16,roughness:1,depthWrite:false});
const cloudGeo=new THREE.SphereGeometry(1,9,6),clouds=[];
for(let i=0;i<18;i++){
 const g=new THREE.Group(),puffs=3+Math.floor(Math.random()*4);
 for(let j=0;j<puffs;j++){const puff=new THREE.Mesh(cloudGeo,cloudMaterial);puff.position.set((j-(puffs-1)/2)*1.6,(Math.random()-.5)*.45,(Math.random()-.5)*.5);puff.scale.set(2.8+Math.random()*2,1.1+Math.random()*.65,1.3+Math.random());g.add(puff);}
 g.position.set((Math.random()-.5)*170,19+Math.random()*13,-48-Math.random()*90);g.userData.speed=.12+Math.random()*.2;scene.add(g);clouds.push(g);
}
const mistMaterial=new THREE.MeshBasicMaterial({color:0xc8d8d4,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide});
const mistBands=[];
for(let i=0;i<3;i++){const band=new THREE.Mesh(new THREE.PlaneGeometry(150,7+i*2),mistMaterial);band.position.set((i-1)*13,5+i*2,-24-i*13);band.rotation.y=(i-1)*.08;scene.add(band);mistBands.push(band);}

const waterMaterial=new THREE.MeshPhysicalMaterial({color:0x3d7880,roughness:.16,metalness:.22,clearcoat:.9,clearcoatRoughness:.12,transparent:false});
const waterUniforms={uTime:{value:0}};
waterMaterial.onBeforeCompile=shader=>{
 shader.uniforms.uTime=waterUniforms.uTime;
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime; varying vec2 vWaterUv;');
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWaterUv=uv; transformed.z += sin(position.x*0.34+uTime*1.1)*0.055 + cos(position.y*0.52-uTime*.8)*0.035;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTime; varying vec2 vWaterUv;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat ripple=sin(vWaterUv.x*74.0+uTime*1.3)*cos(vWaterUv.y*38.0-uTime)*0.035; diffuseColor.rgb += vec3(0.035,0.075,0.08)*ripple;');
};
waterMaterial.customProgramCacheKey=()=> 'gtk-water-waves-v1';
const lake=new THREE.Mesh(new THREE.PlaneGeometry(75,25,96,48),waterMaterial);lake.rotation.x=-Math.PI/2;lake.position.set(0,.02,-12);lake.receiveShadow=true;scene.add(lake);
const shore=new THREE.Mesh(new THREE.BoxGeometry(78,.16,1.6),new THREE.MeshStandardMaterial({color:0x9a9878}));shore.position.set(0,.04,1);scene.add(shore);
// Winding mountain road: procedural prototype geometry, not surveyed real-world geography.
const roadCurve=new THREE.CatmullRomCurve3([
 new THREE.Vector3(-34,.025,49),new THREE.Vector3(-23,.025,34),new THREE.Vector3(-10,.025,22),
 new THREE.Vector3(1,.025,8),new THREE.Vector3(13,.025,-3),new THREE.Vector3(24,.025,-17),
 new THREE.Vector3(37,.025,-31)
]);
function ribbon(curve,width,material,segments=180){
 const positions=[],indices=[];
 for(let i=0;i<=segments;i++){
  const t=i/segments,p=curve.getPointAt(t),tan=curve.getTangentAt(t);
  const nx=-tan.z,nz=tan.x,len=Math.hypot(nx,nz)||1;
  positions.push(p.x-nx/len*width/2,p.y,p.z-nz/len*width/2,p.x+nx/len*width/2,p.y,p.z+nz/len*width/2);
  if(i<segments){const a=i*2,b=a+1,c=a+2,d=a+3;indices.push(a,c,b,b,c,d);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,material);mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
ribbon(roadCurve,7.4,new THREE.MeshStandardMaterial({color:0x343a38,roughness:.96,side:THREE.DoubleSide}));
const roadEdgeMat=new THREE.MeshStandardMaterial({color:0xc5c1a7,roughness:.8});
const centerMat=new THREE.MeshStandardMaterial({color:0xe1d6a7,roughness:.8});
function roadStrip(offset,width,material){
 const shifted=new THREE.CatmullRomCurve3(roadCurve.getPoints(180).map((p,i)=>{
  const t=i/180,tan=roadCurve.getTangentAt(t),nx=-tan.z,nz=tan.x,len=Math.hypot(nx,nz)||1;
  return new THREE.Vector3(p.x+nx/len*offset,p.y+.035,p.z+nz/len*offset);
 }));
 return ribbon(shifted,width,material,180);
}
roadStrip(-3.35,.13,roadEdgeMat);roadStrip(3.35,.13,roadEdgeMat);
for(let i=0;i<62;i++){
 const t=.025+i*.015;if(t>.96)break;
 const p=roadCurve.getPointAt(t),tan=roadCurve.getTangentAt(t);
 const dash=new THREE.Mesh(new THREE.BoxGeometry(.13,.035,.72),centerMat);
 dash.position.set(p.x,.075,p.z);dash.rotation.y=Math.atan2(tan.x,tan.z);scene.add(dash);
}
// Small roadside homes establish scale; these are illustrative procedural buildings.
function addCabin(x,z,rotation=0){
 const group=new THREE.Group();
 const walls=new THREE.Mesh(new THREE.BoxGeometry(4.2,2.5,3.5),new THREE.MeshStandardMaterial({color:0x9b8b70,roughness:1}));
 walls.position.y=1.25;walls.castShadow=true;walls.receiveShadow=true;group.add(walls);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(3.25,1.65,4),new THREE.MeshStandardMaterial({color:0x39443b,roughness:1}));
 roof.position.y=3.25;roof.rotation.y=Math.PI/4;roof.castShadow=true;group.add(roof);
 const door=new THREE.Mesh(new THREE.BoxGeometry(.75,1.55,.08),new THREE.MeshStandardMaterial({color:0x49372b}));
 door.position.set(0,.78,1.79);group.add(door);
 const windowMat=new THREE.MeshStandardMaterial({color:0x253e42,metalness:.2,roughness:.25});
 for(const wx of [-1.25,1.25]){const w=new THREE.Mesh(new THREE.BoxGeometry(.7,.65,.09),windowMat);w.position.set(wx,1.65,1.79);group.add(w);}
 group.position.set(x,0,z);group.rotation.y=rotation;scene.add(group);
}
addCabin(-17,5,-.35);addCabin(-23,11,-.5);addCabin(22,9,.55);
const trunkGeo=new THREE.CylinderGeometry(.09,.15,1,5),crownGeo=new THREE.ConeGeometry(.72,2.2,6),trunkMat=new THREE.MeshStandardMaterial({color:0x594633}),crownMat=new THREE.MeshStandardMaterial({color:0x244b38});
const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,180),crowns=new THREE.InstancedMesh(crownGeo,crownMat,180),dummy=new THREE.Object3D();
for(let i=0;i<180;i++){const x=(Math.random()-.5)*90,z=5+Math.random()*55;if(Math.abs(x)<7&&z<24)continue;const h=.8+Math.random()*.8;dummy.position.set(x,h*.5,z);dummy.scale.set(1,h,1);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);dummy.position.y=h+1;dummy.scale.setScalar(.7+Math.random()*.5);dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix);}scene.add(trunks,crowns);
const player=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.85,4,8),new THREE.MeshStandardMaterial({color:0xc5d0c8,roughness:.8}));body.position.y=.9;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),new THREE.MeshStandardMaterial({color:0xb68d70}));head.position.y=1.62;player.add(head);
player.position.set(0,0,8);scene.add(player);
scene.remove(ground);ground.geometry.dispose();ground.material.dispose();
const terrainSystem=createTerrainSystem(THREE,scene,roadCurve);
const scenery=createScenerySystem(THREE,scene,terrainSystem.heightAt,roadCurve);
const atmosphere=createAtmosphereSystem(THREE,scene,sun);
const missions=createMissionSystem(THREE,scene,terrainSystem.heightAt);
const keys=new Set(),input={x:0,y:0},clock=new THREE.Clock();
let started=false,yaw=0,pitch=.12,stamina=100,velocityY=0,onGround=true,jumpQueued=false,sprintHeld=false,dragging=false,lastX=0,lastY=0,walkTime=0;
addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(e.key===' '){e.preventDefault();jumpQueued=true;}if(e.key.toLowerCase()==='e'&&started){const result=missions.interact(player.position);if(result)showMissionToast(result);}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
function begin(){started=true;menu.classList.add('hidden');$('#game-hud').classList.add('active');$('#mini-map').classList.add('active');$('#touch-controls').classList.add('active');$('#back-menu').classList.add('active');$('.look-hint').classList.add('active');$('#world-status').textContent='WORLD ACTIVE';hint.textContent='WASD / arrows or joystick · Drag to look · Space / ↑ to jump';}
$('#play').addEventListener('click',begin);
$('#explore').addEventListener('click',()=>{camera.position.set(0,12,25);camera.lookAt(0,4,-20);hint.textContent='World preview · Enter the world to start exploring';});
$('#back-menu').addEventListener('click',()=>{started=false;menu.classList.remove('hidden');$('#game-hud').classList.remove('active');$('#mini-map').classList.remove('active');$('#touch-controls').classList.remove('active');$('#interact-prompt').classList.remove('visible');$('#interact').classList.remove('visible');$('#back-menu').classList.remove('active');$('.look-hint').classList.remove('active');$('#world-status').textContent='WORLD PREVIEW';});
function setSprint(v){sprintHeld=v;}const sprintBtn=$('#sprint');sprintBtn.addEventListener('pointerdown',e=>{e.preventDefault();setSprint(true);});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>sprintBtn.addEventListener(ev,()=>setSprint(false)));
$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true;});
$('#interact').addEventListener('pointerdown',e=>{e.preventDefault();const result=missions.interact(player.position);if(result)showMissionToast(result);});
function showMissionToast(message){const el=$('#mission-toast');el.textContent=message;el.classList.add('visible');clearTimeout(showMissionToast.timer);showMissionToast.timer=setTimeout(()=>el.classList.remove('visible'),1900);}
const zone=$('#stick-zone'),knob=$('#stick-knob');let stickId=null;
zone.addEventListener('pointerdown',e=>{e.preventDefault();stickId=e.pointerId;zone.setPointerCapture(stickId);updateStick(e);});
zone.addEventListener('pointermove',e=>{if(e.pointerId===stickId)updateStick(e);});
function resetStick(){stickId=null;input.x=0;input.y=0;knob.style.transform='translate(0px,0px)';}
zone.addEventListener('pointerup',resetStick);zone.addEventListener('pointercancel',resetStick);
function updateStick(e){const r=zone.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=34,scale=len>max?max/len:1;input.x=dx/max;input.y=dy/max;knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';}
canvas.addEventListener('pointerdown',e=>{if(!started)return;dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.004*lookSensitivity;pitch=THREE.MathUtils.clamp(pitch+dy*.002*lookSensitivity,-.12,.55);});
canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});

const districtDirectory=[
 {name:'Srinagar',places:['Dal Lake','Nishat Garden','Shalimar Garden','Pari Mahal','Hazratbal Shrine','Downtown Srinagar']},
 {name:'Bandipora',places:['Wular Lake','Gurez Valley','Razdan Pass','Dawar']},
 {name:'Baramulla',places:['Gulmarg','Uri','Wular Lake Shore','Tangmarg']},
 {name:'Ganderbal',places:['Sonamarg','Manasbal Lake','Naranag','Gangbal Trek']},
 {name:'Anantnag',places:['Pahalgam','Aru Valley','Betaab Valley','Achabal Garden','Kokernag','Verinag']},
 {name:'Kulgam',places:['Aharbal Waterfall','Kausarnag','D H Pora']},
 {name:'Pulwama',places:['Doodhpathri','Tarsar Marsar Trail','Avantishwar Temple']},
 {name:'Shopian',places:['Yusmarg','Peer Ki Gali','Hirpora Wildlife Sanctuary']},
 {name:'Budgam',places:['Doodhpathri','Yusmarg','Charar-e-Sharief']},
 {name:'Kupwara',places:['Bangus Valley','Lolab Valley','Keran','Karnah']}
];
let activeDistrict=0,activePlace='',weatherIndex=0,worldMinutes=12*60;
const weatherModes=['CLEAR','CLOUDY','FOG','SNOW','RAIN'];
const panel=$('#world-panel'),districtList=$('#district-list'),placeList=$('#place-list');
function renderDirectory(){
 districtList.innerHTML='';
 districtDirectory.forEach((d,i)=>{const b=document.createElement('button');b.className='district-chip'+(i===activeDistrict?' active':'');b.textContent=String(i+1).padStart(2,'0')+'  '+d.name.toUpperCase();b.addEventListener('click',()=>{activeDistrict=i;activePlace='';renderDirectory();});districtList.appendChild(b);});
 const d=districtDirectory[activeDistrict];$('#place-district').textContent=d.name.toUpperCase();placeList.innerHTML='';
 d.places.forEach(p=>{const b=document.createElement('button');b.className='place-chip'+(p===activePlace?' active':'');b.textContent=p;b.addEventListener('click',()=>{activePlace=p;$('#location').textContent=p.toUpperCase();$('#selected-place').textContent='DESTINATION: '+p.toUpperCase();renderDirectory();});placeList.appendChild(b);});
}
const settingsPanel=$('#settings-panel'),nameInput=$('#player-name'),qualitySelect=$('#quality-select'),sensitivityInput=$('#sensitivity');
let lookSensitivity=1;
try{const saved=JSON.parse(localStorage.getItem('gtk-guest-settings')||'{}');nameInput.value=saved.name||'';qualitySelect.value=saved.quality||'medium';lookSensitivity=Number(saved.sensitivity)||1;sensitivityInput.value=String(lookSensitivity);if(saved.name)$('#world-status').textContent='GUEST · '+saved.name.toUpperCase();}catch{}
function applyQuality(level){
 const profiles={low:{pixel:.85,shadows:false,far:78},medium:{pixel:1.2,shadows:true,far:105},high:{pixel:1.6,shadows:true,far:145}};
 const q=profiles[level]||profiles.medium;renderer.setPixelRatio(Math.min(devicePixelRatio,q.pixel));renderer.shadowMap.enabled=q.shadows;scene.fog.far=q.far;
}
applyQuality(qualitySelect.value);
$('#settings-open').addEventListener('click',()=>settingsPanel.classList.add('open'));
$('#settings-close').addEventListener('click',()=>settingsPanel.classList.remove('open'));
sensitivityInput.addEventListener('input',()=>{lookSensitivity=Number(sensitivityInput.value);$('#sensitivity-value').textContent=lookSensitivity.toFixed(1)+'×';});
$('#save-settings').addEventListener('click',()=>{const data={name:nameInput.value.trim().slice(0,18),quality:qualitySelect.value,sensitivity:lookSensitivity};try{localStorage.setItem('gtk-guest-settings',JSON.stringify(data));}catch{}applyQuality(data.quality);$('#world-status').textContent=data.name?'GUEST · '+data.name.toUpperCase():'WORLD PREVIEW';hint.textContent='Guest settings saved on this device';settingsPanel.classList.remove('open');});
function openDirectory(title='KASHMIR DISTRICTS'){ $('#panel-title').textContent=title;panel.classList.add('open');renderDirectory();}
$('#district-open').addEventListener('click',()=>openDirectory('KASHMIR DISTRICTS'));
$('#map-open').addEventListener('click',()=>openDirectory('WORLD MAP & PLACES'));
$('#panel-close').addEventListener('click',()=>panel.classList.remove('open'));
$('#weather-toggle').addEventListener('click',()=>{weatherIndex=(weatherIndex+1)%weatherModes.length;applyWeather();});
function applyWeather(){
 const mode=weatherModes[weatherIndex];$('#weather-toggle').textContent='WEATHER: '+mode;
 scene.fog.far=mode==='FOG'?42:mode==='SNOW'?68:mode==='RAIN'?75:mode==='CLOUDY'?88:105;
 sun.intensity=mode==='CLOUDY'?1.65:mode==='FOG'?1.35:mode==='SNOW'?1.9:mode==='RAIN'?1.25:3.1;
 scene.background.set(mode==='FOG'?0x899b99:mode==='SNOW'?0xa9b9ba:mode==='RAIN'?0x536c70:mode==='CLOUDY'?0x829b98:0x9db8b0);
 atmosphere.setWeather(mode);
}
$('#world-panel').addEventListener('click',e=>{if(e.target===panel)panel.classList.remove('open');});
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m')openDirectory('WORLD MAP & PLACES');if(e.key.toLowerCase()==='j')openDirectory('KASHMIR DISTRICTS');if(e.key==='Escape'){panel.classList.remove('open');settingsPanel.classList.remove('open');}if(e.key.toLowerCase()==='t')$('#weather-toggle').click();});
const radar=$('#radar-canvas'),radarCtx=radar.getContext('2d');
function drawRadar(){
 const w=radar.width,h=radar.height;radarCtx.clearRect(0,0,w,h);radarCtx.fillStyle='#13271f';radarCtx.fillRect(0,0,w,h);
 radarCtx.strokeStyle='#547263';radarCtx.lineWidth=5;radarCtx.lineCap='round';radarCtx.beginPath();roadCurve.getPoints(100).forEach((p,i)=>{const x=w/2+p.x*2.05,y=h-12-(p.z+8)*2.1;i?radarCtx.lineTo(x,y):radarCtx.moveTo(x,y);});radarCtx.stroke();
 radarCtx.strokeStyle='#36584a';radarCtx.lineWidth=1;for(let x=20;x<w;x+=30){radarCtx.beginPath();radarCtx.moveTo(x,0);radarCtx.lineTo(x,h);radarCtx.stroke();}
 const px=w/2+player.position.x*2.05,py=h-12-(player.position.z+8)*2.1;radarCtx.fillStyle='#b6e36a';radarCtx.shadowColor='#b6e36a';radarCtx.shadowBlur=10;radarCtx.beginPath();radarCtx.arc(px,py,4,0,Math.PI*2);radarCtx.fill();radarCtx.shadowBlur=0;
}
renderDirectory();

function daylightForSky(minutes){return (Math.sin((minutes/1440)*Math.PI*2-Math.PI/2)+1)/2;}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);waterUniforms.uTime.value+=dt;const forward=(keys.has('w')||keys.has('arrowup')?-1:0)+(keys.has('s')||keys.has('arrowdown')?1:0)+input.y,right=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+input.x;let dx=right,dz=forward;const mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag;}
const moving=mag>.08,run=(keys.has('shift')||sprintHeld)&&stamina>1&&moving,speed=run?9:4.8;
sky.position.copy(camera.position);skyUniforms.sunDir.value.copy(sun.position).normalize();skyUniforms.top.value.setHSL(.56,.34,.24+daylightForSky(worldMinutes)*.24);skyUniforms.horizon.value.setHSL(.105,.34,.52+daylightForSky(worldMinutes)*.13);skyUniforms.sunColor.value.setHSL(.105,.72,.62);clouds.forEach(c=>{c.position.x+=c.userData.speed*dt;if(c.position.x>100)c.position.x=-100;});mistBands.forEach((b,i)=>{b.position.x=Math.sin(clock.elapsedTime*.025+i*1.7)*5+(i-1)*13;});if(started){worldMinutes=(worldMinutes+dt*2.5)%1440;const hh=Math.floor(worldMinutes/60),mm=Math.floor(worldMinutes%60);$('#game-clock').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');drawRadar();terrainSystem.update(player.position);scenery.update(player.position,dt);atmosphere.update(dt,player.position,worldMinutes);const missionState=missions.update(dt,player.position);$('#supply-count').textContent=missionState.collected+' / '+missionState.total;$('#interact-prompt').classList.toggle('visible',missionState.nearby);$('#interact').classList.toggle('visible',missionState.nearby);if(run)stamina=Math.max(0,stamina-23*dt);else stamina=Math.min(100,stamina+13*dt);if(jumpQueued&&onGround){velocityY=6.3;onGround=false;}jumpQueued=false;velocityY-=17*dt;player.position.y+=velocityY*dt;const sin=Math.sin(yaw),cos=Math.cos(yaw);player.position.x+=(dx*cos+dz*sin)*speed*dt;player.position.z+=(-dx*sin+dz*cos)*speed*dt;player.position.x=THREE.MathUtils.clamp(player.position.x,-35,35);player.position.z=THREE.MathUtils.clamp(player.position.z,-8,48);const groundY=terrainSystem.heightAt(player.position.x,player.position.z)+.16;if(player.position.y<=groundY){player.position.y=groundY;velocityY=0;onGround=true;}else onGround=false;if(moving){player.rotation.y=Math.atan2(dx,-dz)+yaw;walkTime+=dt*(run?13:8);body.position.y=.9+Math.abs(Math.sin(walkTime))*.055;}else{body.position.y=THREE.MathUtils.lerp(body.position.y,.9,.15);}$('#stamina-fill').style.width=stamina+'%';$('#player-state').textContent=run?'SPRINTING':moving?'MOVING':onGround?'EXPLORING':'AIRBORNE';}
const target=new THREE.Vector3(player.position.x,player.position.y+2.1,player.position.z);const distance=run?7.2:8.2,offset=new THREE.Vector3(Math.sin(yaw)*distance,3.25+pitch*4,Math.cos(yaw)*distance);camera.position.lerp(target.clone().add(offset),.09);camera.lookAt(target.clone().add(new THREE.Vector3(0,.05,0)));renderer.render(scene,camera);}
animate();
// Play the supplied cinematic intro while the world initializes.
const boot=$('#boot'),introVideo=$('#intro-video'),bootFill=$('#boot-progress-fill'),bootStatus=$('#boot-status'),bootSound=$('#boot-sound');
let bootFinished=false;
function finishBoot(){
 if(bootFinished)return;bootFinished=true;bootStatus.textContent='WELCOME TO KASHMIR';
 boot.classList.add('done');
 setTimeout(()=>{boot.hidden=true;},700);
}
introVideo.addEventListener('timeupdate',()=>{
 if(introVideo.duration>0)bootFill.style.width=(introVideo.currentTime/introVideo.duration*100).toFixed(1)+'%';
});
introVideo.addEventListener('ended',finishBoot);
introVideo.addEventListener('error',()=>{
 bootStatus.textContent='LOADING WORLD PREVIEW';
 // Keep a safe fallback if the optional video asset is unavailable.
 setTimeout(finishBoot,1800);
},{once:true});
bootSound.addEventListener('click',()=>{
 introVideo.muted=false;
 introVideo.play().then(()=>{bootSound.hidden=true;}).catch(()=>{introVideo.muted=true;});
});
introVideo.play().then(()=>{
 bootSound.hidden=false;
}).catch(()=>{
 introVideo.muted=true;
 introVideo.play().then(()=>{bootSound.hidden=false;}).catch(()=>{});
});
setTimeout(()=>{if(!bootFinished&&introVideo.readyState<2){bootStatus.textContent='LOADING GTK';}},1200);
setTimeout(()=>{if(!bootFinished)finishBoot();},24000);
