// EMBERLEAF boot: parse ?seed=N and ?shot=start|grow|harvest|late, build the
// world, run the fixed-step loop and draw every frame. With ?shot= the scene
// is staged synchronously before the first frame, so a screenshot taken after
// load always shows the staged garden.
import { CANVAS_HEIGHT, CANVAS_WIDTH, STEP } from './config.js';
import { SCREEN_TITLE, newWorld, step } from './world.js';
import { draw } from './render.js';
import { applyMute, attachInput } from './input.js';
import { stageShot } from './shots.js';
import { setMuted } from './audio.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext('2d');

let world = newWorld(seed);
let muted = false;

const host = {
  get world() {
    return world;
  },
  restart() {
    world = newWorld(seed);
  },
  toggleMute() {
    muted = !muted;
    setMuted(muted);
    applyMute(muted);
  },
};
attachInput(canvas, host);

if (shot) {
  const staged = stageShot(shot, world);
  world.screen = staged.screen;
}

let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    step(world, STEP);
    acc -= STEP;
  }
  draw(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// The scene is ready to photograph once the first frame has been drawn.
window.__shotReady = true;
window.__emberleaf = { get world() { return world; }, seed, shot };
