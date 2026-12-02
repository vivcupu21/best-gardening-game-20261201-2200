/* Sprout Hollow — game state and rules: planting, watering, growth,
   harvest, shop, seasons, and the end-of-day summary. */

'use strict';

var Garden = window.Garden || (window.Garden = {});

Garden.newState = function () {
  var plots = [];
  for (var i = 0; i < Garden.PLOT_COLS * Garden.PLOT_ROWS; i++) {
    plots.push({ crop: null, progress: 0, watered: false, readyDays: 0 });
  }
  var seeds = {};
  var harvest = {};
  Garden.CROPS.forEach(function (c) {
    seeds[c.id] = Garden.START_SEEDS[c.id] || 0;
    harvest[c.id] = 0;
  });
  return {
    day: 1,
    coins: Garden.START_COINS,
    earned: 0,
    weather: 'sunny',
    tool: 'plant',
    seed: 'carrot',
    seeds: seeds,
    harvest: harvest,
    plots: plots,
    cursor: 5,
    gardener: { x: 600, y: 300, tx: 600, ty: 300, facing: 1, walking: false, watering: 0 },
    particles: [],
    clouds: [
      { x: 120, y: 70, s: 1.0, v: 6 }, { x: 620, y: 46, s: 0.7, v: 9 },
      { x: 1020, y: 92, s: 1.2, v: 5 },
    ],
    butterflies: [
      { x: 320, y: 240, t: 0, c: '#f2a6c8' }, { x: 900, y: 200, t: 2.1, c: '#8ecae6' },
    ],
    message: 'Welcome to Sprout Hollow! Plant a seed to begin.',
    messageT: 0,
    summary: null,
    won: false,
    over: false,
    muted: false,
    startedAt: Date.now(),
  };
};

Garden.state = Garden.newState();

Garden.plotRect = function (i) {
  var col = i % Garden.PLOT_COLS;
  var row = Math.floor(i / Garden.PLOT_COLS);
  return {
    x: Garden.GARDEN_X + col * (Garden.PLOT_W + 14),
    y: Garden.GARDEN_Y + row * (Garden.PLOT_H + 16),
    w: Garden.PLOT_W,
    h: Garden.PLOT_H,
  };
};

