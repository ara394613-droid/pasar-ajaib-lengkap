import * as THREE from 'three';

const COLORS = {
  ground: 0xc9b99a, wood: 0x8b5634, woodLight: 0xb77b4d,
  canopy: [0xd94b42, 0xf0c34e, 0x348b68, 0x477eb5, 0xb86aa4],
  produce: [0xe94f37, 0xf3a52f, 0x5d9d4b, 0xe6c74a, 0x8b5aa8]
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function mat(color, roughness = 0.86) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
}
function box(parent, x, y, z, sx, sy, sz, material, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function cylinder(parent, x, y, z, rt, rb, h, material, radial = 12) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, radial), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function makeSignTexture(text, color = '#fff4d8') {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
  const c = canvas.getContext('2d'); c.fillStyle = '#4a3525'; c.fillRect(0, 0, 512, 128);
  c.strokeStyle = '#e5c58b'; c.lineWidth = 8; c.strokeRect(7, 7, 498, 114);
  c.fillStyle = color; c.font = 'bold 48px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 256, 65, 470);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}
function createSign(parent, text, x, y, z, width = 2.4) {
  const material = new THREE.MeshStandardMaterial({ map: makeSignTexture(text), roughness: 0.9 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.6), material);
  sign.position.set(x, y, z); parent.add(sign); return sign;
}
function createStall(scene, index, x, z, title, productColors) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const wood = mat(COLORS.wood), wood2 = mat(COLORS.woodLight), dark = mat(0x563923);
  const canopyMat = mat(COLORS.canopy[index % COLORS.canopy.length]);
  // four timber posts and cross beams
  [-1.65, 1.65].forEach(px => [-0.95, 0.95].forEach(pz => box(g, px, 1.45, pz, 0.12, 2.9, 0.12, wood)));
  box(g, 0, 2.78, 0, 3.55, 0.12, 2.15, dark);
  const roof = box(g, 0, 3.0, 0, 3.85, 0.12, 2.4, canopyMat);
  roof.rotation.x = -0.06;
  // awning front valance
  box(g, 0, 2.77, 1.12, 3.85, 0.38, 0.08, canopyMat);
  box(g, 0, 1.08, 0.55, 3.25, 0.18, 1.0, wood2);
  box(g, 0, 0.88, 0.55, 3.35, 0.18, 1.08, dark);
  box(g, 0, 0.48, 0.55, 3.0, 0.65, 0.82, wood);
  // counter crates and baskets
  for (let i = 0; i < 4; i++) {
    const px = -1.12 + i * 0.75;
    const basket = cylinder(g, px, 1.3, 0.45, 0.32, 0.38, 0.42, mat(i % 2 ? 0xb78a4d : 0x987044), 10);
    basket.scale.z = 0.82;
    for (let j = 0; j < 5; j++) {
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat(productColors[(i + j) % productColors.length]));
      fruit.position.set(px + (Math.random() - .5) * .32, 1.58 + Math.random() * .13, 0.45 + (Math.random() - .5) * .27);
      fruit.scale.set(1, .82, 1); fruit.castShadow = true; g.add(fruit);
    }
  }
  // analog weighing scale
  cylinder(g, 1.18, 1.3, 0.18, 0.25, 0.25, 0.13, mat(0xb8b9b2));
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 24), mat(0xe7e2d4));
  dial.rotation.x = Math.PI / 2; dial.position.set(1.18, 1.5, 0.3); g.add(dial);
  box(g, 1.18, 1.54, 0.35, 0.025, 0.15, 0.02, mat(0xb23c31));
  createSign(g, title, 0, 2.35, 1.13, 2.65);
  // side hanging sacks
  [-1.35, 1.35].forEach(px => {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), mat(0xd6bd8e));
    sack.scale.set(.8, 1.2, .8); sack.position.set(px, 1.55, -.65); g.add(sack);
  });
  return g;
}

function createPerson(scene, x, z, palette, role = 'buyer', seed = 0) {
  const root = new THREE.Group(); root.position.set(x, 0, z); scene.add(root);
  const skin = mat(palette.skin || 0xb87952), shirt = mat(palette.shirt), pants = mat(palette.pants || 0x34465a), hair = mat(palette.hair || 0x30251f);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.52, 4, 8), shirt); torso.position.y = 1.12; torso.castShadow = true; root.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), skin); head.position.y = 1.67; head.castShadow = true; root.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.235, 12, 8, 0, Math.PI * 2, 0, Math.PI * .48), hair); cap.position.y = 1.78; root.add(cap);
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.42, 3, 6), pants);
    leg.position.set(side * 0.12, 0.48, 0); leg.castShadow = true; root.add(leg); legs.push(leg);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.4, 3, 6), skin);
    arm.position.set(side * 0.34, 1.12, 0); arm.rotation.z = side * -0.18; root.add(arm);
  }
  if (palette.hat) {
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(.28,.3,.12,12), mat(palette.hat)); hat.position.y=1.91; root.add(hat);
  }
  // a small reusable shopping basket for selected shoppers
  if (role === 'buyer') {
    const basket = box(root, .34, .72, .18, .3, .26, .25, mat(0xa97742)); basket.rotation.z = -.08;
  }
  root.userData = { legs, phase: seed * 1.7, role, homeX: x, homeZ: z, speed: 0.35 + (seed % 4) * .08, seed };
  return root;
}

