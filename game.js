// FLAP BOT — a tiny one-tap browser game.
// Built by an AI coding agent from ONE prompt. No libraries, just canvas.
(function () {
  "use strict";

  var W = 540;
  var H = 960;
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");

  // Scale the fixed 540x960 world to whatever the canvas shows.
  function fit() {
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }
  window.addEventListener("resize", fit);
  fit();

  var GRAVITY = 0.45;
  var FLAP = -8.6;
  var MAX_FALL = 12;
  var GAP = 192;
  var GATE_W = 78;
  var GATE_SPACING = 300;
  var ROBOT_X = 140;
  var ROBOT_R = 24;

  var state = "ready"; // ready | playing | over
  var robot = { y: H * 0.42, vy: 0, rot: 0 };
  var gates = [];
  var particles = [];
  var score = 0;
  var best = 0;
  var frame = 0;
  var shake = 0;
  var flash = 0;

  try {
    best = parseInt(window.localStorage.getItem("flapbot-best") || "0", 10) || 0;
  } catch (e) {
    best = 0;
  }

  // Deterministic starfield so the sky looks the same every run.
  var stars = [];
  var seed = 1337;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (var i = 0; i < 90; i++) {
    stars.push({ x: rnd() * W, y: rnd() * H * 0.7, r: 0.6 + rnd() * 1.8, tw: rnd() * 6.28 });
  }

  function speed() {
    return 3.2 + Math.min(score * 0.12, 2.6);
  }

  function reset() {
    robot.y = H * 0.42;
    robot.vy = 0;
    robot.rot = 0;
    gates = [];
    particles = [];
    score = 0;
    frame = 0;
    shake = 0;
    flash = 0;
    spawnGate(W + 80);
  }

  function spawnGate(x) {
    var margin = 90;
    var top = margin + Math.random() * (H - GAP - margin * 2 - 160);
    gates.push({ x: x, top: top, passed: false, hue: Math.random() < 0.5 ? 0 : 1 });
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283;
      var sp = 2 + Math.random() * 5;
      particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: 26 + Math.random() * 14, color: color,
      });
    }
  }

  function flap() {
    if (state === "ready") {
      state = "playing";
      robot.vy = FLAP;
      return;
    }
    if (state === "playing") {
      robot.vy = FLAP;
      burst(ROBOT_X - 18, robot.y + 14, "#c9d4ff", 4);
      return;
    }
    if (state === "over") {
      reset();
      state = "ready";
    }
  }

  function die() {
    state = "over";
    shake = 14;
    flash = 10;
    burst(ROBOT_X, robot.y, "#ffd23f", 26);
    burst(ROBOT_X, robot.y, "#ff2e88", 18);
    if (score > best) {
      best = score;
      try {
        window.localStorage.setItem("flapbot-best", String(best));
      } catch (e) { /* storage unavailable, best lives for this session */ }
    }
  }

  function update() {
    frame++;
    if (flash > 0) flash--;
    if (shake > 0) shake--;

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }

    if (state !== "playing") return;

    robot.vy = Math.min(robot.vy + GRAVITY, MAX_FALL);
    robot.y += robot.vy;
    robot.rot = Math.max(-0.45, Math.min(0.9, robot.vy * 0.06));

    var sp = speed();
    for (var g = 0; g < gates.length; g++) {
      var gate = gates[g];
      gate.x -= sp;
      if (!gate.passed && gate.x + GATE_W < ROBOT_X - ROBOT_R) {
        gate.passed = true;
        score++;
        burst(ROBOT_X + 30, robot.y, "#22ff88", 10);
      }
    }
    if (gates.length && gates[gates.length - 1].x < W - GATE_SPACING) {
      spawnGate(gates[gates.length - 1].x + GATE_SPACING);
    }
    if (gates.length && gates[0].x < -GATE_W - 10) gates.shift();

    var top, bottom;
    for (var h = 0; h < gates.length; h++) {
      var gt = gates[h];
      if (ROBOT_X + ROBOT_R - 4 > gt.x && ROBOT_X - ROBOT_R + 4 < gt.x + GATE_W) {
        top = gt.top;
        bottom = gt.top + GAP;
        if (robot.y - ROBOT_R + 3 < top || robot.y + ROBOT_R - 3 > bottom) {
          die();
          return;
        }
      }
    }
    if (robot.y - ROBOT_R < 0) {
      robot.y = ROBOT_R;
      robot.vy = 0;
    }
    if (robot.y + ROBOT_R > H) die();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCity() {
    ctx.fillStyle = "#0d1330";
    var base = H;
    var x = 0;
    var heights = [150, 210, 120, 260, 180, 230, 140, 280, 170, 200, 130, 240];
    var widths = [52, 44, 60, 48, 56, 42, 58, 46, 54, 50, 62, 44];
    for (var i = 0; i < heights.length; i++) {
      var w = widths[i];
      var hgt = heights[i];
      ctx.fillRect(x, base - hgt, w, hgt);
      ctx.fillStyle = "#ffe66d";
      for (var wy = base - hgt + 16; wy < base - 14; wy += 30) {
        for (var wx = x + 9; wx < x + w - 10; wx += 18) {
          if ((wx * 7 + wy * 13) % 5 < 2) ctx.fillRect(wx, wy, 5, 7);
        }
      }
      ctx.fillStyle = "#0d1330";
      x += w + 4;
      if (x > W) break;
    }
  }

  function drawGate(gate) {
    var neon = gate.hue === 0 ? "#22ff88" : "#ff2e88";
    var dark = gate.hue === 0 ? "#0a5c33" : "#6e103f";
    var topH = gate.top;
    var botY = gate.top + GAP;
    var botH = H - botY;

    ctx.fillStyle = dark;
    roundRect(gate.x, -6, GATE_W, topH + 6, 10);
    ctx.fill();
    roundRect(gate.x, botY, GATE_W, botH + 6, 10);
    ctx.fill();

    ctx.fillStyle = neon;
    ctx.fillRect(gate.x + 6, topH - 12, GATE_W - 12, 8);
    ctx.fillRect(gate.x + 6, botY + 4, GATE_W - 12, 8);
    ctx.fillRect(gate.x + 4, 0, 4, topH - 8);
    ctx.fillRect(gate.x + 4, botY + 12, 4, botH - 12);
  }

  function drawRobot() {
    ctx.save();
    ctx.translate(ROBOT_X, robot.y);
    ctx.rotate(robot.rot);

    // antenna
    ctx.strokeStyle = "#ffd23f";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -ROBOT_R + 2);
    ctx.lineTo(0, -ROBOT_R - 14);
    ctx.stroke();
    ctx.fillStyle = "#ff2e88";
    ctx.beginPath();
    ctx.arc(0, -ROBOT_R - 18, 5, 0, 6.283);
    ctx.fill();

    // body
    var grad = ctx.createRadialGradient(-8, -10, 4, 0, 0, ROBOT_R + 4);
    grad.addColorStop(0, "#ffe98a");
    grad.addColorStop(1, "#f5b301");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, ROBOT_R, 0, 6.283);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#191419";
    ctx.stroke();

    // visor
    ctx.fillStyle = "#10142b";
    roundRect(-2, -9, 26, 15, 7);
    ctx.fill();
    ctx.fillStyle = "#4be1ff";
    ctx.beginPath();
    ctx.arc(8, -2, 3.4, 0, 6.283);
    ctx.arc(18, -2, 3.4, 0, 6.283);
    ctx.fill();

    // little wing
    ctx.fillStyle = "#ff2e88";
    ctx.beginPath();
    ctx.moveTo(-ROBOT_R + 4, 4);
    ctx.lineTo(-ROBOT_R - 12, 12 + Math.sin(frame * 0.5) * 4);
    ctx.lineTo(-ROBOT_R + 4, 14);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0a0e27");
    bg.addColorStop(0.6, "#131a3d");
    bg.addColorStop(1, "#1d1445");
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(frame * 0.02 + st.tw);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawCity();

    for (var g = 0; g < gates.length; g++) drawGate(gates[g]);

    for (var p = 0; p < particles.length; p++) {
      var pt = particles[p];
      ctx.globalAlpha = Math.max(0, pt.life / 30);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (state !== "over") drawRobot();

    // score
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 84px 'Arial Black', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 12;
    ctx.fillText(String(score), W / 2, 120);
    ctx.shadowBlur = 0;

    if (state === "ready") {
      ctx.fillStyle = "rgba(10,14,39,0.72)";
      roundRect(W / 2 - 210, H * 0.52 - 70, 420, 150, 22);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 44px Arial, sans-serif";
      ctx.fillText("FLAP BOT", W / 2, H * 0.52 - 12);
      ctx.font = "20px Arial, sans-serif";
      ctx.fillStyle = "#c9d4ff";
      ctx.fillText("tap / click / space to flap", W / 2, H * 0.52 + 30);
      ctx.fillText("one prompt. zero edits.", W / 2, H * 0.52 + 58);
    }

    if (state === "over") {
      ctx.fillStyle = "rgba(10,14,39,0.78)";
      roundRect(W / 2 - 215, H * 0.34 - 40, 430, 250, 24);
      ctx.fill();
      ctx.fillStyle = "#ff2e88";
      ctx.font = "900 46px Arial, sans-serif";
      ctx.fillText("GAME OVER", W / 2, H * 0.34 + 22);
      ctx.fillStyle = "#ffffff";
      ctx.font = "28px Arial, sans-serif";
      ctx.fillText("score  " + score + "    best  " + best, W / 2, H * 0.34 + 72);
      ctx.fillStyle = "#c9d4ff";
      ctx.font = "20px Arial, sans-serif";
      ctx.fillText("tap to fly again", W / 2, H * 0.34 + 116);
      if (score >= best && score > 0) {
        ctx.fillStyle = "#ffd23f";
        ctx.font = "900 24px Arial, sans-serif";
        ctx.fillText("NEW BEST!", W / 2, H * 0.34 + 158);
      }
    }

    ctx.restore();

    if (flash > 0) {
      ctx.fillStyle = "rgba(255,255,255," + (flash / 10) * 0.5 + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  function loop() {
    update();
    draw();
    window.requestAnimationFrame(loop);
  }

  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    flap();
  });
  window.addEventListener("keydown", function (e) {
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      flap();
    }
  });

  reset();
  loop();
})();