Garden.plotAt = function (px, py) {
  for (var i = 0; i < Garden.state.plots.length; i++) {
    var r = Garden.plotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
};

Garden.cropStage = function (plot) {
  if (!plot.crop) return -1;
  if (plot.progress >= 1) return 3;
  return Math.min(2, Math.floor(plot.progress * 3));
};

Garden.isReady = function (plot) {
  return !!plot.crop && plot.progress >= 1;
};

Garden.setMessage = function (text) {
  Garden.state.message = text;
  Garden.state.messageT = 4;
};

Garden.burst = function (x, y, kind, n) {
  for (var i = 0; i < (n || 8); i++) {
    Garden.state.particles.push({
      x: x, y: y, kind: kind,
      vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 70,
      life: 0.7 + Math.random() * 0.4, t: 0,
      c: kind === 'water' ? '#6ec6ff' : kind === 'leaf' ? '#7ec850' : '#ffd94d',
    });
  }
};

Garden.doPlant = function (i) {
  var s = Garden.state;
  var plot = s.plots[i];
  if (plot.crop) { Garden.setMessage('That bed is already planted.'); Garden.Audio.error(); return false; }
  if ((s.seeds[s.seed] || 0) <= 0) {
    Garden.setMessage('Out of ' + Garden.cropById(s.seed).name + ' seeds — buy more in the Seed Pouch!');
    Garden.Audio.error();
    return false;
  }
  s.seeds[s.seed]--;
  plot.crop = s.seed;
  plot.progress = 0;
  plot.watered = false;
  plot.readyDays = 0;
  var r = Garden.plotRect(i);
  Garden.burst(r.x + r.w / 2, r.y + r.h / 2, 'leaf', 10);
  Garden.Audio.plant();
  Garden.setMessage('Planted ' + Garden.cropById(s.seed).name + '. Water it so it grows!');
  return true;
};

Garden.doWater = function (i) {
  var s = Garden.state;
  var plot = s.plots[i];
  if (!plot.crop) { Garden.setMessage('Nothing planted here yet.'); Garden.Audio.error(); return false; }
  if (plot.watered) { Garden.setMessage('This bed is already watered.'); return false; }
  plot.watered = true;
  s.gardener.watering = 0.9;
  var r = Garden.plotRect(i);
  Garden.burst(r.x + r.w / 2, r.y + r.h / 2 - 10, 'water', 16);
  Garden.Audio.water();
  Garden.setMessage('Watered the ' + Garden.cropById(plot.crop).name + '. It will grow overnight.');
  return true;
};

Garden.doHarvest = function (i) {
  var s = Garden.state;
  var plot = s.plots[i];
  if (!plot.crop) { Garden.setMessage('Nothing to harvest here.'); Garden.Audio.error(); return false; }
  if (!Garden.isReady(plot)) {
    Garden.setMessage('Not ripe yet — ' + Garden.cropById(plot.crop).name + ' needs more water and time.');
    Garden.Audio.error();
    return false;
  }
  var crop = Garden.cropById(plot.crop);
  s.harvest[crop.id] = (s.harvest[crop.id] || 0) + 1;
  var r = Garden.plotRect(i);
  Garden.burst(r.x + r.w / 2, r.y + r.h / 2, 'spark', 14);
  Garden.Audio.harvest();
  Garden.setMessage('Harvested a ' + crop.name + '! Sell it from the Harvest Basket.');
  plot.crop = null;
  plot.progress = 0;
  plot.watered = false;
  plot.readyDays = 0;
  return true;
};

Garden.applyTool = function (i) {
  var s = Garden.state;
  if (s.over) return false;
  if (s.tool === 'plant') return Garden.doPlant(i);
  if (s.tool === 'water') return Garden.doWater(i);
  return Garden.doHarvest(i);
};

Garden.buySeed = function (id) {
  var s = Garden.state;
  var crop = Garden.cropById(id);
  if (!crop) return false;
  if (s.coins < crop.price) {
    Garden.setMessage('Not enough coins for ' + crop.name + ' seeds (' + crop.price + 'c).');
    Garden.Audio.error();
    return false;
  }
  s.coins -= crop.price;
  s.seeds[id] = (s.seeds[id] || 0) + 1;
  s.seed = id;
  s.tool = 'plant';
  Garden.Audio.coin();
  Garden.setMessage('Bought 1 ' + crop.name + ' seed for ' + crop.price + ' coins.');
  return true;
};

Garden.harvestValue = function () {
  var s = Garden.state;
  var total = 0;
  Garden.CROPS.forEach(function (c) {
    total += (s.harvest[c.id] || 0) * c.sell;
  });
  return total;
};

Garden.sellAll = function () {
  var s = Garden.state;
  var total = Garden.harvestValue();
  if (total <= 0) {
    Garden.setMessage('Harvest Basket is empty — pick some ripe crops first!');
    Garden.Audio.error();
    return false;
  }
  var count = 0;
  Garden.CROPS.forEach(function (c) {
    count += s.harvest[c.id] || 0;
    s.harvest[c.id] = 0;
  });
  s.coins += total;
  s.earned += total;
  Garden.Audio.coin();
  Garden.setMessage('Sold ' + count + ' crops for ' + total + ' coins!');
  if (!s.won && s.earned >= Garden.GOAL_COINS) {
    s.won = true;
    Garden.Audio.win();
  }
  return true;
};

Garden.growthRate = function (crop, day) {
  var season = Garden.seasonOfDay(day);
  var rate = 1 / crop.days;
  if (crop.season === season.id) rate *= 1.5;
  if (season.id === 'winter') rate *= 0.6;
  return rate;
};

Garden.endDay = function () {
  var s = Garden.state;
  if (s.over) return;
  var grew = 0;
  var ripened = [];
  s.plots.forEach(function (plot) {
    if (!plot.crop) return;
    if (plot.watered) {
      var before = plot.progress;
      plot.progress = Math.min(1, plot.progress + Garden.growthRate(Garden.cropById(plot.crop), s.day));
      if (plot.progress > before) grew++;
      if (plot.progress >= 1 && before < 1) ripened.push(Garden.cropById(plot.crop).name);
    }
    plot.watered = false;
    if (Garden.isReady(plot)) plot.readyDays++;
  });
  s.day++;
  s.weather = Math.random() < 0.3 ? 'rainy' : 'sunny';
  if (s.weather === 'rainy') {
    s.plots.forEach(function (p) { if (p.crop) p.watered = true; });
  }
  var season = Garden.seasonOfDay(s.day);
  var lines = ['Day ' + s.day + ' — ' + season.name + ' ' + Garden.dayInSeason(s.day) + ' of 10'];
  if (grew) lines.push(grew + (grew === 1 ? ' crop' : ' crops') + ' grew overnight.');
  if (ripened.length) lines.push(ripened.join(', ') + (ripened.length === 1 ? ' is' : ' are') + ' ripe!');
  if (s.weather === 'rainy') lines.push('Rain fell — every planted bed is watered.');
  if (s.day > Garden.GOAL_DAY) {
    s.over = true;
    lines.push('The year is over! You earned ' + s.earned + ' coins.');
  }
  s.summary = { title: 'Day ' + (s.day - 1) + ' complete', lines: lines, t: 0 };
  Garden.Audio.day();
  Garden.setMessage(lines.join(' '));
};

/* Deterministic showcase states used only through ?shot=1..4 so the
   screenshots show the game at its best. Every state is reachable in
   normal play; the preset just arranges it. */
Garden.applyShotPreset = function (n) {
  var s = Garden.newState();
  Garden.state = s;
  var plant = function (i, id, progress, watered) {
    s.plots[i].crop = id;
    s.plots[i].progress = progress;
    s.plots[i].watered = !!watered;
  };
  if (n === 1) {
    s.day = 3; s.weather = 'sunny'; s.coins = 34;
    plant(0, 'carrot', 0.15, true); plant(1, 'carrot', 0.55, true);
    plant(2, 'tomato', 0.35, false); plant(3, 'sunflower', 1, true);
    plant(4, 'strawberry', 0.7, true); plant(5, 'carrot', 1, false);
    plant(8, 'tomato', 0.9, true); plant(9, 'pumpkin', 0.25, true);
    s.seeds = { carrot: 4, tomato: 3, sunflower: 2, strawberry: 2, pumpkin: 1 };
    s.harvest = { carrot: 2, tomato: 0, sunflower: 1, strawberry: 0, pumpkin: 0 };
    s.tool = 'water'; s.cursor = 1;
    s.gardener.x = 470; s.gardener.y = 300; s.gardener.tx = 470; s.gardener.ty = 300;
    s.gardener.watering = 0.9;
    s.message = 'Spring Day 3 — water the beds and the crops will grow overnight!';
  } else if (n === 2) {
    s.day = 14; s.weather = 'sunny'; s.coins = 96; s.earned = 74;
    plant(0, 'tomato', 1, true); plant(1, 'tomato', 1, false);
    plant(2, 'sunflower', 1, true); plant(3, 'sunflower', 0.6, true);
    plant(4, 'strawberry', 1, true); plant(5, 'tomato', 0.75, true);
    plant(6, 'carrot', 1, false); plant(7, 'sunflower', 0.9, true);
    plant(8, 'strawberry', 0.5, false); plant(9, 'tomato', 1, true);
    plant(10, 'carrot', 0.4, true);
    s.seeds = { carrot: 5, tomato: 4, sunflower: 3, strawberry: 2, pumpkin: 2 };
    s.harvest = { carrot: 4, tomato: 3, sunflower: 2, strawberry: 1, pumpkin: 0 };
    s.tool = 'harvest'; s.cursor = 0;
    s.gardener.x = 340; s.gardener.y = 250; s.gardener.tx = 340; s.gardener.ty = 250;
    s.message = 'Summer Day 14 — so many ripe crops! Harvest them and sell for coins.';
  } else if (n === 3) {
    s.day = 25; s.weather = 'sunny'; s.coins = 212; s.earned = 198;
    plant(0, 'pumpkin', 1, true); plant(1, 'pumpkin', 1, false);
    plant(2, 'pumpkin', 0.85, true); plant(3, 'strawberry', 1, true);
    plant(4, 'tomato', 1, false); plant(5, 'pumpkin', 0.6, true);
    plant(6, 'carrot', 1, true); plant(7, 'sunflower', 1, false);
    plant(8, 'strawberry', 0.9, true); plant(10, 'pumpkin', 1, true);
    s.seeds = { carrot: 6, tomato: 3, sunflower: 4, strawberry: 3, pumpkin: 3 };
    s.harvest = { carrot: 5, tomato: 4, sunflower: 3, strawberry: 2, pumpkin: 2 };
    s.tool = 'harvest'; s.cursor = 1;
    s.gardener.x = 560; s.gardener.y = 280; s.gardener.tx = 560; s.gardener.ty = 280;
    s.message = 'Autumn Day 25 — pumpkins are ripe! A full basket is worth a fortune.';
  } else {
    s.day = 33; s.weather = 'sunny'; s.coins = 268; s.earned = 246;
    plant(0, 'carrot', 0.5, true); plant(1, 'pumpkin', 0.7, true);
    plant(4, 'strawberry', 0.3, false); plant(5, 'carrot', 1, true);
    plant(8, 'pumpkin', 0.45, true);
    s.seeds = { carrot: 4, tomato: 2, sunflower: 3, strawberry: 2, pumpkin: 2 };
    s.harvest = { carrot: 3, tomato: 2, sunflower: 1, strawberry: 1, pumpkin: 1 };
    s.tool = 'water'; s.cursor = 5;
    s.gardener.x = 700; s.gardener.y = 320; s.gardener.tx = 700; s.gardener.ty = 320;
    s.summary = {
      title: 'Day 32 complete',
      lines: ['Day 33 — Winter 3 of 10', '5 crops grew overnight.', 'Pumpkin is ripe!', 'Goal: 246 / 300 coins earned.'],
      t: 0,
    };
    s.message = 'Winter Day 33 — growth is slow in the cold, but the goal is close!';
  }
};
