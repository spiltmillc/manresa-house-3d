'use strict';
/* Renderer, lighting, time of day, player, doors, overview mode and HUD. */
(function () {
  const THREE = window.THREE;
  const { G, M, scene } = H;
  const FF = H.FF;
  const ST = H.STAIR;
  const $ = (id) => document.getElementById(id);

  // ================= extra colliders (furniture, site) =================
  const furn = (x0, z0, x1, z1, lvl) => H.addCollider(x0, z0, x1, z1, lvl, { kind: 'furn' });
  // site
  H.addCollider(-60, 0, -0.15, 40, 'B', { kind: 'site' });
  H.addCollider(7.15, 0, 60, 40, 'B', { kind: 'site' });
  H.addCollider(-60, 21.75, 60, 60, 'B', { kind: 'site' });
  H.addCollider(-0.05, -0.1, 0.1, 0.3, 'B');
  H.addCollider(1.2, -0.1, 1.45, 0.3, 'B');
  H.addCollider(6.85, -0.1, 7.0, 0.3, 'B');
  [[-8.5, 0.5, -0.3, 10.5], [-8.5, 11.5, -0.3, 21], [7.3, 0.5, 15, 10.5], [7.3, 11.5, 15, 21], [-6, -26, 3, -17], [5, -27, 14, -17], [-17, -26, -8, -17], [16, -27, 25, -17]].forEach((r) => H.addCollider(r[0], r[1], r[2], r[3], 'B', { kind: 'site' }));
  [[-3, -2.8], [11, -2.8], [-12, -2.8], [18, -2.8]].forEach((p) => H.addCollider(p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3, 'B', { kind: 'site' }));
  // cars
  furn(0.2, 1.1, 2.0, 5.7, 0);
  furn(3.5, 0.9, 5.3, 5.5, 0);
  // living, foyer
  furn(2.1, 6.2, 4.7, 7.0, 0);
  furn(2.1, 7.0, 3.05, 8.65, 0);
  furn(3.3, 7.45, 4.15, 8.25, 0);
  furn(4.85, 6.2, 5.45, 8.4, 0);
  furn(6.72, 6.9, 7.05, 8.0, 0);
  // kitchen and dining
  furn(3.5, 13.8, 5.95, 14.4, 0);
  [4.1, 4.85].forEach((x) => furn(x - 0.17, 13.28, x + 0.17, 13.62, 0));
  furn(4.5, 16.9, 6.45, 17.5, 0);
  furn(6.4, 16.0, 7.05, 17.5, 0);
  furn(3.0, 10.45, 5.0, 13.05, 0);
  furn(2.3, 17.9, 4.4, 18.5, 0);
  // service
  furn(4.6, 18.6, 5.3, 19.85, 0);
  furn(5.05, 20.5, 6.95, 21.55, 0);
  // palms
  [7.3, 10.9, 14.5, 17.5].forEach((z) => furn(0.35, z - 0.15, 0.55, z + 0.15, 0));
  // second floor
  H.addCollider(2.2, 10.6, 5.0, 13.1, 1, { kind: 'void' });
  furn(2.2, 7.1, 4.6, 10.05, 1);
  furn(2.25, 5.2, 3.15, 6.55, 1);
  furn(3.5, 5.4, 4.0, 5.9, 1);
  furn(6.45, 8.1, 7.05, 10.2, 1);
  furn(6.45, 7.55, 7.05, 8.05, 1);
  furn(5.1, 6.3, 5.5, 6.9, 1);
  furn(5.15, 15.2, 5.6, 16.4, 1);
  furn(2.7, 13.35, 4.95, 15.35, 1);
  furn(2.1, 14.4, 2.7, 15.6, 1);
  furn(2.1, 16.2, 4.3, 16.85, 1);
  furn(2.9, 18.15, 5.0, 20.15, 1);
  furn(2.1, 17.9, 2.7, 19.1, 1);
  furn(2.1, 16.9, 4.3, 17.5, 1);
  furn(2.1, 3.7, 2.4, 4.6, 1);

  // ================= extra lighting fixtures and lamps =================
  const SKIP = { Street: 1, Garden: 1, 'Rear Yard': 1, Balcony: 1, Carport: 1, Staircase: 1, 'Double-height Void': 1 };
  const srcAdd = (x, y, z, level, I, range) => H.source({ x, y, z, level, I, range });
  H.rooms.forEach((r) => {
    if (SKIP[r.name]) return;
    const w = r.x1 - r.x0, d = r.z1 - r.z0;
    const upper = r.level === 1;
    const cy = upper ? 5.8 : 2.7;
    const nx = Math.max(1, Math.round(w / 2.4)), nz = Math.max(1, Math.round(d / 2.4));
    const small = w * d < 4;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = r.x0 + ((i + 0.5) * w) / nx, z = r.z0 + ((j + 0.5) * d) / nz;
        H.fixture(upper ? G.ff : G.gf, 'disc', x, cy - 0.005, z, small ? 'neutral' : 'warm', { r: 0.06 });
        srcAdd(x, cy - 0.3, z, r.level, small ? 0.55 : 0.8, Math.max(w, d) * 0.9 + 2.2);
      }
  });
  // upstairs void chandelier and stair lights
  {
    const cx = 3.6, cz = 11.85;
    H.cyl(G.ff, cx, cz, 4.7, 5.8, 0.012, M.metal, 6);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      H.fixture(G.ff, 'bulb', cx + Math.cos(a) * 0.35, 4.55 + (k % 3) * 0.2, cz + Math.sin(a) * 0.35, 'warm', { r: 0.075 });
    }
    H.fixture(G.ff, 'bulb', cx, 4.45, cz, 'warm', { r: 0.1 });
    H.source({ x: cx, y: 4.7, z: cz, level: 'any', I: 1.3, range: 8 });
    // step lights along the stair wall
    for (let i = 0; i < 7; i++) {
      const z = ST.z0 + 0.6 + i * 0.65;
      H.fixture(G.gf, 'disc', ST.x0 + 0.04, (z - ST.z0) * 0.6 + 0.35, z, 'warm', { r: 0.03 });
    }
    H.source({ x: 6.5, y: 2.4, z: 11.8, level: 'any', I: 0.7, range: 5 });
  }
  // four drop lights over the bar counter
  [3.9, 4.4, 4.9, 5.4].forEach((x) => {
    H.cyl(G.gf, x, 14.1, 1.75, 2.7, 0.008, M.metal, 6);
    H.fixture(G.gf, 'bulb', x, 1.68, 14.1, 'warm', { r: 0.06 });
  });
  H.source({ x: 4.6, y: 1.9, z: 14.1, level: 0, I: 0.9, range: 5 });
  // exterior sources and street lamps
  H.source({ x: 1.2, y: 2.4, z: 1.2, level: 0, I: 1.0, range: 8 });
  H.source({ x: 5.8, y: 2.4, z: 2.8, level: 0, I: 1.0, range: 8 });
  H.source({ x: 1.0, y: 1.5, z: 9.0, level: 0, I: 0.7, range: 7 });
  H.source({ x: 1.0, y: 1.5, z: 15.0, level: 0, I: 0.7, range: 7 });
  H.source({ x: 2.2, y: 2.6, z: 20.0, level: 0, I: 0.9, range: 7 });
  H.source({ x: 3.5, y: 5.2, z: 4.3, level: 1, I: 0.9, range: 6 });
  [-13, 10.5, 20].forEach((x) => {
    H.box(G.site, x - 0.06, -2.8, x + 0.06, -2.68, 0, 4.6, M.metal);
    H.box(G.site, x - 0.06, -2.8, x + 0.8, -2.68, 4.55, 4.62, M.metal);
    H.fixture(G.site, 'bulb', x + 0.75, 4.5, -2.74, 'warm', { r: 0.12 });
    H.source({ x: x + 0.75, y: 4.3, z: -2.74, level: 'any', I: 1.4, range: 13 });
  });

  // freeze static transforms
  scene.traverse((o) => {
    if (!o.userData.door) {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    }
  });

  // ================= renderer =================
  const canvas = $('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  const lowPower = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 900);
  camera.rotation.order = 'YXZ';

  // sky dome
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(450, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x5aa0e6) }, hor: { value: new THREE.Color(0xcfe4f5) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y, 0.0, 1.0); gl_FragColor = vec4(mix(hor, top, pow(h, 0.55)), 1.0); }',
    })
  );
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
  // stars
  const starGeo = new THREE.BufferGeometry();
  {
    const n = 700, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u);
      p[i * 3] = Math.cos(a) * r * 420;
      p[i * 3 + 1] = Math.abs(u) * 420 * 0.98 + 10;
      p[i * 3 + 2] = Math.sin(a) * r * 420;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  }
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // lights
  const hemi = new THREE.HemisphereLight(0xbfdcff, 0x8a8576, 0.7);
  scene.add(hemi);
  const amb = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(amb);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048);
  const sc = sun.shadow.camera;
  sc.left = -17; sc.right = 17; sc.top = 17; sc.bottom = -17; sc.near = 1; sc.far = 140;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  const sunTarget = new THREE.Object3D();
  sunTarget.position.set(3.5, 1, -10.5);
  scene.add(sun, sunTarget);
  sun.target = sunTarget;
  const POOL = 8;
  const pool = [];
  for (let i = 0; i < POOL; i++) {
    const l = new THREE.PointLight(0xffd7a3, 0, 8, 1.6);
    l.userData = { id: -1, target: 0 };
    scene.add(l);
    pool.push(l);
  }
  scene.fog = new THREE.Fog(0xcfe4f5, 70, 260);

  // ================= time of day =================
  const TIMES = {
    day: { sky: 0x4d93e0, hor: 0xcfe4f5, sunC: 0xfff3dd, sunI: 2.5, elev: 58, az: 140, hemiS: 0xbfdcff, hemiG: 0x8a8576, hemiI: 0.8, lamp: 0.3, exp: 1.0, stars: 0, fog: 0xcfe4f5, emis: 1 },
    golden: { sky: 0x3b66ad, hor: 0xffb687, sunC: 0xffa85c, sunI: 2.2, elev: 9, az: 250, hemiS: 0xffc9a0, hemiG: 0x6b5a4a, hemiI: 0.55, lamp: 0.75, exp: 1.05, stars: 0, fog: 0xf2b790, emis: 1 },
    night: { sky: 0x040815, hor: 0x1a2646, sunC: 0x8aa4e6, sunI: 0.22, elev: 42, az: 200, hemiS: 0x2a3d66, hemiG: 0x0d1018, hemiI: 0.1, lamp: 0.55, exp: 1.0, stars: 0.9, fog: 0x0e1730, emis: 1 },
  };
  const cur = { sky: new THREE.Color(), hor: new THREE.Color(), sunC: new THREE.Color(), hemiS: new THREE.Color(), hemiG: new THREE.Color(), fog: new THREE.Color(), sunI: 2.5, elev: 58, az: 140, hemiI: 0.8, lamp: 0.3, exp: 1, stars: 0 };
  let timeKey = 'day';
  let tgt = TIMES.day;
  function snapTime() {
    ['sky', 'hor', 'sunC', 'hemiS', 'hemiG', 'fog'].forEach((k) => cur[k].set(tgt[k]));
    ['sunI', 'elev', 'az', 'hemiI', 'lamp', 'exp', 'stars'].forEach((k) => (cur[k] = tgt[k]));
  }
  snapTime();
  const tmpC = new THREE.Color();
  function stepTime(dt) {
    const k = Math.min(1, dt * 2.4);
    ['sky', 'hor', 'sunC', 'hemiS', 'hemiG', 'fog'].forEach((n) => cur[n].lerp(tmpC.set(tgt[n]), k));
    ['sunI', 'elev', 'az', 'hemiI', 'lamp', 'exp', 'stars'].forEach((n) => (cur[n] += (tgt[n] - cur[n]) * k));
    applyTime();
  }
  function applyTime() {
    sky.material.uniforms.top.value.copy(cur.sky);
    sky.material.uniforms.hor.value.copy(cur.hor);
    scene.fog.color.copy(cur.fog);
    hemi.color.copy(cur.hemiS);
    hemi.groundColor.copy(cur.hemiG);
    hemi.intensity = cur.hemiI;
    amb.intensity = 0.1 + 0.25 * (cur.hemiI / 0.8);
    sun.color.copy(cur.sunC);
    sun.intensity = cur.sunI;
    const e = (cur.elev * Math.PI) / 180, a = (cur.az * Math.PI) / 180;
    sun.position.set(sunTarget.position.x + Math.sin(a) * Math.cos(e) * 60, sunTarget.position.y + Math.sin(e) * 60, sunTarget.position.z + Math.cos(a) * Math.cos(e) * 60);
    renderer.toneMappingExposure = cur.exp;
    starMat.opacity = cur.stars;
    stars.visible = cur.stars > 0.02;
  }
  applyTime();
  H.setTime = function (k, instant) {
    timeKey = k;
    tgt = TIMES[k];
    if (instant) {
      snapTime();
      applyTime();
    }
    document.querySelectorAll('[data-time]').forEach((b) => b.classList.toggle('on', b.dataset.time === k));
  };

  // ================= fixtures on/off and tone =================
  let lightsOn = true;
  const TONES = [['Warm', 0xffd2a0], ['Neutral', 0xfff0e0], ['Cool', 0xe0ecff]];
  let toneIx = 0;
  function applyFx() {
    H.fxMats.forEach((m) => m.color.copy(lightsOn ? m.userData.on : m.userData.off));
    $('bLights').classList.toggle('on', lightsOn);
    $('bLights').textContent = lightsOn ? 'Lights on' : 'Lights off';
  }
  H.setLights = function (v) {
    lightsOn = v;
    applyFx();
  };
  $('bLights').onclick = () => H.setLights(!lightsOn);
  $('bTone').onclick = () => {
    toneIx = (toneIx + 1) % TONES.length;
    $('bTone').textContent = 'Tone: ' + TONES[toneIx][0];
  };
  applyFx();

  // ================= player =================
  const P = { x: 3.5, z: -4.2, yaw: 0, pitch: -0.02, lvl: 0, y: 0, inStair: false, R: 0.26, eye: 1.62 };
  H.P = P;
  H.input = { f: 0, b: 0, l: 0, r: 0, run: 0 };
  let mode = 'walk';
  const BOUNDS = { x0: -45, x1: 55, z0: -15.2, z1: 21.4 };

  function inStairRect(x, z) {
    return x > ST.x0 && x < ST.x1 && z > ST.z0 && z < ST.z1;
  }
  function groundAt(x, z, lvl) {
    if (inStairRect(x, z)) return Math.max(0, Math.min(FF, ((z - ST.z0) / (ST.z1 - ST.z0)) * FF));
    return lvl === 1 ? FF : 0;
  }
  function blocked(x, z, lvl) {
    const ins = inStairRect(x, z);
    const cs = H.colliders;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      if (c.off) continue;
      const l = c.level;
      if (typeof l === 'number' && (ins || l !== lvl)) continue;
      const nx = x < c.x0 ? c.x0 : x > c.x1 ? c.x1 : x;
      const nz = z < c.z0 ? c.z0 : z > c.z1 ? c.z1 : z;
      const dx = x - nx, dz = z - nz;
      if (dx * dx + dz * dz < P.R * P.R) return true;
    }
    return false;
  }
  function movePlayer(dx, dz) {
    let nx = P.x + dx, nz = P.z + dz;
    nx = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, nx));
    nz = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, nz));
    const eff = (x, z) => (P.inStair && !inStairRect(x, z) ? (P.y > FF / 2 ? 1 : 0) : P.lvl);
    if (!blocked(nx, P.z, eff(nx, P.z))) P.x = nx;
    if (!blocked(P.x, nz, eff(P.x, nz))) P.z = nz;
    const ins = inStairRect(P.x, P.z);
    if (P.inStair && !ins) P.lvl = P.y > FF / 2 ? 1 : 0;
    else if (!P.inStair && ins) P.y = groundAt(P.x, P.z, P.lvl);
    P.inStair = ins;
    P.y = groundAt(P.x, P.z, P.lvl);
  }
  H.setPose = function (x, z, lvl, yaw, pitch) {
    P.x = x; P.z = z; P.lvl = lvl; P.inStair = inStairRect(x, z);
    P.yaw = yaw || 0; P.pitch = pitch === undefined ? -0.02 : pitch;
    P.y = groundAt(x, z, lvl);
    if (mode !== 'walk') setMode('walk');
  };

  // ================= doors =================
  const doorRoots = H.doors.map((d) => d.root);
  const ray = new THREE.Raycaster();
  ray.far = 2.7;
  let promptDoor = null;
  function doorNearPlayer(d) {
    if (!d.col) return false;
    const c = d.col;
    const nx = Math.max(c.x0, Math.min(c.x1, P.x)), nz = Math.max(c.z0, Math.min(c.z1, P.z));
    return Math.hypot(P.x - nx, P.z - nz) < 0.5;
  }
  function findDoor() {
    ray.setFromCamera({ x: 0, y: 0 }, camera);
    const hits = ray.intersectObjects(doorRoots, true);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.door) o = o.parent;
      if (o) return o.userData.door;
    }
    return null;
  }
  function toggleDoor(d) {
    if (!d) return;
    const opening = d.target < 0.5;
    if (!opening && doorNearPlayer(d)) return;
    d.target = opening ? 1 : 0;
  }
  H.toggleDoor = toggleDoor;
  let promptT = 0;
  function updatePrompt(dt) {
    promptT -= dt;
    if (promptT > 0) return;
    promptT = 0.12;
    const d = mode === 'walk' && !$('intro').classList.contains('show') ? findDoor() : null;
    if (d !== promptDoor) {
      promptDoor = d;
      const el = $('prompt');
      if (d) {
        el.innerHTML = '<kbd>F</kbd> ' + (d.target > 0.5 ? 'Close' : 'Open') + ' ' + d.name;
        el.classList.add('show');
      } else el.classList.remove('show');
    } else if (d) {
      $('prompt').innerHTML = '<kbd>F</kbd> ' + (d.target > 0.5 ? 'Close' : 'Open') + ' ' + d.name;
    }
  }
  $('prompt').addEventListener('click', () => toggleDoor(promptDoor));

  // ================= light pool =================
  const srcPos = new THREE.Vector3();
  function updateLights(dt) {
    const S = H.sources;
    const ref = mode === 'walk' ? { x: P.x, z: P.z, y: P.y + 1.2, lvl: P.lvl } : { x: 3.5, z: 10, y: 1.5, lvl: showUpper ? 1 : 0 };
    const sc2 = [];
    for (let i = 0; i < S.length; i++) {
      const s = S[i];
      const dx = s.x - ref.x, dz = s.z - ref.z;
      let d = Math.hypot(dx, dz);
      if (s.level !== 'any' && s.level !== ref.lvl) d += 6;
      sc2.push([d, i]);
    }
    sc2.sort((a, b) => a[0] - b[0]);
    const want = sc2.slice(0, POOL).map((e) => e[1]);
    pool.forEach((l) => {
      if (l.userData.id >= 0 && want.indexOf(l.userData.id) < 0) l.userData.target = 0;
    });
    want.forEach((id) => {
      let l = pool.find((p) => p.userData.id === id);
      if (!l) {
        l = pool.filter((p) => p.userData.id < 0 || p.intensity < 0.02 || want.indexOf(p.userData.id) < 0).sort((a, b) => a.intensity - b.intensity)[0];
        if (!l) return;
        l.userData.id = id;
        l.intensity = 0;
        const s = S[id];
        l.position.set(s.x, s.y, -s.z);
        l.distance = s.range;
      }
      l.userData.target = lightsOn ? S[id].I * cur.lamp * 1.0 : 0;
    });
    const k = Math.min(1, dt * 7);
    const tone = tmpC.set(TONES[toneIx][1]);
    pool.forEach((l) => {
      l.intensity += (l.userData.target - l.intensity) * k;
      l.color.lerp(tone, k);
      if (l.userData.target === 0 && l.intensity < 0.01) l.userData.id = -1;
    });
  }

  // ================= overview mode =================
  const OV = { yaw: 2.6, pitch: 0.85, dist: 34, tx: 3.5, ty: 2.4, tz: -10.6 };
  let showRoof = false, showUpper = true;
  function applyVis() {
    G.roof.visible = mode === 'walk' ? true : showRoof;
    G.ff.visible = mode === 'walk' ? true : showUpper;
    H.nb.visible = mode === 'walk';
    $('bRoof').classList.toggle('on', showRoof);
    $('bUpper').classList.toggle('on', showUpper);
    // the ceiling slab belongs to gf; hide it with the upper floor so the ground floor reads in section
    H.ceilingMeshes.forEach((m) => (m.visible = mode === 'walk' ? true : showUpper));
  }
  // collect the 2F slab meshes (they live in gf at y >= 2.7) so the dollhouse can lift them
  H.ceilingMeshes = [];
  G.gf.children.forEach((m) => {
    if (m.isMesh && m.material === M.woodCeil && m.position.y > 2.5) H.ceilingMeshes.push(m);
  });
  function setMode(m) {
    mode = m;
    document.body.classList.toggle('overview', m === 'overview');
    document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    if (m === 'overview') {
      try { document.exitPointerLock(); } catch (e) {}
      showRoof = false;
      camera.fov = 42;
    } else camera.fov = 72;
    camera.updateProjectionMatrix();
    applyVis();
    $('prompt').classList.remove('show');
    promptDoor = null;
  }
  H.setMode = setMode;
  $('bRoof').onclick = () => { showRoof = !showRoof; applyVis(); };
  $('bUpper').onclick = () => { showUpper = !showUpper; applyVis(); };
  document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  document.querySelectorAll('[data-time]').forEach((b) => (b.onclick = () => H.setTime(b.dataset.time)));

  // ================= jump menu =================
  const sel = $('jump');
  H.places.forEach((p, i) => {
    const o = document.createElement('option');
    o.value = i;
    o.textContent = p[0];
    sel.appendChild(o);
  });
  sel.onchange = () => {
    if (sel.value === '') return;
    const p = H.places[+sel.value];
    H.setPose(p[1], p[2], p[3], p[4], -0.03);
    sel.value = '';
    sel.blur();
  };

  // ================= input =================
  const keys = {};
  const KEYMAP = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (KEYMAP[e.code]) { H.input[KEYMAP[e.code]] = 1; e.preventDefault(); }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') H.input.run = 1;
    if ((e.code === 'KeyF' || e.code === 'KeyE') && promptDoor) toggleDoor(promptDoor);
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) H.input[KEYMAP[e.code]] = 0;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') H.input.run = 0;
  });
  window.addEventListener('blur', () => { H.input.f = H.input.b = H.input.l = H.input.r = H.input.run = 0; });

  let locked = false, dragging = false, lastX = 0, lastY = 0, moved = 0;
  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === canvas;
    document.body.classList.toggle('locked', locked);
  });
  const pointers = new Map();
  let pinch = 0;
  const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const isTouchUI = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (isTouchUI) document.body.classList.add('touch');
  function look(dx, dy, s) {
    P.yaw -= dx * s;
    P.pitch = Math.max(-1.25, Math.min(1.25, P.pitch - dy * s));
  }
  canvas.addEventListener('pointerdown', (e) => {
    if ($('intro').classList.contains('show')) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    lastX = e.clientX; lastY = e.clientY; moved = 0;
    if (e.pointerType === 'touch' && mode === 'walk' && e.clientX < window.innerWidth * 0.45 && joy.id === null) {
      joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
      const el = $('joy');
      el.style.left = e.clientX - 55 + 'px';
      el.style.top = e.clientY - 55 + 'px';
      el.classList.add('show');
      return;
    }
    dragging = true;
    if (pointers.size === 2) {
      const a = [...pointers.values()];
      pinch = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const pt = pointers.get(e.pointerId);
    if (pt) { pt.x = e.clientX; pt.y = e.clientY; }
    if (e.pointerId === joy.id) {
      let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy;
      const m = Math.hypot(dx, dy), lim = 50;
      if (m > lim) { dx *= lim / m; dy *= lim / m; }
      joy.x = dx / lim; joy.y = dy / lim;
      $('joyk').style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      return;
    }
    let dx = e.movementX, dy = e.movementY;
    if (!locked && dragging && pointers.has(e.pointerId)) { dx = e.clientX - lastX; dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; }
    else if (!locked) return;
    moved += Math.abs(dx) + Math.abs(dy);
    if (mode === 'walk') {
      if (pointers.size < 2) look(dx, dy, e.pointerType === 'touch' ? 0.0055 : 0.0028);
    } else if (pointers.size === 2) {
      const a = [...pointers.values()];
      const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
      OV.dist = Math.max(9, Math.min(90, OV.dist * (pinch / d)));
      pinch = d;
    } else {
      OV.yaw -= dx * 0.006;
      OV.pitch = Math.max(0.12, Math.min(1.5, OV.pitch + dy * 0.005));
    }
  });
  function endPtr(e) {
    pointers.delete(e.pointerId);
    if (e.pointerId === joy.id) {
      joy.id = null; joy.x = joy.y = 0;
      $('joy').classList.remove('show');
      $('joyk').style.transform = '';
      return;
    }
    if (e.type === 'pointerup' && moved < 6 && mode === 'walk' && e.pointerType !== 'touch') {
      if (!locked) {
        try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (err) {}
      } else if (promptDoor) toggleDoor(promptDoor);
    }
    if (pointers.size === 0) dragging = false;
  }
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);
  canvas.addEventListener('wheel', (e) => {
    if (mode === 'overview') {
      OV.dist = Math.max(9, Math.min(90, OV.dist * (1 + e.deltaY * 0.001)));
      e.preventDefault();
    }
  }, { passive: false });

  // ================= tick =================
  let rooms = H.rooms;
  function roomAt() {
    if (inStairRect(P.x, P.z)) return 'Staircase';
    for (const r of rooms) {
      if (r.level === 'S') continue;
      if (r.level !== P.lvl) continue;
      if (P.x >= r.x0 && P.x < r.x1 && P.z >= r.z0 && P.z < r.z1) return r.name;
    }
    return P.lvl === 1 ? 'Upper floor' : 'Outside';
  }
  const fwd = new THREE.Vector3();
  H.tick = function (dt) {
    dt = Math.min(dt, 0.06);
    H.updateDoors(dt);
    stepTime(dt);
    if (mode === 'walk') {
      let f = H.input.f - H.input.b - joy.y, s = H.input.r - H.input.l + joy.x;
      const m = Math.hypot(f, s);
      if (m > 1) { f /= m; s /= m; }
      const run = H.input.run || Math.hypot(joy.x, joy.y) > 0.92;
      const sp = (run ? 3.3 : 1.75) * dt;
      const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
      // plan coordinates: forward = (-sin yaw, +cos yaw)
      movePlayer((-sy * f + cy * s) * sp, (cy * f + sy * s) * sp);
      camera.position.set(P.x, P.y + P.eye, -P.z);
      camera.rotation.set(P.pitch, P.yaw, 0);
    } else {
      const cx = OV.tx + Math.sin(OV.yaw) * Math.cos(OV.pitch) * OV.dist;
      const cy = OV.ty + Math.sin(OV.pitch) * OV.dist;
      const cz = OV.tz + Math.cos(OV.yaw) * Math.cos(OV.pitch) * OV.dist;
      camera.position.set(cx, cy, cz);
      camera.lookAt(OV.tx, OV.ty, OV.tz);
    }
    sky.position.copy(camera.position);
    stars.position.copy(camera.position);
    updateLights(dt);
    updatePrompt(dt);
  };
  H.render = function () { renderer.render(scene, camera); };

  // ================= HUD =================
  const mm = $('mm'), mctx = mm.getContext('2d');
  const MM = { w: 120, h: 290, x0: -1.2, x1: 8.4, z0: -2.2, z1: 22.4 };
  const mmCache = {};
  const mmS = Math.min(MM.w / (MM.x1 - MM.x0), MM.h / (MM.z1 - MM.z0));
  let mmFloor = 0, mmAuto = true;
  function mmPt(x, z) { return [(x - MM.x0) * mmS, (z - MM.z0) * mmS]; }
  function mmBase(fl) {
    if (mmCache[fl]) return mmCache[fl];
    const c = document.createElement('canvas');
    c.width = mm.width; c.height = mm.height;
    const g = c.getContext('2d');
    const dpr = mm.width / MM.w;
    g.scale(dpr, dpr);
    g.fillStyle = 'rgba(16,20,26,0.78)';
    g.fillRect(0, 0, MM.w, MM.h);
    // street, lot
    let [a, b] = mmPt(-1.2, -2.2); let [c2, d] = mmPt(8.4, 0);
    g.fillStyle = 'rgba(90,94,100,0.5)'; g.fillRect(a, b, c2 - a, d - b);
    [a, b] = mmPt(0, 0); [c2, d] = mmPt(7.15, 21.6);
    g.fillStyle = 'rgba(70,98,70,0.35)'; g.fillRect(a, b, c2 - a, d - b);
    // floor plates
    g.fillStyle = 'rgba(235,228,214,0.22)';
    const plates = fl === 0 ? [[2.04, 6, 7.05, 18.5], [4.46, 18.5, 7.05, 21.6], [0, 0, 7.05, 6]] : [[2.04, 4.7, 7.05, 10.5], [5, 10.5, 7.05, 20.2], [2.04, 13.1, 5, 20.2], [5, 10.5, 5.95, 14.3], [2.04, 3.6, 7.05, 4.7]];
    plates.forEach((p) => { const q = mmPt(p[0], p[1]), r = mmPt(p[2], p[3]); g.fillRect(q[0], q[1], r[0] - q[0], r[1] - q[1]); });
    H.colliders.forEach((cl) => {
      if (cl.kind === 'furn' || cl.kind === 'void' || cl.kind === 'site') return;
      if (typeof cl.level === 'number' && cl.level !== fl) return;
      if (cl.level === 'B' && cl.z0 < -0.5) return;
      const q = mmPt(cl.x0, cl.z0), r = mmPt(cl.x1, cl.z1);
      g.fillStyle = cl.kind === 'door' ? 'rgba(214,160,92,0.95)' : cl.kind === 'rail' ? 'rgba(150,200,230,0.9)' : 'rgba(240,238,232,0.92)';
      g.fillRect(q[0] - 0.4, q[1] - 0.4, Math.max(1.2, r[0] - q[0] + 0.8), Math.max(1.2, r[1] - q[1] + 0.8));
    });
    if (fl === 1) {
      const q = mmPt(2.2, 10.6), r = mmPt(5.0, 13.1);
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.setLineDash([3, 3]); g.strokeRect(q[0], q[1], r[0] - q[0], r[1] - q[1]);
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.font = '8px sans-serif'; g.fillText('void', q[0] + 6, q[1] + 18);
    }
    mmCache[fl] = c;
    return c;
  }
  function drawMM() {
    const dpr = mm.width / MM.w;
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, mm.width, mm.height);
    mctx.drawImage(mmBase(mmFloor), 0, 0);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === 'walk' && (P.lvl === mmFloor || P.inStair)) {
      const [x, z] = mmPt(P.x, P.z);
      mctx.save();
      mctx.translate(x, z);
      mctx.rotate(-P.yaw);
      // forward in plan = (-sin yaw, cos yaw) -> canvas rotation
      mctx.rotate(Math.PI);
      mctx.fillStyle = 'rgba(255,196,92,0.25)';
      mctx.beginPath(); mctx.moveTo(0, 0); mctx.arc(0, 0, 22, -Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62); mctx.closePath(); mctx.fill();
      mctx.fillStyle = '#ffc45c';
      mctx.beginPath(); mctx.moveTo(0, -5); mctx.lineTo(3.6, 4); mctx.lineTo(-3.6, 4); mctx.closePath(); mctx.fill();
      mctx.restore();
    }
  }
  document.querySelectorAll('[data-floor]').forEach((b) => (b.onclick = () => {
    mmFloor = +b.dataset.floor; mmAuto = false;
    document.querySelectorAll('[data-floor]').forEach((x) => x.classList.toggle('on', x === b));
    drawMM();
  }));
  let hudT = 0, lastRoom = '';
  function updateHud(dt) {
    hudT -= dt;
    if (hudT > 0) return;
    hudT = 0.12;
    if (mode === 'walk') {
      const r = roomAt();
      if (r !== lastRoom) {
        lastRoom = r;
        $('room').textContent = r;
      }
      $('floor').textContent = P.inStair ? 'Stairs' : P.lvl === 1 ? 'Second floor' : P.z < 0 ? 'Street' : P.z < 6 ? 'Carport' : 'Ground floor';
      if (mmAuto && !P.inStair && mmFloor !== P.lvl) {
        mmFloor = P.lvl;
        document.querySelectorAll('[data-floor]').forEach((x) => x.classList.toggle('on', +x.dataset.floor === mmFloor));
      }
    } else {
      $('room').textContent = 'Overview';
      $('floor').textContent = 'Drag to orbit, scroll or pinch to zoom';
    }
    drawMM();
  }

  // ================= overlays =================
  function showIntro(v) {
    $('intro').classList.toggle('show', v);
  }
  $('enter').onclick = () => {
    showIntro(false);
    try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {}
  };
  $('bAbout').onclick = () => $('about').classList.toggle('show');
  $('aboutClose').onclick = () => $('about').classList.remove('show');

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  const dpr0 = window.devicePixelRatio >= 1.5 ? 2 : 1;
  mm.width = MM.w * dpr0; mm.height = MM.h * dpr0;

  // ================= start =================
  H.setPose(3.5, -4.4, 0, 0, -0.03);
  H.setTime('day', true);
  setMode('walk');
  applyVis();
  H.tick(0.016);
  let last = performance.now();
  H.loopOn = true;
  function loop(t) {
    if (!H.loopOn) return;
    requestAnimationFrame(loop);
    const dt = (t - last) / 1000;
    last = t;
    H.tick(dt);
    updateHud(dt);
    H.render();
  }
  requestAnimationFrame(loop);
  H.stopLoop = function () { H.loopOn = false; };
  H.updateHud = function () { hudT = 0; updateHud(0.2); };
  document.body.classList.add('ready');
  showIntro(true);
})();
