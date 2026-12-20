'use strict';
/* The house shell, built from the architect's drawings (sheets A1 to A5):
   7.0 m wide lot frontage, 21.6 m deep, GF ceiling 2.7 m, 2F level at +3.0 m, 2F ceiling at 5.8 m. */
(function () {
  const THREE = window.THREE;
  const { G, M, box, cyl, wall, addDoor, room, fixture } = H;
  const gf = G.gf, ff = G.ff, site = G.site, roof = G.roof;
  // finishes seen in the 07 Nov presentation renders: wood-look ceilings, glass block feature wall, brown treads
  M.woodCeil = new THREE.MeshStandardMaterial({ color: 0xa4603a, roughness: 0.55 });
  M.slate = new THREE.MeshStandardMaterial({ color: 0x4d6273, roughness: 0.7 });
  M.cabinet.color.set(0x946f4e);
  M.counter.color.set(0xa9a7a2);
  {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#cfd8dc'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#f4f8fa'; g.beginPath(); g.moveTo(32, 6); g.lineTo(58, 32); g.lineTo(32, 58); g.lineTo(6, 32); g.closePath(); g.fill();
    g.fillStyle = '#aeb9bf'; g.beginPath(); g.moveTo(32, 18); g.lineTo(46, 32); g.lineTo(32, 46); g.lineTo(18, 32); g.closePath(); g.fill();
    g.strokeStyle = '#6b7478'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.repeat.set(20, 8);
    M.glassBlock = new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.85 });
  }
  const T0 = H.GF_H, FF = H.FF, C2 = H.CEIL2;
  const ST = H.STAIR;

  // ============ SITE ============
  box(site, -70, -90, 80, 60, -0.6, -0.04, M.grass, { uv: 3, cast: false });
  box(site, -70, -9, 80, -1.8, -0.5, -0.01, M.asphalt, { uv: 4, cast: false });
  box(site, -70, -1.8, 80, 0, -0.5, 0.12, M.concrete, { uv: 3 });
  box(site, -70, -16, 80, -9, -0.5, 0.12, M.concrete, { uv: 3 });
  // lane marking
  for (let x = -40; x < 60; x += 4) box(site, x, -5.55, x + 2, -5.35, -0.01, 0.0, M.white, { cast: false });

  // lot surfaces
  box(site, 0, 0, 7.05, 6.0, -0.5, 0.0, M.pavers, { uv: 1.6 }); // carport FF-4
  box(site, 0, 6.0, 0.9, 18.5, -0.5, 0.0, M.grass, { uv: 2 });
  box(site, 0.9, 6.0, 2.04, 18.5, -0.5, 0.0, M.pavers, { uv: 1.6 });
  box(site, 0, 18.5, 4.46, 21.6, -0.5, 0.0, M.pavers, { uv: 1.6 }); // rear yard

  // boundary walls
  const wallL = box(site, -0.15, 0, 0.05, 21.75, 0, 2.5, M.plaster, { uv: 2 });
  box(site, -0.15, 21.6, 7.15, 21.75, 0, 2.5, M.plaster, { uv: 2 });
  H.addCollider(-0.15, 0, 0.05, 21.75, 'B');
  H.addCollider(-0.15, 21.6, 7.15, 21.75, 'B');
  // right firewall (gray waterproof paint, full height)
  box(site, 7.0, 0, 7.15, 21.75, 0, 6.6, M.firewall, { uv: 2 });
  H.addCollider(7.0, 0, 7.15, 21.75, 'B');

  // front gate per the gate drawing: 1.2 m swing pedestrian gate, pillar, 2.0 m double bi-fold main gate, wood-look panels in matte black steel
  box(site, -0.05, -0.1, 0.1, 0.3, 0, 2.2, M.plaster);
  box(site, 1.2, -0.1, 1.45, 0.3, 0, 2.2, M.plaster);
  box(site, 6.85, -0.1, 7.0, 0.3, 0, 2.2, M.plaster);
  box(site, 1.215, 0.3, 1.435, 0.32, 1.45, 1.75, M.white);
  fixture(site, 'wall', 1.325, 1.95, 0.35, 'warm', { rot: 0 });
  addDoor({ type: 'swing', axis: 'x', c: 0.0, a0: 0.1, a1: 1.2, h: 2.0, hinge: 'a0', dir: -1, level: 'B', g: site, name: 'Pedestrian gate', mat: M.tanguile });
  addDoor({ type: 'bifold', axis: 'x', c: 0.0, a0: 1.45, a1: 6.85, h: 2.0, n: 4, dir: -1, level: 'B', g: site, name: 'Main gate', start: 1, mat: M.tanguile });
  H.mainGate = H.doors[H.doors.length - 1];

  // ============ GROUND FLOOR ============
  // floors
  box(gf, 2.04, 6.0, 7.05, 18.5, -0.12, 0.0, M.concrete, { uv: 3 });
  box(gf, 4.46, 18.5, 7.05, 21.6, -0.12, 0.0, M.concrete, { uv: 3 });
  const tile = (x0, z0, x1, z1) => box(gf, x0, z0, x1, z1, -0.12, 0.006, M.stoneTile, { uv: 1.2 });
  tile(4.46, 17.5, 5.45, 18.5); // powder
  tile(5.45, 17.5, 7.05, 18.5); // common T&B
  tile(4.05, 18.5, 5.4, 20.2); // laundry
  box(gf, 4.05, 18.5, 4.46, 20.2, -0.5, 0.0, M.pavers, { uv: 1.6 });
  tile(5.4, 18.5, 7.05, 20.2); // maid T&B

  // front wall (z = 6.0)
  wall({ g: gf, axis: 'x', c: 6.0, a0: 2.0, a1: 7.05, th: 0.2, y1: T0, level: 0, ops: [
    { a: 2.25, b: 4.45, sill: 0, head: 2.5, kind: 'glass', mull: 2 },
    { a: 4.55, b: 5.2, sill: 0, head: 2.5, kind: 'glass' },
    { a: 5.85, b: 6.85, sill: 0, head: 2.1, kind: 'door' },
  ] });
  addDoor({ type: 'swing', axis: 'x', c: 6.0, a0: 5.85, a1: 6.85, h: 2.1, hinge: 'a1', dir: 1, level: 0, g: gf, name: 'Main door', glassSlit: true });

  // left wall (x = 2.04): living window
  wall({ g: gf, axis: 'z', c: 2.04, a0: 6.0, a1: 9.3, th: 0.2, y1: T0, level: 0, ops: [{ a: 6.5, b: 8.7, sill: 0.75, head: 2.5, kind: 'win', mull: 1 }] });
  // left glazed wall, kitchen to dining
  wall({ g: gf, axis: 'z', c: 2.04, a0: 9.3, a1: 18.5, th: 0.2, y1: T0, level: 0, ops: [
    { a: 9.5, b: 10.4, sill: 0, head: 2.5, kind: 'glass' },
    { a: 10.4, b: 12.8, sill: 0, head: 2.5, kind: 'door' },
    { a: 12.8, b: 13.5, sill: 0, head: 2.5, kind: 'glass' },
    { a: 13.7, b: 14.6, sill: 0, head: 2.5, kind: 'glass' },
    { a: 14.6, b: 17.0, sill: 0, head: 2.5, kind: 'door' },
    { a: 17.0, b: 18.4, sill: 0, head: 2.5, kind: 'glass', mull: 1 },
  ] });
  addDoor({ type: 'slide', axis: 'z', c: 2.04, a0: 10.4, a1: 12.8, h: 2.5, level: 0, g: gf, name: 'Dining garden door' });
  addDoor({ type: 'slide', axis: 'z', c: 2.04, a0: 14.6, a1: 17.0, h: 2.5, level: 0, g: gf, name: 'Kitchen garden door' });
  // columns on grid B
  [9.3, 13.6, 18.45].forEach((z) => box(gf, 1.94, z - 0.17, 2.14, z + 0.17, 0, FF, M.plaster));
  // dining rear wall with door to the rear yard
  wall({ g: gf, axis: 'x', c: 18.5, a0: 2.04, a1: 4.46, th: 0.15, y1: T0, level: 0, ops: [{ a: 3.0, b: 4.4, sill: 0, head: 2.1, kind: 'door' }] });
  addDoor({ type: 'slide', axis: 'x', c: 18.5, a0: 3.0, a1: 4.4, h: 2.1, level: 0, g: gf, name: 'Rear yard door' });
  // powder room west wall (the former multipurpose room is now part of the kitchen)
  wall({ g: gf, axis: 'z', c: 4.46, a0: 17.5, a1: 18.5, th: 0.15, y1: T0, level: 0, ops: [
    { a: 17.65, b: 18.4, sill: 0, head: 2.1, kind: 'door' },
  ] });
  addDoor({ type: 'swing', axis: 'z', c: 4.46, a0: 17.65, a1: 18.4, h: 2.1, hinge: 'a0', dir: -1, level: 0, g: gf, name: 'Powder room door' });
  // kitchen rear wall = front wall of powder room and common T&B
  wall({ g: gf, axis: 'x', c: 17.5, a0: 4.46, a1: 7.05, th: 0.15, y1: T0, level: 0, ops: [{ a: 6.15, b: 6.95, sill: 0, head: 2.1, kind: 'door' }] });
  addDoor({ type: 'swing', axis: 'x', c: 17.5, a0: 6.15, a1: 6.95, h: 2.1, hinge: 'a1', dir: 1, level: 0, g: gf, name: 'Common T&B door' });
  // service block
  wall({ g: gf, axis: 'z', c: 5.45, a0: 17.5, a1: 18.5, th: 0.12, y1: T0, level: 0 });
  wall({ g: gf, axis: 'x', c: 18.5, a0: 4.46, a1: 7.05, th: 0.15, y1: T0, level: 0 });
  wall({ g: gf, axis: 'z', c: 5.4, a0: 18.5, a1: 20.2, th: 0.12, y1: T0, level: 0, ops: [{ a: 19.0, b: 19.8, sill: 0, head: 2.1, kind: 'door' }] });
  addDoor({ type: 'swing', axis: 'z', c: 5.4, a0: 19.0, a1: 19.8, h: 2.1, hinge: 'a0', dir: -1, level: 0, g: gf, name: 'Maid T&B door' });
  wall({ g: gf, axis: 'x', c: 20.2, a0: 4.46, a1: 7.05, th: 0.12, y1: T0, level: 0, ops: [{ a: 4.6, b: 5.35, sill: 0, head: 2.1, kind: 'door' }] });
  addDoor({ type: 'swing', axis: 'x', c: 20.2, a0: 4.6, a1: 5.35, h: 2.1, hinge: 'a0', dir: 1, level: 0, g: gf, name: "Maid's room door" });
  wall({ g: gf, axis: 'z', c: 4.46, a0: 20.2, a1: 21.6, th: 0.15, y1: T0, level: 0, ops: [{ a: 20.6, b: 21.3, sill: 1.0, head: 2.0, kind: 'win' }] });
  // laundry open to yard: low planter wall
  // stair west wall, extended to the pantry; pantry door sits on its north end, opening into the pantry
  wall({ g: gf, axis: 'z', c: ST.x0, a0: 9.3, a1: 15.45, th: 0.12, y1: FF, level: 'S' });
  wall({ g: gf, axis: 'x', c: 15.45, a0: ST.x0, a1: 7.05, th: 0.12, y1: T0, level: 0, ops: [{ a: 6.1, b: 6.95, sill: 0, head: 2.1, kind: 'door' }] });
  addDoor({ type: 'swing', axis: 'x', c: 15.45, a0: 6.1, a1: 6.95, h: 2.1, hinge: 'a1', dir: -1, level: 0, g: gf, name: 'Pantry door' });
  [0.45, 0.95, 1.45, 1.95].forEach((y) => box(gf, 6.45, 14.6, 7.0, 15.4, y, y + 0.03, M.oak, { uv: 1 }));
  for (let k = 0; k < 9; k++) box(gf, 6.5 + (k % 3) * 0.17, 14.7 + Math.floor(k / 3) * 0.22, 6.6 + (k % 3) * 0.17, 14.82 + Math.floor(k / 3) * 0.22, 0.48 + (k % 2) * 0.5, 0.75 + (k % 2) * 0.5, M.oatmeal, { uv: 1 });
  fixture(gf, 'disc', 6.5, 2.65, 15.0, 'neutral', { r: 0.05 });
  // block anyone from entering the stair from behind
  H.addCollider(ST.x0, 14.3, 7.05, 14.5, 0);

  // living partition: tall cabinet separates living and foyer (see furniture)
  // short wall beside bifold
  box(gf, 2.04, 9.22, 2.3, 9.38, 0, T0, M.plaster);
  H.addCollider(2.04, 9.22, 2.3, 9.38, 0);
  addDoor({ type: 'bifold', axis: 'x', c: 9.3, a0: 2.3, a1: 4.3, h: 2.4, n: 4, dir: -1, level: 0, g: gf, name: 'Living room bifold door', start: 1 });
  box(gf, 2.3, 9.2, 4.3, 9.4, 2.4, T0, M.plaster); // header above bifold

  // ---------- STAIRCASE (17 risers, 0.176 m rise) ----------
  const N = 17, run = (ST.z1 - ST.z0) / N, rise = FF / N;
  for (let i = 0; i < N; i++) {
    const z0 = ST.z0 + i * run, top = (i + 1) * rise;
    if (z0 < 11.4) {
      box(gf, ST.x0, z0, ST.x1, z0 + run, 0, top - 0.04, M.plaster, { uv: 1 });
      box(gf, ST.x0, z0, ST.x1, z0 + run + 0.02, top - 0.04, top, M.tanguile, { uv: 1 });
    } else {
      box(gf, ST.x0, z0, ST.x1, z0 + run, top - 0.1, top, M.tanguile, { uv: 1 });
      box(gf, ST.x0, z0, ST.x1, z0 + 0.03, top - rise, top - 0.1, M.plaster, { uv: 1 });
    }
  }
  // soffit under the upper flight
  {
    const th = Math.atan(FF / (ST.z1 - ST.z0));
    const len = (ST.z1 - 11.4) / Math.cos(th);
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(ST.x1 - ST.x0, 0.05, len), M.plaster);
    const zc = (11.4 + ST.z1) / 2;
    soffit.position.set((ST.x0 + ST.x1) / 2, (zc - ST.z0) * (FF / (ST.z1 - ST.z0)) - 0.2, -zc);
    soffit.rotation.x = th;
    gf.add(soffit);
    // pantry shelves
    [0.4, 0.8, 1.2].forEach((y, k) => {
      box(gf, 6.55, k === 2 ? 12.6 : 11.7, 7.0, 14.25, y, y + 0.03, M.oak, { uv: 1 });
    });
    box(gf, 5.96, 11.4, 6.0, 13.2, 0, 2.2, M.plaster); // under-stair face wall (south part)
    for (let k = 0; k < 8; k++) box(gf, 6.58 + (k % 4) * 0.1, 12.0 + Math.floor(k / 4) * 0.9, 6.68 + (k % 4) * 0.1, 12.1 + Math.floor(k / 4) * 0.9, 0.43, 0.7, M.oatmeal, { uv: 1 });
    fixture(gf, 'disc', 6.5, 1.6, 13.2, 'neutral', { r: 0.04 });
  }
  // glass block feature wall on the dining side of the stair wall, lit by track lights
  box(gf, 5.88, 9.7, 5.95, 13.4, 0.8, 2.45, M.glassBlock, { uv: 1 });
  [10.4, 11.6, 12.8].forEach((z) => {
    box(gf, 5.7, z - 0.3, 5.88, z + 0.3, 2.55, 2.6, M.black, { uv: 1 });
    fixture(gf, 'disc', 5.8, 2.52, z - 0.15, 'warm', { r: 0.03 });
    fixture(gf, 'disc', 5.8, 2.52, z + 0.15, 'warm', { r: 0.03 });
  });
  // side wall of stair at first flight so you can't see through its edge
  H.addCollider(ST.x0 - 0.06, ST.z0, ST.x0 + 0.06, ST.z1, 'S');
  H.addCollider(ST.x1, ST.z0, ST.x1 + 0.1, ST.z1, 'S');

  // ---------- GF CEILING / SECOND FLOOR SLAB ----------
  const slab = (x0, z0, x1, z1, y0, y1) => box(gf, x0, z0, x1, z1, y0 === undefined ? T0 : y0, y1 === undefined ? FF - 0.03 : y1, M.woodCeil, { uv: 3 });
  slab(2.0, 3.6, 7.15, 10.5); // A: master suite and balcony
  slab(2.0, 13.1, 5.95, 14.3); // B1
  slab(2.0, 14.3, 7.15, 20.3); // B2: corridor and bedrooms
  slab(5.0, 10.5, 5.95, 13.1); // C1: hall strip beside void
  slab(2.0, 10.5, 2.2, 13.1); // C2
  slab(4.46, 20.3, 7.15, 21.75); // rear service roof
  // concrete soffit near the front under balcony reads like the facade
  // 2F floor finishes
  const f2 = (x0, z0, x1, z1, mat, uv) => box(ff, x0, z0, x1, z1, FF - 0.035, FF, mat, { uv: uv || 3 });
  f2(2.04, 4.7, 4.9, 10.5, M.woodTile, 1.2);
  f2(4.9, 7.45, 5.45, 10.5, M.woodTile, 1.2);
  f2(5.45, 7.55, 7.05, 10.5, M.woodTile, 1.2);
  f2(4.9, 4.7, 7.05, 7.45, M.stoneTile, 1.2);
  f2(2.04, 13.1, 5.0, 16.85, M.woodTile, 1.2);
  f2(2.04, 16.85, 5.0, 20.2, M.woodTile, 1.2);
  f2(5.0, 17.9, 7.05, 20.2, M.stoneTile, 1.2);
  f2(5.0, 10.5, 5.95, 14.3, M.concrete);
  f2(5.0, 14.3, 7.05, 17.9, M.concrete);
  f2(2.04, 3.6, 7.05, 4.7, M.concrete);
  f2(5.0, 13.1, 5.95, 14.3, M.concrete);

  // ============ SECOND FLOOR ============
  const E = 0.2;
  const o2 = (extra) => Object.assign({ g: ff, y0: FF, y1: C2, level: 1 }, extra);
  // exterior walls (x=2.04 west, z=4.7 balcony wall, z=20.2 rear)
  wall(o2({ axis: 'z', c: 2.04, a0: 4.7, a1: 20.2, th: E, ops: [
    { a: 5.1, b: 6.8, sill: FF + 0.5, head: 5.3, kind: 'win', mull: 1 },
    { a: 7.0, b: 10.2, sill: FF + 0.45, head: 5.4, kind: 'glass', mull: 3 },
    { a: 10.9, b: 12.7, sill: FF, head: 5.4, kind: 'glass', mull: 1 },
    { a: 14.2, b: 15.8, sill: FF + 0.9, head: 5.3, kind: 'win', mull: 1 },
    { a: 17.4, b: 19.2, sill: FF + 0.9, head: 5.3, kind: 'win', mull: 1 },
  ] }));
  wall(o2({ axis: 'x', c: 4.7, a0: 2.04, a1: 7.05, th: E, ops: [
    { a: 2.1, b: 2.4, sill: FF, head: 5.4, kind: 'glass' },
    { a: 2.4, b: 4.75, sill: FF, head: 5.4, kind: 'door' },
    { a: 5.5, b: 6.5, sill: 4.4, head: 5.4, kind: 'win' },
  ] }));
  addDoor({ type: 'slide', axis: 'x', c: 4.7, a0: 2.4, a1: 4.75, h: 2.4, level: 1, g: ff, name: 'Balcony door', yOff: FF, start: 0 });
  wall(o2({ axis: 'x', c: 20.2, a0: 2.04, a1: 7.05, th: E, ops: [
    { a: 3.0, b: 4.3, sill: FF + 1.0, head: 5.3, kind: 'win' },
    { a: 5.6, b: 6.5, sill: FF + 1.5, head: 5.4, kind: 'win' },
  ] }));
  // balcony: glass guard, block screen
  H.glassPane(ff, 'x', 3.6, 2.04, 4.9, FF, FF + 1.05, { mull: 3 });
  H.glassPane(ff, 'z', 2.04, 3.6, 4.7, FF, FF + 1.05, {});
  H.addCollider(2.0, 3.55, 4.95, 3.68, 1);
  H.addCollider(1.98, 3.6, 2.1, 4.7, 1);
  box(ff, 4.9, 3.53, 7.05, 3.68, FF, 5.5, M.blocks, { uv: 1.2 });
  H.addCollider(4.9, 3.5, 7.05, 3.7, 1);
  box(ff, 4.83, 3.6, 4.97, 4.7, FF, 5.5, M.plaster);
  H.addCollider(4.83, 3.6, 4.97, 4.7, 1);
  fixture(ff, 'wall', 2.22, FF + 1.5, 4.66, 'warm', { rot: 0 });
  fixture(ff, 'wall', 4.6, FF + 1.5, 4.66, 'warm', { rot: 0 });

  // master T&B
  wall(o2({ axis: 'z', c: 4.9, a0: 4.7, a1: 7.45, th: 0.12 }));
  wall(o2({ axis: 'x', c: 7.45, a0: 4.9, a1: 7.05, th: 0.12, ops: [{ a: 5.2, b: 6.1, sill: FF, head: FF + 2.1, kind: 'door' }] }));
  addDoor({ type: 'slide', axis: 'x', c: 7.45, a0: 5.2, a1: 6.1, h: 2.1, level: 1, g: ff, name: 'Master T&B door', mat: M.tanguile, yOff: FF });
  // walk-in closet
  wall(o2({ axis: 'z', c: 5.45, a0: 7.55, a1: 10.5, th: 0.12, ops: [{ a: 8.9, b: 9.8, sill: FF, head: FF + 2.1, kind: 'door' }] }));
  addDoor({ type: 'swing', axis: 'z', c: 5.45, a0: 8.9, a1: 9.8, h: 2.1, hinge: 'a0', dir: -1, level: 1, g: ff, name: 'Walk-in closet door', yOff: FF });
  wall(o2({ axis: 'x', c: 7.55, a0: 5.45, a1: 7.05, th: 0.12 }));
  // master north (to void): glass wall, with door into the hall
  wall(o2({ axis: 'x', c: 10.5, a0: 2.04, a1: 7.05, th: 0.12, ops: [
    { a: 2.1, b: 4.35, sill: FF, head: 5.0, kind: 'glass', mull: 1 },
    { a: 4.4, b: 5.4, sill: FF, head: FF + 2.2, kind: 'door' },
  ] }));
  addDoor({ type: 'slide', axis: 'x', c: 10.5, a0: 4.4, a1: 5.4, h: 2.2, level: 1, g: ff, name: 'Master bedroom door', mat: M.tanguile, yOff: FF, start: 1 });
  // void guards: east rail, north glass wall into bedroom 2
  H.glassPane(ff, 'z', 5.0, 10.55, 13.1, FF, FF + 1.1, { mull: 2 });
  H.addCollider(4.95, 10.55, 5.05, 13.1, 1);
  // stairwell guards
  H.glassPane(ff, 'z', ST.x0, 10.6, ST.z1, FF, FF + 1.05, { mull: 3 });
  H.addCollider(ST.x0 - 0.04, 10.5, ST.x0 + 0.04, ST.z1 - 0.1, 1, { kind: 'rail' });
  // bedroom walls
  wall(o2({ axis: 'x', c: 13.2, a0: 2.04, a1: 5.0, th: 0.12, ops: [{ a: 3.0, b: 4.4, sill: FF + 0.9, head: 5.0, kind: 'glass', mull: 1 }] }));
  wall(o2({ axis: 'x', c: 16.85, a0: 2.04, a1: 5.0, th: 0.12 }));
  wall(o2({ axis: 'z', c: 5.0, a0: 13.2, a1: 20.2, th: 0.12, ops: [
    { a: 15.3, b: 16.2, sill: FF, head: FF + 2.1, kind: 'door' },
    { a: 17.0, b: 17.8, sill: FF, head: FF + 2.1, kind: 'door' },
  ] }));
  addDoor({ type: 'swing', axis: 'z', c: 5.0, a0: 15.3, a1: 16.2, h: 2.1, hinge: 'a0', dir: 1, level: 1, g: ff, name: 'Bedroom 2 door', yOff: FF });
  addDoor({ type: 'swing', axis: 'z', c: 5.0, a0: 17.0, a1: 17.8, h: 2.1, hinge: 'a1', dir: 1, level: 1, g: ff, name: 'Bedroom 1 door', yOff: FF });
  // bath 2
  wall(o2({ axis: 'x', c: 17.9, a0: 5.0, a1: 7.05, th: 0.12, ops: [{ a: 6.1, b: 6.9, sill: FF, head: FF + 2.1, kind: 'door' }] }));
  addDoor({ type: 'swing', axis: 'x', c: 17.9, a0: 6.1, a1: 6.9, h: 2.1, hinge: 'a1', dir: 1, level: 1, g: ff, name: 'Bath door', yOff: FF });

  // facade blocks and roof
  box(roof, 1.85, 3.3, 7.2, 20.4, C2, C2 + 0.3, M.roofDark, { uv: 2 });
  box(roof, 1.9, 3.35, 7.0, 20.35, C2 + 0.3, C2 + 0.34, M.roofSheet, { uv: 1 });
  box(roof, 1.85, 3.3, 7.2, 3.5, C2 + 0.3, C2 + 0.7, M.roofDark, { uv: 2 });
  box(roof, 7.0, 3.3, 7.15, 20.4, C2 + 0.3, 6.6, M.firewall, { uv: 2 });
  // door-heights of upper walls in 2F columns
  [4.7, 10.5, 13.2, 20.2].forEach((z) => box(ff, 1.94, z - 0.17, 2.14, z + 0.17, FF, C2, M.plaster));
  box(ff, 4.83, 10.4, 5.0, 10.6, FF, C2, M.plaster);

  // tubular canopy over the front carport with track lights
  {
    const cy = 2.62;
    [0.5, 3.5, 6.5].forEach((x) => box(site, x - 0.04, 0.0, x + 0.04, 3.6, cy, cy + 0.08, M.metal, { uv: 1 }));
    [0.3, 1.4, 2.5, 3.5].forEach((z) => box(site, 0.0, z - 0.04, 7.0, z + 0.04, cy, cy + 0.08, M.metal, { uv: 1 }));
    box(site, 0.05, 0.05, 0.13, 0.13, 0, cy, M.metal, { uv: 1 });
    box(site, 6.85, 0.05, 6.93, 0.13, 0, cy, M.metal, { uv: 1 });
    [[1.2, 0.8], [3.5, 0.8], [5.8, 0.8], [1.2, 2.6], [3.5, 2.6], [5.8, 2.6]].forEach((p) => {
      cyl(site, p[0], p[1], cy - 0.12, cy, 0.04, M.metal, 10);
      fixture(site, 'disc', p[0], cy - 0.12, p[1], 'warm', { r: 0.035 });
    });
  }

  // ============ ROOMS (HUD names + minimap) ============
  const R = room;
  R('Staircase', ST.x0, ST.z0, ST.x1, ST.z1, 'S');
  R('Balcony', 2.04, 3.6, 4.9, 4.7, 1);
  R('Master T&B', 4.9, 4.7, 7.05, 7.45, 1);
  R('Walk-in Closet', 5.45, 7.55, 7.05, 10.5, 1);
  R('Master Bedroom', 2.04, 4.7, 5.45, 10.5, 1);
  R('Double-height Void', 2.04, 10.5, 5.0, 13.1, 1);
  R('Bedroom 2', 2.04, 13.1, 5.0, 16.85, 1);
  R('Bedroom 1', 2.04, 16.85, 5.0, 20.2, 1);
  R('Bath', 5.0, 17.9, 7.05, 20.2, 1);
  R('Upstairs Hallway', 5.0, 10.5, 7.05, 17.9, 1);
  R('Carport', 0, 0, 7.05, 6.0, 0);
  R('Garden', 0, 6.0, 2.04, 18.5, 0);
  R('Rear Yard', 0, 18.5, 4.46, 21.6, 0);
  R('Foyer', 4.8, 6.0, 7.05, 9.3, 0);
  R('Living Area', 2.04, 6.0, 4.8, 9.3, 0);
  R('Powder Room', 4.46, 17.5, 5.45, 18.5, 0);
  R('Common T&B', 5.45, 17.5, 7.05, 18.5, 0);
  R('Laundry', 4.05, 18.5, 5.4, 20.2, 0);
  R('Maid T&B', 5.4, 18.5, 7.05, 20.2, 0);
  R("Maid's Room", 4.46, 20.2, 7.05, 21.6, 0);
  R('Kitchen', 2.04, 13.8, 7.05, 17.5, 0);
  R('Dining', 2.04, 9.3, 5.95, 13.8, 0);
  
  R('Street', -80, -30, 90, 0, 0);

  // jump-to places: name, x, z, level, yaw (rad, 0 = facing into the lot)
  H.places = [
    ['Street', 3.5, -4.2, 0, 0],
    ['Carport', 3.5, 1.5, 0, 0],
    ['Foyer', 6.2, 6.7, 0, Math.PI],
    ['Living Area', 4.2, 7.0, 0, Math.PI * 0.5],
    ['Dining', 4.9, 9.9, 0, 0.35],
    ['Kitchen', 3.0, 14.8, 0, 0.5],
    ['Garden', 1.4, 7.5, 0, 0],
    ['Hallway', 5.9, 16.6, 1, 0],
    ['Void', 4.5, 11.8, 1, Math.PI * 0.5],
    ['Master Bedroom', 4.7, 6.2, 1, Math.PI * 0.5],
    ['Balcony', 3.4, 4.1, 1, Math.PI],
    ['Bedroom 1', 4.2, 18.8, 1, Math.PI],
  ];
})();
