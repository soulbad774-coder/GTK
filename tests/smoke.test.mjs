import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
const world=await readFile(new URL('../src/world.js',import.meta.url),'utf8');
test('game shell exposes world and settings controls',()=>{for(const id of ['world','district-open','map-open','weather-toggle','settings-open','settings-panel','radar-canvas','touch-controls'])assert.match(html,new RegExp('id="'+id+'"'));});
test('world systems are connected to the game loop',()=>{assert.match(main,/createTerrainSystem/);assert.match(main,/createAtmosphereSystem/);assert.match(main,/terrainSystem\.update/);assert.match(main,/atmosphere\.update/);});
test('terrain uses deterministic chunked geometry and bounded streaming',()=>{assert.match(world,/CHUNK_RADIUS=2/);assert.match(world,/buildChunk/);assert.match(world,/geometry\.dispose/);});
test('weather effects and day-night lighting are available',()=>{for(const feature of ['SNOW','RAIN','sun.intensity','scene.fog'])assert.ok(world.includes(feature));});
test('guest settings persist locally without an account',()=>{assert.match(main,/gtk-guest-settings/);assert.match(main,/localStorage\.setItem/);});

const missions=await readFile(new URL('../src/missions.js',import.meta.url),'utf8');
test('side mission has five persistent supply pickups and interaction',()=>{assert.match(missions,/SUPPLY_POINTS/);assert.match(missions,/gtk-supply-mission-v1/);assert.match(missions,/function interact/);assert.match(main,/missions\.interact/);assert.match(html,/id="interact"/);});
test('mission update is connected to gameplay HUD',()=>{assert.match(main,/missions\.update/);assert.match(main,/supply-count/);});

const scenery=await readFile(new URL('../src/scenery.js',import.meta.url),'utf8');
test('visual scenery includes terrain-aligned instanced forest and rock detail',()=>{assert.match(scenery,/createScenerySystem/);assert.match(scenery,/heightAt\(x,z\)/);assert.match(scenery,/InstancedMesh/);assert.match(scenery,/trees:count/);assert.match(main,/scenery\.update/);});
test('render pipeline uses higher quality shadows and colour output',()=>{assert.match(main,/SRGBColorSpace/);assert.match(main,/2048,2048/);assert.match(world,/SEGMENTS=48/);});
test('Kashmir scenery includes broadleaf chinars and meadow ground detail',()=>{assert.match(scenery,/chinar grove/);assert.match(scenery,/chinarCount/);assert.match(scenery,/grassCount/);});
test('lake uses animated water shader',()=>{assert.match(main,/gtk-water-waves-v1/);assert.match(main,/waterUniforms\.uTime/);assert.match(main,/MeshPhysicalMaterial/);});
test('terrain blends meadow, soil, rock and snow colours',()=>{for(const layer of ['meadow','soil','rock','snow'])assert.ok(world.includes(layer));});

test('procedural sky, drifting clouds and valley mist are present',()=>{assert.match(main,/Himalayan sky dome/);assert.match(main,/clouds\.forEach/);assert.match(main,/mistBands/);});
test('meadow wind shader and seasonal wildflowers are present',()=>{assert.match(scenery,/gtk-meadow-wind-v1/);assert.match(scenery,/wildflower patches/);assert.match(scenery,/flowerCount/);});

test('distant mountains use volumetric terrain geometry rather than flat ridge cards',()=>{assert.match(main,/Distant 3D Himalayan massif/);assert.match(main,/function mountainRange/);assert.match(main,/BufferGeometry/);assert.match(main,/cols=180,rows=90/);});
test('third-person camera uses a wider perspective and closer follow distance',()=>{assert.match(main,/PerspectiveCamera\(68/);assert.match(main,/distance=run\?7\.2:8\.2/);});
