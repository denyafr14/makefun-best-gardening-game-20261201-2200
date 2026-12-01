// EMBERLEAF world: the garden's state and every rule that changes it.
// The renderer only reads this state; the input only calls these actions.
import { CROPS, DAY_LENGTH, GOAL_COINS, GRID_COLS, GRID_ROWS, SEASONS, START_COINS, TOTAL_DAYS, WATER_MAX, cropById } from './config.js';
import { mulberry32, randInt, randPick, randShuffle } from './random.js';
import { sfx } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

/** Which season a day belongs to (1-based day). */
export function seasonForDay(day) {
  let seen = 0;
  for (let i = 0; i < SEASONS.length; i += 1) {
    seen += SEASONS[i].days;
    if (day <= seen) return SEASONS[i];
  }
  return SEASONS[SEASONS.length - 1];
}

/** Growth points a watered day gives a crop in the current season. */
function growthPerDay(crop, seasonName) {
  return crop.season === seasonName ? 1.5 : 1;
}

/** Watered days a crop needs to mature in the current season. */
function daysToMature(crop, seasonName) {
  return crop.days + (crop.season === seasonName ? 0 : 1);
}

/** Visible growth stage of a plot: -1 empty, 0 sprout, 1 growing, 2 budding, 3 mature. */
export function stageOf(plot, seasonName) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const need = daysToMature(crop, seasonName);
  if (plot.points >= need) return 3;
  return Math.min(2, Math.floor((plot.points / need) * 3));
}

function emptyPlot() {
  return { crop: null, points: 0, watered: false, dryDays: 0, weed: false, pest: false };
}

function makeOrders(rng) {
  const pool = [
    { crop: 'lettuce', need: 5 },
    { crop: 'carrot', need: 4 },
    { crop: 'tomato', need: 4 },
    { crop: 'sunflower', need: 3 },
    { crop: 'strawberry', need: 3 },
    { crop: 'pumpkin', need: 2 },
  ];
  return randShuffle(rng, pool).slice(0, 3).map((o) => {
    const crop = cropById(o.crop);
    return { crop: o.crop, need: o.need, reward: o.need * crop.sell + 8, done: false };
  });
}

/** A fresh garden. `seed` drives weeds, pests and the market orders. */
export function newWorld(seed) {
  const rng = mulberry32(seed);
  const seeds = {};
  const basket = {};
  for (const c of CROPS) {
    seeds[c.id] = 0;
    basket[c.id] = 0;
  }
  seeds.lettuce = 2;
  seeds.carrot = 1;
  seeds.tomato = 1;
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) plots.push(emptyPlot());
  return {
    seed,
    rng,
    screen: SCREEN_TITLE,
    time: 0,
    day: 1,
    dayTime: 0,
    coins: START_COINS,
    water: WATER_MAX,
    tool: 'can',
    seeds,
    basket,
    orders: makeOrders(rng),
    plots,
    hover: -1,
    mouse: { x: 0, y: 0 },
    toast: '',
    toastUntil: 0,
    result: null,
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, weedsPulled: 0, pestsShooed: 0, withered: 0 },
  };
}

function say(world, text) {
  world.toast = text;
  world.toastUntil = world.time + 2.5;
}

/** Advance the clock; the day ends on its own when its time runs out. */
export function step(world, dt) {
  world.time += dt;
  if (world.screen !== SCREEN_PLAY) return;
  world.dayTime += dt;
  if (world.dayTime >= DAY_LENGTH) endDay(world);
}

function spawnWeeds(world) {
  const count = randInt(world.rng, 1, 2);
  for (let n = 0; n < count; n += 1) {
    const free = world.plots.map((p, i) => (p.weed ? -1 : i)).filter((i) => i >= 0);
    if (free.length === 0) return;
    world.plots[randPick(world.rng, free)].weed = true;
  }
}

function spawnPest(world) {
  if (world.day < 4) return;
  if (world.rng() > 0.45) return;
  const planted = world.plots.map((p, i) => (p.crop && !p.pest ? i : -1)).filter((i) => i >= 0);
  if (planted.length === 0) return;
  world.plots[randPick(world.rng, planted)].pest = true;
}

/** Close the day: grow what was watered, dry what was not, then a new day. */
export function endDay(world) {
  if (world.screen !== SCREEN_PLAY) return;
  const season = seasonForDay(world.day).name;
  for (const plot of world.plots) {
    if (!plot.crop) {
      plot.watered = false;
      continue;
    }
    if (plot.pest) {
      plot.points = Math.max(0, plot.points - 1);
      plot.pest = false;
      say(world, 'A pest nibbled a crop!');
    }
    if (plot.weed) {
      // A weed chokes the bed: no growth today, and the crop still dries out.
      plot.watered = false;
      plot.dryDays += 1;
    } else if (plot.watered) {
      const crop = cropById(plot.crop);
      plot.points += growthPerDay(crop, season);
      plot.watered = false;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
    }
    if (plot.dryDays >= 2) {
      const name = cropById(plot.crop).name;
      Object.assign(plot, emptyPlot());
      world.stats.withered += 1;
      say(world, `A ${name} withered from thirst!`);
    }
  }
  world.day += 1;
  world.dayTime = 0;
  if (world.day > TOTAL_DAYS) {
    world.result = world.coins >= GOAL_COINS ? 'win' : 'lose';
    world.screen = SCREEN_OVER;
    if (world.result === 'win') sfx.win();
    else sfx.lose();
    return;
  }
  spawnWeeds(world);
  spawnPest(world);
  sfx.dayEnd();
}

