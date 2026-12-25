// landmarks.js — the 72 named landmarks and the 12 sky-beacons. Igniting a beacon
// fires a beam of light to the next beacon and raises a walkable bridge of light:
// the signature mechanic that burns the Gloom back across the atlas.
'use strict';

// A readable name plate, sized to survive being shrunk in a contact sheet.
OW.drawLabel = function drawLabel(ctx, x, y, text, sub, accent) {
  ctx.font = 'bold 17px Georgia, serif';
  const w = Math.max(ctx.measureText(text).width, sub ? ctx.measureText(sub).width * 0.8 : 0) + 22;
  ctx.fillStyle = 'rgba(18,16,34,.82)';
  ctx.strokeStyle = accent || '#ffb347'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 26, w, sub ? 44 : 30, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 6);
  if (sub) { ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#ffd97a'; ctx.fillText(sub, x, y + 12); }
  ctx.textAlign = 'left';
};

// Each landmark kind gets its own silhouette: tower, spire, falls, gate and friends.
OW.drawLandmark = function drawLandmark(ctx, lm, x, y, z, night, time) {
  const s = z, hue = (lm.seed % 360);
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 10 * s, 44 * s, 11 * s, 0, 0, 7); ctx.fill();
  const stone = night > 0.5 ? '#7d8494' : '#b9c0cc', darkStone = night > 0.5 ? '#565d6e' : '#8d97a8';
  const roof = `hsl(${hue} 55% ${night > 0.5 ? 34 : 46}%)`;
  const win = night > 0.3 ? '#ffd97a' : '#cfeaf7';
  switch (lm.kind) {
    case 'tower': case 'spire': {
      const hgt = (lm.kind === 'spire' ? 168 : 128) * s;
      ctx.fillStyle = stone; ctx.fillRect(x - 22 * s, y - hgt, 44 * s, hgt);
      ctx.fillStyle = darkStone; ctx.fillRect(x + 6 * s, y - hgt, 16 * s, hgt);
      ctx.fillStyle = roof;
      ctx.beginPath(); ctx.moveTo(x - 30 * s, y - hgt); ctx.lineTo(x, y - hgt - 52 * s); ctx.lineTo(x + 30 * s, y - hgt); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff5a4e'; // pennant
      ctx.beginPath(); ctx.moveTo(x, y - hgt - 52 * s); ctx.lineTo(x + 30 * s, y - hgt - 44 * s); ctx.lineTo(x, y - hgt - 36 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = win;
      for (let i = 0; i < 4; i++) ctx.fillRect(x - 6 * s, y - hgt + (18 + i * 30) * s, 12 * s, 16 * s);
      break;
    }
    case 'shrine': {
      ctx.fillStyle = stone; ctx.fillRect(x - 40 * s, y - 12 * s, 80 * s, 14 * s);
      for (const dx of [-32, -11, 11, 32]) { ctx.fillStyle = darkStone; ctx.fillRect(x + (dx - 5) * s, y - 74 * s, 10 * s, 64 * s); }
      ctx.fillStyle = roof;
      ctx.beginPath(); ctx.moveTo(x - 50 * s, y - 74 * s); ctx.lineTo(x, y - 112 * s); ctx.lineTo(x + 50 * s, y - 74 * s); ctx.closePath(); ctx.fill();
      const glow = 0.6 + 0.4 * Math.sin(time * 3 + lm.seed);
      ctx.fillStyle = `rgba(255,205,92,${glow})`;
      ctx.beginPath(); ctx.arc(x, y - 40 * s, 13 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(x, y - 40 * s, 6 * s, 0, 7); ctx.fill();
      break;
    }
    case 'ruin': {
      ctx.fillStyle = darkStone;
      ctx.fillRect(x - 44 * s, y - 62 * s, 16 * s, 62 * s);
      ctx.fillRect(x + 26 * s, y - 88 * s, 16 * s, 88 * s);
      ctx.fillRect(x - 44 * s, y - 96 * s, 86 * s, 15 * s);
      ctx.fillRect(x - 8 * s, y - 40 * s, 14 * s, 40 * s);
      ctx.fillStyle = '#4d8a52'; // ivy
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x + (-38 + i * 13) * s, y - (70 + (i % 3) * 12) * s, 9 * s, 0, 7); ctx.fill(); }
      break;
    }
    case 'gate': {
      ctx.fillStyle = stone;
      ctx.fillRect(x - 52 * s, y - 104 * s, 22 * s, 104 * s);
      ctx.fillRect(x + 30 * s, y - 104 * s, 22 * s, 104 * s);
      ctx.fillRect(x - 58 * s, y - 126 * s, 116 * s, 26 * s);
      ctx.fillStyle = roof;
      ctx.beginPath(); ctx.moveTo(x - 64 * s, y - 126 * s); ctx.lineTo(x, y - 166 * s); ctx.lineTo(x + 64 * s, y - 126 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = win; ctx.fillRect(x - 7 * s, y - 120 * s, 14 * s, 16 * s);
      break;
    }
    case 'falls': {
      ctx.fillStyle = darkStone;
      ctx.beginPath(); ctx.moveTo(x - 56 * s, y + 8 * s); ctx.lineTo(x - 30 * s, y - 118 * s); ctx.lineTo(x + 34 * s, y - 118 * s); ctx.lineTo(x + 58 * s, y + 8 * s); ctx.closePath(); ctx.fill();
      const grad = ctx.createLinearGradient(0, y - 118 * s, 0, y + 14 * s);
      grad.addColorStop(0, '#bfeaff'); grad.addColorStop(1, '#3d9cc4');
      ctx.fillStyle = grad; ctx.fillRect(x - 17 * s, y - 116 * s, 34 * s, 128 * s);
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 5; i++) {
        const yy = y - 110 * s + ((time * 160 + i * 31) % 118) * s;
        ctx.fillRect(x - 13 * s + (i % 3) * 9 * s, yy, 5 * s, 20 * s);
      }
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(x, y + 14 * s, 44 * s, 11 * s, 0, 0, 7); ctx.fill();
      break;
    }
    case 'bridge': {
      ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 20 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 84 * s, y + 6 * s); ctx.quadraticCurveTo(x, y - 44 * s, x + 84 * s, y + 6 * s); ctx.stroke();
      ctx.strokeStyle = '#c8a86b'; ctx.lineWidth = 12 * s;
      ctx.beginPath(); ctx.moveTo(x - 84 * s, y + 2 * s); ctx.quadraticCurveTo(x, y - 48 * s, x + 84 * s, y + 2 * s); ctx.stroke();
      ctx.fillStyle = '#6b4a33';
      for (const dx of [-70, -35, 0, 35, 70]) ctx.fillRect(x + (dx - 3) * s, y - (30 - Math.abs(dx) * 0.32) * s, 6 * s, 34 * s);
      break;
    }
    case 'mill': {
      ctx.fillStyle = stone; ctx.fillRect(x - 24 * s, y - 96 * s, 48 * s, 96 * s);
      ctx.fillStyle = roof;
      ctx.beginPath(); ctx.moveTo(x - 32 * s, y - 96 * s); ctx.lineTo(x, y - 132 * s); ctx.lineTo(x + 32 * s, y - 96 * s); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(x, y - 104 * s); ctx.rotate(time * 0.7 + lm.seed);
      ctx.fillStyle = '#f2e4c4';
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-5 * s, -62 * s, 16 * s, 58 * s); }
      ctx.restore();
      ctx.fillStyle = win; ctx.fillRect(x - 6 * s, y - 60 * s, 12 * s, 15 * s);
      break;
    }
    case 'harbor': {
      ctx.fillStyle = '#8a6a45'; ctx.fillRect(x - 78 * s, y - 6 * s, 156 * s, 14 * s);
      for (const dx of [-66, -22, 22, 66]) ctx.fillRect(x + (dx - 4) * s, y + 6 * s, 8 * s, 26 * s);
      ctx.fillStyle = stone; ctx.fillRect(x - 14 * s, y - 118 * s, 28 * s, 112 * s); // lighthouse
      ctx.fillStyle = '#e8483f';
      ctx.fillRect(x - 14 * s, y - 96 * s, 28 * s, 18 * s); ctx.fillRect(x - 14 * s, y - 58 * s, 28 * s, 18 * s);
      const beam = 0.35 + 0.3 * Math.sin(time * 1.4 + lm.seed);
      ctx.fillStyle = `rgba(255,230,150,${beam})`;
      ctx.beginPath(); ctx.moveTo(x, y - 126 * s); ctx.lineTo(x + 150 * s, y - 158 * s); ctx.lineTo(x + 150 * s, y - 96 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(x, y - 126 * s, 11 * s, 0, 7); ctx.fill();
      break;
    }
    case 'grove': {
      for (const [dx, dy, sc] of [[-40, 6, 1.5], [38, 10, 1.3], [0, -14, 2.0]]) {
        OW.drawTree(ctx, x + dx * s, y + dy * s, sc * s, OW.biomeAt(lm.x, lm.y), night);
      }
      ctx.fillStyle = 'rgba(255,217,122,.9)';
      for (let i = 0; i < 8; i++) {
        const a = time * 0.9 + i * 0.785;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 52 * s, y - 60 * s + Math.sin(a * 2) * 16 * s, 4 * s, 0, 7); ctx.fill();
      }
      break;
    }
    default: { // village / market: a fountain plaza the houses gather around
      ctx.fillStyle = '#cbb98d';
      ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 62 * s, 20 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#3d9cc4';
      ctx.beginPath(); ctx.ellipse(x, y + 6 * s, 40 * s, 14 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = stone; ctx.fillRect(x - 5 * s, y - 44 * s, 10 * s, 46 * s);
      ctx.fillStyle = 'rgba(190,235,255,.9)';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 20 * s, y - 30 * s + Math.abs(Math.sin(time * 4 + i)) * 8 * s, 4 * s, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(x, y - 52 * s, 8 * s, 0, 7); ctx.fill();
    }
  }
};

