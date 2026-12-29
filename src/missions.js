const SUPPLY_POINTS=[
 {x:-11,z:29,label:'Roadside supply'},
 {x:8,z:18,label:'Forest supply'},
 {x:19,z:-1,label:'Mountain supply'},
 {x:-27,z:39,label:'Village supply'},
 {x:29,z:-20,label:'Ridge supply'}
];
export function createMissionSystem(THREE,scene,heightAt){
 const key='gtk-supply-mission-v1';
 let collected=new Set();
 try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))collected=new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<SUPPLY_POINTS.length));}catch{}
 const items=SUPPLY_POINTS.map((point,index)=>{
  const group=new THREE.Group();
  const crate=new THREE.Mesh(new THREE.BoxGeometry(.62,.55,.62),new THREE.MeshStandardMaterial({color:0x9a7544,roughness:.85}));
  crate.position.y=.38;crate.castShadow=true;crate.receiveShadow=true;group.add(crate);
  const band=new THREE.Mesh(new THREE.BoxGeometry(.66,.09,.66),new THREE.MeshStandardMaterial({color:0xd5c18c,roughness:.6}));
  band.position.y=.42;group.add(band);
  const marker=new THREE.Mesh(new THREE.TorusGeometry(.55,.045,6,24),new THREE.MeshBasicMaterial({color:0xb6e36a,transparent:true,opacity:.85}));
  marker.rotation.x=Math.PI/2;marker.position.y=.06;group.add(marker);
  group.position.set(point.x,heightAt(point.x,point.z),point.z);group.visible=!collected.has(index);scene.add(group);
  return {group,point,index};
 });
 let nearbyIndex=-1,elapsed=0;
 function save(){try{localStorage.setItem(key,JSON.stringify([...collected]));}catch{}}
 function update(dt,player){
  elapsed+=dt;nearbyIndex=-1;let nearest=3.15;
  for(const item of items){if(!item.group.visible)continue;item.group.rotation.y=Math.sin(elapsed*1.4+item.index)*.12;item.group.children[2].rotation.z=elapsed*.7+item.index;const d=Math.hypot(player.x-item.point.x,player.z-item.point.z);if(d<nearest){nearest=d;nearbyIndex=item.index;}}
  return {collected:collected.size,total:items.length,nearby:nearbyIndex>=0};
 }
 function interact(player){
  if(nearbyIndex<0)return null;
  const item=items[nearbyIndex];if(Math.hypot(player.x-item.point.x,player.z-item.point.z)>3.4)return null;
  collected.add(nearbyIndex);item.group.visible=false;save();
  return collected.size===items.length?'SUPPLY RUN COMPLETE · ALL 5 CRATES FOUND':'SUPPLY COLLECTED · '+collected.size+' / '+items.length;
 }
 return {update,interact,getState:()=>({collected:collected.size,total:items.length})};
}
