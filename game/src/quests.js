// quests.js — 48 tasks across the atlas: light beacons, carry messages, gather
// star pearls, ride the rides, visit landmarks. One active quest drives the gold route.
'use strict';

// Build the 48-quest chain: the 12 beacons first, then errands woven through landmarks.
OW.buildQuests = function buildQuests(world) {
  const quests = [];
  const lm = world.landmarks;
  world.beacons.forEach((b, i) => quests.push({
    id: quests.length, kind: 'beacon', beacon: b.id, x: b.x, y: b.y,
    title: `Ignite the ${b.name} Sky-Beacon`,
    detail: `Carry the star-flame to ${b.name} and press F to burn back the Gloom (${i + 1} of 12).`,
    reward: 120, done: false,
  }));
  const errands = [
    ['deliver', 'Carry a sealed letter to', 'The folk there have waited all winter for word.'],
    ['visit', 'Chart the road to', 'Mark it on the Atlas so the light can follow.'],
    ['gather', 'Gather star pearls near', 'They fell when the Gloom swallowed the sky.'],
    ['escort', 'Walk a traveller home to', 'No one should cross the dark alone.'],
    ['survey', 'Survey the view from', 'Count the beacons you can see burning.'],
    ['ring', 'Ring the dawn bell at', 'Let the valley hear that morning is coming.'],
  ];
  for (let i = 0; i < 36; i++) {
    const target = lm[(i * 2 + 5) % lm.length];
    const [kind, verb, detail] = errands[i % errands.length];
    quests.push({
      id: quests.length, kind, x: target.x, y: target.y, landmark: target.id,
      title: `${verb} ${target.name}`,
      detail: `${detail} (${target.biome})`,
      reward: 40 + (i % 5) * 15, done: false,
    });
  }
  return quests; // 12 beacon quests + 36 errands = 48
};

// The active quest is the first unfinished one; beacons can also be lit out of order.
OW.activeQuest = function activeQuest(state) {
  return state.quests.find(q => !q.done) || null;
};

// Advance quest state: arrival completes errands, ignition completes beacon quests.
OW.updateQuests = function updateQuests(state) {
  const q = OW.activeQuest(state);
  state.objective = q ? { x: q.x, y: q.y, quest: q } : null;
  if (!q) return;
  const near = OW.dist(state.player.x, state.player.y, q.x, q.y) < 120;
  if (q.kind === 'beacon') {
    if (state.world.beacons[q.beacon].lit) OW.completeQuest(state, q);
  } else if (near && !state.shot) {
    OW.completeQuest(state, q);
  }
};

OW.completeQuest = function completeQuest(state, q) {
  q.done = true;
  state.gold += q.reward;
  state.questsDone++;
  state.toast = { text: `Quest complete: ${q.title}  (+${q.reward} gold)`, until: state.time + 4.5 };
};

// Ignite the nearest cold beacon: THE mechanic. Beam, bridge of light, Gloom retreats,
// dawn creeps earlier, and the whole atlas HUD counts it.
OW.tryIgniteBeacon = function tryIgniteBeacon(state) {
  const b = state.world.beacons
    .filter(x => !x.lit)
    .sort((p, q) => OW.dist(state.player.x, state.player.y, p.x, p.y) - OW.dist(state.player.x, state.player.y, q.x, q.y))[0];
  if (!b || OW.dist(state.player.x, state.player.y, b.x, b.y) > 190) return false;
  OW.igniteBeacon(state, b);
  return true;
};

OW.igniteBeacon = function igniteBeacon(state, b) {
  if (b.lit) return;
  b.lit = true;
  b.litAt = state.time;
  state.litCount = state.world.beacons.filter(x => x.lit).length;
  state.gold += 100;
  state.toast = {
    text: state.litCount >= 12
      ? 'ALL 12 SKY-BEACONS BURN — DAWN RETURNS TO THE ATLAS!'
      : `${b.name} IGNITED! The Gloom burns back — ${state.litCount} of 12 beacons lit.`,
    until: state.time + 5,
  };
  OW.updateQuests(state);
};

// Star pearls: walk (or ride) over one to collect it.
OW.collectPearls = function collectPearls(state) {
  for (const p of state.world.pearls) {
    if (p.taken) continue;
    if (OW.dist(state.player.x, state.player.y, p.x, p.y) < 46) {
      p.taken = true;
      state.pearlsGot++;
      state.gold += 5;
      if (state.pearlsGot % 25 === 0) {
        state.toast = { text: `${state.pearlsGot} star pearls gathered! The lantern burns brighter.`, until: state.time + 4 };
      }
    }
  }
};

// Draw uncollected star pearls as glowing orbs with a halo.
OW.drawPearls = function drawPearls(ctx, state) {
  const v = OW.view(state);
  for (const p of state.world.pearls) {
    if (p.taken || !v.inView(p.x, p.y, 30)) continue;
    const x = v.x(p.x), y = v.y(p.y) - 14 * v.z + Math.sin(state.time * 2.6 + p.id) * 5 * v.z;
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 30 * v.z);
    halo.addColorStop(0, `hsla(${p.hue} 95% 72% / .8)`); halo.addColorStop(1, `hsla(${p.hue} 95% 72% / 0)`);
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, 30 * v.z, 0, 7); ctx.fill();
    ctx.fillStyle = `hsl(${p.hue} 95% 78%)`;
    ctx.beginPath(); ctx.arc(x, y, 8.5 * v.z, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x - 3 * v.z, y - 3 * v.z, 3 * v.z, 0, 7); ctx.fill();
  }
};