export function startGame(world) {
  world.screen = SCREEN_PLAY;
  sfx.click();
}

export function togglePause(world) {
  if (world.screen === SCREEN_PLAY) world.screen = SCREEN_PAUSE;
  else if (world.screen === SCREEN_PAUSE) world.screen = SCREEN_PLAY;
}

export function selectTool(world, tool) {
  world.tool = tool;
  sfx.click();
}

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (!crop) return;
  if (world.coins < crop.seed) {
    say(world, `Not enough coins for ${crop.name} seeds.`);
    sfx.error();
    return;
  }
  world.coins -= crop.seed;
  world.seeds[cropId] += 1;
  sfx.buy();
}

export function refill(world) {
  if (world.water >= WATER_MAX) {
    say(world, 'The can is already full.');
    return;
  }
  world.water = WATER_MAX;
  sfx.refill();
  say(world, 'Can refilled at the well.');
}

export function sellBasket(world) {
  let total = 0;
  let count = 0;
  for (const c of CROPS) {
    total += world.basket[c.id] * c.sell;
    count += world.basket[c.id];
    world.basket[c.id] = 0;
  }
  if (count === 0) {
    say(world, 'The basket is empty — harvest something first.');
    sfx.error();
    return;
  }
  world.coins += total;
  world.stats.earned += total;
  sfx.coin();
  say(world, `Sold ${count} crops for ${total} coins.`);
}

export function deliverOrder(world, index) {
  const order = world.orders[index];
  if (!order || order.done) return;
  if (world.basket[order.crop] < order.need) {
    say(world, `Need ${order.need} ${cropById(order.crop).name} in the basket.`);
    sfx.error();
    return;
  }
  world.basket[order.crop] -= order.need;
  world.coins += order.reward;
  world.stats.earned += order.reward;
  order.done = true;
  sfx.coin();
  say(world, `Order delivered! +${order.reward} coins.`);
}

/** One click on a garden plot: harvest, clear a weed or pest, plant, or water. */
export function clickPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return;
  if (plot.pest) {
    plot.pest = false;
    world.stats.pestsShooed += 1;
    sfx.pest();
    say(world, 'Pest shooed away!');
    return;
  }
  if (plot.weed) {
    plot.weed = false;
    world.stats.weedsPulled += 1;
    sfx.weed();
    say(world, 'Weed pulled.');
    return;
  }
  if (plot.crop) {
    const season = seasonForDay(world.day).name;
    if (stageOf(plot, season) === 3) {
      const crop = cropById(plot.crop);
      world.basket[plot.crop] += 1;
      world.stats.harvested += 1;
      Object.assign(plot, emptyPlot());
      sfx.harvest();
      say(world, `Harvested a ${crop.name}.`);
      return;
    }
    if (world.tool === 'can') {
      waterPlot(world, index);
      return;
    }
    say(world, 'That crop is still growing — water it with the can.');
    return;
  }
  // Empty plot: plant the selected seed, or say which tool is needed.
  if (world.tool === 'can') {
    say(world, 'Pick a seed from the shop to plant here.');
    return;
  }
  const crop = cropById(world.tool);
  if (!crop) return;
  if (world.seeds[crop.id] <= 0) {
    say(world, `No ${crop.name} seeds left — buy more in the shop.`);
    sfx.error();
    return;
  }
  world.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.points = 0;
  plot.watered = false;
  plot.dryDays = 0;
  world.stats.planted += 1;
  sfx.plant();
}

/** Water one planted bed: only watering, never a harvest (for staging and the day's round). Returns true when water was spent. */
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (world.water <= 0) {
    say(world, 'The can is empty — refill it at the well.');
    sfx.error();
    return;
  }
  if (plot.watered) {
    say(world, 'Already watered today.');
    return;
  }
  plot.watered = true;
  world.water -= 1;
  world.stats.watered += 1;
  sfx.water();
}

/** Coins in the basket if it were sold right now (for the Sell button label). */
export function basketValue(world) {
  let total = 0;
  for (const c of CROPS) total += world.basket[c.id] * c.sell;
  return total;
}

export function basketCount(world) {
  let total = 0;
  for (const c of CROPS) total += world.basket[c.id];
  return total;
}
