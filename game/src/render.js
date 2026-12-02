/* Sprout Hollow — all canvas drawing: sky, garden, crops, the gardener
   with their watering can, and the HUD (calendar, inventories, tools). */

'use strict';

var Garden = window.Garden || (window.Garden = {});

Garden.Render = (function () {
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSky(ctx, s, t) {
    var season = Garden.seasonOfDay(s.day);
    var g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, season.sky[0]);
    g.addColorStop(1, season.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    /* Sun or moon in the corner. */
    ctx.fillStyle = s.weather === 'rainy' ? '#e8eef2' : '#ffd94d';
    circle(ctx, 1150, 52, 26);
    ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
    circle(ctx, 1150, 52, 38);
    /* Drifting clouds. */
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    s.clouds.forEach(function (c) {
      var x = ((c.x + t * c.v) % 1400) - 60;
      circle(ctx, x, c.y, 18 * c.s);
      circle(ctx, x + 22 * c.s, c.y - 6 * c.s, 14 * c.s);
      circle(ctx, x + 44 * c.s, c.y + 2 * c.s, 16 * c.s);
    });
    if (s.weather === 'rainy') {
      ctx.fillStyle = 'rgba(120, 140, 160, 0.18)';
      ctx.fillRect(0, 0, 1280, 90);
    }
  }

  function drawGround(ctx, s) {
    var season = Garden.seasonOfDay(s.day);
    /* Grass field. */
    ctx.fillStyle = season.id === 'winter' ? '#e8eef0' : '#8fc96a';
    ctx.fillRect(0, 64, 1280, 656);
    ctx.fillStyle = season.id === 'winter' ? '#dfe9ec' : '#7fb85c';
    for (var i = 0; i < 90; i++) {
      var gx = (i * 137) % 1280;
      var gy = 90 + ((i * 211) % 620);
      ctx.fillRect(gx, gy, 26, 4);
    }
    /* Flower border along the bottom of the field. */
    for (var fx = 30; fx < 1280; fx += 52) {
      var petal = ['#f2a6c8', '#ffffff', '#ffd94d', '#c9a6f2'][(fx / 52) % 4 | 0];
      ctx.fillStyle = petal;
      circle(ctx, fx, 700, 5);
      ctx.fillStyle = '#f2b705';
      circle(ctx, fx, 700, 2);
    }
    /* Wooden fence across the back of the garden. */
    ctx.fillStyle = '#a9805a';
    ctx.fillRect(206, 96, 852, 8);
    for (var px = 216; px < 1060; px += 46) {
      ctx.fillRect(px, 78, 10, 30);
      ctx.fillStyle = '#c49a6e';
      ctx.fillRect(px, 78, 10, 4);
      ctx.fillStyle = '#a9805a';
    }
    /* Little pond, bottom right of the garden. */
    ctx.fillStyle = '#7cc4e8';
    ctx.beginPath();
    ctx.ellipse(1000, 640, 52, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(986, 634, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCrop(ctx, plot, r, t) {
    if (!plot.crop) {
      /* Empty bed: a few tilled furrows. */
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (var f = 0; f < 3; f++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 14, r.y + 34 + f * 34);
        ctx.lineTo(r.x + r.w - 14, r.y + 34 + f * 34);
        ctx.stroke();
      }
      return;
    }
    var crop = Garden.cropById(plot.crop);
    var stage = Garden.cropStage(plot);
    var cx = r.x + r.w / 2;
    var base = r.y + r.h - 18;
    var sway = Math.sin(t * 1.6 + r.x) * 2;
    if (stage === 0) {
      /* Seeds just sown. */
      ctx.fillStyle = '#5a3d24';
      circle(ctx, cx - 18, base - 6, 3);
      circle(ctx, cx, base - 2, 3);
      circle(ctx, cx + 18, base - 6, 3);
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, base - 4);
      ctx.lineTo(cx + sway, base - 14);
      ctx.stroke();
    } else if (stage === 1) {
      /* Sprout: two fresh leaves. */
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, base);
      ctx.quadraticCurveTo(cx - 12 + sway, base - 18, cx - 16 + sway, base - 26);
      ctx.moveTo(cx, base);
      ctx.quadraticCurveTo(cx + 12 + sway, base - 18, cx + 16 + sway, base - 26);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      circle(ctx, cx - 16 + sway, base - 26, 5);
      circle(ctx, cx + 16 + sway, base - 26, 5);
    } else {
      /* Growing / mature plant, drawn per crop. */
      var h = stage === 2 ? 44 : 58;
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 5;
      if (crop.id === 'sunflower') {
        ctx.beginPath();
        ctx.moveTo(cx, base);
        ctx.quadraticCurveTo(cx + sway, base - h / 2, cx + sway, base - h);
        ctx.stroke();
        ctx.fillStyle = crop.leaf;
        ctx.beginPath();
        ctx.ellipse(cx - 12 + sway / 2, base - h / 2, 12, 6, -0.5, 0, Math.PI * 2);
        ctx.fill();
        if (stage === 3) {
          ctx.fillStyle = '#f2b705';
          for (var p = 0; p < 8; p++) {
            var a = (p / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(cx + sway + Math.cos(a) * 17, base - h + Math.sin(a) * 17, 8, 4, a, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#7a4a21';
          circle(ctx, cx + sway, base - h, 12);
        } else {
          ctx.fillStyle = '#7fae4e';
          circle(ctx, cx + sway, base - h, 9);
        }
      } else if (crop.id === 'pumpkin') {
        ctx.beginPath();
        ctx.moveTo(cx - 40, base);
        ctx.quadraticCurveTo(cx, base - 26, cx + 40, base);
        ctx.stroke();
        ctx.fillStyle = crop.leaf;
        circle(ctx, cx - 26, base - 12, 8);
        circle(ctx, cx + 24, base - 14, 8);
        if (stage === 3) {
          ctx.fillStyle = crop.color;
          circle(ctx, cx - 14, base - 12, 15);
          circle(ctx, cx + 14, base - 12, 15);
          ctx.fillStyle = '#c96a24';
          ctx.fillRect(cx - 3, base - 30, 5, 8);
        } else {
          ctx.fillStyle = '#e8a35c';
          circle(ctx, cx, base - 10, 8);
        }
      } else {
        /* Bushy crops: carrot, tomato, strawberry. */
        ctx.fillStyle = crop.leaf;
        circle(ctx, cx - 18 + sway, base - h * 0.5, 15);
        circle(ctx, cx + 18 + sway, base - h * 0.5, 15);
        circle(ctx, cx + sway, base - h * 0.75, 17);
        ctx.fillStyle = crop.color;
        if (stage === 3) {
          if (crop.id === 'carrot') {
            ctx.beginPath();
            ctx.moveTo(cx - 12, base - 8);
            ctx.lineTo(cx + 12, base - 8);
            ctx.lineTo(cx, base + 8);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx - 34, base - 8);
            ctx.lineTo(cx - 18, base - 8);
            ctx.lineTo(cx - 26, base + 6);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx + 18, base - 8);
            ctx.lineTo(cx + 34, base - 8);
            ctx.lineTo(cx + 26, base + 6);
            ctx.closePath();
            ctx.fill();
          } else if (crop.id === 'tomato') {
            circle(ctx, cx - 14 + sway, base - h * 0.45, 8);
            circle(ctx, cx + 12 + sway, base - h * 0.6, 8);
            circle(ctx, cx + sway, base - h * 0.3, 9);
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            circle(ctx, cx - 16 + sway, base - h * 0.45 - 3, 2.5);
            circle(ctx, cx + 10 + sway, base - h * 0.6 - 3, 2.5);
          } else {
            circle(ctx, cx - 14 + sway, base - h * 0.45, 6);
            circle(ctx, cx + 12 + sway, base - h * 0.6, 6);
            circle(ctx, cx + sway, base - h * 0.3, 6);
            ctx.fillStyle = '#ffd94d';
            circle(ctx, cx - 14 + sway, base - h * 0.45 - 2, 1.5);
          }
        }
      }
    }
    /* Watered shimmer + ripe sparkles. */
    if (plot.watered && stage < 3) {
      ctx.fillStyle = 'rgba(110, 198, 255, 0.85)';
      circle(ctx, r.x + 16, r.y + 16, 3);
      circle(ctx, r.x + r.w - 18, r.y + 26, 3);
    }
    if (Garden.isReady(plot)) {
      var tw = 0.5 + 0.5 * Math.sin(t * 4 + r.x);
      ctx.fillStyle = 'rgba(255, 217, 77,' + (0.5 + tw * 0.5) + ')';
      var sx = cx + 30, sy = r.y + 22;
      ctx.fillRect(sx - 1, sy - 7, 2, 14);
      ctx.fillRect(sx - 7, sy - 1, 14, 2);
      ctx.fillStyle = 'rgba(255, 217, 77,' + (0.4 + tw * 0.4) + ')';
      ctx.fillRect(cx - 44, r.y + 44, 2, 10);
      ctx.fillRect(cx - 49, r.y + 39, 12, 2);
    }
  }

  function drawBeds(ctx, s, t) {
    for (var i = 0; i < s.plots.length; i++) {
      var r = Garden.plotRect(i);
      var plot = s.plots[i];
      /* Soil bed. */
      ctx.fillStyle = plot.watered ? '#6b4a2f' : '#8a6242';
      rr(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      rr(ctx, r.x, r.y + r.h - 14, r.w, 14, 12);
      ctx.fill();
      ctx.strokeStyle = '#5d3f27';
      ctx.lineWidth = 2;
      rr(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.stroke();
      drawCrop(ctx, plot, r, t);
      /* Cursor highlight. */
      if (i === s.cursor) {
        ctx.strokeStyle = s.tool === 'water' ? '#6ec6ff' : s.tool === 'harvest' ? '#ffd94d' : '#ffffff';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 5]);
        rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      /* Growth meter for planted beds. */
      if (plot.crop && !Garden.isReady(plot)) {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        rr(ctx, r.x + 14, r.y + r.h - 10, r.w - 28, 5, 2);
        ctx.fill();
        ctx.fillStyle = '#a5e075';
        rr(ctx, r.x + 14, r.y + r.h - 10, (r.w - 28) * plot.progress, 5, 2);
        ctx.fill();
      }
    }
  }

  function drawGardener(ctx, s, t) {
    var g = s.gardener;
    var bob = g.walking ? Math.sin(t * 10) * 2 : Math.sin(t * 2) * 1;
    var x = g.x, y = g.y + bob;
    /* Shadow. */
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(x, g.y + 26, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    /* Legs. */
    ctx.strokeStyle = '#4a6b8a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 8);
    ctx.lineTo(x - 8, y + 26);
    ctx.moveTo(x + 6, y + 8);
    ctx.lineTo(x + 8, y + 26);
    ctx.stroke();
    /* Body: green apron overalls. */
    ctx.fillStyle = '#5da24a';
    rr(ctx, x - 14, y - 12, 28, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(x - 14, y - 12, 28, 8);
    /* Head + straw hat. */
    ctx.fillStyle = '#f2c89b';
    circle(ctx, x, y - 22, 11);
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.ellipse(x, y - 28, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b23c';
    ctx.beginPath();
    ctx.ellipse(x, y - 31, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    /* Eyes. */
    ctx.fillStyle = '#2b2b2b';
    circle(ctx, x - 4 + g.facing * 2, y - 23, 1.6);
    circle(ctx, x + 4 + g.facing * 2, y - 23, 1.6);
    /* Arm + WATERING CAN in hand — always visible. */
    var handX = x + 16 * g.facing;
    var handY = y - 4;
    ctx.strokeStyle = '#f2c89b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 8 * g.facing, y - 8);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    var tilt = s.tool === 'water' || g.watering > 0 ? -0.5 : -0.15;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(tilt * g.facing);
    /* Can body. */
    ctx.fillStyle = '#7fb3d5';
    rr(ctx, -2, -8, 22, 16, 5);
    ctx.fill();
    ctx.strokeStyle = '#4a7ba6';
    ctx.lineWidth = 2;
    rr(ctx, -2, -8, 22, 16, 5);
    ctx.stroke();
    /* Spout pouring forward. */
    ctx.strokeStyle = '#4a7ba6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(18 * g.facing, -2);
    ctx.lineTo(30 * g.facing, 4);
    ctx.stroke();
    /* Handle. */
    ctx.strokeStyle = '#4a7ba6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-2, 0, 8, Math.PI * 0.6, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
    /* Water droplets while watering. */
    if (g.watering > 0) {
      ctx.fillStyle = '#6ec6ff';
      for (var d = 0; d < 5; d++) {
        var dy = ((t * 90 + d * 14) % 46);
        circle(ctx, handX + 30 * g.facing + Math.sin(d * 2.4) * 4, handY + 8 + dy, 2.5);
      }
    }
  }

  function drawButterflies(ctx, s, t) {
    s.butterflies.forEach(function (b) {
      var x = b.x + Math.sin(t * 0.7 + b.t) * 26;
      var y = b.y + Math.cos(t * 1.1 + b.t) * 14;
      var flap = Math.sin(t * 12 + b.t) * 0.5;
      ctx.fillStyle = b.c;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(flap * 0.3);
      ctx.beginPath();
      ctx.ellipse(-4, 0, 5, 3, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(4, 0, 5, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawParticles(ctx, s) {
    s.particles.forEach(function (p) {
      var a = 1 - p.t / p.life;
      ctx.fillStyle = p.c;
      ctx.globalAlpha = a;
      circle(ctx, p.x, p.y, 3);
      ctx.globalAlpha = 1;
    });
  }

  function chip(ctx, x, y, w, h, fill, stroke) {
    ctx.fillStyle = fill;
    rr(ctx, x, y, w, h, 10);
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      rr(ctx, x, y, w, h, 10);
      ctx.stroke();
    }
  }

  function drawTopBar(ctx, s) {
    ctx.fillStyle = '#3d6b35';
    ctx.fillRect(0, 0, 1280, 64);
    ctx.fillStyle = '#2c4f27';
    ctx.fillRect(0, 60, 1280, 4);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('\u{1F33B} Sprout Hollow', 16, 32);
    /* Season calendar: four season chips with day dots. */
    var season = Garden.seasonOfDay(s.day);
    var cx0 = 300;
    Garden.SEASONS.forEach(function (se, idx) {
      var x = cx0 + idx * 146;
      var current = se.id === season.id;
      chip(ctx, x, 10, 138, 44, current ? '#fff8e7' : 'rgba(255,255,255,0.16)', current ? se.color : null);
      ctx.fillStyle = current ? '#2c4f27' : '#dcead2';
      ctx.font = (current ? 'bold ' : '') + '13px Georgia, serif';
      ctx.fillText(se.icon + ' ' + se.name, x + 10, 24);
      for (var d = 0; d < Garden.DAYS_PER_SEASON; d++) {
        var dayNum = idx * Garden.DAYS_PER_SEASON + d + 1;
        var passed = dayNum < s.day;
        var today = dayNum === s.day;
        ctx.fillStyle = today ? '#e07b39' : passed ? (current ? '#7ec850' : '#9db98f') : 'rgba(255,255,255,0.35)';
        if (current && !passed && !today) ctx.fillStyle = 'rgba(44,79,39,0.25)';
        circle(ctx, x + 12 + d * 13, 42, today ? 5 : 3.5);
      }
    });
    /* Day, weather, coins. */
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Day ' + s.day + ' / ' + Garden.GOAL_DAY, 1000, 24);
    ctx.font = '15px Georgia, serif';
    ctx.fillText(s.weather === 'rainy' ? '\u{1F327} Rainy — beds watered!' : '\u2600 Sunny', 1000, 46);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('\u{1FA99} ' + s.coins, 1256, 32);
    ctx.textAlign = 'left';
  }

  function drawSeedIcon(ctx, crop, x, y, r) {
    ctx.fillStyle = '#f7ead0';
    circle(ctx, x, y, r);
    ctx.fillStyle = crop.color;
    if (crop.id === 'carrot') {
      ctx.beginPath();
      ctx.moveTo(x - 5, y - 4);
      ctx.lineTo(x + 5, y - 4);
      ctx.lineTo(x, y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x - 3, y - 9);
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x + 3, y - 9);
      ctx.stroke();
    } else if (crop.id === 'sunflower') {
      ctx.fillStyle = '#f2b705';
      for (var p = 0; p < 6; p++) {
        var a = (p / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 4, 2.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a21';
      circle(ctx, x, y, 4);
    } else if (crop.id === 'pumpkin') {
      circle(ctx, x - 3, y + 1, 5);
      circle(ctx, x + 3, y + 1, 5);
    } else {
      circle(ctx, x - 3, y + 1, 5);
      circle(ctx, x + 4, y - 2, 5);
      circle(ctx, x + 1, y + 4, 4);
    }
  }

  function drawLeftPanel(ctx, s) {
    ctx.fillStyle = 'rgba(61, 107, 53, 0.92)';
    ctx.fillRect(0, 64, 204, 656);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('\u{1F331} Seed Pouch', 14, 92);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#dcead2';
    ctx.fillText('Click a seed, then a bed.', 14, 112);
    ctx.fillText('B buys one more.', 14, 128);
    Garden.CROPS.forEach(function (crop, idx) {
      var r = Garden.ui.seedCard(idx);
      var selected = s.seed === crop.id;
      var owned = s.seeds[crop.id] || 0;
      chip(ctx, r.x, r.y, r.w, r.h, selected ? '#fff8e7' : 'rgba(255,255,255,0.14)', selected ? '#ffd94d' : null);
      drawSeedIcon(ctx, crop, r.x + 24, r.y + 24, 16);
      ctx.fillStyle = selected ? '#2c4f27' : '#fff8e7';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(crop.name, r.x + 46, r.y + 18);
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = selected ? '#5a6b52' : '#dcead2';
      ctx.fillText('x' + owned + '  \u00B7  ' + crop.price + 'c  \u00B7  sells ' + crop.sell + 'c', r.x + 46, r.y + 34);
      ctx.fillText(crop.days + 'd to grow \u00B7 loves ' + crop.season, r.x + 46, r.y + 48);
      if (owned === 0) {
        ctx.fillStyle = 'rgba(224, 80, 60, 0.9)';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText('SOLD OUT', r.x + 128, r.y + 18);
      }
    });
    /* Harvest basket. */
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('\u{1F9FA} Harvest Basket', 14, 468);
    var hy = 486;
    var any = false;
    Garden.CROPS.forEach(function (crop) {
      var n = s.harvest[crop.id] || 0;
      if (!n) return;
      any = true;
      drawSeedIcon(ctx, crop, 30, hy + 5, 9);
      ctx.fillStyle = '#fff8e7';
      ctx.font = '12px Georgia, serif';
      ctx.fillText(crop.name + ' x' + n + '  =  ' + (n * crop.sell) + 'c', 48, hy + 9);
      hy += 16;
    });
    if (!any) {
      ctx.fillStyle = '#dcead2';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('Empty — harvest ripe crops!', 14, hy + 9);
    }
    var r2 = Garden.ui.sellButton;
    var total = Garden.harvestValue();
    chip(ctx, r2.x, r2.y, r2.w, r2.h, total > 0 ? '#ffd94d' : 'rgba(255,255,255,0.2)', null);
    ctx.fillStyle = total > 0 ? '#2c4f27' : '#dcead2';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(total > 0 ? 'Sell all  (' + total + 'c)  [X]' : 'Sell all  [X]', r2.x + r2.w / 2, r2.y + 26);
    ctx.textAlign = 'left';
    /* Goal progress. */
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('Goal: earn ' + Garden.GOAL_COINS + 'c by Day ' + Garden.GOAL_DAY, 14, 648);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, 14, 658, 186, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    rr(ctx, 14, 658, 186 * Garden.clamp(s.earned / Garden.GOAL_COINS, 0, 1), 12, 6);
    ctx.fill();
    ctx.fillStyle = '#dcead2';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(s.earned + 'c earned' + (s.won ? '  \u2605 GOAL MET!' : ''), 14, 690);
  }

  function drawRightPanel(ctx, s) {
    ctx.fillStyle = 'rgba(61, 107, 53, 0.92)';
    ctx.fillRect(1072, 64, 208, 656);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('\u{1F6E0} Tools', 1086, 92);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#dcead2';
    ctx.fillText('Keys 1 / 2 / 3, or click.', 1086, 112);
    Garden.TOOLS.forEach(function (tool, idx) {
      var r = Garden.ui.toolButton(idx);
      var selected = s.tool === tool.id;
      var icon = tool.id === 'plant' ? '\u{1F331}' : tool.id === 'water' ? '\u{1F6B0}' : '\u{1F9FA}';
      chip(ctx, r.x, r.y, r.w, r.h, selected ? '#fff8e7' : 'rgba(255,255,255,0.14)', selected ? '#ffd94d' : null);
      ctx.fillStyle = selected ? '#2c4f27' : '#fff8e7';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(icon + ' ' + tool.name + '  [' + tool.key + ']', r.x + 12, r.y + 30);
    });
    /* Selected crop card. */
    var crop = Garden.cropById(s.seed);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Selected seed', 1086, 360);
    chip(ctx, 1086, 372, 180, 74, 'rgba(255,255,255,0.14)', null);
    drawSeedIcon(ctx, crop, 1112, 400, 18);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(crop.name, 1138, 396);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#dcead2';
    ctx.fillText('Own: ' + (s.seeds[crop.id] || 0) + '  \u00B7  ' + crop.price + 'c each', 1138, 414);
    ctx.fillText('Grows in ' + crop.days + ' watered days', 1098, 434);
    /* Season tip. */
    var season = Garden.seasonOfDay(s.day);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(season.icon + ' ' + season.name + ' tips', 1086, 478);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#dcead2';
    var fav = Garden.CROPS.filter(function (c) { return c.season === season.id; });
    ctx.fillText(fav.length ? fav.map(function (c) { return c.name; }).join(' + ') + ' grow 50% faster.' : 'No crop favours this season.', 1086, 498);
    ctx.fillText(season.id === 'winter' ? 'Winter: everything grows slower.' : 'Rain waters every bed for free!', 1086, 516);
    /* End day + mute. */
    var e = Garden.ui.endDayButton;
    chip(ctx, e.x, e.y, e.w, e.h, '#e07b39', null);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('\u{1F319} End Day  [E]', e.x + e.w / 2, e.y + 32);
    var m = Garden.ui.muteButton;
    chip(ctx, m.x, m.y, m.w, m.h, 'rgba(255,255,255,0.14)', null);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(s.muted ? '\u{1F507} Sound: off  [M]' : '\u{1F50A} Sound: on  [M]', m.x + m.w / 2, m.y + 23);
    ctx.textAlign = 'left';
  }

  function drawMessageBar(ctx, s) {
    ctx.fillStyle = 'rgba(44, 79, 39, 0.9)';
    rr(ctx, 216, 576, 844, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.message, 232, 597);
    ctx.textBaseline = 'alphabetic';
    /* Controls hint. */
    ctx.fillStyle = 'rgba(44, 79, 39, 0.9)';
    rr(ctx, 216, 626, 844, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#dcead2';
    ctx.font = '13px Georgia, serif';
    var tool = Garden.TOOLS.filter(function (t) { return t.id === s.tool; })[0];
    ctx.fillText('Tool: ' + tool.name + ' — ' + tool.hint + '.   Arrows/WASD move  \u00B7  Space use tool  \u00B7  B buy seed  \u00B7  X sell  \u00B7  E end day', 232, 651);
  }

  function drawSummary(ctx, s) {
    if (!s.summary) return;
    ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    chip(ctx, 390, 190, 500, 330, '#fff8e7', '#3d6b35');
    ctx.fillStyle = '#2c4f27';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('\u{1F319} ' + s.summary.title, 640, 240);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#3d4a35';
    s.summary.lines.forEach(function (line, i) {
      ctx.fillText(line, 640, 286 + i * 30);
    });
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#5a6b52';
    ctx.fillText('Coins: ' + s.coins + '  \u00B7  Earned: ' + s.earned + ' / ' + Garden.GOAL_COINS, 640, 286 + s.summary.lines.length * 30 + 12);
    var b = Garden.ui.summaryClose;
    chip(ctx, b.x, b.y, b.w, b.h, '#3d6b35', null);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('Keep gardening', b.x + b.w / 2, b.y + 28);
    ctx.textAlign = 'left';
  }

  function drawWin(ctx, s) {
    if (!s.won || s.summary) return;
    ctx.fillStyle = 'rgba(20, 40, 20, 0.45)';
    ctx.fillRect(0, 0, 1280, 720);
    chip(ctx, 390, 240, 500, 170, '#fff8e7', '#ffd94d');
    ctx.fillStyle = '#2c4f27';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('\u2605 Goal reached! \u2605', 640, 300);
    ctx.font = '16px Georgia, serif';
    ctx.fillText('You earned ' + Garden.GOAL_COINS + ' coins from your garden.', 640, 340);
    ctx.fillText('Keep playing to grow the biggest harvest!', 640, 368);
    ctx.textAlign = 'left';
  }

  return {
    draw: function (ctx, s, t) {
      ctx.clearRect(0, 0, Garden.CANVAS_W, Garden.CANVAS_H);
      drawSky(ctx, s, t);
      drawGround(ctx, s);
      drawBeds(ctx, s, t);
      drawGardener(ctx, s, t);
      drawButterflies(ctx, s, t);
      drawParticles(ctx, s);
      drawTopBar(ctx, s);
      drawLeftPanel(ctx, s);
      drawRightPanel(ctx, s);
      drawMessageBar(ctx, s);
      drawWin(ctx, s);
      drawSummary(ctx, s);
    },
  };
})();