// A sky-beacon: a giant lantern tower, dark and gloom-wreathed until ignited,
// then a pillar of fire with a beam chained to the next lit beacon.
OW.drawBeacon = function drawBeacon(ctx, b, x, y, z, night, time) {
  const s = z;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath(); ctx.ellipse(x + 10 * s, y + 12 * s, 58 * s, 14 * s, 0, 0, 7); ctx.fill();
  // Stone plaza the tower stands on, ringed with little lanterns
  ctx.fillStyle = b.lit ? '#cbb98d' : '#5c5890';
  ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 86 * s, 24 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = b.lit ? '#ffb347' : '#8f8cc0'; ctx.lineWidth = 3.5 * s;
  ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 86 * s, 24 * s, 0, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = b.lit ? '#ffca6a' : '#3c3a5c';
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 78 * s, y + 8 * s + Math.sin(a) * 21 * s, 5.5 * s, 0, 7); ctx.fill();
  }
  // Stone tripod tower
  ctx.fillStyle = b.lit ? '#8d7a5e' : '#4c4a63';
  ctx.beginPath();
  ctx.moveTo(x - 46 * s, y + 8 * s); ctx.lineTo(x - 16 * s, y - 150 * s);
  ctx.lineTo(x + 16 * s, y - 150 * s); ctx.lineTo(x + 46 * s, y + 8 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath(); ctx.moveTo(x - 15 * s, y - 150 * s); ctx.lineTo(x, y - 150 * s); ctx.lineTo(x - 8 * s, y + 8 * s); ctx.lineTo(x - 40 * s, y + 8 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = b.lit ? '#ffb347' : '#6a6790'; ctx.lineWidth = 5 * s;
  for (const yy of [-46, -92, -138]) { ctx.beginPath(); ctx.moveTo(x - (30 + yy * -0.12) * s, y + yy * s); ctx.lineTo(x + (30 + yy * -0.12) * s, y + yy * s); ctx.stroke(); }
  // The great lantern
  const ly = y - 196 * s, flick = b.lit ? 1 + 0.10 * Math.sin(time * 9 + b.id * 3) : 1;
  if (b.lit) {
    const halo = ctx.createRadialGradient(x, ly, 0, x, ly, 190 * s);
    halo.addColorStop(0, 'rgba(255,190,80,.75)'); halo.addColorStop(0.4, 'rgba(255,140,50,.32)'); halo.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, ly, 190 * s, 0, 7); ctx.fill();
    // Pillar of light into the sky
    const pillar = ctx.createLinearGradient(0, ly, 0, ly - 460 * s);
    pillar.addColorStop(0, 'rgba(255,220,140,.85)'); pillar.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = pillar;
    ctx.beginPath(); ctx.moveTo(x - 13 * s, ly); ctx.lineTo(x - 30 * s, ly - 460 * s); ctx.lineTo(x + 30 * s, ly - 460 * s); ctx.lineTo(x + 13 * s, ly); ctx.closePath(); ctx.fill();
  } else {
    // Gloom tendrils coiling round the cold lantern
    ctx.strokeStyle = 'rgba(120,90,220,.65)'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let t = 0; t <= 1.01; t += 0.12) {
        const a = t * 6.5 + time * 0.8 + i * 2.1;
        const px = x + Math.cos(a) * (44 - t * 16) * s, py = ly + 90 * s - t * 150 * s;
        t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.moveTo(x - 46 * s, ly - 34 * s); ctx.lineTo(x, ly - 78 * s); ctx.lineTo(x + 46 * s, ly - 34 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = b.lit ? '#ffca6a' : '#2c2a44';
  ctx.beginPath(); ctx.roundRect(x - 34 * s * flick, ly - 34 * s, 68 * s * flick, 72 * s, 14 * s); ctx.fill();
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.roundRect(x - 34 * s * flick, ly - 34 * s, 68 * s * flick, 72 * s, 14 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, ly - 34 * s); ctx.lineTo(x, ly + 38 * s); ctx.stroke();
  if (b.lit) {
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.ellipse(x, ly + 4 * s, 15 * s * flick, 24 * s * flick, 0, 0, 7); ctx.fill();
    // Rising embers
    ctx.fillStyle = 'rgba(255,180,80,.95)';
    for (let i = 0; i < 12; i++) {
      const ph = (time * 0.35 + i / 12 + b.id * 0.13) % 1;
      ctx.beginPath();
      ctx.arc(x + Math.sin(ph * 9 + i) * 34 * s, ly - ph * 300 * s, (4.5 - ph * 3) * s, 0, 7);
      ctx.fill();
    }
  }
  // Ignition shockwave ring, fresh from the press of F
  const age = time - b.litAt;
  if (b.lit && age < 2.2) {
    ctx.strokeStyle = `rgba(255,205,92,${1 - age / 2.2})`; ctx.lineWidth = 8 * s;
    ctx.beginPath(); ctx.ellipse(x, y, age * 420 * s, age * 420 * s * 0.62, 0, 0, 7); ctx.stroke();
  }
};

// Beams + bridges of light chaining lit beacons together across the dark.
OW.drawBeaconChain = function drawBeaconChain(ctx, state) {
  const v = OW.view(state), beacons = state.world.beacons;
  for (let i = 0; i < beacons.length; i++) {
    const a = beacons[i], b = beacons[(i + 1) % beacons.length];
    if (!a.lit || !b.lit) continue;
    const ax = v.x(a.x), ay = v.y(a.y) - 196 * v.z, bx = v.x(b.x), by = v.y(b.y) - 196 * v.z;
    if ((ax < -200 && bx < -200) || (ax > 1480 && bx > 1480)) continue;
    const mx = (ax + bx) / 2, my = Math.min(ay, by) - 130 * v.z;
    for (const [w, col] of [[15, 'rgba(255,150,50,.30)'], [7, 'rgba(255,205,92,.75)'], [3, '#fff3d6']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * v.z; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
    }
    // Sparks travelling the beam
    ctx.fillStyle = '#ffe9b0';
    for (let k = 0; k < 5; k++) {
      const t = (state.time * 0.14 + k / 5 + i * 0.07) % 1;
      const px = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx;
      const py = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by;
      ctx.beginPath(); ctx.arc(px, py, 5 * v.z, 0, 7); ctx.fill();
    }
  }
};

// The gold route: a dashed ribbon of light from the hero to the current objective.
OW.drawGoldRoute = function drawGoldRoute(ctx, state) {
  const target = state.objective;
  if (!target) return;
  const v = OW.view(state);
  const ax = v.x(state.player.x), ay = v.y(state.player.y) - 30 * v.z;
  const bx = v.x(target.x), by = v.y(target.y) - 60 * v.z;
  const mx = (ax + bx) / 2, my = Math.min(ay, by) - 60 * v.z;
  ctx.strokeStyle = 'rgba(255,190,60,.9)'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]);
  ctx.lineDashOffset = -state.time * 70;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
  ctx.setLineDash([]);
  // Bouncing objective marker
  const bob = Math.sin(state.time * 4) * 8;
  ctx.fillStyle = '#ffcf4d'; ctx.strokeStyle = '#7a4d00'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx, by - 46 + bob); ctx.lineTo(bx + 20, by - 78 + bob); ctx.lineTo(bx, by - 110 + bob); ctx.lineTo(bx - 20, by - 78 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a4d00'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('!', bx, by - 68 + bob); ctx.textAlign = 'left';
};
