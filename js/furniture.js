'use strict';
/* Fit-out: kitchen from the engineer's kitchen drawings (base/upper cabinet plans, island at +850 mm),
   master closet from the cabinetry sheet (2100 x 2300 x 600 mm), everything else is placeholder furniture. */
(function () {
  const THREE = window.THREE;
  const { G, M, box, cyl, sphere } = H;
  const gf = G.gf, ff = G.ff, site = G.site;
  const FF = H.FF;
  const B = (g, x0, z0, x1, z1, y0, y1, mat) => box(g, x0, z0, x1, z1, y0, y1, mat, { uv: 1 });

  // ---------- small builders ----------
  function plant(g, x, z, h, y0) {
    y0 = y0 || 0;
    cyl(g, x, z, y0, y0 + 0.28, 0.17, M.pot, 14, { r1: 0.13 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283;
      const s = sphere(g, x + Math.cos(a) * 0.09, y0 + 0.3 + h * 0.5 + (i % 2) * 0.1, z + Math.sin(a) * 0.09, 0.14 + (i % 3) * 0.03, M.leaf, 1.5);
    }
    cyl(g, x, z, y0 + 0.28, y0 + 0.3 + h * 0.6, 0.015, M.trunk, 6);
  }
  H.plant = plant;
  function bonsai(g, x, z, y0) {
    B(g, x - 0.18, z - 0.18, x + 0.18, z + 0.18, y0, y0 + 0.05, M.charcoal);
    cyl(g, x, z, y0 + 0.05, y0 + 0.4, 0.025, M.trunk, 6);
    sphere(g, x, y0 + 0.5, z, 0.18, M.leaf, 0.7);
    sphere(g, x + 0.12, y0 + 0.42, z + 0.05, 0.11, M.leaf, 0.7);
  }
  function chair(g, x, z, y0, rot, mat) {
    const grp = new THREE.Group();
    const add = (x0, z0, x1, z1, ya, yb, m) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), yb - ya, Math.abs(z1 - z0)), m);
      b.position.set((x0 + x1) / 2, (ya + yb) / 2, -(z0 + z1) / 2);
      b.castShadow = true;
      b.receiveShadow = true;
      grp.add(b);
    };
    add(-0.2, -0.2, 0.2, 0.2, 0.43, 0.48, mat || M.oatmeal);
    add(-0.2, 0.17, 0.2, 0.21, 0.48, 0.88, mat || M.oatmeal);
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach((p) => add(p[0] - 0.015, p[1] - 0.015, p[0] + 0.015, p[1] + 0.015, 0, 0.43, M.metal));
    grp.position.set(x, y0, -z);
    grp.rotation.y = rot || 0;
    g.add(grp);
  }
  function stool(g, x, z, y0) {
    cyl(g, x, z, y0 + 0.62, y0 + 0.67, 0.17, M.charcoal, 16);
    cyl(g, x, z, y0, y0 + 0.62, 0.02, M.metal, 8);
    cyl(g, x, z, y0, y0 + 0.02, 0.15, M.metal, 14);
  }
  function table(g, x0, z0, x1, z1, y0, h, mat) {
    B(g, x0, z0, x1, z1, y0 + h - 0.05, y0 + h, mat || M.oak);
    const l = 0.06;
    [[x0 + 0.05, z0 + 0.05], [x1 - 0.05 - l, z0 + 0.05], [x0 + 0.05, z1 - 0.05 - l], [x1 - 0.05 - l, z1 - 0.05 - l]].forEach((p) => B(g, p[0], p[1], p[0] + l, p[1] + l, y0, y0 + h - 0.05, M.metal));
  }
  function bed(g, x0, z0, x1, z1, y0, headSide) {
    // headSide: 'w' | 'n' (z+) | 's' (z-)
    B(g, x0, z0, x1, z1, y0 + 0.1, y0 + 0.38, M.walnut);
    B(g, x0 + 0.03, z0 + 0.03, x1 - 0.03, z1 - 0.03, y0 + 0.38, y0 + 0.58, M.linen);
    // blanket on lower two thirds
    if (headSide === 'w') {
      const m = x0 + (x1 - x0) * 0.4;
      B(g, m, z0 + 0.02, x1 - 0.02, z1 - 0.02, y0 + 0.58, y0 + 0.62, M.sage);
      B(g, x0, z0, x0 + 0.1, z1, y0 + 0.1, y0 + 1.15, M.walnut);
      B(g, x0 + 0.1, z0 + 0.1, x0 + 0.5, z0 + (z1 - z0) / 2 - 0.05, y0 + 0.58, y0 + 0.7, M.white);
      B(g, x0 + 0.1, z0 + (z1 - z0) / 2 + 0.05, x0 + 0.5, z1 - 0.1, y0 + 0.58, y0 + 0.7, M.white);
    } else {
      const s = headSide === 'n' ? 1 : -1;
      const head = s > 0 ? z1 : z0;
      const mid = head - s * (Math.abs(z1 - z0) * 0.6);
      B(g, x0 + 0.02, Math.min(mid, head - s * Math.abs(z1 - z0)), x1 - 0.02, Math.max(mid, head - s * Math.abs(z1 - z0)), y0 + 0.58, y0 + 0.62, M.sage);
      B(g, x0, s > 0 ? z1 - 0.1 : z0, x1, s > 0 ? z1 : z0 + 0.1, y0 + 0.1, y0 + 1.1, M.walnut);
      const hz0 = s > 0 ? z1 - 0.5 : z0 + 0.1, hz1 = s > 0 ? z1 - 0.1 : z0 + 0.5;
      const cx = (x0 + x1) / 2;
      B(g, x0 + 0.1, hz0, cx - 0.05, hz1, y0 + 0.58, y0 + 0.7, M.white);
      B(g, cx + 0.05, hz0, x1 - 0.1, hz1, y0 + 0.58, y0 + 0.7, M.white);
    }
  }
  function nightstand(g, x0, z0, x1, z1, y0, lampOn) {
    B(g, x0, z0, x1, z1, y0, y0 + 0.5, M.oak);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    cyl(g, cx, cz, y0 + 0.5, y0 + 0.78, 0.015, M.metal, 6);
    cyl(g, cx, cz, y0 + 0.68, y0 + 0.88, 0.1, M.linen, 12, { r1: 0.07 });
  }
  function wc(g, x, z, y0, rot) {
    const grp = new THREE.Group();
    const add = (sx, sy, sz, px, py, pz, m) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m || M.porcelain);
      b.position.set(px, py, pz);
      b.castShadow = true;
      grp.add(b);
    };
    add(0.36, 0.4, 0.5, 0, 0.2, -0.05);
    add(0.38, 0.4, 0.16, 0, 0.6, 0.22);
    grp.position.set(x, y0, -z);
    grp.rotation.y = rot || 0;
    g.add(grp);
  }
  function lav(g, x, z, y0, rot) {
    const grp = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.42), M.porcelain);
    m.position.set(0, y0 + 0.82, 0);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.12), M.porcelain);
    p.position.set(0, y0 + 0.4, -0.1);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), M.steel);
    t.position.set(0, y0 + 0.97, 0.15);
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.02), M.mirror);
    mir.position.set(0, y0 + 1.5, 0.2);
    grp.add(m, p, t, mir);
    grp.position.set(x, 0, -z);
    grp.rotation.y = rot || 0;
    g.add(grp);
  }
  function shower(g, x0, z0, x1, z1, y0, axis) {
    B(g, x0, z0, x1, z1, y0, y0 + 0.02, M.stoneTile);
    H.glassPane(g, axis, axis === 'x' ? z1 : x1, axis === 'x' ? x0 : z0, axis === 'x' ? x1 : z1, y0, y0 + 1.9, {});
    cyl(g, (x0 + x1) / 2, (z0 + z1) / 2, y0 + 2.0, y0 + 2.04, 0.1, M.steel, 12);
  }

  // =================== GROUND FLOOR ===================
  // Living area: L-shaped sofa hugging the window wall and front wall
  B(gf, 2.1, 6.45, 3.05, 8.65, 0.08, 0.45, M.linen);
  B(gf, 2.1, 6.45, 2.38, 8.65, 0.45, 0.9, M.linen);
  B(gf, 3.05, 6.2, 4.7, 7.0, 0.08, 0.45, M.linen);
  B(gf, 3.05, 6.2, 4.7, 6.45, 0.45, 0.9, M.linen);
  B(gf, 2.38, 6.5, 3.0, 8.6, 0.45, 0.55, M.oatmeal);
  B(gf, 3.1, 6.5, 4.65, 6.95, 0.45, 0.55, M.oatmeal);
  B(gf, 2.5, 6.8, 2.9, 7.3, 0.55, 0.85, M.terracotta);
  B(gf, 3.3, 7.45, 4.15, 8.25, 0.0, 0.36, M.oak);
  B(gf, 2.9, 7.2, 4.6, 8.85, 0.0, 0.02, M.rug);
  plant(gf, 4.45, 8.85, 0.9);
  cyl(gf, 2.3, 8.95, 0, 1.5, 0.015, M.metal, 6);
  cyl(gf, 2.3, 8.95, 1.35, 1.6, 0.14, M.linen, 14, { r1: 0.1 });

  // Foyer: tall cabinet (cabinetries: foyer), bench, bonsai
  B(gf, 4.85, 6.2, 5.45, 8.4, 0, 2.4, M.oak);
  for (let i = 1; i < 4; i++) B(gf, 4.85, 6.2 + i * 0.55, 5.46, 6.21 + i * 0.55, 0.05, 2.35, M.cabinetDark);
  B(gf, 5.5, 8.0, 5.7, 8.1, 0.9, 1.0, M.steel);
  B(gf, 6.72, 6.9, 7.03, 8.0, 0.0, 0.42, M.oak);
  B(gf, 6.72, 6.9, 7.03, 8.0, 0.42, 0.5, M.oatmeal);
  bonsai(gf, 6.88, 6.4, 0);

  // ---------- KITCHEN (z 13.8 to 17.5) and DINING, the former multi-purpose area (z 9.3 to 13.8) ----------
  const CH = 0.85;
  // north run on the rear wall: fridge, base cabinets with sink
  B(gf, 4.5, 16.9, 5.1, 17.5, 0.02, 1.85, M.charcoal);
  B(gf, 4.5, 16.88, 5.1, 16.9, 0.05, 1.82, M.black);
  B(gf, 5.1, 16.9, 6.45, 17.5, 0.1, CH - 0.04, M.cabinet);
  B(gf, 5.1, 16.9, 6.45, 17.5, 0, 0.1, M.metal);
  for (let k = 0; k < 3; k++) B(gf, 5.12 + k * 0.44, 16.88, 5.52 + k * 0.44, 16.9, 0.13, 0.78, M.oak);
  B(gf, 6.45, 16.0, 7.03, 16.9, 0.1, CH - 0.04, M.cabinet);
  B(gf, 6.45, 16.0, 7.03, 16.9, 0, 0.1, M.metal);
  for (let k = 0; k < 2; k++) B(gf, 6.43, 16.05 + k * 0.43, 6.45, 16.45 + k * 0.43, 0.13, 0.78, M.oak);
  B(gf, 5.1, 16.9, 7.03, 17.5, CH - 0.04, CH, M.counter);
  B(gf, 6.4, 16.0, 7.03, 16.9, CH - 0.04, CH, M.counter);
  B(gf, 5.35, 17.05, 6.15, 17.4, CH - 0.02, CH + 0.005, M.steel);
  cyl(gf, 5.75, 17.45, CH, CH + 0.3, 0.014, M.steel, 8);
  // cooktop and hood on the east wall
  B(gf, 6.55, 16.15, 6.95, 16.8, CH, CH + 0.015, M.black);
  [[6.65, 16.35], [6.85, 16.35], [6.65, 16.6], [6.85, 16.6]].forEach((p) => cyl(gf, p[0], p[1], CH + 0.015, CH + 0.025, 0.055, M.metal, 14));
  B(gf, 6.6, 16.0, 7.03, 16.95, 1.95, 2.0, M.metalLight);
  B(gf, 6.8, 16.3, 7.03, 16.65, 2.0, 2.7, M.metalLight);
  // upper cabinets over the sink run
  B(gf, 5.1, 17.15, 6.4, 17.5, 1.45, 2.2, M.cabinet);
  B(gf, 5.12, 17.13, 6.38, 17.15, 1.47, 2.18, M.oak);
  // bar counter between kitchen and dining, top at +850 mm, two stools on the dining side
  B(gf, 3.5, 13.8, 5.95, 14.4, 0.08, 0.81, M.cabinet);
  B(gf, 3.5, 13.8, 5.95, 14.4, 0, 0.08, M.metal);
  B(gf, 3.45, 13.75, 5.95, 14.45, 0.81, 0.85, M.counter);
  B(gf, 3.5, 13.78, 5.95, 13.8, 0.14, 0.78, M.oak);
  [4.1, 4.85].forEach((x) => stool(gf, x, 13.45, 0));
  // dining table with ten chairs
  table(gf, 3.55, 10.45, 4.45, 13.0, 0, 0.75, M.oak);
  [10.75, 11.25, 11.75, 12.25, 12.75].forEach((z) => {
    chair(gf, 3.2, z, 0, -Math.PI / 2, M.slate);
    chair(gf, 4.8, z, 0, Math.PI / 2, M.slate);
  });
  B(gf, 3.85, 11.5, 4.15, 11.9, 0.75, 0.9, M.pot);
  B(gf, 2.3, 17.9, 4.4, 18.43, 0, 0.8, M.oak); // sideboard by the rear door
  bonsai(gf, 4.0, 18.17, 0.8);
  plant(gf, 2.35, 13.3, 1.1);

  // Powder room, common T&B
  wc(gf, 4.78, 18.0, 0, Math.PI / 2);
  lav(gf, 5.2, 18.35, 0, Math.PI);
  wc(gf, 6.85, 18.0, 0, -Math.PI / 2);
  lav(gf, 5.7, 18.4, 0, Math.PI);
  shower(gf, 6.2, 17.65, 7.0, 18.45, 0.006, 'x');
  // Laundry, maid
  B(gf, 4.6, 18.6, 5.3, 19.2, 0, 0.85, M.white);
  B(gf, 4.6, 19.25, 5.3, 19.85, 0, 0.85, M.white);
  cyl(gf, 4.95, 18.6, 0.4, 0.45, 0.2, M.metalLight, 14);
  B(gf, 5.6, 18.6, 6.4, 19.2, 0, 0.1, M.stoneTile);
  wc(gf, 6.85, 19.5, 0, -Math.PI / 2);
  lav(gf, 6.2, 18.55, 0, Math.PI);
  bed(gf, 5.05, 20.55, 6.95, 21.5, 0, 'w');

  // Rear yard and garden planting
  [7.3, 10.9, 14.5, 17.5].forEach((z, i) => {
    cyl(gf, 0.45, z, 0, 3.4, 0.07, M.trunk, 8, { r1: 0.05 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + i;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.2), new THREE.MeshStandardMaterial({ map: H.T.frond, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 1 }));
      m.position.set(0.45 + Math.cos(a) * 0.55, 3.2, -(z + Math.sin(a) * 0.55));
      m.rotation.set(0, -a + Math.PI / 2, 0);
      m.rotateX(-0.9);
      m.castShadow = true;
      gf.add(m);
    }
  });
  // stepping stones and a few shrubs
  for (let z = 7; z < 18; z += 1.5) B(site, 1.1, z, 1.7, z + 0.7, 0.0, 0.03, M.concrete);
  [[0.4, 19.4], [1.2, 20.9], [3.6, 21.1], [2.4, 19.2]].forEach((p) => plant(site, p[0], p[1], 0.9));
  B(site, 0.1, 19.8, 2.9, 20.3, 0, 0.45, M.oak);
  B(site, 0.1, 19.7, 2.9, 20.4, 0.45, 0.5, M.oatmeal);
  // carport: two cars (simple), plants at gate
  function car(x, z, col) {
    const body = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.7 });
    B(site, x - 0.9, z - 2.3, x + 0.9, z + 2.3, 0.28, 0.85, body);
    B(site, x - 0.78, z - 0.9, x + 0.78, z + 1.2, 0.85, 1.38, body);
    B(site, x - 0.74, z - 0.85, x + 0.74, z + 1.15, 0.9, 1.34, M.glass);
    [[-0.78, -1.4], [0.78, -1.4], [-0.78, 1.4], [0.78, 1.4]].forEach((w) => {
      const wheel = cyl(site, x + w[0], z + w[1], 0.0, 0.62, 0.31, M.black, 18);
      wheel.rotation.z = Math.PI / 2;
      wheel.scale.set(0.5, 1, 1);
      wheel.position.y = 0.31;
      wheel.scale.set(1, 0.5, 1);
    });
  }
  // wheels simplified: cylinders lying along X
  function car2(x, z, col) {
    const body = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.7 });
    B(site, x - 0.9, z - 2.3, x + 0.9, z + 2.3, 0.3, 0.88, body);
    B(site, x - 0.8, z - 1.0, x + 0.8, z + 1.1, 0.88, 1.4, body);
    B(site, x - 0.76, z - 0.95, x + 0.76, z + 1.05, 0.92, 1.36, M.glass);
    [[-0.82, -1.5], [0.82, -1.5], [-0.82, 1.5], [0.82, 1.5]].forEach((w) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16), M.black);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(x + w[0], 0.32, -(z + w[1]));
      wh.castShadow = true;
      site.add(wh);
    });
  }
  car2(1.1, 3.4, 0x2d3036);
  car2(4.4, 3.2, 0xe6e6e3);

  // =================== SECOND FLOOR ===================
  // Master bedroom
  bed(ff, 2.2, 7.6, 4.15, 9.55, FF, 'w');
  nightstand(ff, 2.2, 7.1, 2.6, 7.55, FF);
  nightstand(ff, 2.2, 9.6, 2.6, 10.05, FF);
  B(ff, 4.2, 7.9, 4.6, 9.3, FF + 0.0, FF + 0.42, M.oatmeal); // bench at foot
  B(ff, 2.5, 7.35, 4.9, 9.8, FF, FF + 0.02, M.rug);
  // seating area by the balcony door
  B(ff, 2.25, 5.2, 3.15, 6.55, FF + 0.08, FF + 0.45, M.linen);
  B(ff, 2.25, 5.2, 2.5, 6.55, FF + 0.45, FF + 0.85, M.linen);
  B(ff, 3.5, 5.4, 4.0, 5.9, FF, FF + 0.4, M.oak);
  plant(ff, 4.6, 5.3, 1.1, FF);
  // walk-in closet: cabinetry sheet, 2100 x 2300 x 600, long hang + shelves + drawers
  B(ff, 6.45, 8.1, 7.03, 10.2, FF, FF + 2.3, M.cabinet);
  for (let i = 0; i < 4; i++) B(ff, 6.43, 8.1 + i * 0.525, 6.45, 8.1 + (i + 1) * 0.525 - 0.02, FF + 0.05, FF + 2.25, i % 2 ? M.oak : M.cabinet);
  B(ff, 6.43, 9.1, 6.45, 9.12, FF + 0.8, FF + 0.9, M.steel);
  B(ff, 6.45, 7.6, 7.03, 8.05, FF, FF + 0.8, M.cabinet); // vanity (open, mirror + strip light)
  B(ff, 6.9, 7.6, 7.03, 8.05, FF + 0.8, FF + 2.0, M.mirror);
  // master T&B
  wc(ff, 6.8, 5.2, FF, -Math.PI / 2);
  lav(ff, 5.6, 4.85, FF, 0);
  shower(ff, 6.05, 4.9, 7.0, 5.9, FF + 0.006, 'x');
  B(ff, 5.1, 6.3, 5.5, 6.9, FF, FF + 0.5, M.oak);
  // hallway
  B(ff, 5.15, 15.2, 5.6, 16.4, FF, FF + 0.8, M.oak);
  B(ff, 5.18, 15.4, 5.55, 15.7, FF + 0.8, FF + 1.1, M.pot);
  // bedroom 2
  bed(ff, 3.15, 13.35, 4.75, 15.35, FF, 's');
  nightstand(ff, 2.7, 13.35, 3.1, 13.8, FF);
  nightstand(ff, 4.8, 13.35, 4.95, 13.8, FF);
  table(ff, 2.1, 14.4, 2.7, 15.6, FF, 0.75, M.oak);
  chair(ff, 2.95, 15.0, FF, Math.PI / 2, M.charcoal);
  B(ff, 2.1, 16.2, 4.3, 16.8, FF, FF + 2.3, M.cabinet); // wardrobe
  for (let i = 0; i < 4; i++) B(ff, 2.1 + i * 0.55, 16.18, 2.1 + (i + 1) * 0.55 - 0.02, 16.2, FF + 0.05, FF + 2.25, i % 2 ? M.oak : M.cabinet);
  // bedroom 1
  bed(ff, 3.35, 18.15, 4.95, 20.15, FF, 'n');
  nightstand(ff, 2.9, 19.7, 3.3, 20.15, FF);
  nightstand(ff, 4.99, 19.7, 5.0, 20.15, FF);
  table(ff, 2.1, 17.9, 2.7, 19.1, FF, 0.75, M.oak);
  chair(ff, 2.95, 18.5, FF, Math.PI / 2, M.charcoal);
  B(ff, 2.1, 16.9, 4.3, 17.5, FF, FF + 2.3, M.cabinet);
  for (let i = 0; i < 4; i++) B(ff, 2.1 + i * 0.55, 17.5, 2.1 + (i + 1) * 0.55 - 0.02, 17.52, FF + 0.05, FF + 2.25, i % 2 ? M.oak : M.cabinet);
  // bath 2
  wc(ff, 6.8, 18.5, FF, -Math.PI / 2);
  lav(ff, 5.5, 20.1, FF, Math.PI);
  shower(ff, 6.05, 19.2, 7.0, 20.15, FF + 0.006, 'x');
  // balcony planter
  B(ff, 2.1, 3.7, 2.4, 4.6, FF, FF + 0.45, M.charcoal);
  plant(ff, 2.25, 4.15, 0.8, FF + 0.4);

  // street, neighbours, trees (context only)
  const nb = new THREE.Group();
  H.nb = nb;
  H.scene.add(nb);
  function house(x0, z0, x1, z1, h, mat) {
    B(nb, x0, z0, x1, z1, 0, h, mat);
    B(nb, x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1, h, h + 0.25, M.roofDark);
    const nx = Math.max(1, Math.floor((x1 - x0) / 1.6));
    for (let i = 0; i < nx; i++) {
      const wx = x0 + 0.5 + i * ((x1 - x0 - 1) / Math.max(1, nx - 1 || 1));
    }
  }
  house(-8.5, 0.5, -0.3, 10.5, 6.4, M.neighbor);
  house(-8.5, 11.5, -0.3, 21.0, 5.6, M.neighbor2);
  house(7.3, 0.5, 15.0, 10.5, 6.0, M.neighbor2);
  house(7.3, 11.5, 15.0, 21.0, 6.4, M.neighbor);
  house(-6, -26, 3, -17, 5.8, M.neighbor);
  house(5, -27, 14, -17, 6.2, M.neighbor2);
  house(-17, -26, -8, -17, 5.6, M.neighbor2);
  house(16, -27, 25, -17, 6.0, M.neighbor);
  function tree(x, z, s) {
    cyl(site, x, z, 0, 3.2 * s, 0.18 * s, M.trunk, 8, { r1: 0.12 * s });
    sphere(site, x, 4.2 * s, z, 1.7 * s, M.leaf, 0.9);
    sphere(site, x + 0.9 * s, 3.6 * s, z + 0.4 * s, 1.2 * s, M.leaf, 0.9);
    sphere(site, x - 0.8 * s, 3.8 * s, z - 0.3 * s, 1.3 * s, M.leaf, 0.9);
  }
  [[-3, -2.8], [11, -2.8], [-12, -2.8], [18, -2.8], [-4.5, 22.5], [9, 24], [-6, -12], [12, -12.5]].forEach((p) => tree(p[0], p[1], 1.1));
})();
