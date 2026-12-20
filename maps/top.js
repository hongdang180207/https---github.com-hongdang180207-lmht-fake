window.GameMaps = window.GameMaps || {};

(function () {
  'use strict';

  const S = 1280;

  // Deterministic PRNG (Mulberry32) used ONLY during scene & texture precomputation
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function bboxOfPoints(pts, pad) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p[0] < minX) minX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] > maxY) maxY = p[1];
    }
    return [minX - pad, minY - pad, maxX + pad, maxY + pad];
  }

  function intersects(box, vx0, vy0, vx1, vy1) {
    return box[2] >= vx0 && box[0] <= vx1 && box[3] >= vy0 && box[1] <= vy1;
  }

  // Smooth Catmull-Rom spline sampling
  function sampleSpline(ctrl, samplesPerSeg) {
    const out = [];
    const n = ctrl.length;
    if (n < 2) return ctrl.slice();
    for (let i = 0; i < n - 1; i++) {
      const p0 = ctrl[Math.max(0, i - 1)];
      const p1 = ctrl[i];
      const p2 = ctrl[i + 1];
      const p3 = ctrl[Math.min(n - 1, i + 2)];
      for (let k = 0; k < samplesPerSeg; k++) {
        const t = k / samplesPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (
          (2 * p1[0]) +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
        );
        const y = 0.5 * (
          (2 * p1[1]) +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
        );
        out.push([x, y]);
      }
    }
    out.push(ctrl[n - 1]);
    return out;
  }

  function pointToPolylineDist(x, y, pts) {
    let best = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const ax = pts[i][0], ay = pts[i][1];
      const bx = pts[i + 1][0], by = pts[i + 1][1];
      const vx = bx - ax, vy = by - ay;
      const d2 = vx * vx + vy * vy;
      const t = d2 > 1e-6 ? clamp(((x - ax) * vx + (y - ay) * vy) / d2, 0, 1) : 0;
      const d = Math.hypot(x - (ax + vx * t), y - (ay + vy * t));
      if (d < best) best = d;
    }
    return best;
  }

  function strokePolyline(ctx, pts) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  }

  function fillClosedPoly(ctx, pts) {
    if (pts.length < 3) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.closePath();
  }

  function makeOrganicBlob(cx, cy, rx, ry, rot, lobes, wobble, rng) {
    const pts = [];
    const n = 26;
    const p1 = rng() * Math.PI * 2;
    const p2 = rng() * Math.PI * 2;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const mod = 1 + wobble * (0.58 * Math.sin(a * lobes + p1) + 0.42 * Math.cos(a * (lobes + 1) + p2)) + (rng() - 0.5) * wobble * 0.24;
      const lx = Math.cos(a) * rx * mod;
      const ly = Math.sin(a) * ry * mod;
      pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
    }
    return pts;
  }

  function makeCrescentPoly(cx, cy, rx, ry, rot, bend, rng) {
    const pts = [];
    const n = 24;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const wobble = 1 + (rng() - 0.5) * 0.12 + 0.08 * Math.sin(a * 3);
      const u = Math.cos(a) * rx * wobble;
      const v = Math.sin(a) * ry * wobble + bend * (u * u) / (rx * rx + 1);
      pts.push([cx + u * cosR - v * sinR, cy + u * sinR + v * cosR]);
    }
    return pts;
  }

  function insetPoly(pts, factor, shiftX, shiftY) {
    let cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i++) {
      cx += pts[i][0];
      cy += pts[i][1];
    }
    cx /= pts.length;
    cy /= pts.length;
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      out.push([
        cx + (pts[i][0] - cx) * factor + (shiftX || 0),
        cy + (pts[i][1] - cy) * factor + (shiftY || 0)
      ]);
    }
    return out;
  }

  function buildRibbonPolygon(pts, widthFn, rng, jitterAmp) {
    const left = [];
    const right = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(n - 1, i + 1)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const t = i / Math.max(1, n - 1);
      const w = widthFn(t, pts[i][0], pts[i][1]) * 0.5;
      const jL = jitterAmp ? (rng() - 0.5) * jitterAmp : 0;
      const jR = jitterAmp ? (rng() - 0.5) * jitterAmp : 0;
      left.push([pts[i][0] + nx * (w + jL), pts[i][1] + ny * (w + jL)]);
      right.push([pts[i][0] - nx * (w + jR), pts[i][1] - ny * (w + jR)]);
    }
    right.reverse();
    return left.concat(right);
  }

  // -------------------------------------------------------------------------
  // SEAMLESS PROCEDURAL PAINTERLY TEXTURES (RADIANT VS DIRE)
  // -------------------------------------------------------------------------
  function createPainterlyTextures() {
    const rng = makeRng(20261218);

    function makeTileCanvas(size, drawFn) {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      drawFn(g, size);
      return c;
    }

    function drawWrapped(g, size, x, y, fn) {
      for (let ox = -size; ox <= size; ox += size) {
        for (let oy = -size; oy <= size; oy += size) {
          fn(x + ox, y + oy);
        }
      }
    }

    // 1. Radiant Lush Sunlit Meadow Grass
    const radiantGrassTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#608c32';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 200; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 8 + rng() * 20, ry = 5 + rng() * 13, rot = rng() * Math.PI;
        const roll = rng();
        g.fillStyle = roll > 0.55
          ? 'rgba(136, 186, 66, 0.25)'
          : (roll > 0.25 ? 'rgba(162, 206, 86, 0.16)' : 'rgba(42, 74, 24, 0.26)');
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
          g.fill();
        });
      }
      g.lineCap = 'round';
      for (let i = 0; i < 230; i++) {
        const x = rng() * sz, y = rng() * sz, h = 3.5 + rng() * 4.8;
        g.strokeStyle = rng() > 0.35 ? 'rgba(174, 214, 92, 0.32)' : 'rgba(32, 60, 20, 0.34)';
        g.lineWidth = 1.0 + rng() * 0.65;
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.moveTo(wx - 1.5, wy);
          g.lineTo(wx - 2.6, wy - h);
          g.moveTo(wx + 0.4, wy);
          g.lineTo(wx + 1.5, wy - h * 0.9);
          g.stroke();
        });
      }
    });

    // 2. Radiant Warm Sandstone-Olive Dirt Road
    const radiantPathTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#a69857';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 200; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 7 + rng() * 18, ry = 4 + rng() * 10, rot = rng() * Math.PI;
        g.fillStyle = rng() > 0.45 ? 'rgba(202, 192, 122, 0.22)' : 'rgba(116, 108, 56, 0.22)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
          g.fill();
        });
      }
      for (let i = 0; i < 240; i++) {
        const x = rng() * sz, y = rng() * sz, r = 0.8 + rng() * 1.7;
        g.fillStyle = rng() > 0.45 ? 'rgba(84, 72, 42, 0.24)' : 'rgba(224, 218, 166, 0.25)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.arc(wx, wy, r, 0, Math.PI * 2);
          g.fill();
        });
      }
    });

    // 3. Dire Scorched Ashen-Brown Earth
    const direGroundTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#624d44';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 210; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 8 + rng() * 20, ry = 5 + rng() * 12, rot = rng() * Math.PI;
        const roll = rng();
        g.fillStyle = roll > 0.56
          ? 'rgba(134, 108, 96, 0.22)'
          : (roll > 0.25 ? 'rgba(66, 48, 42, 0.28)' : 'rgba(164, 134, 118, 0.14)');
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
          g.fill();
        });
      }
      // Subtle cracked volcanic fissures & dusty flecks
      g.lineCap = 'round';
      for (let i = 0; i < 36; i++) {
        const x = rng() * sz, y = rng() * sz, len = 10 + rng() * 18, ang = rng() * Math.PI * 2;
        g.strokeStyle = 'rgba(34, 22, 20, 0.34)';
        g.lineWidth = 1.1;
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.moveTo(wx, wy);
          g.lineTo(wx + Math.cos(ang) * len * 0.55, wy + Math.sin(ang) * len * 0.55);
          g.lineTo(wx + Math.cos(ang + 0.5) * len, wy + Math.sin(ang + 0.5) * len);
          g.stroke();
        });
      }
      for (let i = 0; i < 200; i++) {
        const x = rng() * sz, y = rng() * sz, r = 0.8 + rng() * 1.6;
        g.fillStyle = rng() > 0.5 ? 'rgba(42, 30, 26, 0.32)' : 'rgba(178, 152, 138, 0.20)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.arc(wx, wy, r, 0, Math.PI * 2);
          g.fill();
        });
      }
    });

    // 4. Dire Dusty Ash-Taupe Road
    const direPathTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#8b6f60';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 200; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 7 + rng() * 18, ry = 4 + rng() * 10, rot = rng() * Math.PI;
        g.fillStyle = rng() > 0.45 ? 'rgba(172, 144, 128, 0.22)' : 'rgba(84, 62, 54, 0.24)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
          g.fill();
        });
      }
      for (let i = 0; i < 230; i++) {
        const x = rng() * sz, y = rng() * sz, r = 0.8 + rng() * 1.8;
        g.fillStyle = rng() > 0.48 ? 'rgba(54, 40, 34, 0.28)' : 'rgba(196, 174, 156, 0.22)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.arc(wx, wy, r, 0, Math.PI * 2);
          g.fill();
        });
      }
    });

    // 5. Crisp Sky-Blue / Cerulean River Water
    const waterTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#2d82ae';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 140; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 10 + rng() * 20, ry = 4 + rng() * 8;
        g.fillStyle = rng() > 0.45 ? 'rgba(82, 172, 212, 0.24)' : 'rgba(20, 74, 112, 0.26)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, 0.72, 0, Math.PI * 2);
          g.fill();
        });
      }
      g.lineCap = 'round';
      for (let i = 0; i < 58; i++) {
        const x = rng() * sz, y = rng() * sz, len = 8 + rng() * 16;
        g.strokeStyle = 'rgba(196, 240, 255, 0.20)';
        g.lineWidth = 1.2;
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.moveTo(wx - len * 0.5, wy - len * 0.42);
          g.lineTo(wx + len * 0.5, wy + len * 0.42);
          g.stroke();
        });
      }
    });

    // 6. Radiant Mossy Temple Stone
    const radiantStoneTile = makeTileCanvas(192, (g, sz) => {
      g.fillStyle = '#7b8b72';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 140; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 5 + rng() * 12, ry = 4 + rng() * 9;
        g.fillStyle = rng() > 0.48 ? 'rgba(182, 198, 166, 0.19)' : 'rgba(50, 66, 46, 0.20)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
          g.fill();
        });
      }
    });

    // 7. Dire Weathered Slate / Obsidian Stone
    const direStoneTile = makeTileCanvas(192, (g, sz) => {
      g.fillStyle = '#5a4d49';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 140; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 5 + rng() * 12, ry = 4 + rng() * 9;
        g.fillStyle = rng() > 0.5 ? 'rgba(136, 118, 110, 0.16)' : 'rgba(26, 20, 18, 0.24)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
          g.fill();
        });
      }
    });

    return {
      radiantGrassTile,
      radiantPathTile,
      direGroundTile,
      direPathTile,
      waterTile,
      radiantStoneTile,
      direStoneTile
    };
  }

  // -------------------------------------------------------------------------
  // SCENE BUILDER
  // -------------------------------------------------------------------------
  function buildScene(config) {
    const rng = makeRng(20261218);
    const blue = config && config.blueSpawn ? config.blueSpawn : { x: 110, y: 1170 };
    const red = config && config.redSpawn ? config.redSpawn : { x: 1170, y: 110 };
    const puddles = (config && config.puddles) ? config.puddles : [];
    const turretPoints = (config && config.turretPoints) ? config.turretPoints : [];

    // 1. RIVER (iconic Dota curve: NW waterfall basin -> Roshan bend -> Mid -> East bot edge)
    const riverCtrl = [
      [58, 344], [148, 374], [278, 384], [386, 378], [472, 434],
      [548, 522], [634, 622], [728, 706], [852, 772], [978, 808], [1088, 842]
    ];
    const riverPts = sampleSpline(riverCtrl, 7);

    // Deterministic biome classifier matching the exact river centerline
    function getRiverYAtX(x) {
      if (x <= riverPts[0][0]) return riverPts[0][1];
      const last = riverPts[riverPts.length - 1];
      if (x >= last[0]) return last[1];
      for (let i = 0; i < riverPts.length - 1; i++) {
        const a = riverPts[i], b = riverPts[i + 1];
        if (x >= a[0] && x <= b[0]) {
          const t = (x - a[0]) / Math.max(1e-5, b[0] - a[0]);
          return lerp(a[1], b[1], t);
        }
      }
      return 640;
    }

    function isRadiant(x, y) {
      return y > getRiverYAtX(x);
    }

    // Clip polygon for entire Radiant (bottom-left) half — seamless across full canvas
    const radiantClipPoly = [[-40, 340]]
      .concat(riverPts)
      .concat([[1320, 848], [1320, 1320], [-40, 1320]]);

    const riverWidthFn = (t) => {
      const basinBoost = 44 * Math.exp(-Math.pow((t - 0.34) / 0.14, 2));
      const endPool = 18 * Math.exp(-Math.pow((t - 0.08) / 0.09, 2));
      const botBoost = 12 * Math.exp(-Math.pow((t - 0.78) / 0.12, 2));
      const endTaper = 1 - 0.45 * Math.pow(Math.max(0, (t - 0.76) / 0.24), 2.1);
      return Math.max(26, (50 + basinBoost + endPool + botBoost) * endTaper);
    };
    const riverShorePoly = buildRibbonPolygon(riverPts, (t) => riverWidthFn(t) + 18, rng, 5.2);
    const riverShallowPoly = buildRibbonPolygon(riverPts, (t) => riverWidthFn(t) + 5, rng, 3.6);
    const riverMainPoly = buildRibbonPolygon(riverPts, (t) => riverWidthFn(t) - 9, rng, 2.6);
    const riverDeepPoly = buildRibbonPolygon(riverPts, (t) => riverWidthFn(t) * 0.46, rng, 1.8);
    const riverBbox = bboxOfPoints(riverShorePoly, 48);

    const riverRocks = [];
    for (let i = 0; i < riverShorePoly.length; i += 3) {
      if (rng() > 0.58) continue;
      const p = riverShorePoly[i];
      if (dist(p[0], p[1], 636, 636) < 46) continue;
      const radSide = isRadiant(p[0], p[1]);
      const r = 2.8 + rng() * 3.8;
      riverRocks.push({
        x: p[0] + (rng() - 0.5) * 3,
        y: p[1] + (rng() - 0.5) * 3,
        rx: r, ry: r * (0.65 + rng() * 0.25),
        rot: rng() * Math.PI,
        col: radSide
          ? (rng() > 0.45 ? '#6d7e69' : '#526451')
          : (rng() > 0.45 ? '#5c4b45' : '#403430'),
        bbox: [p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9]
      });
    }

    const riverRipples = [];
    for (let i = 0; i < 60; i++) {
      const t = 0.04 + (i / 59) * 0.91;
      const idx = Math.min(riverPts.length - 2, Math.floor(t * (riverPts.length - 1)));
      const frac = t * (riverPts.length - 1) - idx;
      const rx = lerp(riverPts[idx][0], riverPts[idx + 1][0], frac);
      const ry = lerp(riverPts[idx][1], riverPts[idx + 1][1], frac);
      const spread = riverWidthFn(t) * 0.48;
      const off = (rng() - 0.5) * spread;
      const px = rx + off * 0.55;
      const py = ry - off * 0.82;
      const len = 8 + rng() * 14;
      riverRipples.push({
        x: px, y: py, len,
        phase: rng() * Math.PI * 2,
        w: 0.7 + rng() * 0.75,
        alpha: 0.18 + rng() * 0.20,
        bbox: [px - len - 5, py - len - 5, px + len + 5, py + len + 5]
      });
    }

    // Two river runes matching the glowing cyan dots in the reference
    const runes = [
      { x: 374, y: 392, phase: 0.4, bbox: [374 - 28, 392 - 28, 374 + 28, 392 + 28] },
      { x: 862, y: 774, phase: 2.3, bbox: [862 - 28, 774 - 28, 862 + 28, 774 + 28] }
    ];

    // 2. ROSHAN PIT (embedded in north bank of upper river basin)
    function makePitCliffRing(cx, cy, r, openAngle, rGen) {
      const g = rGen || rng;
      const outerPts = [];
      const innerPts = [];
      const segs = 22;
      const startA = openAngle + 0.56;
      const endA = openAngle + Math.PI * 2 - 0.56;
      for (let i = 0; i <= segs; i++) {
        const a = lerp(startA, endA, i / segs);
        const w1 = 1 + (g() - 0.5) * 0.16 + 0.06 * Math.sin(a * 6);
        const w2 = 1 + (g() - 0.5) * 0.10;
        outerPts.push([cx + Math.cos(a) * (r + 14) * w1, cy + Math.sin(a) * (r + 14) * w1]);
        innerPts.push([cx + Math.cos(a) * (r - 8) * w2, cy + Math.sin(a) * (r - 8) * w2]);
      }
      const ringPoly = outerPts.concat(innerPts.slice().reverse());
      const topRidge = buildRibbonPolygon(
        outerPts.map((p, idx) => [lerp(p[0], innerPts[idx][0], 0.34), lerp(p[1], innerPts[idx][1], 0.34)]),
        () => 9.0, g, 1.5
      );
      const basePoly = ringPoly.map(p => [p[0] + 1.5, p[1] + 10]);
      return { outerPts, innerPts, ringPoly, topRidge, basePoly };
    }

    const roshanPit = {
      x: 470, y: 404, r: 44,
      geom: makePitCliffRing(470, 404, 44, Math.PI * 0.62, rng),
      bbox: [470 - 82, 404 - 82, 470 + 82, 404 + 82]
    };

    // Dedicated RNG so Dragon Pit, camp crevices, and stealth bushes never shift existing map geometry.
    const jungleRng = makeRng(20261220);

    // 2B. DRAGON PIT (embedded on south-east bank of lower river basin)
    const dragonPit = {
      x: 886, y: 832, r: 44, openAngle: -Math.PI * 0.44,
      geom: makePitCliffRing(886, 832, 44, -Math.PI * 0.44, jungleRng),
      fangs: [],
      cracks: [],
      bbox: [886 - 86, 832 - 86, 886 + 86, 832 + 86]
    };
    for (let i = 2; i < dragonPit.geom.outerPts.length - 1; i += 3) {
      const p = dragonPit.geom.outerPts[i];
      const ang = Math.atan2(p[1] - dragonPit.y, p[0] - dragonPit.x);
      dragonPit.fangs.push({
        x: p[0] - Math.cos(ang) * 4,
        y: p[1] - Math.sin(ang) * 4,
        rx: 5.5 + jungleRng() * 3.5,
        ry: 4.5 + jungleRng() * 3.0,
        h: 7 + jungleRng() * 6,
        rot: ang
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + jungleRng() * 0.4;
      const len = 14 + jungleRng() * 14;
      dragonPit.cracks.push({
        x1: dragonPit.x + Math.cos(a) * 5,
        y1: dragonPit.y + Math.sin(a) * 4,
        xm: dragonPit.x + Math.cos(a + (jungleRng() - 0.5) * 0.35) * (len * 0.55),
        ym: dragonPit.y + Math.sin(a + (jungleRng() - 0.5) * 0.35) * (len * 0.5),
        x2: dragonPit.x + Math.cos(a) * len,
        y2: dragonPit.y + Math.sin(a) * (len * 0.85)
      });
    }

    // 2C. SCULPTED 2.5D ROCK CREVICE ALCOVES (khe đá) FOR NEUTRAL CAMPS
    const tacticalBushes = (window.GameJungle && Array.isArray(window.GameJungle.bushes))
      ? window.GameJungle.bushes : [];
    const jungleCampDefs = (window.GameJungle && Array.isArray(window.GameJungle.camps))
      ? window.GameJungle.camps.filter(c => !c.boss) : [];

    function buildCampCreviceGeometry(camp) {
      const cx = camp.mapX, cy = camp.mapY, r = camp.r || 26;
      const openA = camp.openAngle || 0;
      const arcStart = openA + 0.88;
      const arcEnd = openA + Math.PI * 2 - 0.88;
      const rockCount = camp.tier === 'ancient' ? 9 : 8;
      const rocks = [];
      for (let i = 0; i < rockCount; i++) {
        const t = i / (rockCount - 1);
        const a = lerp(arcStart, arcEnd, t);
        const radOff = r + 3 + (jungleRng() - 0.5) * 3.5;
        const rx = cx + Math.cos(a) * radOff;
        const ry = cy + Math.sin(a) * radOff * 0.88;
        const endBoost = (i === 0 || i === rockCount - 1) ? 0.85 : (1.0 + jungleRng() * 0.28);
        const bw = (7.2 + jungleRng() * 3.4) * endBoost;
        const bh = (6.0 + jungleRng() * 2.8) * endBoost;
        const h = (camp.tier === 'ancient' ? 9.5 : 7.5) * endBoost + jungleRng() * 2.5;
        const topPoly = makeOrganicBlob(rx, ry - h * 0.28, bw, bh, a + 0.3, 4, 0.24, jungleRng);
        const basePoly = topPoly.map(p => [p[0] + 1.4, p[1] + h]);
        const hiPoly = insetPoly(topPoly, 0.56, -0.8, -0.8);
        rocks.push({ x: rx, y: ry, h, collR: Math.max(bw, bh) * 0.72, topPoly, basePoly, hiPoly });
      }
      rocks.sort((a, b) => a.y - b.y);

      const pebbles = [];
      for (let i = 0; i < 6; i++) {
        const pa = jungleRng() * Math.PI * 2;
        const pr = 5 + jungleRng() * (r - 10);
        pebbles.push({
          x: cx + Math.cos(pa) * pr,
          y: cy + Math.sin(pa) * pr * 0.82,
          r: 1.5 + jungleRng() * 1.8
        });
      }

      const pad = r + 28;
      return {
        id: camp.id, x: cx, y: cy, r, openAngle: openA, rad: !!camp.rad,
        tier: camp.tier, buffType: camp.buffType || null, rocks, pebbles,
        bbox: [cx - pad, cy - pad, cx + pad, cy + pad]
      };
    }

    const campCrevices = jungleCampDefs.map(buildCampCreviceGeometry);

    // 2D. SCULPTED LoL SEASON 14 MID-LANE ROCKS (2 pine corner cliffs + 2 curved river walls with braziers, built with jungleRng)
    const midLaneRockSpecs = [
      { id: 'mid_cliff_nw_sw', x: 544, y: 620, rx: 21, ry: 15,  rot: -0.68, h: 14, shape: 'cliff', rad: true,  brazier: [552, 629] },
      { id: 'mid_wall_nw_ne',  x: 616, y: 548, rx: 23, ry: 8.5, rot:  0.86, h: 11, shape: 'wall',  rad: false, brazier: [630, 566] },
      { id: 'mid_wall_se_sw',  x: 664, y: 712, rx: 23, ry: 8.5, rot:  0.68, h: 11, shape: 'wall',  rad: true,  brazier: [648, 697] },
      { id: 'mid_cliff_se_ne', x: 750, y: 646, rx: 21, ry: 15,  rot: -0.68, h: 14, shape: 'cliff', rad: false, brazier: [741, 637] }
    ];

    function buildMidLaneRockGeometry(spec) {
      const topPts = makeOrganicBlob(spec.x, spec.y - spec.h * 0.28, spec.rx, spec.ry, spec.rot, 4, spec.shape === 'wall' ? 0.10 : 0.16, jungleRng);
      const basePts = topPts.map(p => [p[0] + spec.h * 0.12, p[1] + spec.h]);
      const crownPts = insetPoly(topPts, 0.72, -0.8, -0.9);
      const hiPts = insetPoly(topPts, 0.44, -1.5, -1.4);
      const collPts = topPts.map(p => [p[0] + spec.h * 0.06, p[1] + spec.h * 0.34]);

      const wallFacets = [];
      const n = topPts.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const a = topPts[i], b = topPts[j];
        const ba = basePts[i], bb = basePts[j];
        const mx = (a[0] + b[0]) * 0.5 - spec.x;
        const my = (a[1] + b[1]) * 0.5 - (spec.y - spec.h * 0.28);
        if (my > -spec.ry * 0.35 || Math.abs(mx) > spec.rx * 0.38) {
          const len = Math.hypot(mx, my) || 1;
          const sunDot = (-mx / len) * 0.707 + (-my / len) * 0.707;
          const col = spec.rad
            ? (sunDot > 0.15 ? '#7c8b70' : (sunDot > -0.35 ? '#596853' : '#394637'))
            : (sunDot > 0.15 ? '#6d584f' : (sunDot > -0.35 ? '#4e3c37' : '#2f2321'));
          wallFacets.push({ quad: [a, b, bb, ba], col });
        }
      }

      const sideStones = [];
      const co = Math.cos(spec.rot), si = Math.sin(spec.rot);
      for (const side of [-1, 1]) {
        const lx = side * (spec.rx * 0.62 + (jungleRng() - 0.5) * 2.5);
        const ly = (jungleRng() - 0.5) * spec.ry * 0.45 + 2.5;
        const sx = spec.x + lx * co - ly * si;
        const sy = spec.y + lx * si + ly * co;
        const sh = spec.h * (0.42 + jungleRng() * 0.16);
        const stTop = makeOrganicBlob(sx, sy - sh * 0.25, 4.0 + jungleRng() * 1.8, 2.8 + jungleRng() * 1.2, spec.rot + (jungleRng() - 0.5) * 0.4, 3, 0.20, jungleRng);
        const stBase = stTop.map(p => [p[0] + 1.0, p[1] + sh]);
        sideStones.push({ topPts: stTop, basePts: stBase, hiPts: insetPoly(stTop, 0.52, -0.6, -0.6) });
      }

      const cracks = [];
      const crackCount = spec.shape === 'wall' ? 2 : (3 + (jungleRng() > 0.45 ? 1 : 0));
      for (let i = 0; i < crackCount; i++) {
        const a = jungleRng() * Math.PI * 2;
        const r1 = 0.15 + jungleRng() * 0.25;
        const r2 = r1 + 0.35 + jungleRng() * 0.22;
        const cx = spec.x, cy = spec.y - spec.h * 0.28;
        cracks.push({
          x1: cx + Math.cos(a) * spec.rx * r1,
          y1: cy + Math.sin(a) * spec.ry * r1,
          xm: cx + Math.cos(a + (jungleRng() - 0.5) * 0.35) * spec.rx * ((r1 + r2) * 0.5),
          ym: cy + Math.sin(a + (jungleRng() - 0.5) * 0.35) * spec.ry * ((r1 + r2) * 0.5),
          x2: cx + Math.cos(a) * spec.rx * r2,
          y2: cy + Math.sin(a) * spec.ry * r2
        });
      }

      const mossPatches = [];
      for (let i = 0; i < 3; i++) {
        const ma = jungleRng() * Math.PI * 2;
        const mr = 0.22 + jungleRng() * 0.40;
        const mx = spec.x + Math.cos(ma) * spec.rx * mr;
        const my = spec.y - spec.h * 0.28 + Math.sin(ma) * spec.ry * mr;
        mossPatches.push({
          pts: makeOrganicBlob(mx, my, 3.6 + jungleRng() * 2.2, 2.0 + jungleRng() * 1.4, spec.rot + jungleRng() * 0.6, 3, 0.24, jungleRng),
          col: spec.rad
            ? (jungleRng() > 0.45 ? 'rgba(92, 146, 52, 0.68)' : 'rgba(66, 110, 38, 0.64)')
            : (jungleRng() > 0.45 ? 'rgba(84, 62, 56, 0.56)' : 'rgba(42, 30, 28, 0.56)')
        });
      }

      // Carved stone coping seams for curved river-edge stone parapet walls
      const blocks = [];
      if (spec.shape === 'wall') {
        const wallY = spec.y - spec.h * 0.28;
        for (const f of [-0.46, 0.0, 0.46]) {
          const cx = spec.x + co * spec.rx * f;
          const cy = wallY + si * spec.rx * f;
          const nx = -si * spec.ry * 0.85;
          const ny = co * spec.ry * 0.85;
          blocks.push([cx - nx, cy - ny, cx + nx, cy + ny]);
        }
      }

      // Dark-evergreen pine trees clustered atop the 2 large corner cliffs (away from the brazier)
      const pines = [];
      if (spec.shape === 'cliff') {
        const brX = spec.brazier[0], brY = spec.brazier[1];
        const awayAng = Math.atan2(spec.y - brY, spec.x - brX);
        const treeOffsets = [
          { ang: awayAng - 0.82, dist: 0.46, s: 0.72 },
          { ang: awayAng - 0.25, dist: 0.50, s: 0.86 },
          { ang: awayAng + 0.32, dist: 0.48, s: 0.80 },
          { ang: awayAng + 0.90, dist: 0.42, s: 0.66 }
        ];
        for (const to of treeOffsets) {
          pines.push({
            x: spec.x + Math.cos(to.ang) * spec.rx * to.dist,
            y: spec.y - spec.h * 0.28 + Math.sin(to.ang) * spec.ry * to.dist,
            s: to.s + (jungleRng() - 0.5) * 0.12
          });
        }
        pines.sort((a, b) => a.y - b.y);
      }

      const brazier = {
        x: spec.brazier[0],
        y: spec.brazier[1] - spec.h * 0.14,
        phase: jungleRng() * Math.PI * 2
      };

      const pad = Math.max(spec.rx, spec.ry) + spec.h + 18;
      return {
        spec, topPts, basePts, crownPts, hiPts, collPts,
        wallFacets, sideStones, cracks, mossPatches, blocks, pines, brazier,
        bbox: bboxOfPoints(topPts.concat(basePts), pad)
      };
    }

    const midLaneRocks = midLaneRockSpecs.map(buildMidLaneRockGeometry);

    // Shallow cobbled crossing stones at Mid Lane (636, 636)
    const fordStones = [];
    for (let i = 0; i < 20; i++) {
      const u = (rng() - 0.5) * 58;
      const v = (rng() - 0.5) * 44;
      const ang = -Math.PI * 0.25;
      const sx = 636 + u * Math.cos(ang) - v * Math.sin(ang);
      const sy = 636 + u * Math.sin(ang) + v * Math.cos(ang);
      const pts = makeOrganicBlob(sx, sy, 3.0 + rng() * 3.8, 2.0 + rng() * 2.4, ang + (rng() - 0.5) * 0.6, 3, 0.16, rng);
      fordStones.push({
        pts,
        col: isRadiant(sx, sy) ? '#8f9882' : '#73655e',
        bbox: bboxOfPoints(pts, 4)
      });
    }

    // 3. THREE MAIN LANES + WINDING JUNGLE TRAILS
    const midCtrl = [
      [110, 1170], [160, 1120], [211, 1069], [310, 970], [420, 860],
      [530, 750], [640, 640], [750, 530], [860, 420], [970, 310],
      [1069, 211], [1120, 160], [1170, 110]
    ];
    const topCtrl = [
      [110, 1170], [110, 1008], [108, 820], [106, 600], [108, 395],
      [114, 218], [156, 134], [250, 108], [460, 106], [760, 106],
      [1008, 110], [1170, 110]
    ];
    const botCtrl = [
      [110, 1170], [272, 1170], [510, 1174], [810, 1174], [1040, 1168],
      [1138, 1138], [1170, 1040], [1174, 830], [1174, 520], [1170, 272],
      [1170, 110]
    ];

    const mainLanes = [
      { name: 'mid', pts: sampleSpline(midCtrl, 8), width: 62 },
      { name: 'top', pts: sampleSpline(topCtrl, 8), width: 54 },
      { name: 'bot', pts: sampleSpline(botCtrl, 8), width: 54 }
    ];
    for (const ln of mainLanes) {
      ln.bbox = bboxOfPoints(ln.pts, ln.width * 0.8 + 20);
      ln.outerRibbon = buildRibbonPolygon(ln.pts, () => ln.width + 14, rng, 3.6);
      ln.innerRibbon = buildRibbonPolygon(ln.pts, () => ln.width - 4, rng, 2.4);
    }

    const jungleCtrlPaths = [
      // Radiant West & South jungle paths
      [[112, 855], [225, 815], [328, 765], [375, 670], [320, 560], [215, 488], [122, 420]],
      [[320, 560], [415, 558], [478, 635], [538, 718]],
      [[328, 765], [405, 850], [475, 922], [585, 985], [685, 1040], [728, 1168]],
      [[475, 922], [358, 965], [285, 1030]],
      [[585, 985], [692, 912], [722, 822], [685, 738]],
      [[692, 912], [820, 888], [935, 932], [1038, 1010], [1165, 1015]],
      [[935, 932], [952, 838]],
      // Dire North & East jungle paths
      [[115, 222], [220, 240], [300, 285], [398, 288], [492, 260], [562, 198], [562, 112]],
      [[492, 260], [608, 280], [688, 355], [610, 428], [552, 478]],
      [[688, 355], [798, 315], [912, 255], [1002, 212]],
      [[798, 315], [888, 412], [968, 475], [1045, 515], [1166, 518]],
      [[888, 412], [835, 520], [785, 598], [848, 658]],
      [[968, 475], [982, 588], [962, 682], [1068, 735], [1166, 742]]
    ];
    const junglePaths = jungleCtrlPaths.map(ctrl => {
      const pts = sampleSpline(ctrl, 5);
      const width = 28;
      return {
        pts, width,
        outerRibbon: buildRibbonPolygon(pts, () => width + 10, rng, 2.5),
        innerRibbon: buildRibbonPolygon(pts, () => width - 3, rng, 1.8),
        bbox: bboxOfPoints(pts, width + 14)
      };
    });
    const allRoadPolys = mainLanes.concat(junglePaths);

    // 4. SUNLIT / SHADOW MEADOW PATCHES
    const meadowPatches = [];
    for (let i = 0; i < 82; i++) {
      const px = 55 + rng() * 1170;
      const py = 55 + rng() * 1170;
      const rad = 34 + rng() * 62;
      const radSide = isRadiant(px, py);
      const bright = rng() > 0.44;
      let col;
      if (radSide) {
        col = bright
          ? (rng() > 0.5 ? 'rgba(166, 210, 82, 0.18)' : 'rgba(128, 178, 64, 0.16)')
          : 'rgba(34, 62, 20, 0.18)';
      } else {
        col = bright
          ? (rng() > 0.5 ? 'rgba(148, 120, 106, 0.16)' : 'rgba(116, 92, 82, 0.16)')
          : 'rgba(34, 22, 20, 0.24)';
      }
      meadowPatches.push({
        x: px, y: py, rx: rad, ry: rad * (0.58 + rng() * 0.36),
        rot: rng() * Math.PI, col,
        bbox: [px - rad - 5, py - rad - 5, px + rad + 5, py + rad + 5]
      });
    }

    // 5. ROAD FLAGSTONES & PEBBLES
    const laneStones = [];
    for (const ln of mainLanes) {
      const pts = ln.pts;
      const halfW = ln.width * 0.38;
      for (let i = 1; i < pts.length - 1; i++) {
        if (rng() > 0.65) continue;
        const dx = pts[i + 1][0] - pts[i - 1][0];
        const dy = pts[i + 1][1] - pts[i - 1][1];
        const ang = Math.atan2(dy, dx);
        const nx = -Math.sin(ang), ny = Math.cos(ang);
        const count = 2 + Math.floor(rng() * 2);
        for (let c = 0; c < count; c++) {
          const lat = (rng() - 0.5) * halfW * 1.4;
          const sx = pts[i][0] + nx * lat + (rng() - 0.5) * 6;
          const sy = pts[i][1] + ny * lat + (rng() - 0.5) * 6;
          const radSide = isRadiant(sx, sy);
          const poly = makeOrganicBlob(sx, sy, 2.8 + rng() * 3.4, 1.8 + rng() * 2.0, ang + (rng() - 0.5) * 0.6, 4, 0.15, rng);
          laneStones.push({
            pts: poly,
            tone: radSide
              ? (rng() > 0.5 ? 'rgba(220, 214, 162, 0.24)' : 'rgba(90, 84, 48, 0.22)')
              : (rng() > 0.5 ? 'rgba(180, 152, 138, 0.20)' : 'rgba(54, 40, 34, 0.24)'),
            bbox: bboxOfPoints(poly, 4)
          });
        }
      }
    }

    const dirtPebbles = [];
    for (let i = 0; i < 600; i++) {
      const ln = allRoadPolys[Math.floor(rng() * allRoadPolys.length)];
      const p = ln.pts[Math.floor(rng() * ln.pts.length)];
      const spread = ln.width * 0.42;
      const px = p[0] + (rng() - 0.5) * spread * 1.45;
      const py = p[1] + (rng() - 0.5) * spread * 1.45;
      const radSide = isRadiant(px, py);
      dirtPebbles.push({
        x: px, y: py, r: 0.6 + rng() * 1.4,
        col: radSide
          ? (rng() > 0.45 ? 'rgba(72, 62, 34, 0.30)' : 'rgba(228, 224, 174, 0.26)')
          : (rng() > 0.45 ? 'rgba(42, 30, 26, 0.34)' : 'rgba(188, 166, 152, 0.22)'),
        bbox: [px - 3, py - 3, px + 3, py + 3]
      });
    }

    // 6. SCULPTED 2.5D JUNGLE CLIFF FORMATIONS (Radiant mossy vs Dire volcanic)
    const cliffSpecs = [
      // Radiant SW jungle
      { x: 228, y: 632, rx: 38, ry: 52, rot: -0.25, h: 15, kind: 'crescent', bend: 7, trees: 4, rad: true },
      { x: 372, y: 726, rx: 46, ry: 32, rot: -0.58, h: 14, kind: 'blob', trees: 4, rad: true },
      { x: 465, y: 630, rx: 38, ry: 22, rot: -0.78, h: 13, kind: 'crescent', bend: 5, trees: 2, rad: true },
      { x: 205, y: 895, rx: 40, ry: 30, rot: 0.28, h: 14, kind: 'blob', trees: 3, rad: true },
      { x: 392, y: 928, rx: 52, ry: 26, rot: -0.22, h: 15, kind: 'crescent', bend: -6, trees: 4, rad: true },
      { x: 525, y: 855, rx: 42, ry: 28, rot: -0.72, h: 14, kind: 'blob', trees: 3, rad: true },
      { x: 645, y: 938, rx: 56, ry: 26, rot: 0.14, h: 15, kind: 'blob', trees: 4, rad: true },
      { x: 785, y: 965, rx: 48, ry: 28, rot: -0.18, h: 14, kind: 'crescent', bend: 5, trees: 4, rad: true },
      { x: 892, y: 1048, rx: 52, ry: 26, rot: 0.12, h: 14, kind: 'blob', trees: 4, rad: true },
      { x: 1045, y: 928, rx: 40, ry: 32, rot: -0.35, h: 14, kind: 'blob', trees: 3, rad: true },
      // Dire NE jungle
      { x: 272, y: 215, rx: 56, ry: 26, rot: -0.12, h: 15, kind: 'crescent', bend: 6, trees: 4, rad: false },
      { x: 455, y: 202, rx: 64, ry: 26, rot: -0.08, h: 15, kind: 'blob', trees: 5, rad: false },
      { x: 662, y: 222, rx: 62, ry: 26, rot: 0.15, h: 15, kind: 'crescent', bend: -6, trees: 5, rad: false },
      { x: 825, y: 202, rx: 48, ry: 24, rot: -0.25, h: 14, kind: 'blob', trees: 4, rad: false },
      { x: 765, y: 398, rx: 42, ry: 28, rot: -0.68, h: 15, kind: 'blob', trees: 3, rad: false },
      { x: 632, y: 368, rx: 30, ry: 40, rot: -0.32, h: 15, kind: 'crescent', bend: -6, trees: 3, rad: false },
      { x: 922, y: 468, rx: 42, ry: 30, rot: 0.36, h: 14, kind: 'blob', trees: 4, rad: false },
      { x: 1058, y: 608, rx: 36, ry: 48, rot: -0.15, h: 15, kind: 'crescent', bend: -7, trees: 4, rad: false },
      { x: 920, y: 642, rx: 40, ry: 26, rot: -0.65, h: 14, kind: 'blob', trees: 3, rad: false },
      { x: 1068, y: 438, rx: 36, ry: 30, rot: 0.25, h: 14, kind: 'blob', trees: 3, rad: false }
    ];

    function buildCliffGeometry(spec) {
      const topPts = spec.kind === 'crescent'
        ? makeCrescentPoly(spec.x, spec.y, spec.rx, spec.ry, spec.rot, spec.bend || 5, rng)
        : makeOrganicBlob(spec.x, spec.y, spec.rx, spec.ry, spec.rot, 4, 0.16, rng);
      const turfPts = insetPoly(topPts, 0.84, -0.8, -1.0);
      const innerTurfPts = insetPoly(topPts, 0.56, -1.4, -1.4);
      const basePts = topPts.map(p => [p[0] + spec.h * 0.14, p[1] + spec.h]);

      const wallFacets = [];
      const n = topPts.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const a = topPts[i], b = topPts[j];
        const ba = basePts[i], bb = basePts[j];
        const mx = (a[0] + b[0]) * 0.5 - spec.x;
        const my = (a[1] + b[1]) * 0.5 - spec.y;
        if (my > -spec.ry * 0.35 || Math.abs(mx) > spec.rx * 0.4) {
          const len = Math.hypot(mx, my) || 1;
          const sunDot = (-mx / len) * 0.707 + (-my / len) * 0.707;
          let col;
          if (spec.rad) {
            col = sunDot > 0.15 ? '#7c8b70' : (sunDot > -0.35 ? '#596853' : '#3b4738');
          } else {
            col = sunDot > 0.15 ? '#6d584f' : (sunDot > -0.35 ? '#4e3c37' : '#302422');
          }
          wallFacets.push({ quad: [a, b, bb, ba], col });
        }
      }

      const topRocks = [];
      for (let k = 0; k < 4; k++) {
        const ang = rng() * Math.PI * 2;
        const rr = rng() * 0.46;
        topRocks.push({
          x: spec.x + Math.cos(ang) * spec.rx * rr,
          y: spec.y + Math.sin(ang) * spec.ry * rr,
          r: 2.2 + rng() * 3.0,
          rot: rng() * Math.PI
        });
      }

      const overhangs = [];
      for (let i = 0; i < n; i += 2) {
        const p = topPts[i];
        const tp = turfPts[i];
        if (p[1] > spec.y - spec.ry * 0.05) {
          const mx = lerp(tp[0], p[0], 0.56);
          const my = lerp(tp[1], p[1], 0.56);
          overhangs.push({
            pts: makeOrganicBlob(mx, my, 2.8 + rng() * 2.2, 1.8 + rng() * 1.4, rng() * Math.PI, 3, 0.28, rng),
            col: spec.rad
              ? (rng() > 0.5 ? '#5b8b33' : '#436b26')
              : (rng() > 0.5 ? '#58443d' : '#40312c')
          });
        }
      }

      const pad = spec.h + 18;
      return {
        spec, topPts, turfPts, innerTurfPts, basePts, wallFacets, topRocks, overhangs,
        bbox: bboxOfPoints(topPts.concat(basePts), pad)
      };
    }

    const cliffs = cliffSpecs.map(spec => buildCliffGeometry(spec));

    // 7. CARVED STONE STAIRCASES (base gates + river/jungle ramps matching Dota layout)
    const staircases = [
      // Radiant 3 base gate stairs
      { x: 110, y: 1008, w: 62, h: 24, angle: 0, steps: 5, rad: true },
      { x: 211, y: 1069, w: 64, h: 24, angle: Math.PI * 0.25, steps: 5, rad: true },
      { x: 272, y: 1170, w: 62, h: 24, angle: Math.PI * 0.5, steps: 5, rad: true },
      // Dire 3 base gate stairs
      { x: 1008, y: 110, w: 62, h: 24, angle: Math.PI * 0.5, steps: 5, rad: false },
      { x: 1069, y: 211, w: 64, h: 24, angle: Math.PI * 0.25, steps: 5, rad: false },
      { x: 1170, y: 272, w: 62, h: 24, angle: 0, steps: 5, rad: false },
      // Radiant jungle & river approach ramps
      { x: 185, y: 468, w: 42, h: 18, angle: -0.35, steps: 4, rad: true },
      { x: 318, y: 505, w: 40, h: 18, angle: 0.25, steps: 4, rad: true },
      { x: 462, y: 598, w: 40, h: 18, angle: 0.65, steps: 4, rad: true },
      { x: 572, y: 694, w: 46, h: 20, angle: Math.PI * 0.25, steps: 4, rad: true },
      { x: 702, y: 785, w: 42, h: 18, angle: 0.55, steps: 4, rad: true },
      { x: 822, y: 858, w: 40, h: 18, angle: 0.25, steps: 4, rad: true },
      { x: 944, y: 896, w: 42, h: 18, angle: -0.15, steps: 4, rad: true },
      { x: 472, y: 922, w: 38, h: 17, angle: 1.15, steps: 4, rad: true },
      { x: 678, y: 1034, w: 40, h: 18, angle: 0.08, steps: 4, rad: true },
      // Dire jungle & river approach ramps
      { x: 268, y: 288, w: 42, h: 18, angle: 0.15, steps: 4, rad: false },
      { x: 402, y: 318, w: 40, h: 18, angle: -0.12, steps: 4, rad: false },
      { x: 586, y: 402, w: 38, h: 18, angle: -0.68, steps: 4, rad: false },
      { x: 704, y: 582, w: 46, h: 20, angle: Math.PI * 0.25, steps: 4, rad: false },
      { x: 822, y: 642, w: 42, h: 18, angle: -0.45, steps: 4, rad: false },
      { x: 958, y: 702, w: 40, h: 18, angle: 0.18, steps: 4, rad: false },
      { x: 1066, y: 735, w: 42, h: 18, angle: 0.06, steps: 4, rad: false },
      { x: 804, y: 325, w: 38, h: 17, angle: -0.58, steps: 4, rad: false },
      { x: 938, y: 472, w: 40, h: 18, angle: 1.05, steps: 4, rad: false }
    ].map(st => ({
      ...st,
      bbox: [st.x - Math.max(st.w, st.h) - 10, st.y - Math.max(st.w, st.h) - 10, st.x + Math.max(st.w, st.h) + 10, st.y + Math.max(st.w, st.h) + 10]
    }));

    // 8. BASE BARRACKS (2 flanking platforms per gate inside base walls)
    const radiantBarracks = [
      { x: 80, y: 1046 }, { x: 140, y: 1046 },
      { x: 158, y: 1072 }, { x: 204, y: 1118 },
      { x: 234, y: 1140 }, { x: 234, y: 1200 }
    ];
    const direBarracks = [
      { x: 1046, y: 80 }, { x: 1046, y: 140 },
      { x: 1072, y: 158 }, { x: 1118, y: 204 },
      { x: 1140, y: 234 }, { x: 1200, y: 234 }
    ];

    // 9. TREES (Dense outer pine forest on Radiant, deadwood forest on Dire + interior groves)
    const trees = [];

    function tooCloseToAnyRoad(x, y, margin) {
      for (let i = 0; i < allRoadPolys.length; i++) {
        if (pointToPolylineDist(x, y, allRoadPolys[i].pts) < allRoadPolys[i].width * 0.5 + margin) {
          return true;
        }
      }
      return false;
    }

    function tooCloseToKeyArea(x, y) {
      if (pointToPolylineDist(x, y, riverPts) < 42) return true;
      if (dist(x, y, roshanPit.x, roshanPit.y) < 76) return true;
      if (dist(x, y, dragonPit.x, dragonPit.y) < 76) return true;
      for (let i = 0; i < campCrevices.length; i++) {
        if (dist(x, y, campCrevices[i].x, campCrevices[i].y) < campCrevices[i].r + 16) return true;
      }
      for (let i = 0; i < midLaneRocks.length; i++) {
        const mr = midLaneRocks[i].spec;
        if (dist(x, y, mr.x, mr.y) < Math.max(mr.rx, mr.ry) + 8) return true;
      }
      for (let i = 0; i < tacticalBushes.length; i++) {
        const tb = tacticalBushes[i];
        if (dist(x, y, tb.mapX, tb.mapY) < Math.max(tb.rx, tb.ry) + 8) return true;
      }
      if (x < 285 && y > 995) return true;
      if (x > 995 && y < 285) return true;
      for (let i = 0; i < staircases.length; i++) {
        if (dist(x, y, staircases[i].x, staircases[i].y) < 34) return true;
      }
      return false;
    }

    function pushTree(x, y, sc) {
      const radSide = isRadiant(x, y);
      trees.push({
        x, y, s: sc,
        rad: radSide,
        shade: Math.floor(rng() * 3),
        bbox: [x - 18 * sc, y - 26 * sc, x + 18 * sc, y + 12 * sc]
      });
    }

    // Thick border forests framing the entire arena (matching image_083f05.jpg)
    for (let i = 0; i < 420; i++) {
      let x, y;
      const band = i % 6;
      if (band === 0) { x = 8 + rng() * 58; y = 392 + rng() * 868; }          // Left Radiant wall
      else if (band === 1) { x = 8 + rng() * 64; y = 16 + rng() * 282; }    // Upper-left Dire wall
      else if (band === 2) { x = 26 + rng() * 980; y = 10 + rng() * 62; }   // Top Dire ridge
      else if (band === 3) { x = 1212 + rng() * 58; y = 260 + rng() * 990; } // Right border
      else if (band === 4) { x = 260 + rng() * 990; y = 1212 + rng() * 58; } // Bottom Radiant ridge
      else {
        // Dense clusters lining the Dire top-edge cliffs & Radiant bottom-left outer edge
        if (rng() > 0.5) { x = 120 + rng() * 820; y = 38 + rng() * 36; }
        else { x = 140 + rng() * 980; y = 1208 + rng() * 36; }
      }
      if (tooCloseToAnyRoad(x, y, 7)) continue;
      if (dist(x, y, 75, 348) < 42) continue; // Keep waterfall open
      const sc = 0.78 + rng() * 0.65;
      let overlapsBush = false;
      for (let b = 0; b < tacticalBushes.length; b++) {
        const tb = tacticalBushes[b];
        if (dist(x, y, tb.mapX, tb.mapY) < Math.max(tb.rx, tb.ry) + 6) {
          overlapsBush = true;
          break;
        }
      }
      if (overlapsBush) continue;
      pushTree(x, y, sc);
    }

    // Thick organic juke groves atop jungle cliffs
    for (let cIdx = 0; cIdx < cliffs.length; cIdx++) {
      const cl = cliffs[cIdx];
      const count = Math.round((cl.spec.trees || 3) * 1.9);
      for (let k = 0; k < count; k++) {
        const ang = (k / Math.max(1, count)) * Math.PI * 2 + rng() * 0.85;
        const rr = 0.08 + rng() * 0.62;
        const tx = cl.spec.x + Math.cos(ang) * cl.spec.rx * rr;
        const ty = cl.spec.y + Math.sin(ang) * cl.spec.ry * rr;
        if (tooCloseToAnyRoad(tx, ty, 6) || tooCloseToKeyArea(tx, ty)) continue;
        pushTree(tx, ty, 0.68 + rng() * 0.36);
      }
    }

    // Extra iconic Dota tree clusters flanking lanes & river edges
    const extraGroveCenters = [
      // Radiant
      { x: 175, y: 710, n: 9, r: 42 }, { x: 255, y: 495, n: 7, r: 34 },
      { x: 325, y: 615, n: 6, r: 30 }, { x: 448, y: 745, n: 7, r: 32 },
      { x: 580, y: 865, n: 8, r: 38 }, { x: 750, y: 882, n: 6, r: 32 },
      { x: 882, y: 970, n: 8, r: 40 }, { x: 1095, y: 965, n: 7, r: 32 },
      { x: 345, y: 1095, n: 6, r: 30 }, { x: 545, y: 1095, n: 6, r: 30 },
      // Dire
      { x: 215, y: 185, n: 7, r: 32 }, { x: 358, y: 188, n: 8, r: 36 },
      { x: 570, y: 178, n: 7, r: 32 }, { x: 725, y: 192, n: 8, r: 36 },
      { x: 925, y: 188, n: 7, r: 32 }, { x: 750, y: 478, n: 7, r: 32 },
      { x: 842, y: 490, n: 6, r: 30 }, { x: 985, y: 405, n: 7, r: 34 },
      { x: 1095, y: 585, n: 7, r: 32 }, { x: 1018, y: 678, n: 6, r: 30 }
    ];
    for (const g of extraGroveCenters) {
      for (let i = 0; i < g.n; i++) {
        const a = rng() * Math.PI * 2;
        const rr = Math.sqrt(rng()) * g.r;
        const tx = g.x + Math.cos(a) * rr;
        const ty = g.y + Math.sin(a) * rr;
        if (tooCloseToAnyRoad(tx, ty, 6) || tooCloseToKeyArea(tx, ty)) continue;
        pushTree(tx, ty, 0.65 + rng() * 0.42);
      }
    }

    trees.sort((a, b) => a.y - b.y);

    // 10. LUSH TACTICAL STEALTH BUSHES (1:1 synced with window.GameJungle.bushes)
    const bushes = tacticalBushes.map(tb => {
      const isLongStrip = (tb.rx / Math.max(1, tb.ry)) >= 2.2;
      const lobes = [];
      if (isLongStrip) {
        const lobeCount = 10;
        for (let i = 0; i < lobeCount; i++) {
          const frac = (i / (lobeCount - 1)) * 2 - 1;
          lobes.push({
            ox: frac * tb.rx * 0.78 + (jungleRng() - 0.5) * 2.2,
            oy: (jungleRng() - 0.5) * tb.ry * 0.46,
            rx: tb.rx * (0.18 + jungleRng() * 0.08),
            ry: tb.ry * (0.64 + jungleRng() * 0.26),
            rot: (jungleRng() - 0.5) * 0.45
          });
        }
      } else {
        const lobeCount = 8;
        for (let i = 0; i < lobeCount; i++) {
          const a = (i / lobeCount) * Math.PI * 2 + (jungleRng() - 0.5) * 0.45;
          const rr = 0.34 + jungleRng() * 0.38;
          lobes.push({
            ox: Math.cos(a) * tb.rx * rr,
            oy: Math.sin(a) * tb.ry * rr,
            rx: tb.rx * (0.34 + jungleRng() * 0.16),
            ry: tb.ry * (0.36 + jungleRng() * 0.18),
            rot: (jungleRng() - 0.5) * 0.8
          });
        }
      }
      const blades = [];
      const bladeCount = isLongStrip ? 44 : 26;
      for (let i = 0; i < bladeCount; i++) {
        let bx, by;
        if (isLongStrip) {
          bx = ((jungleRng() * 2) - 1) * tb.rx * 0.88;
          by = ((jungleRng() * 2) - 1) * tb.ry * 0.74;
        } else {
          const ba = jungleRng() * Math.PI * 2;
          const br = Math.sqrt(jungleRng()) * 0.82;
          bx = Math.cos(ba) * tb.rx * br;
          by = Math.sin(ba) * tb.ry * br;
        }
        blades.push({
          bx, by,
          h: (isLongStrip ? 6.6 : 5.5) + jungleRng() * 4.8,
          lean: (jungleRng() - 0.5) * 4.6,
          tone: Math.floor(jungleRng() * 3)
        });
      }
      blades.sort((a, b) => a.by - b.by);
      const accents = [];
      for (let i = 0; i < 4; i++) {
        const aa = jungleRng() * Math.PI * 2;
        const ar = 0.2 + jungleRng() * 0.55;
        accents.push({
          ax: Math.cos(aa) * tb.rx * ar,
          ay: Math.sin(aa) * tb.ry * ar,
          r: 0.42 + jungleRng() * 0.30,
          col: tb.rad ? (jungleRng() > 0.45 ? '#fef08a' : '#f8fafc') : (jungleRng() > 0.45 ? '#7dd3fc' : '#d8b4fe')
        });
      }
      const pad = Math.max(tb.rx, tb.ry) + 16;
      return {
        id: tb.id,
        x: tb.mapX, y: tb.mapY,
        rx: tb.rx, ry: tb.ry,
        rot: tb.rot, rad: !!tb.rad,
        inRiver: pointToPolylineDist(tb.mapX, tb.mapY, riverPts) < 28,
        phase: jungleRng() * Math.PI * 2,
        lobes, blades, accents,
        bbox: [tb.mapX - pad, tb.mapY - pad, tb.mapX + pad, tb.mapY + pad]
      };
    });

    // 11. MICRO GRASS BLADES / WILDFLOWERS (Radiant) & ASH CRACKS (Dire)
    const turfTufts = [];
    for (let i = 0; i < 1450; i++) {
      const tx = 50 + rng() * 1180;
      const ty = 50 + rng() * 1180;
      if (tx < 265 && ty > 1015) continue;
      if (tx > 1015 && ty < 265) continue;
      if (pointToPolylineDist(tx, ty, riverPts) < 42) continue;
      if (tooCloseToAnyRoad(tx, ty, 5)) continue;
      const radSide = isRadiant(tx, ty);
      turfTufts.push({
        x: tx, y: ty, rad: radSide,
        blades: 2 + Math.floor(rng() * 3),
        h: 2.2 + rng() * 2.5,
        col: radSide
          ? (rng() > 0.35 ? 'rgba(176, 218, 92, 0.56)' : 'rgba(40, 74, 24, 0.45)')
          : (rng() > 0.45 ? 'rgba(156, 132, 118, 0.44)' : 'rgba(38, 26, 24, 0.52)'),
        flower: radSide && rng() > 0.90 ? (rng() > 0.5 ? '#fef08a' : '#bae6fd') : null,
        bbox: [tx - 7, ty - 7, tx + 7, ty + 7]
      });
    }

    // 11B. DEDICATED DECORATIVE GRASS, SHRUBS, FERNS & REEDS (non-stealth, zero collision)
    const decorRng = makeRng(20261221);

    // Extra 850 lush meadow grass tufts (without disturbing existing rng sequence)
    for (let i = 0; i < 850; i++) {
      const tx = 40 + decorRng() * 1200;
      const ty = 40 + decorRng() * 1200;
      if (tx < 268 && ty > 1012 && (tx + (1280 - ty)) < 394) continue;
      if (tx > 1012 && ty < 268 && ((1280 - tx) + ty) < 394) continue;
      if (pointToPolylineDist(tx, ty, riverPts) < 38) continue;
      if (tooCloseToAnyRoad(tx, ty, 4)) continue;
      const radSide = isRadiant(tx, ty);
      turfTufts.push({
        x: tx, y: ty, rad: radSide,
        blades: 3 + (decorRng() > 0.5 ? 1 : 0),
        h: 2.6 + decorRng() * 2.8,
        col: radSide
          ? (decorRng() > 0.3 ? 'rgba(154, 206, 78, 0.62)' : 'rgba(38, 78, 24, 0.52)')
          : (decorRng() > 0.45 ? 'rgba(128, 134, 96, 0.48)' : 'rgba(48, 36, 32, 0.50)'),
        flower: radSide && decorRng() > 0.88 ? (decorRng() > 0.5 ? '#fef08a' : (decorRng() > 0.5 ? '#f8fafc' : '#bae6fd')) : null,
        bbox: [tx - 8, ty - 8, tx + 8, ty + 8]
      });
    }

    const decorShrubs = [];

    function rotEllipseVal(px, py, cx, cy, rx, ry, rot) {
      const dx = px - cx, dy = py - cy;
      const co = Math.cos(rot), si = Math.sin(rot);
      const lx = dx * co + dy * si;
      const ly = -dx * si + dy * co;
      return Math.hypot(lx / Math.max(1, rx), ly / Math.max(1, ry));
    }

    function canPlaceDecor(x, y, roadPad, allowNearRiver) {
      if (x < 20 || x > 1260 || y < 20 || y > 1260) return false;
      if (x < 270 && y > 1010 && (x + (1280 - y)) < 392) return false;
      if (x > 1010 && y < 270 && ((1280 - x) + y) < 392) return false;
      if (tooCloseToAnyRoad(x, y, roadPad)) return false;
      const dRiv = pointToPolylineDist(x, y, riverPts);
      if (allowNearRiver) {
        if (dRiv < 18) return false;
      } else if (dRiv < 28) {
        return false;
      }
      if (dist(x, y, 636, 636) < 42) return false;
      if (x < 98 && y > 282 && y < 402) return false;
      for (let i = 0; i < turretPoints.length; i++) {
        if (dist(x, y, turretPoints[i].x, turretPoints[i].y) < 20) return false;
      }
      for (let i = 0; i < staircases.length; i++) {
        const st = staircases[i];
        if (dist(x, y, st.x, st.y) < Math.max(st.w, st.h) * 0.55 + 6) return false;
      }
      for (let i = 0; i < tacticalBushes.length; i++) {
        const tb = tacticalBushes[i];
        if (dist(x, y, tb.mapX, tb.mapY) < Math.max(tb.rx, tb.ry) + 5) return false;
      }
      if (dist(x, y, roshanPit.x, roshanPit.y) < roshanPit.r + 7) return false;
      if (dist(x, y, dragonPit.x, dragonPit.y) < dragonPit.r + 7) return false;
      for (let i = 0; i < campCrevices.length; i++) {
        if (dist(x, y, campCrevices[i].x, campCrevices[i].y) < campCrevices[i].r + 5) return false;
      }
      for (let i = 0; i < cliffs.length; i++) {
        const cl = cliffs[i].spec;
        if (rotEllipseVal(x, y, cl.x, cl.y, cl.rx * 0.90, cl.ry * 0.90, cl.rot) < 1.0) return false;
      }
      for (let i = 0; i < midLaneRocks.length; i++) {
        const mr = midLaneRocks[i].spec;
        if (dist(x, y, mr.x, mr.y) < Math.max(mr.rx, mr.ry) * 0.90) return false;
      }
      for (let i = 0; i < decorShrubs.length; i++) {
        const ds = decorShrubs[i];
        if (Math.abs(ds.x - x) < 10 && Math.abs(ds.y - y) < 10 && dist(x, y, ds.x, ds.y) < 10.0) return false;
      }
      return true;
    }

    function pushDecorShrub(x, y, kind, sc) {
      const rad = isRadiant(x, y);
      const scale = sc || (0.85 + decorRng() * 0.35);
      const ds = {
        x, y, kind, rad, s: scale,
        rot: (decorRng() - 0.5) * 0.5,
        phase: decorRng() * Math.PI * 2,
        swayable: false
      };

      if (kind === 'shrub') {
        ds.rx = (5.2 + decorRng() * 4.2) * scale;
        ds.ry = (4.0 + decorRng() * 2.8) * scale;
        ds.lobes = [];
        const lobeCount = 4 + Math.floor(decorRng() * 3);
        for (let i = 0; i < lobeCount; i++) {
          const a = (i / lobeCount) * Math.PI * 2 + (decorRng() - 0.5) * 0.5;
          const rr = 0.28 + decorRng() * 0.34;
          ds.lobes.push({
            ox: Math.cos(a) * ds.rx * rr,
            oy: Math.sin(a) * ds.ry * rr,
            rx: ds.rx * (0.42 + decorRng() * 0.18),
            ry: ds.ry * (0.44 + decorRng() * 0.18),
            rot: (decorRng() - 0.5) * 0.7
          });
        }
        ds.sprigs = [];
        const sprigCount = 5 + Math.floor(decorRng() * 4);
        for (let i = 0; i < sprigCount; i++) {
          ds.sprigs.push({
            bx: (decorRng() - 0.5) * ds.rx * 1.15,
            by: (decorRng() - 0.5) * ds.ry * 0.85,
            h: (3.2 + decorRng() * 3.0) * scale,
            lean: (decorRng() - 0.5) * 2.8 * scale,
            tone: Math.floor(decorRng() * 3)
          });
        }
        ds.dots = [];
        const dotCount = decorRng() > 0.35 ? (2 + Math.floor(decorRng() * 3)) : 0;
        for (let i = 0; i < dotCount; i++) {
          const a = decorRng() * Math.PI * 2;
          const rr = 0.18 + decorRng() * 0.52;
          ds.dots.push({
            dx: Math.cos(a) * ds.rx * rr,
            dy: Math.sin(a) * ds.ry * rr - 0.6,
            r: (0.55 + decorRng() * 0.38) * scale,
            col: rad
              ? (decorRng() > 0.5 ? '#fef08a' : (decorRng() > 0.5 ? '#f8fafc' : '#fda4af'))
              : (decorRng() > 0.5 ? '#c4b5fd' : '#fca5a5')
          });
        }
        const pad = Math.max(ds.rx, ds.ry) + 6;
        ds.bbox = [x - pad, y - pad - 4, x + pad, y + pad];
      } else if (kind === 'fern') {
        ds.fronds = [];
        const count = 5 + Math.floor(decorRng() * 3);
        const baseA = decorRng() * Math.PI * 2;
        for (let i = 0; i < count; i++) {
          ds.fronds.push({
            ang: baseA + (i / count) * Math.PI * 2 + (decorRng() - 0.5) * 0.25,
            len: (5.8 + decorRng() * 3.2) * scale,
            wid: (1.7 + decorRng() * 0.7) * scale,
            curve: (decorRng() - 0.5) * 2.4 * scale
          });
        }
        const pad = 12 * scale;
        ds.bbox = [x - pad, y - pad, x + pad, y + pad];
      } else if (kind === 'reed') {
        ds.blades = [];
        const count = 7 + Math.floor(decorRng() * 5);
        for (let i = 0; i < count; i++) {
          ds.blades.push({
            bx: (decorRng() - 0.5) * 8.2 * scale,
            by: (decorRng() - 0.5) * 3.2 * scale,
            h: (7.5 + decorRng() * 6.0) * scale,
            lean: (decorRng() - 0.5) * 4.8 * scale,
            tone: Math.floor(decorRng() * 3)
          });
        }
        ds.cattails = [];
        if (decorRng() < 0.45) {
          const ctCount = 1 + (decorRng() > 0.6 ? 1 : 0);
          for (let i = 0; i < ctCount; i++) {
            ds.cattails.push({
              bx: (decorRng() - 0.5) * 5.0 * scale,
              h: (8.8 + decorRng() * 4.2) * scale,
              lean: (decorRng() - 0.5) * 3.4 * scale
            });
          }
        }
        ds.swayable = true;
        const pad = 16 * scale;
        ds.bbox = [x - pad, y - pad - 4, x + pad, y + 4];
      } else {
        // 'clump' — lush multi-blade grass tuft with soft base mound
        ds.rx = (4.2 + decorRng() * 2.4) * scale;
        ds.ry = (2.6 + decorRng() * 1.4) * scale;
        ds.blades = [];
        const count = 7 + Math.floor(decorRng() * 4);
        for (let i = 0; i < count; i++) {
          ds.blades.push({
            bx: (decorRng() - 0.5) * 6.4 * scale,
            by: (decorRng() - 0.5) * 2.8 * scale,
            h: (4.8 + decorRng() * 4.4) * scale,
            lean: (decorRng() - 0.5) * 3.8 * scale,
            tone: Math.floor(decorRng() * 3)
          });
        }
        ds.dots = [];
        if (decorRng() > 0.52) {
          const dotCount = 1 + Math.floor(decorRng() * 3);
          for (let i = 0; i < dotCount; i++) {
            ds.dots.push({
              dx: (decorRng() - 0.5) * 7.2 * scale,
              dy: -(3.2 + decorRng() * 3.4) * scale,
              r: (0.62 + decorRng() * 0.34) * scale,
              col: rad
                ? (decorRng() > 0.5 ? '#fef08a' : (decorRng() > 0.5 ? '#f8fafc' : '#bae6fd'))
                : (decorRng() > 0.5 ? '#d8b4fe' : '#a7f3d0')
            });
          }
        }
        ds.swayable = scale >= 0.96;
        const pad = 13 * scale;
        ds.bbox = [x - pad, y - pad, x + pad, y + 6];
      }
      decorShrubs.push(ds);
    }

    // Pass 1: Lane & jungle trail shoulders
    for (let li = 0; li < mainLanes.length; li++) {
      const ln = mainLanes[li];
      for (let i = 2; i < ln.pts.length - 2; i += 2) {
        if (decorRng() > 0.62) continue;
        const prev = ln.pts[i - 1], next = ln.pts[i + 1];
        const dx = next[0] - prev[0], dy = next[1] - prev[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const side = decorRng() > 0.5 ? 1 : -1;
        const off = ln.width * 0.5 + 5 + decorRng() * 11;
        const px = ln.pts[i][0] + nx * side * off;
        const py = ln.pts[i][1] + ny * side * off;
        if (!canPlaceDecor(px, py, 4, false)) continue;
        const roll = decorRng();
        pushDecorShrub(px, py, roll < 0.55 ? 'clump' : (roll < 0.80 ? 'fern' : 'shrub'), 0.82 + decorRng() * 0.34);
      }
    }
    for (let ji = 0; ji < junglePaths.length; ji++) {
      const jp = junglePaths[ji];
      for (let i = 1; i < jp.pts.length - 1; i += 2) {
        if (decorRng() > 0.42) continue;
        const prev = jp.pts[i - 1], next = jp.pts[i + 1];
        const dx = next[0] - prev[0], dy = next[1] - prev[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const side = decorRng() > 0.5 ? 1 : -1;
        const off = jp.width * 0.5 + 5 + decorRng() * 10;
        const px = jp.pts[i][0] + nx * side * off;
        const py = jp.pts[i][1] + ny * side * off;
        if (!canPlaceDecor(px, py, 3, false)) continue;
        const roll = decorRng();
        pushDecorShrub(px, py, roll < 0.52 ? 'clump' : (roll < 0.78 ? 'fern' : 'shrub'), 0.80 + decorRng() * 0.36);
      }
    }

    // Pass 2: Riverbanks (sedge reeds & bank clumps)
    for (let i = 0; i < riverShorePoly.length; i += 2) {
      if (decorRng() > 0.66) continue;
      const p = riverShorePoly[i];
      const px = p[0] + (decorRng() - 0.5) * 6;
      const py = p[1] + (decorRng() - 0.5) * 6;
      if (!canPlaceDecor(px, py, 4, true)) continue;
      pushDecorShrub(px, py, decorRng() < 0.68 ? 'reed' : 'clump', 0.85 + decorRng() * 0.36);
    }

    // Pass 3: Cliff bases, camp crevices, boss pit exteriors & mid-lane rock bases
    for (let ci = 0; ci < cliffs.length; ci++) {
      const cl = cliffs[ci].spec;
      const count = 3 + (decorRng() > 0.45 ? 1 : 0);
      const co = Math.cos(cl.rot), si = Math.sin(cl.rot);
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2 + decorRng() * 0.7;
        const rr = 1.06 + decorRng() * 0.14;
        const lx = Math.cos(a) * cl.rx * rr;
        const ly = Math.sin(a) * cl.ry * rr;
        const px = cl.x + lx * co - ly * si;
        const py = cl.y + lx * si + ly * co + cl.h * 0.22;
        if (!canPlaceDecor(px, py, 3, false)) continue;
        const roll = decorRng();
        pushDecorShrub(px, py, roll < 0.42 ? 'shrub' : (roll < 0.72 ? 'fern' : 'clump'), 0.86 + decorRng() * 0.34);
      }
    }
    for (let i = 0; i < campCrevices.length; i++) {
      const cc = campCrevices[i];
      const count = 2 + (decorRng() > 0.55 ? 1 : 0);
      for (let k = 0; k < count; k++) {
        const a = cc.openAngle + 1.05 + (k / Math.max(1, count - 1)) * (Math.PI * 2 - 2.1) + (decorRng() - 0.5) * 0.3;
        const rr = cc.r + 13 + decorRng() * 7;
        const px = cc.x + Math.cos(a) * rr;
        const py = cc.y + Math.sin(a) * rr * 0.90;
        if (!canPlaceDecor(px, py, 3, false)) continue;
        const roll = decorRng();
        pushDecorShrub(px, py, roll < 0.40 ? 'shrub' : (roll < 0.72 ? 'fern' : 'clump'), 0.82 + decorRng() * 0.30);
      }
    }
    for (const pit of [
      { x: roshanPit.x, y: roshanPit.y, r: roshanPit.r, open: Math.PI * 0.62 },
      { x: dragonPit.x, y: dragonPit.y, r: dragonPit.r, open: -Math.PI * 0.44 }
    ]) {
      for (let k = 0; k < 6; k++) {
        const a = pit.open + 0.85 + (k / 5) * (Math.PI * 2 - 1.7) + (decorRng() - 0.5) * 0.25;
        const rr = pit.r + 17 + decorRng() * 9;
        const px = pit.x + Math.cos(a) * rr;
        const py = pit.y + Math.sin(a) * rr;
        if (!canPlaceDecor(px, py, 3, true)) continue;
        pushDecorShrub(px, py, decorRng() < 0.45 ? 'shrub' : 'clump', 0.86 + decorRng() * 0.32);
      }
    }
    for (let i = 0; i < midLaneRocks.length; i++) {
      const mr = midLaneRocks[i].spec;
      for (let k = 0; k < 3; k++) {
        const a = decorRng() * Math.PI * 2;
        const rr = Math.max(mr.rx, mr.ry) + 6 + decorRng() * 7;
        const px = mr.x + Math.cos(a) * rr;
        const py = mr.y + Math.sin(a) * rr * 0.85;
        if (!canPlaceDecor(px, py, 3, true)) continue;
        pushDecorShrub(px, py, decorRng() < 0.5 ? 'clump' : 'fern', 0.76 + decorRng() * 0.26);
      }
    }

    // Pass 4: Outer base fortress wall edges
    const wallDecorSegs = [
      [22, 994, 72, 994, 0, -1],
      [148, 994, 198, 1044, 0.7, -0.7],
      [244, 1090, 286, 1134, 0.7, -0.7],
      [286, 1206, 286, 1254, 1, 0],
      [1258, 286, 1208, 286, 0, 1],
      [1132, 286, 1082, 236, -0.7, 0.7],
      [1036, 190, 994, 146, -0.7, 0.7],
      [994, 74, 994, 26, -1, 0]
    ];
    for (let si = 0; si < wallDecorSegs.length; si++) {
      const [ax, ay, bx, by, nx, ny] = wallDecorSegs[si];
      for (let k = 0; k < 4; k++) {
        const t = (k + 0.5) / 4;
        const px = lerp(ax, bx, t) + nx * (decorRng() * 8);
        const py = lerp(ay, by, t) + ny * (decorRng() * 8);
        if (!canPlaceDecor(px, py, 4, false)) continue;
        pushDecorShrub(px, py, decorRng() < 0.52 ? 'shrub' : 'clump', 0.80 + decorRng() * 0.30);
      }
    }

    // Pass 5: Meadow & forest clearing natural clusters (2-3 tufts per group)
    for (let g = 0; g < 62; g++) {
      const gx = 36 + decorRng() * 1208;
      const gy = 36 + decorRng() * 1208;
      const groupCount = 2 + (decorRng() > 0.55 ? 1 : 0);
      for (let k = 0; k < groupCount; k++) {
        const a = decorRng() * Math.PI * 2;
        const rr = k === 0 ? 0 : (11 + decorRng() * 12);
        const px = gx + Math.cos(a) * rr;
        const py = gy + Math.sin(a) * rr;
        if (!canPlaceDecor(px, py, 5, false)) continue;
        const roll = decorRng();
        pushDecorShrub(px, py, roll < 0.48 ? 'clump' : (roll < 0.78 ? 'shrub' : 'fern'), 0.82 + decorRng() * 0.38);
      }
    }

    decorShrubs.sort((a, b) => a.y - b.y);

    // 12. LANDMARK PROPS (Crystal outcrops, Secret Shop huts, Neutral Camp stones)
    const huts = [
      { x: 242, y: 505, rad: true },  // Radiant jungle hut
      { x: 862, y: 295, rad: false }  // Dire jungle hut
    ];

    // 13. BRAZIERS & LAVA GLOWS
    const braziers = [
      // Radiant base gates (cool aqua-emerald)
      { x: 76, y: 1008, team: 'rad' }, { x: 144, y: 1008, team: 'rad' },
      { x: 184, y: 1042, team: 'rad' }, { x: 238, y: 1096, team: 'rad' },
      { x: 272, y: 1136, team: 'rad' }, { x: 272, y: 1204, team: 'rad' },
      // Dire base gates (warm fiery crimson-orange)
      { x: 1008, y: 76, team: 'dire' }, { x: 1008, y: 144, team: 'dire' },
      { x: 1042, y: 184, team: 'dire' }, { x: 1096, y: 238, team: 'dire' },
      { x: 1136, y: 272, team: 'dire' }, { x: 1204, y: 272, team: 'dire' },
      // Roshan pit & river mouth torches
      { x: 432, y: 422, team: 'fire' }, { x: 492, y: 428, team: 'fire' },
      // Subtle path markers
      { x: 215, y: 438, team: 'rad' }, { x: 745, y: 838, team: 'rad' },
      { x: 658, y: 318, team: 'dire' }, { x: 985, y: 655, team: 'dire' }
    ].map(b => ({ ...b, phase: rng() * Math.PI * 2, bbox: [b.x - 28, b.y - 28, b.x + 28, b.y + 28] }));
    // Dragon Pit mouth torches (separate RNG to preserve existing brazier phases)
    braziers.push(
      { x: 856, y: 804, team: 'fire', phase: jungleRng() * Math.PI * 2, bbox: [856 - 28, 804 - 28, 856 + 28, 804 + 28] },
      { x: 916, y: 810, team: 'fire', phase: jungleRng() * Math.PI * 2, bbox: [916 - 28, 810 - 28, 916 + 28, 810 + 28] }
    );

    const turretPads = turretPoints.map(tp => ({
      x: tp.x, y: tp.y,
      team: tp.team || (isRadiant(tp.x, tp.y) ? 'blue' : 'red'),
      bbox: [tp.x - 22, tp.y - 22, tp.x + 22, tp.y + 22]
    }));

    return {
      blue, red, puddles, turretPads, isRadiant,
      radiantClipPoly, mainLanes, junglePaths, allRoadPolys,
      riverPts, riverShorePoly, riverShallowPoly, riverMainPoly, riverDeepPoly,
      riverBbox, riverRipples, riverRocks, fordStones, runes,
      roshanPit, dragonPit, campCrevices, midLaneRocks, radiantBarracks, direBarracks, huts,
      meadowPatches, laneStones, dirtPebbles, turfTufts, decorShrubs,
      cliffs, staircases, trees, bushes, braziers
    };
  }

  // -------------------------------------------------------------------------
  // DRAWING PRIMITIVES
  // -------------------------------------------------------------------------
  function drawCliffShape(ctx, cl, isHigh, stonePattern, grassPattern) {
    const rad = cl.spec.rad;
    ctx.fillStyle = rad ? 'rgba(18, 30, 14, 0.38)' : 'rgba(14, 8, 8, 0.44)';
    fillClosedPoly(ctx, cl.basePts.map(p => [p[0] + 2.2, p[1] + 4.5]));
    ctx.fill();

    for (let i = 0; i < cl.wallFacets.length; i++) {
      const wf = cl.wallFacets[i];
      ctx.fillStyle = wf.col;
      fillClosedPoly(ctx, wf.quad);
      ctx.fill();
      if (isHigh) {
        ctx.strokeStyle = rad ? 'rgba(26, 36, 22, 0.55)' : 'rgba(22, 14, 14, 0.62)';
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }

    ctx.strokeStyle = rad ? '#263320' : '#1e1514';
    ctx.lineWidth = 1.1;
    fillClosedPoly(ctx, cl.basePts);
    ctx.stroke();

    ctx.fillStyle = isHigh && stonePattern ? stonePattern : (rad ? '#809074' : '#65544d');
    fillClosedPoly(ctx, cl.topPts);
    ctx.fill();
    ctx.fillStyle = rad ? 'rgba(148, 166, 128, 0.25)' : 'rgba(128, 106, 98, 0.22)';
    ctx.fill();
    ctx.strokeStyle = rad ? '#263320' : '#201614';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    if (isHigh) {
      ctx.strokeStyle = rad ? 'rgba(222, 236, 186, 0.34)' : 'rgba(196, 168, 152, 0.22)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      const sIdx = Math.floor(cl.topPts.length * 0.52);
      ctx.moveTo(cl.topPts[sIdx][0], cl.topPts[sIdx][1]);
      for (let i = sIdx + 1; i < cl.topPts.length; i++) ctx.lineTo(cl.topPts[i][0], cl.topPts[i][1]);
      for (let i = 0; i < Math.floor(cl.topPts.length * 0.16); i++) ctx.lineTo(cl.topPts[i][0], cl.topPts[i][1]);
      ctx.stroke();
    }

    if (isHigh && grassPattern) {
      ctx.fillStyle = grassPattern;
      fillClosedPoly(ctx, cl.turfPts);
      ctx.fill();
      ctx.fillStyle = rad ? 'rgba(116, 168, 56, 0.22)' : 'rgba(54, 38, 34, 0.22)';
      ctx.fill();
    } else {
      ctx.fillStyle = rad ? '#6b9a38' : '#644f45';
      fillClosedPoly(ctx, cl.turfPts);
      ctx.fill();
    }

    if (isHigh) {
      ctx.fillStyle = rad ? 'rgba(168, 212, 86, 0.20)' : 'rgba(148, 120, 108, 0.16)';
      fillClosedPoly(ctx, cl.innerTurfPts);
      ctx.fill();
      ctx.strokeStyle = rad ? 'rgba(34, 54, 24, 0.42)' : 'rgba(28, 18, 16, 0.48)';
      ctx.lineWidth = 0.7;
      fillClosedPoly(ctx, cl.turfPts);
      ctx.stroke();

      for (let i = 0; i < cl.overhangs.length; i++) {
        const md = cl.overhangs[i];
        ctx.fillStyle = md.col;
        fillClosedPoly(ctx, md.pts);
        ctx.fill();
      }
      for (let i = 0; i < cl.topRocks.length; i++) {
        const rk = cl.topRocks[i];
        ctx.fillStyle = rad ? '#6f7e69' : '#584843';
        ctx.beginPath();
        ctx.ellipse(rk.x, rk.y, rk.r, rk.r * 0.68, rk.rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rad ? '#263420' : '#1f1614';
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }
    }
  }

  function drawStaircase(ctx, st, isHigh) {
    ctx.save();
    ctx.translate(st.x, st.y);
    ctx.rotate(st.angle);

    const hw = st.w * 0.5;
    const hh = st.h * 0.5;

    // Ground shadow
    ctx.fillStyle = 'rgba(12, 16, 12, 0.34)';
    ctx.fillRect(-hw - 2, -hh + 2, st.w + 4, st.h + 2);

    // Base slab
    ctx.fillStyle = st.rad ? '#8e997e' : '#73615a';
    ctx.strokeStyle = st.rad ? '#323f2b' : '#261b19';
    ctx.lineWidth = 0.9;
    ctx.fillRect(-hw, -hh, st.w, st.h);
    ctx.strokeRect(-hw, -hh, st.w, st.h);

    // Step risers
    const stepH = st.h / st.steps;
    for (let i = 0; i < st.steps; i++) {
      const y0 = -hh + i * stepH;
      const shade = i % 2 === 0
        ? (st.rad ? '#a5b092' : '#89746b')
        : (st.rad ? '#7e8a6f' : '#65544d');
      ctx.fillStyle = shade;
      ctx.fillRect(-hw + 1, y0 + 0.5, st.w - 2, stepH - 1);
      ctx.strokeStyle = st.rad ? 'rgba(34, 46, 26, 0.55)' : 'rgba(26, 18, 16, 0.62)';
      ctx.lineWidth = isHigh ? 0.75 : 0.55;
      ctx.beginPath();
      ctx.moveTo(-hw + 1, y0 + stepH);
      ctx.lineTo(hw - 1, y0 + stepH);
      ctx.stroke();
    }

    // Side stone balustrades
    ctx.fillStyle = st.rad ? '#758268' : '#584943';
    ctx.strokeStyle = st.rad ? '#2a3624' : '#1e1513';
    ctx.lineWidth = 0.75;
    ctx.fillRect(-hw - 3, -hh - 1, 4.5, st.h + 2);
    ctx.strokeRect(-hw - 3, -hh - 1, 4.5, st.h + 2);
    ctx.fillRect(hw - 1.5, -hh - 1, 4.5, st.h + 2);
    ctx.strokeRect(hw - 1.5, -hh - 1, 4.5, st.h + 2);

    ctx.restore();
  }

  function drawRadiantTree(ctx, t, isHigh) {
    const s = t.s;
    const x = t.x, y = t.y;
    ctx.fillStyle = 'rgba(14, 28, 10, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x + 2.8 * s, y + 3.8 * s, 9.8 * s, 5.4 * s, 0.25, 0, Math.PI * 2);
    ctx.fill();

    if (isHigh) {
      ctx.fillStyle = '#4a321e';
      ctx.fillRect(x - 1.4 * s, y - 2 * s, 2.8 * s, 5 * s);
    }

    const baseCols = ['#24541c', '#2a6021', '#1f4919'];
    const midCols = ['#3f7c28', '#48892c', '#366f24'];
    const topCols = ['#6ba935', '#76b63b', '#5e992e'];
    const ti = t.shade % 3;

    const tiers = [
      { oy: 0, r: 9.8, col: baseCols[ti] },
      { oy: -4.2, r: 7.4, col: midCols[ti] },
      { oy: -8.2, r: 5.0, col: topCols[ti] }
    ];

    for (let k = 0; k < tiers.length; k++) {
      const tr = tiers[k];
      const cy = y + tr.oy * s;
      const rad = tr.r * s;
      ctx.fillStyle = tr.col;
      ctx.beginPath();
      const spikes = 7;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI * 0.5;
        const rr = (i % 2 === 0) ? rad : rad * 0.66;
        const px = x + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 0.88;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      if (isHigh || k === 0) {
        ctx.strokeStyle = '#183314';
        ctx.lineWidth = isHigh ? 0.75 : 0.9;
        ctx.stroke();
      }
    }

    if (isHigh) {
      ctx.fillStyle = 'rgba(190, 232, 102, 0.36)';
      ctx.beginPath();
      ctx.arc(x - 1.4 * s, y - 9.4 * s, 2.3 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDireTree(ctx, t, isHigh) {
    const s = t.s;
    const x = t.x, y = t.y;
    ctx.fillStyle = 'rgba(16, 10, 10, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x + 2.8 * s, y + 3.8 * s, 9.2 * s, 5.0 * s, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2d1f1c';
    ctx.fillRect(x - 1.4 * s, y - 2.5 * s, 2.8 * s, 6 * s);

    const baseCols = ['#382823', '#423029', '#31231e'];
    const midCols = ['#523c34', '#5c443c', '#4a352f'];
    const topCols = ['#72584c', '#7c6154', '#664d43'];
    const ti = t.shade % 3;

    // Jagged deadwood silhouette matching Dire pines
    const tiers = [
      { oy: 0.2, r: 9.2, col: baseCols[ti] },
      { oy: -4.2, r: 6.9, col: midCols[ti] },
      { oy: -8.6, r: 4.5, col: topCols[ti] }
    ];
    for (let k = 0; k < tiers.length; k++) {
      const tr = tiers[k];
      const cy = y + tr.oy * s;
      const rad = tr.r * s;
      ctx.fillStyle = tr.col;
      ctx.beginPath();
      const spikes = 6;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI * 0.5;
        const rr = (i % 2 === 0) ? rad : rad * 0.48;
        const px = x + Math.cos(a) * rr * (i % 2 === 0 ? 1.06 : 1);
        const py = cy + Math.sin(a) * rr * 0.90;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      if (isHigh || k === 0) {
        ctx.strokeStyle = '#1b110f';
        ctx.lineWidth = isHigh ? 0.78 : 0.95;
        ctx.stroke();
      }
    }

    if (isHigh) {
      ctx.strokeStyle = 'rgba(192, 166, 152, 0.30)';
      ctx.lineWidth = 0.7 * s;
      ctx.beginPath();
      ctx.moveTo(x - 1.2 * s, y - 10 * s);
      ctx.lineTo(x + 0.5 * s, y - 4 * s);
      ctx.stroke();
    }
  }

  function drawBush(ctx, b, isHigh) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);

    // River bushes sit organically on a shallow water ripple + damp mossy stone rim
    if (b.inRiver) {
      ctx.strokeStyle = 'rgba(186, 236, 255, 0.42)';
      ctx.lineWidth = isHigh ? 0.9 : 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0.6, b.rx * 1.10, b.ry * 1.24, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(42, 68, 58, 0.66)';
      ctx.beginPath();
      ctx.ellipse(0, 1.0, b.rx * 1.02, b.ry * 1.06, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft organic ground shadow
    ctx.fillStyle = b.rad ? 'rgba(8, 24, 10, 0.38)' : 'rgba(10, 14, 12, 0.44)';
    ctx.beginPath();
    ctx.ellipse(1.6, 2.4, b.rx * 1.06, b.ry * 1.06, 0, 0, Math.PI * 2);
    ctx.fill();

    const baseCol = b.rad ? '#1a4722' : '#23362a';
    const midCol = b.rad ? '#2b7330' : '#35523d';
    const crownCol = b.rad ? '#4e9c2c' : '#4e6e50';
    const hiCol = b.rad ? '#74bd36' : '#6c8e69';
    const bladeCols = b.rad
      ? ['#245e27', '#428f28', '#98d93c']
      : ['#2c4732', '#47684b', '#81a67d'];

    // Outer scalloped shrub lobes
    const lobes = b.lobes || [];
    ctx.fillStyle = baseCol;
    for (let i = 0; i < lobes.length; i++) {
      const lb = lobes[i];
      ctx.beginPath();
      ctx.ellipse(lb.ox, lb.oy + 0.9, lb.rx * 1.10, lb.ry * 1.08, lb.rot, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core dark foliage bed
    ctx.beginPath();
    ctx.ellipse(0, 0.4, b.rx * 0.96, b.ry * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mid-tone overlapping leaf clusters
    ctx.fillStyle = midCol;
    for (let i = 0; i < lobes.length; i++) {
      const lb = lobes[i];
      ctx.beginPath();
      ctx.ellipse(lb.ox * 0.84 - 0.5, lb.oy * 0.84 - 0.7, lb.rx * 0.86, lb.ry * 0.84, lb.rot, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered crown highlights
    ctx.fillStyle = crownCol;
    for (let i = 0; i < lobes.length; i += 2) {
      const lb = lobes[i];
      ctx.beginPath();
      ctx.ellipse(lb.ox * 0.56 - 0.8, lb.oy * 0.56 - 0.9, lb.rx * 0.62, lb.ry * 0.58, lb.rot, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.ellipse(-b.rx * 0.14, -b.ry * 0.18, b.rx * 0.46, b.ry * 0.40, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Subtle soft glowing edge so stealth zones remain readable
    ctx.strokeStyle = b.rad ? 'rgba(134, 239, 172, 0.24)' : 'rgba(148, 197, 154, 0.20)';
    ctx.lineWidth = isHigh ? 0.55 : 0.75;
    ctx.beginPath();
    ctx.ellipse(0, 0, b.rx * 0.97, b.ry * 0.97, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (isHigh) {
      // Tapered filled tall-grass blades (sharp painterly MOBA foliage)
      const blades = b.blades || [];
      for (let i = 0; i < blades.length; i++) {
        const bl = blades[i];
        const hw = bl.tone === 2 ? 0.42 : 0.62;
        const h = bl.h * 0.72;
        const lean = bl.lean * 0.65;
        ctx.fillStyle = bladeCols[bl.tone] || bladeCols[1];
        ctx.beginPath();
        ctx.moveTo(bl.bx - hw, bl.by + 0.6);
        ctx.quadraticCurveTo(bl.bx + lean * 0.35 - hw * 0.35, bl.by - h * 0.55, bl.bx + lean, bl.by - h);
        ctx.quadraticCurveTo(bl.bx + lean * 0.35 + hw * 0.35, bl.by - h * 0.55, bl.bx + hw, bl.by + 0.6);
        ctx.closePath();
        ctx.fill();
      }

      // Delicate tiny blossoms (Radiant) or pale forest spores (Dire)
      const accents = b.accents || [];
      for (let i = 0; i < accents.length; i++) {
        const ac = accents[i];
        ctx.fillStyle = ac.col;
        if (b.rad) {
          for (let p = 0; p < 4; p++) {
            const pa = (p * Math.PI) / 2;
            ctx.beginPath();
            ctx.arc(ac.ax + Math.cos(pa) * ac.r * 0.75, ac.ay - 1.2 + Math.sin(pa) * ac.r * 0.75, ac.r * 0.62, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(ac.ax, ac.ay - 1.2, ac.r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(ac.ax, ac.ay - 1.2, ac.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    }
    ctx.restore();
  }

  function drawDecorShrub(ctx, ds) {
    const rad = ds.rad;
    ctx.save();
    ctx.translate(ds.x, ds.y);

    if (ds.kind === 'shrub') {
      ctx.rotate(ds.rot);
      ctx.fillStyle = rad ? 'rgba(12, 26, 10, 0.30)' : 'rgba(14, 10, 10, 0.36)';
      ctx.beginPath();
      ctx.ellipse(1.0, 1.8, ds.rx * 1.05, ds.ry * 0.98, 0, 0, Math.PI * 2);
      ctx.fill();

      const baseCol = rad ? '#214d22' : '#2a3a2d';
      const midCol = rad ? '#377a2e' : '#3d543f';
      const crownCol = rad ? '#5da633' : '#566f53';
      const hiCol = rad ? '#84c843' : '#738f6e';
      const lobes = ds.lobes;

      ctx.fillStyle = baseCol;
      for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        ctx.beginPath();
        ctx.ellipse(lb.ox, lb.oy + 0.6, lb.rx * 1.04, lb.ry * 1.02, lb.rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = midCol;
      for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        ctx.beginPath();
        ctx.ellipse(lb.ox * 0.80 - 0.3, lb.oy * 0.80 - 0.5, lb.rx * 0.82, lb.ry * 0.80, lb.rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crownCol;
      for (let i = 0; i < lobes.length; i += 2) {
        const lb = lobes[i];
        ctx.beginPath();
        ctx.ellipse(lb.ox * 0.45 - 0.5, lb.oy * 0.45 - 0.8, lb.rx * 0.62, lb.ry * 0.58, lb.rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = hiCol;
      ctx.beginPath();
      ctx.ellipse(-ds.rx * 0.16, -ds.ry * 0.22, ds.rx * 0.42, ds.ry * 0.36, -0.15, 0, Math.PI * 2);
      ctx.fill();

      const bladeCols = rad ? ['#2b6b29', '#4c982d', '#a3dc42'] : ['#334b35', '#4f6d4f', '#89a882'];
      for (let i = 0; i < ds.sprigs.length; i++) {
        const sp = ds.sprigs[i];
        ctx.fillStyle = bladeCols[sp.tone] || bladeCols[1];
        ctx.beginPath();
        ctx.moveTo(sp.bx - 0.45, sp.by + 0.5);
        ctx.quadraticCurveTo(sp.bx + sp.lean * 0.35, sp.by - sp.h * 0.55, sp.bx + sp.lean, sp.by - sp.h);
        ctx.quadraticCurveTo(sp.bx + sp.lean * 0.35 + 0.35, sp.by - sp.h * 0.55, sp.bx + 0.45, sp.by + 0.5);
        ctx.closePath();
        ctx.fill();
      }

      for (let i = 0; i < ds.dots.length; i++) {
        const dt = ds.dots[i];
        ctx.fillStyle = dt.col;
        ctx.beginPath();
        ctx.arc(dt.dx, dt.dy, dt.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ds.kind === 'fern') {
      ctx.fillStyle = rad ? 'rgba(12, 26, 10, 0.24)' : 'rgba(14, 10, 10, 0.30)';
      ctx.beginPath();
      ctx.ellipse(0.8, 1.2, 6.2 * ds.s, 4.4 * ds.s, 0, 0, Math.PI * 2);
      ctx.fill();

      const leafCol = rad ? '#3f842c' : '#445e45';
      const veinCol = rad ? '#8fd14f' : '#7ea07b';
      for (let i = 0; i < ds.fronds.length; i++) {
        const fr = ds.fronds[i];
        ctx.save();
        ctx.rotate(fr.ang);
        ctx.fillStyle = leafCol;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(fr.len * 0.45, fr.curve - fr.wid, fr.len, fr.curve);
        ctx.quadraticCurveTo(fr.len * 0.45, fr.curve + fr.wid, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = veinCol;
        ctx.lineWidth = 0.52;
        ctx.beginPath();
        ctx.moveTo(0.4, 0);
        ctx.quadraticCurveTo(fr.len * 0.45, fr.curve * 0.85, fr.len * 0.90, fr.curve);
        ctx.stroke();
        ctx.restore();
      }
    } else if (ds.kind === 'reed') {
      ctx.fillStyle = 'rgba(26, 54, 48, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0.8, 6.4 * ds.s, 2.8 * ds.s, 0, 0, Math.PI * 2);
      ctx.fill();

      const reedCols = rad ? ['#2d6430', '#4f8f3a', '#a3d95a'] : ['#334e3a', '#516f51', '#8eab84'];
      for (let i = 0; i < ds.blades.length; i++) {
        const bl = ds.blades[i];
        ctx.fillStyle = reedCols[bl.tone] || reedCols[1];
        ctx.beginPath();
        ctx.moveTo(bl.bx - 0.5, bl.by + 0.4);
        ctx.quadraticCurveTo(bl.bx + bl.lean * 0.45, bl.by - bl.h * 0.58, bl.bx + bl.lean, bl.by - bl.h);
        ctx.quadraticCurveTo(bl.bx + bl.lean * 0.45 + 0.4, bl.by - bl.h * 0.58, bl.bx + 0.5, bl.by + 0.4);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < ds.cattails.length; i++) {
        const ct = ds.cattails[i];
        ctx.strokeStyle = rad ? '#3f6b2a' : '#43583c';
        ctx.lineWidth = 0.72;
        ctx.beginPath();
        ctx.moveTo(ct.bx, 0.4);
        ctx.quadraticCurveTo(ct.bx + ct.lean * 0.4, -ct.h * 0.55, ct.bx + ct.lean, -ct.h);
        ctx.stroke();
        ctx.fillStyle = '#5c3a21';
        ctx.beginPath();
        ctx.ellipse(ct.bx + ct.lean * 0.88, -ct.h * 0.88, 1.05 * ds.s, 2.1 * ds.s, ct.lean * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // 'clump'
      ctx.fillStyle = rad ? 'rgba(12, 26, 10, 0.24)' : 'rgba(14, 10, 10, 0.30)';
      ctx.beginPath();
      ctx.ellipse(0.6, 1.2, ds.rx * 1.1, ds.ry * 1.05, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rad ? '#265624' : '#2d4030';
      ctx.beginPath();
      ctx.ellipse(0, 0.3, ds.rx, ds.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      const bladeCols = rad ? ['#2b6b29', '#4c982d', '#a3dc42'] : ['#334b35', '#4f6d4f', '#89a882'];
      for (let i = 0; i < ds.blades.length; i++) {
        const bl = ds.blades[i];
        const hw = bl.tone === 2 ? 0.38 : 0.54;
        ctx.fillStyle = bladeCols[bl.tone] || bladeCols[1];
        ctx.beginPath();
        ctx.moveTo(bl.bx - hw, bl.by + 0.5);
        ctx.quadraticCurveTo(bl.bx + bl.lean * 0.38 - hw * 0.3, bl.by - bl.h * 0.56, bl.bx + bl.lean, bl.by - bl.h);
        ctx.quadraticCurveTo(bl.bx + bl.lean * 0.38 + hw * 0.3, bl.by - bl.h * 0.56, bl.bx + hw, bl.by + 0.5);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < ds.dots.length; i++) {
        const dt = ds.dots[i];
        ctx.fillStyle = dt.col;
        ctx.beginPath();
        ctx.arc(dt.dx, dt.dy, dt.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawWaterfall(ctx, isHigh) {
    ctx.save();
    // Cliff rock shelf left of river start
    ctx.fillStyle = '#475753';
    ctx.strokeStyle = '#1b2625';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.lineTo(66, 316);
    ctx.lineTo(74, 384);
    ctx.lineTo(0, 396);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cascading water sheet
    const wfGrad = ctx.createLinearGradient(12, 326, 108, 368);
    wfGrad.addColorStop(0, '#c8f2ff');
    wfGrad.addColorStop(0.35, '#59bae0');
    wfGrad.addColorStop(1, 'rgba(45, 130, 174, 0.2)');
    ctx.fillStyle = wfGrad;
    ctx.beginPath();
    ctx.moveTo(16, 318);
    ctx.lineTo(82, 342);
    ctx.lineTo(96, 376);
    ctx.lineTo(28, 356);
    ctx.closePath();
    ctx.fill();

    // White foam spray pool
    ctx.fillStyle = isHigh ? 'rgba(224, 248, 255, 0.72)' : 'rgba(205, 240, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(90, 366, 22, 11, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRoshanPit(ctx, pit, isHigh, stonePattern) {
    const gm = pit.geom;
    const r = pit.r;

    // Dark cavern floor glowing warmly inside mouth
    const floorG = ctx.createRadialGradient(pit.x + 2, pit.y - 4, 3, pit.x, pit.y, r * 0.96);
    floorG.addColorStop(0, 'rgba(234, 96, 32, 0.85)');
    floorG.addColorStop(0.28, 'rgba(116, 42, 24, 0.92)');
    floorG.addColorStop(0.68, 'rgba(34, 26, 26, 0.94)');
    floorG.addColorStop(1, 'rgba(36, 78, 108, 0)');
    ctx.fillStyle = floorG;
    ctx.beginPath();
    ctx.arc(pit.x, pit.y, r * 0.96, 0, Math.PI * 2);
    ctx.fill();

    // Rugged obsidian rock horseshoe
    ctx.fillStyle = 'rgba(10, 6, 8, 0.48)';
    fillClosedPoly(ctx, gm.basePoly.map(p => [p[0] + 2, p[1] + 4]));
    ctx.fill();

    ctx.fillStyle = '#2d2221';
    fillClosedPoly(ctx, gm.basePoly);
    ctx.fill();
    ctx.strokeStyle = '#140e0e';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.fillStyle = isHigh && stonePattern ? stonePattern : '#5e4e49';
    fillClosedPoly(ctx, gm.ringPoly);
    ctx.fill();
    ctx.fillStyle = 'rgba(112, 92, 84, 0.28)';
    ctx.fill();
    ctx.strokeStyle = '#1a1211';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.fillStyle = '#40322f';
    fillClosedPoly(ctx, gm.topRidge);
    ctx.fill();

    if (isHigh) {
      ctx.strokeStyle = 'rgba(18, 12, 12, 0.62)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 1; i < gm.outerPts.length - 1; i += 2) {
        ctx.moveTo(gm.innerPts[i][0], gm.innerPts[i][1]);
        ctx.lineTo(gm.outerPts[i][0], gm.outerPts[i][1]);
      }
      ctx.stroke();
    }

    // Glowing fire pit embers inside cave
    const eg = ctx.createRadialGradient(pit.x + 2, pit.y - 2, 1, pit.x + 2, pit.y - 2, 16);
    eg.addColorStop(0, '#fef08a');
    eg.addColorStop(0.45, '#f97316');
    eg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(pit.x + 2, pit.y - 2, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDragonPit(ctx, pit, isHigh, stonePattern) {
    const gm = pit.geom;
    const r = pit.r;

    // Scorched basalt cavern floor glowing amber inside dragon's lair
    const floorG = ctx.createRadialGradient(pit.x, pit.y, 4, pit.x, pit.y, r * 1.02);
    floorG.addColorStop(0, 'rgba(245, 118, 30, 0.86)');
    floorG.addColorStop(0.30, 'rgba(130, 42, 20, 0.92)');
    floorG.addColorStop(0.68, 'rgba(38, 28, 26, 0.95)');
    floorG.addColorStop(1, 'rgba(36, 62, 42, 0)');
    ctx.fillStyle = floorG;
    ctx.beginPath();
    ctx.arc(pit.x, pit.y, r * 1.02, 0, Math.PI * 2);
    ctx.fill();

    // Subtle concentric ancient dragon rune circle & magma cracks
    if (isHigh) {
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pit.x, pit.y, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(253, 186, 116, 0.45)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < pit.cracks.length; i++) {
        const cr = pit.cracks[i];
        ctx.beginPath();
        ctx.moveTo(cr.x1, cr.y1);
        ctx.lineTo(cr.xm, cr.ym);
        ctx.lineTo(cr.x2, cr.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rugged 2.5D volcanic stone horseshoe wall
    ctx.fillStyle = 'rgba(10, 6, 8, 0.50)';
    fillClosedPoly(ctx, gm.basePoly.map(p => [p[0] + 2, p[1] + 4.5]));
    ctx.fill();

    ctx.fillStyle = '#2a201e';
    fillClosedPoly(ctx, gm.basePoly);
    ctx.fill();
    ctx.strokeStyle = '#140c0a';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.fillStyle = isHigh && stonePattern ? stonePattern : '#5a4a42';
    fillClosedPoly(ctx, gm.ringPoly);
    ctx.fill();
    ctx.fillStyle = 'rgba(98, 72, 56, 0.34)';
    ctx.fill();
    ctx.strokeStyle = '#1b110f';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.fillStyle = '#3d2f2b';
    fillClosedPoly(ctx, gm.topRidge);
    ctx.fill();

    // Jagged sculpted basalt spires along outer wall ridge
    for (let i = 0; i < pit.fangs.length; i++) {
      const f = pit.fangs[i];
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      // Faceted shaded base slab
      ctx.fillStyle = '#241a18';
      ctx.beginPath();
      ctx.moveTo(-f.rx * 1.05, f.ry * 0.55);
      ctx.lineTo(-f.rx * 0.65, -f.h * 0.25);
      ctx.lineTo(f.rx * 0.55, -f.h * 0.30);
      ctx.lineTo(f.rx * 1.10, f.ry * 0.52);
      ctx.lineTo(0, f.ry * 0.92);
      ctx.closePath();
      ctx.fill();
      // Lit angular spire face
      ctx.fillStyle = '#5e4b43';
      ctx.strokeStyle = '#1b110f';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-f.rx * 0.85, f.ry * 0.38);
      ctx.lineTo(-f.rx * 0.20, -f.h * 0.68);
      ctx.lineTo(f.rx * 0.65, -f.h * 0.32);
      ctx.lineTo(f.rx * 0.82, f.ry * 0.40);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Highlight bevel edge
      ctx.fillStyle = '#7e6659';
      ctx.beginPath();
      ctx.moveTo(-f.rx * 0.65, f.ry * 0.22);
      ctx.lineTo(-f.rx * 0.20, -f.h * 0.62);
      ctx.lineTo(f.rx * 0.14, f.ry * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (isHigh) {
      ctx.strokeStyle = 'rgba(18, 10, 10, 0.60)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 1; i < gm.outerPts.length - 1; i += 2) {
        ctx.moveTo(gm.innerPts[i][0], gm.innerPts[i][1]);
        ctx.lineTo(gm.outerPts[i][0], gm.outerPts[i][1]);
      }
      ctx.stroke();
    }

    // Glowing fiery dragon heart ember pool
    const eg = ctx.createRadialGradient(pit.x, pit.y, 1, pit.x, pit.y, 17);
    eg.addColorStop(0, '#fef08a');
    eg.addColorStop(0.45, '#f97316');
    eg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(pit.x, pit.y, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMidLaneRock(ctx, mr, isHigh, stonePattern) {
    const rad = mr.spec.rad;
    ctx.save();

    // Ground drop shadow
    ctx.fillStyle = rad ? 'rgba(14, 24, 14, 0.42)' : 'rgba(12, 8, 8, 0.48)';
    fillClosedPoly(ctx, mr.basePts.map(p => [p[0] + 2.2, p[1] + 4.0]));
    ctx.fill();

    // Faceted 2.5D vertical rock wall
    for (let i = 0; i < mr.wallFacets.length; i++) {
      const wf = mr.wallFacets[i];
      ctx.fillStyle = wf.col;
      fillClosedPoly(ctx, wf.quad);
      ctx.fill();
      if (isHigh) {
        ctx.strokeStyle = rad ? 'rgba(24, 34, 20, 0.56)' : 'rgba(20, 14, 14, 0.62)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }

    // Dark base rim
    ctx.strokeStyle = rad ? '#24301f' : '#1d1413';
    ctx.lineWidth = 1.05;
    fillClosedPoly(ctx, mr.basePts);
    ctx.stroke();

    // Textured stone top cap
    ctx.fillStyle = isHigh && stonePattern ? stonePattern : (rad ? '#7b8a70' : '#63524b');
    fillClosedPoly(ctx, mr.topPts);
    ctx.fill();
    ctx.fillStyle = rad ? 'rgba(148, 166, 128, 0.22)' : 'rgba(128, 106, 98, 0.20)';
    ctx.fill();
    ctx.strokeStyle = rad ? '#263320' : '#1e1513';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // Carved inner stone bevel & sunlit crown ridge
    ctx.fillStyle = rad ? 'rgba(164, 180, 142, 0.26)' : 'rgba(146, 122, 112, 0.20)';
    fillClosedPoly(ctx, mr.crownPts);
    ctx.fill();
    ctx.fillStyle = rad ? 'rgba(210, 224, 182, 0.26)' : 'rgba(182, 156, 142, 0.18)';
    fillClosedPoly(ctx, mr.hiPts);
    ctx.fill();

    // Surface moss (Radiant) or scorched slate veins (Dire)
    for (let i = 0; i < mr.mossPatches.length; i++) {
      const mp = mr.mossPatches[i];
      ctx.fillStyle = mp.col;
      fillClosedPoly(ctx, mp.pts);
      ctx.fill();
    }

    // Fine fracture lines
    if (isHigh) {
      ctx.strokeStyle = rad ? 'rgba(28, 38, 24, 0.45)' : 'rgba(22, 14, 14, 0.52)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let i = 0; i < mr.cracks.length; i++) {
        const ck = mr.cracks[i];
        ctx.moveTo(ck.x1, ck.y1);
        ctx.lineTo(ck.xm, ck.ym);
        ctx.lineTo(ck.x2, ck.y2);
      }
      ctx.stroke();
    }

    // Carved ashlar stone coping lines for curved river-edge parapet walls
    if (mr.blocks && mr.blocks.length > 0) {
      ctx.strokeStyle = rad ? 'rgba(26, 36, 22, 0.62)' : 'rgba(22, 14, 14, 0.66)';
      ctx.lineWidth = isHigh ? 0.95 : 0.8;
      ctx.beginPath();
      for (let i = 0; i < mr.blocks.length; i++) {
        const bl = mr.blocks[i];
        ctx.moveTo(bl[0], bl[1]);
        ctx.lineTo(bl[2], bl[3]);
      }
      ctx.stroke();
    }

    // Nestled flanking boulders
    for (let i = 0; i < mr.sideStones.length; i++) {
      const ss = mr.sideStones[i];
      ctx.fillStyle = rad ? '#42523d' : '#3a2c29';
      fillClosedPoly(ctx, ss.basePts);
      ctx.fill();
      ctx.strokeStyle = rad ? '#1f291c' : '#181110';
      ctx.lineWidth = 0.75;
      ctx.stroke();

      ctx.fillStyle = isHigh && stonePattern ? stonePattern : (rad ? '#76866c' : '#5e4e47');
      fillClosedPoly(ctx, ss.topPts);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = rad ? 'rgba(202, 218, 178, 0.25)' : 'rgba(176, 150, 136, 0.18)';
      fillClosedPoly(ctx, ss.hiPts);
      ctx.fill();
    }

    // Lush dark-evergreen pine clusters atop the 2 Mid corner cliffs
    if (mr.pines && mr.pines.length > 0) {
      for (let i = 0; i < mr.pines.length; i++) {
        const pt = mr.pines[i];
        const s = pt.s;
        ctx.fillStyle = 'rgba(10, 20, 10, 0.42)';
        ctx.beginPath();
        ctx.ellipse(pt.x + 1.8 * s, pt.y + 1.4 * s, 6.2 * s, 4.0 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        const layers = [
          { dy: 0, w: 6.2, h: 7.4, col: '#183d20' },
          { dy: -3.2, w: 5.0, h: 6.6, col: '#24582a' },
          { dy: -6.2, w: 3.6, h: 5.8, col: '#3a7a34' }
        ];
        for (const ly of layers) {
          ctx.fillStyle = ly.col;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y + (ly.dy - ly.h) * s);
          ctx.lineTo(pt.x + ly.w * s, pt.y + ly.dy * s);
          ctx.lineTo(pt.x - ly.w * s, pt.y + ly.dy * s);
          ctx.closePath();
          ctx.fill();
          if (isHigh) {
            ctx.strokeStyle = 'rgba(12, 28, 14, 0.55)';
            ctx.lineWidth = 0.48;
            ctx.stroke();
          }
        }
      }
    }

    // Carved stone brazier pedestal + warm glowing orange-gold flame facing Mid Lane
    if (mr.brazier) {
      const bx = mr.brazier.x, by = mr.brazier.y;
      const halo = ctx.createRadialGradient(bx, by - 1, 1.5, bx, by - 1, 13.5);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
      halo.addColorStop(0.4, 'rgba(249, 115, 22, 0.36)');
      halo.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by - 1, 13.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#47433e';
      ctx.strokeStyle = '#1b1816';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.rect(bx - 3.6, by - 3.2, 7.2, 6.4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(bx, by - 0.6, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(bx, by - 1.0, 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawCampCrevice(ctx, cc, isHigh, stonePattern) {
    const rad = cc.rad;
    const isAncient = cc.tier === 'ancient';

    // Recessed earthen clearing floor inside the rock alcove
    ctx.save();
    const flG = ctx.createRadialGradient(cc.x, cc.y + 1, 3, cc.x, cc.y, cc.r + 3);
    if (cc.buffType === 'blue') {
      flG.addColorStop(0, 'rgba(56, 189, 248, 0.44)');
      flG.addColorStop(0.55, 'rgba(30, 64, 110, 0.42)');
      flG.addColorStop(1, 'rgba(18, 42, 68, 0)');
    } else if (cc.buffType === 'red') {
      flG.addColorStop(0, 'rgba(239, 68, 68, 0.44)');
      flG.addColorStop(0.55, 'rgba(112, 34, 28, 0.44)');
      flG.addColorStop(1, 'rgba(58, 20, 18, 0)');
    } else if (rad) {
      flG.addColorStop(0, isAncient ? 'rgba(92, 114, 96, 0.56)' : 'rgba(116, 108, 72, 0.52)');
      flG.addColorStop(0.75, 'rgba(54, 72, 42, 0.36)');
      flG.addColorStop(1, 'rgba(54, 72, 42, 0)');
    } else {
      flG.addColorStop(0, isAncient ? 'rgba(84, 70, 74, 0.58)' : 'rgba(78, 56, 48, 0.56)');
      flG.addColorStop(0.75, 'rgba(42, 28, 26, 0.38)');
      flG.addColorStop(1, 'rgba(42, 28, 26, 0)');
    }
    ctx.fillStyle = flG;
    ctx.beginPath();
    ctx.ellipse(cc.x, cc.y, cc.r + 4, cc.r * 0.88 + 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arcane/Ember rune circle on Blue/Red Buff camps & Ancient camps
    if (isHigh && (isAncient || cc.buffType)) {
      ctx.strokeStyle = cc.buffType === 'blue'
        ? 'rgba(56, 189, 248, 0.55)'
        : (cc.buffType === 'red'
          ? 'rgba(239, 68, 68, 0.55)'
          : (rad ? 'rgba(110, 231, 183, 0.32)' : 'rgba(251, 146, 60, 0.28)'));
      ctx.lineWidth = cc.buffType ? 1.3 : 1.0;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(cc.x, cc.y, cc.r * 0.68, cc.r * 0.58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (cc.buffType) {
        ctx.strokeStyle = cc.buffType === 'blue' ? 'rgba(186, 230, 253, 0.35)' : 'rgba(254, 202, 202, 0.35)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(cc.x, cc.y, cc.r * 0.42, cc.r * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Small pebbles inside clearing
    for (let i = 0; i < cc.pebbles.length; i++) {
      const pb = cc.pebbles[i];
      ctx.fillStyle = rad ? 'rgba(130, 142, 118, 0.58)' : 'rgba(96, 78, 70, 0.58)';
      ctx.beginPath();
      ctx.ellipse(pb.x, pb.y, pb.r, pb.r * 0.72, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sculpted 2.5D interlocking boulder walls (khe đá)
    for (let i = 0; i < cc.rocks.length; i++) {
      const rk = cc.rocks[i];
      // Ground drop shadow
      ctx.fillStyle = rad ? 'rgba(14, 24, 14, 0.42)' : 'rgba(12, 8, 8, 0.48)';
      fillClosedPoly(ctx, rk.basePoly.map(p => [p[0] + 1.4, p[1] + 2.4]));
      ctx.fill();

      // 2.5D shaded rock base / vertical wall
      ctx.fillStyle = rad ? '#384639' : '#2f2422';
      fillClosedPoly(ctx, rk.basePoly);
      ctx.fill();
      ctx.strokeStyle = rad ? '#1a241b' : '#160e0d';
      ctx.lineWidth = 0.55;
      ctx.stroke();

      // Top rock slab
      ctx.fillStyle = (isHigh && stonePattern) ? stonePattern : (rad ? '#687868' : '#5e4b44');
      fillClosedPoly(ctx, rk.topPoly);
      ctx.fill();
      ctx.fillStyle = rad ? 'rgba(104, 128, 96, 0.28)' : 'rgba(92, 68, 60, 0.28)';
      ctx.fill();
      ctx.strokeStyle = rad ? '#202e22' : '#1b1210';
      ctx.lineWidth = 0.55;
      ctx.stroke();

      // Lit top-left bevel & moss/rune accent
      if (isHigh) {
        ctx.fillStyle = cc.buffType === 'blue'
          ? 'rgba(56, 189, 248, 0.48)'
          : (cc.buffType === 'red'
            ? 'rgba(248, 113, 113, 0.48)'
            : (rad ? '#86a278' : '#7a6258'));
        fillClosedPoly(ctx, rk.hiPoly);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawJungleHutsAndProps(ctx, huts, isHigh) {
    for (const h of huts) {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.fillStyle = 'rgba(10, 14, 10, 0.36)';
      ctx.fillRect(-10, -7, 22, 18);
      ctx.fillStyle = h.rad ? '#6f824e' : '#58443d';
      ctx.strokeStyle = h.rad ? '#24361d' : '#211513';
      ctx.lineWidth = 1.0;
      ctx.fillRect(-11, -9, 22, 16);
      ctx.strokeRect(-11, -9, 22, 16);
      // Pitched roof ridge
      ctx.fillStyle = h.rad ? '#8ca061' : '#73584f';
      ctx.beginPath();
      ctx.moveTo(-13, -9);
      ctx.lineTo(0, -16);
      ctx.lineTo(13, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Radiant decorative emerald/cyan crystal outcrop near bottom-left jungle
    ctx.save();
    ctx.translate(158, 845);
    const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
    cg.addColorStop(0, 'rgba(103, 232, 249, 0.42)');
    cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-1, -8); ctx.lineTo(4, -2); ctx.lineTo(2, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.moveTo(2, 5); ctx.lineTo(7, -5); ctx.lineTo(9, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawBaseCourtyard(ctx, team, scene, isHigh, stonePattern) {
    const isRad = team === 'blue';
    const plazaPts = isRad
      ? [[0, 1004], [148, 1004], [276, 1132], [276, 1280], [0, 1280]]
      : [[1280, 276], [1132, 276], [1004, 148], [1004, 0], [1280, 0]];

    const fountainPos = isRad ? { x: 56, y: 1224 } : { x: 1224, y: 56 };
    const ancientPos = isRad ? { x: 146, y: 1134 } : { x: 1134, y: 146 };
    const barracks = isRad ? scene.radiantBarracks : scene.direBarracks;

    ctx.save();
    fillClosedPoly(ctx, plazaPts);
    ctx.clip();

    if (isHigh && stonePattern) {
      ctx.fillStyle = stonePattern;
      ctx.fillRect(isRad ? 0 : 980, isRad ? 980 : 0, 300, 300);
    }

    const fg = ctx.createRadialGradient(ancientPos.x, ancientPos.y, 18, fountainPos.x, fountainPos.y, 290);
    if (isRad) {
      fg.addColorStop(0, 'rgba(182, 198, 118, 0.72)');
      fg.addColorStop(0.55, 'rgba(148, 168, 96, 0.74)');
      fg.addColorStop(1, 'rgba(98, 128, 72, 0.85)');
    } else {
      fg.addColorStop(0, 'rgba(116, 94, 86, 0.76)');
      fg.addColorStop(0.55, 'rgba(84, 66, 62, 0.82)');
      fg.addColorStop(1, 'rgba(54, 38, 36, 0.90)');
    }
    ctx.fillStyle = fg;
    ctx.fillRect(isRad ? 0 : 980, isRad ? 980 : 0, 300, 300);

    // Subtle carved diagonal flagstone grid
    if (isHigh) {
      ctx.save();
      ctx.translate(ancientPos.x, ancientPos.y);
      ctx.rotate(-Math.PI * 0.25);
      const step = 14;
      for (let gx = -240; gx <= 240; gx += step) {
        for (let gy = -240; gy <= 240; gy += step) {
          const chk = ((Math.round(gx / step) + Math.round(gy / step)) & 1) === 0;
          ctx.fillStyle = chk ? 'rgba(255,255,255,0.05)' : 'rgba(12,16,14,0.07)';
          ctx.fillRect(gx + 0.5, gy + 0.5, step - 1, step - 1);
        }
      }
      ctx.strokeStyle = isRad ? 'rgba(42, 60, 30, 0.34)' : 'rgba(28, 18, 16, 0.42)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      for (let g = -240; g <= 240; g += step) {
        ctx.moveTo(g, -240); ctx.lineTo(g, 240);
        ctx.moveTo(-240, g); ctx.lineTo(240, g);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Subtle Fiery Volcanic Cliff Back Wall in Dire corner
    if (!isRad) {
      const lg = ctx.createRadialGradient(1258, 22, 8, 1235, 46, 130);
      lg.addColorStop(0, 'rgba(255, 86, 28, 0.55)');
      lg.addColorStop(0.5, 'rgba(168, 28, 18, 0.28)');
      lg.addColorStop(1, 'rgba(60, 12, 12, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(1000, 0, 280, 260);
    }

    ctx.restore();

    // Chamfered Outer Fortress Walls (leaving exact gaps for staircase gates!)
    const wallSegs = isRad
      ? [
        [[12, 1008], [80, 1008]],
        [[140, 1008], [150, 1008], [188, 1046]],
        [[234, 1092], [272, 1130], [272, 1140]],
        [[272, 1200], [272, 1268]]
      ]
      : [
        [[1268, 272], [1200, 272]],
        [[1140, 272], [1130, 272], [1092, 234]],
        [[1046, 188], [1008, 150], [1008, 140]],
        [[1008, 80], [1008, 12]]
      ];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const seg of wallSegs) {
      ctx.strokeStyle = 'rgba(10, 12, 10, 0.45)';
      ctx.lineWidth = 18;
      strokePolyline(ctx, seg.map(p => [p[0] + 1, p[1] + 3.5]));

      ctx.strokeStyle = isRad ? '#3d4c34' : '#261b1a';
      ctx.lineWidth = 14;
      strokePolyline(ctx, seg);

      ctx.strokeStyle = isRad ? '#99a48a' : '#65504a';
      ctx.lineWidth = 9.5;
      strokePolyline(ctx, seg);

      ctx.strokeStyle = isRad ? 'rgba(218, 236, 168, 0.48)' : 'rgba(220, 62, 46, 0.56)';
      ctx.lineWidth = 1.6;
      strokePolyline(ctx, seg);

      // End wall pillars
      for (const ep of [seg[0], seg[seg.length - 1]]) {
        ctx.fillStyle = isRad ? '#7d8a6f' : '#564440';
        ctx.strokeStyle = isRad ? '#24301c' : '#1b1110';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(ep[0], ep[1], 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isRad ? '#bef264' : '#ef4444';
        ctx.beginPath();
        ctx.arc(ep[0], ep[1] - 0.8, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Paired Barracks platforms flanking each gate
    for (const br of barracks) {
      ctx.save();
      ctx.translate(br.x, br.y);
      ctx.fillStyle = 'rgba(10, 12, 10, 0.42)';
      ctx.beginPath(); ctx.arc(1, 2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isRad ? '#6c7c60' : '#4a3a36';
      ctx.strokeStyle = isRad ? '#22301b' : '#1c1211';
      ctx.lineWidth = 0.9;
      ctx.fillRect(-8, -8, 16, 16);
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.fillStyle = isRad ? '#38bdf8' : '#ef4444';
      ctx.beginPath();
      ctx.moveTo(0, -4.5); ctx.lineTo(4.5, 0); ctx.lineTo(0, 4.5); ctx.lineTo(-4.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Spawn Fountain (Radiant glowing aqua spring vs Dire molten magma cave pool)
    ctx.save();
    ctx.translate(fountainPos.x, fountainPos.y);
    ctx.fillStyle = 'rgba(8, 12, 10, 0.46)';
    ctx.beginPath(); ctx.arc(0, 2, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isRad ? '#7d8d72' : '#42312e';
    ctx.strokeStyle = isRad ? '#24321e' : '#1b1110';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const poolG = ctx.createRadialGradient(0, -1, 2, 0, -1, 21);
    if (isRad) {
      poolG.addColorStop(0, '#ecfdf5');
      poolG.addColorStop(0.5, '#34d399');
      poolG.addColorStop(1, 'rgba(16, 185, 129, 0.16)');
    } else {
      poolG.addColorStop(0, '#fef08a');
      poolG.addColorStop(0.5, '#ef4444');
      poolG.addColorStop(1, 'rgba(153, 27, 27, 0.25)');
    }
    ctx.fillStyle = poolG;
    ctx.beginPath(); ctx.arc(0, -1, 20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Ornate Team Ancient Altar
    ctx.save();
    ctx.translate(ancientPos.x, ancientPos.y);
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
    if (isRad) {
      aura.addColorStop(0, 'rgba(163, 230, 53, 0.42)');
      aura.addColorStop(0.55, 'rgba(56, 189, 248, 0.18)');
      aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else {
      aura.addColorStop(0, 'rgba(249, 115, 22, 0.50)');
      aura.addColorStop(0.55, 'rgba(220, 38, 38, 0.22)');
      aura.addColorStop(1, 'rgba(220, 38, 38, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(8, 10, 10, 0.50)';
    ctx.beginPath(); ctx.ellipse(1.5, 4, 24, 18, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = isRad ? '#89967a' : '#4a3834';
    ctx.strokeStyle = isRad ? '#24321e' : '#1b1110';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * 21, py = Math.sin(a) * 18;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();

    const cGrad = ctx.createLinearGradient(-9, -28, 9, -2);
    if (isRad) {
      cGrad.addColorStop(0, '#ecfccb');
      cGrad.addColorStop(0.5, '#22c55e');
      cGrad.addColorStop(1, '#0284c7');
    } else {
      cGrad.addColorStop(0, '#fde047');
      cGrad.addColorStop(0.5, '#f97316');
      cGrad.addColorStop(1, '#991b1b');
    }
    ctx.fillStyle = cGrad;
    ctx.strokeStyle = '#181414';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -29);
    ctx.lineTo(9.5, -13);
    ctx.lineTo(0, -1);
    ctx.lineTo(-9.5, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, -27); ctx.lineTo(-5, -13); ctx.lineTo(0, -10); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTurretPad(ctx, pad, isHigh) {
    const isRad = pad.team === 'blue';
    const r = 13.5;
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.fillStyle = 'rgba(10, 12, 10, 0.42)';
    ctx.beginPath(); ctx.ellipse(0.8, 1.5, r + 1.8, (r + 1.8) * 0.88, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isRad ? '#7c8b70' : '#584844';
    ctx.strokeStyle = isRad ? '#24321e' : '#1e1413';
    ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.88, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isRad ? '#99a888' : '#715d56';
    ctx.beginPath(); ctx.ellipse(0, -0.4, r * 0.72, r * 0.72 * 0.88, 0, 0, Math.PI * 2); ctx.fill();
    if (isHigh) {
      ctx.strokeStyle = isRad ? 'rgba(163, 230, 53, 0.62)' : 'rgba(248, 113, 113, 0.60)';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(0, -0.4, r * 0.45, r * 0.45 * 0.88, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawBrazier(ctx, br, isHigh) {
    ctx.save();
    ctx.translate(br.x, br.y);
    const glowR = isHigh ? 22 : 15;
    const gg = ctx.createRadialGradient(0, 0, 1, 0, 0, glowR);
    if (br.team === 'rad') {
      gg.addColorStop(0, 'rgba(163, 230, 53, 0.34)');
      gg.addColorStop(0.5, 'rgba(52, 211, 153, 0.14)');
      gg.addColorStop(1, 'rgba(52, 211, 153, 0)');
    } else if (br.team === 'dire') {
      gg.addColorStop(0, 'rgba(255, 130, 62, 0.42)');
      gg.addColorStop(0.5, 'rgba(220, 38, 38, 0.16)');
      gg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    } else {
      gg.addColorStop(0, 'rgba(255, 198, 92, 0.48)');
      gg.addColorStop(0.5, 'rgba(249, 115, 22, 0.18)');
      gg.addColorStop(1, 'rgba(249, 115, 22, 0)');
    }
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = br.team === 'rad' ? '#58694e' : '#4a3632';
    ctx.strokeStyle = '#191414';
    ctx.lineWidth = 0.65;
    ctx.beginPath(); ctx.arc(0, 0, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = br.team === 'rad' ? '#bef264' : '#f97316';
    ctx.beginPath(); ctx.arc(0, -0.5, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // PUBLIC FACTORY & LEGACY WRAPPER
  // -------------------------------------------------------------------------
  window.GameMaps.createTopRenderer = function (config) {
    const scene = buildScene(config || {});
    const textures = createPainterlyTextures();
    const patScale = 0.175;

    function makeScaledPattern(ctx, img, scale) {
      const p = ctx.createPattern(img, 'repeat');
      if (p && typeof p.setTransform === 'function' && typeof DOMMatrix === 'function') {
        p.setTransform(new DOMMatrix().scale(scale, scale));
      }
      return p;
    }

    function renderRegion(ctx, viewX, viewY, viewW, viewH, pixelW, pixelH, options) {
      const detailLevel = (options && options.detailLevel) ? options.detailLevel : 'high';
      const isHigh = detailLevel === 'high';
      const vx0 = viewX - 36;
      const vy0 = viewY - 36;
      const vx1 = viewX + viewW + 36;
      const vy1 = viewY + viewH + 36;

      const radGrassPat = isHigh ? makeScaledPattern(ctx, textures.radiantGrassTile, patScale) : null;
      const radPathPat = isHigh ? makeScaledPattern(ctx, textures.radiantPathTile, patScale) : null;
      const direGroundPat = isHigh ? makeScaledPattern(ctx, textures.direGroundTile, patScale) : null;
      const direPathPat = isHigh ? makeScaledPattern(ctx, textures.direPathTile, patScale) : null;
      const waterPat = isHigh ? makeScaledPattern(ctx, textures.waterTile, patScale) : null;
      const radStonePat = isHigh ? makeScaledPattern(ctx, textures.radiantStoneTile, patScale) : null;
      const direStonePat = isHigh ? makeScaledPattern(ctx, textures.direStoneTile, patScale) : null;

      ctx.save();
      ctx.scale(pixelW / viewW, pixelH / viewH);
      ctx.translate(-viewX, -viewY);

      // LAYER 1: BASE DIRE GROUND (fills entire viewport)
      if (direGroundPat) {
        ctx.fillStyle = direGroundPat;
        ctx.fillRect(viewX - 4, viewY - 4, viewW + 8, viewH + 8);
      } else {
        ctx.fillStyle = '#624d44';
        ctx.fillRect(viewX - 4, viewY - 4, viewW + 8, viewH + 8);
      }
      // Subtle scorched gradient deepening toward top-right Dire corner
      const direTint = ctx.createLinearGradient(0, S, S, 0);
      direTint.addColorStop(0, 'rgba(98, 76, 68, 0.08)');
      direTint.addColorStop(0.6, 'rgba(54, 34, 30, 0.14)');
      direTint.addColorStop(1, 'rgba(130, 26, 18, 0.24)');
      ctx.fillStyle = direTint;
      ctx.fillRect(viewX - 4, viewY - 4, viewW + 8, viewH + 8);

      // LAYER 2: RADIANT LUSH GROUND (clipped south-west of river)
      ctx.save();
      fillClosedPoly(ctx, scene.radiantClipPoly);
      ctx.clip();
      if (radGrassPat) {
        ctx.fillStyle = radGrassPat;
        ctx.fillRect(viewX - 4, viewY - 4, viewW + 8, viewH + 8);
      } else {
        ctx.fillStyle = '#608c32';
        ctx.fillRect(viewX - 4, viewY - 4, viewW + 8, viewH + 8);
      }
      const radTint = ctx.createLinearGradient(0, S, S, 0);
      radTint.addColorStop(0, 'rgba(170, 214, 86, 0.22)');
      radTint.addColorStop(0.55, 'rgba(98, 152, 54, 0.08)');
      radTint.addColorStop(1, 'rgba(42, 74, 28, 0.18)');
      ctx.fillStyle = radTint;
      ctx.fillRect(viewX - 4, viewY - 4, viewW + 8, viewH + 8);
      ctx.restore();

      // Soft feathered earth transition along eastern bank past end of river
      const seamG = ctx.createLinearGradient(1080, 818, 1080, 872);
      seamG.addColorStop(0, 'rgba(98, 77, 68, 0.72)');
      seamG.addColorStop(0.5, 'rgba(104, 102, 56, 0.45)');
      seamG.addColorStop(1, 'rgba(96, 140, 50, 0)');
      ctx.fillStyle = seamG;
      ctx.fillRect(1050, 818, 232, 56);

      // Sunlit / shadow biome patches
      for (let i = 0; i < scene.meadowPatches.length; i++) {
        const mp = scene.meadowPatches[i];
        if (!intersects(mp.bbox, vx0, vy0, vx1, vy1)) continue;
        ctx.fillStyle = mp.col;
        ctx.beginPath();
        ctx.ellipse(mp.x, mp.y, mp.rx, mp.ry, mp.rot, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isHigh) {
        for (let i = 0; i < scene.turfTufts.length; i++) {
          const tf = scene.turfTufts[i];
          if (!intersects(tf.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.strokeStyle = tf.col;
          ctx.lineWidth = 0.54;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tf.x - 1.1, tf.y);
          ctx.lineTo(tf.x - 1.8, tf.y - tf.h);
          ctx.moveTo(tf.x, tf.y);
          ctx.lineTo(tf.x + 0.2, tf.y - tf.h * 1.15);
          if (tf.blades > 2) {
            ctx.moveTo(tf.x + 1.1, tf.y);
            ctx.lineTo(tf.x + 1.9, tf.y - tf.h * 0.9);
          }
          ctx.stroke();
          if (tf.flower) {
            ctx.fillStyle = tf.flower;
            ctx.beginPath();
            ctx.arc(tf.x + 0.4, tf.y - tf.h * 1.15, 0.85, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // LAYER 3: LANES & JUNGLE ROADS (Dire ash roads first, then clipped Radiant sand roads)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      function drawRoadSet(edgeCol, rimCol, fillStyle, highlightCol) {
        for (let i = 0; i < scene.allRoadPolys.length; i++) {
          const rd = scene.allRoadPolys[i];
          if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = edgeCol;
          fillClosedPoly(ctx, rd.outerRibbon);
          ctx.fill();
        }
        for (let i = 0; i < scene.allRoadPolys.length; i++) {
          const rd = scene.allRoadPolys[i];
          if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.strokeStyle = rimCol;
          ctx.lineWidth = rd.width + 1.5;
          strokePolyline(ctx, rd.pts);
        }
        for (let i = 0; i < scene.allRoadPolys.length; i++) {
          const rd = scene.allRoadPolys[i];
          if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = fillStyle;
          fillClosedPoly(ctx, rd.innerRibbon);
          ctx.fill();
        }
        for (let i = 0; i < scene.mainLanes.length; i++) {
          const rd = scene.mainLanes[i];
          if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.strokeStyle = highlightCol;
          ctx.lineWidth = rd.width * 0.42;
          strokePolyline(ctx, rd.pts);
        }
      }

      drawRoadSet('rgba(58, 42, 36, 0.58)', '#624b42', direPathPat || '#8b6f60', 'rgba(196, 168, 152, 0.28)');

      ctx.save();
      fillClosedPoly(ctx, scene.radiantClipPoly);
      ctx.clip();
      drawRoadSet('rgba(78, 108, 42, 0.52)', '#827844', radPathPat || '#a69857', 'rgba(222, 214, 152, 0.34)');
      ctx.restore();

      if (isHigh) {
        for (let i = 0; i < scene.laneStones.length; i++) {
          const st = scene.laneStones[i];
          if (!intersects(st.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = st.tone;
          fillClosedPoly(ctx, st.pts);
          ctx.fill();
        }
        for (let i = 0; i < scene.dirtPebbles.length; i++) {
          const pb = scene.dirtPebbles[i];
          if (!intersects(pb.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = pb.col;
          ctx.beginPath(); ctx.arc(pb.x, pb.y, pb.r, 0, Math.PI * 2); ctx.fill();
        }
      }

      // LAYER 4: RIVER + WATERFALL + RUNES + ROSHAN PIT
      if (intersects(scene.riverBbox, vx0, vy0, vx1, vy1)) {
        ctx.fillStyle = '#536252';
        fillClosedPoly(ctx, scene.riverShorePoly);
        ctx.fill();

        ctx.fillStyle = '#50b0d6';
        fillClosedPoly(ctx, scene.riverShallowPoly);
        ctx.fill();

        ctx.fillStyle = waterPat || '#2d82ae';
        fillClosedPoly(ctx, scene.riverMainPoly);
        ctx.fill();

        ctx.fillStyle = 'rgba(18, 68, 104, 0.52)';
        fillClosedPoly(ctx, scene.riverDeepPoly);
        ctx.fill();

        ctx.strokeStyle = 'rgba(20, 42, 54, 0.42)';
        ctx.lineWidth = 0.85;
        fillClosedPoly(ctx, scene.riverShallowPoly);
        ctx.stroke();

        for (let i = 0; i < scene.riverRocks.length; i++) {
          const rk = scene.riverRocks[i];
          if (!intersects(rk.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = rk.col;
          ctx.beginPath();
          ctx.ellipse(rk.x, rk.y, rk.rx, rk.ry, rk.rot, 0, Math.PI * 2);
          ctx.fill();
          if (isHigh) {
            ctx.strokeStyle = '#1f231e';
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }

        for (let i = 0; i < scene.riverRipples.length; i++) {
          const rp = scene.riverRipples[i];
          if (!intersects(rp.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.strokeStyle = `rgba(204, 244, 255, ${rp.alpha})`;
          ctx.lineWidth = rp.w;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rp.x - rp.len * 0.5, rp.y - rp.len * 0.35);
          ctx.quadraticCurveTo(rp.x + 2, rp.y - 2, rp.x + rp.len * 0.5, rp.y + rp.len * 0.35);
          ctx.stroke();
        }

        // Mid shallow cobbled crossing
        for (let i = 0; i < scene.fordStones.length; i++) {
          const fs = scene.fordStones[i];
          if (!intersects(fs.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = fs.col;
          fillClosedPoly(ctx, fs.pts);
          ctx.fill();
          if (isHigh) {
            ctx.strokeStyle = 'rgba(20, 42, 54, 0.45)';
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }

        // Glowing river runes
        for (const rn of scene.runes) {
          if (!intersects(rn.bbox, vx0, vy0, vx1, vy1)) continue;
          const rg = ctx.createRadialGradient(rn.x, rn.y, 1, rn.x, rn.y, 18);
          rg.addColorStop(0, '#ecfeff');
          rg.addColorStop(0.42, 'rgba(103, 232, 249, 0.72)');
          rg.addColorStop(1, 'rgba(34, 211, 238, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(rn.x, rn.y, 18, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (intersects([0, 285, 130, 410], vx0, vy0, vx1, vy1)) {
        drawWaterfall(ctx, isHigh);
      }

      // Gameplay puddle glints
      for (let i = 0; i < scene.puddles.length; i++) {
        const pd = scene.puddles[i];
        const pbox = [pd.x - pd.rx - 8, pd.y - pd.ry - 8, pd.x + pd.rx + 8, pd.y + pd.ry + 8];
        if (!intersects(pbox, vx0, vy0, vx1, vy1)) continue;
        ctx.save();
        ctx.translate(pd.x, pd.y);
        ctx.rotate(pd.rot);
        const pg = ctx.createRadialGradient(0, -2, 2, 0, 0, pd.rx);
        pg.addColorStop(0, 'rgba(194, 240, 255, 0.30)');
        pg.addColorStop(1, 'rgba(45, 130, 174, 0.02)');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.ellipse(0, 0, pd.rx, pd.ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      if (intersects(scene.roshanPit.bbox, vx0, vy0, vx1, vy1)) {
        drawRoshanPit(ctx, scene.roshanPit, isHigh, direStonePat);
      }
      if (intersects(scene.dragonPit.bbox, vx0, vy0, vx1, vy1)) {
        drawDragonPit(ctx, scene.dragonPit, isHigh, direStonePat);
      }

      // LAYER 5: RADIANT & DIRE BASES
      if (intersects([0, 960, 320, 1280], vx0, vy0, vx1, vy1)) {
        drawBaseCourtyard(ctx, 'blue', scene, isHigh, radStonePat);
      }
      if (intersects([960, 0, 1280, 320], vx0, vy0, vx1, vy1)) {
        drawBaseCourtyard(ctx, 'red', scene, isHigh, direStonePat);
      }

      // LAYER 6: CLIFFS, STAIRCASES, TURRET PADS & PROPS
      for (let i = 0; i < scene.cliffs.length; i++) {
        const cl = scene.cliffs[i];
        if (!intersects(cl.bbox, vx0, vy0, vx1, vy1)) continue;
        drawCliffShape(
          ctx, cl, isHigh,
          cl.spec.rad ? radStonePat : direStonePat,
          cl.spec.rad ? radGrassPat : direGroundPat
        );
      }

      for (let i = 0; i < scene.staircases.length; i++) {
        const st = scene.staircases[i];
        if (!intersects(st.bbox, vx0, vy0, vx1, vy1)) continue;
        drawStaircase(ctx, st, isHigh);
      }

      for (let i = 0; i < scene.turretPads.length; i++) {
        const pad = scene.turretPads[i];
        if (!intersects(pad.bbox, vx0, vy0, vx1, vy1)) continue;
        drawTurretPad(ctx, pad, isHigh);
      }

      drawJungleHutsAndProps(ctx, scene.huts, isHigh);

      // Sculpted 2.5D camp rock crevice alcoves (khe đá)
      for (let i = 0; i < scene.campCrevices.length; i++) {
        const cc = scene.campCrevices[i];
        if (!intersects(cc.bbox, vx0, vy0, vx1, vy1)) continue;
        drawCampCrevice(ctx, cc, isHigh, cc.rad ? radStonePat : direStonePat);
      }

      // Sculpted LoL-style Mid-Lane flanking rock walls & outcrops
      for (let i = 0; i < scene.midLaneRocks.length; i++) {
        const mr = scene.midLaneRocks[i];
        if (!intersects(mr.bbox, vx0, vy0, vx1, vy1)) continue;
        drawMidLaneRock(ctx, mr, isHigh, mr.spec.rad ? radStonePat : direStonePat);
      }

      // LAYER 7: DECORATIVE SHRUBS, STEALTH BUSHES & FORESTS (Radiant lush pines vs Dire deadwood trees)
      if (isHigh) {
        for (let i = 0; i < scene.decorShrubs.length; i++) {
          const ds = scene.decorShrubs[i];
          if (!intersects(ds.bbox, vx0, vy0, vx1, vy1)) continue;
          drawDecorShrub(ctx, ds);
        }
      }

      for (let i = 0; i < scene.bushes.length; i++) {
        const br = scene.bushes[i];
        if (!intersects(br.bbox, vx0, vy0, vx1, vy1)) continue;
        drawBush(ctx, br, isHigh);
      }

      for (let i = 0; i < scene.trees.length; i++) {
        const tr = scene.trees[i];
        if (!intersects(tr.bbox, vx0, vy0, vx1, vy1)) continue;
        if (tr.rad) drawRadiantTree(ctx, tr, isHigh);
        else drawDireTree(ctx, tr, isHigh);
      }

      // LAYER 8: BRAZIERS & ATMOSPHERIC VIGNETTE
      for (let i = 0; i < scene.braziers.length; i++) {
        const br = scene.braziers[i];
        if (!intersects(br.bbox, vx0, vy0, vx1, vy1)) continue;
        drawBrazier(ctx, br, isHigh);
      }

      if (!isHigh) {
        const mVig = ctx.createRadialGradient(640, 640, 420, 640, 640, 920);
        mVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        mVig.addColorStop(1, 'rgba(8, 8, 8, 0.34)');
        ctx.fillStyle = mVig;
        ctx.fillRect(0, 0, S, S);
      } else {
        // Subtle dark green/crimson edge framing matching the reference border mood
        const direBorder = ctx.createLinearGradient(0, 0, 0, 95);
        direBorder.addColorStop(0, 'rgba(42, 8, 8, 0.50)');
        direBorder.addColorStop(1, 'rgba(42, 8, 8, 0)');
        ctx.fillStyle = direBorder;
        ctx.fillRect(0, 0, S, 95);

        const radBorder = ctx.createLinearGradient(0, S, 0, S - 80);
        radBorder.addColorStop(0, 'rgba(8, 28, 12, 0.52)');
        radBorder.addColorStop(1, 'rgba(8, 28, 12, 0)');
        ctx.fillStyle = radBorder;
        ctx.fillRect(0, S - 80, S, 80);
      }

      ctx.restore();
    }

    function renderAnimated(ctx, viewX, viewY, viewW, viewH, worldScale, timeSec) {
      const vx0 = viewX - 36;
      const vy0 = viewY - 36;
      const vx1 = viewX + viewW + 36;
      const vy1 = viewY + viewH + 36;

      ctx.save();
      ctx.scale(worldScale, worldScale);

      // Flowing water streaks
      if (intersects(scene.riverBbox, vx0, vy0, vx1, vy1)) {
        ctx.lineCap = 'round';
        for (let i = 0; i < scene.riverRipples.length; i++) {
          const rp = scene.riverRipples[i];
          if (!intersects(rp.bbox, vx0, vy0, vx1, vy1)) continue;
          const wave = 0.5 + 0.5 * Math.sin(timeSec * 2.4 + rp.phase);
          const shift = Math.sin(timeSec * 1.3 + rp.phase) * 2.4;
          ctx.strokeStyle = `rgba(218, 248, 255, ${(0.12 + 0.22 * wave).toFixed(3)})`;
          ctx.lineWidth = rp.w * 0.9;
          ctx.beginPath();
          ctx.moveTo(rp.x - rp.len * 0.35 + shift, rp.y - rp.len * 0.28 + shift * 0.6);
          ctx.lineTo(rp.x + rp.len * 0.35 + shift, rp.y + rp.len * 0.28 + shift * 0.6);
          ctx.stroke();
        }

        // Pulsing cyan rune rings
        for (const rn of scene.runes) {
          if (!intersects(rn.bbox, vx0, vy0, vx1, vy1)) continue;
          const p = 0.5 + 0.5 * Math.sin(timeSec * 3.0 + rn.phase);
          ctx.strokeStyle = `rgba(165, 243, 252, ${(0.32 + p * 0.38).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(rn.x, rn.y, 7 + p * 6, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Waterfall spray shimmer
      if (intersects([0, 300, 125, 395], vx0, vy0, vx1, vy1)) {
        const wf = 0.5 + 0.5 * Math.sin(timeSec * 5.2);
        ctx.fillStyle = `rgba(235, 252, 255, ${(0.22 + wf * 0.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(90, 366, 15 + wf * 4, 8 + wf * 2, 0.22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Roshan pit ember flicker
      if (intersects(scene.roshanPit.bbox, vx0, vy0, vx1, vy1)) {
        const rf = 0.5 + 0.5 * Math.sin(timeSec * 6.4);
        ctx.fillStyle = `rgba(253, 186, 116, ${(0.18 + rf * 0.20).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(scene.roshanPit.x + 2, scene.roshanPit.y - 2, 8 + rf * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dragon pit fiery ember flicker
      if (intersects(scene.dragonPit.bbox, vx0, vy0, vx1, vy1)) {
        const df = 0.5 + 0.5 * Math.sin(timeSec * 5.6 + 1.2);
        ctx.fillStyle = `rgba(251, 146, 60, ${(0.22 + df * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(scene.dragonPit.x, scene.dragonPit.y, 9 + df * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle animated wind-sway grass blade tips on visible stealth bushes
      for (let i = 0; i < scene.bushes.length; i++) {
        const b = scene.bushes[i];
        if (!intersects(b.bbox, vx0, vy0, vx1, vy1)) continue;
        const sway = Math.sin(timeSec * 2.1 + b.phase) * 1.4;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.rad ? 'rgba(154, 224, 60, 0.52)' : 'rgba(148, 192, 144, 0.44)';
        const blades = b.blades || [];
        for (let j = 0; j < blades.length; j += 4) {
          const bl = blades[j];
          const h = bl.h * 0.72;
          const lean = bl.lean * 0.65 + sway;
          ctx.beginPath();
          ctx.moveTo(bl.bx - 0.36, bl.by + 0.5);
          ctx.quadraticCurveTo(bl.bx + lean * 0.4, bl.by - h * 0.55, bl.bx + lean, bl.by - h);
          ctx.quadraticCurveTo(bl.bx + lean * 0.4 + 0.32, bl.by - h * 0.55, bl.bx + 0.36, bl.by + 0.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Subtle animated wind sway on visible decorative reeds & larger grass clumps
      for (let i = 0; i < scene.decorShrubs.length; i++) {
        const ds = scene.decorShrubs[i];
        if (!ds.swayable || !intersects(ds.bbox, vx0, vy0, vx1, vy1)) continue;
        const sway = Math.sin(timeSec * 2.0 + ds.phase) * 1.3;
        ctx.save();
        ctx.translate(ds.x, ds.y);
        ctx.fillStyle = ds.rad ? 'rgba(166, 226, 76, 0.46)' : 'rgba(152, 188, 146, 0.38)';
        const blades = ds.blades || [];
        for (let j = 0; j < blades.length; j += 3) {
          const bl = blades[j];
          const lean = bl.lean + sway;
          ctx.beginPath();
          ctx.moveTo(bl.bx - 0.32, bl.by + 0.4);
          ctx.quadraticCurveTo(bl.bx + lean * 0.4, bl.by - bl.h * 0.56, bl.bx + lean, bl.by - bl.h);
          ctx.quadraticCurveTo(bl.bx + lean * 0.4 + 0.28, bl.by - bl.h * 0.56, bl.bx + 0.32, bl.by + 0.4);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Braziers flicker
      for (let i = 0; i < scene.braziers.length; i++) {
        const br = scene.braziers[i];
        if (!intersects(br.bbox, vx0, vy0, vx1, vy1)) continue;
        const fl = 0.5 + 0.5 * Math.sin(timeSec * 7.2 + br.phase);
        ctx.fillStyle = br.team === 'rad'
          ? `rgba(190, 242, 100, ${(0.14 + fl * 0.14).toFixed(3)})`
          : `rgba(253, 186, 116, ${(0.16 + fl * 0.18).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(br.x, br.y - 0.5, 4.5 + fl * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm torch flicker on the 4 LoL Season 14 Mid-Lane rock braziers
      for (let i = 0; i < scene.midLaneRocks.length; i++) {
        const mr = scene.midLaneRocks[i];
        if (!mr.brazier || !intersects(mr.bbox, vx0, vy0, vx1, vy1)) continue;
        const fl = 0.5 + 0.5 * Math.sin(timeSec * 6.8 + mr.brazier.phase);
        ctx.fillStyle = `rgba(251, 146, 60, ${(0.20 + fl * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mr.brazier.x, mr.brazier.y - 1.0, 5.5 + fl * 3.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ancient aura pulse
      const ancients = [
        { x: 146, y: 1121, col: '163, 230, 53' },
        { x: 1134, y: 133, col: '249, 115, 22' }
      ];
      for (const nx of ancients) {
        const nb = [nx.x - 40, nx.y - 40, nx.x + 40, nx.y + 40];
        if (!intersects(nb, vx0, vy0, vx1, vy1)) continue;
        const p = 0.5 + 0.5 * Math.sin(timeSec * 2.6);
        ctx.strokeStyle = `rgba(${nx.col}, ${(0.24 + p * 0.24).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(nx.x, nx.y, 13 + p * 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    function getColliders(worldScale) {
      const sc = worldScale || 7.5;
      const polygons = [];
      const capsules = [];
      const circles = [];

      function pushPoly(kind, rawPts) {
        const pts = rawPts.map(p => [p[0] * sc, p[1] * sc]);
        polygons.push({ kind, pts, bbox: bboxOfPoints(pts, 0) });
      }

      // 1. All 20 sculpted jungle cliff formations
      for (let i = 0; i < scene.cliffs.length; i++) {
        const cl = scene.cliffs[i];
        const offX = cl.spec.h * 0.06;
        const offY = cl.spec.h * 0.36;
        pushPoly('cliff', cl.topPts.map(p => [p[0] + offX, p[1] + offY]));
      }

      // 2. Roshan & Dragon Pit horseshoe walls (entrance mouths remain open)
      pushPoly('pit', scene.roshanPit.geom.ringPoly);
      pushPoly('pit', scene.dragonPit.geom.ringPoly);

      // 3. NW waterfall cliff rock shelf
      pushPoly('cliff', [[0, 290], [66, 316], [74, 384], [0, 396]]);

      // 4. Outer Radiant & Dire base fortress walls (Top/Mid/Bot staircase gates remain open)
      const wallPolys = [
        [[12, 1008], [80, 1008]],
        [[140, 1008], [150, 1008], [188, 1046]],
        [[234, 1092], [272, 1130], [272, 1140]],
        [[272, 1200], [272, 1268]],
        [[1268, 272], [1200, 272]],
        [[1140, 272], [1130, 272], [1092, 234]],
        [[1046, 188], [1008, 150], [1008, 140]],
        [[1008, 80], [1008, 12]]
      ];
      const wallR = 5.5 * sc;
      for (let i = 0; i < wallPolys.length; i++) {
        const poly = wallPolys[i];
        for (let j = 0; j < poly.length - 1; j++) {
          const ax = poly[j][0] * sc, ay = poly[j][1] * sc;
          const bx = poly[j + 1][0] * sc, by = poly[j + 1][1] * sc;
          capsules.push({
            kind: 'wall', ax, ay, bx, by, r: wallR,
            bbox: [Math.min(ax, bx) - wallR, Math.min(ay, by) - wallR, Math.max(ax, bx) + wallR, Math.max(ay, by) + wallR]
          });
        }
      }

      // 5. Neutral camp crevice boulder walls (khe đá; entrances remain open)
      for (let i = 0; i < scene.campCrevices.length; i++) {
        const cc = scene.campCrevices[i];
        for (let j = 0; j < cc.rocks.length; j++) {
          const rk = cc.rocks[j];
          circles.push({
            kind: 'rock',
            campId: cc.id,
            x: rk.x * sc,
            y: (rk.y + rk.h * 0.2) * sc,
            r: (rk.collR || 6.5) * sc
          });
        }
      }

      // 6. LoL-style Mid-Lane rock walls & outcrops
      for (let i = 0; i < scene.midLaneRocks.length; i++) {
        pushPoly('midrock', scene.midLaneRocks[i].collPts);
      }

      return { polygons, capsules, circles };
    }

    return { renderRegion, renderAnimated, getColliders };
  };

  window.GameMaps.top = function (ctx, config) {
    const renderer = window.GameMaps.createTopRenderer(config);
    renderer.renderRegion(ctx, 0, 0, S, S, config.width || S, config.height || S, { detailLevel: 'high' });
  };
})();
