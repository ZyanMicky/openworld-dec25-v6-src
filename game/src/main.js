// main.js — Ember Atlas game loop: hero, camera, day/night, the Gloom, folk who
// wander, rides that cross the world, and the ?shot=1..4 staging for screenshots.
'use strict';

OW.newState = function newState() {
  const world = OW.buildWorld();
  const state = {
    canvas: document.getElementById('game'),
    world,
    quests: OW.buildQuests(world),
    player: { x: 2450, y: 2180, heading: -0.6, moving: false },
    cam: { x: 2450, y: 2180 },
    zoom: 1.0, time: 0, dayT: 0.38, night: 0,
    gold: 60, pearlsGot: 0, questsDone: 0, litCount: 0,
    riding: null, mapOpen: false, toast: null, prompt: null,
    objective: null, clickTarget: null, keys: {}, shot: 0,
  };
  state.ctx = state.canvas.getContext('2d');
  state.terrain = OW.prerenderTerrain(world);
  state.gloomCanvas = document.createElement('canvas');
  state.gloomCanvas.width = 1280; state.gloomCanvas.height = 720;
  OW.updateQuests(state);
  return state;
};

// One simulation step: move hero (foot or ride), wander folk, turn the day.
OW.update = function update(state, dt) {
  state.time += dt;
  if (!state.shot) state.dayT = (state.dayT + dt / 240) % 1; // a 4-minute day
  const sunAlt = Math.sin((state.dayT - 0.25) * Math.PI * 2);
  state.night = OW.clamp(0.55 - sunAlt * 0.9, 0, 1);

  const mv = OW.moveVector(state);
  const run = state.keys['shift'] ? 1.55 : 1;
  let speed = 265 * run;
  if (state.riding) speed = OW.RIDE_SPEED[state.riding.kind] * run;
  else if (OW.isWater(state.player.x, state.player.y)) speed = 150; // wading / swimming
  state.player.moving = !!(mv.x || mv.y);
  if (state.player.moving) {
    state.player.x = OW.clamp(state.player.x + mv.x * speed * dt, 60, OW.WORLD_W - 60);
    state.player.y = OW.clamp(state.player.y + mv.y * speed * dt, 60, OW.WORLD_H - 60);
    state.player.heading = Math.atan2(mv.y, mv.x);
    if (state.riding) {
      state.riding.x = state.player.x; state.riding.y = state.player.y;
      state.riding.angle = state.player.heading;
    }
  }
  // Camera glides after the hero, looking a little ahead of travel (frozen for shots).
  if (state.shot) { /* staged framing holds */ }
  else {
  const lookX = state.player.x + Math.cos(state.player.heading) * 90;
  const lookY = state.player.y + Math.sin(state.player.heading) * 60;
  state.cam.x = OW.clamp(OW.lerp(state.cam.x, lookX, 1 - Math.pow(0.0015, dt)), 640 / state.zoom, OW.WORLD_W - 640 / state.zoom);
  state.cam.y = OW.clamp(OW.lerp(state.cam.y, lookY, 1 - Math.pow(0.0015, dt)), 360 / state.zoom, OW.WORLD_H - 360 / state.zoom);
  }

  // Folk wander around their home landmark.
  for (const f of state.world.folk) {
    if (OW.dist(f.x, f.y, f.tx, f.ty) < 14) {
      const home = state.world.landmarks[f.home];
      f.tx = home.x + Math.sin(state.time * 0.11 + f.phase * 7) * 190;
      f.ty = home.y + Math.cos(state.time * 0.09 + f.phase * 5) * 140;
    }
    const d = OW.dist(f.x, f.y, f.tx, f.ty) || 1;
    f.x += (f.tx - f.x) / d * 34 * dt;
    f.y += (f.ty - f.y) / d * 34 * dt;
  }

  OW.collectPearls(state);
  OW.updateQuests(state);

  // Contextual prompt: ignite beats ride beats nothing.
  const cold = state.world.beacons.filter(b => !b.lit)
    .sort((p, q) => OW.dist(state.player.x, state.player.y, p.x, p.y) - OW.dist(state.player.x, state.player.y, q.x, q.y))[0];
  if (cold && OW.dist(state.player.x, state.player.y, cold.x, cold.y) < 190) {
    state.prompt = `🔥 Press F — IGNITE the ${cold.name} Sky-Beacon!`;
  } else if (state.riding) {
    state.prompt = `E — step down from the ${OW.RIDE_NAMES[state.riding.kind]}`;
  } else {
    const ride = OW.nearestRide(state);
    state.prompt = ride ? `E — ride the ${OW.RIDE_NAMES[ride.kind]} across the Atlas` : null;
  }
};

