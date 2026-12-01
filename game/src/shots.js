// The screenshot scenes behind ?shot=start|grow|harvest|late. Each one plays the
// real rules forward from a fresh garden for a fixed number of days, using the
// world's own actions (plant, water, harvest, sell, deliver), so the frame is
// what a short game really looks like and the same seed always gives the same
// frame. The watering can is left in hand in every play scene.
import { CROPS } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, clickPlot, deliverOrder, endDay, refill, selectTool, sellBasket, startGame, waterPlot } from './world.js';

function giveSeeds(world, n) {
  for (const c of CROPS) world.seeds[c.id] = n;
}

function plantRow(world, cropId, indices) {
  selectTool(world, cropId);
  for (const i of indices) clickPlot(world, i);
}

function waterAll(world) {
  selectTool(world, 'can');
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    // Water only: a click would harvest a ripe bed instead, which is a
    // player's move, not the daily round.
    if (p.crop && !p.watered && !p.weed) {
      if (world.water <= 0) refill(world);
      waterPlot(world, i);
    }
  }
}

/** Morning chores: shoo pests, pull weeds, harvest what is ripe (or water what is not), sell a full basket, deliver orders. */
function tend(world) {
  selectTool(world, 'can');
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (p.pest || p.weed) {
      clickPlot(world, i);
      continue;
    }
    if (!p.crop) continue;
    // One click on a planted bed harvests it when ripe, waters it otherwise.
    if (world.water <= 0) refill(world);
    clickPlot(world, i);
  }
  let count = 0;
  for (const c of CROPS) count += world.basket[c.id];
  // Deliver first: the basket's crops are worth more as fulfilled orders.
  for (let i = 0; i < world.orders.length; i += 1) deliverOrder(world, i);
  if (count >= 6) sellBasket(world);
}

function passDay(world) {
  waterAll(world);
  endDay(world);
}

function plantFirstGarden(world) {
  giveSeeds(world, 9);
  world.coins = 80;
  plantRow(world, 'lettuce', [0, 1, 6, 7]);
  plantRow(world, 'carrot', [2, 3, 8]);
  plantRow(world, 'tomato', [4, 5, 9]);
  plantRow(world, 'sunflower', [10, 11]);
  plantRow(world, 'strawberry', [12, 13]);
  plantRow(world, 'pumpkin', [14, 15]);
}

function finishPlay(world) {
  selectTool(world, 'can');
  world.toast = '';
  world.toastUntil = 0;
  world.mouse = { x: 700, y: 320 };
  world.hover = 7;
}

/** Replant every empty bed, cycling through the seed types (late-season upkeep). */
function replant(world) {
  const types = ['lettuce', 'carrot', 'tomato', 'sunflower', 'strawberry', 'pumpkin'];
  let n = 0;
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (p.crop || p.weed) continue;
    const crop = types[n % types.length];
    n += 1;
    if (world.seeds[crop] <= 0) continue;
    selectTool(world, crop);
    clickPlot(world, i);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title over fresh beds. grow: day 3, crops at every stage.
 * harvest: day 4, ripe crops picked into the basket. late: day 9, a full
 * summer garden with orders delivered and coins in hand.
 */
export function stageShot(name, world) {
  if (name !== 'grow' && name !== 'harvest' && name !== 'late') {
    return { screen: SCREEN_TITLE };
  }
  startGame(world);
  plantFirstGarden(world);
  passDay(world); // day 2
  plantRow(world, 'lettuce', [16, 17]);
  plantRow(world, 'carrot', [18]);
  plantRow(world, 'tomato', [19]);
  passDay(world); // day 3
  waterAll(world);
  if (name === 'grow') {
    finishPlay(world);
    return { screen: SCREEN_PLAY };
  }
  // Day 4: pick the ripe lettuce and carrots into the basket — no selling,
  // the basket is the point of this shot — then replant the empty beds.
  selectTool(world, 'can');
  for (const i of [0, 1, 2, 3, 6, 7, 8]) clickPlot(world, i);
  plantRow(world, 'lettuce', [0, 1, 6, 7]);
  plantRow(world, 'carrot', [2, 3, 8]);
  passDay(world); // day 4
  waterAll(world);
  if (name === 'harvest') {
    finishPlay(world);
    return { screen: SCREEN_PLAY };
  }
  // Late season: tend, replant and water through to day 9, the heart of summer.
  while (world.day < 9 && world.screen === SCREEN_PLAY) {
    tend(world);
    giveSeeds(world, 9);
    replant(world);
    passDay(world);
  }
  waterAll(world);
  // Pick a handful of ripe crops for the basket, so the late garden shows a harvest too.
  selectTool(world, 'can');
  let picked = 0;
  for (let i = 0; i < world.plots.length && picked < 5; i += 1) {
    const p = world.plots[i];
    if (!p.crop || p.weed || p.pest) continue;
    const before = world.stats.harvested;
    clickPlot(world, i);
    if (world.stats.harvested > before) picked += 1;
  }
  finishPlay(world);
  return { screen: SCREEN_PLAY };
}
