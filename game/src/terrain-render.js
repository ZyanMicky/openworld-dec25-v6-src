// terrain-render.js — paints the atlas: biome ground, sea, rivers, roads, towns and trees.
// The whole terrain is pre-rendered once to an offscreen canvas; each frame blits the
// visible slice and dresses it with animated water, trees, houses and folk shadows.
'use strict';

// Pre-render biome ground + sea + rivers + roads at quarter scale.
OW.prerenderTerrain = function prerenderTerrain(world) {
  const S = 0.25, c = document.createElement('canvas');
  c.width = OW.WORLD_W * S; c.height = OW.WORLD_H * S;
  const g = c.getContext('2d');
  const cell = 26; // world units per painted cell
  for (let y = 0; y < OW.WORLD_H; y += cell) {
    for (let x = 0; x < OW.WORLD_W; x += cell) {
      const b = OW.biomeAt(x + cell / 2, y + cell / 2);
      const n = Math.sin(x * 0.011 + y * 0.017) * Math.cos(x * 0.007 - y * 0.013);
      g.fillStyle = n > 0.25 ? b.ground2 : b.ground;
      g.fillRect(x * S - 1, y * S - 1, cell * S + 2, cell * S + 2);
    }
  }
  // Rivers: wide blue ribbons with a pale heart.
  for (const river of OW.RIVERS) {
    for (const [w, col] of [[64, '#2a7fa8'], [40, '#3d9cc4'], [16, '#7ac8e8']]) {
      g.strokeStyle = col; g.lineWidth = w * S; g.lineJoin = g.lineCap = 'round';
      g.beginPath();
      river.forEach(([x, y], i) => i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S));
      g.stroke();
    }
  }
  // Roads: tan ribbons joining the landmarks, dashed centre line.
  for (const [a, b] of world.roads) {
    const mx = (a.x + b.x) / 2 + Math.sin(a.id * 7.3) * 90, my = (a.y + b.y) / 2 + Math.cos(b.id * 5.1) * 90;
    g.strokeStyle = '#c8a86b'; g.lineWidth = 30 * S; g.lineCap = 'round';
    g.beginPath(); g.moveTo(a.x * S, a.y * S); g.quadraticCurveTo(mx * S, my * S, b.x * S, b.y * S); g.stroke();
    g.strokeStyle = 'rgba(255,244,214,.75)'; g.lineWidth = 4 * S; g.setLineDash([14 * S, 18 * S]);
    g.beginPath(); g.moveTo(a.x * S, a.y * S); g.quadraticCurveTo(mx * S, my * S, b.x * S, b.y * S); g.stroke();
    g.setLineDash([]);
  }
  // Mountain teeth along the Frostmere rim and the Cinderstep east.
  const rng = OW.makeRng(31337);
  for (let i = 0; i < 130; i++) {
    const north = i < 80;
    const x = north ? rng() * OW.WORLD_W : OW.WORLD_W - rng() * 420;
    const y = north ? rng() * 340 : rng() * OW.WORLD_H * 0.5;
    const r = (60 + rng() * 90) * S;
    g.fillStyle = north ? '#aebfd0' : '#8a6a4a';
    g.beginPath(); g.moveTo(x * S - r, y * S + r * 0.7); g.lineTo(x * S, y * S - r); g.lineTo(x * S + r, y * S + r * 0.7); g.closePath(); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(x * S - r * 0.34, y * S - r * 0.42); g.lineTo(x * S, y * S - r); g.lineTo(x * S + r * 0.34, y * S - r * 0.42); g.closePath(); g.fill();
  }
  return c;
};

// World -> screen transform for the current camera.
OW.view = function view(state) {
  const z = state.zoom;
  return {
    z,
    x: (wx) => (wx - state.cam.x) * z + 640,
    y: (wy) => (wy - state.cam.y) * z + 360,
    inView: (wx, wy, pad) => Math.abs(wx - state.cam.x) < 700 / z + (pad || 0) && Math.abs(wy - state.cam.y) < 420 / z + (pad || 0),
  };
};