// Render one frame: terrain, route, y-sorted world, Gloom, atmosphere, HUD.
OW.render = function render(state) {
  const ctx = state.ctx, v = OW.view(state);
  OW.drawTerrain(ctx, state);
  OW.drawPearls(ctx, state);

  const items = OW.scatterDrawList(state);
  for (const lm of state.world.landmarks) {
    if (!v.inView(lm.x, lm.y, 220)) continue;
    items.push({ y: lm.y, draw: () => {
      OW.drawLandmark(ctx, lm, v.x(lm.x), v.y(lm.y), v.z, state.night, state.time);
      if (OW.dist(state.player.x, state.player.y, lm.x, lm.y) < 640 && v.y(lm.y) - 196 * v.z > 150) {
        OW.drawLabel(ctx, v.x(lm.x), v.y(lm.y) - 196 * v.z, lm.name, lm.biome, '#ffb347');
      }
    } });
  }
  for (const b of state.world.beacons) {
    if (!v.inView(b.x, b.y, 320)) continue;
    items.push({ y: b.y, draw: () => {
      OW.drawBeacon(ctx, b, v.x(b.x), v.y(b.y), v.z, state.night, state.time);
      OW.drawLabel(ctx, v.x(b.x), v.y(b.y) - 312 * v.z,
        (b.lit ? '🔥 ' : '○ ') + b.name + ' Sky-Beacon',
        b.lit ? 'BURNING — Gloom pushed back' : 'COLD — press F to ignite',
        b.lit ? '#ffca6a' : '#8f8cc0');
    } });
  }
  for (const r of state.world.rides) {
    if (r === state.riding || !v.inView(r.x, r.y, 200)) continue;
    items.push({ y: r.y, draw: () => OW.drawRide(ctx, r, v.x(r.x), v.y(r.y), v.z, state.time, false) });
  }
  for (const f of state.world.folk) {
    if (!v.inView(f.x, f.y, 60)) continue;
    const near = OW.dist(state.player.x, state.player.y, f.x, f.y) < 300;
    items.push({ y: f.y, draw: () => OW.drawFolk(ctx, f, v.x(f.x), v.y(f.y), v.z, state.time, near) });
  }
  items.push({ y: state.player.y + 1, draw: () => {
    if (state.riding) OW.drawRide(ctx, state.riding, v.x(state.player.x), v.y(state.player.y), v.z, state.time, true);
    else OW.drawHero(ctx, v.x(state.player.x), v.y(state.player.y), v.z, state.time, false);
  } });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();

  OW.drawGloom(ctx, state);
  OW.drawAtmosphere(ctx, state);
  // Beams and the gold route burn through the dark, drawn last over the world.
  OW.drawBeaconChain(ctx, state);
  OW.drawGoldRoute(ctx, state);

  OW.drawTitleHud(ctx, state);
  OW.drawCompass(ctx, state);
  OW.drawQuestHud(ctx, state);
  OW.drawStatsHud(ctx, state);
  OW.drawMinimap(ctx, state);
  OW.drawPromptHud(ctx, state);
  if (state.mapOpen) OW.drawBigMap(ctx, state);
};

