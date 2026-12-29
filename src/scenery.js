const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createScenerySystem(THREE,scene,heightAt,roadCurve){
 let seed=74129;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const road=roadCurve.getPoints(240);
 const nearRoad=(x,z,limit)=>{for(let i=0;i<road.length;i+=2)if(Math.hypot(x-road[i].x,z-road[i].z)<limit)return true;return false;};
 const clearSpot=(x,z)=>Math.abs(x)<7&&z>-25&&z<-2||[[-17,5],[-23,11],[22,9]].some(([a,b])=>Math.hypot(x-a,z-b)<5)||nearRoad(x,z,7);
 const trunkGeo=new THREE.CylinderGeometry(.12,.2,1,7),pineGeo=new THREE.ConeGeometry(1,2.5,8);
 const trunkMat=new THREE.MeshStandardMaterial({color:0x58432f,roughness:1});
 const pineMat=new THREE.MeshStandardMaterial({color:0x31563b,roughness:.94});
 const pine2Mat=new THREE.MeshStandardMaterial({color:0x527044,roughness:.96});
 const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,240),pines=new THREE.InstancedMesh(pineGeo,pineMat,240),upperPines=new THREE.InstancedMesh(new THREE.ConeGeometry(.72,1.9,8),pine2Mat,240);
 const dummy=new THREE.Object3D();let count=0,tries=0;
 while(count<240&&tries<4000){tries++;const x=(random()-.5)*104,z=-12+random()*78;if(clearSpot(x,z))continue;
  const y=heightAt(x,z),scale=.72+random()*.85,lean=(random()-.5)*.12;
  dummy.position.set(x,y+.62*scale,z);dummy.rotation.set(0,random()*Math.PI*2,lean);dummy.scale.set(.8*scale,1.25*scale,.8*scale);dummy.updateMatrix();trunks.setMatrixAt(count,dummy.matrix);
  dummy.position.set(x,y+1.55*scale,z);dummy.rotation.set(0,random()*Math.PI*2,lean);dummy.scale.setScalar(scale);dummy.updateMatrix();pines.setMatrixAt(count,dummy.matrix);
  dummy.position.set(x,y+2.35*scale,z);dummy.rotation.set(0,random()*Math.PI*2,lean);dummy.scale.setScalar(.78*scale);dummy.updateMatrix();upperPines.setMatrixAt(count,dummy.matrix);
  const shade=.82+random()*.35;pines.setColorAt(count,new THREE.Color().setRGB(shade,shade*1.05,shade));upperPines.setColorAt(count,new THREE.Color().setRGB(shade*1.04,shade*1.12,shade));count++;
 }
 trunks.count=pines.count=upperPines.count=count;trunks.castShadow=pines.castShadow=upperPines.castShadow=true;trunks.receiveShadow=pines.receiveShadow=upperPines.receiveShadow=true;scene.add(trunks,pines,upperPines);
 const rockGeo=new THREE.DodecahedronGeometry(1,1),rockMat=new THREE.MeshStandardMaterial({color:0x77796f,roughness:.98});
 const rocks=new THREE.InstancedMesh(rockGeo,rockMat,110);let rockCount=0;tries=0;
 while(rockCount<110&&tries<2500){tries++;const x=(random()-.5)*100,z=-10+random()*74;if(clearSpot(x,z))continue;const s=.25+random()*.8;
  dummy.position.set(x,heightAt(x,z)+s*.32,z);dummy.rotation.set(random()*.35,random()*Math.PI,random()*.25);dummy.scale.set(s*1.3,s*.7,s);dummy.updateMatrix();rocks.setMatrixAt(rockCount++,dummy.matrix);
 }
 rocks.count=rockCount;rocks.castShadow=true;rocks.receiveShadow=true;scene.add(rocks);
 const bushGeo=new THREE.IcosahedronGeometry(.42,1),bushMat=new THREE.MeshStandardMaterial({color:0x426344,roughness:1});
 const bushes=new THREE.InstancedMesh(bushGeo,bushMat,190);let bushCount=0;tries=0;
 while(bushCount<190&&tries<3500){tries++;const x=(random()-.5)*96,z=-9+random()*70;if(clearSpot(x,z))continue;const s=.35+random()*.65;
  dummy.position.set(x,heightAt(x,z)+s*.34,z);dummy.rotation.set(random()*.3,random()*6.28,random()*.3);dummy.scale.set(s*1.35,s*.75,s);dummy.updateMatrix();bushes.setMatrixAt(bushCount++,dummy.matrix);
 }
 bushes.count=bushCount;scene.add(bushes);

 // Broad-leaf chinar grove: layered crowns and warm seasonal colour variation.
 const chinarTrunkMat=new THREE.MeshStandardMaterial({color:0x55402e,roughness:1});
 const chinarLeafMat=new THREE.MeshStandardMaterial({color:0x647b3e,roughness:.92});
 const chinarTrunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.27,2.6,7),chinarTrunkMat,34);
 const crownGeo=new THREE.SphereGeometry(1,9,7);
 const crownA=new THREE.InstancedMesh(crownGeo,chinarLeafMat,34),crownB=new THREE.InstancedMesh(crownGeo,chinarLeafMat,34),crownC=new THREE.InstancedMesh(crownGeo,chinarLeafMat,34);
 let chinarCount=0;tries=0;
 while(chinarCount<34&&tries<1600){
  tries++;const x=(random()-.5)*102,z=-8+random()*72;if(clearSpot(x,z)||Math.abs(x)<10&&z<18)continue;
  const y=heightAt(x,z),scale=1.25+random()*.8,rot=random()*6.28;
  dummy.position.set(x,y+1.3*scale,z);dummy.rotation.set(0,rot,0);dummy.scale.set(1,scale,1);dummy.updateMatrix();chinarTrunks.setMatrixAt(chinarCount,dummy.matrix);
  const tint=new THREE.Color().setHSL(.19+random()*.055,.34,.32+random()*.12);
  for(const [mesh,ox,oy,oz,sx,sy,sz] of [[crownA,-.55,2.65,.05,1.25,.72,1.08],[crownB,.55,2.8,-.08,1.2,.78,1.02],[crownC,0,3.15,0,1.15,.78,1.1]]){
   dummy.position.set(x+ox*scale,y+oy*scale,z+oz*scale);dummy.rotation.set(0,rot,0);dummy.scale.set(sx*scale,sy*scale,sz*scale);dummy.updateMatrix();mesh.setMatrixAt(chinarCount,dummy.matrix);mesh.setColorAt(chinarCount,tint);
  }
  chinarCount++;
 }
 chinarTrunks.count=crownA.count=crownB.count=crownC.count=chinarCount;
 chinarTrunks.castShadow=true;crownA.castShadow=crownB.castShadow=crownC.castShadow=true;
 scene.add(chinarTrunks,crownA,crownB,crownC);
 // Low meadow grass clusters add close-range detail without individual draw calls.
 const grassGeo=new THREE.ConeGeometry(.12,.62,4),grassMat=new THREE.MeshStandardMaterial({color:0x71834b,roughness:1});
 const windUniform={value:0};
 grassMat.onBeforeCompile=shader=>{
  shader.uniforms.gtkWindTime=windUniform;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\\nuniform float gtkWindTime;');
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\ntransformed.x += sin(gtkWindTime*1.7 + position.y*3.2 + position.x*2.1)*0.055*position.y;');
 };
 grassMat.customProgramCacheKey=()=> 'gtk-meadow-wind-v1';
 const grass=new THREE.InstancedMesh(grassGeo,grassMat,620);let grassCount=0;tries=0;
 while(grassCount<620&&tries<5000){
  tries++;const x=(random()-.5)*100,z=-8+random()*75;if(clearSpot(x,z))continue;
  const y=heightAt(x,z),s=.45+random()*.85;
  dummy.position.set(x,y+.22*s,z);dummy.rotation.set((random()-.5)*.18,random()*6.28,(random()-.5)*.18);dummy.scale.set(.65*s,s,.65*s);dummy.updateMatrix();grass.setMatrixAt(grassCount,dummy.matrix);
  const g=.82+random()*.35;grass.setColorAt(grassCount,new THREE.Color().setRGB(g*.8,g,g*.62));grassCount++;
 }
 grass.count=grassCount;grass.castShadow=false;grass.receiveShadow=true;scene.add(grass);

 // Small seasonal wildflower patches break up the meadow colour at low cost.
 const flowerGeo=new THREE.ConeGeometry(.075,.22,5),flowerMat=new THREE.MeshStandardMaterial({color:0xd9c58b,roughness:.8});
 const flowers=new THREE.InstancedMesh(flowerGeo,flowerMat,150);let flowerCount=0;tries=0;
 while(flowerCount<150&&tries<1800){tries++;const x=(random()-.5)*90,z=-7+random()*70;if(clearSpot(x,z))continue;const y=heightAt(x,z),s=.5+random()*.55;dummy.position.set(x,y+.11*s,z);dummy.rotation.set(0,random()*6.28,0);dummy.scale.set(s,s,s);dummy.updateMatrix();flowers.setMatrixAt(flowerCount++,dummy.matrix);}
 flowers.count=flowerCount;scene.add(flowers);
 const near=new THREE.Vector3();
 function update(player,dt=0){windUniform.value+=dt;near.set(player.x,0,player.z);const d=near.distanceTo(new THREE.Vector3(0,0,0));const fade=clamp(1-d/150,.72,1);pines.material.opacity=fade;}
 return {update,counts:{trees:count,chinars:chinarCount,rocks:rockCount,bushes:bushCount,grass:grassCount,flowers:flowerCount}};
}
