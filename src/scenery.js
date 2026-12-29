const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createScenerySystem(THREE,scene,heightAt,roadCurve){
 let seed=74129;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const road=roadCurve.getPoints(240);
 const nearRoad=(x,z,limit)=>{for(let i=0;i<road.length;i+=2)if(Math.hypot(x-road[i].x,z-road[i].z)<limit)return true;return false;};
 const clearSpot=(x,z)=>Math.abs(x)<7&&z>-25&&z<-2||[[-17,5],[-23,11],[22,9]].some(([a,b])=>Math.hypot(x-a,z-b)<5)||nearRoad(x,z,7);
 const trunkGeo=new THREE.CylinderGeometry(.12,.2,1,7),pineGeo=new THREE.ConeGeometry(1,2.5,8);
 const trunkMat=new THREE.MeshStandardMaterial({color:0x58432f,roughness:1});
 const pineMat=new THREE.MeshStandardMaterial({color:0x1e4935,roughness:.94});
 const pine2Mat=new THREE.MeshStandardMaterial({color:0x315c40,roughness:.96});
 const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,240),pines=new THREE.InstancedMesh(pineGeo,pineMat,240),upperPines=new THREE.InstancedMesh(new THREE.ConeGeometry(.72,1.9,8),pine2Mat,240);
 const dummy=new THREE.Object3D();let count=0,tries=0;
 while(count<240&&tries<4000){tries++;const x=(random()-.5)*104,z=-12+random()*78;if(clearSpot(x,z))continue;
  const y=heightAt(x,z),scale=.72+random()*.85,lean=(random()-.5)*.12;
  dummy.position.set(x,y+.62*scale,z);dummy.rotation.set(0,random()*Math.PI*2,lean);dummy.scale.set(.8*scale,1.25*scale,.8*scale);dummy.updateMatrix();trunks.setMatrixAt(count,dummy.matrix);
  dummy.position.set(x,y+1.55*scale,z);dummy.rotation.set(0,random()*Math.PI*2,lean);dummy.scale.setScalar(scale);dummy.updateMatrix();pines.setMatrixAt(count,dummy.matrix);
  dummy.position.set(x,y+2.35*scale,z);dummy.rotation.set(0,random()*Math.PI*2,lean);dummy.scale.setScalar(.78*scale);dummy.updateMatrix();upperPines.setMatrixAt(count,dummy.matrix);count++;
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
 const near=new THREE.Vector3();
 function update(player){near.set(player.x,0,player.z);const d=near.distanceTo(new THREE.Vector3(0,0,0));const fade=clamp(1-d/150,.72,1);pines.material.opacity=fade;}
 return {update,counts:{trees:count,rocks:rockCount,bushes:bushCount}};
}
