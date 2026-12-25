// vehicles.js — the 24 rides: sailboats, karts, balloons and the sky-train.
// Press E beside one to board; each crosses the atlas its own way.
'use strict';

OW.RIDE_NAMES = { sailboat: 'Sailboat', kart: 'Ember Kart', balloon: 'Sky Balloon', skytrain: 'Sky-Train' };
OW.RIDE_SPEED = { sailboat: 340, kart: 430, balloon: 300, skytrain: 560 };

// Draw one ride big and readable, hero aboard when ridden.
OW.drawRide = function drawRide(ctx, ride, x, y, z, time, ridden) {
  const s = z * 1.15, dir = Math.cos(ride.angle) >= 0 ? 1 : -1;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(0, 26 * s, 52 * s, 11 * s, 0, 0, 7); ctx.fill();
  if (ride.kind === 'sailboat') {
    ctx.fillStyle = 'rgba(255,255,255,.55)'; // wake
    ctx.beginPath(); ctx.ellipse(-56 * s, 22 * s, 34 * s, 7 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = `hsl(${ride.hue} 55% 40%)`;
    ctx.beginPath(); ctx.moveTo(-58 * s, 4 * s); ctx.lineTo(58 * s, 4 * s); ctx.lineTo(38 * s, 30 * s); ctx.lineTo(-38 * s, 30 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a33'; ctx.fillRect(-3 * s, -96 * s, 6 * s, 102 * s);
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.moveTo(4 * s, -94 * s); ctx.lineTo(4 * s, -8 * s); ctx.lineTo(52 * s, -8 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `hsl(${ride.hue} 75% 58%)`;
    ctx.beginPath(); ctx.moveTo(-6 * s, -88 * s); ctx.lineTo(-6 * s, -10 * s); ctx.lineTo(-42 * s, -10 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a4e';
    ctx.beginPath(); ctx.moveTo(0, -96 * s); ctx.lineTo(26 * s, -90 * s); ctx.lineTo(0, -83 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(50 * s, -4 * s, 6 * s, 0, 7); ctx.fill();
  } else if (ride.kind === 'kart') {
    ctx.fillStyle = `hsl(${ride.hue} 70% 48%)`;
    ctx.beginPath(); ctx.roundRect(-52 * s, -16 * s, 104 * s, 30 * s, 12 * s); ctx.fill();
    ctx.fillStyle = `hsl(${ride.hue} 70% 62%)`;
    ctx.beginPath(); ctx.roundRect(-30 * s, -38 * s, 52 * s, 28 * s, 10 * s); ctx.fill();
    ctx.fillStyle = '#bfe3f2'; ctx.fillRect(2 * s, -34 * s, 16 * s, 18 * s);
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(50 * s, -4 * s, 7 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#22242e';
    for (const dx of [-34, 34]) { ctx.beginPath(); ctx.arc(dx * s, 16 * s, 15 * s, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e8ecf4';
    for (const dx of [-34, 34]) { ctx.beginPath(); ctx.arc(dx * s, 16 * s, 6.5 * s, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,170,80,.85)'; // ember exhaust
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((-58 - i * 13) * s, (2 + Math.sin(time * 12 + i) * 4) * s, (6 - i) * s, 0, 7); ctx.fill(); }
  } else if (ride.kind === 'balloon') {
    const bob = Math.sin(time * 1.3 + ride.id) * 7 * s;
    ctx.translate(0, bob - 30 * s);
    // Vertical gores clipped to the envelope: reads as a balloon at any size.
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, -118 * s, 86 * s, 94 * s, 0, 0, 7); ctx.clip();
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = `hsl(${(ride.hue + i * 36) % 360} 72% ${50 + (i % 2) * 14}%)`;
      ctx.fillRect((-86 + i * 24.6) * s, -214 * s, 25 * s, 194 * s);
    }
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.ellipse(-34 * s, -152 * s, 26 * s, 44 * s, -0.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(58,44,28,.6)'; ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.ellipse(0, -118 * s, 86 * s, 94 * s, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 3.5 * s;
    for (const dx of [-52, 52]) { ctx.beginPath(); ctx.moveTo(dx * s, -48 * s); ctx.lineTo(dx * 0.5 * s, 14 * s); ctx.stroke(); }
    ctx.fillStyle = '#8a6a45'; ctx.fillRect(-30 * s, 12 * s, 60 * s, 36 * s);
    ctx.fillStyle = '#6b4a33'; ctx.fillRect(-30 * s, 12 * s, 60 * s, 9 * s);
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(0, 2 * s, 10 * s, 0, 7); ctx.fill();
  } else { // skytrain: a little locomotive with two cars, riding the wind
    const bob = Math.sin(time * 2 + ride.id) * 4 * s;
    ctx.translate(0, bob - 30 * s);
    for (let car = 2; car >= 0; car--) {
      const cx = -car * 92 * s;
      ctx.fillStyle = `hsl(${(ride.hue + car * 50) % 360} 62% 46%)`;
      ctx.beginPath(); ctx.roundRect(cx - 42 * s, -34 * s, 84 * s, 46 * s, 10 * s); ctx.fill();
      ctx.fillStyle = '#3a2c1c'; ctx.fillRect(cx - 46 * s, -44 * s, 92 * s, 12 * s);
      ctx.fillStyle = '#ffd97a';
      for (let i = 0; i < 3; i++) ctx.fillRect(cx + (-30 + i * 24) * s, -24 * s, 15 * s, 18 * s);
      ctx.fillStyle = '#22242e';
      for (const dx of [-26, 26]) { ctx.beginPath(); ctx.arc(cx + dx * s, 16 * s, 11 * s, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = '#4c4a63'; ctx.fillRect(28 * s, -66 * s, 16 * s, 26 * s); // chimney
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 4; i++) {
      const ph = (time * 0.9 + i / 4) % 1;
      ctx.beginPath(); ctx.arc((36 - ph * 60) * s, (-72 - ph * 34) * s, (7 + ph * 13) * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(44 * s, -12 * s, 8 * s, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (ridden) OW.drawHero(ctx, x, y - 34 * z, z * 0.92, time, true);
};

// The hero: a big readable lantern-keeper in a teal cloak with a star-flame lantern.
OW.drawHero = function drawHero(ctx, x, y, z, time, riding) {
  const s = z * 1.5, step = riding ? 0 : Math.sin(time * 9) * 5 * s;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 30 * s, 24 * s, 7 * s, 0, 0, 7); ctx.fill();
  // Lantern glow
  const glow = ctx.createRadialGradient(x + 30 * s, y - 6 * s, 0, x + 30 * s, y - 6 * s, 86 * s);
  glow.addColorStop(0, 'rgba(255,205,92,.55)'); glow.addColorStop(1, 'rgba(255,205,92,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + 30 * s, y - 6 * s, 86 * s, 0, 7); ctx.fill();
  // Legs + boots
  ctx.fillStyle = '#3a3f5c';
  ctx.fillRect(x - 13 * s, y + 8 * s, 10 * s, 20 * s + step);
  ctx.fillRect(x + 4 * s, y + 8 * s, 10 * s, 20 * s - step);
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x - 15 * s, y + 26 * s + step, 15 * s, 7 * s);
  ctx.fillRect(x + 3 * s, y + 26 * s - step, 15 * s, 7 * s);
  // Cloak body
  ctx.fillStyle = '#147d8a';
  ctx.beginPath();
  ctx.moveTo(x - 21 * s, y + 16 * s); ctx.quadraticCurveTo(x - 24 * s, y - 30 * s, x, y - 36 * s);
  ctx.quadraticCurveTo(x + 24 * s, y - 30 * s, x + 21 * s, y + 16 * s);
  ctx.quadraticCurveTo(x, y + 24 * s, x - 21 * s, y + 16 * s); ctx.fill();
  ctx.fillStyle = '#0f5f6b';
  ctx.beginPath(); ctx.moveTo(x, y - 36 * s); ctx.quadraticCurveTo(x + 24 * s, y - 30 * s, x + 21 * s, y + 16 * s);
  ctx.quadraticCurveTo(x + 8 * s, y + 20 * s, x, y + 18 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.fillRect(x - 18 * s, y - 2 * s, 36 * s, 7 * s); // sash
  // Head, hair, face
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x, y - 48 * s, 16 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a2c17';
  ctx.beginPath(); ctx.arc(x, y - 54 * s, 16.5 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(x - 17 * s, y - 56 * s, 7 * s, 22 * s); ctx.fillRect(x + 10 * s, y - 56 * s, 7 * s, 22 * s);
  ctx.fillStyle = '#26221e';
  ctx.beginPath(); ctx.arc(x - 6 * s, y - 47 * s, 2.2 * s, 0, 7); ctx.arc(x + 6 * s, y - 47 * s, 2.2 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a86a4a'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.arc(x, y - 41 * s, 6 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  // Scarf + arm holding the star-flame lantern
  ctx.fillStyle = '#e8483f'; ctx.fillRect(x - 15 * s, y - 36 * s, 30 * s, 9 * s);
  ctx.strokeStyle = '#147d8a'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 16 * s, y - 20 * s); ctx.lineTo(x + 30 * s, y - 10 * s); ctx.stroke();
  ctx.fillStyle = '#3a2c1c'; ctx.fillRect(x + 21 * s, y - 16 * s, 18 * s, 22 * s);
  ctx.fillStyle = '#ffca6a'; ctx.fillRect(x + 24 * s, y - 13 * s, 12 * s, 16 * s);
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(x + 30 * s, y - 5 * s, 4.5 * s, 0, 7); ctx.fill();
};

// A folk of the atlas: small cloaked wanderer with a name when close.
OW.drawFolk = function drawFolk(ctx, f, x, y, z, time, showName) {
  const s = z, bob = Math.abs(Math.sin(time * 6 + f.phase)) * 3 * s;
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 20 * s, 15 * s, 5 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = `hsl(${f.hue} 55% 46%)`;
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y + 18 * s - bob); ctx.quadraticCurveTo(x - 15 * s, y - 18 * s - bob, x, y - 22 * s - bob);
  ctx.quadraticCurveTo(x + 15 * s, y - 18 * s - bob, x + 14 * s, y + 18 * s - bob);
  ctx.quadraticCurveTo(x, y + 23 * s - bob, x - 14 * s, y + 18 * s - bob); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x, y - 30 * s - bob, 10.5 * s, 0, 7); ctx.fill();
  ctx.fillStyle = `hsl(${(f.hue + 120) % 360} 60% 38%)`;
  ctx.beginPath(); ctx.arc(x, y - 34 * s - bob, 11 * s, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 14 * s, y - 36 * s - bob, 28 * s, 4.5 * s); // hat brim
  if (showName) {
    ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(18,16,34,.8)';
    const w = ctx.measureText(f.name).width + 16;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 66 * s - bob, w, 21, 6); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.fillText(f.name, x, y - 51 * s - bob);
    ctx.textAlign = 'left';
  }
};
