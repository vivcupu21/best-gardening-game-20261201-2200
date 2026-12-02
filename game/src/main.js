/* Sprout Hollow — game loop: update the gardener, particles and clock,
   then draw. Reads ?shot=1..4 for the maker's showcase states. */

'use strict';

var Garden = window.Garden || (window.Garden = {});

(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var last = performance.now();
  var elapsed = 0;

  /* Showcase presets for the maker's screenshots (see state.js). */
  var params = new URLSearchParams(window.location.search);
  var shot = parseInt(params.get('shot') || '0', 10);
  if (shot >= 1 && shot <= 4) Garden.applyShotPreset(shot);

  Garden.Input.attach(canvas);

  function update(dt) {
    var s = Garden.state;
    var g = s.gardener;
    /* Walk toward the target tile. */
    var dx = g.tx - g.x;
    var dy = g.ty - g.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 4) {
      var speed = 260 * dt;
      g.x += (dx / dist) * Math.min(speed, dist);
      g.y += (dy / dist) * Math.min(speed, dist);
      g.walking = true;
      g.facing = dx < 0 ? -1 : 1;
    } else {
      g.walking = false;
    }
    if (g.watering > 0) g.watering = Math.max(0, g.watering - dt);
    if (s.messageT > 0) s.messageT -= dt;
    if (s.summary) s.summary.t += dt;
    /* Particles. */
    for (var i = s.particles.length - 1; i >= 0; i--) {
      var p = s.particles[i];
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt;
      if (p.t >= p.life) s.particles.splice(i, 1);
    }
    /* Butterflies drift on their own clock. */
    s.butterflies.forEach(function (b) { b.t += dt; });
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;
    update(dt);
    Garden.Render.draw(ctx, Garden.state, elapsed);
    requestAnimationFrame(frame);
  }

  /* Expose a tiny handle for automated play-testing. */
  window.__sproutHollow = {
    state: function () { return Garden.state; },
    applyTool: Garden.applyTool,
    buySeed: Garden.buySeed,
    sellAll: Garden.sellAll,
    endDay: Garden.endDay,
  };

  requestAnimationFrame(frame);
})();
