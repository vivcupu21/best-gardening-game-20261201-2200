/* Sprout Hollow — tiny synthesized sound effects (WebAudio, no audio files). */

'use strict';

var Garden = window.Garden || (window.Garden = {});

Garden.Audio = (function () {
  var ctx = null;
  var muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var ac = ensure();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') ac.resume();
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch (e) { /* sound is decoration; never break the game */ }
  }

  return {
    setMuted: function (m) { muted = !!m; },
    isMuted: function () { return muted; },
    unlock: function () { ensure(); },
    plant: function () { tone(420, 0.12, 'triangle', 0.10, 300); },
    water: function () {
      tone(900, 0.18, 'sine', 0.07, 500);
      setTimeout(function () { tone(700, 0.15, 'sine', 0.06, 420); }, 90);
    },
    harvest: function () {
      tone(520, 0.10, 'triangle', 0.12);
      setTimeout(function () { tone(780, 0.14, 'triangle', 0.12); }, 90);
    },
    coin: function () {
      tone(988, 0.09, 'square', 0.05);
      setTimeout(function () { tone(1319, 0.16, 'square', 0.05); }, 80);
    },
    error: function () { tone(160, 0.16, 'sawtooth', 0.06, 110); },
    day: function () {
      tone(392, 0.14, 'triangle', 0.09);
      setTimeout(function () { tone(523, 0.14, 'triangle', 0.09); }, 130);
      setTimeout(function () { tone(659, 0.2, 'triangle', 0.09); }, 260);
    },
    win: function () {
      var notes = [523, 659, 784, 1047];
      notes.forEach(function (n, i) {
        setTimeout(function () { tone(n, 0.22, 'triangle', 0.10); }, i * 140);
      });
    },
  };
})();
