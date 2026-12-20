'use strict';
/* Core helpers: scene, textures, materials, wall builder, doors, collision registry.
   Plan coordinates: x runs west to east (grid A to D), z runs from the street (0) into the lot.
   World coordinates: X = x, Y = up, Z = -z. */
(function () {
  const THREE = window.THREE;
  const H = (window.H = {});
  H.scene = new THREE.Scene();
  H.G = { site: new THREE.Group(), gf: new THREE.Group(), ff: new THREE.Group(), roof: new THREE.Group() };
  Object.values(H.G).forEach((g) => H.scene.add(g));
  H.colliders = [];
  H.doors = [];
  H.rooms = [];
  H.sources = [];
  H.fxMats = [];
  H.clickables = [];

  // dimensions (m)
  H.GF_H = 2.7; // ground floor ceiling
  H.FF = 3.0; // second floor finished level
  H.CEIL2 = 5.8; // second floor ceiling
  H.STAIR = { x0: 5.95, x1: 7.05, z0: 9.3, z1: 14.3 };

  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  H.rng = rng;

  function mk(w, h, draw, aniso) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso || 4;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function blotches(g, w, h, r, n, rgb, a, minR, maxR) {
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, rad = minR + r() * (maxR - minR);
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(${rgb},${a})`);
      gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }
  function speckle(g, w, h, r, n, dark, light, amp) {
    for (let i = 0; i < n; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(${dark},${(r() * amp).toFixed(3)})` : `rgba(${light},${(r() * amp).toFixed(3)})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  }

  const T = (H.T = {});
  T.plaster = mk(256, 256, (g, w, h) => {
    const r = rng(1);
    g.fillStyle = '#ece7dd';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 16, '130,112,92', 0.05, 30, 90);
    speckle(g, w, h, r, 2600, '90,80,70', '255,255,255', 0.07);
  });
  T.grayPaint = mk(256, 256, (g, w, h) => {
    const r = rng(2);
    g.fillStyle = '#8f9192';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 14, '40,40,44', 0.06, 30, 90);
    speckle(g, w, h, r, 2200, '40,40,44', '255,255,255', 0.06);
  });
  T.concrete = mk(512, 512, (g, w, h) => {
    const r = rng(3);
    g.fillStyle = '#a9a59d';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 40, '70,66,60', 0.07, 40, 150);
    blotches(g, w, h, r, 30, '255,252,244', 0.06, 40, 130);
    speckle(g, w, h, r, 4000, '50,48,44', '255,255,255', 0.08);
  });
  T.woodTile = mk(
    512,
    512,
    (g, w, h) => {
      const r = rng(4);
      const base = ['#b48a5e', '#a9805a', '#bf9468', '#b08760'];
      for (let ty = 0; ty < 2; ty++)
        for (let tx = 0; tx < 2; tx++) {
          const x0 = tx * 256, y0 = ty * 256;
          g.fillStyle = base[ty * 2 + tx];
          g.fillRect(x0, y0, 256, 256);
          for (let i = 0; i < 70; i++) {
            const y = y0 + r() * 256;
            g.strokeStyle = `rgba(${r() < 0.5 ? '70,44,24' : '230,200,160'},${(0.05 + r() * 0.12).toFixed(3)})`;
            g.lineWidth = 0.6 + r() * 1.6;
            g.beginPath();
            g.moveTo(x0, y);
            g.bezierCurveTo(x0 + 80, y + (r() - 0.5) * 8, x0 + 170, y + (r() - 0.5) * 8, x0 + 256, y + (r() - 0.5) * 6);
            g.stroke();
          }
          g.strokeStyle = 'rgba(40,28,20,0.55)';
          g.lineWidth = 3;
          g.strokeRect(x0 + 1.5, y0 + 1.5, 253, 253);
        }
    },
    8
  );
  T.stoneTile = mk(512, 512, (g, w, h) => {
    const r = rng(5);
    const base = ['#c3bfb7', '#bdb9b1', '#c8c4bc', '#bab6ae'];
    for (let ty = 0; ty < 2; ty++)
      for (let tx = 0; tx < 2; tx++) {
        const x0 = tx * 256, y0 = ty * 256;
        g.fillStyle = base[ty * 2 + tx];
        g.fillRect(x0, y0, 256, 256);
        for (let i = 0; i < 900; i++) {
          g.fillStyle = r() < 0.5 ? 'rgba(60,56,50,0.08)' : 'rgba(255,255,255,0.1)';
          g.fillRect(x0 + r() * 256, y0 + r() * 256, 1 + r() * 2, 1 + r() * 2);
        }
        g.strokeStyle = 'rgba(80,76,70,0.7)';
        g.lineWidth = 3;
        g.strokeRect(x0 + 1.5, y0 + 1.5, 253, 253);
      }
  });
  T.grass = mk(256, 256, (g, w, h) => {
    const r = rng(6);
    g.fillStyle = '#5f8046';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 40, '30,60,20', 0.18, 10, 50);
    blotches(g, w, h, r, 40, '140,170,80', 0.12, 10, 40);
    speckle(g, w, h, r, 3000, '20,50,15', '170,200,110', 0.25);
  });
  T.pavers = mk(256, 256, (g, w, h) => {
    const r = rng(7);
    g.fillStyle = '#5a7a42';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 1500, '20,50,15', '150,180,90', 0.25);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        g.fillStyle = ['#a3a19c', '#9a9893', '#a8a6a1', '#9d9b96'][(i + j * 2) % 4];
        g.fillRect(i * 128 + 10, j * 128 + 10, 108, 108);
        speckle(g, 128, 128, r, 0, '0,0,0', '255,255,255', 0.1);
      }
  });
  T.asphalt = mk(256, 256, (g, w, h) => {
    const r = rng(8);
    g.fillStyle = '#3d3f43';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 4000, '10,10,12', '150,150,150', 0.18);
  });
  T.corrugated = mk(128, 128, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#585c60' : '#6b7074';
      g.fillRect(i * 16, 0, 16, h);
    }
  });
  T.tanguile = mk(256, 256, (g, w, h) => {
    const r = rng(9);
    g.fillStyle = '#7d4b2d';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = r() * w;
      g.strokeStyle = `rgba(${r() < 0.5 ? '40,20,10' : '200,140,90'},${(0.08 + r() * 0.14).toFixed(3)})`;
      g.lineWidth = 0.8 + r() * 2;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + (r() - 0.5) * 20, 80, x + (r() - 0.5) * 20, 170, x + (r() - 0.5) * 8, h);
      g.stroke();
    }
  });
  T.oak = mk(256, 256, (g, w, h) => {
    const r = rng(10);
    g.fillStyle = '#c4a47c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      const x = r() * w;
      g.strokeStyle = `rgba(${r() < 0.5 ? '90,60,30' : '240,220,180'},${(0.06 + r() * 0.1).toFixed(3)})`;
      g.lineWidth = 0.6 + r() * 1.6;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + (r() - 0.5) * 14, 80, x + (r() - 0.5) * 14, 170, x + (r() - 0.5) * 6, h);
      g.stroke();
    }
  });
  T.blocks = mk(256, 256, (g, w, h) => {
    g.fillStyle = '#2a2a2c';
    g.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        const x = i * 64, y = j * 64;
        g.fillStyle = '#efece6';
        g.fillRect(x + 2, y + 2, 60, 60);
        g.fillStyle = '#2a2a2c';
        g.beginPath();
        g.arc(x + 32, y + 32, 20, 0, 7);
        g.fill();
        g.fillStyle = '#efece6';
        g.beginPath();
        g.arc(x + 32, y + 32, 9, 0, 7);
        g.fill();
        g.fillStyle = '#2a2a2c';
        [[8, 8], [56, 8], [8, 56], [56, 56]].forEach((p) => {
          g.beginPath();
          g.arc(x + p[0], y + p[1], 5, 0, 7);
          g.fill();
        });
      }
  });
  T.frond = (function () {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 512;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 512);
    g.strokeStyle = '#4c6a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(64, 512);
    g.quadraticCurveTo(66, 260, 64, 6);
    g.stroke();
    for (let i = 0; i < 46; i++) {
      const y = 500 - i * 10.5, len = 56 * Math.sin((i / 46) * Math.PI * 0.9 + 0.25) + 8;
      g.strokeStyle = i % 2 ? '#5c8233' : '#6f9440';
      g.lineWidth = 2.4;
      [-1, 1].forEach((s) => {
        g.beginPath();
        g.moveTo(64, y);
        g.quadraticCurveTo(64 + s * len * 0.6, y - 10, 64 + s * len, y + 14 + i * 0.25);
        g.stroke();
      });
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  })();

  // Materials
  const S = THREE.MeshStandardMaterial;
  const M = (H.M = {});
  M.plaster = new S({ map: T.plaster, roughness: 0.96, metalness: 0 });
  M.plasterWarm = new S({ map: T.plaster, color: 0xf0e4d0, roughness: 0.96 });
  M.firewall = new S({ map: T.grayPaint, roughness: 0.95 });
  M.concrete = new S({ map: T.concrete, roughness: 0.35, metalness: 0.02 });
  M.woodTile = new S({ map: T.woodTile, roughness: 0.55 });
  M.stoneTile = new S({ map: T.stoneTile, roughness: 0.45 });
  M.grass = new S({ map: T.grass, roughness: 1 });
  M.pavers = new S({ map: T.pavers, roughness: 0.95 });
  M.asphalt = new S({ map: T.asphalt, roughness: 0.95 });
  M.ceiling = new S({ color: 0xf4f1ea, roughness: 1 });
  M.roofDark = new S({ color: 0x2b2d30, roughness: 0.6, metalness: 0.3 });
  M.roofSheet = new S({ map: T.corrugated, roughness: 0.5, metalness: 0.5 });
  M.metal = new S({ color: 0x232426, roughness: 0.45, metalness: 0.7 });
  M.metalLight = new S({ color: 0x9a9da1, roughness: 0.35, metalness: 0.8 });
  M.steel = new S({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.9 });
  M.tanguile = new S({ map: T.tanguile, roughness: 0.6 });
  M.oak = new S({ map: T.oak, roughness: 0.6 });
  M.blocks = new S({ map: T.blocks, roughness: 0.85 });
  M.glass = new S({ color: 0xbfdce6, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  M.mirror = new S({ color: 0xdfe8ec, roughness: 0.04, metalness: 0.95 });
  M.white = new S({ color: 0xf2efe9, roughness: 0.7 });
  M.porcelain = new S({ color: 0xf6f6f3, roughness: 0.2 });
  M.black = new S({ color: 0x1c1c1e, roughness: 0.5 });
  M.counter = new S({ color: 0x35332f, roughness: 0.35, metalness: 0.05 });
  M.cabinet = new S({ color: 0xcdb99a, roughness: 0.6 });
  M.cabinetDark = new S({ color: 0x4a4440, roughness: 0.6 });
  M.linen = new S({ color: 0xd9cfbf, roughness: 1 });
  M.oatmeal = new S({ color: 0xc4b59d, roughness: 1 });
  M.charcoal = new S({ color: 0x3b3a39, roughness: 0.9 });
  M.sage = new S({ color: 0x8e9c85, roughness: 1 });
  M.terracotta = new S({ color: 0xa4603f, roughness: 0.9 });
  M.walnut = new S({ color: 0x5f4230, roughness: 0.55 });
  M.leaf = new S({ color: 0x5b7f3a, roughness: 0.9 });
  M.trunk = new S({ color: 0x6a5a45, roughness: 1 });
  M.pot = new S({ color: 0x8a7e70, roughness: 0.9 });
  M.neighbor = new S({ color: 0xcfc9bd, roughness: 1 });
  M.neighbor2 = new S({ color: 0xb9b2a5, roughness: 1 });
  M.rug = new S({ color: 0xbdb09a, roughness: 1 });

  // emissive fixture materials
  const fxCol = { warm: 0xffd69a, neutral: 0xfff0dc, cool: 0xe3eeff };
  H.fxMat = {};
  Object.keys(fxCol).forEach((k) => {
    const m = new THREE.MeshBasicMaterial({ color: fxCol[k] });
    m.userData.on = new THREE.Color(fxCol[k]);
    m.userData.off = new THREE.Color(0x9a9690);
    H.fxMat[k] = m;
    H.fxMats.push(m);
  });

  // ---------- mesh helpers ----------
  function setUV(geo, dx, dy, dz, per) {
    const uv = geo.attributes.uv;
    const faces = [
      [dz, dy], [dz, dy], [dx, dz], [dx, dz], [dx, dy], [dx, dy],
    ];
    for (let f = 0; f < 6; f++)
      for (let i = 0; i < 4; i++) {
        const k = f * 4 + i;
        uv.setXY(k, (uv.getX(k) * faces[f][0]) / per, (uv.getY(k) * faces[f][1]) / per);
      }
    uv.needsUpdate = true;
  }
  H.box = function (g, x0, z0, x1, z1, y0, y1, mat, o) {
    o = o || {};
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), dz = Math.abs(z1 - z0);
    const geo = new THREE.BoxGeometry(dx, dy, dz);
    setUV(geo, dx, dy, dz, o.uv || 2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -(z0 + z1) / 2);
    m.castShadow = o.cast !== false;
    m.receiveShadow = o.recv !== false;
    g.add(m);
    return m;
  };
  H.cyl = function (g, x, z, y0, y1, r, mat, seg, o) {
    o = o || {};
    const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r1 !== undefined ? o.r1 : r, r, y1 - y0, seg || 16), mat);
    m.position.set(x, (y0 + y1) / 2, -z);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  H.sphere = function (g, x, y, z, r, mat, sy) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
    m.position.set(x, y, -z);
    if (sy) m.scale.y = sy;
    m.castShadow = true;
    g.add(m);
    return m;
  };

  H.addCollider = function (x0, z0, x1, z1, level, extra) {
    const c = Object.assign({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), level: level, kind: 'wall' }, extra || {});
    H.colliders.push(c);
    return c;
  };

  // glass pane with frame inside a wall opening
  H.glassPane = function (g, axis, c, a, b, y0, y1, o) {
    o = o || {};
    const th = 0.02, f = 0.045;
    const bx = (aa, bb, ya, yb, mat, t) => {
      t = t || 0.06;
      if (axis === 'x') return H.box(g, aa, c - t / 2, bb, c + t / 2, ya, yb, mat, { uv: 1 });
      return H.box(g, c - t / 2, aa, c + t / 2, bb, ya, yb, mat, { uv: 1 });
    };
    const pane = axis === 'x' ? H.box(g, a, c - th / 2, b, c + th / 2, y0, y1, M.glass, { cast: false, recv: false }) : H.box(g, c - th / 2, a, c + th / 2, b, y0, y1, M.glass, { cast: false, recv: false });
    pane.renderOrder = 2;
    bx(a, b, y0, y0 + f, M.metal);
    bx(a, b, y1 - f, y1, M.metal);
    bx(a, a + f, y0, y1, M.metal);
    bx(b - f, b, y0, y1, M.metal);
    const n = o.mull || 0;
    for (let i = 1; i <= n; i++) {
      const p = a + ((b - a) * i) / (n + 1);
      bx(p - f / 2, p + f / 2, y0, y1, M.metal, 0.05);
    }
    if (o.transom) bx(a, b, o.transom - f / 2, o.transom + f / 2, M.metal, 0.05);
  };

  // wall builder. ops: [{a,b,sill,head,kind:'win'|'glass'|'door'|'gap', mull}]
  H.wall = function (o) {
    const g = o.g, axis = o.axis, c = o.c, th = o.th || 0.15;
    const y0 = o.y0 || 0, y1 = o.y1 === undefined ? H.GF_H : o.y1;
    const mat = o.mat || M.plaster;
    const lvl = o.level === undefined ? 0 : o.level;
    const ops = (o.ops || []).slice().sort((p, q) => p.a - q.a);
    const seg = (a, b, ya, yb, m) => {
      if (b - a < 0.005 || yb - ya < 0.005) return;
      if (axis === 'x') H.box(g, a, c - th / 2, b, c + th / 2, ya, yb, m || mat, { uv: 2 });
      else H.box(g, c - th / 2, a, c + th / 2, b, ya, yb, m || mat, { uv: 2 });
    };
    const col = (a, b) => {
      if (o.col === false || b - a < 0.01) return;
      if (axis === 'x') H.addCollider(a, c - th / 2, b, c + th / 2, lvl);
      else H.addCollider(c - th / 2, a, c + th / 2, b, lvl);
    };
    let cur = o.a0, cs = o.a0; // collider run start
    const flush = (end) => {
      col(cs, end);
    };
    ops.forEach((p) => {
      seg(cur, p.a, y0, y1);
      if (p.sill > y0) seg(p.a, p.b, y0, p.sill, p.sillMat);
      if (p.head < y1) seg(p.a, p.b, p.head, y1);
      const blocks = p.kind === 'win' || p.kind === 'glass';
      if (!blocks) {
        flush(p.a);
        cs = p.b;
      }
      if (p.kind === 'win' || p.kind === 'glass') H.glassPane(g, axis, c, p.a, p.b, Math.max(p.sill, y0), Math.min(p.head, y1), { mull: p.mull, transom: p.transom });
      cur = p.b;
    });
    seg(cur, o.a1, y0, y1);
    flush(o.a1);
  };

  // ---------- doors ----------
  function frameBox(g, w, h, t, mat) {
    const grp = new THREE.Group();
    const f = 0.04;
    const add = (x, y, sx, sy) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, t), mat);
      m.position.set(x, y, 0);
      m.castShadow = true;
      grp.add(m);
    };
    add(0, f / 2, w, f);
    add(0, h - f / 2, w, f);
    add(-w / 2 + f / 2, h / 2, f, h);
    add(w / 2 - f / 2, h / 2, f, h);
    return grp;
  }

  H.addDoor = function (d) {
    // d: type 'swing'|'slide'|'bifold', axis, c, a0, a1, h, level, g, name
    const g = d.g, L = d.a1 - d.a0, h = d.h || 2.1;
    d.open = d.start || 0;
    d.target = d.start || 0;
    d.root = new THREE.Group();
    d.root.position.y = d.yOff || 0;
    g.add(d.root);
    d.cx = d.axis === 'x' ? (d.a0 + d.a1) / 2 : d.c;
    d.cz = d.axis === 'x' ? d.c : (d.a0 + d.a1) / 2;
    d.col = d.fixed ? null : H.addCollider(d.axis === 'x' ? d.a0 : d.c - 0.07, d.axis === 'x' ? d.c - 0.07 : d.a0, d.axis === 'x' ? d.a1 : d.c + 0.07, d.axis === 'x' ? d.c + 0.07 : d.a1, d.level, { kind: 'door' });
    if (d.type === 'swing') {
      const s = d.hinge === 'a1' ? -1 : 1;
      d.s = s;
      d.dir = d.dir || 1;
      const hp = d.hinge === 'a1' ? d.a1 : d.a0;
      d.pivot = new THREE.Group();
      if (d.axis === 'x') d.pivot.position.set(hp, 0, -d.c);
      else d.pivot.position.set(d.c, 0, -hp);
      const w = L - 0.02, t = 0.045;
      let geo, off;
      if (d.axis === 'x') {
        geo = new THREE.BoxGeometry(w, h, t);
        off = [s * w / 2, h / 2, 0];
      } else {
        geo = new THREE.BoxGeometry(t, h, w);
        off = [0, h / 2, -s * w / 2];
      }
      const m = new THREE.Mesh(geo, d.mat || M.tanguile);
      m.position.set(off[0], off[1], off[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      d.pivot.add(m);
      // handle
      const hd = new THREE.Mesh(new THREE.BoxGeometry(d.axis === 'x' ? 0.14 : 0.05, 0.03, d.axis === 'x' ? 0.05 : 0.14), M.steel);
      if (d.axis === 'x') hd.position.set(s * (w - 0.14), 1.0, 0);
      else hd.position.set(0, 1.0, -s * (w - 0.14));
      d.pivot.add(hd);
      if (d.glassSlit) {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(d.axis === 'x' ? 0.12 : 0.06, 1.3, d.axis === 'x' ? 0.06 : 0.12), M.glass);
        if (d.axis === 'x') sl.position.set(s * w * 0.3, 1.1, 0);
        else sl.position.set(0, 1.1, -s * w * 0.3);
        d.pivot.add(sl);
      }
      d.root.add(d.pivot);
      d.apply = function () {
        const k = d.open;
        if (d.axis === 'x') d.pivot.rotation.y = (Math.PI / 2) * d.dir * s * k;
        else d.pivot.rotation.y = -(Math.PI / 2) * d.dir * s * k;
      };
    } else if (d.type === 'slide') {
      const pw = L / 2 + 0.03;
      d.panels = [];
      for (let i = 0; i < 2; i++) {
        const grp = new THREE.Group();
        const fr = frameBox(grp, pw, h, 0.05, M.metal);
        if (d.slat) {
          for (let y = 0.12; y < h - 0.05; y += 0.16) {
            const s = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.08, 0.09, 0.05), M.metal);
            s.position.y = y;
            s.castShadow = true;
            grp.add(s);
          }
          grp.add(fr);
        } else {
          const gl = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.06, h - 0.06, 0.012), d.mat ? d.mat : M.glass);
          gl.position.y = h / 2;
          gl.renderOrder = 2;
          grp.add(fr, gl);
        }
        const lane = i === 0 ? -0.035 : 0.035;
        const base = d.a0 + pw / 2 + (i === 0 ? 0 : L / 2 - 0.03);
        grp.userData = { lane, base, i };
        if (d.axis === 'x') grp.position.set(base, 0, -(d.c + lane));
        else {
          grp.rotation.y = Math.PI / 2;
          grp.position.set(d.c + lane, 0, -base);
        }
        d.root.add(grp);
        d.panels.push(grp);
      }
      d.apply = function () {
        const k = d.open;
        const p = d.panels[1];
        const base = p.userData.base - k * (L / 2 - 0.03);
        if (d.axis === 'x') p.position.x = base;
        else p.position.z = -base;
      };
    } else if (d.type === 'bifold') {
      const n = d.n || 4, pw = L / n;
      d.panels = [];
      for (let i = 0; i < n; i++) {
        const grp = new THREE.Group();
        const fr = frameBox(grp, pw - 0.01, h, 0.05, M.metal);
        const gl = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.07, h - 0.07, d.mat ? 0.04 : 0.012), d.mat || M.glass);
        gl.castShadow = !!d.mat;
        gl.position.y = h / 2;
        gl.renderOrder = 2;
        grp.add(fr, gl);
        d.root.add(grp);
        d.panels.push(grp);
      }
      d.pw = pw;
      d.apply = function () {
        const alpha = d.open * 1.25; // up to ~72deg
        let u = 0, v = 0;
        const dir = d.dir || 1;
        for (let i = 0; i < n; i++) {
          const phi = (i % 2 === 0 ? 1 : -1) * alpha;
          const cu = u + (pw / 2) * Math.cos(phi), cv = v + (pw / 2) * Math.sin(phi);
          const grp = d.panels[i];
          if (d.axis === 'x') {
            grp.position.set(d.a0 + cu, 0, -(d.c + dir * cv));
            grp.rotation.y = dir * phi;
          } else {
            grp.position.set(d.c + dir * cv, 0, -(d.a0 + cu));
            grp.rotation.y = Math.PI / 2 - dir * phi;
          }
          u += pw * Math.cos(phi);
          v += pw * Math.sin(phi);
        }
      };
    }
    d.apply();
    d.root.traverse((o) => {
      o.userData.door = d;
    });
    H.doors.push(d);
    return d;
  };

  H.updateDoors = function (dt) {
    H.doors.forEach((d) => {
      if (d.open !== d.target) {
        const k = Math.min(1, dt * 2.6);
        d.open += (d.target - d.open) * k;
        if (Math.abs(d.target - d.open) < 0.005) d.open = d.target;
        d.apply();
      }
      if (d.col) d.col.off = d.open > 0.45;
    });
  };

  // rooms, for HUD names and minimap
  H.room = function (name, x0, z0, x1, z1, level) {
    H.rooms.push({ name, x0, z0, x1, z1, level });
  };

  // light sources, one per room, mapped onto a small pool of real lights
  H.source = function (o) {
    H.sources.push(Object.assign({ I: 1, range: 6, color: 0xffd9a8, level: 0 }, o));
  };
  H.fxList = []; // fixture meshes for "cct" retinting
  H.fixture = function (g, kind, x, y, z, cct, o) {
    o = o || {};
    const mat = H.fxMat[cct || 'warm'];
    let m;
    if (kind === 'disc') {
      m = new THREE.Mesh(new THREE.CylinderGeometry(o.r || 0.05, o.r || 0.05, 0.02, 14), mat);
      m.position.set(x, y - 0.01, -z);
    } else if (kind === 'strip') {
      m = new THREE.Mesh(new THREE.BoxGeometry(o.w, 0.02, o.d), mat);
      m.position.set(x, y, -z);
    } else if (kind === 'bulb') {
      m = new THREE.Mesh(new THREE.SphereGeometry(o.r || 0.08, 12, 10), mat);
      m.position.set(x, y, -z);
    } else if (kind === 'wall') {
      // up/down wall lamp
      m = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.07), M.metal);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.075), mat);
      glow.position.y = 0.0;
      m.add(body, glow);
      m.position.set(x, y, -z);
      if (o.rot) m.rotation.y = o.rot;
    }
    g.add(m);
    return m;
  };
})();
