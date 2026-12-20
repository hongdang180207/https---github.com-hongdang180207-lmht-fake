(function () {
  'use strict';

  const ID = 'zaahen';
  const MAX_DET = 12;
  const DET_DURATION = 5.5;
  const Q_RECAST_WINDOW = 4.5;
  const REVIVE_CD = 45.0;
  const REVIVE_DURATION = 1.65;

  function num(v, d) {
    return Number.isFinite(v) ? v : d;
  }

  function clampSafe(v, lo, hi, api) {
    const n = num(v, lo);
    return api && api.clamp ? api.clamp(n, lo, hi) : Math.max(lo, Math.min(hi, n));
  }

  function lerpSafe(a, b, t, api) {
    const na = num(a, 0);
    const nb = num(b, 0);
    const nt = num(t, 0);
    return api && api.lerp ? api.lerp(na, nb, nt) : na + (nb - na) * nt;
  }

  function distSafe(x1, y1, x2, y2, api) {
    if (api && api.dist) return num(api.dist(x1, y1, x2, y2), 0);
    return Math.hypot(num(x2, 0) - num(x1, 0), num(y2, 0) - num(y1, 0));
  }

  function hashDet(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function ensureState(ch) {
    if (!ch) return;
    if (!Number.isFinite(ch.zaahenDet)) ch.zaahenDet = 0;
    if (!Number.isFinite(ch.zaahenDetTimer)) ch.zaahenDetTimer = 0;
    if (!Number.isFinite(ch.zaahenReviveCd)) ch.zaahenReviveCd = 0;
    if (!Number.isFinite(ch.zaahenReviveTimer)) ch.zaahenReviveTimer = 0;
    if (!Number.isFinite(ch.zaahenReviveHp)) ch.zaahenReviveHp = 0;

    if (!Number.isFinite(ch.zaahenQState)) ch.zaahenQState = 0;
    if (!Number.isFinite(ch.zaahenQTimer)) ch.zaahenQTimer = 0;
    if (!Number.isFinite(ch.zaahenQRecastCd)) ch.zaahenQRecastCd = 0;

    if (!Number.isFinite(ch.zaahenDashTimer)) ch.zaahenDashTimer = 0;
    if (!Number.isFinite(ch.zaahenDashDur)) ch.zaahenDashDur = 0.22;
    if (!Number.isFinite(ch.zaahenDashStartX)) ch.zaahenDashStartX = num(ch.x, 0);
    if (!Number.isFinite(ch.zaahenDashStartY)) ch.zaahenDashStartY = num(ch.y, 0);
    if (!Number.isFinite(ch.zaahenDashEndX)) ch.zaahenDashEndX = num(ch.x, 0);
    if (!Number.isFinite(ch.zaahenDashEndY)) ch.zaahenDashEndY = num(ch.y, 0);
    if (!Number.isFinite(ch.zaahenAfterImgCd)) ch.zaahenAfterImgCd = 0;

    if (!Number.isFinite(ch.zaahenRPhase)) ch.zaahenRPhase = 0;
    if (!Number.isFinite(ch.zaahenRTimer)) ch.zaahenRTimer = 0;
    if (!Number.isFinite(ch.zaahenRDur)) ch.zaahenRDur = 0.62;
    if (!Number.isFinite(ch.zaahenRStartX)) ch.zaahenRStartX = num(ch.x, 0);
    if (!Number.isFinite(ch.zaahenRStartY)) ch.zaahenRStartY = num(ch.y, 0);
    if (!Number.isFinite(ch.zaahenREndX)) ch.zaahenREndX = num(ch.x, 0);
    if (!Number.isFinite(ch.zaahenREndY)) ch.zaahenREndY = num(ch.y, 0);

    if (!Number.isFinite(ch.zaahenThrustAnim)) ch.zaahenThrustAnim = 0;
    if (!Number.isFinite(ch.zaahenWingPhase)) ch.zaahenWingPhase = 0;
    if (!Number.isFinite(ch.airborneZ)) ch.airborneZ = 0;
    if (!Number.isFinite(ch.walkCycle)) ch.walkCycle = 0;
    if (!Number.isFinite(ch.hurtFlash)) ch.hurtFlash = 0;
    if (!Number.isFinite(ch.aaAnim)) ch.aaAnim = 0;
    if (!Number.isFinite(ch.aaSwingDir)) ch.aaSwingDir = 1;
    if (!Array.isArray(ch.zaahenFx)) ch.zaahenFx = [];
  }

  function addDetermination(ch, amount, api) {
    ensureState(ch);
    const prev = ch.zaahenDet;
    ch.zaahenDet = Math.min(MAX_DET, prev + num(amount, 1));
    ch.zaahenDetTimer = DET_DURATION;
    if (prev < MAX_DET && ch.zaahenDet >= MAX_DET && api) {
      pushSlash(ch, api, 'zaahenReviveBurst', { r: 105, life: 0.48, maxLife: 0.48, mode: 'max' });
      if (api.addFloatText) api.addFloatText(ch.x, ch.y - 56, 'QUYẾT ĐOÁN TỐI ĐA!', '#fbbf24', 15);
      if (api.spawnParticles) {
        api.spawnParticles(ch.x, ch.y - 20, '#fbbf24', 22, 185, 0.6, 4.8);
        api.spawnParticles(ch.x, ch.y - 20, '#ef4444', 16, 145, 0.65, 4);
      }
    }
  }

  function getAimAngle(ch, tx, ty) {
    const dx = num(tx, ch.x + Math.cos(num(ch.facing, 0))) - ch.x;
    const dy = num(ty, ch.y + Math.sin(num(ch.facing, 0))) - ch.y;
    if (dx * dx + dy * dy < 0.001) return num(ch.facing, 0);
    return Math.atan2(dy, dx);
  }

  function clampArena(x, y, api) {
    const w = num(api && api.worldWidth, 1280);
    const h = num(api && api.worldHeight, 720);
    return {
      x: clampSafe(x, 35, w - 35, api),
      y: clampSafe(y, 35, h - 35, api)
    };
  }

  function cancelMoveOrders(ch) {
    ch.moveTarget = null;
    ch.attackTarget = null;
    ch.attackMove = false;
    ch.standAttack = false;
  }

  function pushSlash(ch, api, type, extra) {
    const st = api && api.state;
    if (!st || !Array.isArray(st.slashes)) return;
    st.slashes.push(Object.assign({
      type: type,
      x: num(ch.x, 0),
      y: num(ch.y, 0),
      angle: num(ch.facing, 0),
      life: 0.26,
      maxLife: 0.26,
      r: 120,
      crit: false,
      swingDir: num(ch.aaSwingDir, 1),
      seed: Math.random() * 100
    }, extra || {}));
  }

  // =========================================================
  // RENDER HELPERS — ECLIPSE DARKIN VISUALS
  // =========================================================

  function drawEclipseHalo(c, x, y, radius, t, intensity, detRatio) {
    c.save();
    c.translate(x, y);
    const pulse = 1 + Math.sin(t * 4.8) * 0.045;
    const r = Math.max(8, radius * pulse);

    // Outer fiery eclipse corona
    const glow = c.createRadialGradient(0, 0, r * 0.35, 0, 0, r * 1.85);
    glow.addColorStop(0, `rgba(251, 146, 60, ${0.48 * intensity})`);
    glow.addColorStop(0.45, `rgba(220, 38, 38, ${0.34 * intensity})`);
    glow.addColorStop(0.75, `rgba(127, 29, 29, ${0.14 * intensity})`);
    glow.addColorStop(1, 'rgba(69, 10, 10, 0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(0, 0, r * 1.85, 0, Math.PI * 2);
    c.fill();

    // Piercing top-left crimson light ray (splash art nod)
    if (detRatio > 0.35) {
      const rayA = (detRatio - 0.35) * 0.85;
      const rayGrad = c.createLinearGradient(-r * 2.1, -r * 1.3, r * 1.3, r * 0.45);
      rayGrad.addColorStop(0, 'rgba(251, 113, 133, 0)');
      rayGrad.addColorStop(0.48, `rgba(255, 228, 230, ${0.72 * rayA})`);
      rayGrad.addColorStop(0.65, `rgba(244, 63, 94, ${0.42 * rayA})`);
      rayGrad.addColorStop(1, 'rgba(190, 18, 60, 0)');
      c.strokeStyle = rayGrad;
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-r * 2.05, -r * 1.25);
      c.lineTo(r * 1.25, r * 0.42);
      c.stroke();
    }

    // Dark obsidian eclipse core
    const core = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 0.88);
    core.addColorStop(0, `rgba(14, 4, 8, ${0.88 * intensity})`);
    core.addColorStop(0.72, `rgba(48, 8, 14, ${0.84 * intensity})`);
    core.addColorStop(1, `rgba(185, 28, 28, ${0.7 * intensity})`);
    c.fillStyle = core;
    c.beginPath();
    c.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    c.fill();

    // Blazing solar rim
    c.strokeStyle = `rgba(251, 146, 60, ${0.9 * intensity})`;
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = `rgba(254, 240, 138, ${0.75 * intensity})`;
    c.lineWidth = 1.05;
    c.beginPath();
    c.arc(0, 0, r * 0.94, -2.5, 0.35);
    c.stroke();

    // Rotating Darkin floating golden runes ring
    const runeAlpha = 0.25 + detRatio * 0.68;
    const runeR = r * 1.38;
    c.save();
    c.rotate(t * (0.28 + detRatio * 0.35));
    c.strokeStyle = `rgba(251, 191, 36, ${runeAlpha * 0.55})`;
    c.lineWidth = 0.9;
    c.setLineDash([4, 7]);
    c.beginPath();
    c.arc(0, 0, runeR, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    const glyphCount = detRatio >= 0.99 ? 10 : 6;
    c.strokeStyle = `rgba(253, 224, 71, ${runeAlpha})`;
    c.lineWidth = 1.25;
    for (let i = 0; i < glyphCount; i++) {
      const ang = (Math.PI * 2 * i) / glyphCount;
      c.save();
      c.rotate(ang);
      c.translate(runeR, 0);
      c.beginPath();
      c.moveTo(-2.5, -2.5);
      c.lineTo(2.5, -0.5);
      c.lineTo(-1.2, 2.5);
      if (i % 2 === 0) {
        c.moveTo(0, -3.5);
        c.lineTo(0, 3.5);
      }
      c.stroke();
      c.restore();
    }
    c.restore();

    c.restore();
  }

  function drawOrbitalChainSpears(c, t, flash) {
    if (flash) return;
    c.save();
    for (let side = -1; side <= 1; side += 2) {
      const phase = t * 3.1 + (side > 0 ? 0 : Math.PI);
      const bx = side < 0 ? -16 : 6;
      const by = -22;
      const tx = bx + side * (28 + Math.sin(phase) * 4);
      const ty = -4 + Math.cos(phase * 1.1) * 5;
      const ang = Math.atan2(ty - by, tx - bx);

      // Glowing chain links
      c.save();
      const links = 5;
      for (let i = 1; i <= links; i++) {
        const u = i / (links + 1);
        const lx = bx + (tx - bx) * u;
        const ly = by + (ty - by) * u + Math.sin(u * Math.PI) * 5;
        c.strokeStyle = i % 2 === 0 ? '#f59e0b' : '#dc2626';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(lx, ly, 3.2, 1.8, ang + (i % 2) * 0.45, 0, Math.PI * 2);
        c.stroke();
      }

      // Floating barbed golden-crimson spearhead
      c.translate(tx, ty);
      c.rotate(ang);
      c.shadowColor = '#f97316';
      c.shadowBlur = 9;
      c.fillStyle = '#fbbf24';
      c.strokeStyle = '#7f1d1d';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(11, 0);
      c.lineTo(-2, -5.2);
      c.lineTo(1, 0);
      c.lineTo(-2, 5.2);
      c.closePath();
      c.fill();
      c.stroke();

      c.fillStyle = '#ef4444';
      c.beginPath();
      c.arc(2.5, 0, 1.8, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.restore();
    }
    c.restore();
  }

  function drawDarkinWingSide(c, depth, flap, open, flash, t, diving) {
    c.save();
    const isBack = depth < 0;
    const xOff = isBack ? -9 : -3;
    const yOff = isBack ? -39 : -32;
    const diveSpread = diving ? -0.45 : 0;
    const spread = (isBack ? -0.34 : -0.02) - open * 0.42 + diveSpread + flap * (isBack ? 0.14 : 0.11);

    c.translate(xOff, yOff);
    c.rotate(spread);

    const scaleW = 1 + open * 0.28 + (diving ? 0.22 : 0);
    c.scale(scaleW, 1 + open * 0.18);

    // Swept crimson-obsidian Darkin wing membrane (underneath armor ribs)
    const lobes = [
      { cx: -32, cy: -14, tx: -66, ty: 2, bx: -42, by: 14 },
      { cx: -38, cy: 2, tx: -72, ty: 24, bx: -40, by: 26 },
      { cx: -30, cy: 14, tx: -54, ty: 44, bx: -24, by: 30 },
      { cx: -18, cy: 16, tx: -30, ty: 45, bx: -10, by: 22 }
    ];

    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      const grad = c.createLinearGradient(-10, -2, l.tx, l.ty);
      if (flash) {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, '#fecaca');
      } else if (isBack) {
        grad.addColorStop(0, '#c2410c');
        grad.addColorStop(0.28, '#7f1d1d');
        grad.addColorStop(0.75, '#3b070c');
        grad.addColorStop(1, '#180509');
      } else {
        grad.addColorStop(0, '#fb923c');
        grad.addColorStop(0.22, '#ef4444');
        grad.addColorStop(0.62, '#991b1b');
        grad.addColorStop(1, '#26060b');
      }

      c.fillStyle = grad;
      c.strokeStyle = '#1d070a';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-10, 0);
      c.quadraticCurveTo(l.cx, l.cy, l.tx, l.ty);
      c.quadraticCurveTo(l.bx, l.by, -8, 9);
      c.closePath();
      c.fill();
      c.stroke();

      // Glowing magma vein lines inside membrane
      if (!flash) {
        c.strokeStyle = isBack
          ? 'rgba(248, 113, 113, 0.35)'
          : `rgba(253, 186, 116, ${0.42 + open * 0.32})`;
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-14, 2);
        c.quadraticCurveTo(l.cx * 0.82, (l.cy + l.by) * 0.36, l.tx * 0.78, l.ty * 0.76);
        c.stroke();
      }
    }

    // Dark armored bone-ridge spine along top edge
    c.fillStyle = flash ? '#ffffff' : (isBack ? '#2c2429' : '#352b31');
    c.strokeStyle = '#160c0c';
    c.lineWidth = 1.25;
    c.beginPath();
    c.moveTo(4, -3);
    c.quadraticCurveTo(-18, -14, -44, -9);
    c.lineTo(-39, -1);
    c.quadraticCurveTo(-16, -2, 2, 7);
    c.closePath();
    c.fill();
    c.stroke();

    // Overlapping gold Darkin shoulder armor & curved talon crest
    const goldGrad = c.createLinearGradient(-4, -22, -26, 8);
    if (flash) {
      goldGrad.addColorStop(0, '#ffffff');
      goldGrad.addColorStop(1, '#fee2e2');
    } else if (isBack) {
      goldGrad.addColorStop(0, '#b48332');
      goldGrad.addColorStop(1, '#4c3214');
    } else {
      goldGrad.addColorStop(0, '#fae08c');
      goldGrad.addColorStop(0.5, '#cf9638');
      goldGrad.addColorStop(1, '#683f15');
    }
    c.fillStyle = goldGrad;
    c.strokeStyle = '#1f120e';
    c.lineWidth = 1.15;
    c.beginPath();
    c.moveTo(-6, -7);
    c.quadraticCurveTo(-22, -22, -31, -24);
    c.quadraticCurveTo(-24, -10, -24, 1);
    c.lineTo(-10, 6);
    c.closePath();
    c.fill();
    c.stroke();

    // Glowing crimson Darkin eye-core inside the wing socket
    if (!flash) {
      const eyeGlow = 0.72 + Math.sin(t * 7 + depth) * 0.2;
      c.fillStyle = `rgba(255, 55, 45, ${eyeGlow})`;
      c.beginPath();
      c.ellipse(-19, -1.5, 4.6, 2.2, -0.25, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#fde68a';
      c.beginPath();
      c.ellipse(-19, -1.5, 1.8, 0.85, -0.25, 0, Math.PI * 2);
      c.fill();
    }

    // Floating ember sparks near tips when empowered
    if (!flash && open > 0.22) {
      const sa = 0.45 + Math.sin(t * 9 + depth) * 0.3;
      c.fillStyle = `rgba(251, 191, 36, ${sa})`;
      c.beginPath();
      c.arc(-62, 6 + Math.sin(t * 6.5) * 4, 2.0, 0, Math.PI * 2);
      c.arc(-50, 32 + Math.cos(t * 5.2) * 3.5, 1.7, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

  function drawHairMane(c, x, y, wave, flash) {
    c.save();
    c.translate(x, y);
    const hg = c.createLinearGradient(0, -6, -26, 12);
    if (flash) {
      hg.addColorStop(0, '#ffffff');
      hg.addColorStop(1, '#fee2e2');
    } else {
      hg.addColorStop(0, '#f1f5f9');
      hg.addColorStop(0.55, '#cbd5e1');
      hg.addColorStop(0.85, '#dc2626');
      hg.addColorStop(1, '#7f1d1d');
    }
    c.fillStyle = hg;
    c.strokeStyle = '#1f161a';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(2, -7);
    c.quadraticCurveTo(-12, -10, -24, -2 + wave * 0.65);
    c.lineTo(-18, 2 + wave * 0.5);
    c.quadraticCurveTo(-24, 9 + wave * 0.75, -13, 12 + wave * 0.55);
    c.quadraticCurveTo(-5, 8, -1, 1);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  function drawDarkinHorn(c, x, y, tilt, length, flash) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);

    const g = c.createLinearGradient(0, 2, 0, -length);
    if (flash) {
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#fee2e2');
    } else {
      g.addColorStop(0, '#6a3b14');
      g.addColorStop(0.32, '#f0c869');
      g.addColorStop(0.68, '#b87d28');
      g.addColorStop(0.92, '#ef4444');
      g.addColorStop(1, '#fde68a');
    }

    c.fillStyle = g;
    c.strokeStyle = '#1f110c';
    c.lineWidth = 1.25;
    c.beginPath();
    c.moveTo(-4.8, 2);
    c.quadraticCurveTo(-10.5, -length * 0.52, -0.5, -length);
    c.quadraticCurveTo(3.8, -length * 0.56, 4.4, 2);
    c.closePath();
    c.fill();
    c.stroke();

    // Inner dark bronze bevel ridge & crimson filament
    if (!flash) {
      c.strokeStyle = '#4a250e';
      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(1.2, -1);
      c.quadraticCurveTo(1.8, -length * 0.48, -0.5, -length * 0.85);
      c.stroke();

      c.strokeStyle = 'rgba(248, 113, 113, 0.82)';
      c.lineWidth = 0.95;
      c.beginPath();
      c.moveTo(-1.8, -2);
      c.quadraticCurveTo(-4.8, -length * 0.48, -0.8, -length * 0.92);
      c.stroke();
    }
    c.restore();
  }

  function drawDarkinGlaive(c, mode, t) {
    const isQ1 = mode === 'q1';
    const isQ2 = mode === 'q2';
    const isMax = mode === 'max';
    const glow = isQ1 || isQ2 || isMax;

    // Shaft with Darkin dark-steel & gold collars
    const shaftGrad = c.createLinearGradient(-26, 0, 36, 0);
    shaftGrad.addColorStop(0, '#1e2430');
    shaftGrad.addColorStop(0.58, '#3f4c63');
    shaftGrad.addColorStop(1, '#e0ac4a');
    c.fillStyle = shaftGrad;
    c.strokeStyle = '#19100c';
    c.lineWidth = 1.1;
    c.beginPath();
    c.roundRect(-26, -2.5, 62, 5, 2);
    c.fill();
    c.stroke();

    // Gold butt-spike pommel
    c.fillStyle = '#d49d3b';
    c.beginPath();
    c.moveTo(-25, -4);
    c.lineTo(-34, 0);
    c.lineTo(-25, 4);
    c.closePath();
    c.fill();
    c.stroke();

    // Ornate swept crescent glaive head
    c.save();
    if (glow) {
      c.shadowColor = isQ2 ? '#ff2a2a' : (isQ1 ? '#ef4444' : '#f59e0b');
      c.shadowBlur = (isQ2 ? 22 : 15) + Math.sin(t * 15) * 4;
    }

    // Gold notched dorsal spine & collar guard
    const guardGrad = c.createLinearGradient(22, -20, 74, 18);
    guardGrad.addColorStop(0, '#fae08c');
    guardGrad.addColorStop(0.45, '#be8129');
    guardGrad.addColorStop(1, '#3b1014');

    c.fillStyle = guardGrad;
    c.strokeStyle = isQ2 ? '#fef08a' : (glow ? '#fde68a' : '#20100a');
    c.lineWidth = 1.25;
    c.beginPath();
    c.moveTo(22, -3.5);
    c.lineTo(31, -13);
    c.lineTo(37, -10);
    c.quadraticCurveTo(54, -25, 76, -8);
    c.lineTo(66, -1);
    c.quadraticCurveTo(73, 14, 46, 19);
    c.quadraticCurveTo(35, 11, 24, 4);
    c.closePath();
    c.fill();
    c.stroke();

    // Dark obsidian inner crescent cutting edge
    c.fillStyle = isQ2 ? '#7f1d1d' : '#260b10';
    c.beginPath();
    c.moveTo(41, -7);
    c.quadraticCurveTo(57, -18, 74, -8);
    c.quadraticCurveTo(61, -3, 46, 2);
    c.closePath();
    c.fill();

    // Fiery razor edge highlight on Q empowered state
    if (isQ1 || isQ2) {
      c.strokeStyle = isQ2 ? '#fef9c3' : '#fdba74';
      c.lineWidth = isQ2 ? 2.2 : 1.5;
      c.beginPath();
      c.moveTo(39, -8);
      c.quadraticCurveTo(58, -22, 77, -7);
      c.stroke();
    }

    // Glowing blood-core Darkin eye embedded inside blade
    c.fillStyle = isQ2 ? '#ff4d4d' : (isQ1 ? '#ef4444' : '#b91c1c');
    c.beginPath();
    c.ellipse(50, 3, 8.2, 4.6, -0.22, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#fef08a';
    c.beginPath();
    c.ellipse(50, 3, 2.5, 1.45, -0.22, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
    c.restore();
  }

  function drawWChainSpear(c, ch, fx) {
    const p = 1 - Math.max(0, fx.life / Math.max(0.001, fx.maxLife));
    // Shoot out fast (0 -> 0.4), linger slightly, then snap back (0.5 -> 1)
    const ext = p < 0.38 ? (p / 0.38) : (p < 0.5 ? 1 : Math.max(0, 1 - (p - 0.5) / 0.5));
    const alpha = Math.min(1, (1 - p) * 2.2);

    const sx = fx.x - ch.x;
    const sy = fx.y - ch.y - 24;
    const fullDx = fx.ex - fx.x;
    const fullDy = fx.ey - fx.y;
    const tipX = sx + fullDx * ext;
    const tipY = sy + fullDy * ext;
    const ang = num(fx.ang, 0);

    c.save();
    // Subtle crimson wake lane
    c.strokeStyle = `rgba(220, 38, 38, ${alpha * 0.36})`;
    c.lineWidth = 26 * (1 - p * 0.45);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + fullDx * Math.max(ext, 0.25), sy + fullDy * Math.max(ext, 0.25));
    c.stroke();

    // Glowing chain core line
    c.strokeStyle = `rgba(251, 146, 60, ${alpha * 0.85})`;
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(tipX, tipY);
    c.stroke();

    // Individual forged golden-obsidian chain links
    const distNow = Math.hypot(tipX - sx, tipY - sy);
    const linkStep = 14;
    const count = Math.floor(distNow / linkStep);
    for (let i = 1; i <= count; i++) {
      const u = (i * linkStep) / Math.max(1, distNow);
      const lx = sx + (tipX - sx) * u;
      const ly = sy + (tipY - sy) * u;
      c.save();
      c.translate(lx, ly);
      c.rotate(ang);
      c.strokeStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${alpha})` : `rgba(185, 28, 28, ${alpha})`;
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(0, 0, 5.5, i % 2 === 0 ? 3.2 : 1.9, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // Impact ring at max extension
    if (p > 0.3 && p < 0.65) {
      const rp = (p - 0.3) / 0.35;
      c.strokeStyle = `rgba(251, 191, 36, ${(1 - rp) * 0.9})`;
      c.lineWidth = 3 * (1 - rp);
      c.beginPath();
      c.arc(sx + fullDx, sy + fullDy, 8 + rp * 26, 0, Math.PI * 2);
      c.stroke();
    }

    // Barbed ornate spearhead tip
    c.translate(tipX, tipY);
    c.rotate(ang);
    c.shadowColor = '#f97316';
    c.shadowBlur = 14;

    const sg = c.createLinearGradient(-16, -12, 24, 12);
    sg.addColorStop(0, '#7f1d1d');
    sg.addColorStop(0.55, '#fbbf24');
    sg.addColorStop(1, '#fffbeb');
    c.fillStyle = sg;
    c.strokeStyle = `rgba(254, 240, 138, ${alpha})`;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(22, 0);
    c.lineTo(-4, -12);
    c.lineTo(2, -4);
    c.lineTo(-14, 0);
    c.lineTo(2, 4);
    c.lineTo(-4, 12);
    c.closePath();
    c.fill();
    c.stroke();

    c.fillStyle = '#ef4444';
    c.beginPath();
    c.arc(2, 0, 3.2, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
    c.restore();
  }

  function drawPhoenixReviveAura(c, t, progress) {
    c.save();
    const p = Math.max(0, Math.min(1, progress));
    // Runic circle beneath feet
    c.save();
    c.scale(1, 0.48);
    c.rotate(t * 1.8);
    c.strokeStyle = `rgba(251, 191, 36, ${0.75 + Math.sin(t * 12) * 0.2})`;
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(0, 0, 44 + p * 10, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([8, 6]);
    c.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(0, 0, 34, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.restore();

    // Rising golden phoenix wings silhouette
    const wingA = 0.35 + Math.sin(t * 10) * 0.18 + p * 0.3;
    c.strokeStyle = `rgba(253, 224, 71, ${wingA})`;
    c.fillStyle = `rgba(249, 115, 22, ${wingA * 0.45})`;
    c.lineWidth = 2;
    for (let s = -1; s <= 1; s += 2) {
      c.beginPath();
      c.moveTo(0, -14);
      c.quadraticCurveTo(s * 28, -28 - p * 14, s * (48 + p * 12), -56 - p * 18);
      c.quadraticCurveTo(s * 26, -34, s * 10, -4);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.restore();
  }

  // =========================================================
  // REGISTER CHAMPION
  // =========================================================

  window.registerChampion({
    id: ID,
    label: 'Zaahen',
    ranged: false,
    attackRange: 94,
    radius: 22,
    mr: 32,
    ms: 218,
    maxMana: 360,
    manaRegen: 9,
    manaCosts: { Q: 35, W: 50, E: 45, R: 100 },
    critChance: 0.08,
    critMult: 1.75,
    autoColor: '#f59e0b',
    autoSpeed: 0,
    aiEngageRange: 250,

    info: {
      role: 'Đấu Sĩ / Darkin',
      res: 'NĂNG LƯỢNG',
      hp: 640,
      ad: 66,
      arm: 36,
      as: 0.68,
      spells: ['flash', 'ignite']
    },

    growth: {
      hpG: 105,
      adG: 4.2,
      asG: 0.025,
      armG: 4.5,
      mrG: 1.6
    },

    cooldowns: {
      Q: 7.5,
      W: 11.0,
      E: 8.5,
      R: 52.0
    },

    skills: {
      P: {
        name: 'Kết Tinh Chiến Ý',
        meta: 'Nội Tại • Tối đa 12 tầng',
        desc: 'Đòn đánh và kỹ năng trúng tướng địch cộng 1 tầng Quyết Đoán (+SMCK mỗi tầng). Khi đạt tối đa 12 tầng, Zaahen nhận thêm SMCK, Hút Máu và có thể Hồi Sinh khi chịu đòn kết liễu.'
      },
      Q: {
        name: 'Đại Đao Darkin',
        meta: '35 Năng lượng • 7.5s',
        desc: 'Đòn đánh kế tiếp chém 2 nhát gây sát thương cộng thêm và hồi máu. Có thể tái kích hoạt để cường hóa đòn kế tiếp gây sát thương và hất tung kẻ địch.'
      },
      W: {
        name: 'Trở Về Đáng Sợ',
        meta: '50 Năng lượng • 11.0s',
        desc: 'Đâm đại đao theo đường thẳng, gây sát thương vật lý và kéo kẻ địch trúng đòn về phía Zaahen.'
      },
      E: {
        name: 'Hoàng Kim Đột Kích',
        meta: '45 Năng lượng • 8.5s',
        desc: 'Lướt nhanh về hướng chỉ định rồi xoay đại đao chém vòng tròn xung quanh, gây sát thương diện rộng.'
      },
      R: {
        name: 'Phán Quyết Tàn Khốc',
        meta: '100 Năng lượng • 52.0s',
        desc: 'Nhảy vọt lên không trung (giảm sát thương nhận vào), sau đó đâm mạnh xuống đất gây sát thương diện rộng và hồi máu theo sát thương gây ra.'
      }
    },

    portraitBg: '#220c12',

    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Atmospheric dark crimson-obsidian background
      const bg = c.createRadialGradient(48, 34, 4, 48, 46, 70);
      bg.addColorStop(0, '#9a1e18');
      bg.addColorStop(0.5, '#2b0f16');
      bg.addColorStop(1, '#0b0509');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Blazing solar eclipse halo behind head
      const corona = c.createRadialGradient(48, 30, 12, 48, 30, 38);
      corona.addColorStop(0, 'rgba(251, 146, 60, 0.72)');
      corona.addColorStop(0.6, 'rgba(220, 38, 38, 0.36)');
      corona.addColorStop(1, 'rgba(127, 29, 29, 0)');
      c.fillStyle = corona;
      c.beginPath();
      c.arc(48, 30, 38, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#18050a';
      c.beginPath();
      c.arc(48, 30, 21, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = '#fb923c';
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(48, 30, 21.5, 0, Math.PI * 2);
      c.stroke();

      // Piercing crimson-white beam across upper-left
      const beam = c.createLinearGradient(0, 0, 90, 42);
      beam.addColorStop(0, 'rgba(255, 241, 242, 0.92)');
      beam.addColorStop(0.45, 'rgba(251, 113, 133, 0.7)');
      beam.addColorStop(1, 'rgba(190, 18, 60, 0)');
      c.strokeStyle = beam;
      c.lineWidth = 3.1;
      c.beginPath();
      c.moveTo(0, 4);
      c.lineTo(94, 42);
      c.stroke();

      // Swept crimson wings & dark shoulder blades
      for (let s = -1; s <= 1; s += 2) {
        const cx = 48;
        c.fillStyle = '#7f1d1d';
        c.strokeStyle = '#24080d';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(cx + s * 28, 96);
        c.lineTo(cx + s * 48, 36);
        c.lineTo(cx + s * 24, 54);
        c.lineTo(cx + s * 10, 82);
        c.closePath();
        c.fill();
        c.stroke();

        // Wing bone gold talon tip
        c.fillStyle = '#d49a3a';
        c.beginPath();
        c.moveTo(cx + s * 48, 36);
        c.lineTo(cx + s * 41, 20);
        c.lineTo(cx + s * 36, 44);
        c.closePath();
        c.fill();
      }

      // Flowing silver-white hair with crimson tips behind jawline
      for (let s = -1; s <= 1; s += 2) {
        const hairG = c.createLinearGradient(48 + s * 12, 34, 48 + s * 28, 66);
        hairG.addColorStop(0, '#f1f5f9');
        hairG.addColorStop(0.65, '#cbd5e1');
        hairG.addColorStop(1, '#dc2626');
        c.fillStyle = hairG;
        c.beginPath();
        c.moveTo(48 + s * 10, 32);
        c.quadraticCurveTo(48 + s * 24, 42, 48 + s * 28, 68);
        c.lineTo(48 + s * 14, 62);
        c.closePath();
        c.fill();
      }

      // Twin tall curved golden Darkin horns with glowing crimson tips
      const hornGrad = c.createLinearGradient(0, 1, 0, 44);
      hornGrad.addColorStop(0, '#fde68a');
      hornGrad.addColorStop(0.22, '#ef4444');
      hornGrad.addColorStop(0.55, '#e8be63');
      hornGrad.addColorStop(1, '#683b13');
      c.fillStyle = hornGrad;
      c.strokeStyle = '#1f110c';
      c.lineWidth = 1.3;
      for (let s = -1; s <= 1; s += 2) {
        c.beginPath();
        c.moveTo(48 + s * 16, 42);
        c.quadraticCurveTo(48 + s * 25, 16, 48 + s * 12, 2);
        c.quadraticCurveTo(48 + s * 14, 20, 48 + s * 8, 39);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // Muscular slate-grey torso & shoulders
      const bodyGrad = c.createLinearGradient(12, 58, 84, 96);
      bodyGrad.addColorStop(0, '#b5c4d6');
      bodyGrad.addColorStop(0.55, '#7e8fa3');
      bodyGrad.addColorStop(1, '#3e4c5e');
      c.fillStyle = bodyGrad;
      c.beginPath();
      c.moveTo(4, 96);
      c.quadraticCurveTo(16, 58, 48, 57);
      c.quadraticCurveTo(80, 58, 92, 96);
      c.closePath();
      c.fill();

      // Glowing crimson veins on collarbone/shoulders
      c.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(22, 74);
      c.lineTo(31, 68);
      c.moveTo(74, 74);
      c.lineTo(65, 68);
      c.stroke();

      // Ornate sunburst golden chest armor
      const armorG = c.createLinearGradient(18, 58, 78, 86);
      armorG.addColorStop(0, '#fae08c');
      armorG.addColorStop(0.5, '#d49a38');
      armorG.addColorStop(1, '#784814');
      c.fillStyle = armorG;
      c.strokeStyle = '#24140e';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(48, 58);
      c.lineTo(79, 65);
      c.lineTo(70, 74);
      c.lineTo(65, 71);
      c.lineTo(61, 80);
      c.lineTo(54, 74);
      c.lineTo(48, 83);
      c.lineTo(42, 74);
      c.lineTo(35, 80);
      c.lineTo(31, 71);
      c.lineTo(26, 74);
      c.lineTo(17, 65);
      c.closePath();
      c.fill();
      c.stroke();

      // Neck & sculpted slate-blue face
      c.fillStyle = '#6c7c91';
      c.fillRect(42, 54, 12, 12);

      const faceG = c.createLinearGradient(35, 32, 61, 64);
      faceG.addColorStop(0, '#c2d0e0');
      faceG.addColorStop(0.65, '#8fa0b5');
      faceG.addColorStop(1, '#5d6e82');
      c.fillStyle = faceG;
      c.strokeStyle = '#1e1619';
      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(35, 39);
      c.lineTo(48, 29);
      c.lineTo(61, 39);
      c.lineTo(58, 56);
      c.lineTo(48, 65);
      c.lineTo(38, 56);
      c.closePath();
      c.fill();
      c.stroke();

      // Gold diamond forehead crown & glowing crimson gem
      c.fillStyle = '#ecc466';
      c.beginPath();
      c.moveTo(33, 39);
      c.lineTo(48, 29);
      c.lineTo(63, 39);
      c.lineTo(48, 44);
      c.closePath();
      c.fill();
      c.stroke();

      c.fillStyle = '#ef4444';
      c.beginPath();
      c.moveTo(48, 32);
      c.lineTo(51.5, 37);
      c.lineTo(48, 42);
      c.lineTo(44.5, 37);
      c.closePath();
      c.fill();

      // Fierce glowing crimson-orange eyes
      c.fillStyle = '#ff6b1a';
      c.shadowColor = '#ef4444';
      c.shadowBlur = 8;
      c.beginPath();
      c.ellipse(41.5, 47, 3.8, 1.9, 0.18, 0, Math.PI * 2);
      c.ellipse(54.5, 47, 3.8, 1.9, -0.18, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.arc(41.8, 47, 1.1, 0, Math.PI * 2);
      c.arc(54.2, 47, 1.1, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      // Subtle nose & stern jaw shadow
      c.strokeStyle = 'rgba(30, 22, 25, 0.55)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(48, 46);
      c.lineTo(48, 55);
      c.moveTo(43.5, 58.5);
      c.lineTo(52.5, 58.5);
      c.stroke();

      c.restore();
    },

    drawSkillIcon(slot, c, w, h) {
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.scale(w / 56, h / 56);

      const bg = c.createRadialGradient(28, 28, 3, 28, 28, 38);
      if (slot === 'P') {
        bg.addColorStop(0, '#c2410c');
        bg.addColorStop(0.6, '#5c1412');
        bg.addColorStop(1, '#1c070a');
      } else if (slot === 'Q') {
        bg.addColorStop(0, '#b91c1c');
        bg.addColorStop(0.6, '#4c0d14');
        bg.addColorStop(1, '#14060a');
      } else if (slot === 'W') {
        bg.addColorStop(0, '#9a3412');
        bg.addColorStop(0.6, '#431407');
        bg.addColorStop(1, '#150806');
      } else if (slot === 'E') {
        bg.addColorStop(0, '#d97706');
        bg.addColorStop(0.55, '#681e12');
        bg.addColorStop(1, '#1a0709');
      } else {
        bg.addColorStop(0, '#ea580c');
        bg.addColorStop(0.5, '#7f1d1d');
        bg.addColorStop(1, '#16060b');
      }
      c.fillStyle = bg;
      c.fillRect(0, 0, 56, 56);

      if (slot === 'P') {
        // Rising golden phoenix wings emblem (Determination)
        c.fillStyle = 'rgba(253, 224, 71, 0.25)';
        c.beginPath();
        c.arc(28, 28, 21, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#fde68a';
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(28, 28, 19, 0, Math.PI * 2);
        c.stroke();

        const pg = c.createLinearGradient(28, 10, 28, 46);
        pg.addColorStop(0, '#fef9c3');
        pg.addColorStop(0.55, '#fb923c');
        pg.addColorStop(1, '#b91c1c');
        c.fillStyle = pg;
        for (let s = -1; s <= 1; s += 2) {
          c.beginPath();
          c.moveTo(28, 30);
          c.quadraticCurveTo(28 + s * 10, 14, 28 + s * 20, 14);
          c.quadraticCurveTo(28 + s * 16, 26, 28 + s * 13, 35);
          c.quadraticCurveTo(28 + s * 8, 30, 28, 43);
          c.closePath();
          c.fill();
        }
        c.fillStyle = '#fffbeb';
        c.beginPath();
        c.moveTo(28, 11);
        c.lineTo(32, 24);
        c.lineTo(28, 44);
        c.lineTo(24, 24);
        c.closePath();
        c.fill();
      } else if (slot === 'Q') {
        // Sweeping fiery Darkin crescent glaive slash
        const sg = c.createLinearGradient(6, 10, 44, 48);
        sg.addColorStop(0, '#fffbeb');
        sg.addColorStop(0.5, '#fbbf24');
        sg.addColorStop(1, '#ef4444');
        c.fillStyle = sg;
        c.beginPath();
        c.moveTo(10, 8);
        c.quadraticCurveTo(2, 34, 30, 49);
        c.quadraticCurveTo(13, 31, 17, 13);
        c.closePath();
        c.fill();

        // Darkin glaive silhouette cutting through arc
        c.strokeStyle = '#fde68a';
        c.fillStyle = '#7f1d1d';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(46, 10);
        c.lineTo(25, 31);
        c.stroke();
        c.beginPath();
        c.moveTo(18, 26);
        c.quadraticCurveTo(28, 14, 42, 18);
        c.quadraticCurveTo(32, 26, 36, 36);
        c.quadraticCurveTo(22, 34, 18, 26);
        c.closePath();
        c.fill();
        c.stroke();
      } else if (slot === 'W') {
        // Chained barbed spearhead launching diagonally
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 2.6;
        for (let i = 0; i < 4; i++) {
          const x = 10 + i * 7.5;
          const y = 46 - i * 7.5;
          c.save();
          c.translate(x, y);
          c.rotate(-Math.PI / 4);
          c.beginPath();
          c.ellipse(0, 0, 4.5, i % 2 === 0 ? 2.6 : 1.5, 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }
        c.save();
        c.translate(39, 17);
        c.rotate(-Math.PI / 4);
        c.fillStyle = '#fef08a';
        c.strokeStyle = '#991b1b';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(14, 0);
        c.lineTo(-7, -9);
        c.lineTo(-3, 0);
        c.lineTo(-7, 9);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      } else if (slot === 'E') {
        // Swirling golden-crimson cyclone vortex
        c.save();
        c.translate(28, 28);
        c.scale(1, 0.72);
        const colors = ['#7f1d1d', '#dc2626', '#f59e0b', '#fef08a'];
        for (let i = 0; i < 4; i++) {
          c.strokeStyle = colors[i];
          c.lineWidth = 5.5 - i * 1.05;
          c.beginPath();
          c.arc(0, 0, 21 - i * 4.1, i * 0.9, i * 0.9 + Math.PI * 1.55);
          c.stroke();
        }
        c.restore();
      } else {
        // Meteoric plunging silhouette & fiery ground burst
        c.strokeStyle = '#fb923c';
        c.lineWidth = 3.2;
        for (let i = -2; i <= 2; i++) {
          c.beginPath();
          c.moveTo(28 + i * 7, 46);
          c.lineTo(28 + i * 11, 20 + Math.abs(i) * 5);
          c.stroke();
        }
        // Plunging Darkin silhouette
        c.fillStyle = '#190509';
        c.strokeStyle = '#fef08a';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(28, 38);
        c.lineTo(14, 15);
        c.lineTo(24, 24);
        c.lineTo(28, 12);
        c.lineTo(32, 24);
        c.lineTo(42, 15);
        c.closePath();
        c.fill();
        c.stroke();
        // Ground crater glow
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.ellipse(28, 46, 17, 4.5, 0, 0, Math.PI * 2);
        c.fill();
      }

      // Subtle gilded Darkin icon border
      c.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      c.lineWidth = 1.6;
      c.strokeRect(0.8, 0.8, 54.4, 54.4);
      c.restore();
    },

    initChampion(ch) {
      ensureState(ch);
      ch.zaahenDet = 0;
      ch.zaahenDetTimer = 0;
      ch.zaahenReviveCd = 0;
      ch.zaahenReviveTimer = 0;
      ch.zaahenReviveHp = 0;
      ch.zaahenQState = 0;
      ch.zaahenQTimer = 0;
      ch.zaahenQRecastCd = 0;
      ch.zaahenDashTimer = 0;
      ch.zaahenAfterImgCd = 0;
      ch.zaahenRPhase = 0;
      ch.zaahenRTimer = 0;
      ch.zaahenThrustAnim = 0;
      ch.zaahenWingPhase = 0;
      ch.airborneZ = 0;
      ch.aaAnim = 0;
      ch.zaahenFx = [];
    },

    isDashing(ch) {
      ensureState(ch);
      return ch.zaahenDashTimer > 0 || ch.zaahenRPhase > 0;
    },

    isMobilityCast(ch, slot) {
      return slot === 'E' || slot === 'R';
    },

    canRecast(ch, slot) {
      ensureState(ch);
      if (slot === 'Q') {
        return ch.zaahenQState === 2 && ch.zaahenQRecastCd <= 0 && ch.zaahenQTimer > 0;
      }
      return false;
    },

    modifyStats(ch, stats) {
      ensureState(ch);
      if (!stats) return stats;
      const lvl = Math.max(1, num(ch.level, 1));
      stats.ad = num(stats.ad, 60) + ch.zaahenDet * (1.5 + lvl * 0.35);
      if (ch.zaahenDet >= MAX_DET) {
        stats.ad += 14 + lvl * 2.5;
        stats.ls = num(stats.ls, 0) + 0.14;
        stats.ms = num(stats.ms, 210) * 1.1;
      }
      return stats;
    },

    onTakeDamage(ch, attacker, totalDmg, info, api) {
      ensureState(ch);
      if (ch.zaahenRPhase > 0 && Number.isFinite(totalDmg)) {
        const reduced = totalDmg * 0.65;
        ch.hp = Math.min(ch.maxHp, ch.hp + (totalDmg - reduced));
      }
      if (ch.zaahenReviveTimer <= 0 && ch.hp <= 0 && ch.zaahenDet >= MAX_DET && ch.zaahenReviveCd <= 0) {
        ch.hp = 1;
        ch.zaahenReviveTimer = REVIVE_DURATION;
        ch.zaahenReviveHp = Math.floor(ch.maxHp * 0.42);
        ch.zaahenReviveCd = REVIVE_CD;
        ch.zaahenDet = 0;
        ch.zaahenDetTimer = 0;
        cancelMoveOrders(ch);
        if (api) {
          if (api.clearInterruptibleStates) api.clearInterruptibleStates(ch);
          if (api.addFloatText) api.addFloatText(ch.x, ch.y - 54, 'HỒI SINH!', '#fbbf24', 18);
          if (api.spawnParticles) {
            api.spawnParticles(ch.x, ch.y - 16, '#fbbf24', 26, 190, 0.72, 5.5);
            api.spawnParticles(ch.x, ch.y - 16, '#ef4444', 16, 150, 0.65, 4);
          }
          if (api.triggerShake) api.triggerShake(8, 0.25);
        }
      }
    },

    onBasicAttackHit(ch, target, dmg, isCrit, api) {
      ensureState(ch);
      if (!target || target.dead) return;
      addDetermination(ch, 1, api);
      ch.aaAnim = 0.22;
      ch.aaSwingDir = ch.aaSwingDir === 1 ? -1 : 1;

      const lvl = Math.max(1, num(ch.level, 1));
      if (ch.zaahenQState === 1) {
        const bonusDmg = 28 + lvl * 10 + num(ch.ad, 66) * 0.35;
        if (api && api.dealDamage) api.dealDamage(ch, target, bonusDmg, { type: 'phys', isAbility: true });
        if (api && api.healChampion) api.healChampion(ch, 26 + lvl * 9 + ch.maxHp * 0.04);
        ch.zaahenQState = 2;
        ch.zaahenQTimer = Q_RECAST_WINDOW;
        ch.zaahenQRecastCd = 0.25;
        addDetermination(ch, 1, api);
        pushSlash(ch, api, 'zaahenGlaive', { mode: 'q1a', crit: true, r: 130, swingDir: 1, life: 0.28, maxLife: 0.28 });
        pushSlash(ch, api, 'zaahenGlaive', { mode: 'q1b', crit: true, r: 118, swingDir: -1, life: 0.34, maxLife: 0.34 });
        if (api && api.spawnParticles) {
          api.spawnParticles(target.x, target.y - 18, '#fbbf24', 12, 160, 0.4, 3.5);
          api.spawnParticles(target.x, target.y - 18, '#ef4444', 10, 140, 0.45, 3.5);
        }
      } else if (ch.zaahenQState === 3) {
        const bonusDmg = 40 + lvl * 14 + num(ch.ad, 66) * 0.45;
        if (api && api.dealDamage) api.dealDamage(ch, target, bonusDmg, { type: 'phys', isAbility: true });
        target.knockup = Math.max(num(target.knockup, 0), 0.75);
        target.stun = Math.max(num(target.stun, 0), 0.75);
        ch.zaahenQState = 0;
        ch.zaahenQTimer = 0;
        addDetermination(ch, 1, api);
        pushSlash(ch, api, 'zaahenGlaive', { mode: 'q2', crit: true, r: 146, life: 0.36, maxLife: 0.36 });
        pushSlash(ch, api, 'zaahenQ2Crack', { x: target.x, y: target.y, r: 62, life: 0.52, maxLife: 0.52 });
        if (api) {
          if (api.spawnParticles) {
            api.spawnParticles(target.x, target.y - 12, '#fb923c', 18, 210, 0.52, 4.2);
            api.spawnParticles(target.x, target.y - 12, '#ef4444', 14, 175, 0.55, 3.8);
          }
          if (api.addFloatText) api.addFloatText(target.x, target.y - 44, 'HẤT TUNG!', '#fbbf24', 14);
          if (api.triggerShake) api.triggerShake(6, 0.16);
        }
      } else {
        pushSlash(ch, api, 'zaahenGlaive', { mode: 'aa', crit: !!isCrit, r: 116, swingDir: ch.aaSwingDir });
      }
    },

    castAbility(ch, slot, tx, ty, api) {
      ensureState(ch);
      if (ch.zaahenReviveTimer > 0) return false;

      if (slot === 'Q') {
        if (ch.zaahenQState === 2 && ch.zaahenQRecastCd <= 0) {
          ch.zaahenQState = 3;
          ch.zaahenQTimer = Q_RECAST_WINDOW;
          ch.cds.Q = num(ch.cds.Q, 7.5);
          if (api && api.addFloatText) api.addFloatText(ch.x, ch.y - 46, 'Q2: HẤT TUNG!', '#ef4444', 13);
          if (api && api.spawnParticles) api.spawnParticles(ch.x, ch.y - 24, '#ef4444', 10, 120, 0.35, 3.2);
          return true;
        }
        if (ch.zaahenQState === 0 && num(ch.mana, 0) >= 35 && num(ch.cds.Q, 0) <= 0) {
          ch.mana -= 35;
          ch.zaahenQState = 1;
          ch.zaahenQTimer = Q_RECAST_WINDOW;
          ch.cds.Q = 7.5;
          ch.attackCd = 0;
          if (api && api.spawnParticles) api.spawnParticles(ch.x, ch.y - 24, '#fbbf24', 9, 110, 0.32, 3);
          return true;
        }
        return false;
      }

      if (slot === 'W') {
        if (num(ch.mana, 0) < 50 || num(ch.cds.W, 0) > 0) return false;
        ch.mana -= 50;
        ch.cds.W = 11.0;
        const ang = getAimAngle(ch, tx, ty);
        ch.facing = ang;
        ch.zaahenThrustAnim = 0.3;

        const range = 290;
        const ex = ch.x + Math.cos(ang) * range;
        const ey = ch.y + Math.sin(ang) * range;
        ch.zaahenFx.push({ type: 'w_thrust', x: ch.x, y: ch.y, ex: ex, ey: ey, ang: ang, life: 0.38, maxLife: 0.38 });

        const enemies = api && api.getEnemyUnits ? api.getEnemyUnits(ch) : [];
        const lvl = Math.max(1, num(ch.level, 1));
        const dmg = 68 + lvl * 22 + num(ch.ad, 66) * 0.7;

        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e || e.dead) continue;
          const d = api && api.pointToSegDist ? api.pointToSegDist(e.x, e.y, ch.x, ch.y, ex, ey) : 999;
          if (d <= num(e.radius, 20) + 28) {
            const oldX = e.x;
            const oldY = e.y;
            if (api.dealDamage) api.dealDamage(ch, e, dmg, { type: 'phys', isAbility: true });
            addDetermination(ch, 1, api);
            const pullDist = Math.min(130, Math.max(0, distSafe(ch.x, ch.y, e.x, e.y, api) - 65));
            const pPos = clampArena(e.x - Math.cos(ang) * pullDist, e.y - Math.sin(ang) * pullDist, api);
            e.x = pPos.x;
            e.y = pPos.y;
            if (api.resolveArenaCollisions) api.resolveArenaCollisions(e, true);
            ch.zaahenFx.push({ type: 'w_pull', sx: oldX, sy: oldY, ex: e.x, ey: e.y, life: 0.28, maxLife: 0.28 });
            if (api.spawnParticles) api.spawnParticles(e.x, e.y - 16, '#fbbf24', 10, 145, 0.38, 3.2);
          }
        }
        return true;
      }

      if (slot === 'E') {
        if (num(ch.mana, 0) < 45 || num(ch.cds.E, 0) > 0) return false;
        ch.mana -= 45;
        ch.cds.E = 8.5;
        const ang = getAimAngle(ch, tx, ty);
        ch.facing = ang;
        const dest = clampArena(ch.x + Math.cos(ang) * 200, ch.y + Math.sin(ang) * 200, api);
        ch.zaahenDashStartX = ch.x;
        ch.zaahenDashStartY = ch.y;
        ch.zaahenDashEndX = dest.x;
        ch.zaahenDashEndY = dest.y;
        ch.zaahenDashDur = 0.22;
        ch.zaahenDashTimer = 0.22;
        ch.zaahenAfterImgCd = 0;
        cancelMoveOrders(ch);
        if (api && api.spawnParticles) api.spawnParticles(ch.x, ch.y - 18, '#fbbf24', 10, 120, 0.3, 3.2);
        return true;
      }

      if (slot === 'R') {
        if (num(ch.mana, 0) < 100 || num(ch.cds.R, 0) > 0) return false;
        ch.mana -= 100;
        ch.cds.R = 52.0;
        const ang = getAimAngle(ch, tx, ty);
        ch.facing = ang;
        const rawDist = distSafe(ch.x, ch.y, tx, ty, api);
        const leapDist = Math.min(260, Math.max(60, rawDist));
        const dest = clampArena(ch.x + Math.cos(ang) * leapDist, ch.y + Math.sin(ang) * leapDist, api);
        ch.zaahenRStartX = ch.x;
        ch.zaahenRStartY = ch.y;
        ch.zaahenREndX = dest.x;
        ch.zaahenREndY = dest.y;
        ch.zaahenRDur = 0.62;
        ch.zaahenRTimer = 0.62;
        ch.zaahenRPhase = 1;
        cancelMoveOrders(ch);
        if (api && api.addFloatText) api.addFloatText(ch.x, ch.y - 52, 'PHÁN QUYẾT!', '#ef4444', 15);
        if (api && api.spawnParticles) api.spawnParticles(ch.x, ch.y - 14, '#fb923c', 16, 170, 0.45, 3.8);
        return true;
      }

      return null;
    },

    updateChampion(ch, dt, api) {
      ensureState(ch);
      const step = Math.min(0.1, num(dt, 0.016));
      ch.zaahenWingPhase += step * (ch.zaahenDet >= MAX_DET ? 5.8 : 3.2);

      if (ch.zaahenReviveCd > 0) ch.zaahenReviveCd = Math.max(0, ch.zaahenReviveCd - step);
      if (ch.zaahenThrustAnim > 0) ch.zaahenThrustAnim = Math.max(0, ch.zaahenThrustAnim - step);
      if (ch.zaahenQRecastCd > 0) ch.zaahenQRecastCd = Math.max(0, ch.zaahenQRecastCd - step);
      if (ch.zaahenAfterImgCd > 0) ch.zaahenAfterImgCd = Math.max(0, ch.zaahenAfterImgCd - step);

      if (ch.zaahenQTimer > 0) {
        ch.zaahenQTimer = Math.max(0, ch.zaahenQTimer - step);
        if (ch.zaahenQTimer <= 0) ch.zaahenQState = 0;
      }

      if (ch.zaahenDetTimer > 0) {
        ch.zaahenDetTimer = Math.max(0, ch.zaahenDetTimer - step);
        if (ch.zaahenDetTimer <= 0 && ch.zaahenDet > 0) {
          ch.zaahenDet = Math.max(0, ch.zaahenDet - 1);
          ch.zaahenDetTimer = ch.zaahenDet > 0 ? 1.0 : 0;
        }
      }

      if (ch.zaahenReviveTimer > 0) {
        ch.zaahenReviveTimer = Math.max(0, ch.zaahenReviveTimer - step);
        ch.hp = 1;
        if (ch.zaahenReviveTimer <= 0) {
          ch.hp = Math.min(ch.maxHp, Math.max(1, ch.zaahenReviveHp));
          pushSlash(ch, api, 'zaahenReviveBurst', { r: 145, life: 0.56, maxLife: 0.56, mode: 'revive' });
          if (api) {
            if (api.spawnParticles) {
              api.spawnParticles(ch.x, ch.y - 16, '#fde68a', 26, 210, 0.65, 5);
              api.spawnParticles(ch.x, ch.y - 16, '#ef4444', 18, 170, 0.6, 4);
            }
            if (api.triggerShake) api.triggerShake(7, 0.2);
          }
        }
      }

      if (ch.zaahenDashTimer > 0) {
        ch.zaahenDashTimer = Math.max(0, ch.zaahenDashTimer - step);
        const t = 1 - ch.zaahenDashTimer / Math.max(0.001, ch.zaahenDashDur);
        const p = clampArena(
          lerpSafe(ch.zaahenDashStartX, ch.zaahenDashEndX, t, api),
          lerpSafe(ch.zaahenDashStartY, ch.zaahenDashEndY, t, api),
          api
        );
        if (ch.zaahenAfterImgCd <= 0 && ch.zaahenFx.length < 32) {
          ch.zaahenFx.push({
            type: 'e_afterimage',
            x: ch.x,
            y: ch.y,
            flip: Math.cos(num(ch.facing, 0)) < 0 ? -1 : 1,
            life: 0.26,
            maxLife: 0.26
          });
          ch.zaahenAfterImgCd = 0.042;
        }
        ch.x = p.x;
        ch.y = p.y;
        if (api && api.resolveArenaCollisions) api.resolveArenaCollisions(ch, true);

        if (ch.zaahenDashTimer <= 0) {
          pushSlash(ch, api, 'zaahenESpin', { r: 128, life: 0.36, maxLife: 0.36 });
          if (api && api.spawnParticles) {
            api.spawnParticles(ch.x, ch.y - 14, '#fbbf24', 14, 195, 0.38, 3.6);
            api.spawnParticles(ch.x, ch.y - 14, '#dc2626', 10, 165, 0.42, 3.2);
          }
          const enemies = api && api.getEnemyUnits ? api.getEnemyUnits(ch) : [];
          const lvl = Math.max(1, num(ch.level, 1));
          const dmg = 64 + lvl * 20 + num(ch.ad, 66) * 0.65;
          for (let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            if (!e || e.dead) continue;
            if (distSafe(ch.x, ch.y, e.x, e.y, api) <= 125 + num(e.radius, 20)) {
              if (api.dealDamage) api.dealDamage(ch, e, dmg, { type: 'phys', isAbility: true });
              addDetermination(ch, 1, api);
            }
          }
        }
      }

      if (ch.zaahenRPhase > 0) {
        ch.zaahenRTimer = Math.max(0, ch.zaahenRTimer - step);
        const t = 1 - ch.zaahenRTimer / Math.max(0.001, ch.zaahenRDur);
        ch.airborneZ = Math.sin(t * Math.PI) * 82;
        const p = clampArena(
          lerpSafe(ch.zaahenRStartX, ch.zaahenREndX, t, api),
          lerpSafe(ch.zaahenRStartY, ch.zaahenREndY, t, api),
          api
        );
        ch.x = p.x;
        ch.y = p.y;
        if (api && api.resolveArenaCollisions) api.resolveArenaCollisions(ch, true);

        if (ch.zaahenRTimer <= 0) {
          ch.zaahenRPhase = 0;
          ch.airborneZ = 0;
          pushSlash(ch, api, 'zaahenRSlam', { r: 178, life: 0.62, maxLife: 0.62, seed: Math.random() * 100 });
          if (api && api.spawnParticles) {
            api.spawnParticles(ch.x, ch.y - 8, '#ef4444', 24, 240, 0.56, 4.5);
            api.spawnParticles(ch.x, ch.y - 8, '#fbbf24', 20, 190, 0.5, 4);
            api.spawnParticles(ch.x, ch.y - 6, '#3f1d1d', 14, 150, 0.6, 5);
          }
          const enemies = api && api.getEnemyUnits ? api.getEnemyUnits(ch) : [];
          const lvl = Math.max(1, num(ch.level, 1));
          const dmg = 160 + lvl * 75 + num(ch.ad, 66) * 1.15;
          let totalHealed = 0;
          for (let i = 0; i < enemies.length; i++) {
            const e = enemies[i];
            if (!e || e.dead) continue;
            if (distSafe(ch.x, ch.y, e.x, e.y, api) <= 175 + num(e.radius, 20)) {
              if (api.dealDamage) api.dealDamage(ch, e, dmg, { type: 'phys', isAbility: true });
              addDetermination(ch, 2, api);
              totalHealed += dmg * 0.28;
            }
          }
          if (totalHealed > 0 && api && api.healChampion) api.healChampion(ch, totalHealed);
          if (api && api.triggerShake) api.triggerShake(11, 0.3);
        }
      } else {
        ch.airborneZ = 0;
      }

      for (let i = ch.zaahenFx.length - 1; i >= 0; i--) {
        ch.zaahenFx[i].life -= step;
        if (ch.zaahenFx[i].life <= 0) ch.zaahenFx.splice(i, 1);
      }
    },

    onInterrupt(ch) {
      ensureState(ch);
      if (ch.zaahenRPhase === 0) ch.zaahenDashTimer = 0;
    },

    onDeath(ch) {
      ensureState(ch);
      ch.zaahenDashTimer = 0;
      ch.zaahenRPhase = 0;
      ch.airborneZ = 0;
      ch.zaahenQState = 0;
      ch.zaahenQTimer = 0;
      ch.zaahenReviveTimer = 0;
      ch.zaahenFx = [];
    },

    onRespawn(ch) {
      ensureState(ch);
      ch.zaahenDet = 0;
      ch.zaahenDetTimer = 0;
      ch.zaahenQState = 0;
      ch.zaahenQTimer = 0;
      ch.zaahenReviveTimer = 0;
      ch.airborneZ = 0;
      ch.zaahenFx = [];
    },

    getHudState(ch) {
      ensureState(ch);
      return {
        stacks: { P: ch.zaahenDet },
        glows: { P: ch.zaahenDet >= MAX_DET, Q: ch.zaahenQState > 0 },
        disabled: { R: ch.zaahenReviveTimer > 0 }
      };
    },

    getScale: ch => (ch.zaahenDet >= MAX_DET ? 1.08 : 1.0),

    draw(c, ch, api) {
      ensureState(ch);
      const now = performance.now();
      const t = now * 0.001;
      const detRatio = clampSafe(ch.zaahenDet / MAX_DET, 0, 1, api);
      const isMax = ch.zaahenDet >= MAX_DET;
      const isReviving = ch.zaahenReviveTimer > 0;
      const rProgress = ch.zaahenRPhase > 0
        ? clampSafe(1 - ch.zaahenRTimer / Math.max(0.001, ch.zaahenRDur), 0, 1, api)
        : 0;
      const diving = ch.zaahenRPhase > 0 && rProgress > 0.56;

      c.save();
      c.translate(ch.x, ch.y);
      if (api && api.drawCommonGroundRings) api.drawCommonGroundRings(c, ch);

      // R landing telegraph eclipse circle on ground
      if (ch.zaahenRPhase > 0) {
        const tx = ch.zaahenREndX - ch.x;
        const ty = ch.zaahenREndY - ch.y;
        c.save();
        c.translate(tx, ty);
        const pulse = 0.55 + rProgress * 0.45;
        const rad = 175;
        const tg = c.createRadialGradient(0, 0, 12, 0, 0, rad);
        tg.addColorStop(0, `rgba(251, 146, 60, ${0.28 * pulse})`);
        tg.addColorStop(0.65, `rgba(185, 28, 28, ${0.22 * pulse})`);
        tg.addColorStop(1, 'rgba(127, 29, 29, 0)');
        c.fillStyle = tg;
        c.beginPath();
        c.arc(0, 0, rad, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = `rgba(239, 68, 68, ${0.72 * pulse})`;
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(0, 0, rad, 0, Math.PI * 2);
        c.stroke();

        // Converging lock-in ring
        c.strokeStyle = `rgba(253, 224, 71, ${0.85 * pulse})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, Math.max(10, rad * (1 - rProgress * 0.88)), 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }

      // World-space FX: E afterimages, W chained spear & pull trails
      for (let i = 0; i < ch.zaahenFx.length; i++) {
        const fx = ch.zaahenFx[i];
        const a = Math.max(0, fx.life / Math.max(0.001, fx.maxLife));
        if (fx.type === 'e_afterimage') {
          c.save();
          c.translate(fx.x - ch.x, fx.y - ch.y);
          c.scale(num(fx.flip, 1), 1);
          c.globalAlpha = a * 0.48;
          c.fillStyle = '#fbbf24';
          c.beginPath();
          c.ellipse(0, -28, 16, 22, 0.15, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#ef4444';
          c.beginPath();
          c.moveTo(-4, -32);
          c.lineTo(-42, -16);
          c.lineTo(-22, -4);
          c.closePath();
          c.fill();
          c.restore();
        } else if (fx.type === 'w_pull') {
          c.save();
          c.strokeStyle = `rgba(251, 191, 36, ${a * 0.78})`;
          c.lineWidth = 4 * a;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(fx.sx - ch.x, fx.sy - ch.y - 16);
          c.lineTo(fx.ex - ch.x, fx.ey - ch.y - 16);
          c.stroke();
          c.restore();
        } else if (fx.type === 'w_thrust') {
          drawWChainSpear(c, ch, fx);
        }
      }

      const sc = api && api.getChampScale ? api.getChampScale(ch) : 1;
      const airZ = num(ch.airborneZ, 0);
      const shScale = clampSafe(1 - airZ / 135, 0.4, 1, api) * sc;

      // Ground shadow
      c.fillStyle = 'rgba(0,0,0,0.5)';
      c.beginPath();
      c.ellipse(0, 7, 27 * shScale, 12.5 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      // Empowered / Revive aura
      if (isMax || isReviving) {
        const rg = c.createRadialGradient(0, -24 - airZ, 6, 0, -24 - airZ, 58);
        rg.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
        rg.addColorStop(0.55, 'rgba(220, 38, 38, 0.28)');
        rg.addColorStop(1, 'rgba(220, 38, 38, 0)');
        c.fillStyle = rg;
        c.beginPath();
        c.arc(0, -24 - airZ, 58, 0, Math.PI * 2);
        c.fill();
      }

      if (isReviving) {
        const revProg = 1 - ch.zaahenReviveTimer / REVIVE_DURATION;
        drawPhoenixReviveAura(c, t, revProg);
      }

      c.translate(0, -airZ);
      const flip = Math.cos(num(ch.facing, 0)) < 0 ? -1 : 1;
      const bob = Math.sin(num(ch.walkCycle, 0)) * 2.1;
      const stride = Math.sin(num(ch.walkCycle, 0)) * 6.4;
      const wave = Math.sin(now * 0.0085) * 4.4;
      const flap = Math.sin(ch.zaahenWingPhase);
      const flash = num(ch.hurtFlash, 0) > 0;
      const wingOpen = isMax ? 0.62 : (ch.zaahenRPhase > 0 ? 0.85 : (ch.zaahenDashTimer > 0 ? 0.5 : 0.18));

      c.scale(flip * sc, sc);
      if (diving) {
        c.rotate(0.28 * clampSafe((rProgress - 0.56) / 0.44, 0, 1, api));
      }

      // Vertical wind streaks when plunging during R
      if (diving && !flash) {
        c.strokeStyle = 'rgba(253, 186, 116, 0.6)';
        c.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
          c.beginPath();
          c.moveTo(i * 18, -72);
          c.lineTo(i * 18 - 6, -34);
          c.stroke();
        }
      }

      // Eclipse Halo + floating rune ring
      if (!flash) {
        drawEclipseHalo(c, -3, -44 + bob, 22 + detRatio * 5.5, t, 0.6 + detRatio * 0.4, detRatio);
      }

      // Orbital mini chained spearheads at max Determination
      if (isMax) {
        drawOrbitalChainSpears(c, t, flash);
      }

      // 1. Back Darkin wing
      drawDarkinWingSide(c, -1, flap, wingOpen, flash, t, diving);

      // 2. Flowing silver-white hair mane with red tips
      drawHairMane(c, -2, -42 + bob, wave, flash);

      // 3. Tattered deep indigo waist loincloth
      c.fillStyle = flash ? '#ffffff' : '#252d5c';
      c.strokeStyle = '#d4a64a';
      c.lineWidth = 1.15;
      c.beginPath();
      c.moveTo(-5, -21 + bob);
      c.quadraticCurveTo(-24, -14 + wave * 0.65, -40, -1 + wave);
      c.lineTo(-31, 1 + wave * 0.7);
      c.lineTo(-36, 6 + wave * 0.8);
      c.quadraticCurveTo(-18, 2 + wave * 0.5, -2, -10 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // 4. Back leg (armored dark greave + clawed foot)
      c.fillStyle = flash ? '#ffffff' : '#3d4a5c';
      c.beginPath();
      c.ellipse(-8 - stride * 0.45, -8, 6.2, 10.5, 0.25, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = flash ? '#ffffff' : '#734a1b';
      c.beginPath();
      c.moveTo(-14 - stride * 0.45, 0);
      c.lineTo(-4 - stride * 0.45, -1);
      c.lineTo(-3 - stride * 0.45, 6);
      c.lineTo(-15 - stride * 0.45, 6.5);
      c.closePath();
      c.fill();

      // 5. Front leg (muscular slate-grey + bronze shin guard)
      c.fillStyle = flash ? '#ffffff' : '#6e8096';
      c.beginPath();
      c.ellipse(7 + stride * 0.45, -7, 6.8, 11, -0.25, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = flash ? '#ffffff' : '#b87f2c';
      c.beginPath();
      c.moveTo(2 + stride * 0.45, -2);
      c.lineTo(13 + stride * 0.45, 0);
      c.lineTo(14 + stride * 0.45, 6.5);
      c.lineTo(2 + stride * 0.45, 6.5);
      c.closePath();
      c.fill();

      // Front loincloth sash
      if (!flash) {
        c.fillStyle = '#1e254c';
        c.strokeStyle = '#c89236';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(-6, -15 + bob);
        c.lineTo(9, -15 + bob);
        c.lineTo(7, -1 + bob * 0.5);
        c.lineTo(2, -5 + bob * 0.5);
        c.lineTo(-4, 0 + bob * 0.5);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // 6. Muscular torso + glowing red veins + Sunburst gold armor
      const torsoGrad = c.createLinearGradient(-13, -39 + bob, 14, -12 + bob);
      torsoGrad.addColorStop(0, '#c0cee0');
      torsoGrad.addColorStop(0.55, '#8698ae');
      torsoGrad.addColorStop(1, '#495a6e');
      c.fillStyle = flash ? '#ffffff' : torsoGrad;
      c.strokeStyle = '#201618';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-13.5, -38 + bob);
      c.lineTo(14, -36 + bob);
      c.lineTo(9.5, -13 + bob);
      c.lineTo(-9, -13 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      if (!flash) {
        // Subtle glowing crimson Darkin veins
        c.strokeStyle = `rgba(239, 68, 68, ${0.35 + detRatio * 0.45})`;
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(-9, -31 + bob);
        c.lineTo(-4, -25 + bob);
        c.moveTo(8, -28 + bob);
        c.lineTo(3, -22 + bob);
        c.stroke();

        // Sunburst golden chestplate (signature crest from splash art)
        const armorGrad = c.createLinearGradient(-13, -38 + bob, 13, -17 + bob);
        armorGrad.addColorStop(0, '#fae08c');
        armorGrad.addColorStop(0.55, '#d49a38');
        armorGrad.addColorStop(1, '#754614');
        c.fillStyle = armorGrad;
        c.strokeStyle = '#26140c';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-13, -37 + bob);
        c.lineTo(13.5, -35 + bob);
        c.lineTo(9, -28 + bob);
        c.lineTo(11, -24 + bob);
        c.lineTo(5, -26 + bob);
        c.lineTo(4, -21 + bob);
        c.lineTo(-2, -25 + bob);
        c.lineTo(-6, -21 + bob);
        c.lineTo(-10, -27 + bob);
        c.closePath();
        c.fill();
        c.stroke();

        // Golden waist belt & V-shaped buckle
        c.beginPath();
        c.moveTo(-10, -17 + bob);
        c.lineTo(10, -16 + bob);
        c.lineTo(6, -11 + bob);
        c.lineTo(0, -13 + bob);
        c.lineTo(-7, -11 + bob);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // 7. Head, forehead circlet, glowing eyes & twin curved horns
      drawDarkinHorn(c, -4, -44 + bob, -0.38, 28, flash);

      c.fillStyle = flash ? '#ffffff' : '#b7c6d8';
      c.strokeStyle = '#1f1618';
      c.lineWidth = 1.25;
      c.beginPath();
      c.ellipse(2, -44 + bob, 9.2, 10.6, 0.08, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      if (!flash) {
        c.fillStyle = '#ecc466';
        c.beginPath();
        c.moveTo(-5, -50 + bob);
        c.lineTo(10.5, -48 + bob);
        c.lineTo(4.5, -42.5 + bob);
        c.closePath();
        c.fill();

        c.fillStyle = '#ef4444';
        c.beginPath();
        c.moveTo(2.5, -50.5 + bob);
        c.lineTo(4.6, -47 + bob);
        c.lineTo(2.5, -44 + bob);
        c.lineTo(0.4, -47 + bob);
        c.closePath();
        c.fill();

        c.fillStyle = '#ff6b1a';
        c.shadowColor = '#ef4444';
        c.shadowBlur = 7;
        c.beginPath();
        c.ellipse(8.2, -43.5 + bob, 2.5, 1.5, -0.1, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(8.5, -43.5 + bob, 0.85, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }

      drawDarkinHorn(c, 1, -43 + bob, -0.14, 26, flash);

      // 8. Front Darkin wing
      drawDarkinWingSide(c, 1, -flap, wingOpen, flash, t, diving);

      // 9. Gauntleted arm & Darkin Crescent Glaive
      const thrustOff = ch.zaahenThrustAnim > 0
        ? Math.sin((ch.zaahenThrustAnim / 0.3) * Math.PI) * 34
        : 0;
      const swing = ch.aaAnim > 0
        ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.55 * ch.aaSwingDir
        : 0;

      c.save();
      c.translate(5 + thrustOff, -25 + bob);
      c.rotate((diving ? 1.15 : -0.26) + swing);

      const gMode = ch.zaahenQState >= 2
        ? 'q2'
        : (ch.zaahenQState === 1 ? 'q1' : (isMax ? 'max' : 'normal'));
      drawDarkinGlaive(c, gMode, t);

      // Forearm & gold-trimmed rune gauntlet
      c.fillStyle = flash ? '#ffffff' : '#9eb0c4';
      c.strokeStyle = '#201618';
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(-2, 0, 7.6, 4.9, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      if (!flash) {
        c.fillStyle = '#cf9638';
        c.fillRect(-5.5, -4.5, 5.5, 9);
        c.fillStyle = '#ef4444';
        c.fillRect(-3.6, -1.6, 2.2, 3.2);
      }
      c.restore();

      c.restore();
    },

    slashFx: {
      zaahenGlaive(ctx, s, a) {
        ctx.save();
        const mode = s.mode || (s.crit ? 'q1a' : 'aa');
        const p = 1 - Math.max(0, Math.min(1, a));
        const r = num(s.r, 118) * (0.72 + p * 0.32);
        const dir = num(s.swingDir, 1);

        ctx.translate(num(s.x, 0), num(s.y, 0) - 20);
        ctx.rotate(num(s.angle, 0));
        ctx.scale(1, dir);

        const isQ2 = mode === 'q2';
        const isQ1 = mode === 'q1a' || mode === 'q1b';
        const span = isQ2 ? 2.45 : (isQ1 ? 2.2 : 1.9);
        const startA = -span * 0.56 + p * 0.35;
        const endA = span * 0.52 + p * 0.12;
        const thick = (isQ2 ? 26 : (isQ1 ? 20 : 14)) * a;

        // Outer crimson flame wake
        ctx.strokeStyle = isQ2
          ? `rgba(220, 38, 38, ${a * 0.85})`
          : `rgba(185, 28, 28, ${a * (isQ1 ? 0.78 : 0.52)})`;
        ctx.lineWidth = Math.max(1, thick * 1.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, r * 0.94), startA, endA);
        ctx.stroke();

        // Mid molten gold crescent
        ctx.shadowColor = isQ2 ? '#ef4444' : '#f59e0b';
        ctx.shadowBlur = isQ2 ? 20 : 12;
        ctx.strokeStyle = `rgba(251, 191, 36, ${a * 0.95})`;
        ctx.lineWidth = Math.max(1, thick * 0.72);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, r), startA + 0.08, endA);
        ctx.stroke();

        // Bright white-gold leading edge
        ctx.strokeStyle = `rgba(255, 251, 235, ${a})`;
        ctx.lineWidth = Math.max(0.8, thick * 0.28);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(2, r * 1.04), startA + 0.2, endA);
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.restore();
      },

      zaahenQ2Crack(ctx, s, a) {
        ctx.save();
        ctx.translate(num(s.x, 0), num(s.y, 0) - 4);
        const seed = num(s.seed, 2.3);
        const r = num(s.r, 62);
        ctx.scale(1, 0.55);

        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
        g.addColorStop(0, `rgba(253, 224, 71, ${0.6 * a})`);
        g.addColorStop(0.55, `rgba(220, 38, 38, ${0.42 * a})`);
        g.addColorStop(1, 'rgba(69, 10, 10, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI * 2 * i) / 6 + hashDet(seed + i) * 0.5;
          const len = r * (0.65 + hashDet(seed + i * 3) * 0.48);
          ctx.strokeStyle = `rgba(254, 240, 138, ${a})`;
          ctx.lineWidth = 2.6 * a;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang + 0.1) * len * 0.5, Math.sin(ang + 0.1) * len * 0.5);
          ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
          ctx.stroke();
        }
        ctx.restore();
      },

      zaahenESpin(ctx, s, a) {
        ctx.save();
        const p = 1 - Math.max(0, Math.min(1, a));
        const r = num(s.r, 128) * (0.86 + p * 0.24);
        ctx.translate(num(s.x, 0), num(s.y, 0) - 14);
        ctx.scale(1, 0.78);

        // Dark crimson vortex haze
        const vg = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.15);
        vg.addColorStop(0, `rgba(251, 146, 60, ${0.15 * a})`);
        vg.addColorStop(0.6, `rgba(185, 28, 28, ${0.32 * a})`);
        vg.addColorStop(1, 'rgba(69, 10, 10, 0)');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        const spinBase = p * 4.4;
        const layers = [
          { rad: r * 1.02, width: 15, col: `rgba(185, 28, 28, ${a * 0.8})`, span: Math.PI * 1.45, off: 0 },
          { rad: r * 0.94, width: 10, col: `rgba(249, 115, 22, ${a * 0.9})`, span: Math.PI * 1.28, off: 1.5 },
          { rad: r * 0.85, width: 6.5, col: `rgba(251, 191, 36, ${a})`, span: Math.PI * 1.1, off: 3.1 },
          { rad: r * 0.72, width: 3.2, col: `rgba(255, 251, 235, ${a})`, span: Math.PI * 0.95, off: 4.5 }
        ];

        ctx.lineCap = 'round';
        for (let i = 0; i < layers.length; i++) {
          const ly = layers[i];
          ctx.strokeStyle = ly.col;
          ctx.lineWidth = Math.max(1, ly.width * a);
          if (i >= 2) {
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 16;
          }
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(2, ly.rad), spinBase + ly.off, spinBase + ly.off + ly.span);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Tangential spark dots flying off cyclone
        ctx.fillStyle = `rgba(254, 240, 138, ${a})`;
        for (let i = 0; i < 8; i++) {
          const sa = spinBase + (Math.PI * 2 * i) / 8;
          const sr = r * (0.85 + (i % 2) * 0.22);
          ctx.beginPath();
          ctx.arc(Math.cos(sa) * sr, Math.sin(sa) * sr, 2.2 * a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },

      zaahenRSlam(ctx, s, a) {
        ctx.save();
        const p = 1 - Math.max(0, Math.min(1, a));
        const seed = num(s.seed, 7.1);
        const r = num(s.r, 178) * (0.84 + p * 0.26);
        const cx = num(s.x, 0);
        const cy = num(s.y, 0) - 8;

        // Crater magma glow
        const grad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r * 1.12);
        grad.addColorStop(0, `rgba(254, 249, 195, ${0.55 * a})`);
        grad.addColorStop(0.32, `rgba(249, 115, 22, ${0.42 * a})`);
        grad.addColorStop(0.68, `rgba(185, 28, 28, ${0.32 * a})`);
        grad.addColorStop(1, 'rgba(69, 10, 10, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.12, 0, Math.PI * 2);
        ctx.fill();

        // Twin expanding eclipse shockwave rings
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 24;
        ctx.strokeStyle = `rgba(251, 191, 36, ${a})`;
        ctx.lineWidth = Math.max(1, 12 * a);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, r), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(239, 68, 68, ${a * 0.78})`;
        ctx.lineWidth = Math.max(1, 6 * a);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, r * (0.62 + p * 0.48)), 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Jagged deterministic magma fissures
        const cracks = 9;
        for (let i = 0; i < cracks; i++) {
          const ang = (Math.PI * 2 * i) / cracks + (hashDet(seed + i) - 0.5) * 0.4;
          const len = r * (0.68 + hashDet(seed + i * 7) * 0.52);
          const midA = ang + (hashDet(seed + i * 13) - 0.5) * 0.3;
          const x1 = cx + Math.cos(ang) * r * 0.12;
          const y1 = cy + Math.sin(ang) * r * 0.12;
          const x2 = cx + Math.cos(midA) * len * 0.56;
          const y2 = cy + Math.sin(midA) * len * 0.56;
          const x3 = cx + Math.cos(ang) * len;
          const y3 = cy + Math.sin(ang) * len;

          ctx.strokeStyle = `rgba(28, 7, 9, ${a * 0.9})`;
          ctx.lineWidth = Math.max(1, 6 * a);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.stroke();

          ctx.strokeStyle = `rgba(253, 224, 71, ${a})`;
          ctx.lineWidth = Math.max(0.8, 2.2 * a);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.stroke();
        }

        // Erupting fiery sky pillars on initial impact
        if (a > 0.35) {
          const fa = (a - 0.35) / 0.65;
          for (let i = -2; i <= 2; i++) {
            const px = cx + i * 26;
            const h = (82 + Math.abs(i) * -12) * fa;
            const fg = ctx.createLinearGradient(px, cy, px, cy - h);
            fg.addColorStop(0, `rgba(255, 251, 235, ${fa * 0.85})`);
            fg.addColorStop(0.45, `rgba(249, 115, 22, ${fa * 0.72})`);
            fg.addColorStop(1, 'rgba(185, 28, 28, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.moveTo(px - 10 * fa, cy);
            ctx.lineTo(px + i * 10, cy - h);
            ctx.lineTo(px + 10 * fa, cy);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Flying shattered earth debris chunks
        for (let i = 0; i < 12; i++) {
          const ang = (Math.PI * 2 * i) / 12 + hashDet(seed + i * 5) * 0.3;
          const spd = 0.45 + hashDet(seed + i * 11) * 0.85;
          const rx = cx + Math.cos(ang) * r * spd * p * 1.15;
          const ry = cy + Math.sin(ang) * r * spd * p * 0.85 - Math.sin(p * Math.PI) * (32 + (i % 3) * 18);
          const sz = (3.5 + (i % 3) * 2.2) * (1 - p * 0.45);
          ctx.fillStyle = i % 3 === 0 ? `rgba(251, 146, 60, ${a})` : `rgba(45, 24, 22, ${a})`;
          ctx.fillRect(rx - sz * 0.5, ry - sz * 0.5, sz, sz);
        }

        ctx.restore();
      },

      zaahenReviveBurst(ctx, s, a) {
        ctx.save();
        const p = 1 - Math.max(0, Math.min(1, a));
        const r = num(s.r, 120) * (0.45 + p * 0.72);
        const cx = num(s.x, 0);
        const cy = num(s.y, 0) - 18;
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`;
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 18;
        ctx.lineWidth = Math.max(1, 7 * a);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, r), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(239, 68, 68, ${a * 0.7})`;
        ctx.lineWidth = Math.max(1, 3.5 * a);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, r * 0.78), 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();
      }
    },

    getOverheadStatus(ch) {
      if (ch.zaahenReviveTimer > 0) {
        return { priority: 90, text: `HỒI SINH (${ch.zaahenReviveTimer.toFixed(1)}s)`, color: '#fde68a' };
      }
      if (ch.zaahenQState === 2) {
        return { priority: 65, text: 'Q2 SẴN SÀNG', color: '#fca5a5' };
      }
      return null;
    },

    sfx: {
      zaahenAA() { this.tone('triangle', 270, 95, 0.12, 0.2); this.whoosh(1050, 320, 0.12, 0.16, 2.0); },
      zaahenW() { this.tone('sawtooth', 460, 140, 0.16, 0.18); this.whoosh(1700, 480, 0.15, 0.2, 2.3); },
      zaahenE() { this.whoosh(950, 2000, 0.26, 0.2, 2.6); },
      zaahenR() { this.tone('sawtooth', 320, 65, 0.34, 0.28); this.whoosh(2200, 260, 0.32, 0.28, 1.8); }
    }
  });
})();