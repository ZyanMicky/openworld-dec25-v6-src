// hud-map.js — the big readable HUD: quest tracker, beacon progress, compass,
// minimap with the gold route, inventory panel, and the full Atlas map (M).
'use strict';

OW.panel = function panel(ctx, x, y, w, h, accent) {
  ctx.fillStyle = 'rgba(16,15,34,.86)';
  ctx.strokeStyle = accent || 'rgba(255,179,71,.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
};

// Top-left: title + the beacon mechanic's progress, impossible to miss.
OW.drawTitleHud = function drawTitleHud(ctx, state) {
  OW.panel(ctx, 18, 16, 470, 104);
  ctx.fillStyle = '#ffb347'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('✦ EMBER ATLAS', 38, 56);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Ignite 12 Sky-Beacons to Burn Back the Gloom', 38, 84);
  // 12 beacon pips
  for (let i = 0; i < 12; i++) {
    const x = 46 + i * 30, y = 102, lit = state.world.beacons[i].lit;
    ctx.fillStyle = lit ? '#ffca6a' : '#3c3a5c';
    ctx.strokeStyle = lit ? '#fff3d6' : '#6a6790'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.stroke();
    if (lit) { ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); }
  }
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${state.litCount} / 12 lit`, 412, 110);
};

// Top-right: quest tracker card.
OW.drawQuestHud = function drawQuestHud(ctx, state) {
  const q = OW.activeQuest(state);
  OW.panel(ctx, 852, 16, 410, 104, '#7ae0ff');
  ctx.fillStyle = '#7ae0ff'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`◆ QUEST ${Math.min(state.questsDone + 1, 48)} / 48`, 876, 44);
  if (q) {
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Georgia, serif';
    OW.wrapText(ctx, q.title, 876, 72, 368, 24, 2);
    const d = Math.round(OW.dist(state.player.x, state.player.y, q.x, q.y) / 10);
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(`➤ Follow the gold route — ${d} m`, 876, 110);
  } else {
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('Dawn has returned. The Atlas is yours.', 876, 76);
  }
};

OW.wrapText = function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' '); let line = '', lines = 0;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH); lines++; line = w;
      if (lines >= maxLines) return;
    } else line = line ? line + ' ' + w : w;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineH);
};

// Compass strip across the top centre.
OW.drawCompass = function drawCompass(ctx, state) {
  const cx = 640, w = 298;
  OW.panel(ctx, cx - w / 2, 16, w, 44, 'rgba(255,255,255,.5)');
  const heading = state.player.heading; // radians, 0 = east
  const pts = [['E', 0], ['SE', Math.PI / 4], ['S', Math.PI / 2], ['SW', 3 * Math.PI / 4],
    ['W', Math.PI], ['NW', -3 * Math.PI / 4], ['N', -Math.PI / 2], ['NE', -Math.PI / 4]];
  ctx.textAlign = 'center';
  for (const [label, ang] of pts) {
    let d = ang - heading;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) > 1.15) continue;
    const x = cx + d * 135;
    ctx.fillStyle = label === 'N' ? '#ff5a4e' : '#ffffff';
    ctx.font = label.length === 1 ? 'bold 24px Georgia, serif' : 'bold 16px Georgia, serif';
    ctx.fillText(label, x, 48);
  }
  // Objective tick on the compass
  if (state.objective) {
    const ang = Math.atan2(state.objective.y - state.player.y, state.objective.x - state.player.x);
    let d = ang - heading;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    const x = cx + OW.clamp(d, -1.15, 1.15) * 135;
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath(); ctx.moveTo(x, 22); ctx.lineTo(x + 9, 34); ctx.lineTo(x, 46); ctx.lineTo(x - 9, 34); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.moveTo(cx, 20); ctx.lineTo(cx + 8, 30); ctx.lineTo(cx - 8, 30); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'left';
};

// Bottom-left: inventory + world inventory counts (the title's numbers, live).
OW.drawStatsHud = function drawStatsHud(ctx, state) {
  OW.panel(ctx, 18, 548, 356, 154);
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('🎒 LANTERN-KEEPER', 38, 578);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`🪙 ${state.gold} gold`, 38, 606);
  ctx.fillText(`✦ ${state.pearlsGot} / 400 star pearls`, 38, 634);
  ctx.fillText(`🔥 ${state.litCount} / 12 beacons · ◆ ${state.questsDone} / 48 quests`, 38, 662);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '16px Georgia, serif';
  const biome = OW.biomeAt(state.player.x, state.player.y).name;
  const clock = state.night > 0.55 ? '🌙 Night' : state.night > 0.25 ? '🌇 Dusk' : '☀ Day';
  ctx.fillText(`📍 ${biome} · ${clock} · ${state.riding ? OW.RIDE_NAMES[state.riding.kind] : 'On foot'}`, 38, 688);
};

// Bottom-centre: controls + contextual prompt (E ride / F ignite).
OW.drawPromptHud = function drawPromptHud(ctx, state) {
  const prompt = state.prompt;
  if (prompt) {
    ctx.font = 'bold 24px Georgia, serif';
    const w = ctx.measureText(prompt).width + 52;
    OW.panel(ctx, 640 - w / 2, 622, w, 52, '#ffcf4d');
    ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center';
    ctx.fillText(prompt, 640, 657); ctx.textAlign = 'left';
  } else {
    OW.panel(ctx, 390, 664, 500, 40, 'rgba(255,255,255,.35)');
    ctx.fillStyle = '#e8ecf4'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('WASD move · E ride · F ignite beacon · M atlas map · Shift run', 640, 690);
    ctx.textAlign = 'left';
  }
  if (state.toast && state.time < state.toast.until) {
    ctx.font = 'bold 25px Georgia, serif';
    const w = Math.min(1180, ctx.measureText(state.toast.text).width + 60);
    OW.panel(ctx, 640 - w / 2, 132, w, 56, '#ffcf4d');
    ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center';
    ctx.fillText(state.toast.text, 640, 169); ctx.textAlign = 'left';
  }
};

// Bottom-right minimap: terrain, beacons, gold route, hero arrow, north.
OW.drawMinimap = function drawMinimap(ctx, state) {
  const x0 = 1006, y0 = 446, w = 256, h = 256;
  OW.panel(ctx, x0 - 8, y0 - 8, w + 16, h + 16, '#ffb347');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.clip();
  ctx.drawImage(state.terrain, x0, y0, w, h);
  const mx = (wx) => x0 + (wx / OW.WORLD_W) * w, my = (wy) => y0 + (wy / OW.WORLD_H) * h;
  // Gloom shading where beacons still sleep
  ctx.fillStyle = 'rgba(24,16,56,.38)'; ctx.fillRect(x0, y0, w, h);
  for (const b of state.world.beacons) {
    if (!b.lit) continue;
    const g = ctx.createRadialGradient(mx(b.x), my(b.y), 0, mx(b.x), my(b.y), 46);
    g.addColorStop(0, 'rgba(255,205,92,.85)'); g.addColorStop(1, 'rgba(255,205,92,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx(b.x), my(b.y), 46, 0, 7); ctx.fill();
  }
  // Gold route on the minimap
  if (state.objective) {
    ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = 3.5; ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -state.time * 26;
    ctx.beginPath(); ctx.moveTo(mx(state.player.x), my(state.player.y));
    ctx.lineTo(mx(state.objective.x), my(state.objective.y)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath(); ctx.arc(mx(state.objective.x), my(state.objective.y), 6, 0, 7); ctx.fill();
  }
  for (const b of state.world.beacons) {
    ctx.fillStyle = b.lit ? '#ffca6a' : '#8f8cc0';
    ctx.strokeStyle = '#18142e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(mx(b.x), my(b.y), 5.5, 0, 7); ctx.fill(); ctx.stroke();
  }
  // Hero arrow
  const hx = mx(state.player.x), hy = my(state.player.y), a = state.player.heading;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#147d8a'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(hx + Math.cos(a) * 11, hy + Math.sin(a) * 11);
  ctx.lineTo(hx + Math.cos(a + 2.5) * 8, hy + Math.sin(a + 2.5) * 8);
  ctx.lineTo(hx + Math.cos(a - 2.5) * 8, hy + Math.sin(a - 2.5) * 8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ff5a4e'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('N', x0 + w - 22, y0 + 26);
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('ATLAS · M', x0 + 10, y0 + 24);
};

// The full Atlas map (M): every biome named, 72 landmarks, 12 beacons, gold route.
OW.drawBigMap = function drawBigMap(ctx, state) {
  ctx.fillStyle = 'rgba(10,9,26,.88)'; ctx.fillRect(0, 0, 1280, 720);
  const x0 = 90, y0 = 64, w = 1100, h = 560;
  OW.panel(ctx, x0 - 14, y0 - 14, w + 28, h + 92, '#ffb347');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.clip();
  ctx.drawImage(state.terrain, x0, y0, w, h);
  const mx = (wx) => x0 + (wx / OW.WORLD_W) * w, my = (wy) => y0 + (wy / OW.WORLD_H) * h;
  ctx.fillStyle = 'rgba(24,16,56,.34)'; ctx.fillRect(x0, y0, w, h);
  for (const b of state.world.beacons) {
    if (!b.lit) continue;
    const g = ctx.createRadialGradient(mx(b.x), my(b.y), 0, mx(b.x), my(b.y), 150);
    g.addColorStop(0, 'rgba(255,205,92,.8)'); g.addColorStop(1, 'rgba(255,205,92,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx(b.x), my(b.y), 150, 0, 7); ctx.fill();
  }
  // Beacon chain beams on the map
  const bs = state.world.beacons;
  ctx.strokeStyle = 'rgba(255,205,92,.9)'; ctx.lineWidth = 3;
  for (let i = 0; i < bs.length; i++) {
    const a = bs[i], b = bs[(i + 1) % bs.length];
    if (!a.lit || !b.lit) continue;
    ctx.beginPath(); ctx.moveTo(mx(a.x), my(a.y));
    ctx.quadraticCurveTo((mx(a.x) + mx(b.x)) / 2, Math.min(my(a.y), my(b.y)) - 40, mx(b.x), my(b.y)); ctx.stroke();
  }
  // Landmarks: dots + names for the great ones
  ctx.textAlign = 'center';
  for (const lm of state.world.landmarks) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(mx(lm.x), my(lm.y), 4.4, 0, 7); ctx.fill(); ctx.stroke();
    if (['tower', 'spire', 'harbor', 'gate'].includes(lm.kind)) {
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillStyle = 'rgba(18,16,34,.75)';
      const tw = ctx.measureText(lm.name).width + 12;
      ctx.beginPath(); ctx.roundRect(mx(lm.x) - tw / 2, my(lm.y) - 30, tw, 20, 6); ctx.fill();
      ctx.fillStyle = '#fff3d6'; ctx.fillText(lm.name, mx(lm.x), my(lm.y) - 15);
    }
  }
  // Biome names in great letters
  const biomeLabels = [[2600, 2050, 'EMBERFIELDS'], [700, 1500, 'LANTERNWOOD'], [3600, 3050, 'TIDEWRACK COAST'],
    [2400, 380, 'FROSTMERE'], [4600, 900, 'CINDERSTEP'], [1300, 2900, 'VIOLETMOOR'],
    [4000, 2300, 'GOLDENREACH'], [4200, 3550, 'THE DEEPWATER']];
  ctx.font = 'bold 27px Georgia, serif';
  for (const [x, y, name] of biomeLabels) {
    ctx.fillStyle = 'rgba(18,16,34,.55)';
    ctx.fillText(name, mx(x) + 2, my(y) + 2);
    ctx.fillStyle = 'rgba(255,243,214,.95)';
    ctx.fillText(name, mx(x), my(y));
  }
  // Beacons with names + lit state
  for (const b of bs) {
    ctx.fillStyle = b.lit ? '#ffca6a' : '#5c5890';
    ctx.strokeStyle = b.lit ? '#fff3d6' : '#232040'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(mx(b.x), my(b.y), 10, 0, 7); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = b.lit ? '#ffe9b0' : '#b9b4e0';
    ctx.fillText((b.lit ? '🔥 ' : '○ ') + b.name, mx(b.x), my(b.y) + 30);
  }
  // Gold route + hero
  if (state.objective) {
    ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = 5; ctx.setLineDash([14, 11]);
    ctx.lineDashOffset = -state.time * 40;
    ctx.beginPath(); ctx.moveTo(mx(state.player.x), my(state.player.y));
    ctx.lineTo(mx(state.objective.x), my(state.objective.y)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffcf4d'; ctx.strokeStyle = '#7a4d00'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(mx(state.objective.x), my(state.objective.y), 11, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a4d00'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('!', mx(state.objective.x), my(state.objective.y) + 6);
  }
  const hx = mx(state.player.x), hy = my(state.player.y);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#147d8a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hx, hy, 10, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#147d8a'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('YOU', hx, hy - 18);
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb347'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('✦ THE EMBER ATLAS', x0, y0 + h + 46);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`72 landmarks · 12 sky-beacons (${state.litCount} lit) · 48 quests · 24 rides · 400 star pearls · 96 folk · 8 biomes`, x0, y0 + h + 74);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '16px Georgia, serif';
  ctx.fillText('Gold route = quest · 🔥 = Gloom pushed back · M closes', x0 + 700, y0 + h + 46);
};
