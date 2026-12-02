/* Sprout Hollow — game configuration: crops, seasons, tuning.
   Every value here is original to this game. */

'use strict';

var Garden = window.Garden || (window.Garden = {});

Garden.CANVAS_W = 1280;
Garden.CANVAS_H = 720;

/* Garden bed grid: 4 columns x 3 rows of plots. */
Garden.PLOT_COLS = 4;
Garden.PLOT_ROWS = 3;
Garden.PLOT_W = 196;
Garden.PLOT_H = 138;
Garden.GARDEN_X = 216;
Garden.GARDEN_Y = 118;

/* One season lasts 10 days; a full year is 40 days. */
Garden.DAYS_PER_SEASON = 10;
Garden.GOAL_DAY = 40;
Garden.GOAL_COINS = 300;

Garden.SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: ['#aee3f5', '#dff7e3'], leaf: '#69b34c', icon: '\u{1F33C}' },
  { id: 'summer', name: 'Summer', color: '#f2b705', sky: ['#8fd3f4', '#fef3b0'], leaf: '#4da34a', icon: '\u2600' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: ['#f7c98b', '#fbe8c8'], leaf: '#d97b2f', icon: '\u{1F341}' },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', sky: ['#cfdde8', '#f2f6f8'], leaf: '#8fa8b8', icon: '\u2744' },
];

/* Crops: days = watered days needed to ripen; favourite season grows 50% faster. */
Garden.CROPS = [
  { id: 'carrot',     name: 'Carrot',     price: 5,  sell: 12, days: 2, season: 'spring', color: '#e8722a', leaf: '#4e9b47' },
  { id: 'tomato',     name: 'Tomato',     price: 8,  sell: 20, days: 3, season: 'summer', color: '#d9382b', leaf: '#3f8f3a' },
  { id: 'sunflower',  name: 'Sunflower',  price: 6,  sell: 15, days: 2, season: 'summer', color: '#f2b705', leaf: '#5a7d2a' },
  { id: 'strawberry', name: 'Strawberry', price: 10, sell: 28, days: 4, season: 'spring', color: '#e8436b', leaf: '#3e7d32' },
  { id: 'pumpkin',    name: 'Pumpkin',    price: 12, sell: 35, days: 5, season: 'autumn', color: '#e07b39', leaf: '#4e7d32' },
];

Garden.TOOLS = [
  { id: 'plant',   name: 'Plant',   key: '1', hint: 'Plant the selected seed' },
  { id: 'water',   name: 'Water',   key: '2', hint: 'Water a bed so crops grow' },
  { id: 'harvest', name: 'Harvest', key: '3', hint: 'Pick ripe crops' },
];

Garden.START_COINS = 40;
Garden.START_SEEDS = { carrot: 3, tomato: 2, sunflower: 2, strawberry: 1, pumpkin: 1 };

Garden.cropById = function (id) {
  for (var i = 0; i < Garden.CROPS.length; i++) {
    if (Garden.CROPS[i].id === id) return Garden.CROPS[i];
  }
  return null;
};

Garden.seasonOfDay = function (day) {
  var idx = Math.floor((day - 1) / Garden.DAYS_PER_SEASON) % Garden.SEASONS.length;
  return Garden.SEASONS[idx];
};

Garden.dayInSeason = function (day) {
  return ((day - 1) % Garden.DAYS_PER_SEASON) + 1;
};

Garden.clamp = function (v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
};

Garden.lerp = function (a, b, t) {
  return a + (b - a) * t;
};
