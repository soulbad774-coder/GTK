import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const CHUNK_SIZE=40,CHUNK_RADIUS=2,SEGMENTS=48;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function makeHeightSampler(roadCurve){
 const roadPoints=roadCurve.getPoints(180);
 return (x,z)=>{
  let nearest=1e9;
  for(let i=0;i<roadPoints.length;i++){const p=roadPoints[i],d=Math.hypot(x-p.x,z-p.z);if(d<nearest)nearest=d;}
  const roadBlend=clamp(nearest/10,0,1);
  const lakeFlat=(Math.abs(x)<40&&z>-25&&z<-2);
  const cabinFlat=[[-17,5],[-23,11],[22,9]].some(([cx,cz])=>Math.hypot(x-cx,z-cz)<5.5);
  const broad=Math.sin(x*.075+z*.027)*1.45+Math.cos(z*.09-x*.043)*1.05;
  const rolling=Math.sin(x*.19)*Math.cos(z*.16)*.92+Math.sin(x*.41+z*.23)*.24+Math.cos(z*.37-x*.29)*.18;
  const ridge=Math.max(0,Math.sin(x*.032+z*.018))*1.8;
  const raw=broad+rolling+ridge;
  if(lakeFlat||cabinFlat)return -.16;
  return -.16+raw*roadBlend;
 };
}
export function createTerrainSystem(THREE,scene,roadCurve){
 const heightAt=makeHeightSampler(roadCurve),chunks=new Map(),material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
 const grass=new THREE.Color(0x526b43),meadow=new THREE.Color(0x788052),soil=new THREE.Color(0x665b45),rock=new THREE.Color(0x77786f),snow=new THREE.Color(0xd5dedc);
 function buildChunk(cx,cz){
  const positions=[],colors=[],indices=[];
  for(let z=0;z<=SEGMENTS;z++)for(let x=0;x<=SEGMENTS;x++){
   const lx=(x/SEGMENTS-.5)*CHUNK_SIZE,lz=(z/SEGMENTS-.5)*CHUNK_SIZE,wx=cx*CHUNK_SIZE+lx,wz=cz*CHUNK_SIZE+lz,y=heightAt(wx,wz);
   positions.push(lx,y,lz);
   const slope=Math.hypot(heightAt(wx+1,wz)-heightAt(wx-1,wz),heightAt(wx,wz+1)-heightAt(wx,wz-1));
   const detail=(Math.sin(wx*.72+Math.sin(wz*.31))*Math.cos(wz*.63+wx*.17)+Math.sin((wx+wz)*1.9)*.22);
   const color=grass.clone().lerp(meadow,clamp(.38+detail*.22,0,.8));
   color.lerp(soil,clamp((y+1.1)*.12,0,.42));
   color.lerp(rock,clamp((slope-.28)*1.9,0,.72));
   if(y>2.2)color.lerp(snow,clamp((y-2.2)/2.4,0,.94));
   const variation=.91+detail*.055;color.multiplyScalar(variation);colors.push(color.r,color.g,color.b);
   if(x<SEGMENTS&&z<SEGMENTS){const a=z*(SEGMENTS+1)+x,b=a+1,c=a+SEGMENTS+1,d=c+1;indices.push(a,c,b,b,c,d);}
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);mesh.position.set(cx*CHUNK_SIZE,0,cz*CHUNK_SIZE);mesh.receiveShadow=true;mesh.frustumCulled=true;scene.add(mesh);chunks.set(cx+','+cz,mesh);
 }
 function update(position){
  const cx=Math.floor(position.x/CHUNK_SIZE),cz=Math.floor(position.z/CHUNK_SIZE),wanted=new Set();
  for(let z=-CHUNK_RADIUS;z<=CHUNK_RADIUS;z++)for(let x=-CHUNK_RADIUS;x<=CHUNK_RADIUS;x++){const gx=cx+x,gz=cz+z,key=gx+','+gz;wanted.add(key);if(!chunks.has(key))buildChunk(gx,gz);}
  for(const [key,mesh] of chunks){if(!wanted.has(key)){scene.remove(mesh);mesh.geometry.dispose();chunks.delete(key);}}
 }
 update({x:0,z:8});
 return {update,heightAt};
}
export function createAtmosphereSystem(THREE,scene,sun){
 const count=700,positions=new Float32Array(count*3),velocities=new Float32Array(count*3);
 for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*90;positions[i*3+1]=Math.random()*34+2;positions[i*3+2]=(Math.random()-.5)*90;velocities[i*3]=0;velocities[i*3+1]=-.1-Math.random()*.3;velocities[i*3+2]=0;}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const material=new THREE.PointsMaterial({color:0xeaf4ff,size:.085,transparent:true,opacity:.75,depthWrite:false,sizeAttenuation:true});
 const particles=new THREE.Points(geometry,material);particles.visible=false;scene.add(particles);
 let weather='CLEAR';
 function setWeather(mode){weather=mode;particles.visible=mode==='SNOW'||mode==='RAIN';material.color.set(mode==='RAIN'?0x9fc9e0:0xf2f7ff);material.size=mode==='RAIN'?.045:.11;material.opacity=mode==='RAIN'?.48:.85;for(let i=0;i<count;i++)velocities[i*3+1]=mode==='RAIN'?-12-Math.random()*8:-.65-Math.random()*1.1;}
 function update(dt,player,time){
  const daylight=(Math.sin((time/1440)*Math.PI*2-Math.PI/2)+1)/2;
  sun.intensity=.45+daylight*2.7;sun.position.set(-12+Math.cos(time/1440*Math.PI*2)*8,12+daylight*12,8);
  const tint=new THREE.Color().setHSL(.55,.18,.19+daylight*.43);if(weather==='FOG')tint.set(0x849694);if(weather==='SNOW')tint.set(0xa7b9c0);if(weather==='RAIN')tint.set(0x536b75);
  scene.background.copy(tint);if(scene.fog){scene.fog.color.copy(tint);scene.fog.near=weather==='FOG'?3:24;scene.fog.far=weather==='FOG'?42:weather==='RAIN'?75:weather==='SNOW'?68:105;}
  if(!particles.visible)return;
  const p=geometry.attributes.position;
  for(let i=0;i<count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);x+=velocities[i*3]*dt;y+=velocities[i*3+1]*dt;z+=velocities[i*3+2]*dt;if(y<0){y=32+Math.random()*5;x=(Math.random()-.5)*90;z=(Math.random()-.5)*90;}if(Math.abs(x-player.x)>48)x=player.x+(Math.random()-.5)*90;if(Math.abs(z-player.z)>48)z=player.z+(Math.random()-.5)*90;p.setXYZ(i,x,y,z);}
  p.needsUpdate=true;
 }
 return {setWeather,update};
}
