// EMBERLEAF input: mouse clicks and keys, routed to the world's actions.
// `host` is main.js's handle on the game: host.world (current world),
// host.restart() (a fresh garden with the same seed), host.toggleMute().
import { CROPS, FOOTER, LAYOUT, PANEL, inRect, plotAt } from './config.js';
import { SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE, buySeed, clickPlot, deliverOrder, endDay, refill, selectTool, sellBasket, startGame, togglePause } from './world.js';
import { setMuted, unlockAudio } from './audio.js';

function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function handleClick(host, px, py) {
  const world = host.world;
  unlockAudio();
  if (world.screen === SCREEN_TITLE) {
    startGame(world);
    return;
  }
  if (world.screen === SCREEN_OVER) {
    host.restart();
    return;
  }
  if (world.screen === SCREEN_PAUSE) {
    if (inRect(px, py, FOOTER.pause)) togglePause(world);
    return;
  }
  if (world.screen !== SCREEN_PLAY) return;
  // Footer buttons.
  if (inRect(px, py, FOOTER.endDay)) {
    endDay(world);
    return;
  }
  if (inRect(px, py, FOOTER.pause)) {
    togglePause(world);
    return;
  }
  // Seed shop: the BUY button, or the row itself to hold that seed.
  for (let i = 0; i < CROPS.length; i += 1) {
    if (inRect(px, py, PANEL.seedBuy(i))) {
      buySeed(world, CROPS[i].id);
      return;
    }
    if (inRect(px, py, PANEL.seedRow(i))) {
      selectTool(world, CROPS[i].id);
      return;
    }
  }
  // Basket: sell everything.
  if (inRect(px, py, PANEL.sellButton)) {
    sellBasket(world);
    return;
  }
  // Orders: deliver the one whose button was clicked.
  for (let i = 0; i < world.orders.length; i += 1) {
    if (inRect(px, py, PANEL.orderDeliver(i))) {
      deliverOrder(world, i);
      return;
    }
  }
  // The well refills the can.
  if (inRect(px, py, PANEL.well)) {
    refill(world);
    return;
  }
  // The garden beds.
  const plot = plotAt(px, py);
  if (plot >= 0) clickPlot(world, plot);
}

export function attachInput(canvas, host) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toCanvas(canvas, event);
    const world = host.world;
    world.mouse = { x, y };
    world.hover = world.screen === SCREEN_PLAY ? plotAt(x, y) : -1;
  });
  canvas.addEventListener('click', (event) => {
    const { x, y } = toCanvas(canvas, event);
    handleClick(host, x, y);
  });
  window.addEventListener('keydown', (event) => {
    const world = host.world;
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      host.toggleMute();
      return;
    }
    if (world.screen === SCREEN_TITLE && (key === 'enter' || key === ' ')) {
      unlockAudio();
      startGame(world);
      return;
    }
    if (world.screen === SCREEN_OVER && (key === 'r' || key === 'enter' || key === ' ')) {
      host.restart();
      return;
    }
    if (key === 'p') {
      togglePause(world);
      return;
    }
    if (key === 'r') {
      host.restart();
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (key >= '1' && key <= String(CROPS.length)) {
      selectTool(world, CROPS[Number(key) - 1].id);
      return;
    }
    if (key === 'q') {
      selectTool(world, 'can');
      return;
    }
    if (key === ' ') {
      event.preventDefault();
      endDay(world);
    }
  });
}

/** Apply the mute flag to the audio module (main.js owns the state). */
export function applyMute(muted) {
  setMuted(muted);
}