export function createMarketScene(container, options = {}) {
  if (!container) throw new Error('Wadah pasar 3D tidak ditemukan.');
  const quality = options.quality || 'medium';
  const reducedMotion = options.reducedMotion ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: quality !== 'low', alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.75 : quality === 'medium' ? 1.25 : 1));
  renderer.shadowMap.enabled = quality !== 'low'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.domElement.className = 'market3d-canvas'; renderer.domElement.setAttribute('aria-label', 'Pemandangan pasar tradisional 3D'); container.appendChild(renderer.domElement);

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xa8c8d4); scene.fog = new THREE.Fog(0xa8c8d4, 18, 42);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100); camera.position.set(8.8, 7.3, 12.5); camera.lookAt(0, 1.1, 0);
  const hemi = new THREE.HemisphereLight(0xe5f2ff, 0x766047, 2.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe1ae, 3.1); sun.position.set(-7, 13, 8); sun.castShadow = quality !== 'low';
  sun.shadow.mapSize.set(quality === 'high' ? 1536 : 768, quality === 'high' ? 1536 : 768); sun.shadow.camera.left=-15; sun.shadow.camera.right=15; sun.shadow.camera.top=15; sun.shadow.camera.bottom=-15; scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), mat(COLORS.ground)); floor.rotation.x = -Math.PI/2; floor.position.y=-.04; floor.receiveShadow=true; scene.add(floor);
  // tiled market lane
  const tileMat = mat(0xd8c9aa); for (let i=0;i<11;i++) for(let j=0;j<7;j++) {
    const tile = box(scene, -9.5+i*1.9, .005, -5.5+j*1.8, 1.84, .018, 1.74, tileMat, false);
    tile.material = tileMat;
  }
  // stall arrangement around a central shopper lane
  const stalls = [
    createStall(scene,0,-5.4,-3.6,'SAYUR SEGAR',[0x4b9b43,0xe04d35,0xf0a52f]),
    createStall(scene,1,0,-3.6,'BUAH PILIHAN',[0xe84a36,0xf1c43c,0x58a34d]),
    createStall(scene,2,5.4,-3.6,'SEMBAKO',[0xd9b77b,0xc9a24f,0x8e6943]),
    createStall(scene,3,-5.4,3.5,'IKAN SEGAR',[0x74a9bc,0x9fc6cf,0x6b8998]),
    createStall(scene,4,5.4,3.5,'KAIN & ATK',[0xd66f9c,0x588ab5,0xf0cf65])
  ];
  // hanging lamps and strings across the lane
  const string = new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,11,6), mat(0x544432)); string.rotation.z=Math.PI/2; string.position.set(0,4.1,0); scene.add(string);
  for(let i=0;i<6;i++) {
    const x=-5+i*2; const cord = new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.55,5),mat(0x554535)); cord.position.set(x,3.85,0); scene.add(cord);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.16,10,8), new THREE.MeshStandardMaterial({color:0xffd77b,emissive:0x8a5c20,emissiveIntensity:.4})); lamp.position.set(x,3.55,0); scene.add(lamp);
  }
  // a wooden handcart and stacked produce boxes
  const cart = new THREE.Group(); cart.position.set(-1.9,0,1.0); scene.add(cart);
  box(cart,0,.65,0,1.7,.16,.9,mat(0x94613a));
  for(const x of [-.62,.62]) { const wheel = new THREE.Mesh(new THREE.TorusGeometry(.28,.065,8,16),mat(0x43352b)); wheel.rotation.y=Math.PI/2; wheel.position.set(x,.3,0); cart.add(wheel); }
  for(let i=0;i<3;i++) { const crate=box(cart,-.48+i*.48,.98,0,.4,.5,.55,mat(0xb9854d)); crate.rotation.y=(i-1)*.08; }
  // NPCs with varied silhouettes/colors
  const palettes = [
    {skin:0xb87952,shirt:0x4779a8,pants:0x39465a,hair:0x2b211c}, {skin:0xe0ae82,shirt:0x9d4e49,pants:0x4a5c45,hair:0x34231c,hat:0xd5a84f},
    {skin:0x8e573d,shirt:0x4b8b63,pants:0x4b4859,hair:0x211d1a}, {skin:0xc88d68,shirt:0xb77baf,pants:0x465a78,hair:0x30251f},
    {skin:0x9c674e,shirt:0xe0a34e,pants:0x4d514a,hair:0x30251f,hat:0x4e765a}, {skin:0xd6a17d,shirt:0x5c9ca5,pants:0x594b43,hair:0x35261d}
  ];
  const people = [];
  const count = quality === 'low' ? 5 : quality === 'high' ? 12 : 8;
  for(let i=0;i<count;i++) {
    const p = createPerson(scene, -4.5+(i%4)*3, -1.3+Math.floor(i/4)*2.5, palettes[i%palettes.length], 'buyer', i);
    p.rotation.y = Math.PI + (i%2)*.5; people.push(p);
  }
  const vendor = createPerson(scene, 0, -2.25, {skin:0xb87952,shirt:0x27694c,pants:0x34465a,hair:0x30251f,hat:0xe0bd69}, 'vendor', 9);
  vendor.scale.setScalar(1.06);

  // Player's own stall is highlighted at the front-right edge
  const playerStand = new THREE.Group(); playerStand.position.set(5.2,0,7.0); scene.add(playerStand);
  const standWood=mat(0x93613b); box(playerStand,0,.9,0,3.3,.18,1.25,standWood); box(playerStand,0,.48,0,3.1,.7,1.1,mat(0x795034));
  [-1.45,1.45].forEach(x=>box(playerStand,x,1.55,-.42,.1,1.5,.1,standWood));
  const playerRoof=box(playerStand,0,2.35,-.42,3.5,.12,1.65,mat(0x2d815d));
  box(playerStand,0,2.12,.4,3.5,.35,.08,mat(0x2d815d)); createSign(playerStand,'LAPAK KAMU',0,1.98,.47,2.2);
  for(let i=0;i<4;i++) { const basket=cylinder(playerStand,-1.05+i*.7,1.22,.05,.28,.34,.38,mat(0xb78a4d),10); basket.scale.z=.8; }
  const player = createPerson(scene,5.2,8.1,{skin:0xb87952,shirt:0x2d815d,pants:0x34465a,hair:0x30251f},'vendor',11);
  player.scale.setScalar(.96);

  // Camera orbit by pointer drag; no dependency on extra controls package.
  let yaw = .61, pitch = .38, distance = 15.8, dragging = false, lastX=0,lastY=0;
  const target = new THREE.Vector3(0,1.15,0);
  const updateCamera = () => { pitch=clamp(pitch,.16,.85); distance=clamp(distance,11,23); camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*Math.cos(pitch)*distance); camera.lookAt(target); };
  updateCamera();
  const down=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);};
  const move=e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.006;pitch+=dy*.004;updateCamera();};
  const up=()=>{dragging=false;};
  const wheel=e=>{distance=clamp(distance+Math.sign(e.deltaY)*.8,11,23);updateCamera();};
  renderer.domElement.addEventListener('pointerdown',down); renderer.domElement.addEventListener('pointermove',move); window.addEventListener('pointerup',up); renderer.domElement.addEventListener('wheel',wheel,{passive:true});
  let width=0,height=0,frame=0,raf=0,lastTime=0,elapsed=0,disposed=false;
  const resize=()=>{const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);if(w===width&&h===height)return;width=w;height=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  const observer = new ResizeObserver(resize); observer.observe(container); resize();
  const animate=(time)=>{if(disposed)return;raf=requestAnimationFrame(animate);const dt=Math.min(.05,(time-lastTime)/1000||0);lastTime=time;elapsed+=dt; if(!reducedMotion){
      people.forEach((p,i)=>{const d=p.userData;d.phase+=dt*d.speed*2.1;p.position.x=d.homeX+Math.sin(d.phase)*.72;p.position.z=d.homeZ+Math.cos(d.phase*.7)*.24;p.rotation.y=Math.PI+Math.sin(d.phase*.6)*.3;d.legs.forEach((leg,j)=>{leg.rotation.x=Math.sin(d.phase+(j*Math.PI))*.42;});});
      vendor.userData.legs.forEach((leg,j)=>leg.rotation.x=Math.sin(elapsed*2+j*Math.PI)*.035);
      player.userData.legs.forEach((leg,j)=>leg.rotation.x=Math.sin(elapsed*2.2+j*Math.PI)*.04);
      playerRoof.rotation.z=Math.sin(elapsed*1.4)*.008;
    }
    renderer.render(scene,camera);
  };
  raf=requestAnimationFrame(animate);

  const setQuality = next => {
    const q = ['low','medium','high'].includes(next)?next:'medium';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,q==='high'?1.75:q==='medium'?1.25:1));
    renderer.shadowMap.enabled=q!=='low'; sun.castShadow=q!=='low'; renderer.shadowMap.needsUpdate=true;
    return q;
  };
  const playAction = action => {
    if(action==='weigh') { vendor.rotation.z=.08; setTimeout(()=>{if(!disposed)vendor.rotation.z=0;},450); }
    if(action==='pack') { player.rotation.x=-.07; setTimeout(()=>{if(!disposed)player.rotation.x=0;},380); }
    if(action==='greet') { vendor.rotation.y+=.35; setTimeout(()=>{if(!disposed)vendor.rotation.y-=.35;},500); }
  };
  return {
    renderer, scene, setQuality, playAction,
    dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('wheel',wheel);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});renderer.dispose();renderer.domElement.remove();}
  };
}
