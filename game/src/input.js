// input.js — keyboard and mouse: WASD/arrows to move, E to ride, F to ignite a
// sky-beacon, M for the Atlas map, Shift to run, mouse wheel to zoom, click to walk.
'use strict';

OW.bindInput = function bindInput(state) {
  const keys = state.keys = {};
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === 'm') state.mapOpen = !state.mapOpen;
    if (k === 'e') OW.toggleRide(state);
    if (k === 'f') OW.tryIgniteBeacon(state);
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  state.canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.zoom = OW.clamp(state.zoom * (e.deltaY < 0 ? 1.1 : 0.9), 0.55, 1.6);
  }, { passive: false });
  state.canvas.addEventListener('click', (e) => {
    const r = state.canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (1280 / r.width), sy = (e.clientY - r.top) * (720 / r.height);
    state.clickTarget = {
      x: state.cam.x + (sx - 640) / state.zoom,
      y: state.cam.y + (sy - 360) / state.zoom,
    };
  });
};

// Board or leave the nearest ride.
OW.toggleRide = function toggleRide(state) {
  if (state.riding) {
    state.riding.x = state.player.x + 60; state.riding.y = state.player.y + 30;
    state.riding = null;
    state.toast = { text: 'You step down. The road is yours again.', until: state.time + 3 };
    return;
  }
  const ride = OW.nearestRide(state);
  if (ride) {
    state.riding = ride;
    state.toast = { text: `Aboard the ${OW.RIDE_NAMES[ride.kind]}! Cross the Atlas in style.`, until: state.time + 3.5 };
  }
};

OW.nearestRide = function nearestRide(state) {
  let best = null, bd = 150;
  for (const r of state.world.rides) {
    const d = OW.dist(state.player.x, state.player.y, r.x, r.y);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
};

// Movement vector from keys (or a click target), normalised.
OW.moveVector = function moveVector(state) {
  const k = state.keys || {};
  let dx = (k['d'] || k['arrowright'] ? 1 : 0) - (k['a'] || k['arrowleft'] ? 1 : 0);
  let dy = (k['s'] || k['arrowdown'] ? 1 : 0) - (k['w'] || k['arrowup'] ? 1 : 0);
  if (!dx && !dy && state.clickTarget) {
    const d = OW.dist(state.player.x, state.player.y, state.clickTarget.x, state.clickTarget.y);
    if (d < 24) state.clickTarget = null;
    else { dx = (state.clickTarget.x - state.player.x) / d; dy = (state.clickTarget.y - state.player.y) / d; }
  }
  const len = Math.hypot(dx, dy);
  return len ? { x: dx / len, y: dy / len } : { x: 0, y: 0 };
};