// Blit the visible terrain slice.
OW.drawTerrain = function drawTerrain(ctx, state) {
  const v = OW.view(state), S = 0.25;
  const sx = (state.cam.x - 640 / v.z) * S, sy = (state.cam.y - 360 / v.z) * S;
  ctx.fillStyle = '#1f6a91'; ctx.fillRect(0, 0, 1280, 720);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(state.terrain, sx, sy, 1280 / v.z * S, 720 / v.z * S, 0, 0, 1280, 720);
  // Animated sparkle on water and rivers.
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  const t = state.time;
  for (let i = 0; i < 90; i++) {
    const wx = state.cam.x + Math.sin(i * 127.1) * 680 / v.z;
    const wy = state.cam.y + Math.cos(i * 311.7) * 400 / v.z;
    if (!OW.isWater(wx, wy)) continue;
    const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7);
    ctx.globalAlpha = 0.25 + 0.5 * tw;
    ctx.fillRect(v.x(wx), v.y(wy), 14 * tw + 4, 3);
  }
  ctx.globalAlpha = 1;
};

// One tree: trunk, three canopy blobs, biome-tinted, snow or blossom by seed.
OW.drawTree = function drawTree(ctx, x, y, s, biome, night) {
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 4 * s, 20 * s, 7 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d4028'; ctx.fillRect(x - 3 * s, y - 16 * s, 6 * s, 18 * s);
  ctx.fillStyle = biome.tree;
  for (const [dx, dy, r] of [[0, -34, 24], [-17, -20, 17], [17, -20, 17]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.11)';
  ctx.beginPath(); ctx.arc(x - 8 * s, y - 42 * s, 9 * s, 0, 7); ctx.fill();
  if (night > 0.4) { // lantern-fruit glow after dark
    ctx.fillStyle = 'rgba(255,196,86,.95)';
    for (const [dx, dy] of [[-12, -26], [10, -34], [2, -18]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, 3.2 * s, 0, 7); ctx.fill(); }
  }
};

// One house: walls, steep roof, chimney, windows that light up at night.
OW.drawHouse = function drawHouse(ctx, x, y, w, hue, night, seed) {
  const h = w * 0.78;
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(x + 6, y + h * 0.52, w * 0.62, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = `hsl(${hue} 38% ${night > 0.5 ? 46 : 72}%)`;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = `hsl(${(hue + 160) % 360} 52% ${night > 0.5 ? 30 : 42}%)`;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - h / 2); ctx.lineTo(x, y - h / 2 - w * 0.52); ctx.lineTo(x + w * 0.62, y - h / 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath(); ctx.moveTo(x, y - h / 2 - w * 0.52); ctx.lineTo(x + w * 0.62, y - h / 2); ctx.lineTo(x, y - h / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a33'; ctx.fillRect(x + w * 0.22, y - h / 2 - w * 0.44, 8, 16);
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 6, y + h / 2 - 20, 12, 20); // door
  ctx.fillStyle = night > 0.35 ? '#ffd97a' : '#bfe3f2';
  for (const dx of [-w * 0.3, w * 0.3]) ctx.fillRect(x + dx - 5, y - 4, 10, 12);
  if (seed > 0.6) { // striped market awning
    ctx.fillStyle = `hsl(${hue} 70% 55%)`;
    ctx.fillRect(x - w * 0.55, y + h / 2 - 6, w * 1.1, 8);
    ctx.fillStyle = '#fff8ea';
    for (let i = 0; i < 5; i++) ctx.fillRect(x - w * 0.55 + i * w * 0.22, y + h / 2 - 6, w * 0.11, 8);
  }
};

// All scatter dressing inside the camera view, y-sorted with the actors by the caller.
OW.scatterDrawList = function scatterDrawList(state) {
  const v = OW.view(state), night = state.night, items = [];
  const sc = state.world.scatter;
  for (const t of sc.trees) if (v.inView(t.x, t.y, 60)) items.push({ y: t.y, draw: () => OW.drawTree(state.ctx, v.x(t.x), v.y(t.y), t.s * v.z, OW.biomeAt(t.x, t.y), night) });
  for (const h of sc.houses) if (v.inView(h.x, h.y, 90)) items.push({ y: h.y, draw: () => OW.drawHouse(state.ctx, v.x(h.x), v.y(h.y), h.w * v.z, h.hue, night, h.seed) });
  for (const r of sc.rocks) if (v.inView(r.x, r.y, 40)) items.push({ y: r.y, draw: () => {
    const x = v.x(r.x), y = v.y(r.y), s = r.s * v.z;
    state.ctx.fillStyle = '#8d97a3';
    state.ctx.beginPath(); state.ctx.moveTo(x - 16 * s, y + 6 * s); state.ctx.lineTo(x - 6 * s, y - 14 * s);
    state.ctx.lineTo(x + 10 * s, y - 10 * s); state.ctx.lineTo(x + 17 * s, y + 6 * s); state.ctx.closePath(); state.ctx.fill();
    state.ctx.fillStyle = 'rgba(255,255,255,.35)';
    state.ctx.beginPath(); state.ctx.moveTo(x - 6 * s, y - 14 * s); state.ctx.lineTo(x + 10 * s, y - 10 * s); state.ctx.lineTo(x + 2 * s, y - 2 * s); state.ctx.closePath(); state.ctx.fill();
  } });
  for (const f of sc.flowers) if (v.inView(f.x, f.y, 10)) items.push({ y: f.y - 9999, draw: () => {
    state.ctx.fillStyle = `hsl(${f.hue} 85% 68%)`;
    state.ctx.beginPath(); state.ctx.arc(v.x(f.x), v.y(f.y), 3.4 * v.z, 0, 7); state.ctx.fill();
  } });
  return items;
};

// The Gloom: a living dark that covers the atlas except where beacons burn and the
// hero's lantern reaches. This is the thing the player pushes back, beacon by beacon.
OW.drawGloom = function drawGloom(ctx, state) {
  const v = OW.view(state);
  const dark = 0.30 + state.night * 0.42 - state.litCount * 0.016;
  if (dark <= 0.03) return;
  const c = state.gloomCanvas, g = c.getContext('2d');
  g.clearRect(0, 0, 1280, 720);
  g.fillStyle = `rgba(16,10,38,${OW.clamp(dark, 0, 0.78)})`;
  g.fillRect(0, 0, 1280, 720);
  g.globalCompositeOperation = 'destination-out';
  const punch = (x, y, r, a) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(0,0,0,${a})`); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  };
  punch(v.x(state.player.x), v.y(state.player.y), 330 * v.z, 0.96);            // hero lantern
  for (const b of state.world.beacons) if (b.lit) punch(v.x(b.x), v.y(b.y), 620 * v.z, 0.92);
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(c, 0, 0);
  // Violet wisps crawling at the edge of the light.
  ctx.fillStyle = 'rgba(150,110,255,.16)';
  for (let i = 0; i < 16; i++) {
    const a = i * 2.399 + state.time * 0.12, r = (320 + 60 * Math.sin(state.time + i)) * v.z;
    const x = v.x(state.player.x) + Math.cos(a) * r, y = v.y(state.player.y) + Math.sin(a) * r * 0.72;
    ctx.beginPath(); ctx.ellipse(x, y, 34, 11, a, 0, 7); ctx.fill();
  }
};

// Day/night tint + a warm vignette so dusk shots read like paintings.
OW.drawAtmosphere = function drawAtmosphere(ctx, state) {
  const dusk = Math.sin(OW.clamp(state.dayT, 0, 1) * Math.PI);
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, `rgba(255,140,60,${0.16 * (1 - dusk) + 0.05})`);
  grad.addColorStop(0.55, 'rgba(0,0,0,0)');
  grad.addColorStop(1, `rgba(20,16,60,${0.10 + state.night * 0.16})`);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  if (state.night > 0.45) { // stars come out over the Gloom
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 110; i++) {
      const x = (i * 613.7) % 1280, y = (i * 389.3) % 300;
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(state.time * 1.6 + i));
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
};
