/* global THREE */
const canvas = document.getElementById('globeCanvas');
const stage = document.getElementById('globeStage');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
camera.position.z = 4.15;
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0, 0);
const group = new THREE.Group(); scene.add(group);
const pitchGroup = new THREE.Group(); group.add(pitchGroup);
const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 64), new THREE.MeshStandardMaterial({roughness:.82, metalness:.03}));
pitchGroup.add(globe);
const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.035, 64, 32), new THREE.MeshBasicMaterial({color:0x55d9ff, transparent:true, opacity:.11, side:THREE.BackSide})); pitchGroup.add(atmosphere);
scene.add(new THREE.AmbientLight(0x9fc9dc, 1.5)); const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(-3,2,4); scene.add(sun);
const fill = new THREE.DirectionalLight(0x2a6b9a, .8); fill.position.set(3,-1,-3); scene.add(fill);
// 经纬网格作为独立球面层，随地球一起旋转。
const gridGroup = new THREE.Group();
const gridMaterial = new THREE.LineBasicMaterial({color:0x8bd9e7, transparent:true, opacity:.24, depthWrite:false});
function addGridLine(points, strong=false){
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = strong ? new THREE.LineBasicMaterial({color:0xb9f5f4,transparent:true,opacity:.42,depthWrite:false}) : gridMaterial;
  gridGroup.add(new THREE.Line(geo,mat));
}
function addDegreeLabel(text, position){
  const c=document.createElement('canvas'); c.width=180; c.height=52;
  const ctx=c.getContext('2d'); ctx.font='bold 22px Space Grotesk, Arial'; ctx.fillStyle='rgba(196,246,250,.9)'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text,90,26);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:true,depthWrite:false}));
  sprite.position.copy(position); sprite.scale.set(.19,.055,1); gridGroup.add(sprite);
}
for(let lon=0; lon<360; lon+=30){
  const pts=[]; for(let lat=-89;lat<=89;lat+=2){const p=lat*Math.PI/180, q=lon*Math.PI/180;pts.push(new THREE.Vector3(Math.cos(p)*Math.sin(q)*1.008,Math.sin(p)*1.008,Math.cos(p)*Math.cos(q)*1.008));} addGridLine(pts,lon===0||lon===180);
}
for(let lat=-75;lat<=75;lat+=15){
  const pts=[]; for(let lon=0;lon<=360;lon+=2){const p=lat*Math.PI/180,q=lon*Math.PI/180;pts.push(new THREE.Vector3(Math.cos(p)*Math.sin(q)*1.008,Math.sin(p)*1.008,Math.cos(p)*Math.cos(q)*1.008));} addGridLine(pts,lat===0);
}
for(let lon=0;lon<360;lon+=30){const q=lon*Math.PI/180; const label=lon===0?'0°':(lon<180?lon+'°E':(360-lon)+'°W'); addDegreeLabel(label,new THREE.Vector3(Math.sin(q)*1.025,.018,Math.cos(q)*1.025));}
for(let lat=-60;lat<=60;lat+=15){const p=lat*Math.PI/180; const label=lat===0?'0°':Math.abs(lat)+'°'+(lat>0?'N':'S'); addDegreeLabel(label,new THREE.Vector3(.018,Math.sin(p)*1.025,Math.cos(p)*1.025));}
pitchGroup.add(gridGroup);
let yaw = -.35, pitch = .12, distance = 4.15, dragging = false, lastX=0, lastY=0;
function resize(){ const r=stage.getBoundingClientRect(); renderer.setSize(r.width,r.height,false); camera.aspect=r.width/r.height; camera.updateProjectionMatrix(); } addEventListener('resize',resize); resize();
function orient(){ group.rotation.y=yaw; pitchGroup.rotation.x=pitch; } orient();
stage.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;stage.setPointerCapture(e.pointerId);stage.style.cursor='grabbing';});
stage.addEventListener('pointermove',e=>{if(!dragging)return; yaw+=(e.clientX-lastX)*.008; pitch+=(e.clientY-lastY)*.008; pitch=Math.max(-1.45,Math.min(1.45,pitch));lastX=e.clientX;lastY=e.clientY;orient();});
stage.addEventListener('pointerup',e=>{dragging=false;stage.releasePointerCapture(e.pointerId);stage.style.cursor='grab';});
stage.addEventListener('wheel',e=>{e.preventDefault();distance=Math.max(2.8,Math.min(5.4,distance+e.deltaY*.002));camera.position.z=distance;},{passive:false});
function render(){requestAnimationFrame(render);renderer.render(scene,camera);} render();
const modelSelect=document.getElementById('modelSelect'), maInput=document.getElementById('maInput'), timeline=document.getElementById('timeline');
const statusText=document.getElementById('statusText'); const maxLabel=document.getElementById('maxLabel');
const fmt=n=>n>=1e8?(n/1e8).toFixed(2)+' 亿 km²':n>=1e4?(n/1e4).toFixed(1)+' 万 km²':Math.round(n).toLocaleString()+' km²';
function setRange(){const max=modelSelect.value==='paleomap'?750:(modelSelect.value==='muller'?410:1000);maInput.max=max;timeline.max=max;maxLabel.textContent=max+' Ma'; if(+maInput.value>max){maInput.value=max;timeline.value=max;}}
async function loadMap(){ const model=modelSelect.value, ma=Math.max(0,Math.min(+maInput.value,+maInput.max)); maInput.value=ma;timeline.value=ma; statusText.textContent='正在重建 '+ma+' Ma';
 try { const [imgRes,infoRes]=await Promise.all([fetch(`/api/map?model=${model}&ma=${ma}`),fetch(`/api/info?model=${model}&ma=${ma}`)]); if(!imgRes.ok)throw Error('地图请求失败'); const blob=await imgRes.blob(); const url=URL.createObjectURL(blob); const tex=new THREE.TextureLoader(); tex.load(url,t=>{t.colorSpace=THREE.SRGBColorSpace; globe.material.map=t;globe.material.needsUpdate=true;URL.revokeObjectURL(url);}); const info=await infoRes.json(); document.getElementById('timeReadout').textContent=ma+' Ma';document.getElementById('landReadout').textContent=fmt(info.landTotal);document.getElementById('oceanReadout').textContent=fmt(info.oceanTotal);document.getElementById('iceReadout').textContent=info.ice.kind==='none'?info.ice.name:info.ice.name+' · '+info.ice.detail;statusText.textContent='重建完成 · '+info.modelLabel; } catch(e){
 if(location.hostname.endsWith('github.io') && model==='paleomap'){
  const ages=[0,50,100,121,125,130,200,250,300,400,500,535,600,650,700,750];
  const nearest=ages.reduce((a,b)=>Math.abs(b-ma)<Math.abs(a-ma)?b:a);
  const tex=new THREE.TextureLoader(); tex.load(`assets/maps/paleomap_${nearest}Ma.png`,t=>{t.colorSpace=THREE.SRGBColorSpace;globe.material.map=t;globe.material.needsUpdate=true;});
  statusText.textContent=`静态纹理 · ${nearest} Ma（最接近输入时代）`; document.getElementById('timeReadout').textContent=ma+' Ma';
 } else { statusText.textContent='渲染失败，请检查服务端'; console.error(e); }
 } }
modelSelect.addEventListener('change',()=>{setRange();loadMap();}); timeline.addEventListener('input',()=>{maInput.value=timeline.value;}); timeline.addEventListener('change',loadMap); document.getElementById('goButton').addEventListener('click',loadMap); maInput.addEventListener('keydown',e=>{if(e.key==='Enter')loadMap();}); setRange(); loadMap();