// Screenshot staging (?shot=1..4): deterministic scenes that show the whole game —
// cover ignition, the Atlas map, a lantern-lit town at night, a balloon over the coast.
OW.stageShot = function stageShot(state, n) {
  state.shot = n;
  const W = state.world;
  const light = (i, ago) => { W.beacons[i].lit = true; W.beacons[i].litAt = state.time - (ago || 30); };
  const place = (x, y, heading, zoom) => {
    state.player.x = x; state.player.y = y; state.player.heading = heading;
    state.cam.x = x; state.cam.y = y; state.zoom = zoom || 1;
  };
  if (n === 1) { // COVER: the First Ember ignites at dusk, beam chained, Gloom recoiling
    state.time = 40; state.dayT = 0.74;
    light(11); light(1); light(0, 0.85);
    state.litCount = 3; state.questsDone = 2; state.gold = 480; state.pearlsGot = 37;
    state.quests[0].done = state.quests[1].done = true;
    // Hero south-west of the beacon, camera framed so the igniting tower owns the cover.
    place(2420, 2220, -0.55, 0.8);
    state.cam.x = 2500; state.cam.y = 2000;
    for (const r of W.rides) { r.x = 600; r.y = 3400; } // clear the stage
    const kart = W.rides.find(r => r.kind === 'kart');
    kart.x = 2290; kart.y = 2130; kart.angle = 0.2;
    const balloon = W.rides.find(r => r.kind === 'balloon');
    balloon.x = 2030; balloon.y = 2030;
    // Clear the sightline: no tree may hide the hero or the igniting tower.
    W.scatter.trees = W.scatter.trees.filter(t =>
      OW.dist(t.x, t.y, 2600, 2050) > 210 && OW.dist(t.x, t.y, 2420, 2220) > 150);
    state.toast = { text: '🔥 First Ember IGNITED! The Gloom burns back — 3 of 12 beacons lit.', until: 999 };
  } else if (n === 2) { // The full Atlas map: route, beacons, biomes, 72 landmarks
    state.time = 40; state.dayT = 0.5;
    [0, 1, 2, 11, 10].forEach(i => light(i));
    state.litCount = 5; state.questsDone = 5; state.gold = 920; state.pearlsGot = 112;
    for (const i of [0, 1, 2, 10, 11]) state.quests[i].done = true;
    place(2050, 1750, -0.8, 1);
    state.mapOpen = true;
  } else if (n === 3) { // Lantern-lit town at night: folk, houses, quest, cold beacon looming
    state.time = 40; state.dayT = 0.88;
    light(0); light(1); light(2);
    state.litCount = 3; state.questsDone = 3; state.gold = 640; state.pearlsGot = 58;
    for (let i = 0; i < 3; i++) state.quests[i].done = true;
    const town = W.landmarks.find(l => l.kind === 'village' && l.biome === 'Emberfields')
      || W.landmarks.find(l => l.kind === 'village');
    place(town.x + 40, town.y + 110, -1.2, 0.9);
    // The town turns out for the lantern-keeper.
    W.folk.slice(0, 10).forEach((f, i) => {
      f.x = town.x + Math.cos(i * 2.4) * (120 + (i % 3) * 70);
      f.y = town.y + 60 + Math.sin(i * 2.4) * 110;
      f.tx = f.x; f.ty = f.y;
    });
    state.toast = { text: `◆ New quest: ${OW.activeQuest(state).title}`, until: 999 };
  } else if (n === 4) { // Balloon over the Tidewrack coast: pearls, sailboats, Deepwater
    state.time = 40; state.dayT = 0.42;
    [0, 5, 6].forEach(i => light(i));
    state.litCount = 3; state.questsDone = 4; state.gold = 780; state.pearlsGot = 96;
    for (let i = 0; i < 4; i++) state.quests[i].done = true;
    place(3220, 3160, 0.35, 0.88);
    const balloon = W.rides.find(r => r.kind === 'balloon');
    state.riding = balloon; balloon.x = state.player.x; balloon.y = state.player.y; balloon.angle = 0.35;
    const boats = W.rides.filter(r => r.kind === 'sailboat');
    boats[0].x = 3050; boats[0].y = 3300; boats[0].angle = 0.4;
    boats[1].x = 3680; boats[1].y = 3220; boats[1].angle = 2.8;
    const train = W.rides.find(r => r.kind === 'skytrain');
    train.x = 3150; train.y = 2820; train.angle = 0.15;
    // A trail of pearls under the balloon
    W.pearls.slice(0, 14).forEach((p, i) => { p.x = 2920 + i * 68; p.y = 2960 + Math.sin(i * 0.9) * 90; p.taken = false; });
  }
  OW.updateQuests(state);
  OW.update(state, 0.001);
  if (n !== 1) { state.cam.x = state.player.x; state.cam.y = state.player.y; }
};

OW.boot = function boot() {
  const state = OW.newState();
  OW.bindInput(state);
  const shot = Number(new URLSearchParams(location.search).get('shot') || 0);
  if (shot >= 1 && shot <= 4) OW.stageShot(state, shot);
  window.__emberAtlas = state; // for local verification
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    OW.update(state, state.shot ? dt * 0.25 : dt);
    OW.render(state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
addEventListener('DOMContentLoaded', OW.boot);
