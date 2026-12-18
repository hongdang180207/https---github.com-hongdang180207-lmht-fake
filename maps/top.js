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

  // Build organic irregular closed polygon around (cx, cy)
  function makeOrganicBlob(cx, cy, rx, ry, rot, lobes, wobble, rng) {
    const pts = [];
    const n = 26;
    const p1 = rng() * Math.PI * 2;
    const p2 = rng() * Math.PI * 2;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const mod = 1 + wobble * (0.58 * Math.sin(a * lobes + p1) + 0.42 * Math.cos(a * (lobes + 1) + p2)) + (rng() - 0.5) * wobble * 0.25;
      const lx = Math.cos(a) * rx * mod;
      const ly = Math.sin(a) * ry * mod;
      pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
    }
    return pts;
  }

  // Build curved kidney/crescent cliff shape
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

  // Variable-width organic ribbon polygon along polyline pts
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
  // SEAMLESS PROCEDURAL PAINTERLY TEXTURE PATTERNS (World-Aligned, Zero Seams)
  // -------------------------------------------------------------------------
  function createPainterlyTextures() {
    const rng = makeRng(991731);

    function makeTileCanvas(size, drawFn) {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      drawFn(g, size);
      return c;
    }

    // Wrap-around helper so pattern strokes tile seamlessly at borders
    function drawWrapped(g, size, x, y, fn) {
      for (let ox = -size; ox <= size; ox += size) {
        for (let oy = -size; oy <= size; oy += size) {
          fn(x + ox, y + oy);
        }
      }
    }

    // 1. Hand-painted Rift Meadow Grass Texture
    const grassTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#47723e';
      g.fillRect(0, 0, sz, sz);
      // Soft painterly moss brush dabs
      for (let i = 0; i < 190; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 8 + rng() * 18, ry = 5 + rng() * 12, rot = rng() * Math.PI;
        const col = rng() > 0.45
          ? (rng() > 0.5 ? 'rgba(98, 142, 66, 0.24)' : 'rgba(122, 165, 78, 0.16)')
          : 'rgba(32, 58, 32, 0.24)';
        g.fillStyle = col;
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
          g.fill();
        });
      }
      // Crisp micro grass blades & clover speckles
      g.lineCap = 'round';
      for (let i = 0; i < 240; i++) {
        const x = rng() * sz, y = rng() * sz;
        const h = 3.5 + rng() * 4.5;
        const col = rng() > 0.4 ? 'rgba(136, 182, 88, 0.34)' : 'rgba(24, 48, 25, 0.32)';
        g.strokeStyle = col;
        g.lineWidth = 1.0 + rng() * 0.7;
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.moveTo(wx - 1.5, wy);
          g.lineTo(wx - 2.6, wy - h);
          g.moveTo(wx + 0.5, wy);
          g.lineTo(wx + 1.4, wy - h * 0.9);
          g.stroke();
        });
      }
    });

    // 2. Hand-painted Ochre Earth Road Texture
    const earthTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#a48758';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 210; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 6 + rng() * 16, ry = 4 + rng() * 9, rot = rng() * Math.PI;
        const col = rng() > 0.48
          ? 'rgba(202, 174, 120, 0.22)'
          : (rng() > 0.5 ? 'rgba(122, 95, 58, 0.22)' : 'rgba(218, 196, 146, 0.14)');
        g.fillStyle = col;
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rot, 0, Math.PI * 2);
          g.fill();
        });
      }
      // Fine sand pebbles & warm flecks
      for (let i = 0; i < 260; i++) {
        const x = rng() * sz, y = rng() * sz;
        const r = 0.8 + rng() * 1.8;
        g.fillStyle = rng() > 0.45 ? 'rgba(72, 54, 34, 0.25)' : 'rgba(228, 210, 166, 0.28)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.arc(wx, wy, r, 0, Math.PI * 2);
          g.fill();
        });
      }
    });

    // 3. Hand-painted Cerulean River Water Texture
    const waterTile = makeTileCanvas(256, (g, sz) => {
      g.fillStyle = '#2c647b';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 140; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 10 + rng() * 20, ry = 4 + rng() * 8;
        g.fillStyle = rng() > 0.45 ? 'rgba(72, 145, 164, 0.22)' : 'rgba(24, 58, 78, 0.26)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, 0.78, 0, Math.PI * 2);
          g.fill();
        });
      }
      g.lineCap = 'round';
      for (let i = 0; i < 55; i++) {
        const x = rng() * sz, y = rng() * sz, len = 8 + rng() * 14;
        g.strokeStyle = 'rgba(170, 228, 240, 0.16)';
        g.lineWidth = 1.2;
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.moveTo(wx - len * 0.5, wy - len * 0.5);
          g.lineTo(wx + len * 0.5, wy + len * 0.5);
          g.stroke();
        });
      }
    });

    // 4. Weathered Carved Stone Texture
    const stoneTile = makeTileCanvas(192, (g, sz) => {
      g.fillStyle = '#627078';
      g.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 140; i++) {
        const x = rng() * sz, y = rng() * sz;
        const rx = 5 + rng() * 12, ry = 4 + rng() * 9;
        g.fillStyle = rng() > 0.5 ? 'rgba(165, 180, 188, 0.16)' : 'rgba(30, 38, 44, 0.18)';
        drawWrapped(g, sz, x, y, (wx, wy) => {
          g.beginPath();
          g.ellipse(wx, wy, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
          g.fill();
        });
      }
    });

    return { grassTile, earthTile, waterTile, stoneTile };
  }

  // Build scene once deterministically
  function buildScene(config) {
    const rng = makeRng(20261217);
    const blue = config && config.blueSpawn ? config.blueSpawn : { x: 110, y: 1170 };
    const red = config && config.redSpawn ? config.redSpawn : { x: 1170, y: 110 };
    const puddles = (config && config.puddles) ? config.puddles : [];
    const turretPoints = (config && config.turretPoints) ? config.turretPoints : [];

    // -----------------------------------------------------------------------
    // 1. OUTER ARENA BOUNDARY PATH (rounded fortress perimeter)
    // -----------------------------------------------------------------------
    const arenaPerimeterPts = [
      [44, 1020], [44, 700], [44, 340], [52, 225], [85, 145], [145, 85], [225, 52],
      [340, 44], [700, 44], [1020, 44], [1165, 44], [1222, 62], [1238, 115], [1238, 260],
      [1238, 580], [1238, 940], [1228, 1055], [1195, 1135], [1135, 1195], [1055, 1228],
      [940, 1238], [580, 1238], [260, 1238], [115, 1238], [62, 1222], [44, 1165]
    ];

    // -----------------------------------------------------------------------
    // 2. THREE MAIN LANES + WINDING JUNGLE PATHS
    // -----------------------------------------------------------------------
    const midCtrl = [
      [110, 1170], [150, 1130], [190, 1090], [265, 1015], [340, 940],
      [415, 865], [490, 790], [565, 715], [640, 640], [715, 565],
      [790, 490], [865, 415], [940, 340], [1015, 265], [1090, 190],
      [1130, 150], [1170, 110]
    ];
    const topCtrl = [
      [110, 1170], [92, 1025], [88, 835], [90, 650], [94, 445],
      [126, 325], [170, 260], [255, 162], [380, 110], [545, 92],
      [720, 90], [950, 90], [1150, 100], [1170, 110]
    ];
    const botCtrl = [
      [110, 1170], [200, 1180], [355, 1188], [500, 1190], [800, 1190],
      [980, 1188], [1090, 1152], [1155, 1082], [1186, 960], [1190, 800],
      [1190, 500], [1180, 200], [1170, 110]
    ];

    const mainLanes = [
      { name: 'mid', pts: sampleSpline(midCtrl, 8), width: 68 },
      { name: 'top', pts: sampleSpline(topCtrl, 8), width: 58 },
      { name: 'bot', pts: sampleSpline(botCtrl, 8), width: 58 }
    ];
    for (const ln of mainLanes) {
      ln.bbox = bboxOfPoints(ln.pts, ln.width * 0.8 + 18);
      ln.outerRibbon = buildRibbonPolygon(ln.pts, () => ln.width + 10, rng, 3.2);
      ln.innerRibbon = buildRibbonPolygon(ln.pts, () => ln.width - 5, rng, 2.2);
    }

    // Winding dirt paths weaving through all 4 jungle quadrants
    const jungleCtrlPaths = [
      // West Quadrant (Blue Top-Side Jungle)
      [[192, 955], [218, 815], [248, 720], [255, 560], [202, 425], [182, 315], [168, 255]],
      [[255, 560], [340, 515], [405, 475], [442, 442]],
      [[248, 720], [348, 670], [412, 608], [508, 520]],
      [[218, 815], [295, 925], [305, 950]],
      [[242, 660], [140, 652], [92, 650]],
      [[380, 115], [372, 228], [385, 325], [418, 395]],

      // North Quadrant (Red Top-Side Jungle)
      [[965, 195], [842, 238], [735, 308], [718, 328], [662, 452], [740, 470], [810, 470]],
      [[718, 328], [585, 290], [510, 348], [458, 425]],
      [[842, 238], [935, 130], [950, 95]],
      [[630, 255], [568, 185], [545, 100]],
      [[735, 308], [885, 325], [945, 302]],

      // South Quadrant (Blue Bot-Side Jungle)
      [[315, 1085], [440, 1045], [545, 975], [562, 952], [618, 828], [540, 810], [470, 830]],
      [[562, 952], [690, 988], [765, 932], [818, 862]],
      [[440, 1045], [495, 1155], [500, 1185]],
      [[650, 1025], [715, 1095], [735, 1180]],
      [[545, 975], [395, 955], [308, 950]],

      // East Quadrant (Red Bot-Side Jungle)
      [[1088, 325], [1062, 465], [1032, 560], [1025, 720], [1078, 855], [1098, 965], [1112, 1025]],
      [[1025, 720], [940, 758], [868, 804], [832, 840]],
      [[1032, 560], [930, 608], [860, 668], [765, 745]],
      [[1062, 465], [985, 355], [955, 302]],
      [[1035, 620], [1140, 628], [1188, 630]],
      [[900, 1165], [906, 1052], [892, 952], [858, 882]]
    ];
    const junglePaths = jungleCtrlPaths.map(ctrl => {
      const pts = sampleSpline(ctrl, 5);
      const width = 26;
      return {
        pts,
        width,
        outerRibbon: buildRibbonPolygon(pts, () => width + 8, rng, 2.2),
        innerRibbon: buildRibbonPolygon(pts, () => width - 4, rng, 1.5),
        bbox: bboxOfPoints(pts, width + 12)
      };
    });

    const allRoadPolys = mainLanes.concat(junglePaths);

    // -----------------------------------------------------------------------
    // 3. ORGANIC CURVED SUMMONER'S RIFT RIVER + BARON & DRAGON PITS
    // -----------------------------------------------------------------------
    // Subtle organic S-bends widen around Baron & Dragon and avoid overlapping BENCH_OBB (770,740)
    const riverCtrl = [
      [192, 200], [275, 288], [395, 420], [472, 492],
      [555, 560], [640, 640], [722, 768], [812, 858],
      [918, 945], [1005, 1018], [1082, 1085]
    ];
    const riverPts = sampleSpline(riverCtrl, 7);
    const riverWidthFn = (t, x, y) => {
      const baronBoost = 20 * Math.exp(-Math.pow((t - 0.28) / 0.12, 2));
      const dragonBoost = 20 * Math.exp(-Math.pow((t - 0.72) / 0.12, 2));
      const endTaper = 1 - 0.55 * Math.pow(Math.abs(t - 0.5) * 2, 3.2);
      return Math.max(22, (54 + baronBoost + dragonBoost) * endTaper);
    };
    const riverShorePoly = buildRibbonPolygon(riverPts, (t, x, y) => riverWidthFn(t, x, y) + 16, rng, 5.2);
    const riverShallowPoly = buildRibbonPolygon(riverPts, (t, x, y) => riverWidthFn(t, x, y) + 4, rng, 3.6);
    const riverMainPoly = buildRibbonPolygon(riverPts, (t, x, y) => riverWidthFn(t, x, y) - 10, rng, 2.6);
    const riverDeepPoly = buildRibbonPolygon(riverPts, (t, x, y) => riverWidthFn(t, x, y) * 0.48, rng, 1.8);
    const riverBbox = bboxOfPoints(riverShorePoly, 36);

    // Subtle river-bank mossy boulders
    const riverRocks = [];
    for (let i = 0; i < riverShorePoly.length; i += 3) {
      if (rng() > 0.55) continue;
      const p = riverShorePoly[i];
      if (dist(p[0], p[1], 640, 640) < 48) continue;
      const r = 2.6 + rng() * 3.4;
      riverRocks.push({
        x: p[0] + (rng() - 0.5) * 3,
        y: p[1] + (rng() - 0.5) * 3,
        rx: r, ry: r * (0.65 + rng() * 0.25),
        rot: rng() * Math.PI,
        col: rng() > 0.45 ? '#66756b' : '#53625c',
        bbox: [p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8]
      });
    }

    // Flowing water streamlines
    const riverRipples = [];
    for (let i = 0; i < 52; i++) {
      const t = 0.05 + (i / 51) * 0.90;
      const idx = Math.min(riverPts.length - 2, Math.floor(t * (riverPts.length - 1)));
      const frac = t * (riverPts.length - 1) - idx;
      const rx = lerp(riverPts[idx][0], riverPts[idx + 1][0], frac);
      const ry = lerp(riverPts[idx][1], riverPts[idx + 1][1], frac);
      const off = (rng() - 0.5) * 30;
      const px = rx + off * 0.707;
      const py = ry - off * 0.707;
      const len = 9 + rng() * 13;
      riverRipples.push({
        x: px, y: py, len,
        phase: rng() * Math.PI * 2,
        w: 0.65 + rng() * 0.75,
        alpha: 0.16 + rng() * 0.18,
        bbox: [px - len - 4, py - len - 4, px + len + 4, py + len + 4]
      });
    }

    // Baron Pit (tucked on NW river bank, opening SE) & Dragon Pit (tucked on SE river bank, opening NW)
    function makePitCliffRing(cx, cy, r, openAngle, rng) {
      const outerPts = [];
      const innerPts = [];
      const segs = 20;
      const startA = openAngle + 0.64;
      const endA = openAngle + Math.PI * 2 - 0.64;
      for (let i = 0; i <= segs; i++) {
        const a = lerp(startA, endA, i / segs);
        const w1 = 1 + (rng() - 0.5) * 0.12 + 0.05 * Math.sin(a * 5);
        const w2 = 1 + (rng() - 0.5) * 0.08;
        outerPts.push([cx + Math.cos(a) * (r + 11) * w1, cy + Math.sin(a) * (r + 11) * w1]);
        innerPts.push([cx + Math.cos(a) * (r - 6) * w2, cy + Math.sin(a) * (r - 6) * w2]);
      }
      const ringPoly = outerPts.concat(innerPts.slice().reverse());
      const turfPoly = buildRibbonPolygon(
        outerPts.map((p, idx) => [lerp(p[0], innerPts[idx][0], 0.35), lerp(p[1], innerPts[idx][1], 0.35)]),
        () => 7.5, rng, 1.2
      );
      const basePoly = ringPoly.map(p => [p[0] + 1.5, p[1] + 9]);
      return { outerPts, innerPts, ringPoly, turfPoly, basePoly };
    }

    const baronPit = {
      x: 416, y: 396, r: 50, rot: Math.PI * 0.25,
      geom: makePitCliffRing(416, 396, 50, Math.PI * 0.25, rng),
      bbox: [416 - 85, 396 - 85, 416 + 85, 396 + 85]
    };
    const dragonPit = {
      x: 866, y: 874, r: 50, rot: -Math.PI * 0.75,
      geom: makePitCliffRing(866, 874, 50, -Math.PI * 0.75, rng),
      bbox: [866 - 85, 874 - 85, 866 + 85, 874 + 85]
    };

    // Sculpted stepping stones / shallow cobbled ford at Mid Crossing (640, 640)
    const fordStones = [];
    for (let i = 0; i < 24; i++) {
      const u = (rng() - 0.5) * 62;
      const v = (rng() - 0.5) * 48;
      const ang = -Math.PI * 0.25;
      const sx = 640 + u * Math.cos(ang) - v * Math.sin(ang);
      const sy = 640 + u * Math.sin(ang) + v * Math.cos(ang);
      const pts = makeOrganicBlob(sx, sy, 3.2 + rng() * 3.8, 2.2 + rng() * 2.4, ang + (rng() - 0.5) * 0.7, 3, 0.16, rng);
      fordStones.push({
        pts,
        col: rng() > 0.45 ? '#879184' : '#6c7970',
        bbox: bboxOfPoints(pts, 4)
      });
    }

    // -----------------------------------------------------------------------
    // 4. SUNLIT MEADOW CLEARINGS & SHADOW HOLLOWS
    // -----------------------------------------------------------------------
    const meadowPatches = [];
    for (let i = 0; i < 72; i++) {
      const px = 65 + rng() * 1150;
      const py = 65 + rng() * 1150;
      const rad = 32 + rng() * 58;
      const isSunlit = rng() > 0.42;
      meadowPatches.push({
        x: px, y: py, rx: rad, ry: rad * (0.60 + rng() * 0.35),
        rot: rng() * Math.PI,
        col: isSunlit
          ? (rng() > 0.5 ? 'rgba(134, 176, 82, 0.19)' : 'rgba(110, 152, 72, 0.17)')
          : 'rgba(24, 46, 30, 0.19)',
        bbox: [px - rad - 4, py - rad - 4, px + rad + 4, py + rad + 4]
      });
    }

    // -----------------------------------------------------------------------
    // 5. ROAD FLAGSTONES, EDGE TUFTS & PEBBLES
    // -----------------------------------------------------------------------
    const laneStones = [];
    for (const ln of mainLanes) {
      const pts = ln.pts;
      const halfW = ln.width * 0.40;
      for (let i = 1; i < pts.length - 1; i++) {
        if (rng() > 0.65) continue;
        const dx = pts[i + 1][0] - pts[i - 1][0];
        const dy = pts[i + 1][1] - pts[i - 1][1];
        const ang = Math.atan2(dy, dx);
        const nx = -Math.sin(ang), ny = Math.cos(ang);
        const count = 2 + Math.floor(rng() * 2);
        for (let c = 0; c < count; c++) {
          const lat = (rng() - 0.5) * halfW * 1.45;
          const sx = pts[i][0] + nx * lat + (rng() - 0.5) * 6;
          const sy = pts[i][1] + ny * lat + (rng() - 0.5) * 6;
          const poly = makeOrganicBlob(sx, sy, 2.8 + rng() * 3.5, 1.8 + rng() * 2.0, ang + (rng() - 0.5) * 0.6, 4, 0.14, rng);
          laneStones.push({
            pts: poly,
            tone: rng() > 0.5 ? 'rgba(222, 200, 148, 0.24)' : 'rgba(92, 74, 48, 0.22)',
            bbox: bboxOfPoints(poly, 4)
          });
        }
      }
    }

    const dirtPebbles = [];
    for (let i = 0; i < 620; i++) {
      const ln = allRoadPolys[Math.floor(rng() * allRoadPolys.length)];
      const p = ln.pts[Math.floor(rng() * ln.pts.length)];
      const spread = ln.width * 0.44;
      const px = p[0] + (rng() - 0.5) * spread * 1.45;
      const py = p[1] + (rng() - 0.5) * spread * 1.45;
      const r = 0.6 + rng() * 1.4;
      dirtPebbles.push({
        x: px, y: py, r,
        col: rng() > 0.4 ? 'rgba(78, 60, 38, 0.32)' : 'rgba(226, 208, 162, 0.28)',
        bbox: [px - 3, py - 3, px + 3, py + 3]
      });
    }

    // -----------------------------------------------------------------------
    // 6. SCULPTED 2.5D JUNGLE CLIFF FORMATIONS (Iconic Chunky Rift Terrain)
    // -----------------------------------------------------------------------
    const cliffSpecs = [
      // West Quadrant (Blue Top-Side Jungle)
      { x: 162, y: 495, rx: 32, ry: 68, rot: -0.10, h: 15, kind: 'crescent', bend: 6, trees: 4 },
      { x: 325, y: 585, rx: 34, ry: 56, rot: 0.40, h: 16, kind: 'crescent', bend: 9, trees: 4 },
      { x: 312, y: 748, rx: 48, ry: 34, rot: -0.52, h: 15, kind: 'blob', trees: 4 },
      { x: 448, y: 678, rx: 52, ry: 27, rot: -0.78, h: 15, kind: 'crescent', bend: 7, trees: 3 },
      { x: 158, y: 842, rx: 42, ry: 32, rot: 0.35, h: 14, kind: 'blob', trees: 3 },
      { x: 245, y: 340, rx: 38, ry: 28, rot: -0.55, h: 14, kind: 'blob', trees: 2 },

      // North Quadrant (Red Top-Side Jungle)
      { x: 465, y: 202, rx: 76, ry: 30, rot: -0.18, h: 16, kind: 'crescent', bend: 6, trees: 5 },
      { x: 635, y: 325, rx: 32, ry: 52, rot: -0.25, h: 16, kind: 'crescent', bend: -8, trees: 4 },
      { x: 795, y: 192, rx: 68, ry: 30, rot: 0.14, h: 15, kind: 'blob', trees: 5 },
      { x: 778, y: 388, rx: 42, ry: 25, rot: -0.72, h: 14, kind: 'blob', trees: 3 },
      { x: 545, y: 420, rx: 30, ry: 38, rot: 0.60, h: 14, kind: 'blob', trees: 2 },

      // South Quadrant (Blue Bot-Side Jungle)
      { x: 822, y: 1078, rx: 74, ry: 30, rot: -0.18, h: 16, kind: 'crescent', bend: -6, trees: 5 },
      { x: 645, y: 955, rx: 32, ry: 52, rot: -0.25, h: 16, kind: 'crescent', bend: 8, trees: 4 },
      { x: 488, y: 1088, rx: 68, ry: 30, rot: 0.14, h: 15, kind: 'blob', trees: 5 },
      { x: 535, y: 888, rx: 40, ry: 24, rot: -0.72, h: 14, kind: 'blob', trees: 3 },
      { x: 735, y: 860, rx: 28, ry: 34, rot: 0.60, h: 14, kind: 'blob', trees: 2 },

      // East Quadrant (Red Bot-Side Jungle)
      { x: 1114, y: 785, rx: 28, ry: 60, rot: -0.10, h: 15, kind: 'crescent', bend: -6, trees: 4 },
      { x: 955, y: 695, rx: 34, ry: 56, rot: 0.40, h: 16, kind: 'crescent', bend: -9, trees: 4 },
      { x: 965, y: 532, rx: 48, ry: 34, rot: -0.52, h: 15, kind: 'blob', trees: 4 },
      { x: 835, y: 598, rx: 52, ry: 27, rot: -0.78, h: 15, kind: 'crescent', bend: -7, trees: 3 },
      { x: 774, y: 734, rx: 38, ry: 14, rot: -0.733, h: 11, kind: 'blob', trees: 1 }, // Near BENCH_OBB, clear of bent river
      { x: 1112, y: 432, rx: 40, ry: 30, rot: 0.35, h: 14, kind: 'blob', trees: 3 },
      { x: 1035, y: 940, rx: 38, ry: 28, rot: -0.55, h: 14, kind: 'blob', trees: 2 }
    ];

    function buildCliffGeometry(spec, isOuter) {
      const topPts = spec.kind === 'crescent'
        ? makeCrescentPoly(spec.x, spec.y, spec.rx, spec.ry, spec.rot, spec.bend || 5, rng)
        : makeOrganicBlob(spec.x, spec.y, spec.rx, spec.ry, spec.rot, 4, 0.15, rng);
      const turfPts = insetPoly(topPts, 0.84, -0.8, -1.0);
      const innerTurfPts = insetPoly(topPts, 0.56, -1.5, -1.5);
      const basePts = topPts.map(p => [p[0] + spec.h * 0.12, p[1] + spec.h]);

      // Build explicit faceted rock wall quads for every south-facing / side-facing edge!
      const wallFacets = [];
      const n = topPts.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const a = topPts[i], b = topPts[j];
        const ba = basePts[i], bb = basePts[j];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        // Outward normal (assuming clockwise or CCW, let's check cross product relative to centroid)
        const mx = (a[0] + b[0]) * 0.5 - spec.x;
        const my = (a[1] + b[1]) * 0.5 - spec.y;
        // Include any edge on the lower/side rim (my > -spec.ry * 0.25)
        if (my > -spec.ry * 0.35 || Math.abs(mx) > spec.rx * 0.4) {
          // Sun comes from NW (-1, -1): faces pointing SW/W are lighter, SE/S are darker
          const len = Math.hypot(mx, my) || 1;
          const sunDot = (-mx / len) * 0.707 + (-my / len) * 0.707;
          let col;
          if (isOuter) {
            col = sunDot > 0.15 ? '#485b55' : (sunDot > -0.35 ? '#32413e' : '#212b2a');
          } else {
            col = sunDot > 0.15 ? '#5d7172' : (sunDot > -0.35 ? '#425256' : '#2a363b');
          }
          wallFacets.push({
            quad: [a, b, bb, ba],
            col
          });
        }
      }

      // Scattered mossy rocks on plateau
      const topRocks = [];
      for (let k = 0; k < 4; k++) {
        const ang = rng() * Math.PI * 2;
        const rr = rng() * 0.45;
        const rx = spec.x + Math.cos(ang) * spec.rx * rr;
        const ry = spec.y + Math.sin(ang) * spec.ry * rr;
        topRocks.push({ x: rx, y: ry, r: 2.2 + rng() * 3.0, rot: rng() * Math.PI });
      }

      // Moss overhang clusters (organic scalloped shapes, not floating flat ellipses)
      const mossDrapes = [];
      for (let i = 0; i < n; i += 2) {
        const p = topPts[i];
        const tp = turfPts[i];
        if (p[1] > spec.y - spec.ry * 0.05) {
          const mx = lerp(tp[0], p[0], 0.55);
          const my = lerp(tp[1], p[1], 0.55);
          mossDrapes.push({
            pts: makeOrganicBlob(mx, my, 2.8 + rng() * 2.2, 1.8 + rng() * 1.4, rng() * Math.PI, 3, 0.28, rng),
            col: rng() > 0.5 ? '#4c793e' : '#3a6133'
          });
        }
      }

      const pad = spec.h + 18;
      return {
        spec, topPts, turfPts, innerTurfPts, basePts, wallFacets, topRocks, mossDrapes,
        bbox: bboxOfPoints(topPts.concat(basePts), pad)
      };
    }

    const cliffs = cliffSpecs.map(spec => buildCliffGeometry(spec, false));

    // -----------------------------------------------------------------------
    // 7. OUTER MOUNTAIN CLIFFS (Outside Fortress Perimeter)
    // -----------------------------------------------------------------------
    const outerMountainSpecs = [
      { x: 52, y: 56, rx: 74, ry: 52, rot: -0.65, h: 24, kind: 'blob' },
      { x: 128, y: 26, rx: 66, ry: 32, rot: -0.25, h: 18, kind: 'blob' },
      { x: 24, y: 152, rx: 34, ry: 58, rot: 0.2, h: 18, kind: 'blob' },
      { x: 1228, y: 1224, rx: 74, ry: 52, rot: -0.65, h: 24, kind: 'blob' },
      { x: 1155, y: 1254, rx: 66, ry: 32, rot: -0.25, h: 18, kind: 'blob' },
      { x: 1254, y: 1135, rx: 34, ry: 58, rot: 0.2, h: 18, kind: 'blob' },
      { x: 20, y: 500, rx: 28, ry: 125, rot: 0, h: 15, kind: 'blob' },
      { x: 20, y: 840, rx: 28, ry: 115, rot: 0, h: 15, kind: 'blob' },
      { x: 520, y: 20, rx: 130, ry: 24, rot: 0, h: 15, kind: 'blob' },
      { x: 880, y: 20, rx: 120, ry: 24, rot: 0, h: 15, kind: 'blob' },
      { x: 1260, y: 480, rx: 28, ry: 125, rot: 0, h: 15, kind: 'blob' },
      { x: 1260, y: 820, rx: 28, ry: 115, rot: 0, h: 15, kind: 'blob' },
      { x: 480, y: 1260, rx: 130, ry: 24, rot: 0, h: 15, kind: 'blob' },
      { x: 840, y: 1260, rx: 125, ry: 24, rot: 0, h: 15, kind: 'blob' }
    ];
    const outerMountainRidges = outerMountainSpecs.map(spec => buildCliffGeometry(spec, true));

    // -----------------------------------------------------------------------
    // 8. OUTER FORTRESS WALLS, WATCHTOWERS & BANNERS
    // -----------------------------------------------------------------------
    const watchtowers = [
      { x: 44, y: 1030, team: 'blue', r: 12.5 },
      { x: 44, y: 760, team: 'blue', r: 11.5 },
      { x: 44, y: 470, team: 'blue', r: 11.5 },
      { x: 64, y: 196, team: 'blue', r: 12.5 },
      { x: 196, y: 64, team: 'blue', r: 12.5 },
      { x: 470, y: 44, team: 'blue', r: 11.5 },
      { x: 755, y: 44, team: 'red', r: 11.5 },
      { x: 1035, y: 44, team: 'red', r: 12.5 },
      { x: 1215, y: 66, team: 'red', r: 15.0 },
      { x: 1238, y: 245, team: 'red', r: 12.5 },
      { x: 1238, y: 525, team: 'red', r: 11.5 },
      { x: 1238, y: 810, team: 'red', r: 11.5 },
      { x: 1218, y: 1085, team: 'red', r: 12.5 },
      { x: 1085, y: 1218, team: 'red', r: 12.5 },
      { x: 810, y: 1238, team: 'blue', r: 11.5 },
      { x: 525, y: 1238, team: 'blue', r: 11.5 },
      { x: 245, y: 1238, team: 'blue', r: 12.5 },
      { x: 66, y: 1215, team: 'blue', r: 14.0 }
    ].map(wt => ({ ...wt, bbox: [wt.x - 24, wt.y - 34, wt.x + 24, wt.y + 24] }));

    const wallMerlons = [];
    for (let i = 0; i < arenaPerimeterPts.length; i++) {
      const a = arenaPerimeterPts[i];
      const b = arenaPerimeterPts[(i + 1) % arenaPerimeterPts.length];
      const segLen = dist(a[0], a[1], b[0], b[1]);
      const count = Math.max(1, Math.floor(segLen / 17));
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let k = 0; k < count; k++) {
        const t = (k + 0.5) / count;
        const mx = lerp(a[0], b[0], t);
        const my = lerp(a[1], b[1], t);
        wallMerlons.push({
          x: mx, y: my, ang,
          bbox: [mx - 10, my - 10, mx + 10, my + 10]
        });
      }
    }

    const blueInhibs = [{ x: 96, y: 1072 }, { x: 163, y: 1117 }, { x: 208, y: 1184 }];
    const redInhibs = [{ x: 1072, y: 96 }, { x: 1117, y: 163 }, { x: 1184, y: 208 }];

    // -----------------------------------------------------------------------
    // 10. STYLIZED LAYERED PINE TREES (Dense Outer Forest + Cliff Groves)
    // -----------------------------------------------------------------------
    const trees = [];

    function tooCloseToAnyRoad(x, y, margin) {
      for (let i = 0; i < allRoadPolys.length; i++) {
        if (pointToPolylineDist(x, y, allRoadPolys[i].pts) < allRoadPolys[i].width * 0.5 + margin) {
          return true;
        }
      }
      return false;
    }

    // Dense outer mountain pine forest framing the entire map perimeter & corners
    for (let i = 0; i < 340; i++) {
      let x, y;
      const band = i % 6;
      if (band === 0) { x = 4 + rng() * 34; y = 40 + rng() * 1160; }        // Left outer slope
      else if (band === 1) { x = 1242 + rng() * 34; y = 80 + rng() * 1160; } // Right outer slope
      else if (band === 2) { x = 40 + rng() * 1160; y = 4 + rng() * 34; }    // Top outer slope
      else if (band === 3) { x = 80 + rng() * 1160; y = 1242 + rng() * 34; } // Bottom outer slope
      else if (band === 4) { x = 6 + rng() * 185; y = 6 + rng() * 185; if (x + y > 220) continue; } // TL mountain
      else { x = 1090 + rng() * 184; y = 1090 + rng() * 184; if (x + y < 2340) continue; } // BR mountain

      if (dist(x, y, 52, 1228) < 48 || dist(x, y, 1228, 52) < 48) continue;
      const sc = 0.72 + rng() * 0.72;
      trees.push({
        x, y, s: sc,
        shade: Math.floor(rng() * 3),
        bbox: [x - 16 * sc, y - 24 * sc, x + 16 * sc, y + 12 * sc]
      });
    }

    // Lush pine tree clusters atop interior jungle cliff islands
    for (let cIdx = 0; cIdx < cliffs.length; cIdx++) {
      const cl = cliffs[cIdx];
      const count = Math.round((cl.spec.trees || 0) * 1.45);
      for (let k = 0; k < count; k++) {
        const ang = (k / Math.max(1, count)) * Math.PI * 2 + rng() * 0.9;
        const rr = 0.10 + rng() * 0.48;
        const tx = cl.spec.x + Math.cos(ang) * cl.spec.rx * rr;
        const ty = cl.spec.y + Math.sin(ang) * cl.spec.ry * rr;
        if (tooCloseToAnyRoad(tx, ty, 5)) continue;
        const sc = 0.62 + rng() * 0.36;
        trees.push({
          x: tx, y: ty, s: sc,
          shade: Math.floor(rng() * 3),
          bbox: [tx - 16 * sc, ty - 24 * sc, tx + 16 * sc, ty + 12 * sc]
        });
      }
    }

    trees.sort((a, b) => a.y - b.y);

    // -----------------------------------------------------------------------
    // 11. TALL GRASS / BRUSH PATCHES (Rich Emerald Rift Bushes)
    // -----------------------------------------------------------------------
    const brushSpecs = [
      // Top lane alcoves & river mouth
      { x: 112, y: 775, rx: 14, ry: 24, rot: 0.05 },
      { x: 114, y: 550, rx: 14, ry: 24, rot: 0.04 },
      { x: 205, y: 120, rx: 22, ry: 12, rot: -0.42 },
      { x: 545, y: 68, rx: 24, ry: 11, rot: 0.02 },
      { x: 615, y: 122, rx: 20, ry: 11, rot: 0.06 },

      // Bot lane alcoves
      { x: 660, y: 1158, rx: 20, ry: 11, rot: 0.04 },
      { x: 735, y: 1212, rx: 24, ry: 11, rot: 0.02 },
      { x: 1082, y: 1160, rx: 22, ry: 12, rot: -0.45 },
      { x: 1166, y: 730, rx: 14, ry: 24, rot: 0.04 },
      { x: 1168, y: 505, rx: 14, ry: 24, rot: 0.05 },

      // River dot-bushes & pit approach bushes
      { x: 350, y: 318, rx: 15, ry: 12, rot: -0.6 },
      { x: 505, y: 515, rx: 14, ry: 11, rot: -0.75 },
      { x: 775, y: 785, rx: 13, ry: 10, rot: -0.75 },
      { x: 930, y: 962, rx: 15, ry: 12, rot: -0.6 },

      // Mid lane river-side brushes
      { x: 518, y: 718, rx: 18, ry: 10, rot: -0.78 },
      { x: 582, y: 772, rx: 16, ry: 9, rot: -0.78 },
      { x: 762, y: 562, rx: 18, ry: 10, rot: -0.78 },
      { x: 698, y: 508, rx: 16, ry: 9, rot: -0.78 },

      // Jungle buff & tri-brushes
      { x: 222, y: 515, rx: 13, ry: 16, rot: 0.3 },
      { x: 255, y: 392, rx: 16, ry: 11, rot: -0.4 },
      { x: 690, y: 270, rx: 17, ry: 11, rot: 0.25 },
      { x: 635, y: 405, rx: 14, ry: 11, rot: -0.3 },
      { x: 590, y: 1010, rx: 17, ry: 11, rot: 0.25 },
      { x: 645, y: 875, rx: 14, ry: 11, rot: -0.3 },
      { x: 1058, y: 765, rx: 13, ry: 16, rot: 0.3 },
      { x: 1025, y: 888, rx: 16, ry: 11, rot: -0.4 }
    ];

    const brushes = brushSpecs.map(b => {
      const tufts = [];
      const count = Math.round((b.rx * b.ry) / 11) + 10;
      const cosR = Math.cos(b.rot), sinR = Math.sin(b.rot);
      for (let i = 0; i < count; i++) {
        const ang = rng() * Math.PI * 2;
        const rr = Math.sqrt(rng()) * 0.88;
        const lx = Math.cos(ang) * b.rx * rr;
        const ly = Math.sin(ang) * b.ry * rr;
        const tx = b.x + lx * cosR - ly * sinR;
        const ty = b.y + lx * sinR + ly * cosR;
        tufts.push({
          x: tx, y: ty,
          h: 4.8 + rng() * 4.6,
          lean: (rng() - 0.5) * 3.5,
          col: rng() > 0.45 ? '#488542' : (rng() > 0.5 ? '#619e4b' : '#2f6133')
        });
      }
      tufts.sort((u, v) => u.y - v.y);
      const pad = Math.max(b.rx, b.ry) + 14;
      return { ...b, tufts, bbox: [b.x - pad, b.y - pad, b.x + pad, b.y + pad] };
    });

    // -----------------------------------------------------------------------
    // 12. MICRO GRASS TUFTS & WILDFLOWERS ON MEADOW TURF (Dense for 7.5x Zoom!)
    // -----------------------------------------------------------------------
    const turfTufts = [];
    for (let i = 0; i < 1650; i++) {
      const tx = 54 + rng() * 1172;
      const ty = 54 + rng() * 1172;
      if (dist(tx, ty, 20, 1260) < 236 || dist(tx, ty, 1260, 20) < 236) continue;
      if (pointToPolylineDist(tx, ty, riverPts) < 42) continue;
      if (tooCloseToAnyRoad(tx, ty, 4)) continue;
      turfTufts.push({
        x: tx, y: ty,
        blades: 2 + Math.floor(rng() * 3),
        h: 2.2 + rng() * 2.4,
        col: rng() > 0.35 ? 'rgba(136, 182, 88, 0.56)' : 'rgba(30, 58, 30, 0.45)',
        flower: rng() > 0.91 ? (rng() > 0.5 ? '#f5df8c' : '#a8e4ef') : null,
        bbox: [tx - 6, ty - 6, tx + 6, ty + 6]
      });
    }

    // -----------------------------------------------------------------------
    // 13. WARM TORCHES & CROSSROADS BRAZIERS
    // -----------------------------------------------------------------------
    const braziers = [
      { x: 74, y: 1020, team: 'blue' }, { x: 118, y: 1020, team: 'blue' },
      { x: 206, y: 1034, team: 'blue' }, { x: 244, y: 1072, team: 'blue' },
      { x: 256, y: 1158, team: 'blue' }, { x: 256, y: 1206, team: 'blue' },
      { x: 1020, y: 74, team: 'red' }, { x: 1020, y: 118, team: 'red' },
      { x: 1034, y: 206, team: 'red' }, { x: 1072, y: 244, team: 'red' },
      { x: 1158, y: 256, team: 'red' }, { x: 1206, y: 256, team: 'red' },
      { x: 56, y: 650, team: 'warm' }, { x: 56, y: 380, team: 'warm' },
      { x: 380, y: 56, team: 'warm' }, { x: 650, y: 56, team: 'warm' },
      { x: 1224, y: 630, team: 'warm' }, { x: 1224, y: 900, team: 'warm' },
      { x: 900, y: 1224, team: 'warm' }, { x: 630, y: 1224, team: 'warm' },
      { x: 365, y: 470, team: 'warm' }, { x: 465, y: 365, team: 'warm' },
      { x: 815, y: 915, team: 'warm' }, { x: 915, y: 815, team: 'warm' },
      { x: 545, y: 735, team: 'warm' }, { x: 735, y: 545, team: 'warm' }
    ].map(b => ({ ...b, phase: rng() * Math.PI * 2, bbox: [b.x - 24, b.y - 24, b.x + 24, b.y + 24] }));

    const turretPads = turretPoints.map(tp => ({
      x: tp.x, y: tp.y,
      team: tp.team || ((tp.x + tp.y < 1280) ? (tp.x > 640 ? 'red' : 'blue') : (tp.x > 640 ? 'red' : 'blue')),
      bbox: [tp.x - 22, tp.y - 22, tp.x + 22, tp.y + 22]
    }));

    return {
      blue, red, puddles, turretPads,
      arenaPerimeterPts, mainLanes, junglePaths, allRoadPolys,
      riverPts, riverShorePoly, riverShallowPoly, riverMainPoly, riverDeepPoly,
      riverBbox, riverRipples, riverRocks, fordStones,
      baronPit, dragonPit,
      blueInhibs, redInhibs,
      meadowPatches, laneStones, dirtPebbles, turfTufts,
      cliffs, outerMountainRidges,
      watchtowers, wallMerlons, trees, brushes, braziers
    };
  }

  // -------------------------------------------------------------------------
  // DRAWING PRIMITIVES (ZERO RANDOM CALLS DURING RENDER!)
  // -------------------------------------------------------------------------

  function drawCliffShape(ctx, cl, isHigh, isOuter, stonePattern, grassPattern) {
    // 1. Soft ambient drop shadow
    ctx.fillStyle = isOuter ? 'rgba(8, 15, 14, 0.45)' : 'rgba(10, 20, 16, 0.40)';
    fillClosedPoly(ctx, cl.basePts.map(p => [p[0] + 2.2, p[1] + 4.5]));
    ctx.fill();

    // 2. Faceted 2.5D stone cliff wall quads (connects top rim seamlessly to base!)
    for (let i = 0; i < cl.wallFacets.length; i++) {
      const wf = cl.wallFacets[i];
      ctx.fillStyle = wf.col;
      fillClosedPoly(ctx, wf.quad);
      ctx.fill();
      if (isHigh) {
        ctx.strokeStyle = 'rgba(18, 26, 28, 0.58)';
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }

    // Dark outer contour around entire cliff base + top silhouette
    ctx.strokeStyle = '#182224';
    ctx.lineWidth = 1.1;
    fillClosedPoly(ctx, cl.basePts);
    ctx.stroke();

    // 3. Top beveled stone rim (with weathered stone pattern if high detail)
    ctx.fillStyle = isHigh && stonePattern ? stonePattern : (isOuter ? '#5d7066' : '#71847b');
    fillClosedPoly(ctx, cl.topPts);
    ctx.fill();
    ctx.fillStyle = isOuter ? 'rgba(68, 86, 76, 0.38)' : 'rgba(130, 146, 136, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#1a2526';
    ctx.lineWidth = 1.15;
    ctx.stroke();

    // 4. Sunlit NW rim highlight
    if (isHigh) {
      ctx.strokeStyle = 'rgba(202, 222, 178, 0.34)';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      const startIdx = Math.floor(cl.topPts.length * 0.52);
      ctx.moveTo(cl.topPts[startIdx][0], cl.topPts[startIdx][1]);
      for (let i = startIdx + 1; i < cl.topPts.length; i++) {
        ctx.lineTo(cl.topPts[i][0], cl.topPts[i][1]);
      }
      for (let i = 0; i < Math.floor(cl.topPts.length * 0.16); i++) {
        ctx.lineTo(cl.topPts[i][0], cl.topPts[i][1]);
      }
      ctx.stroke();
    }

    // 5. Inset mossy turf plateau on top of cliff
    if (isHigh && grassPattern) {
      ctx.fillStyle = grassPattern;
      fillClosedPoly(ctx, cl.turfPts);
      ctx.fill();
      ctx.fillStyle = isOuter ? 'rgba(24, 46, 28, 0.28)' : 'rgba(72, 118, 56, 0.22)';
      ctx.fill();
    } else {
      const topGrad = ctx.createLinearGradient(cl.bbox[0], cl.bbox[1], cl.bbox[2], cl.bbox[3]);
      if (isOuter) {
        topGrad.addColorStop(0, '#44683b');
        topGrad.addColorStop(1, '#27432a');
      } else {
        topGrad.addColorStop(0, '#628d4b');
        topGrad.addColorStop(0.6, '#48703c');
        topGrad.addColorStop(1, '#31512e');
      }
      ctx.fillStyle = topGrad;
      fillClosedPoly(ctx, cl.turfPts);
      ctx.fill();
    }

    // Sunlit inner mound highlight on plateau
    if (isHigh) {
      ctx.fillStyle = isOuter ? 'rgba(98, 138, 72, 0.16)' : 'rgba(132, 178, 84, 0.22)';
      fillClosedPoly(ctx, cl.innerTurfPts);
      ctx.fill();
      ctx.strokeStyle = 'rgba(24, 42, 22, 0.42)';
      ctx.lineWidth = 0.7;
      fillClosedPoly(ctx, cl.turfPts);
      ctx.stroke();
    }

    // Small mossy overhang lobes along lower lip
    if (isHigh && cl.mossDrapes) {
      for (let i = 0; i < cl.mossDrapes.length; i++) {
        const md = cl.mossDrapes[i];
        ctx.fillStyle = md.col;
        fillClosedPoly(ctx, md.pts);
        ctx.fill();
        ctx.strokeStyle = 'rgba(22, 38, 20, 0.55)';
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }
    }

    // Small rock outcrops on plateau
    if (isHigh && cl.topRocks) {
      for (let i = 0; i < cl.topRocks.length; i++) {
        const rk = cl.topRocks[i];
        ctx.fillStyle = '#5e6e6c';
        ctx.beginPath();
        ctx.ellipse(rk.x, rk.y, rk.r, rk.r * 0.68, rk.rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1d2728';
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }
    }
  }

  function drawStylizedPineTree(ctx, t, isHigh) {
    const s = t.s;
    const x = t.x, y = t.y;
    ctx.fillStyle = 'rgba(8, 18, 14, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x + 2.8 * s, y + 3.8 * s, 9.5 * s, 5.2 * s, 0.25, 0, Math.PI * 2);
    ctx.fill();

    if (isHigh) {
      ctx.fillStyle = '#3b291d';
      ctx.fillRect(x - 1.5 * s, y - 2 * s, 3 * s, 5 * s);
    }

    const baseCols = ['#1e3e28', '#22452b', '#1b3925'];
    const midCols = ['#2d5c38', '#33653d', '#295434'];
    const topCols = ['#457d46', '#4f894b', '#3f7342'];
    const ti = t.shade % 3;

    const tiers = [
      { oy: 0, r: 9.2, col: baseCols[ti] },
      { oy: -4.2, r: 7.1, col: midCols[ti] },
      { oy: -8.0, r: 4.8, col: topCols[ti] }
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
        const rr = (i % 2 === 0) ? rad : rad * 0.68;
        const px = x + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr * 0.86;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      if (isHigh || k === 0) {
        ctx.strokeStyle = '#15261b';
        ctx.lineWidth = isHigh ? 0.72 : 0.9;
        ctx.stroke();
      }
    }

    if (isHigh) {
      ctx.fillStyle = 'rgba(142, 194, 96, 0.38)';
      ctx.beginPath();
      ctx.arc(x - 1.4 * s, y - 9.2 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBrushPatch(ctx, b, isHigh) {
    ctx.fillStyle = 'rgba(10, 24, 15, 0.38)';
    ctx.save();
    ctx.translate(b.x + 1.5, b.y + 2.5);
    ctx.rotate(b.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, b.rx * 1.08, b.ry * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#254a29';
    ctx.beginPath();
    ctx.ellipse(-1.2, -1.5, b.rx * 0.96, b.ry * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!isHigh) {
      ctx.fillStyle = '#3f763d';
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, b.rx * 0.88, b.ry * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    for (let i = 0; i < b.tufts.length; i++) {
      const tf = b.tufts[i];
      ctx.fillStyle = tf.col;
      ctx.strokeStyle = '#152b18';
      ctx.lineWidth = 0.42;
      ctx.beginPath();
      ctx.moveTo(tf.x - 1.8, tf.y + 1.2);
      ctx.quadraticCurveTo(tf.x + tf.lean * 0.5 - 0.8, tf.y - tf.h * 0.6, tf.x + tf.lean, tf.y - tf.h);
      ctx.quadraticCurveTo(tf.x + tf.lean * 0.5 + 1.2, tf.y - tf.h * 0.5, tf.x + 1.9, tf.y + 1.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawTurretPad(ctx, pad, isHigh) {
    const isBlue = pad.team === 'blue';
    const r = 13.5;

    ctx.save();
    ctx.translate(pad.x, pad.y);

    ctx.fillStyle = 'rgba(12, 18, 20, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0.8, 1.5, r + 1.8, (r + 1.8) * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isBlue ? '#5b6b76' : '#65666e';
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1c262a';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.fillStyle = isBlue ? '#72838f' : '#7b7c85';
    ctx.beginPath();
    ctx.ellipse(0, -0.4, r * 0.72, r * 0.72 * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isHigh) {
      ctx.strokeStyle = 'rgba(24, 34, 38, 0.55)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35 * 0.88);
        ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96 * 0.88);
      }
      ctx.stroke();

      ctx.strokeStyle = isBlue ? 'rgba(56, 189, 248, 0.58)' : 'rgba(248, 113, 113, 0.58)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, -0.4, r * 0.45, r * 0.45 * 0.88, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBrazier(ctx, br, isHigh) {
    ctx.save();
    ctx.translate(br.x, br.y);

    const glowR = isHigh ? 22 : 16;
    const gg = ctx.createRadialGradient(0, 0, 1, 0, 0, glowR);
    if (br.team === 'blue') {
      gg.addColorStop(0, 'rgba(110, 220, 255, 0.34)');
      gg.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
      gg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else if (br.team === 'red') {
      gg.addColorStop(0, 'rgba(255, 168, 84, 0.40)');
      gg.addColorStop(0.5, 'rgba(239, 98, 48, 0.15)');
      gg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    } else {
      gg.addColorStop(0, 'rgba(255, 198, 92, 0.42)');
      gg.addColorStop(0.5, 'rgba(245, 158, 52, 0.15)');
      gg.addColorStop(1, 'rgba(245, 158, 52, 0)');
    }
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(10, 14, 16, 0.50)';
    ctx.beginPath();
    ctx.ellipse(0.8, 1.8, 4.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#485458';
    ctx.strokeStyle = '#192124';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.arc(0, 0, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = br.team === 'blue' ? '#38bdf8' : '#f97316';
    ctx.beginPath();
    ctx.arc(0, -0.5, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = br.team === 'blue' ? '#e0f2fe' : '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -0.8, 1.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBaseCourtyard(ctx, team, scene, isHigh, stonePattern) {
    const isBlue = team === 'blue';
    const cornerX = isBlue ? 22 : S - 22;
    const cornerY = isBlue ? S - 22 : 22;
    const nexusPos = isBlue ? scene.blue : scene.red;
    const inhibs = isBlue ? scene.blueInhibs : scene.redInhibs;
    const wallR = 236;
    const plazaR = 226;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cornerX, cornerY, plazaR, 0, Math.PI * 2);
    ctx.clip();

    if (isHigh && stonePattern) {
      ctx.fillStyle = stonePattern;
      ctx.fillRect(cornerX - plazaR, cornerY - plazaR, plazaR * 2, plazaR * 2);
    }

    const fg = ctx.createRadialGradient(nexusPos.x, nexusPos.y, 18, cornerX, cornerY, plazaR);
    if (isBlue) {
      fg.addColorStop(0, 'rgba(124, 143, 155, 0.72)');
      fg.addColorStop(0.55, 'rgba(104, 121, 133, 0.78)');
      fg.addColorStop(1, 'rgba(78, 94, 106, 0.85)');
    } else {
      fg.addColorStop(0, 'rgba(124, 128, 138, 0.72)');
      fg.addColorStop(0.55, 'rgba(102, 105, 115, 0.78)');
      fg.addColorStop(1, 'rgba(78, 82, 92, 0.85)');
    }
    ctx.fillStyle = fg;
    ctx.fillRect(cornerX - plazaR, cornerY - plazaR, plazaR * 2, plazaR * 2);

    if (isHigh) {
      ctx.save();
      ctx.translate(nexusPos.x, nexusPos.y);
      ctx.rotate(-Math.PI * 0.25);
      const step = 13;
      for (let gx = -240; gx <= 240; gx += step) {
        for (let gy = -240; gy <= 240; gy += step) {
          const checker = ((Math.round(gx / step) + Math.round(gy / step)) & 1) === 0;
          ctx.fillStyle = checker ? 'rgba(255,255,255,0.055)' : 'rgba(12,18,26,0.075)';
          ctx.fillRect(gx + 0.6, gy + 0.6, step - 1.2, step - 1.2);
        }
      }
      ctx.strokeStyle = 'rgba(22, 30, 38, 0.42)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      for (let g = -240; g <= 240; g += step) {
        ctx.moveTo(g, -240); ctx.lineTo(g, 240);
        ctx.moveTo(-240, g); ctx.lineTo(240, g);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = isBlue ? 'rgba(56, 189, 248, 0.35)' : 'rgba(248, 113, 113, 0.35)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(nexusPos.x, nexusPos.y, 44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(204, 178, 118, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(nexusPos.x, nexusPos.y, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = isBlue ? 'rgba(125, 211, 252, 0.14)' : 'rgba(252, 165, 165, 0.14)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    for (const inh of inhibs) {
      ctx.moveTo(nexusPos.x, nexusPos.y);
      ctx.lineTo(inh.x, inh.y);
    }
    ctx.stroke();

    ctx.restore();

    const blueArcSegments = [[-1.54, -1.38], [-1.12, -0.92], [-0.65, -0.45], [-0.19, -0.02]];
    const baseArcSegments = isBlue
      ? blueArcSegments
      : blueArcSegments.map(([a, b]) => [a + Math.PI, b + Math.PI]);

    for (const inh of inhibs) {
      const a = Math.atan2(inh.y - cornerY, inh.x - cornerX);
      const gx = cornerX + Math.cos(a) * (wallR - 2);
      const gy = cornerY + Math.sin(a) * (wallR - 2);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(a);
      ctx.fillStyle = isBlue ? '#657580' : '#656871';
      ctx.strokeStyle = '#1b2428';
      ctx.lineWidth = 0.85;
      ctx.fillRect(-10, -21, 22, 42);
      ctx.strokeRect(-10, -21, 22, 42);
      if (isHigh) {
        ctx.strokeStyle = 'rgba(20, 26, 30, 0.55)';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(-4, -20); ctx.lineTo(-4, 20);
        ctx.moveTo(2, -20); ctx.lineTo(2, 20);
        ctx.moveTo(8, -20); ctx.lineTo(8, 20);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const seg of baseArcSegments) {
      ctx.strokeStyle = 'rgba(8, 14, 18, 0.46)';
      ctx.lineWidth = 17;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.arc(cornerX + 1, cornerY + 3.5, wallR, seg[0], seg[1]);
      ctx.stroke();

      ctx.strokeStyle = '#242f34';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cornerX, cornerY + 2, wallR, seg[0], seg[1]);
      ctx.stroke();

      ctx.strokeStyle = isBlue ? '#7a8a94' : '#797d87';
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.arc(cornerX, cornerY, wallR, seg[0], seg[1]);
      ctx.stroke();

      ctx.strokeStyle = isBlue ? 'rgba(130, 196, 224, 0.45)' : 'rgba(216, 150, 96, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cornerX, cornerY, wallR - 2.6, seg[0], seg[1]);
      ctx.stroke();

      for (const endA of seg) {
        const px = cornerX + Math.cos(endA) * wallR;
        const py = cornerY + Math.sin(endA) * wallR;
        ctx.fillStyle = isBlue ? '#60727d' : '#656873';
        ctx.strokeStyle = '#182125';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(px, py, 7.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isBlue ? '#38bdf8' : '#ef4444';
        ctx.beginPath();
        ctx.arc(px, py - 1, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const inh of inhibs) {
      ctx.save();
      ctx.translate(inh.x, inh.y);
      ctx.fillStyle = 'rgba(12, 18, 24, 0.42)';
      ctx.beginPath();
      ctx.arc(0, 1.5, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isBlue ? '#546673' : '#585b64';
      ctx.strokeStyle = '#1c262b';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isBlue ? 'rgba(56, 189, 248, 0.72)' : 'rgba(239, 68, 68, 0.72)';
      ctx.beginPath();
      ctx.moveTo(0, -5.2);
      ctx.lineTo(4.2, 0);
      ctx.lineTo(0, 5.2);
      ctx.lineTo(-4.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Spawn Fountain Terrace
    const fx = isBlue ? 52 : S - 52;
    const fy = isBlue ? S - 52 : 52;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.fillStyle = 'rgba(8, 14, 20, 0.48)';
    ctx.beginPath();
    ctx.arc(0, 2, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isBlue ? '#5b6c78' : '#5d606a';
    ctx.strokeStyle = '#1b2429';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isBlue ? '#788d9c' : '#7a7e8a';
    ctx.beginPath();
    ctx.arc(0, -1, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const poolG = ctx.createRadialGradient(0, -1, 2, 0, -1, 16);
    if (isBlue) {
      poolG.addColorStop(0, '#e0f2fe');
      poolG.addColorStop(0.55, '#38bdf8');
      poolG.addColorStop(1, 'rgba(14, 165, 233, 0.15)');
    } else {
      poolG.addColorStop(0, '#fee2e2');
      poolG.addColorStop(0.55, '#ef4444');
      poolG.addColorStop(1, 'rgba(220, 38, 38, 0.15)');
    }
    ctx.fillStyle = poolG;
    ctx.beginPath();
    ctx.arc(0, -1, 15, 0, Math.PI * 2);
    ctx.fill();

    const obAngles = isBlue
      ? [-Math.PI * 0.85, -Math.PI * 0.5, -Math.PI * 0.15]
      : [Math.PI * 0.15, Math.PI * 0.5, Math.PI * 0.85];
    for (const oa of obAngles) {
      const ox = Math.cos(oa) * 26;
      const oy = Math.sin(oa) * 26;
      ctx.fillStyle = isBlue ? '#485a66' : '#585a64';
      ctx.strokeStyle = '#192126';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(ox, oy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isBlue ? '#38bdf8' : '#dc2626';
      ctx.beginPath();
      ctx.arc(ox, oy - 2, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Ornate Team Nexus Crystal Spire
    ctx.save();
    ctx.translate(nexusPos.x, nexusPos.y);

    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
    if (isBlue) {
      aura.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      aura.addColorStop(0.55, 'rgba(14, 165, 233, 0.16)');
      aura.addColorStop(1, 'rgba(14, 165, 233, 0)');
    } else {
      aura.addColorStop(0, 'rgba(248, 113, 113, 0.45)');
      aura.addColorStop(0.55, 'rgba(220, 38, 38, 0.16)');
      aura.addColorStop(1, 'rgba(220, 38, 38, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(6, 12, 18, 0.52)';
    ctx.beginPath();
    ctx.ellipse(1.5, 4, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isBlue ? '#566977' : '#5b5e69';
    ctx.strokeStyle = '#182126';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * 21;
      const py = Math.sin(a) * 18;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isBlue ? '#758a99' : '#787b88';
    ctx.strokeStyle = '#c8aa6e';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * 15;
      const py = Math.sin(a) * 12.8;
      if (i === 0) ctx.moveTo(px, py - 1.5);
      else ctx.lineTo(px, py - 1.5);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#d4b36a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, 2); ctx.lineTo(-7, -14);
    ctx.moveTo(11, 2); ctx.lineTo(7, -14);
    ctx.moveTo(0, 7); ctx.lineTo(0, -10);
    ctx.stroke();

    const cGrad = ctx.createLinearGradient(-9, -30, 9, -2);
    if (isBlue) {
      cGrad.addColorStop(0, '#bae6fd');
      cGrad.addColorStop(0.5, '#38bdf8');
      cGrad.addColorStop(1, '#0284c7');
    } else {
      cGrad.addColorStop(0, '#fecaca');
      cGrad.addColorStop(0.5, '#ef4444');
      cGrad.addColorStop(1, '#991b1b');
    }
    ctx.fillStyle = cGrad;
    ctx.strokeStyle = '#141e24';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -31);
    ctx.lineTo(9.5, -14);
    ctx.lineTo(0, -2);
    ctx.lineTo(-9.5, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.moveTo(0, -29);
    ctx.lineTo(-5.5, -14);
    ctx.lineTo(0, -11);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawBossPit(ctx, pit, isBaron, isHigh, stonePattern) {
    const gm = pit.geom;
    const r = pit.r;

    // Pit floor cave water pool (feathered smoothly into river channel)
    const floorG = ctx.createRadialGradient(pit.x - 3, pit.y - 3, 4, pit.x, pit.y, r * 0.94);
    if (isBaron) {
      floorG.addColorStop(0, 'rgba(44, 28, 72, 0.95)');
      floorG.addColorStop(0.58, 'rgba(31, 58, 76, 0.72)');
      floorG.addColorStop(0.84, 'rgba(42, 92, 114, 0.25)');
      floorG.addColorStop(1, 'rgba(47, 100, 122, 0)');
    } else {
      floorG.addColorStop(0, 'rgba(66, 36, 24, 0.92)');
      floorG.addColorStop(0.58, 'rgba(40, 72, 84, 0.68)');
      floorG.addColorStop(0.84, 'rgba(44, 96, 116, 0.24)');
      floorG.addColorStop(1, 'rgba(47, 101, 122, 0)');
    }
    ctx.fillStyle = floorG;
    ctx.beginPath();
    ctx.arc(pit.x, pit.y, r * 0.94, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted organic rocky amphitheater cliff ring
    ctx.fillStyle = 'rgba(8, 16, 18, 0.42)';
    fillClosedPoly(ctx, gm.basePoly.map(p => [p[0] + 1, p[1] + 3]));
    ctx.fill();

    ctx.fillStyle = '#2d393e';
    fillClosedPoly(ctx, gm.basePoly);
    ctx.fill();
    ctx.strokeStyle = '#182124';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.fillStyle = isHigh && stonePattern ? stonePattern : '#677879';
    fillClosedPoly(ctx, gm.ringPoly);
    ctx.fill();
    ctx.fillStyle = 'rgba(116, 134, 132, 0.34)';
    ctx.fill();
    ctx.strokeStyle = '#1b2628';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Mossy upper ridge
    ctx.fillStyle = '#476e3f';
    fillClosedPoly(ctx, gm.turfPoly);
    ctx.fill();

    // Faceted rock slab joints
    if (isHigh) {
      ctx.strokeStyle = 'rgba(20, 28, 30, 0.55)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 1; i < gm.outerPts.length - 1; i += 2) {
        ctx.moveTo(gm.innerPts[i][0], gm.innerPts[i][1]);
        ctx.lineTo(gm.outerPts[i][0], gm.outerPts[i][1]);
      }
      ctx.stroke();
    }

    // Creature art inside pit
    ctx.save();
    ctx.translate(pit.x, pit.y);

    if (isBaron) {
      // Glowing purple water pool ripples
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(-1, 5, 25, 14, -0.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.30)';
      ctx.beginPath();
      ctx.ellipse(-1, 5, 17, 9, -0.15, 0, Math.PI * 2);
      ctx.stroke();

      // Coiled sinuous serpent body emerging from water
      ctx.fillStyle = '#38215c';
      ctx.strokeStyle = '#160d24';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(-11, 7, 10, 6.2, -0.45, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(10, 6, 9.5, 5.8, 0.45, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // S-curved serpent neck & torso with rounded submerged base
      ctx.fillStyle = '#53308a';
      ctx.beginPath();
      ctx.moveTo(-9.5, 5);
      ctx.bezierCurveTo(-13, -3, -8, -12, -5.5, -18);
      ctx.lineTo(5.5, -18);
      ctx.bezierCurveTo(9, -11, 13, -2, 9.5, 5);
      ctx.quadraticCurveTo(0, 11, -9.5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Segmented lavender chest belly plates
      ctx.fillStyle = '#8b5cf6';
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        ctx.ellipse(0, -11 + s * 5.8, 6.2 - s * 0.4, 3.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Curved shoulder claws/fins
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.moveTo(-8, -7); ctx.quadraticCurveTo(-17, -11, -15, -18); ctx.quadraticCurveTo(-10, -14, -7, -12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, -7); ctx.quadraticCurveTo(17, -11, 15, -18); ctx.quadraticCurveTo(10, -14, 7, -12); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Fierce horned Baron head & mandibles
      ctx.fillStyle = '#4c2882';
      ctx.beginPath();
      ctx.moveTo(-8, -18);
      ctx.lineTo(-14, -29);
      ctx.lineTo(-5, -24);
      ctx.lineTo(0, -33);
      ctx.lineTo(5, -24);
      ctx.lineTo(14, -29);
      ctx.lineTo(8, -18);
      ctx.quadraticCurveTo(0, -10, -8, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing magenta eyes
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(-3.2, -20, 1.6, 0, Math.PI * 2);
      ctx.arc(3.2, -20, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fdf4ff';
      ctx.beginPath();
      ctx.arc(-5.6, -22, 0.85, 0, Math.PI * 2);
      ctx.arc(5.6, -22, 0.85, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Elemental Dragon ember pool
      const eg = ctx.createRadialGradient(0, 2, 3, 0, 2, 24);
      eg.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
      eg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(0, 2, 24, 0, Math.PI * 2);
      ctx.fill();

      // Sculpted bat-like dragon wings with bone ridges
      ctx.fillStyle = '#9a3412';
      ctx.strokeStyle = '#261108';
      ctx.lineWidth = 0.95;
      // Left wing
      ctx.beginPath();
      ctx.moveTo(-4, -3);
      ctx.lineTo(-24, -17);
      ctx.lineTo(-20, -4);
      ctx.lineTo(-14, -6);
      ctx.lineTo(-15, 3);
      ctx.lineTo(-6, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right wing
      ctx.beginPath();
      ctx.moveTo(4, -3);
      ctx.lineTo(24, -17);
      ctx.lineTo(20, -4);
      ctx.lineTo(14, -6);
      ctx.lineTo(15, 3);
      ctx.lineTo(6, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Winding dragon tail
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, 9);
      ctx.quadraticCurveTo(16, 17, 21, 6);
      ctx.stroke();

      // Armored drake torso
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse(0, 1, 8.5, 11.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Golden chest belly plates
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(0, 2, 4.8, 7.5, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Horned dragon head
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-6.5, -9);
      ctx.lineTo(-10, -20);
      ctx.lineTo(-3, -15);
      ctx.lineTo(3, -15);
      ctx.lineTo(10, -20);
      ctx.lineTo(6.5, -9);
      ctx.lineTo(0, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-2.2, -10.5, 1.3, 0, Math.PI * 2);
      ctx.arc(2.2, -10.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawJungleCampProps(ctx, isHigh) {
    const blueCamps = [{ x: 255, y: 560 }, { x: 1025, y: 720 }];
    for (const c of blueCamps) {
      ctx.save();
      ctx.translate(c.x, c.y);
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 19);
      rg.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
      rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.stroke();

      ctx.fillStyle = '#475a66';
      ctx.strokeStyle = '#18242b';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 5.4, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7ef9ff';
      ctx.beginPath(); ctx.arc(0, -1, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    const redCamps = [{ x: 720, y: 325 }, { x: 560, y: 955 }];
    for (const c of redCamps) {
      ctx.save();
      ctx.translate(c.x, c.y);
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 19);
      rg.addColorStop(0, 'rgba(249, 115, 22, 0.36)');
      rg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(251, 146, 60, 0.48)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.stroke();

      ctx.fillStyle = '#5c4033';
      ctx.strokeStyle = '#241711';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 6.8, 5.6, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.arc(0, -1, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    if (!isHigh) return;

    const minorCamps = [
      { x: 245, y: 745, col: '#717f7d' }, { x: 1035, y: 535, col: '#717f7d' },
      { x: 660, y: 455, col: '#8d6e4c' }, { x: 620, y: 825, col: '#8d6e4c' },
      { x: 195, y: 415, col: '#4a8579' }, { x: 1085, y: 865, col: '#4a8579' },
      { x: 575, y: 195, col: '#7c786a' }, { x: 705, y: 1085, col: '#7c786a' }
    ];
    for (const mc of minorCamps) {
      ctx.fillStyle = 'rgba(28, 36, 30, 0.25)';
      ctx.beginPath(); ctx.arc(mc.x, mc.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = mc.col;
      ctx.strokeStyle = '#1d2524';
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(mc.x - 2.5, mc.y - 1, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(mc.x + 2.8, mc.y + 1.5, 2.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  function drawOuterFortressWall(ctx, scene, vx0, vy0, vx1, vy1, isHigh) {
    const pts = scene.arenaPerimeterPts;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = 'rgba(8, 16, 15, 0.44)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1] + 4);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1] + 4);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = '#253135';
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1] + 1.5);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1] + 1.5);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = '#6f7e82';
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = '#8b9998';
    ctx.lineWidth = 5.5;
    ctx.stroke();

    if (isHigh) {
      for (let i = 0; i < scene.wallMerlons.length; i++) {
        const m = scene.wallMerlons[i];
        if (!intersects(m.bbox, vx0, vy0, vx1, vy1)) continue;
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.ang);
        ctx.fillStyle = '#899695';
        ctx.strokeStyle = '#1b2427';
        ctx.lineWidth = 0.6;
        ctx.fillRect(-3.8, -5.8, 7.6, 3.0);
        ctx.strokeRect(-3.8, -5.8, 7.6, 3.0);
        ctx.fillRect(-3.8, 2.8, 7.6, 3.0);
        ctx.strokeRect(-3.8, 2.8, 7.6, 3.0);
        ctx.restore();
      }
    }

    for (let i = 0; i < scene.watchtowers.length; i++) {
      const wt = scene.watchtowers[i];
      if (!intersects(wt.bbox, vx0, vy0, vx1, vy1)) continue;
      const isBlue = wt.team === 'blue';
      ctx.save();
      ctx.translate(wt.x, wt.y);

      ctx.fillStyle = 'rgba(6, 12, 16, 0.48)';
      ctx.beginPath();
      ctx.ellipse(1.5, 4, wt.r + 2, (wt.r + 2) * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4e5d63';
      ctx.strokeStyle = '#182226';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, 0, wt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isBlue ? '#547387' : '#a8332c';
      ctx.beginPath();
      ctx.arc(0, -1.8, wt.r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isBlue ? '#9cc2d6' : '#f2c16b';
      ctx.beginPath();
      ctx.arc(-1, -3.0, wt.r * 0.28, 0, Math.PI * 2);
      ctx.fill();

      if (!isBlue && isHigh) {
        ctx.fillStyle = '#b91c1c';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(-3, wt.r * 0.65);
        ctx.lineTo(3, wt.r * 0.65);
        ctx.lineTo(3, wt.r * 0.65 + 7.5);
        ctx.lineTo(0, wt.r * 0.65 + 10.5);
        ctx.lineTo(-3, wt.r * 0.65 + 7.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // PUBLIC FACTORY & LEGACY WRAPPER
  // -------------------------------------------------------------------------
  window.GameMaps.createTopRenderer = function (config) {
    const scene = buildScene(config || {});
    const textures = createPainterlyTextures();
    // Scale CanvasPattern down into logical space so 256px tile maps cleanly onto ~44 logical units (~330px on screen!)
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
      const vx0 = viewX - 32;
      const vy0 = viewY - 32;
      const vx1 = viewX + viewW + 32;
      const vy1 = viewY + viewH + 32;

      const grassPattern = isHigh ? makeScaledPattern(ctx, textures.grassTile, patScale) : null;
      const earthPattern = isHigh ? makeScaledPattern(ctx, textures.earthTile, patScale) : null;
      const waterPattern = isHigh ? makeScaledPattern(ctx, textures.waterTile, patScale) : null;
      const stonePattern = isHigh ? makeScaledPattern(ctx, textures.stoneTile, patScale) : null;

      ctx.save();
      ctx.scale(pixelW / viewW, pixelH / viewH);
      ctx.translate(-viewX, -viewY);

      // LAYER 1: Outer Mountain & Forest Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, S, S);
      bgGrad.addColorStop(0, '#2a4637');
      bgGrad.addColorStop(0.5, '#20382e');
      bgGrad.addColorStop(1, '#192d26');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(viewX - 2, viewY - 2, viewW + 4, viewH + 4);

      for (let i = 0; i < scene.outerMountainRidges.length; i++) {
        const mr = scene.outerMountainRidges[i];
        if (!intersects(mr.bbox, vx0, vy0, vx1, vy1)) continue;
        drawCliffShape(ctx, mr, isHigh, true, stonePattern, grassPattern);
      }

      // LAYER 2: Inner Playable Rift Meadow Turf (clipped to fortress perimeter)
      ctx.save();
      fillClosedPoly(ctx, scene.arenaPerimeterPts);
      ctx.clip();

      if (grassPattern) {
        ctx.fillStyle = grassPattern;
        ctx.fillRect(viewX - 2, viewY - 2, viewW + 4, viewH + 4);
        // Global warm-to-cool valley tone overlay
        const turfTint = ctx.createLinearGradient(0, S, S, 0);
        turfTint.addColorStop(0, 'rgba(92, 134, 62, 0.16)');
        turfTint.addColorStop(0.5, 'rgba(68, 108, 56, 0.08)');
        turfTint.addColorStop(1, 'rgba(24, 52, 34, 0.24)');
        ctx.fillStyle = turfTint;
        ctx.fillRect(viewX - 2, viewY - 2, viewW + 4, viewH + 4);
      } else {
        const turfGrad = ctx.createLinearGradient(0, S, S, 0);
        turfGrad.addColorStop(0, '#49733f');
        turfGrad.addColorStop(0.45, '#527e45');
        turfGrad.addColorStop(0.75, '#436c3c');
        turfGrad.addColorStop(1, '#365a34');
        ctx.fillStyle = turfGrad;
        ctx.fillRect(viewX - 2, viewY - 2, viewW + 4, viewH + 4);
      }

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
          ctx.lineWidth = 0.52;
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
            ctx.arc(tf.x + 0.4, tf.y - tf.h * 1.15, 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // LAYER 3: Organic Painted Earth Roads (Three Main Lanes + Jungle Trails)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pass A: Soft mossy-olive transition edge
      for (let i = 0; i < scene.allRoadPolys.length; i++) {
        const rd = scene.allRoadPolys[i];
        if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
        ctx.fillStyle = 'rgba(66, 86, 46, 0.65)';
        fillClosedPoly(ctx, rd.outerRibbon);
        ctx.fill();
      }
      // Pass B: Dark earth rim
      for (let i = 0; i < scene.allRoadPolys.length; i++) {
        const rd = scene.allRoadPolys[i];
        if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
        ctx.strokeStyle = '#7c643e';
        ctx.lineWidth = rd.width + 1.5;
        strokePolyline(ctx, rd.pts);
      }
      // Pass C: Rich mottled ochre earth texture inside organic ribbon
      for (let i = 0; i < scene.allRoadPolys.length; i++) {
        const rd = scene.allRoadPolys[i];
        if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
        ctx.fillStyle = earthPattern || '#a48758';
        fillClosedPoly(ctx, rd.innerRibbon);
        ctx.fill();
      }
      // Pass D: Soft worn lighter central track
      for (let i = 0; i < scene.mainLanes.length; i++) {
        const rd = scene.mainLanes[i];
        if (!intersects(rd.bbox, vx0, vy0, vx1, vy1)) continue;
        ctx.strokeStyle = 'rgba(206, 178, 126, 0.34)';
        ctx.lineWidth = rd.width * 0.44;
        strokePolyline(ctx, rd.pts);
      }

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
          ctx.beginPath();
          ctx.arc(pb.x, pb.y, pb.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // LAYER 4: Organic Curved River + Mid Stepping-Stone Ford
      if (intersects(scene.riverBbox, vx0, vy0, vx1, vy1)) {
        // Muddy pebble bank
        ctx.fillStyle = '#566d57';
        fillClosedPoly(ctx, scene.riverShorePoly);
        ctx.fill();

        // Shallow turquoise water edge
        ctx.fillStyle = '#4b8d9d';
        fillClosedPoly(ctx, scene.riverShallowPoly);
        ctx.fill();

        // Rich textured river water
        ctx.fillStyle = waterPattern || '#2f6a82';
        fillClosedPoly(ctx, scene.riverMainPoly);
        ctx.fill();

        // Deep channel gradient tint
        ctx.fillStyle = 'rgba(22, 54, 72, 0.56)';
        fillClosedPoly(ctx, scene.riverDeepPoly);
        ctx.fill();

        // Subtle bank border stroke
        ctx.strokeStyle = 'rgba(22, 36, 30, 0.42)';
        ctx.lineWidth = 0.8;
        fillClosedPoly(ctx, scene.riverShallowPoly);
        ctx.stroke();

        // River bank stones
        for (let i = 0; i < scene.riverRocks.length; i++) {
          const rk = scene.riverRocks[i];
          if (!intersects(rk.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = rk.col;
          ctx.beginPath();
          ctx.ellipse(rk.x, rk.y, rk.rx, rk.ry, rk.rot, 0, Math.PI * 2);
          ctx.fill();
          if (isHigh) {
            ctx.strokeStyle = '#1b2726';
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }

        // Flowing water highlights
        for (let i = 0; i < scene.riverRipples.length; i++) {
          const rp = scene.riverRipples[i];
          if (!intersects(rp.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.strokeStyle = `rgba(182, 236, 245, ${rp.alpha})`;
          ctx.lineWidth = rp.w;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rp.x - rp.len * 0.5, rp.y - rp.len * 0.5);
          ctx.quadraticCurveTo(rp.x + 2, rp.y - 2, rp.x + rp.len * 0.5, rp.y + rp.len * 0.5);
          ctx.stroke();
        }

        // Shallow cobbled ford at Mid Crossing (640, 640) + muddy approach transition
        const fordEarth = ctx.createRadialGradient(640, 640, 12, 640, 640, 56);
        fordEarth.addColorStop(0, 'rgba(138, 122, 88, 0.36)');
        fordEarth.addColorStop(0.55, 'rgba(92, 118, 108, 0.22)');
        fordEarth.addColorStop(1, 'rgba(72, 110, 116, 0)');
        ctx.fillStyle = fordEarth;
        ctx.beginPath();
        ctx.arc(640, 640, 56, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < scene.fordStones.length; i++) {
          const fs = scene.fordStones[i];
          if (!intersects(fs.bbox, vx0, vy0, vx1, vy1)) continue;
          ctx.fillStyle = fs.col;
          fillClosedPoly(ctx, fs.pts);
          ctx.fill();
          if (isHigh) {
            ctx.strokeStyle = 'rgba(24, 42, 48, 0.48)';
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }
      }

      // Subtle reflective glints around gameplay puddle coordinates
      for (let i = 0; i < scene.puddles.length; i++) {
        const pd = scene.puddles[i];
        const pbox = [pd.x - pd.rx - 8, pd.y - pd.ry - 8, pd.x + pd.rx + 8, pd.y + pd.ry + 8];
        if (!intersects(pbox, vx0, vy0, vx1, vy1)) continue;
        ctx.save();
        ctx.translate(pd.x, pd.y);
        ctx.rotate(pd.rot);
        const pg = ctx.createRadialGradient(0, -2, 2, 0, 0, pd.rx);
        pg.addColorStop(0, 'rgba(176, 230, 238, 0.28)');
        pg.addColorStop(1, 'rgba(54, 114, 134, 0.02)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(0, 0, pd.rx, pd.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // LAYER 5: Sculpted Baron Nashor Pit & Elemental Dragon Pit
      if (intersects(scene.baronPit.bbox, vx0, vy0, vx1, vy1)) {
        drawBossPit(ctx, scene.baronPit, true, isHigh, stonePattern);
      }
      if (intersects(scene.dragonPit.bbox, vx0, vy0, vx1, vy1)) {
        drawBossPit(ctx, scene.dragonPit, false, isHigh, stonePattern);
      }

      // LAYER 6: Blue Base & Red Base Courtyards & Nexuses
      if (intersects([0, 960, 320, 1280], vx0, vy0, vx1, vy1)) {
        drawBaseCourtyard(ctx, 'blue', scene, isHigh, stonePattern);
      }
      if (intersects([960, 0, 1280, 320], vx0, vy0, vx1, vy1)) {
        drawBaseCourtyard(ctx, 'red', scene, isHigh, stonePattern);
      }

      // 18 Turret Stone Pads
      for (let i = 0; i < scene.turretPads.length; i++) {
        const pad = scene.turretPads[i];
        if (!intersects(pad.bbox, vx0, vy0, vx1, vy1)) continue;
        drawTurretPad(ctx, pad, isHigh);
      }

      // LAYER 7: Jungle Camp Props
      drawJungleCampProps(ctx, isHigh);

      // LAYER 8: Sculpted 2.5D Jungle Cliff Formations
      for (let i = 0; i < scene.cliffs.length; i++) {
        const cl = scene.cliffs[i];
        if (!intersects(cl.bbox, vx0, vy0, vx1, vy1)) continue;
        drawCliffShape(ctx, cl, isHigh, false, stonePattern, grassPattern);
      }

      // LAYER 9: Stylized Tall Grass / Brush Patches
      for (let i = 0; i < scene.brushes.length; i++) {
        const br = scene.brushes[i];
        if (!intersects(br.bbox, vx0, vy0, vx1, vy1)) continue;
        drawBrushPatch(ctx, br, isHigh);
      }

      ctx.restore();

      // LAYER 10: Outer Fortress Perimeter Wall, Battlements & Watchtowers
      drawOuterFortressWall(ctx, scene, vx0, vy0, vx1, vy1, isHigh);

      // LAYER 11: Stylized Layered Pine Trees
      for (let i = 0; i < scene.trees.length; i++) {
        const tr = scene.trees[i];
        if (!intersects(tr.bbox, vx0, vy0, vx1, vy1)) continue;
        drawStylizedPineTree(ctx, tr, isHigh);
      }

      // LAYER 12: Warm Glowing Wall Torches & Crossroads Braziers
      for (let i = 0; i < scene.braziers.length; i++) {
        const br = scene.braziers[i];
        if (!intersects(br.bbox, vx0, vy0, vx1, vy1)) continue;
        drawBrazier(ctx, br, isHigh);
      }

      // LAYER 13: Minimap edge frame
      if (!isHigh) {
        const mVig = ctx.createRadialGradient(640, 640, 420, 640, 640, 920);
        mVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        mVig.addColorStop(1, 'rgba(4, 10, 14, 0.30)');
        ctx.fillStyle = mVig;
        ctx.fillRect(0, 0, S, S);
      }

      ctx.restore();
    }

    function renderAnimated(ctx, viewX, viewY, viewW, viewH, worldScale, timeSec) {
      const vx0 = viewX - 30;
      const vy0 = viewY - 30;
      const vx1 = viewX + viewW + 30;
      const vy1 = viewY + viewH + 30;

      ctx.save();
      ctx.scale(worldScale, worldScale);

      if (intersects(scene.riverBbox, vx0, vy0, vx1, vy1)) {
        ctx.lineCap = 'round';
        for (let i = 0; i < scene.riverRipples.length; i++) {
          const rp = scene.riverRipples[i];
          if (!intersects(rp.bbox, vx0, vy0, vx1, vy1)) continue;
          const wave = 0.5 + 0.5 * Math.sin(timeSec * 2.2 + rp.phase);
          const shift = Math.sin(timeSec * 1.1 + rp.phase) * 2.2;
          ctx.strokeStyle = `rgba(210, 246, 255, ${(0.12 + 0.22 * wave).toFixed(3)})`;
          ctx.lineWidth = rp.w * 0.9;
          ctx.beginPath();
          ctx.moveTo(rp.x - rp.len * 0.35 + shift, rp.y - rp.len * 0.35 + shift);
          ctx.lineTo(rp.x + rp.len * 0.35 + shift, rp.y + rp.len * 0.35 + shift);
          ctx.stroke();
        }
      }

      for (let i = 0; i < scene.braziers.length; i++) {
        const br = scene.braziers[i];
        if (!intersects(br.bbox, vx0, vy0, vx1, vy1)) continue;
        const fl = 0.5 + 0.5 * Math.sin(timeSec * 7.5 + br.phase);
        ctx.fillStyle = br.team === 'blue'
          ? `rgba(125, 211, 252, ${(0.14 + fl * 0.14).toFixed(3)})`
          : `rgba(253, 210, 110, ${(0.14 + fl * 0.16).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(br.x, br.y - 0.5, 4.5 + fl * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const nexuses = [
        { pos: scene.blue, col: '56, 189, 248' },
        { pos: scene.red, col: '248, 113, 113' }
      ];
      for (const nx of nexuses) {
        const nb = [nx.pos.x - 42, nx.pos.y - 42, nx.pos.x + 42, nx.pos.y + 42];
        if (!intersects(nb, vx0, vy0, vx1, vy1)) continue;
        const p = 0.5 + 0.5 * Math.sin(timeSec * 2.8);
        ctx.strokeStyle = `rgba(${nx.col}, ${(0.22 + p * 0.24).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(nx.pos.x, nx.pos.y - 12, 13 + p * 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    return { renderRegion, renderAnimated };
  };

  window.GameMaps.top = function (ctx, config) {
    const renderer = window.GameMaps.createTopRenderer(config);
    renderer.renderRegion(ctx, 0, 0, S, S, config.width || S, config.height || S, { detailLevel: 'high' });
  };
})();
