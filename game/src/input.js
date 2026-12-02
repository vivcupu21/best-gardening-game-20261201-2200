/* Sprout Hollow — keyboard and mouse input, plus the shared UI layout
   (seed pouch, tools, harvest basket, end-day button) used by render. */

'use strict';

var Garden = window.Garden || (window.Garden = {});

Garden.ui = (function () {
  var seedTop = 140;
  var seedH = 56;
  return {
    /* Left panel: seed pouch cards, one per crop. */
    seedCard: function (idx) {
      return { x: 14, y: seedTop + idx * (seedH + 6), w: 186, h: seedH };
    },
    seedTop: seedTop,
    /* Right panel: tool buttons. */
    toolButton: function (idx) {
      return { x: 1086, y: 150 + idx * 62, w: 180, h: 52 };
    },
    /* Right panel: end-day button and mute toggle. */
    endDayButton: { x: 1086, y: 560, w: 180, h: 52 },
    muteButton: { x: 1086, y: 622, w: 180, h: 36 },
    /* Left panel: sell button under the harvest basket. */
    sellButton: { x: 14, y: 580, w: 186, h: 40 },
    summaryClose: { x: 540, y: 480, w: 200, h: 44 },
  };
})();

Garden.Input = (function () {
  var canvas = null;
  var keys = {};

  function posOf(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (Garden.CANVAS_W / r.width),
      y: (e.clientY - r.top) * (Garden.CANVAS_H / r.height),
    };
  }

  function inside(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function moveCursor(dcol, drow) {
    var s = Garden.state;
    var col = s.cursor % Garden.PLOT_COLS;
    var row = Math.floor(s.cursor / Garden.PLOT_COLS);
    col = Garden.clamp(col + dcol, 0, Garden.PLOT_COLS - 1);
    row = Garden.clamp(row + drow, 0, Garden.PLOT_ROWS - 1);
    s.cursor = row * Garden.PLOT_COLS + col;
    var r = Garden.plotRect(s.cursor);
    s.gardener.tx = r.x + r.w / 2;
    s.gardener.ty = r.y + r.h + 6;
  }

  function click(p) {
    var s = Garden.state;
    Garden.Audio.unlock();
    if (s.summary) {
      if (inside(p, Garden.ui.summaryClose)) { s.summary = null; return; }
      s.summary = null;
      return;
    }
    /* Seed pouch: pick a seed (and the plant tool). */
    for (var i = 0; i < Garden.CROPS.length; i++) {
      if (inside(p, Garden.ui.seedCard(i))) {
        s.seed = Garden.CROPS[i].id;
        s.tool = 'plant';
        Garden.setMessage(Garden.CROPS[i].name + ' selected. Click an empty bed to plant it.');
        return;
      }
    }
    /* Tool buttons. */
    for (var j = 0; j < Garden.TOOLS.length; j++) {
      if (inside(p, Garden.ui.toolButton(j))) {
        s.tool = Garden.TOOLS[j].id;
        Garden.setMessage(Garden.TOOLS[j].name + ' tool ready — ' + Garden.TOOLS[j].hint + '.');
        return;
      }
    }
    if (inside(p, Garden.ui.sellButton)) { Garden.sellAll(); return; }
    if (inside(p, Garden.ui.endDayButton)) { Garden.endDay(); return; }
    if (inside(p, Garden.ui.muteButton)) {
      s.muted = !s.muted;
      Garden.Audio.setMuted(s.muted);
      return;
    }
    /* A garden bed: walk there and use the tool. */
    var plot = Garden.plotAt(p.x, p.y);
    if (plot >= 0) {
      s.cursor = plot;
      var r = Garden.plotRect(plot);
      s.gardener.tx = r.x + r.w / 2;
      s.gardener.ty = r.y + r.h + 6;
      Garden.applyTool(plot);
    }
  }

  function keydown(e) {
    var s = Garden.state;
    if (e.repeat) return;
    var k = e.key.toLowerCase();
    keys[k] = true;
    if (k === 'arrowleft' || k === 'a') moveCursor(-1, 0);
    else if (k === 'arrowright' || k === 'd') moveCursor(1, 0);
    else if (k === 'arrowup' || k === 'w') moveCursor(0, -1);
    else if (k === 'arrowdown' || k === 's') moveCursor(0, 1);
    else if (k === ' ') { e.preventDefault(); Garden.applyTool(s.cursor); }
    else if (k === 'enter') Garden.applyTool(s.cursor);
    else if (k === '1') s.tool = 'plant';
    else if (k === '2') s.tool = 'water';
    else if (k === '3') s.tool = 'harvest';
    else if (k === 'e') Garden.endDay();
    else if (k === 'x') Garden.sellAll();
    else if (k === 'b') Garden.buySeed(s.seed);
    else if (k === 'm') {
      s.muted = !s.muted;
      Garden.Audio.setMuted(s.muted);
    }
    if (s.summary && (k === 'enter' || k === ' ' || k === 'escape')) s.summary = null;
  }

  return {
    attach: function (c) {
      canvas = c;
      c.addEventListener('click', function (e) { click(posOf(e)); });
      c.addEventListener('mousemove', function (e) {
        var p = posOf(e);
        var plot = Garden.plotAt(p.x, p.y);
        if (plot >= 0) Garden.state.cursor = plot;
      });
      window.addEventListener('keydown', keydown);
    },
    keys: keys,
  };
})();
