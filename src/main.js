import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#world');
const hint = document.querySelector('#hint');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db8b0);
scene.fog = new THREE.Fog(0x9db8b0, 24, 105);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 220);
camera.position.set(0, 5.5, 12);
const renderer = new THREE.WebGLRenderer({canvas, antialias: matchMedia('(max-width: 700px)').matches === false, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

scene.add(new THREE.HemisphereLight(0xd9efff,0x354b3b,2));
const sun = new THREE.DirectionalLight(0xffe3b4,3.1); sun.position.set(-12,20,8); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(220,220),new THREE.MeshStandardMaterial({color:0x536b50,roughness:1}));
ground.rotation.x=-Math.PI/2; ground.position.y=-.15; ground.receiveShadow=true; scene.add(ground);

// Layered procedural ridgelines create a lightweight Kashmir valley silhouette.
function ridge(z, height, color, width, seed){
 const points=[]; for(let i=0;i<=32;i++){const x=-width/2+i*width/32; const y=height*(.35+Math.abs(Math.sin(i*.37+seed))*.45+Math.abs(Math.cos(i*.17+seed*2))*.2); points.push(new THREE.Vector2(x,y));}
 const shape=new THREE.Shape(); shape.moveTo(points[0].x,0); points.forEach(p=>shape.lineTo(p.x,p.y)); shape.lineTo(width/2,0); shape.closePath();
 const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape,32),new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide})); mesh.position.set(0,0,z); scene.add(mesh);
}
ridge(-28,19,0x536b66,100,2); ridge(-42,27,0x718b83,115,4); ridge(-58,34,0xa7b9b0,130,7);

// Lake and shoreline.
const lake=new THREE.Mesh(new THREE.PlaneGeometry(75,25),new THREE.MeshStandardMaterial({color:0x477f83,roughness:.22,metalness:.18})); lake.rotation.x=-Math.PI/2; lake.position.set(0,.02,-12); scene.add(lake);
const shore=new THREE.Mesh(new THREE.BoxGeometry(78,.16,1.6),new THREE.MeshStandardMaterial({color:0x9a9878})); shore.position.set(0,.04,1); scene.add(shore);

// Pine trees, instanced for performance.
const trunkGeo=new THREE.CylinderGeometry(.09,.15,1,5), crownGeo=new THREE.ConeGeometry(.72,2.2,6);
const trunkMat=new THREE.MeshStandardMaterial({color:0x594633}), crownMat=new THREE.MeshStandardMaterial({color:0x244b38});
const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,180), crowns=new THREE.InstancedMesh(crownGeo,crownMat,180);
const dummy=new THREE.Object3D();
for(let i=0;i<180;i++){const x=(Math.random()-.5)*90,z=5+Math.random()*55;if(Math.abs(x)<7&&z<24)continue;const h=.8+Math.random()*.8;dummy.position.set(x,h*.5,z);dummy.scale.set(1,h,1);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);dummy.position.y=h+1;dummy.scale.setScalar(.7+Math.random()*.5);dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix);}
scene.add(trunks,crowns);

// Simple player marker for the first playable movement prototype.
const player=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.85,4,8),new THREE.MeshStandardMaterial({color:0xc5d0c8,roughness:.8})); body.position.y=.9; body.castShadow=true; player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),new THREE.MeshStandardMaterial({color:0xb68d70})); head.position.y=1.62; player.add(head);
player.position.set(0,0,8); scene.add(player);
const keys=new Set(); addEventListener('keydown',e=>keys.add(e.key.toLowerCase())); addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let started=false;
document.querySelector('#play').addEventListener('click',()=>{started=true;hint.textContent='WASD / arrow keys to move · Drag or use mouse to look around';});
document.querySelector('#explore').addEventListener('click',()=>{camera.position.set(0,12,25);hint.textContent='World preview · Use ENTER WORLD to control your character';});
let yaw=0;
addEventListener('mousemove',e=>{if(started&&e.buttons===1)yaw-=e.movementX*.003;});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
function animate(){requestAnimationFrame(animate);const step=.13;if(started){if(keys.has('w')||keys.has('arrowup'))player.position.z-=step;if(keys.has('s')||keys.has('arrowdown'))player.position.z+=step;if(keys.has('a')||keys.has('arrowleft'))player.position.x-=step;if(keys.has('d')||keys.has('arrowright'))player.position.x+=step;player.position.x=THREE.MathUtils.clamp(player.position.x,-35,35);player.position.z=THREE.MathUtils.clamp(player.position.z,-8,48);}const target=new THREE.Vector3(player.position.x,player.position.y+2.1,player.position.z+7);const offset=new THREE.Vector3(Math.sin(yaw)*9,5.2,Math.cos(yaw)*9);camera.position.lerp(target.clone().add(offset),.07);camera.lookAt(target);renderer.render(scene,camera);}
animate();
setTimeout(()=>document.querySelector('#boot').classList.add('done'),1450);