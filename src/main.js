
(() => {
  'use strict';

  // =========================================================================
  // 1. CONSTANTS & WORLD CONFIGURATION (DUAL MODE: 1v1 IONIA & 5v5 RIFT)
  // =========================================================================
  const VIEW_W = 1280, VIEW_H = 720;
  const RIFT_SCALE = 7.5;
  function xpToNext(lvl) {
    return lvl >= MAX_LEVEL ? 0 : 140 + (lvl - 1) * 65;
  }
  function lvlMult(c) {
    return (c && c.isChamp) ? (1 + (c.level - 1) * 0.055) : 1.0;
  }

  function calcRespawnBreakdown(level, matchSec) {
    const base = 5.5 + (level - 1) * 0.45;
    const timeBonus = (matchSec / 60.0) * 2.4;
    const total = Math.min(40.0, base + timeBonus);
    return { base, timeBonus, total };
  }

  // Lane Anchor Coordinates & Mode Geometry Presets
  const scaledRiftPoint = (x, y) => ({ x: x * RIFT_SCALE, y: y * RIFT_SCALE });
  const LANE_TOWER_POINTS = {
    top: { blue: [[90,440],[90,740],[90,1040]], red: [[440,90],[740,90],[1040,90]] },
    mid: { blue: [[580,700],[340,940],[190,1090]], red: [[700,580],[940,340],[1090,190]] },
    bot: { blue: [[840,1190],[540,1190],[240,1190]], red: [[1190,840],[1190,540],[1190,240]] }
  };
  const MODE_CONFIGS = {
    '1v1': {
      worldScale: 1,
      w: VIEW_W,
      h: VIEW_H,
      blueSpawn: { x: 185, y: 580 },
      blueTurret: { x: 275, y: 525 },
      blueBackTurret: { x: 275, y: 525 },
      blueStart: { x: 400, y: 470 },
      laneMid: { x: 640, y: 390 },
      redStart: { x: 880, y: 318 },
      redTurret: { x: 1015, y: 295 },
      redBackTurret: { x: 1015, y: 295 },
      redSpawn: { x: 1115, y: 315 },
      benchObb: { x: 855, y: 506, hw: 114, hh: 24, angle: -27 * Math.PI / 180 },
      circleObstacles: [
        { x: 165, y: 170, r: 128 }, { x: 280, y: 215, r: 62 }, { x: 430, y: 192, r: 78 },
        { x: 555, y: 196, r: 84 }, { x: 678, y: 185, r: 78 }, { x: 815, y: 150, r: 95 },
        { x: 1175, y: 185, r: 85 }, { x: 78, y: 505, r: 72 }, { x: 1195, y: 560, r: 78 }
      ],
      puddles: [
        { x: 230, y: 590, rx: 72, ry: 28, rot: -0.18 },
        { x: 678, y: 404, rx: 60, ry: 22, rot: -0.12 },
        { x: 1018, y: 295, rx: 52, ry: 20, rot: 0.25 }
      ]
    },
    '5v5': {
      worldScale: RIFT_SCALE,
      w: VIEW_W * RIFT_SCALE,
      h: VIEW_W * RIFT_SCALE,
      blueSpawn: scaledRiftPoint(110, 1170),
      blueTurret: scaledRiftPoint(...LANE_TOWER_POINTS.mid.blue[0]),
      blueBackTurret: scaledRiftPoint(...LANE_TOWER_POINTS.mid.blue[1]),
      blueStart: scaledRiftPoint(600, 680),
      laneMid: scaledRiftPoint(640, 640),
      redStart: scaledRiftPoint(680, 600),
      redTurret: scaledRiftPoint(...LANE_TOWER_POINTS.mid.red[0]),
      redBackTurret: scaledRiftPoint(...LANE_TOWER_POINTS.mid.red[1]),
      redSpawn: scaledRiftPoint(1170, 110),
      benchObb: { x: 770 * RIFT_SCALE, y: 740 * RIFT_SCALE, hw: 114 * RIFT_SCALE, hh: 24 * RIFT_SCALE, angle: -42 * Math.PI / 180 },
      circleObstacles: [
        { x: 170, y: 180, r: 92 }, { x: 380, y: 180, r: 74 }, { x: 1080, y: 1080, r: 95 },
        { x: 900, y: 1080, r: 78 }, { x: 150, y: 850, r: 72 }, { x: 1110, y: 430, r: 70 }
      ].map(o => ({ x: o.x * RIFT_SCALE, y: o.y * RIFT_SCALE, r: o.r * RIFT_SCALE })),
      puddles: [
        { x: 450, y: 820, rx: 72, ry: 28, rot: -0.55 },
        { x: 640, y: 640, rx: 60, ry: 22, rot: -0.55 },
        { x: 840, y: 430, rx: 52, ry: 20, rot: -0.55 }
      ].map(p => ({ ...p, x: p.x * RIFT_SCALE, y: p.y * RIFT_SCALE, rx: p.rx * RIFT_SCALE, ry: p.ry * RIFT_SCALE }))
    }
  };
  let WORLD_SCALE, W, H;
  let BLUE_SPAWN, BLUE_TURRET_POS, BLUE_BACK_TURRET_POS, BLUE_START, LANE_MID, RED_START, RED_TURRET_POS, RED_BACK_TURRET_POS, RED_SPAWN;
  let BENCH_OBB, CIRCLE_OBSTACLES, PUDDLES;
  function applyModeGeometry(mode) {
    const cfg = MODE_CONFIGS[mode === '5v5' ? '5v5' : '1v1'];
    WORLD_SCALE = cfg.worldScale;
    W = cfg.w;
    H = cfg.h;
    BLUE_SPAWN = cfg.blueSpawn;
    BLUE_TURRET_POS = cfg.blueTurret;
    BLUE_BACK_TURRET_POS = cfg.blueBackTurret;
    BLUE_START = cfg.blueStart;
    LANE_MID = cfg.laneMid;
    RED_START = cfg.redStart;
    RED_TURRET_POS = cfg.redTurret;
    RED_BACK_TURRET_POS = cfg.redBackTurret;
    RED_SPAWN = cfg.redSpawn;
    BENCH_OBB = cfg.benchObb;
    CIRCLE_OBSTACLES = cfg.circleObstacles;
    PUDDLES = cfg.puddles;
  }

  const LANES = ['top', 'mid', 'bot'];
  const LANE_WAYPOINTS_BLUE = {
    top: [[95,1110],[90,1040],[90,740],[90,440],[126,325],[170,260],[255,162],[380,110],[440,90],[740,90],[1040,90],[1110,95],[1170,110]].map(([x,y]) => scaledRiftPoint(x, y)),
    mid: [[140,1140],[190,1090],[340,940],[580,700],[640,640],[700,580],[940,340],[1090,190],[1140,140],[1170,110]].map(([x,y]) => scaledRiftPoint(x, y)),
    bot: [[170,1185],[240,1190],[540,1190],[840,1190],[980,1188],[1090,1152],[1155,1082],[1186,960],[1190,840],[1190,540],[1190,240],[1185,170],[1170,110]].map(([x,y]) => scaledRiftPoint(x, y))
  };
  const LANE_WAYPOINTS_RED = {
    top: [[1110,95],[1040,90],[740,90],[440,90],[380,110],[255,162],[170,260],[126,325],[90,440],[90,740],[90,1040],[95,1110],[110,1170]].map(([x,y]) => scaledRiftPoint(x, y)),
    mid: [[1140,140],[1090,190],[940,340],[700,580],[640,640],[580,700],[340,940],[190,1090],[140,1140],[110,1170]].map(([x,y]) => scaledRiftPoint(x, y)),
    bot: [[1185,170],[1190,240],[1190,540],[1190,840],[1186,960],[1155,1082],[1090,1152],[980,1188],[840,1190],[540,1190],[240,1190],[170,1185],[110,1170]].map(([x,y]) => scaledRiftPoint(x, y))
  };
  function getMinionPath(team, lane) {
    if (typeof state !== 'undefined' && state.gameMode === '1v1') {
      return team === 'blue' ? [BLUE_SPAWN, LANE_MID, RED_TURRET_POS] : [RED_SPAWN, LANE_MID, BLUE_TURRET_POS];
    }
    return team === 'blue' ? LANE_WAYPOINTS_BLUE[lane] : LANE_WAYPOINTS_RED[lane];
  }
  const TURRET_RANGE = 205;
  const TURRET_RANGE_5V5 = Math.round(TURRET_RANGE * 1.25 * 1.30);

  function getTeamFountain(team) {
    if (state.gameMode === '5v5') {
      return team === 'blue'
        ? { x: 56 * RIFT_SCALE, y: 1224 * RIFT_SCALE, tpX: 64 * RIFT_SCALE, tpY: 1216 * RIFT_SCALE, r: 280 }
        : { x: 1224 * RIFT_SCALE, y: 56 * RIFT_SCALE, tpX: 1216 * RIFT_SCALE, tpY: 64 * RIFT_SCALE, r: 280 };
    }
    const sp = team === 'blue' ? BLUE_SPAWN : RED_SPAWN;
    return { x: sp.x, y: sp.y, tpX: sp.x, tpY: sp.y, r: 95 };
  }

  const camera = { x: 0, y: 0 };

  const stage = document.getElementById('stage');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const miniCanvas = document.getElementById('minimapCanvas');
  const miniCtx = miniCanvas.getContext('2d');
  const portCanvas = document.getElementById('portraitCanvas');
  const portCtx = portCanvas.getContext('2d');

  // Offscreen static 1v1 arena & 5v5 tiled backdrop caches
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = VIEW_W; bgCanvas.height = VIEW_H;
  const bgCtx = bgCanvas.getContext('2d', { alpha: false });
  const TILE_WORLD = 640;
  const TILE_BLEED = 2;
  const TILE_PX = TILE_WORLD + TILE_BLEED * 2;
  const MAX_CACHED_TILES = 32;
  const tileCache = new Map();
  let mapRenderer = null;
  let mapRenderer5v5 = null;
  let map5v5Colliders = null;
  const minimapBgCanvas = document.createElement('canvas');
  minimapBgCanvas.width = 320; minimapBgCanvas.height = 320;
  const minimapBgCtx = minimapBgCanvas.getContext('2d');

  // =========================================================================
  // 2. MATH & EXACT GEOMETRY HELPERS
  // =========================================================================
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const lerp = (a, b, t) => a + (b - a) * t;
  const angleDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  function segIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
    const rx = bx - ax, ry = by - ay;
    const sx = dx - cx, sy = dy - cy;
    const denom = rx * sy - ry * sx;
    if (Math.abs(denom) < 1e-9) return null;
    const qpx = cx - ax, qpy = cy - ay;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * ry - qpy * rx) / denom;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return { x: ax + t * rx, y: ay + t * ry, t };
    }
    return null;
  }

  function pointToSegDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const wx = px - ax, wy = py - ay;
    const c1 = vx * wx + vy * wy;
    if (c1 <= 0) return Math.hypot(px - ax, py - ay);
    const c2 = vx * vx + vy * vy;
    if (c2 <= c1) return Math.hypot(px - bx, py - by);
    const b = c1 / c2;
    return Math.hypot(px - (ax + b * vx), py - (ay + b * vy));
  }

  function resolveCircleOBB(ent, obb) {
    const dx = ent.x - obb.x, dy = ent.y - obb.y;
    const ca = Math.cos(-obb.angle), sa = Math.sin(-obb.angle);
    let lx = dx * ca - dy * sa;
    let ly = dx * sa + dy * ca;
    const cx = clamp(lx, -obb.hw, obb.hw);
    const cy = clamp(ly, -obb.hh, obb.hh);
    const ex = lx - cx, ey = ly - cy;
    const d2 = ex * ex + ey * ey;
    if (d2 >= ent.r * ent.r) return false;
    if (d2 < 1e-6) {
      const ox = obb.hw - Math.abs(lx), oy = obb.hh - Math.abs(ly);
      if (ox < oy) lx = lx >= 0 ? obb.hw + ent.r : -(obb.hw + ent.r);
      else ly = ly >= 0 ? obb.hh + ent.r : -(obb.hh + ent.r);
    } else {
      const d = Math.sqrt(d2);
      const push = ent.r - d;
      lx += (ex / d) * push;
      ly += (ey / d) * push;
    }
    const cb = Math.cos(obb.angle), sb = Math.sin(obb.angle);
    ent.x = obb.x + lx * cb - ly * sb;
    ent.y = obb.y + lx * sb + ly * cb;
    return true;
  }

  function resolveCataclysmRing(ent, cat) {
    const dx = ent.x - cat.x, dy = ent.y - cat.y;
    const d = Math.hypot(dx, dy);
    if (d < 1e-5) return;
    const nx = dx / d, ny = dy / d;
    const innerLimit = cat.r - cat.halfThick - ent.r;
    const outerLimit = cat.r + cat.halfThick + ent.r;
    if (d > innerLimit && d < outerLimit) {
      if (d < cat.r) {
        ent.x = cat.x + nx * innerLimit;
        ent.y = cat.y + ny * innerLimit;
      } else {
        ent.x = cat.x + nx * outerLimit;
        ent.y = cat.y + ny * outerLimit;
      }
    }
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function resolveCirclePolygon(ent, poly) {
    const b = poly.bbox;
    if (ent.x < b[0] - ent.r || ent.x > b[2] + ent.r || ent.y < b[1] - ent.r || ent.y > b[3] + ent.r) return false;
    const pts = poly.pts;
    let bestD2 = Infinity;
    let bestCx = ent.x, bestCy = ent.y;
    let bestAx = 0, bestAy = 0, bestBx = 1, bestBy = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1];
      const bx = pts[i][0], by = pts[i][1];
      const vx = bx - ax, vy = by - ay;
      const d2 = vx * vx + vy * vy;
      const t = d2 > 1e-6 ? clamp(((ent.x - ax) * vx + (ent.y - ay) * vy) / d2, 0, 1) : 0;
      const cx = ax + vx * t;
      const cy = ay + vy * t;
      const ex = ent.x - cx, ey = ent.y - cy;
      const ed2 = ex * ex + ey * ey;
      if (ed2 < bestD2) {
        bestD2 = ed2;
        bestCx = cx; bestCy = cy;
        bestAx = ax; bestAy = ay; bestBx = bx; bestBy = by;
      }
    }
    const inside = pointInPoly(ent.x, ent.y, pts);
    const d = Math.sqrt(bestD2);
    if (!inside && d >= ent.r) return false;
    let nx, ny;
    if (d > 1e-5) {
      if (inside) { nx = (bestCx - ent.x) / d; ny = (bestCy - ent.y) / d; }
      else { nx = (ent.x - bestCx) / d; ny = (ent.y - bestCy) / d; }
    } else {
      const elen = Math.hypot(bestBx - bestAx, bestBy - bestAy) || 1;
      const pnx = -(bestBy - bestAy) / elen;
      const pny = (bestBx - bestAx) / elen;
      const outsidePos = !pointInPoly(bestCx + pnx * 0.5, bestCy + pny * 0.5, pts);
      nx = outsidePos ? pnx : -pnx;
      ny = outsidePos ? pny : -pny;
    }
    ent.x = bestCx + nx * ent.r;
    ent.y = bestCy + ny * ent.r;
    return true;
  }

  function resolveCircleCapsule(ent, cap) {
    const pad = cap.r + ent.r;
    const b = cap.bbox;
    if (ent.x < b[0] - ent.r || ent.x > b[2] + ent.r || ent.y < b[1] - ent.r || ent.y > b[3] + ent.r) return false;
    const vx = cap.bx - cap.ax, vy = cap.by - cap.ay;
    const d2 = vx * vx + vy * vy;
    const t = d2 > 1e-6 ? clamp(((ent.x - cap.ax) * vx + (ent.y - cap.ay) * vy) / d2, 0, 1) : 0;
    const cx = cap.ax + vx * t;
    const cy = cap.ay + vy * t;
    const dx = ent.x - cx, dy = ent.y - cy;
    const d = Math.hypot(dx, dy);
    if (d >= pad) return false;
    const nx = d > 1e-5 ? dx / d : 0;
    const ny = d > 1e-5 ? dy / d : 1;
    ent.x = cx + nx * pad;
    ent.y = cy + ny * pad;
    return true;
  }

  function resolveArenaCollisions(ent, ignoreCataclysm = false) {
    const is1v1 = state.gameMode === '1v1';
    const minX = is1v1 ? 76 : 48, maxX = W - minX;
    const minY = is1v1 ? 172 : 48, maxY = H - (is1v1 ? 96 : 48);
    ent.x = clamp(ent.x, minX, maxX);
    ent.y = clamp(ent.y, minY, maxY);
    if (is1v1) {
      for (let i = 0; i < CIRCLE_OBSTACLES.length; i++) {
        const o = CIRCLE_OBSTACLES[i];
        const dx = ent.x - o.x, dy = ent.y - o.y;
        const d = Math.hypot(dx, dy);
        const minD = ent.r + o.r;
        if (d < minD) {
          const nx = d > 0.001 ? dx / d : 0;
          const ny = d > 0.001 ? dy / d : 1;
          ent.x = o.x + nx * minD;
          ent.y = o.y + ny * minD;
        }
      }
    } else if (!ent.isMinion && map5v5Colliders) {
      const { polygons, capsules, circles } = map5v5Colliders;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < polygons.length; i++) resolveCirclePolygon(ent, polygons[i]);
        for (let i = 0; i < capsules.length; i++) resolveCircleCapsule(ent, capsules[i]);
        for (let i = 0; i < circles.length; i++) {
          const o = circles[i];
          const dx = ent.x - o.x, dy = ent.y - o.y;
          const d = Math.hypot(dx, dy);
          const minD = ent.r + o.r;
          if (d < minD) {
            const nx = d > 0.001 ? dx / d : 0;
            const ny = d > 0.001 ? dy / d : 1;
            ent.x = o.x + nx * minD;
            ent.y = o.y + ny * minD;
          }
        }
      }
    }
    for (let i = 0; i < state.icePillars.length; i++) {
      const p = state.icePillars[i];
      const dx = ent.x - p.x, dy = ent.y - p.y;
      const d = Math.hypot(dx, dy);
      const minD = ent.r + p.r;
      if (d < minD) {
        const nx = d > 0.001 ? dx / d : 1;
        const ny = d > 0.001 ? dy / d : 0;
        ent.x = p.x + nx * minD;
        ent.y = p.y + ny * minD;
      }
    }
    if (!ignoreCataclysm) {
      for (let i = 0; i < state.cataclysms.length; i++) {
        resolveCataclysmRing(ent, state.cataclysms[i]);
      }
    }
    for (const tur of getAllTurrets()) {
      if (!tur || !tur.alive) continue;
      const dx = ent.x - tur.x, dy = ent.y - tur.y;
      const d = Math.hypot(dx, dy);
      const minD = ent.r + tur.r;
      if (d < minD) {
        const nx = d > 0.001 ? dx / d : 1;
        const ny = d > 0.001 ? dy / d : 0;
        ent.x = tur.x + nx * minD;
        ent.y = tur.y + ny * minD;
      }
    }
    if (is1v1) resolveCircleOBB(ent, BENCH_OBB);
    ent.x = clamp(ent.x, minX, maxX);
    ent.y = clamp(ent.y, minY, maxY);
  }

  // =========================================================================
  // 3. PROCEDURAL WEB AUDIO ENGINE
  // =========================================================================
  const SFX = {
    ctx: null,
    noiseBuf: null,
    enabled: true,
    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const len = this.ctx.sampleRate * 1.5;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    },
    whoosh(freqStart, freqEnd, dur, vol = 0.22, q = 2.5) {
      if (!this.enabled || !this.ctx || !this.noiseBuf) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.Q.value = q;
      flt.frequency.setValueAtTime(freqStart, now);
      flt.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + dur * 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt); flt.connect(g); g.connect(this.ctx.destination);
      src.start(now); src.stop(now + dur + 0.02);
    },
    tone(type, f1, f2, dur, vol = 0.16) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + dur + 0.02);
    },
    slash(heavy = false) {
      this.whoosh(heavy ? 1800 : 2400, heavy ? 320 : 520, heavy ? 0.22 : 0.14, heavy ? 0.28 : 0.18, 2.2);
      this.tone('triangle', heavy ? 980 : 1450, heavy ? 220 : 380, 0.09, 0.1);
    },
    crit() { this.slash(true); this.tone('sine', 1650, 820, 0.14, 0.16); },
    block() { this.tone('sine', 1100, 1760, 0.18, 0.22); this.whoosh(1600, 600, 0.16, 0.2, 4); },
    dash() { this.whoosh(1900, 480, 0.16, 0.2, 3.0); },
    thunder() { this.whoosh(2800, 160, 0.28, 0.34, 1.1); this.tone('sawtooth', 320, 62, 0.24, 0.22); },
    exhaust() { this.tone('sawtooth', 460, 140, 0.38, 0.22); this.whoosh(1600, 320, 0.36, 0.22, 2.2); },
    heal() { this.tone('sine', 520, 1040, 0.24, 0.18); setTimeout(() => this.tone('sine', 780, 1320, 0.22, 0.16), 90); },
    turretShot() { this.tone('sawtooth', 480, 140, 0.22, 0.17); this.whoosh(1400, 400, 0.18, 0.14, 2.2); },
    turretWarn() { this.tone('square', 920, 680, 0.14, 0.13); },
    turretBoom() {
      this.whoosh(1800, 70, 0.85, 0.42, 0.9);
      this.tone('sawtooth', 160, 38, 0.80, 0.34);
      this.tone('square', 95, 32, 0.72, 0.24);
    },
    levelUp() {
      this.tone('triangle', 523.25, 523.25, 0.14, 0.16);
      setTimeout(() => this.tone('triangle', 659.25, 659.25, 0.16, 0.18), 80);
      setTimeout(() => this.tone('sine', 783.99, 1046.5, 0.34, 0.22), 160);
      this.whoosh(800, 2600, 0.36, 0.18, 2.5);
    },
    ghost() { this.whoosh(650, 2200, 0.38, 0.22, 2.8); this.tone('sine', 440, 880, 0.26, 0.13); },
    flash() { this.tone('sine', 1350, 2400, 0.11, 0.18); this.whoosh(2200, 900, 0.12, 0.18, 3); },
    ignite() { this.whoosh(1200, 2400, 0.32, 0.22, 2.0); this.tone('sawtooth', 420, 620, 0.18, 0.1); },
    shield() { this.tone('sine', 420, 840, 0.2, 0.15); },
    smite() {
      this.whoosh(3600, 220, 0.24, 0.34, 1.2);
      this.tone('sawtooth', 780, 95, 0.22, 0.24);
      this.tone('triangle', 1480, 420, 0.14, 0.16);
    },
    recallStart() {
      this.tone('sine', 440, 660, 0.22, 0.14);
      setTimeout(() => this.tone('triangle', 660, 990, 0.28, 0.14), 90);
      this.whoosh(900, 2200, 0.34, 0.14, 2.8);
    },
    recallDone() {
      this.tone('sine', 784, 1568, 0.26, 0.18);
      this.whoosh(2400, 600, 0.28, 0.22, 2.4);
    },
    uiClick() { this.tone('sine', 720, 960, 0.06, 0.10); }
  };

  const CHAMPIONS = window.GameChampions || {};
  const CHAMPION_LIST = CHAMP_LIST.map(id => CHAMPIONS[id]).filter(Boolean);
  const CHAMP_PROJECTILES = {};
  const CHAMP_PROJ_Y_OFFSET = {};
  const CHAMP_SLASH_FX = {};
  const CHAMP_GROUND_FX_PRE = [];
  const CHAMP_GROUND_FX_POST = [];
  const CHAMP_COLLECTORS = [];
  const CHAMP_RINGS_S1 = [];
  const CHAMP_RINGS_S2 = [];
  const CHAMP_RINGS_S3 = [];
  const CHAMP_RINGS_S4 = [];
  const CHAMP_MINION_MARKS = [];
  const CHAMP_MINION_OVERLAY_MARKS = [];
  const CHAMP_TURRET_MARKS = [];
  const CHAMP_MINIMAP_PRE = [];
  const CHAMP_MINIMAP_MID = [];
  const CHAMP_MINIMAP_POST = [];
  const CHAMP_TARGET_SCALERS = [];
  const CHAMP_OVERHEAD_STATUS = [];

  const feedbackScopeStack = [];
  let playerHitSfxCd = 0;

  function isPlayerRelated(ent) {
    if (!ent) return false;
    if (state.gameMode === '1v1') return true;
    const pl = getPlayer();
    if (!pl) return false;
    return ent === pl || ent.owner === pl || ent.caster === pl;
  }

  function isPlayerNearby(pos, radius = 900) {
    if (!pos) return false;
    if (state.gameMode === '1v1') return true;
    const pl = getPlayer();
    if (!pl) return false;
    return dist(pl.x, pl.y, pos.x, pos.y) <= radius;
  }

  function isNearCamera(x, y, pad = 220) {
    if (state.gameMode === '1v1') return true;
    return x >= camera.x - pad && x <= camera.x + VIEW_W + pad && y >= camera.y - pad && y <= camera.y + VIEW_H + pad;
  }

  function isFeedbackAllowed() {
    if (feedbackScopeStack.length > 0) return feedbackScopeStack[feedbackScopeStack.length - 1];
    return typeof state !== 'undefined' ? state.gameMode === '1v1' : true;
  }

  function withFeedback(allowed, fn) {
    feedbackScopeStack.push(!!allowed);
    try {
      return fn();
    } finally {
      feedbackScopeStack.pop();
    }
  }

  let sfxCallDepth = 0;
  let muteSlashNetUntil = 0;
  const wrappedSfxKeys = new Set();
  function wrapSfxKey(sfxKey) {
    if (wrappedSfxKeys.has(sfxKey)) return;
    if (typeof SFX[sfxKey] !== 'function' || sfxKey === 'init' || sfxKey === 'whoosh' || sfxKey === 'tone' || sfxKey === 'uiClick') return;
    const origSfx = SFX[sfxKey];
    SFX[sfxKey] = function (...args) {
      if (!isFeedbackAllowed()) return;
      const isTopLevel = sfxCallDepth === 0;
      if (isTopLevel && isNetHost() && !state.inChampSelect) {
        const nowMs = performance.now();
        if (!(sfxKey === 'slash' && nowMs < muteSlashNetUntil)) {
          pushNetEvent({ k: 's', n: sfxKey, a: args.length ? args.slice(0, 2) : undefined });
          if (sfxKey === 'yiDoubleStrike') muteSlashNetUntil = Math.max(muteSlashNetUntil, nowMs + 140);
          else if (sfxKey === 'yasuoUlt') muteSlashNetUntil = Math.max(muteSlashNetUntil, nowMs + 700);
        }
      }
      sfxCallDepth++;
      try {
        return origSfx.apply(this, args);
      } finally {
        sfxCallDepth--;
      }
    };
    wrappedSfxKeys.add(sfxKey);
  }
  function sortChampVisualHooks() {
    CHAMP_GROUND_FX_PRE.sort((a, b) => a.order - b.order);
    CHAMP_GROUND_FX_POST.sort((a, b) => a.order - b.order);
    CHAMP_RINGS_S1.sort((a, b) => a.order - b.order);
    CHAMP_RINGS_S2.sort((a, b) => a.order - b.order);
    CHAMP_RINGS_S3.sort((a, b) => a.order - b.order);
    CHAMP_RINGS_S4.sort((a, b) => a.order - b.order);
  }
  function isPluginDashing(ch) {
    if (!ch) return false;
    const def = CHAMPIONS[ch.id];
    if (def && typeof def.isDashing === 'function') return !!def.isDashing(ch, champApi);
    return !!ch.ahriDash;
  }
  const BUILTIN_CHAMP_IDS = new Set([
    'masteryi', 'jax', 'jarvaniv', 'ezreal', 'leesin', 'yasuo',
    'olaf', 'zed', 'trundle', 'xinzhao', 'katarina',
    'vayne', 'yone', 'riven', 'rammus', 'leblanc',
    'locke', 'shyvana', 'blitzcrank', 'lucian', 'naafiri', 'jayce', 'ahri'
  ]);
  const BUILTIN_MELEE_IDS = new Set([
    'masteryi', 'jax', 'jarvaniv', 'leesin', 'yasuo',
    'olaf', 'zed', 'trundle', 'xinzhao', 'katarina',
    'yone', 'riven', 'rammus', 'locke', 'shyvana', 'blitzcrank', 'naafiri', 'jayce'
  ]);

  function registerChampionRuntime(def) {
    if (def.sfx) {
      for (const sfxKey of Object.keys(def.sfx)) {
        SFX[sfxKey] = def.sfx[sfxKey];
        wrappedSfxKeys.delete(sfxKey);
        wrapSfxKey(sfxKey);
      }
    }
    if (def.projectiles) Object.assign(CHAMP_PROJECTILES, def.projectiles);
    if (def.projectileYOffset) Object.assign(CHAMP_PROJ_Y_OFFSET, def.projectileYOffset);
    if (def.slashFx) Object.assign(CHAMP_SLASH_FX, def.slashFx);
    if (def.groundFx) {
      for (const gfx of def.groundFx) {
        if (gfx.order < 200) CHAMP_GROUND_FX_PRE.push(gfx);
        else CHAMP_GROUND_FX_POST.push(gfx);
      }
    }
    if (def.collectRenderItems) CHAMP_COLLECTORS.push(def);
    if (def.championRings) {
      for (const r of def.championRings) {
        if (r.order < 100) CHAMP_RINGS_S1.push(r);
        else if (r.order < 200) CHAMP_RINGS_S2.push(r);
        else if (r.order < 300) CHAMP_RINGS_S3.push(r);
        else CHAMP_RINGS_S4.push(r);
      }
    }
    if (def.drawMinionMarks) CHAMP_MINION_MARKS.push(def);
    if (def.drawMinionOverlayMarks) CHAMP_MINION_OVERLAY_MARKS.push(def);
    if (def.drawTurretMarks) CHAMP_TURRET_MARKS.push(def);
    if (def.minimap) {
      for (const mm of def.minimap) {
        if (mm.stage === 'pre') CHAMP_MINIMAP_PRE.push(mm);
        else if (mm.stage === 'mid') CHAMP_MINIMAP_MID.push(mm);
        else CHAMP_MINIMAP_POST.push(mm);
      }
    }
    if (def.getTargetScale) CHAMP_TARGET_SCALERS.push(def);
    if (def.getOverheadStatus) CHAMP_OVERHEAD_STATUS.push(def);
    sortChampVisualHooks();
  }
  for (const def of CHAMPION_LIST) registerChampionRuntime(def);
  for (const sfxKey of Object.keys(SFX)) wrapSfxKey(sfxKey);

  const champApi = {
    get state() { return state; },
    get worldWidth() { return W; },
    get worldHeight() { return H; },
    clamp,
    lerp,
    dist,
    angleDiff,
    lvlMult,
    getPlayer,
    getEnemy,
    getOpponent,
    getAllChampions,
    getTeamChampions,
    getEnemyChampions,
    isNearJ4Flag,
    isUnitStealthed,
    getChampScale,
    getEffectiveAttackRange,
    findCursorTarget,
    clearInterruptibleStates,
    triggerShake,
    drawCommonGroundRings,
    getEffectiveStats,
    drawMeleeSlash,
    getEnemyUnits,
    dealDamage,
    healChampion,
    spawnParticles,
    addFloatText,
    pointToSegDist,
    segIntersect,
    resolveArenaCollisions,
    castAbility,
    SFX
  };

  // =========================================================================
  // 4. STATIC ARENA PAINTER (HIGH-RES TILED CACHE — STYLIZED 2.5D RIFT)
  // =========================================================================
  function buildStaticArena() {
    miniCanvas.width = 320;
    miniCanvas.height = 320;
    if (state.gameMode === '1v1') {
      window.GameMaps.paintIonia1v1(bgCtx, {
        width: VIEW_W,
        height: VIEW_H,
        blueSpawn: BLUE_SPAWN,
        redSpawn: RED_SPAWN,
        puddles: PUDDLES
      });
      return;
    }

    if (!mapRenderer5v5) {
      const rCfg = MODE_CONFIGS['5v5'];
      const mapPoint = p => ({ x: p.x / RIFT_SCALE, y: p.y / RIFT_SCALE });
      const turretPoints = [];
      for (const lane of ['top', 'mid', 'bot']) {
        for (const team of ['blue', 'red']) {
          for (const [x, y] of LANE_TOWER_POINTS[lane][team]) {
            turretPoints.push({ x, y, team });
          }
        }
      }
      const cfg = {
        width: VIEW_W, height: VIEW_W,
        blueSpawn: mapPoint(rCfg.blueSpawn), redSpawn: mapPoint(rCfg.redSpawn),
        turretPoints,
        puddles: rCfg.puddles.map(p => ({ ...p, ...mapPoint(p), rx: p.rx / RIFT_SCALE, ry: p.ry / RIFT_SCALE }))
      };
      mapRenderer5v5 = window.GameMaps.createTopRenderer(cfg);
      map5v5Colliders = (mapRenderer5v5 && mapRenderer5v5.getColliders)
        ? mapRenderer5v5.getColliders(RIFT_SCALE) : null;
    }
    mapRenderer = mapRenderer5v5;
    tileCache.clear();
    minimapBgCtx.clearRect(0, 0, 320, 320);
    mapRenderer5v5.renderRegion(minimapBgCtx, 0, 0, VIEW_W, VIEW_W, 320, 320, { detailLevel: 'minimap' });
  }

  function getMapTile(tx, ty) {
    const key = `${tx},${ty}`;
    if (tileCache.has(key)) {
      const cached = tileCache.get(key);
      tileCache.delete(key);
      tileCache.set(key, cached);
      return cached;
    }
    if (tileCache.size >= MAX_CACHED_TILES) {
      const oldestKey = tileCache.keys().next().value;
      tileCache.delete(oldestKey);
    }
    const tCan = document.createElement('canvas');
    tCan.width = TILE_PX;
    tCan.height = TILE_PX;
    const tCtx = tCan.getContext('2d', { alpha: false });
    const wx = tx * TILE_WORLD - TILE_BLEED;
    const wy = ty * TILE_WORLD - TILE_BLEED;
    mapRenderer.renderRegion(
      tCtx,
      wx / WORLD_SCALE,
      wy / WORLD_SCALE,
      TILE_PX / WORLD_SCALE,
      TILE_PX / WORLD_SCALE,
      TILE_PX,
      TILE_PX,
      { detailLevel: 'high' }
    );
    tileCache.set(key, tCan);
    return tCan;
  }

  function drawWoodenBench(c) {
    c.save();
    c.translate(BENCH_OBB.x, BENCH_OBB.y);
    c.rotate(BENCH_OBB.angle);
    c.scale(WORLD_SCALE, WORLD_SCALE);

    c.fillStyle = 'rgba(12, 10, 8, 0.45)';
    c.beginPath(); c.roundRect(-114, -12, 228, 52, 8); c.fill();
    c.fillStyle = '#3b2415'; c.fillRect(-92, 10, 18, 28); c.fillRect(74, 10, 18, 28);
    c.fillStyle = '#52341e'; c.fillRect(-90, 10, 8, 26); c.fillRect(76, 10, 8, 26);
    c.fillStyle = '#4e311d'; c.fillRect(-114, 12, 228, 12);

    const woodG = c.createLinearGradient(0, -24, 0, 14);
    woodG.addColorStop(0, '#8f633d'); woodG.addColorStop(0.5, '#7a5230'); woodG.addColorStop(1, '#634024');
    c.fillStyle = woodG; c.fillRect(-114, -24, 228, 36);

    c.strokeStyle = 'rgba(42, 25, 14, 0.65)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-114, -6); c.lineTo(114, -6); c.stroke();
    c.strokeStyle = 'rgba(170, 128, 86, 0.28)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-105, -16); c.lineTo(95, -16); c.moveTo(-98, 4); c.lineTo(106, 4); c.stroke();
    c.strokeStyle = '#2d1b0f'; c.lineWidth = 2; c.strokeRect(-114, -24, 228, 36);
    c.restore();
  }

  // =========================================================================
  // 5. CHAMPION, TURRET & MINION DATA DEFINITIONS (ALL 20 CHAMPIONS)
  // =========================================================================
  function createTurret(team, x, y, rangeOverride = TURRET_RANGE) {
    return {
      isTurret: true, isChamp: false, isMinion: false,
      id: `turret_${team}`,
      name: team === 'blue' ? 'Trụ Xanh' : 'Trụ Đỏ',
      team, x, y, r: 28,
      range: rangeOverride,
      maxHp: 2400, hp: 2400,
      armor: 30, mr: 30,
      ad: 135, as: 0.87,
      aaCd: 0,
      target: null,
      heatStacks: 0,
      backdoor: true,
      alive: true,
      untargetableTimer: 0,
      hurtFlash: 0,
      shield: 0,
      wFluxTimer: 0,
      wFluxOwner: null
    };
  }

  function createMinion(team, kind, x, y, lane = 'mid') {
    const isMelee = kind === 'melee';
    const path = getMinionPath(team, lane);
    const firstWp = path[1] || path[0];
    return {
      uid: nextEntityUid++,
      isMinion: true, isChamp: false, isTurret: false,
      id: `minion_${kind}`,
      kind, team, lane, wpIndex: 1, x, y,
      r: isMelee ? 12 : 11,
      maxHp: isMelee ? 290 : 185,
      hp: isMelee ? 290 : 185,
      armor: isMelee ? 4 : 0,
      mr: 0,
      ad: isMelee ? 14 : 23,
      as: isMelee ? 0.85 : 0.72,
      range: isMelee ? 44 : 155,
      ms: 96,
      aaCd: 0.25,
      aaAnim: 0,
      facing: Math.atan2(firstWp.y - y, firstWp.x - x),
      walkCycle: Math.random() * 6,
      target: null,
      aggroTimer: 0,
      alive: true,
      untargetableTimer: 0,
      hurtFlash: 0,
      shield: 0,
      slowTimer: 0,
      stunTimer: 0,
      eImmunity: 0,
      eMarkedTimer: 0,
      j4PassiveCd: 0,
      j4ShredTimer: 0,
      silverStacks: 0,
      silverTimer: 0,
      silverOwner: null,
      condemnSlide: null,
      airborneTimer: 0,
      airborneZ: 0,
      tauntTimer: 0,
      tauntTarget: null,
      rootTimer: 0,
      lbQMark: null,
      silenceTimer: 0,
      fearTimer: 0,
      fearSource: null,
      blitzGrab: null,
      lockeNails: null,
      lucianWMark: null,
      blitzRMark: null,
      naafiriBleed: null,
      jayceShredTimer: 0
    };
  }

  function createChampion(type, team, x, y, chosenSpells) {
    const info = CHAMP_INFO[type];
    const gr = CHAMP_GROWTH[type];
    const pluginDef = CHAMPIONS[type];
    const lvl1As = info.as;
    const baseHp = info.hp;
    const maxManaMap = { ezreal: 360, jarvaniv: 320, xinzhao: 300, masteryi: 300, vayne: 320, rammus: 320, leblanc: 380, locke: 360, blitzcrank: 400, lucian: 350, naafiri: 360, jayce: 375 };
    const maxMana = maxManaMap[type] || (pluginDef && Number.isFinite(pluginDef.maxMana) ? pluginDef.maxMana : (info && Number.isFinite(info.maxMana) ? info.maxMana : 340));
    const maxEnergy = (pluginDef && Number.isFinite(pluginDef.maxEnergy)) ? pluginDef.maxEnergy : ((info && Number.isFinite(info.maxEnergy)) ? info.maxEnergy : 200);
    const spells = chosenSpells
      ? { D: chosenSpells.D, F: chosenSpells.F }
      : { D: info.spells[0], F: info.spells[1] };

    const skillCdMap = {
      masteryi: { Q: 13.0, W: 10.0, E: 12.0, R: 32.0 },
      jax:      { Q: 7.5, W: 4.0, E: 12.0, R: 30.0 },
      jarvaniv: { Q: 6.0, W: 10.0, E: 11.0, R: 30.0 },
      ezreal:   { Q: 3.6, W: 8.0, E: 13.5, R: 30.0 },
      yasuo:    { Q: 2.2, W: 14, E: 0.5, R: 28 },
      olaf:     { Q: 7.0, W: 13, E: 8.5, R: 34 },
      zed:      { Q: 4.2, W: 11.5, E: 3.8, R: 30 },
      trundle:  { Q: 3.8, W: 13.0, E: 14.0, R: 32.0 },
      xinzhao:  { Q: 6.5, W: 8.5, E: 9.0, R: 30.0 },
      leesin:   { Q: 7.0, W: 9.5, E: 8.0, R: 28.0 },
      katarina: { Q: 6.2, W: 9.5, E: 8.5, R: 30 },
      vayne:    { Q: 4.2, W: 0, E: 13.0, R: 32.0 },
      yone:     { Q: 2.8, W: 10.5, E: 14.0, R: 30.0 },
      riven:    { Q: 10.0, W: 7.5, E: 7.0, R: 30.0 },
      rammus:     { Q: 8.5, W: 7.0, E: 10.0, R: 26.0 },
      leblanc:    { Q: 5.5, W: 10.0, E: 9.5, R: 22.0 },
      locke:      { Q: 8.0, W: 14.0, E: 9.0, R: 28.0 },
      shyvana:    { Q: 6.0, W: 11.0, E: 8.5, R: 2.0 },
      blitzcrank: { Q: 12.0, W: 11.0, E: 5.5, R: 22.0 },
      lucian:     { Q: 6.5, W: 10.0, E: 11.5, R: 28.0 },
      naafiri:    { Q: 7.5, W: 16.0, E: 8.5, R: 28.0 },
      jayce:      { Q: 7.0, W: 8.5, E: 11.0, R: 4.0 }
    };
    const maxCds = { ...(skillCdMap[type] || (pluginDef && pluginDef.cooldowns) || { Q: 8, W: 10, E: 12, R: 30 }), D: SPELL_META[spells.D].cd, F: SPELL_META[spells.F].cd };
    const rMap = { trundle: 24, ezreal: 20, vayne: 20, rammus: 23, leblanc: 19, locke: 21, shyvana: 22, blitzcrank: 25, lucian: 20, naafiri: 20, jayce: 21 };
    const mrMap = { ezreal: 30, vayne: 30, leblanc: 30, rammus: 34, locke: 32, shyvana: 34, blitzcrank: 34, lucian: 30, naafiri: 32, jayce: 32 };
    const msMap = {
      ezreal: 232, zed: 244, katarina: 244, masteryi: 244,
      jax: 240, yasuo: 238, olaf: 226, leesin: 242,
      vayne: 234, yone: 240, riven: 240,
      rammus: 232, leblanc: 238,
      locke: 240, shyvana: 238, blitzcrank: 230, lucian: 234,
      naafiri: 242, jayce: 238
    };
    const rangeMap = {
      ezreal: 185, ahri: 185, jax: 72, yasuo: 74, olaf: 68, zed: 70, masteryi: 70,
      trundle: 76, xinzhao: 78, jarvaniv: 78, leesin: 68, katarina: 68,
      vayne: 185, yone: 74, riven: 68, rammus: 68, leblanc: 185,
      locke: 74, shyvana: 70, blitzcrank: 70, lucian: 185,
      naafiri: 72, jayce: 185
    };
    const radius = rMap[type] || (pluginDef && Number.isFinite(pluginDef.radius) ? pluginDef.radius : (info && Number.isFinite(info.r) ? info.r : 22));
    const baseMr = mrMap[type] || (pluginDef && Number.isFinite(pluginDef.mr) ? pluginDef.mr : (info && Number.isFinite(info.mr) ? info.mr : 32));
    const baseMs = msMap[type] || (pluginDef && Number.isFinite(pluginDef.ms) ? pluginDef.ms : (info && Number.isFinite(info.ms) ? info.ms : 236));
    const isRangedRole = !!(info && info.role && /Xạ Thủ|Pháp Sư/i.test(info.role));
    const pluginRange = (pluginDef && Number.isFinite(pluginDef.attackRange)) ? pluginDef.attackRange
      : ((info && Number.isFinite(info.range)) ? info.range
        : (((pluginDef && pluginDef.ranged) || (info && info.ranged) || isRangedRole) ? 185 : 70));
    const attackRange = rangeMap[type] || pluginRange;
    const critChance = (type === 'yasuo' || type === 'yone') ? 0.45
      : ((pluginDef && Number.isFinite(pluginDef.critChance)) ? pluginDef.critChance : 0.0);
    const critMult = type === 'yone' ? 1.60
      : ((pluginDef && Number.isFinite(pluginDef.critMult)) ? pluginDef.critMult : 1.62);

    const ch = {
      isChamp: true, isMinion: false, isTurret: false,
      id: type,
      name: CHAMP_LABEL[type],
      team,
      spells,
      level: 1,
      xp: 0,
      totalXp: 0,
      hpG: gr.hpG, adG: gr.adG, asG: gr.asG, armG: gr.armG, mrG: gr.mrG,
      lvl1As,

      x, y, r: radius,
      facing: team === 'blue' ? 0 : Math.PI,
      maxHp: baseHp,
      hp: baseHp,
      shield: 0, shieldTimer: 0,
      flow: type === 'yasuo' ? 35 : 0,
      energy: maxEnergy, maxEnergy,
      mana: maxMana,
      maxMana,
      baseAd: info.ad,
      baseAs: lvl1As,
      baseArmor: info.arm,
      baseMr,
      baseMs,
      attackRange,
      critChance,
      critMult,

      moveTarget: null,
      attackTarget: null,
      attackMove: false,
      standAttack: false,
      aaCd: 0,
      aaAnim: 0,
      aaSwingDir: 1,
      walkCycle: 0,

      cds: { Q: 0, W: 0, E: 0, R: 0, D: 0, F: 0 },
      maxCds,

      // Yasuo state
      qStacks: 0, qStackTimer: 0,
      eTargetImmunity: 0,
      dash: null,
      ultAnim: null,
      rPenTimer: 0,

      // Olaf state
      wBuffTimer: 0,
      rBuffTimer: 0,
      rMsTimer: 0,
      axeOut: false,

      // Zed state
      passiveCd: 0,
      untargetableTimer: 0,
      rDash: null,
      deathMark: null,

      // Trundle state
      qEmpowered: 0,
      qAdBuffTimer: 0,
      adSappedTimer: 0,
      stolenArmor: 0,
      stolenMr: 0,
      lostArmor: 0,
      lostMr: 0,
      subjugate: null,
      ghostTimer: 0,

      // Xin Zhao state
      pStacks: 0,
      qCharges: 0,
      qWindowTimer: 0,
      wThrust: null,
      eDash: null,
      eAsBuffTimer: 0,
      rGuardTimer: 0,
      challengedTimer: 0,

      // Katarina state
      wSpeedTimer: 0,
      rChannel: null,
      spinAnimTimer: 0,

      // Lee Sin state
      flurryStacks: 0,
      flurryTimer: 0,
      qMarkTarget: null,
      qMarkTimer: 0,
      qDash: null,
      wDash: null,
      wRecastTimer: 0,
      ironWillTimer: 0,
      eRecastTimer: 0,
      eMarkedTimer: 0,
      kickSlide: null,

      // Ezreal state
      ezStacks: 0,
      ezStackTimer: 0,
      wFluxTimer: 0,
      wFluxOwner: null,
      rWindup: null,
      healMsTimer: 0,

      // Jarvan IV state
      j4PassiveCd: 0,
      j4ShredTimer: 0,
      j4EqDash: null,
      j4RJump: null,

      // Jax state
      jaxPStacks: 0,
      jaxPTimer: 0,
      jaxWEmpowered: 0,
      jaxETimer: 0,
      jaxEAge: 0,
      jaxEDodged: 0,
      jaxQDash: null,
      jaxRCount: 0,
      jaxRTimer: 0,
      jaxRBuffTimer: 0,
      jaxRArmBonus: 0,
      jaxRMrBonus: 0,

      // Master Yi state
      yiPStacks: 0,
      yiPTimer: 0,
      yiAlpha: null,
      yiMeditate: null,
      recall: null,
      inFountain: false,
      yiWujuTimer: 0,
      yiHighlanderTimer: 0,
      yiDoubleStrikeQueue: null,

      // Vayne & Silver Bolts / Condemn state
      vayneQDash: null,
      vayneQEmpowered: 0,
      vayneStealthTimer: 0,
      vayneRTimer: 0,
      vayneWTarget: null,
      silverStacks: 0,
      silverTimer: 0,
      silverOwner: null,
      condemnSlide: null,

      // Yone state
      yoneAttackCount: 0,
      yoneQStacks: 0,
      yoneQStackTimer: 0,
      yoneQ3Dash: null,
      yoneEDash: null,
      yoneBody: null,
      yoneESnap: null,
      yoneRWindup: null,

      // Riven state
      rivenPStacks: 0,
      rivenPTimer: 0,
      rivenQStep: 0,
      rivenQWindow: 0,
      rivenQSubCd: 0,
      rivenQDash: null,
      rivenEDash: null,
      rivenRTimer: 0,
      rivenR1Age: 0,
      rivenR2Ready: false,

      // Rammus state
      rammusQTimer: 0,
      rammusQAge: 0,
      rammusSpinPhase: 0,
      rammusWTimer: 0,
      rammusWAge: 0,
      rammusETimer: 0,
      rammusRJump: null,

      // LeBlanc state
      lbPassiveCd: 0,
      lbStealthTimer: 0,
      lbLastSkill: null,
      lbWDash: null,
      lbWPad: null,
      lbRPad: null,
      lbWPhase: 0,
      lbWRecastCd: 0,
      lbRRecastCd: 0,
      lbQMark: null,

      // Locke state
      lockeQCharges: 0,
      lockeQWindow: 0,
      lockeQSubCd: 0,
      lockeWTimer: 0,
      lockeWAge: 0,
      lockeWStored: 0,
      lockeEDash: null,
      lockeSouls: 0,

      // Shyvana state
      shyFury: type === 'shyvana' ? 25 : 0,
      shyDragon: false,
      shyDragonHpBonus: 0,
      shyStacks: 0,
      shyMinionCount: 0,
      shyQCharges: 0,
      shyQWindow: 0,
      shyQSubCd: 0,
      shyQStep: 0,
      shyWTimer: 0,
      shyWAge: 0,
      shyRJump: null,

      // Blitzcrank state
      blitzPassiveCd: 0,
      blitzQCastLock: 0,
      blitzWTimer: 0,
      blitzWSlowTimer: 0,
      blitzEEmpowered: 0,

      // Lucian state
      lucianPassive: 0,
      lucianSecondShotQueue: null,
      lucianWMsTimer: 0,
      lucianEDash: null,
      lucianR: null,

      // Naafiri state
      naafiriQWindow: 0,
      naafiriQSubCd: 0,
      naafiriWTimer: 0,
      naafiriEDash: null,
      naafiriRWindup: null,
      naafiriRDash: null,
      naafiriRMarkWindow: 0,
      naafiriRRecast: 0,
      naafiriSpawnCd: 12.0,

      // Jayce state
      jayceForm: 'cannon',
      jayceOtherCds: { Q: 0, W: 0, E: 0 },
      jaycePassMs: 0,
      jayceFormProc: 0,
      jayceGateMs: 0,
      jayceWCharges: 0,
      jayceWChargeTimer: 0,
      jayceWTimer: 0,
      jayceWTick: 0,
      jayceQJump: null,

      // Shared debuffs / visual states
      airborneTimer: 0,
      airborneZ: 0,
      stunTimer: 0,
      slowTimer: 0,
      tauntTimer: 0,
      tauntTarget: null,
      rootTimer: 0,
      silenceTimer: 0,
      fearTimer: 0,
      fearSource: null,
      blitzGrab: null,
      lockeNails: null,
      lucianWMark: null,
      blitzRMark: null,
      naafiriBleed: null,
      jayceShredTimer: 0,
      exhaustTimer: 0,
      armorShredTimer: 0,
      gwTimer: 0,
      igniteTimer: 0,
      igniteTick: 0,
      igniteDmgTick: 16,
      flashGlow: 0,
      hurtFlash: 0,

      dmgDealt: 0,
      turretDmgDealt: 0,
      critsLanded: 0,
      cs: 0,
      kills: 0,
      deaths: 0,
      assists: 0,
      role: 'mid',
      isPlayerControlled: false,
      igniteSource: null,
      lastDamagedByChamp: null,
      lastDamagedTime: -99,
      _aiThinkTimer: Math.random() * 0.14,
      _strafeSign: Math.random() < 0.5 ? 1 : -1,
      _wardCd: 6,
      _navPath: null,
      _navGoal: null,
      _navPathAt: -99,
      _navLastPos: null,
      specialStat: 0,
      respawnTimer: 0,
      lastRespawnInfo: null,
      alive: true,
      brushId: null,
      brushHidden: false,
      brushRevealTimer: 0,
      dragonBuffTimer: 0,
      roshanBuffTimer: 0,
      blueBuffTimer: 0,
      redBuffTimer: 0,
      redBurnTimer: 0,
      redBurnTick: 0,
      redBurnSource: null
    };
    if (pluginDef && typeof pluginDef.initChampion === 'function') {
      pluginDef.initChampion(ch, champApi);
    }
    return ch;
  }

  // =========================================================================
  // 6. GAME STATE & XP / LEVEL-UP ENGINE
  // =========================================================================
  applyModeGeometry('1v1');
  const state = {
    gameMode: '1v1',
    matchSubMode: 'ai',
    localTeam: 'blue',
    remoteKeys: {},
    inChampSelect: true,
    csTargetSide: 'blue',
    csActiveSpellSlot: 'D',
    playerType: 'masteryi',
    enemyType: 'jax',
    playerRole: 'auto',
    playerSpells: { D: 'flash', F: 'ignite' },
    enemySpells: { D: 'flash', F: 'ignite' },
    aiEnabled: true,
    difficulty: 1,
    scores: { blue: 0, red: 0 },
    matchTime: 0,
    roundOver: false,
    slowMoTimer: 0,
    shakeTimer: 0,
    shakeMag: 0,
    castSeq: 0,
    waveTimer: 1.5,
    spawnQueue: [],
    banner: null,
    mouse: { x: W * 0.5, y: H * 0.5, vx: VIEW_W * 0.5, vy: VIEW_H * 0.5, inCanvas: false },
    attackRangeFlash: 0,
    keys: {},
    fighters: { blue: null, red: null },
    champions: [],
    teams: { blue: [], red: [] },
    turrets: { blue: null, red: null },
    backTurrets: { blue: null, red: null },
    laneTurrets: { top: { blue: [], red: [] }, mid: { blue: [], red: [] }, bot: { blue: [], red: [] } },
    minions: [],
    neutralMonsters: [],
    jungleCampRespawns: {},
    jungleInitialized: false,
    wards: [],
    j4Flags: [],
    cataclysms: [],
    shadows: [],
    daggers: [],
    frozenDomains: [],
    icePillars: [],
    rammusQuakes: [],
    lbChains: [],
    lbClones: [],
    lockeZones: [],
    shyvanaFires: [],
    naafiriHounds: [],
    jayceGates: [],
    projectiles: [],
    axesOnGround: [],
    windWalls: [],
    slashFx: [],
    particles: [],
    floatTexts: [],
    clickMarkers: [],
    rain: [],
    ripples: [],
    petals: []
  };

  let nextEntityUid = 1;
  const pendingNetEvents = [];
  let netSnapAcc = 0;
  const clientLerp = new Map();
  let lastLocalJayceForm = null;
  let netStatusText = '';
  let netStatusKind = '';
  let statusFlashTimer = null;
  let lastSentArrowKey = '';

  const SNAP_SKIP_KEYS = new Set([
    'hitIds', 'hitMinions', 'knocked', 'attackTarget', 'moveTarget', 'aggroTimer', 'wpIndex', 'aiThinkTimer'
  ]);

  function getNetState() {
    return window.GameNet ? window.GameNet.getState() : { role: 'none', status: 'idle', roomCode: '', connected: false, error: '' };
  }
  function isPvPMode() {
    return state.gameMode === '1v1' && state.matchSubMode === 'pvp';
  }
  function isNetConnected() {
    return !!(window.GameNet && window.GameNet.getState().connected);
  }
  function isNetHost() {
    const ns = getNetState();
    return ns.connected && ns.role === 'host';
  }
  function isNetClient() {
    const ns = getNetState();
    return ns.connected && ns.role === 'client';
  }
  function getLocalTeam() {
    return isNetClient() ? 'red' : (state.localTeam === 'red' ? 'red' : 'blue');
  }
  function getLocalChampType() {
    return getLocalTeam() === 'red' ? state.enemyType : state.playerType;
  }
  function getLocalSpells() {
    return getLocalTeam() === 'red' ? state.enemySpells : state.playerSpells;
  }

  function pushNetEvent(ev) {
    if (pendingNetEvents.length >= 120) return;
    pendingNetEvents.push(ev);
  }

  function flushNetEvents() {
    if (!pendingNetEvents.length) return [];
    return pendingNetEvents.splice(0, pendingNetEvents.length);
  }

  function roundNum(v) {
    return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
  }

  function encodeVal(v, refMap, seen) {
    if (v === null) return null;
    if (v === undefined) return undefined;
    const t = typeof v;
    if (t === 'number') return roundNum(v);
    if (t === 'boolean' || t === 'string') return v;
    if (t === 'function') return undefined;
    if (t === 'object') {
      const refTag = refMap.get(v);
      if (refTag !== undefined) return { $r: refTag };
      if (v instanceof Set || v instanceof Map) return undefined;
      if (seen.has(v)) return undefined;
      seen.add(v);
      try {
        if (Array.isArray(v)) {
          const arr = [];
          for (let i = 0; i < v.length; i++) {
            const ev = encodeVal(v[i], refMap, seen);
            if (ev !== undefined) arr.push(ev);
          }
          return arr;
        }
        const out = {};
        for (const k of Object.keys(v)) {
          if (SNAP_SKIP_KEYS.has(k)) continue;
          const ev = encodeVal(v[k], refMap, seen);
          if (ev !== undefined) out[k] = ev;
        }
        return out;
      } finally {
        seen.delete(v);
      }
    }
    return undefined;
  }

  function encodeEntity(obj, refMap) {
    if (!obj) return null;
    const seen = new Set([obj]);
    const out = {};
    for (const k of Object.keys(obj)) {
      if (SNAP_SKIP_KEYS.has(k)) continue;
      const ev = encodeVal(obj[k], refMap, seen);
      if (ev !== undefined) out[k] = ev;
    }
    return out;
  }

  function resolveRefsInPlace(v, lookup, visited) {
    if (!v || typeof v !== 'object') return v;
    if (Object.prototype.hasOwnProperty.call(v, '$r')) {
      return lookup.get(v.$r) || null;
    }
    if (visited.has(v)) return v;
    visited.add(v);
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i++) {
        v[i] = resolveRefsInPlace(v[i], lookup, visited);
      }
    } else {
      for (const k of Object.keys(v)) {
        v[k] = resolveRefsInPlace(v[k], lookup, visited);
      }
    }
    return v;
  }

  function ensureUid(list) {
    for (let i = 0; i < list.length; i++) {
      if (list[i] && !list[i].uid) list[i].uid = nextEntityUid++;
    }
  }

  function packSnapshot() {
    ensureUid(state.projectiles);
    ensureUid(state.naafiriHounds);
    ensureUid(state.lbClones);
    ensureUid(state.minions);

    const refMap = new Map();
    if (state.fighters.blue) refMap.set(state.fighters.blue, 'f:b');
    if (state.fighters.red) refMap.set(state.fighters.red, 'f:r');
    if (state.turrets.blue) refMap.set(state.turrets.blue, 't:0');
    if (state.turrets.red) refMap.set(state.turrets.red, 't:1');
    for (let i = 0; i < state.minions.length; i++) refMap.set(state.minions[i], 'm:' + i);
    for (let i = 0; i < state.lbClones.length; i++) refMap.set(state.lbClones[i], 'c:' + i);
    for (let i = 0; i < state.naafiriHounds.length; i++) refMap.set(state.naafiriHounds[i], 'h:' + i);

    const encArr = arr => encodeVal(arr, refMap, new Set());
    return {
      mt: roundNum(state.matchTime),
      ro: state.roundOver,
      sm: roundNum(state.slowMoTimer),
      sc: { blue: state.scores.blue, red: state.scores.red },
      bn: state.banner ? { text: state.banner.text, sub: state.banner.sub, color: state.banner.color, timer: roundNum(state.banner.timer), maxTimer: roundNum(state.banner.maxTimer) } : null,
      fb: encodeEntity(state.fighters.blue, refMap),
      fr: encodeEntity(state.fighters.red, refMap),
      tb: encodeEntity(state.turrets.blue, refMap),
      tr: encodeEntity(state.turrets.red, refMap),
      mn: state.minions.map(m => encodeEntity(m, refMap)),
      cl: state.lbClones.map(c => encodeEntity(c, refMap)),
      nh: state.naafiriHounds.map(h => encodeEntity(h, refMap)),
      wd: encArr(state.wards),
      jf: encArr(state.j4Flags),
      ct: encArr(state.cataclysms),
      sh: encArr(state.shadows),
      dg: encArr(state.daggers),
      fd: encArr(state.frozenDomains),
      ip: encArr(state.icePillars),
      rq: encArr(state.rammusQuakes),
      lc: encArr(state.lbChains),
      lz: encArr(state.lockeZones),
      sf: encArr(state.shyvanaFires),
      jg: encArr(state.jayceGates),
      pr: encArr(state.projectiles),
      ax: encArr(state.axesOnGround),
      ww: encArr(state.windWalls),
      fx: encArr(state.slashFx)
    };
  }

  function stepLerpEntity(key, ent, seenKeys) {
    if (!ent || !Number.isFinite(ent.x) || !Number.isFinite(ent.y)) return;
    seenKeys.add(key);
    let entry = clientLerp.get(key);
    if (!entry || Math.hypot(ent.x - entry.cx, ent.y - entry.cy) > 180) {
      entry = { cx: ent.x, cy: ent.y, tx: ent.x, ty: ent.y, ent };
      clientLerp.set(key, entry);
    } else {
      entry.tx = ent.x;
      entry.ty = ent.y;
      entry.ent = ent;
      ent.x = entry.cx;
      ent.y = entry.cy;
    }
  }

  function applySnapshot(snap, events) {
    if (!snap) return;
    const lookup = new Map();
    const makeShell = (tag, src) => {
      if (!src) return null;
      const obj = Object.assign({}, src);
      lookup.set(tag, obj);
      return obj;
    };

    const fb = makeShell('f:b', snap.fb);
    const fr = makeShell('f:r', snap.fr);
    const tb = makeShell('t:0', snap.tb);
    const tr = makeShell('t:1', snap.tr);
    const mn = (snap.mn || []).map((m, i) => makeShell('m:' + i, m));
    const cl = (snap.cl || []).map((c, i) => makeShell('c:' + i, c));
    const nh = (snap.nh || []).map((h, i) => makeShell('h:' + i, h));

    const visited = new Set();
    for (const ent of lookup.values()) resolveRefsInPlace(ent, lookup, visited);
    const decArr = arr => resolveRefsInPlace(arr ? arr.map(item => Object.assign({}, item)) : [], lookup, visited);

    state.matchTime = snap.mt || 0;
    state.roundOver = !!snap.ro;
    state.slowMoTimer = snap.sm || 0;
    if (snap.sc) {
      state.scores = { blue: snap.sc.blue || 0, red: snap.sc.red || 0 };
      document.getElementById('score-blue').textContent = state.scores.blue;
      document.getElementById('score-red').textContent = state.scores.red;
    }
    state.banner = snap.bn || null;
    state.fighters.blue = fb;
    state.fighters.red = fr;
    state.turrets.blue = tb;
    state.turrets.red = tr;
    state.backTurrets = { blue: null, red: null };
    state.laneTurrets = {
      top: { blue: [], red: [] },
      mid: { blue: tb ? [tb] : [], red: tr ? [tr] : [] },
      bot: { blue: [], red: [] }
    };
    state.minions = mn;
    state.lbClones = cl;
    state.naafiriHounds = nh;
    state.wards = decArr(snap.wd);
    state.j4Flags = decArr(snap.jf);
    state.cataclysms = decArr(snap.ct);
    state.shadows = decArr(snap.sh);
    state.daggers = decArr(snap.dg);
    state.frozenDomains = decArr(snap.fd);
    state.icePillars = decArr(snap.ip);
    state.rammusQuakes = decArr(snap.rq);
    state.lbChains = decArr(snap.lc);
    state.lockeZones = decArr(snap.lz);
    state.shyvanaFires = decArr(snap.sf);
    state.jayceGates = decArr(snap.jg);
    state.projectiles = decArr(snap.pr);
    state.axesOnGround = decArr(snap.ax);
    state.windWalls = decArr(snap.ww);
    state.slashFx = decArr(snap.fx);

    const seenKeys = new Set();
    if (fb) stepLerpEntity('f:b', fb, seenKeys);
    if (fr) stepLerpEntity('f:r', fr, seenKeys);
    for (const m of state.minions) if (m && m.uid) stepLerpEntity('m:' + m.uid, m, seenKeys);
    for (const p of state.projectiles) if (p && p.uid) stepLerpEntity('p:' + p.uid, p, seenKeys);
    for (const h of state.naafiriHounds) if (h && h.uid) stepLerpEntity('h:' + h.uid, h, seenKeys);
    for (const c of state.lbClones) if (c && c.uid) stepLerpEntity('c:' + c.uid, c, seenKeys);
    for (const k of Array.from(clientLerp.keys())) {
      if (!seenKeys.has(k)) clientLerp.delete(k);
    }

    const localPl = getPlayer();
    if (localPl && localPl.id === 'jayce' && localPl.jayceForm !== lastLocalJayceForm) {
      lastLocalJayceForm = localPl.jayceForm;
      drawSkillIcons();
    }

    updateExtraScores();

    if (Array.isArray(events)) {
      for (const ev of events) {
        if (!ev) continue;
        if (ev.k === 'p') spawnParticles(ev.x, ev.y, ev.n, ev.c, ev.sp, ev.l, ev.sz);
        else if (ev.k === 't') addFloatText(ev.x, ev.y, ev.t, ev.c, ev.s, ev.b);
        else if (ev.k === 'k') triggerShake(ev.m, ev.d);
        else if (ev.k === 's' && typeof SFX[ev.n] === 'function') {
          if (ev.a) SFX[ev.n](...ev.a);
          else SFX[ev.n]();
        }
      }
    }
  }

  function updateClientEffects(rawDt) {
    const dt = Math.min(0.05, rawDt);
    const alpha = Math.min(1, dt * 22);
    for (const entry of clientLerp.values()) {
      entry.cx = lerp(entry.cx, entry.tx, alpha);
      entry.cy = lerp(entry.cy, entry.ty, alpha);
      if (entry.ent) {
        entry.ent.x = entry.cx;
        entry.ent.y = entry.cy;
      }
    }
    if (state.shakeTimer > 0) {
      state.shakeTimer = Math.max(0, state.shakeTimer - rawDt);
      if (state.shakeTimer <= 0) state.shakeMag = 0;
    }
    if (state.banner) {
      state.banner.timer -= rawDt;
      if (state.banner.timer <= 0) state.banner = null;
    }
    for (let i = state.slashFx.length - 1; i >= 0; i--) {
      state.slashFx[i].life -= dt;
      if (state.slashFx[i].life <= 0) state.slashFx.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const f = state.floatTexts[i];
      f.life -= dt; f.y += f.vy * dt; f.vy *= 0.92;
      if (f.life <= 0) state.floatTexts.splice(i, 1);
    }
    for (let i = state.clickMarkers.length - 1; i >= 0; i--) {
      state.clickMarkers[i].life -= dt;
      if (state.clickMarkers[i].life <= 0) state.clickMarkers.splice(i, 1);
    }
    if (state.attackRangeFlash > 0) state.attackRangeFlash = Math.max(0, state.attackRangeFlash - rawDt);
    updateAmbientWeather(rawDt);
  }

  function sendNetSnapshot(rawDt) {
    if (!isNetHost()) return;
    netSnapAcc += rawDt;
    if (netSnapAcc >= 0.05) {
      netSnapAcc %= 0.05;
      window.GameNet.send({
        t: 'snap',
        d: packSnapshot(),
        ev: flushNetEvents()
      });
    }
  }

  function grantXp(ch, amount, showFloat = true) {
    if (!ch || !ch.isChamp || state.roundOver || amount <= 0) return;
    if (ch.level >= MAX_LEVEL) return;
    ch.xp += amount;
    ch.totalXp += amount;
    if (showFloat && ch.alive && amount >= 10) {
      addFloatText(ch.x, ch.y - 16, `+${Math.round(amount)} XP`, '#d8b4fe', 11.5);
    }

    let leveledUp = false;
    while (ch.level < MAX_LEVEL && ch.xp >= xpToNext(ch.level)) {
      ch.xp -= xpToNext(ch.level);
      ch.level++;
      leveledUp = true;

      ch.maxHp += ch.hpG;
      if (ch.alive) ch.hp = Math.min(ch.maxHp, ch.hp + ch.hpG);
      ch.baseAd += ch.adG;
      ch.baseAs = ch.lvl1As * (1 + (ch.level - 1) * ch.asG);
      ch.baseArmor += ch.armG;
      ch.baseMr += ch.mrG;
      if (ch.id === 'trundle' || ch.id === 'xinzhao' || ch.id === 'ezreal' || ch.id === 'jarvaniv' || ch.id === 'jax' || ch.id === 'masteryi' || ch.id === 'vayne' || ch.id === 'rammus' || ch.id === 'leblanc' || ch.id === 'locke' || ch.id === 'blitzcrank' || ch.id === 'lucian' || ch.id === 'naafiri' || ch.id === 'jayce') {
        const mG = ch.id === 'blitzcrank' ? 38 : ((ch.id === 'ezreal' || ch.id === 'leblanc' || ch.id === 'jayce') ? 30 : ((ch.id === 'locke' || ch.id === 'lucian' || ch.id === 'naafiri') ? 28 : 25));
        ch.maxMana += mG;
        if (ch.alive) ch.mana = Math.min(ch.maxMana, ch.mana + mG);
      }
    }
    if (ch.level >= MAX_LEVEL) ch.xp = 0;

    if (leveledUp && ch.alive) {
      state.slashFx.push({ type: 'levelUp', x: ch.x, y: ch.y, life: 0.72, maxLife: 0.72 });
      spawnParticles(ch.x, ch.y - 18, 24, '#fde047', 165, 0.55, 4.2);
      spawnParticles(ch.x, ch.y - 18, 12, '#c084fc', 130, 0.45, 3.6);
      addFloatText(ch.x, ch.y - 36, `LÊN CẤP ${ch.level}!`, '#fde047', 18);
      if (ch === getPlayer() || (isNetHost() && ch.team === 'red')) {
        addFloatText(ch.x, ch.y - 14, `+${ch.hpG} Máu  +${ch.adG.toFixed(1)} Công  +${ch.armG.toFixed(1)} Giáp`, '#a7f3d0', 11.5);
      }
      withFeedback(isPlayerRelated(ch), () => SFX.levelUp());
    }
  }

  function initWeather() {
    state.rain = [];
    state.petals = [];
    if (state.gameMode === '1v1') {
      for (let i = 0; i < 85; i++) {
        state.rain.push({
          x: Math.random() * (W + 200),
          y: Math.random() * H,
          len: 14 + Math.random() * 14,
          spd: 580 + Math.random() * 240
        });
      }
      for (let i = 0; i < 24; i++) {
        state.petals.push({
          x: 320 + Math.random() * 720,
          y: Math.random() * H,
          vx: -24 - Math.random() * 28,
          vy: 28 + Math.random() * 24,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 3.5,
          phase: Math.random() * Math.PI * 2,
          size: 3.5 + Math.random() * 2.8
        });
      }
    } else {
      for (let i = 0; i < 90; i++) {
        state.petals.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 18,
          vy: -10 - Math.random() * 14,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 1.6,
          phase: Math.random() * Math.PI * 2,
          size: 1.8 + Math.random() * 2.2
        });
      }
    }
    state.ripples = [];
  }

  function updateExtraScores() {
    if (state.gameMode === '5v5' && state.teams && state.teams.blue.length > 0) {
      const bCs = state.teams.blue.reduce((s, c) => s + (c ? c.cs : 0), 0);
      const rCs = state.teams.red.reduce((s, c) => s + (c ? c.cs : 0), 0);
      document.getElementById('stat-blue-extra').textContent = bCs;
      document.getElementById('stat-red-extra').textContent = rCs;
    } else {
      document.getElementById('stat-blue-extra').textContent = state.fighters.blue ? state.fighters.blue.cs : 0;
      document.getElementById('stat-red-extra').textContent = state.fighters.red ? state.fighters.red.cs : 0;
    }
  }

  function showBanner(text, sub = '', color = '#f5d68a', dur = 2.4) {
    state.banner = { text, sub, color, timer: dur, maxTimer: dur };
  }

  function queueMinionWave() {
    const waveKinds = ['melee', 'melee', 'melee', 'caster', 'caster'];
    if (state.gameMode === '1v1') {
      const blueCount = state.minions.filter(m => m.alive && m.team === 'blue').length;
      const redCount = state.minions.filter(m => m.alive && m.team === 'red').length;
      for (let i = 0; i < waveKinds.length; i++) {
        const delay = i * 0.36;
        if (blueCount + i < 12) state.spawnQueue.push({ team: 'blue', lane: 'mid', kind: waveKinds[i], delay });
        if (redCount + i < 12) state.spawnQueue.push({ team: 'red', lane: 'mid', kind: waveKinds[i], delay });
      }
      return;
    }
    for (const lane of LANES) {
      for (const team of ['blue', 'red']) {
        const aliveCount = state.minions.filter(m => m.alive && m.team === team && m.lane === lane).length;
        const queuedCount = state.spawnQueue.filter(sq => sq.team === team && sq.lane === lane).length;
        const existing = aliveCount + queuedCount;
        for (let i = 0; i < waveKinds.length; i++) {
          if (existing + i < 10) {
            state.spawnQueue.push({ team, lane, kind: waveKinds[i], delay: i * 0.36 });
          }
        }
      }
    }
  }

  function syncTopControlsForMode() {
    const pvpActive = isPvPMode() && isNetConnected();
    const clientSide = isNetClient();
    document.getElementById('btn-mode').style.display = pvpActive ? 'none' : '';
    document.getElementById('btn-swap').style.display = pvpActive ? 'none' : '';
    document.getElementById('btn-enemy').style.display = pvpActive ? 'none' : '';
    document.getElementById('btn-ai').style.display = pvpActive ? 'none' : '';
    document.getElementById('btn-diff').style.display = pvpActive ? 'none' : '';
    document.getElementById('btn-reset').style.display = clientSide ? 'none' : '';
  }

  function showTempRoomStatus(text, kind = 'waiting') {
    netStatusText = text;
    netStatusKind = kind;
    if (statusFlashTimer) clearTimeout(statusFlashTimer);
    renderRoomBar();
    statusFlashTimer = setTimeout(() => {
      statusFlashTimer = null;
      const ns = getNetState();
      if (ns.connected) {
        netStatusText = ns.role === 'host' ? 'Đã kết nối! Bạn là Đội Xanh.' : 'Đã kết nối! Bạn là Đội Đỏ.';
        netStatusKind = 'connected';
      } else if (ns.status === 'waiting') {
        netStatusText = 'Đang chờ bạn vào phòng...';
        netStatusKind = 'waiting';
      }
      renderRoomBar();
    }, 3000);
  }

  function sendLobbySync() {
    if (!isNetConnected()) return;
    if (isNetHost()) {
      window.GameNet.send({
        t: 'lobby',
        blueChamp: state.playerType,
        redChamp: state.enemyType,
        blueSpells: state.playerSpells,
        redSpells: state.enemySpells
      });
    } else if (isNetClient()) {
      window.GameNet.send({
        t: 'pick',
        champ: state.enemyType,
        spells: state.enemySpells
      });
    }
  }

  function leavePvPRoom() {
    if (statusFlashTimer) { clearTimeout(statusFlashTimer); statusFlashTimer = null; }
    if (window.GameNet) window.GameNet.leave();
    state.localTeam = 'blue';
    state.csTargetSide = 'blue';
    state.remoteKeys = {};
    lastSentArrowKey = '';
    clientLerp.clear();
    pendingNetEvents.length = 0;
    netStatusText = '';
    netStatusKind = '';
    syncTopControlsForMode();
  }

  function handleNetStatus(ns, text, kind) {
    if (statusFlashTimer) { clearTimeout(statusFlashTimer); statusFlashTimer = null; }
    netStatusText = text || '';
    netStatusKind = kind || '';
    if (ns.connected && ns.role === 'host') {
      state.localTeam = 'blue';
      state.csTargetSide = 'blue';
      sendLobbySync();
    } else if (ns.connected && ns.role === 'client') {
      state.localTeam = 'red';
      state.csTargetSide = 'red';
      sendLobbySync();
    } else if (ns.role === 'none') {
      state.localTeam = 'blue';
      state.csTargetSide = 'blue';
      state.remoteKeys = {};
      lastSentArrowKey = '';
      if (!state.inChampSelect) {
        openChampSelect();
      }
    } else if (ns.role === 'host' && !ns.connected && !state.inChampSelect) {
      showBanner('ĐỐI THỦ ĐÃ MẤT KẾT NỐI!', 'Nhấn "Chọn Tướng & Phép" để chờ bạn mới hoặc đổi chế độ', '#f87171', 4.5);
    }
    syncTopControlsForMode();
    refreshChampSelectUI();
  }

  function handleNetMessage(msg) {
    if (!msg || !msg.t) return;
    if (msg.t === 'lobby') {
      if (isNetClient()) {
        if (msg.blueChamp) state.playerType = msg.blueChamp;
        if (msg.redChamp) state.enemyType = msg.redChamp;
        if (msg.blueSpells) state.playerSpells = { ...msg.blueSpells };
        if (msg.redSpells) state.enemySpells = { ...msg.redSpells };
        refreshChampSelectUI();
      }
    } else if (msg.t === 'pick') {
      if (isNetHost()) {
        if (msg.champ) state.enemyType = msg.champ;
        if (msg.spells) state.enemySpells = { ...msg.spells };
        refreshChampSelectUI();
        sendLobbySync();
      }
    } else if (msg.t === 'start') {
      if (isNetClient()) {
        if (msg.blueChamp) state.playerType = msg.blueChamp;
        if (msg.redChamp) state.enemyType = msg.redChamp;
        if (msg.blueSpells) state.playerSpells = { ...msg.blueSpells };
        if (msg.redSpells) state.enemySpells = { ...msg.redSpells };
        state.gameMode = '1v1';
        state.matchSubMode = 'pvp';
        state.localTeam = 'red';
        resetRound(true);
        refreshChampSelectUI();
      }
    } else if (msg.t === 'snap') {
      if (isNetClient()) applySnapshot(msg.d, msg.ev);
    } else if (msg.t === 'end') {
      if (isNetClient() && msg.winner) showEndOverlay(msg.winner);
    } else if (msg.t === 'lobbyOpen') {
      if (isNetClient()) openChampSelect();
    } else if (msg.t === 'resume') {
      if (isNetClient() && state.matchTime > 0 && !state.roundOver) {
        state.inChampSelect = false;
        document.getElementById('champ-select-overlay').style.display = 'none';
      }
    } else if (msg.t === 'cmd') {
      if (isNetHost() && !state.roundOver && !state.inChampSelect && msg.c) {
        applyPlayerCommand('red', msg.c, false);
      }
    } else if (msg.t === 'keys') {
      if (isNetHost()) {
        state.remoteKeys = {
          ArrowLeft: !!msg.l,
          ArrowRight: !!msg.r,
          ArrowUp: !!msg.u,
          ArrowDown: !!msg.d
        };
      }
    }
  }

  function startMatchFromHost() {
    resetRound(true);
    if (isNetHost()) {
      window.GameNet.send({
        t: 'start',
        blueChamp: state.playerType,
        redChamp: state.enemyType,
        blueSpells: state.playerSpells,
        redSpells: state.enemySpells
      });
    }
  }

  function resetRound(startMatch = true) {
    const is5v5 = state.gameMode === '5v5';
    state.inChampSelect = !startMatch;
    clientLerp.clear();
    pendingNetEvents.length = 0;
    netSnapAcc = 0;
    state.remoteKeys = {};
    lastSentArrowKey = '';
    state.champions = [];
    state.teams = { blue: [], red: [] };
    if (is5v5 && window.GameAI5v5) {
      window.GameAI5v5.resetMacro();
      const comp = window.GameAI5v5.composeTeams(
        state.playerType,
        state.playerRole,
        state.playerSpells,
        state.enemyType,
        CHAMP_LIST
      );
      let playerChamp = null;
      for (const spec of comp.blue) {
        const sp = window.GameAI5v5.getFountainSlotPos('blue', spec.role, RIFT_SCALE);
        const ch = createChampion(spec.id, 'blue', sp.x, sp.y, spec.spells);
        ch.role = spec.role;
        ch.isPlayerControlled = !!spec.isPlayer;
        state.teams.blue.push(ch);
        state.champions.push(ch);
        if (spec.isPlayer) playerChamp = ch;
      }
      for (const spec of comp.red) {
        const sp = window.GameAI5v5.getFountainSlotPos('red', spec.role, RIFT_SCALE);
        const ch = createChampion(spec.id, 'red', sp.x, sp.y, spec.spells);
        ch.role = spec.role;
        ch.isPlayerControlled = false;
        state.teams.red.push(ch);
        state.champions.push(ch);
      }
      state.fighters.blue = playerChamp || state.teams.blue[0];
      state.fighters.red = state.teams.red.find(c => c.role === state.fighters.blue.role)
        || state.teams.red.find(c => c.role === 'mid')
        || state.teams.red[0];
      if (map5v5Colliders) {
        window.GameAI5v5.buildNavGrid(map5v5Colliders, W, H);
      }
    } else {
      const bCh = createChampion(state.playerType, 'blue', BLUE_START.x, BLUE_START.y, state.playerSpells);
      const rCh = createChampion(state.enemyType, 'red', RED_START.x, RED_START.y, state.enemySpells);
      bCh.role = 'mid'; bCh.isPlayerControlled = true;
      rCh.role = 'mid'; rCh.isPlayerControlled = false;
      state.fighters.blue = bCh;
      state.fighters.red = rCh;
      state.teams.blue = [bCh];
      state.teams.red = [rCh];
      state.champions = [bCh, rCh];
    }
    lastLocalJayceForm = getPlayer() ? getPlayer().jayceForm : null;
    state.turrets.blue = createTurret('blue', BLUE_TURRET_POS.x, BLUE_TURRET_POS.y);
    state.turrets.red = createTurret('red', RED_TURRET_POS.x, RED_TURRET_POS.y);
    if (!is5v5) {
      state.backTurrets = { blue: null, red: null };
      state.laneTurrets = {
        top: { blue: [], red: [] },
        mid: { blue: [state.turrets.blue], red: [state.turrets.red] },
        bot: { blue: [], red: [] }
      };
      camera.x = 0;
      camera.y = 0;
    } else {
      for (const lane of ['top', 'mid', 'bot']) for (const team of ['blue', 'red']) {
        state.laneTurrets[lane][team] = LANE_TOWER_POINTS[lane][team].map(([x, y], i) => {
          const t = createTurret(team, x * RIFT_SCALE, y * RIFT_SCALE, TURRET_RANGE_5V5);
          t.lane = lane; t.laneOrder = i + 1; t.name = `Trụ ${lane.toUpperCase()} ${team === 'blue' ? 'Xanh' : 'Đỏ'} ${i + 1}`;
          return t;
        });
      }
      state.turrets.blue = state.laneTurrets.mid.blue[0];
      state.turrets.red = state.laneTurrets.mid.red[0];
      state.backTurrets.blue = state.laneTurrets.mid.blue[1];
      state.backTurrets.blue.isBackTurret = true;
      state.backTurrets.red = state.laneTurrets.mid.red[1];
      state.backTurrets.red.isBackTurret = true;
      camera.x = clamp(state.fighters.blue.x - VIEW_W / 2, 0, W - VIEW_W);
      camera.y = clamp(state.fighters.blue.y - VIEW_H / 2, 0, H - VIEW_H);
    }
    state.scores = { blue: 0, red: 0 };
    document.getElementById('score-blue').textContent = '0';
    document.getElementById('score-red').textContent = '0';
    document.getElementById('btn-mode').textContent = `Chế độ: ${is5v5 ? '5v5' : '1v1'}`;
    const localChamp = getLocalChampType();
    const oppChamp = getLocalTeam() === 'red' ? state.playerType : state.enemyType;
    document.getElementById('btn-swap').textContent = `Cầm: ${CHAMP_LABEL[localChamp]}`;
    document.getElementById('btn-enemy').textContent = `Địch: ${CHAMP_LABEL[oppChamp]}`;
    state.minions = [];
    state.neutralMonsters = [];
    state.jungleCampRespawns = {};
    state.jungleInitialized = false;
    state.wards = [];
    state.j4Flags = [];
    state.cataclysms = [];
    state.spawnQueue = [];
    state.waveTimer = 1.2;
    state.shadows = [];
    state.daggers = [];
    state.frozenDomains = [];
    state.icePillars = [];
    state.rammusQuakes = [];
    state.lbChains = [];
    state.lbClones = [];
    state.lockeZones = [];
    state.shyvanaFires = [];
    state.naafiriHounds = [];
    state.jayceGates = [];
    for (const ch of getAllChampions()) {
      if (ch && ch.id === 'naafiri') {
        spawnNaafiriHound(ch, false);
        spawnNaafiriHound(ch, false);
      }
    }
    state.projectiles = [];
    state.axesOnGround = [];
    state.windWalls = [];
    state.slashFx = [];
    state.particles = [];
    state.floatTexts = [];
    state.clickMarkers = [];
    state.matchTime = 0;
    state.roundOver = false;
    state.slowMoTimer = 0;
    state.shakeTimer = 0;
    state.attackRangeFlash = 0;
    if (startMatch) {
      document.getElementById('champ-select-overlay').style.display = 'none';
      const targetTurretLabel = getLocalTeam() === 'red' ? 'Trụ Xanh' : 'Trụ Đỏ';
      const sub = is5v5
        ? 'Bản đồ 3 Đường 5v5: Ăn lính & hạ gục đối thủ — Phá hết Trụ Đỏ để chiến thắng!'
        : `Đấu Trường Ionia 1v1: Ăn lính & hạ gục đối thủ để lên cấp — Phá ${targetTurretLabel} để chiến thắng!`;
      showBanner('LÍNH SẮP XUẤT TRẬN!', sub, '#38bdf8', 3.0);
    } else {
      state.banner = null;
      document.getElementById('champ-select-overlay').style.display = 'flex';
    }
    updateExtraScores();
    document.getElementById('respawn-pill').style.display = 'none';
    document.getElementById('enemy-respawn-pill').style.display = 'none';
    document.getElementById('end-overlay').style.display = 'none';
    drawChampionPortraitTo(portCtx, localChamp, 96);
    drawSkillIcons();
    syncTopControlsForMode();
    updateHUD();
  }

  function setGameMode(mode, startMatch = false) {
    const nextMode = mode === '5v5' ? '5v5' : '1v1';
    if (nextMode === '5v5' && (isPvPMode() || getNetState().role !== 'none')) {
      leavePvPRoom();
      state.matchSubMode = 'ai';
    }
    state.gameMode = nextMode;
    applyModeGeometry(nextMode);
    buildStaticArena();
    initWeather();
    resetRound(startMatch);
    refreshChampSelectUI();
  }

  function getAllChampions() {
    if (state.champions && state.champions.length > 0) return state.champions;
    const arr = [];
    if (state.fighters.blue) arr.push(state.fighters.blue);
    if (state.fighters.red) arr.push(state.fighters.red);
    return arr;
  }
  function getTeamChampions(team) {
    if (state.teams && state.teams[team] && state.teams[team].length > 0) return state.teams[team];
    return state.fighters[team] ? [state.fighters[team]] : [];
  }
  function getEnemyChampions(team) {
    return getTeamChampions(team === 'blue' ? 'red' : 'blue');
  }
  function getPlayer() { return state.fighters[getLocalTeam()]; }
  function getEnemy() { return state.fighters[getLocalTeam() === 'blue' ? 'red' : 'blue']; }
  function getOpponent(c, refX, refY) {
    if (!c) return state.fighters.red;
    const enemies = getEnemyChampions(c.team);
    if (state.gameMode !== '5v5' || enemies.length <= 1) {
      return c.team === 'blue' ? state.fighters.red : state.fighters.blue;
    }
    const rx = Number.isFinite(refX) ? refX : c.x;
    const ry = Number.isFinite(refY) ? refY : c.y;
    let best = null, bestD = Infinity;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || !e.alive || e.untargetableTimer > 0 || isUnitStealthed(e)) continue;
      const d = dist(rx, ry, e.x, e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best) return best;
    if (c.attackTarget && c.attackTarget.isChamp && c.attackTarget.team !== c.team && c.attackTarget.alive) {
      return c.attackTarget;
    }
    return enemies.find(e => e && e.alive) || enemies[0];
  }
  function getAllTurrets() { return Object.values(state.laneTurrets).flatMap(lane => [...lane.blue, ...lane.red]); }
  function getEnemyTurret(team) {
    const enemyTeam = team === 'blue' ? 'red' : 'blue';
    const list = state.laneTurrets.mid[enemyTeam];
    return list.find(t => t.alive) || list[list.length - 1];
  }
  function getAlliedTurret(team) {
    const list = state.laneTurrets.mid[team];
    return list.find(t => t.alive) || list[list.length - 1];
  }

  function getEnemyUnits(team, includeTurret = false) {
    const list = [];
    for (const opp of getEnemyChampions(team)) {
      if (opp && opp.alive && opp.untargetableTimer <= 0) list.push(opp);
    }
    for (let i = 0; i < state.minions.length; i++) {
      const m = state.minions[i];
      if (m.alive && m.team !== team) list.push(m);
    }
    if (state.gameMode === '5v5') {
      for (const monster of state.neutralMonsters) if (monster.alive) list.push(monster);
    }
    if (includeTurret) {
      for (const tur of getAllTurrets()) {
        if (tur && tur.alive && tur.team !== team) list.push(tur);
      }
    }
    return list;
  }

  function getEffectiveAttackRange(ch) {
    const base = (ch.id === 'jayce' && ch.jayceForm === 'hammer') ? 74 : ch.attackRange;
    let range = base
      + ((ch.qEmpowered > 0 || ch.jaxWEmpowered > 0) ? 25 : 0)
      + (ch.id === 'riven' && ch.rivenRTimer > 0 ? 28 : 0)
      + (ch.id === 'shyvana' && ch.shyDragon ? 42 : 0);
    const def = CHAMPIONS[ch.id];
    if (def && typeof def.getAttackRange === 'function') {
      const custom = def.getAttackRange(ch, range, champApi);
      if (Number.isFinite(custom)) range = custom;
    }
    return range;
  }

  function getActiveShadow(owner, kind) {
    return state.shadows.find(s => s.owner === owner && s.kind === kind && !s.swapped);
  }
  function isInFrozenDomain(c) {
    return state.frozenDomains.some(d => d.owner === c && dist(c.x, c.y, d.x, d.y) <= d.r);
  }
  function isNearJ4Flag(c) {
    return state.j4Flags.some(f => f.owner === c && dist(c.x, c.y, f.x, f.y) <= 240);
  }
  function getHealAmp(c) {
    let gw = 1.0;
    if (c.gwTimer > 0) gw = Math.min(gw, 0.50);
    if (c.igniteTimer > 0) gw = Math.min(gw, 0.55);
    const wAmp = (c.id === 'trundle' && isInFrozenDomain(c)) ? 1.25 : 1.0;
    return gw * wAmp;
  }

  // =========================================================================
  // 7. COMPUTED STATS & DAMAGE PIPELINE (CHAMPS, MINIONS & TURRETS)
  // =========================================================================
  function isUnitStealthed(u) {
    return !!(u && (u.vayneStealthTimer > 0 || u.lbStealthTimer > 0 || u.brushHidden));
  }

  function createNeutralMonster(type, camp, index, opts = {}) {
    const resolvedType = window.GameNeutralMonsters.resolveType
      ? window.GameNeutralMonsters.resolveType(type) : type;
    const spec = window.GameNeutralMonsters.types[resolvedType];
    const openA = camp.openAngle || 0;
    const total = Math.max(1, camp.types.length);
    let x = camp.x;
    let y = camp.y;
    if (opts.x !== undefined && opts.y !== undefined) {
      x = opts.x;
      y = opts.y;
    } else if (camp.boss) {
      if (index === 0) {
        x = camp.x - Math.cos(openA) * 28;
        y = camp.y - Math.sin(openA) * 20;
      } else {
        const sideA = openA + (index % 2 === 0 ? -1.15 : 1.15);
        x = camp.x + Math.cos(sideA) * 105;
        y = camp.y + Math.sin(sideA) * 82;
      }
    } else if (total > 1) {
      const a = openA + Math.PI + ((index / (total - 1)) - 0.5) * 1.9;
      const spread = (index === 0) ? 38 : (62 + (index % 2) * 16);
      x = camp.x + Math.cos(a) * spread;
      y = camp.y + Math.sin(a) * spread * 0.72;
    }
    const monster = {
      uid: nextEntityUid++, isNeutral: true, isChamp: false, isMinion: false, isTurret: false,
      id: `neutral_${resolvedType}`, monsterType: resolvedType, name: spec.name, campId: camp.id,
      x, y, homeX: x, homeY: y, campCenterX: camp.x, campCenterY: camp.y,
      homeFacing: openA, r: spec.r, maxHp: spec.hp, hp: spec.hp,
      armor: spec.armor, mr: spec.mr, ad: spec.ad, as: spec.as, range: spec.range, ms: spec.ms,
      xpReward: spec.xp, boss: !!spec.boss, bossType: spec.bossType || null,
      buffType: spec.buffType || camp.buffType || null,
      shotColor: spec.shotColor || null, shotStyle: spec.shotStyle || null,
      stompCd: spec.stompCd || 0, stompRadius: spec.stompRadius || 0, stompDmg: spec.stompDmg || 0,
      stompTimer: (spec.stompCd || 0) * 0.55,
      splitsInto: spec.splitsInto || null, splitChild: !!opts.splitChild,
      redBurnTimer: 0, redBurnTick: 0, redBurnSource: null,
      team: 'neutral', facing: openA,
      attackTarget: opts.attackTarget || null, aaCd: 0.35 + Math.random() * 0.45, aaAnim: 0, hurtFlash: 0,
      slowTimer: 0, stunTimer: 0, airborneTimer: 0, airborneZ: 0,
      silenceTimer: 0, rootTimer: 0, fearTimer: 0, fearSource: null,
      tauntTimer: 0, tauntTarget: null,
      lbQMark: null, lockeNails: null, lucianWMark: null, blitzRMark: null,
      jayceShredTimer: 0, naafiriBleed: null,
      eImmunity: 0, eMarkedTimer: 0, j4PassiveCd: 0, j4ShredTimer: 0,
      silverTimer: 0, silverStacks: 0, silverOwner: null,
      wFluxTimer: 0, wFluxOwner: null, challengedTimer: 0,
      condemnSlide: null, blitzGrab: null,
      untargetableTimer: 0, alive: true,
      aggroRange: spec.boss ? 235 : 155,
      leashRange: spec.boss ? 480 : 360
    };
    if (state.gameMode === '5v5') {
      resolveArenaCollisions(monster);
      monster.homeX = monster.x;
      monster.homeY = monster.y;
    }
    return monster;
  }

  function spawnJungleCamp(camp) {
    // Prune dead units of this camp so long matches do not accumulate stale corpses.
    state.neutralMonsters = state.neutralMonsters.filter(m => m.alive || m.campId !== camp.id);
    camp.types.forEach((type, i) => state.neutralMonsters.push(createNeutralMonster(type, camp, i)));
    state.jungleCampRespawns[camp.id] = 0;
  }

  function updateJungleMonsters(dt) {
    if (state.gameMode !== '5v5' || !window.GameJungle || !window.GameNeutralMonsters) return;
    if (!state.jungleInitialized) {
      state.neutralMonsters.length = 0;
      state.jungleCampRespawns = {};
      for (const camp of window.GameJungle.camps) spawnJungleCamp(camp);
      state.jungleInitialized = true;
    }

    // 1. Update MOBA bush stealth (any same-bush enemy, enemy ward, enemy turret, or attack reveals)
    const champs = getAllChampions();
    for (const ch of champs) {
      if (!ch) continue;
      const b = ch.alive && window.GameJungle.getBrushAt ? window.GameJungle.getBrushAt(ch.x, ch.y) : null;
      ch.brushId = b ? b.id : null;
    }
    for (const ch of champs) {
      if (!ch) continue;
      const wasHidden = !!ch.brushHidden;
      if (!ch.alive || !ch.brushId) {
        ch.brushHidden = false;
        continue;
      }
      const oppSameBush = getEnemyChampions(ch.team).some(
        opp => opp && opp.alive && opp.brushId && opp.brushId === ch.brushId
      );
      const wardReveals = state.wards.some(wd => wd && wd.team !== ch.team && dist(wd.x, wd.y, ch.x, ch.y) <= 140);
      const turretReveals = getAllTurrets().some(tur => tur && tur.alive && tur.team !== ch.team && dist(tur.x, tur.y, ch.x, ch.y) <= tur.range);
      const attackReveals = (ch.brushRevealTimer || 0) > 0;
      ch.brushHidden = !(oppSameBush || wardReveals || turretReveals || attackReveals);
      if (ch.brushHidden && !wasHidden && ch === getPlayer()) {
        addFloatText(ch.x, ch.y - 24, 'TÀNG HÌNH TRONG BỤI CỎ', '#6ee7b7', 11.5);
      }
    }

    // 2. Respawn cleared camps on schedule
    for (const camp of window.GameJungle.camps) {
      const campUnits = state.neutralMonsters.filter(m => m.campId === camp.id);
      if (campUnits.some(m => m.alive)) {
        state.jungleCampRespawns[camp.id] = 0;
      } else if (!state.jungleCampRespawns[camp.id]) {
        state.jungleCampRespawns[camp.id] = state.matchTime + camp.respawn;
      } else if (state.matchTime >= state.jungleCampRespawns[camp.id]) {
        spawnJungleCamp(camp);
      }
    }

    // 3. Neutral creep AI: aggro, stomp/ranged attacks, leash reset & regen
    for (const m of state.neutralMonsters) {
      if (!m.alive) continue;
      m.aaCd = Math.max(0, m.aaCd - dt);
      m.aaAnim = Math.max(0, m.aaAnim - dt);
      m.hurtFlash = Math.max(0, m.hurtFlash - dt);
      m.slowTimer = Math.max(0, m.slowTimer - dt);
      m.stunTimer = Math.max(0, m.stunTimer - dt);
      m.silenceTimer = Math.max(0, m.silenceTimer - dt);
      m.rootTimer = Math.max(0, m.rootTimer - dt);
      if (m.fearTimer > 0) {
        m.fearTimer = Math.max(0, m.fearTimer - dt);
        if (m.fearTimer <= 0) m.fearSource = null;
      }
      if (m.tauntTimer > 0) {
        m.tauntTimer = Math.max(0, m.tauntTimer - dt);
        if (m.tauntTimer <= 0 || !m.tauntTarget || !m.tauntTarget.alive) {
          m.tauntTimer = 0; m.tauntTarget = null;
        }
      }
      if (m.lbQMark) {
        m.lbQMark.timer -= dt;
        if (m.lbQMark.timer <= 0) m.lbQMark = null;
      }
      if (m.lockeNails) {
        m.lockeNails.timer -= dt;
        if (m.lockeNails.timer <= 0) m.lockeNails = null;
      }
      if (m.lucianWMark) {
        m.lucianWMark.timer -= dt;
        if (m.lucianWMark.timer <= 0) m.lucianWMark = null;
      }
      if (m.blitzRMark) {
        m.blitzRMark.timer -= dt;
        if (m.blitzRMark.timer <= 0) {
          const bm = m.blitzRMark;
          m.blitzRMark = null;
          if (bm.owner && bm.owner.alive) {
            dealDamage(bm.owner, m, bm.dmg, 'magic', false, false);
            state.slashFx.push({ type: 'blitzZap', x: m.x, y: m.y - 10, life: 0.24, maxLife: 0.24 });
          }
        }
        if (!m.alive) continue;
      }
      m.jayceShredTimer = Math.max(0, m.jayceShredTimer - dt);
      if (m.naafiriBleed) {
        m.naafiriBleed.timer -= dt;
        m.naafiriBleed.tickAcc -= dt;
        if (m.naafiriBleed.tickAcc <= 0 && m.naafiriBleed.owner) {
          m.naafiriBleed.tickAcc += 0.5;
          dealDamage(m.naafiriBleed.owner, m, m.naafiriBleed.tickDmg, 'phys', false, false);
          if (!m.alive) continue;
        }
        if (m.naafiriBleed.timer <= 0) m.naafiriBleed = null;
      }
      m.eImmunity = Math.max(0, m.eImmunity - dt);
      m.eMarkedTimer = Math.max(0, m.eMarkedTimer - dt);
      m.j4PassiveCd = Math.max(0, m.j4PassiveCd - dt);
      m.j4ShredTimer = Math.max(0, m.j4ShredTimer - dt);
      m.challengedTimer = Math.max(0, m.challengedTimer - dt);
      if (m.silverTimer > 0) {
        m.silverTimer -= dt;
        if (m.silverTimer <= 0) { m.silverStacks = 0; m.silverOwner = null; }
      }
      if (m.wFluxTimer > 0) {
        m.wFluxTimer -= dt;
        if (m.wFluxTimer <= 0) { m.wFluxTimer = 0; m.wFluxOwner = null; }
      }
      if (m.redBurnTimer > 0) {
        m.redBurnTimer -= dt;
        m.redBurnTick -= dt;
        if (m.redBurnTick <= 0 && m.alive) {
          m.redBurnTick = 0.5;
          const src = m.redBurnSource;
          const bDmg = 7 + 1.5 * ((src && src.level) || 1);
          dealDamage(src, m, bDmg, 'true', false, false);
          spawnParticles(m.x, m.y - 10, 3, '#fb923c', 55, 0.2, 2.2);
          if (!m.alive) continue;
        }
        if (m.redBurnTimer <= 0) m.redBurnSource = null;
      }
      if (m.stompCd > 0) m.stompTimer = Math.max(0, m.stompTimer - dt);
      if (m.condemnSlide) {
        stepCondemnSlide(m, dt);
        continue;
      }
      if (m.blitzGrab) {
        stepBlitzGrab(m, dt);
        continue;
      }
      if (m.airborneTimer > 0) {
        m.airborneTimer = Math.max(0, m.airborneTimer - dt);
        m.airborneZ = Math.sin(clamp(m.airborneTimer / 0.8, 0, 1) * Math.PI) * 34;
        continue;
      } else {
        m.airborneZ = 0;
      }
      if (m.stunTimer > 0) continue;

      const distFromHome = dist(m.x, m.y, m.homeX, m.homeY);
      if (m.tauntTimer > 0 && m.tauntTarget && m.tauntTarget.alive && m.tauntTarget.untargetableTimer <= 0) {
        m.attackTarget = m.tauntTarget;
      } else if (m.attackTarget && (!m.attackTarget.alive || isUnitStealthed(m.attackTarget)
        || distFromHome > m.leashRange
        || dist(m.x, m.y, m.attackTarget.x, m.attackTarget.y) > m.leashRange)) {
        m.attackTarget = null;
      }
      if (!m.attackTarget && distFromHome <= m.leashRange * 0.8) {
        let target = null, best = m.aggroRange;
        for (const u of getAllChampions()) {
          if (!u || !u.alive || u.untargetableTimer > 0 || isUnitStealthed(u)) continue;
          const d = dist(m.x, m.y, u.x, u.y);
          if (d < best) { best = d; target = u; }
        }
        if (!target) {
          let bestM = 110;
          for (const u of state.minions) {
            if (!u || !u.alive) continue;
            const d = dist(m.x, m.y, u.x, u.y);
            if (d < bestM) { bestM = d; target = u; }
          }
        }
        m.attackTarget = target;
      }

      if (!m.attackTarget) {
        if (distFromHome > 10) {
          const backAng = Math.atan2(m.homeY - m.y, m.homeX - m.x);
          m.facing = backAng;
          const step = Math.min(distFromHome, Math.max(95, m.ms * 1.15) * dt);
          m.x += Math.cos(backAng) * step;
          m.y += Math.sin(backAng) * step;
        } else {
          m.facing = m.homeFacing;
        }
        if (m.hp < m.maxHp) {
          m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.16 * dt);
        }
        continue;
      }

      const t = m.attackTarget;
      const d = dist(m.x, m.y, t.x, t.y);
      const range = m.range + t.r;
      m.facing = Math.atan2(t.y - m.y, t.x - m.x);

      // Iconic AoE War Stomp / Thunder Clap / Roshan Slam
      if (m.stompCd > 0 && m.stompTimer <= 0 && d <= m.stompRadius * 0.85) {
        m.stompTimer = m.stompCd;
        m.aaAnim = 0.24;
        const stompCol = m.bossType === 'roshan' ? '#fbbf24' : (m.monsterType === 'hellbear_smasher' ? '#f97316' : '#eab308');
        state.slashFx.push({ type: 'neutralStomp', x: m.x, y: m.y, r: m.stompRadius, color: stompCol, life: 0.42, maxLife: 0.42 });
        spawnParticles(m.x, m.y, m.boss ? 22 : 12, stompCol, m.boss ? 165 : 120, 0.36, 3.6);
        for (const u of [...getAllChampions(), ...state.minions]) {
          if (!u || !u.alive || u.team === 'neutral' || u.untargetableTimer > 0) continue;
          if (dist(m.x, m.y, u.x, u.y) <= m.stompRadius + u.r) {
            dealDamage(m, u, m.stompDmg, 'magic', false, false);
            u.slowTimer = Math.max(u.slowTimer || 0, 0.65);
          }
        }
        continue;
      }

      if (d <= range) {
        if (m.aaCd <= 0) {
          m.aaCd = 1 / Math.max(0.3, m.as);
          m.aaAnim = 0.24;
          if (m.range >= 100) {
            state.slashFx.push({
              type: 'neutralShot',
              sx: m.x, sy: m.y - 18,
              ex: t.x, ey: t.y - 14,
              color: m.shotColor || '#f97316',
              style: m.shotStyle || 'orb',
              life: 0.24, maxLife: 0.24
            });
            spawnParticles(t.x, t.y - 12, 6, m.shotColor || '#f97316', 95, 0.24, 2.8);
          }
          dealDamage(m, t, m.ad, 'phys', false, false);
        }
      } else if (m.rootTimer <= 0) {
        const step = Math.min(d - range, m.ms * (m.slowTimer > 0 ? 0.55 : 1) * dt);
        m.x += Math.cos(m.facing) * step;
        m.y += Math.sin(m.facing) * step;
        resolveArenaCollisions(m);
      }
    }
  }

  function handleNeutralMonsterDeath(killer, monster) {
    monster.alive = false;
    monster.hp = 0;
    monster.attackTarget = null;
    if (killer && killer.isChamp && killer.alive) {
      grantXp(killer, monster.xpReward, false);
      killer.specialStat++;
      addFloatText(killer.x, killer.y - 22, `+${monster.xpReward} XP · ${monster.name}`, '#a7f3d0', 11.5);
    }
    spawnParticles(monster.x, monster.y - 8, monster.boss ? 34 : 14, monster.boss ? '#fb923c' : '#a3b18a', monster.boss ? 190 : 115, 0.46, 4.2);

    // Mud Golem splits into 2 Shard Golems (authentic Dota 2 mechanic)
    if (monster.splitsInto && !monster.splitChild) {
      const camp = window.GameJungle && window.GameJungle.camps.find(c => c.id === monster.campId);
      if (camp) {
        for (const side of [-1, 1]) {
          state.neutralMonsters.push(createNeutralMonster(monster.splitsInto, camp, 0, {
            x: monster.x + side * 26,
            y: monster.y + side * 10,
            splitChild: true,
            attackTarget: (killer && killer.alive && killer.team !== 'neutral') ? killer : null
          }));
        }
        spawnParticles(monster.x, monster.y - 6, 16, '#d97706', 120, 0.36, 3.4);
      }
    }

    // Blue & Red Buff camp rewards
    if (monster.buffType === 'blue' && killer && killer.isChamp && killer.alive) {
      killer.blueBuffTimer = 90;
      if (killer.maxMana > 0) killer.mana = Math.min(killer.maxMana, killer.mana + killer.maxMana * 0.30);
      if (killer.id === 'zed' || killer.id === 'leesin') killer.energy = Math.min(killer.maxEnergy, killer.energy + killer.maxEnergy * 0.30);
      spawnParticles(killer.x, killer.y - 14, 22, '#38bdf8', 145, 0.45, 3.8);
      addFloatText(killer.x, killer.y - 36, 'BÙA XANH! (+Hồi Năng Lượng & Hồi Chiêu · 90s)', '#38bdf8', 13, true);
    } else if (monster.buffType === 'red' && killer && killer.isChamp && killer.alive) {
      killer.redBuffTimer = 90;
      healChampion(killer, killer.maxHp * 0.20, true);
      spawnParticles(killer.x, killer.y - 14, 22, '#ef4444', 145, 0.45, 3.8);
      addFloatText(killer.x, killer.y - 36, 'BÙA ĐỎ! (+Hồi Máu & Thiêu Đốt/Làm Chậm · 90s)', '#f87171', 13, true);
    }

    // Dragon Pit & Roshan Pit boss kill rewards (team-wide in 5v5!)
    if (monster.bossType === 'dragon' && killer && killer.isChamp && killer.alive) {
      const teamLabel = killer.team === 'blue' ? 'ĐỘI XANH' : 'ĐỘI ĐỎ';
      for (const ally of getTeamChampions(killer.team)) {
        if (!ally || !ally.alive) continue;
        healChampion(ally, ally.maxHp * 0.35, ally === getPlayer());
        ally.dragonBuffTimer = 90;
      }
      if (isPlayerRelated(killer) || isPlayerNearby(monster, 750)) {
        showBanner(`${teamLabel} HẠ GỤC RỒNG HẮC ÁM!`, 'Hồn Rồng: +15% Công Kích & +10% Tốc Chạy (90s)', '#fb923c', 4.0);
      }
    } else if (monster.bossType === 'roshan' && killer && killer.isChamp && killer.alive) {
      const teamLabel = killer.team === 'blue' ? 'ĐỘI XANH' : 'ĐỘI ĐỎ';
      for (const ally of getTeamChampions(killer.team)) {
        if (!ally || !ally.alive) continue;
        ally.hp = ally.maxHp;
        if (ally.maxMana > 0) ally.mana = ally.maxMana;
        const aegisShield = 350 + 25 * ally.level;
        ally.shield = Math.max(ally.shield, aegisShield);
        ally.shieldTimer = Math.max(ally.shieldTimer || 0, 12.0);
        ally.roshanBuffTimer = 120;
      }
      if (isPlayerRelated(killer) || isPlayerNearby(monster, 750)) {
        showBanner(`${teamLabel} HẠ GỤC ROSHAN!`, 'Khiên Bất Tử Aegis: Hồi phục & Giáp Ảo Khổng Lồ!', '#fde047', 4.2);
      }
    }
  }

  function getEffectiveStats(c) {
    if (!c.isChamp) {
      let arm = c.armor;
      if (c.j4ShredTimer > 0) arm *= 0.78;
      return { ad: c.ad, as: c.as, armor: arm, mr: c.mr, ms: c.ms || 0, ls: 0 };
    }
    let ad = c.baseAd;
    let as = c.baseAs;
    let armor = c.baseArmor;
    let mr = c.baseMr;
    let ms = c.baseMs;
    let ls = 0;

    if (c.id === 'masteryi' && c.yiHighlanderTimer > 0) {
      as *= 1.38;
      ms *= 1.32;
    }

    if (c.id === 'jax') {
      if (c.jaxPStacks > 0) as *= (1 + 0.07 * c.jaxPStacks);
      if (c.jaxRBuffTimer > 0) {
        armor += c.jaxRArmBonus;
        mr += c.jaxRMrBonus;
      }
    }

    if (c.id === 'jarvaniv') {
      as *= isNearJ4Flag(c) ? 1.32 : 1.16;
    }

    if (c.id === 'olaf') {
      armor += 8; mr += 8;
      const missingRatio = clamp((1 - c.hp / c.maxHp) / 0.70, 0, 1);
      const bonusAs = 0.58 * missingRatio + (c.wBuffTimer > 0 ? 0.38 : 0);
      as = c.baseAs * (1 + bonusAs);
      ls = 0.14 * missingRatio;
      if (c.rBuffTimer > 0) ad += 20 + (c.level - 1) * 2;
      if (c.rMsTimer > 0) {
        const opp = getOpponent(c);
        if (opp && opp.alive) {
          const dirToOpp = Math.atan2(opp.y - c.y, opp.x - c.x);
          if (angleDiff(c.facing, dirToOpp) < Math.PI * 0.6) ms *= 1.28;
        }
      }
    }

    if (c.id === 'trundle') {
      if (c.qAdBuffTimer > 0) ad += 18 + (c.level - 1) * 1.5;
      if (isInFrozenDomain(c)) { as *= 1.52; ms *= 1.30; }
    }
    if (c.id === 'xinzhao' && c.eAsBuffTimer > 0) as = c.baseAs * 1.45;
    if (c.id === 'katarina' && c.wSpeedTimer > 0) ms *= (1 + 0.50 * (c.wSpeedTimer / 1.25));
    if (c.id === 'leesin') {
      if (c.flurryStacks > 0) as *= 1.40;
      if (c.ironWillTimer > 0) ls += 0.22;
    }
    if (c.id === 'ezreal' && c.ezStacks > 0) {
      as *= (1 + 0.10 * c.ezStacks);
    }
    if (c.id === 'vayne') {
      const opp = getOpponent(c);
      if (opp && opp.alive && opp.untargetableTimer <= 0 && !isUnitStealthed(opp) && dist(c.x, c.y, opp.x, opp.y) <= 560) {
        const dirToOpp = Math.atan2(opp.y - c.y, opp.x - c.x);
        if (angleDiff(c.facing, dirToOpp) < Math.PI * 0.55) {
          ms *= (c.vayneRTimer > 0 ? 1.30 : 1.14);
        }
      }
      if (c.vayneRTimer > 0) ad += 25 + (c.level - 1) * 2.5;
    }
    if (c.id === 'yone' && c.yoneBody) {
      ms *= (1.12 + 0.20 * clamp(c.yoneBody.age / c.yoneBody.maxTimer, 0, 1));
    }
    if (c.id === 'riven' && c.rivenRTimer > 0) {
      ad *= 1.20;
    }
    if (c.id === 'rammus') {
      if (c.rammusWTimer > 0) {
        armor += 32 + c.baseArmor * 0.55;
        mr += 16 + c.baseMr * 0.35;
      }
      if (c.rammusETimer > 0) as *= 1.35;
      if (c.rammusQTimer > 0) {
        const qRamp = clamp(c.rammusQAge / 2.2, 0, 1);
        ms *= (1.30 + 0.65 * qRamp);
      }
      if (c.rammusWTimer > 0) ms *= 0.75;
    }
    if (c.id === 'locke' && c.lockeWTimer > 0) {
      as *= 1.45;
      ms *= (1 + 0.32 * clamp(c.lockeWTimer / 3.5, 0, 1));
    }
    if (c.id === 'shyvana') {
      armor += c.shyStacks * 1.5;
      mr += c.shyStacks * 1.5;
      if (c.shyWTimer > 0) ms *= 1.34;
    }
    if (c.id === 'blitzcrank' && c.blitzWTimer > 0) {
      as *= 1.45;
      ms *= (1 + 0.48 * clamp(c.blitzWTimer / 4.0, 0, 1));
    }
    if (c.id === 'lucian' && c.lucianWMsTimer > 0) {
      ms *= 1.30;
    }
    if (c.id === 'naafiri' && c.naafiriWTimer > 0) {
      ad *= 1.20;
      ms *= (1 + 0.25 * clamp(c.naafiriWTimer / 5.0, 0, 1));
    }
    if (c.id === 'jayce') {
      if (c.jayceForm === 'hammer') {
        armor += 10 + c.level * 2;
        mr += 10 + c.level * 2;
      }
      if (c.jaycePassMs > 0) ms *= 1.32;
      if (c.jayceGateMs > 0) ms *= (1 + 0.38 * clamp(c.jayceGateMs / 2.0, 0, 1));
      if (c.jayceWCharges > 0) as = Math.max(as, 2.35);
    }

    if (c.dragonBuffTimer > 0) {
      ad *= 1.15;
      ms *= 1.10;
    }
    if (c.adSappedTimer > 0) ad = Math.max(20, ad - 12);
    armor = Math.max(0, armor + c.stolenArmor - c.lostArmor);
    mr = Math.max(0, mr + c.stolenMr - c.lostMr);
    if (c.armorShredTimer > 0) armor *= 0.82;
    if (c.j4ShredTimer > 0) armor *= 0.78;
    if (c.jayceShredTimer > 0) {
      armor *= 0.80;
      mr *= 0.80;
    }
    if (c.ghostTimer > 0) ms *= 1.35;
    if (c.healMsTimer > 0) ms *= 1.30;
    const immuneSlow = (c.id === 'olaf' && c.rBuffTimer > 0) || (c.id === 'masteryi' && c.yiHighlanderTimer > 0);
    if (c.exhaustTimer > 0 && !immuneSlow) ms *= 0.60;
    if (c.slowTimer > 0 && !immuneSlow) ms *= 0.65;
    if (c.blitzWSlowTimer > 0 && !immuneSlow) ms *= 0.72;
    const stats = { ad, as, armor, mr, ms, ls };
    const pluginDef = CHAMPIONS[c.id];
    if (pluginDef && typeof pluginDef.modifyStats === 'function') {
      pluginDef.modifyStats(c, stats, champApi);
      stats.ad = Math.max(1, stats.ad);
      stats.as = Math.max(0.2, stats.as);
      stats.armor = Math.max(0, stats.armor);
      stats.mr = Math.max(0, stats.mr);
      stats.ms = Math.max(50, stats.ms);
      stats.ls = Math.max(0, stats.ls);
    }
    return stats;
  }

  function addFloatText(x, y, text, color, size = 15, bold = true) {
    if (isNetHost() && !state.inChampSelect) {
      pushNetEvent({ k: 't', x: roundNum(x), y: roundNum(y), t: text, c: color, s: size, b: bold });
    }
    if (state.gameMode === '5v5' && !isNearCamera(x, y, 220)) return;
    state.floatTexts.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y - 34,
      vy: -42,
      text, color, size, bold,
      life: 0.95, maxLife: 0.95
    });
  }

  function spawnParticles(x, y, count, color, speed = 130, life = 0.45, size = 3.5) {
    if (isNetHost() && !state.inChampSelect) {
      pushNetEvent({ k: 'p', x: roundNum(x), y: roundNum(y), n: count, c: color, sp: speed, l: life, sz: size });
    }
    if (state.gameMode === '5v5' && !isNearCamera(x, y, 220)) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.85);
      state.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        color, life: life * (0.6 + Math.random() * 0.6), maxLife: life,
        size: size * (0.6 + Math.random() * 0.7)
      });
    }
  }

  function triggerShake(mag, dur = 0.14) {
    if (!isFeedbackAllowed()) return;
    if (isNetHost() && !state.inChampSelect) {
      pushNetEvent({ k: 'k', m: roundNum(mag), d: roundNum(dur) });
    }
    state.shakeMag = Math.max(state.shakeMag, mag);
    state.shakeTimer = Math.max(state.shakeTimer, dur);
  }

  function healChampion(ch, amount, showFloat = true) {
    if (!ch || !ch.alive || amount <= 0) return 0;
    const finalHeal = amount * getHealAmp(ch);
    ch.hp = Math.min(ch.maxHp, ch.hp + finalHeal);
    if (showFloat && finalHeal >= 8) {
      addFloatText(ch.x, ch.y - 10, `+${Math.round(finalHeal)}`, '#4ade80', 12);
    }
    return finalHeal;
  }

  function triggerLeeFlurry(ch) {
    ch.flurryStacks = 2;
    ch.flurryTimer = 3.5;
  }

  function addEzPassive(ch) {
    if (!ch || !ch.alive || ch.id !== 'ezreal') return;
    ch.ezStacks = Math.min(5, ch.ezStacks + 1);
    ch.ezStackTimer = 6.0;
  }

  function clearInterruptibleStates(e) {
    if (!e || !e.isChamp) return;
    e.rChannel = null; e.yiMeditate = null; e.recall = null; e.dash = null; e.eDash = null;
    e.qDash = null; e.wDash = null; e.j4EqDash = null; e.jaxQDash = null;
    e.vayneQDash = null; e.yoneQ3Dash = null; e.yoneEDash = null; e.yoneRWindup = null;
    e.rivenQDash = null; e.rivenEDash = null;
    e.rammusQTimer = 0; e.rammusQAge = 0; e.lbWDash = null;
    e.lockeEDash = null; e.lucianEDash = null; e.lucianR = null;
    e.naafiriEDash = null; e.naafiriRWindup = null; e.naafiriRDash = null; e.jayceQJump = null;
    e.ahriDash = null;
    const intPlugin = CHAMPIONS[e.id];
    if (intPlugin && typeof intPlugin.onInterrupt === 'function') intPlugin.onInterrupt(e, champApi);
  }

  function applyVayneSilverBolt(vayne, target) {
    if (!vayne || !target || !target.alive || target.isTurret) return;
    if (vayne.vayneWTarget && vayne.vayneWTarget !== target) {
      vayne.vayneWTarget.silverStacks = 0;
      vayne.vayneWTarget.silverTimer = 0;
      vayne.vayneWTarget.silverOwner = null;
    }
    vayne.vayneWTarget = target;
    target.silverOwner = vayne;
    target.silverStacks = (target.silverStacks || 0) + 1;
    target.silverTimer = 3.5;

    if (target.silverStacks >= 3) {
      target.silverStacks = 0;
      target.silverTimer = 0;
      target.silverOwner = null;
      vayne.vayneWTarget = null;
      const lm = lvlMult(vayne);
      let trueRaw = Math.max(55 * lm, 50 * lm + 0.085 * target.maxHp);
      if (target.isMinion || target.isNeutral) trueRaw = Math.min(trueRaw, 220 * lm);
      dealDamage(vayne, target, trueRaw, 'true', false, false);
      vayne.specialStat++;
      state.slashFx.push({ type: 'vayneSilverPop', x: target.x, y: target.y - 14, life: 0.34, maxLife: 0.34 });
      spawnParticles(target.x, target.y - 14, target.isChamp ? 22 : 10, '#e2e8f0', 175, 0.38, 4);
      spawnParticles(target.x, target.y - 14, target.isChamp ? 12 : 5, '#38bdf8', 150, 0.34, 3.5);
      if (target.isChamp) addFloatText(target.x, target.y - 26, 'MŨI TÊN BẠC!', '#f8fafc', 14);
      SFX.vayneSilverProc();
    }
  }

  function addRivenPassive(riven) {
    if (!riven || riven.id !== 'riven') return;
    riven.rivenPStacks = Math.min(3, riven.rivenPStacks + 1);
    riven.rivenPTimer = 6.0;
  }

  function snapBackYoneE(yone) {
    if (!yone || !yone.yoneBody) return;
    const body = yone.yoneBody;
    yone.yoneBody = null;
    yone.cds.E = yone.maxCds.E;
    yone.moveTarget = null;
    yone.attackTarget = null;
    yone.yoneQ3Dash = null;
    yone.yoneEDash = null;
    yone.yoneRWindup = null;
    yone.slowTimer = 0;
    yone.stunTimer = 0;
    yone.airborneTimer = 0;
    yone.airborneZ = 0;
    yone.untargetableTimer = Math.max(yone.untargetableTimer, 0.22);
    yone.yoneESnap = {
      sx: yone.x, sy: yone.y,
      ex: body.x, ey: body.y,
      t: 0, dur: 0.22,
      storedDmg: body.storedDmg,
      target: body.target
    };
    spawnParticles(yone.x, yone.y - 14, 14, '#c084fc', 140, 0.34, 3.6);
    SFX.yoneESnap();
  }

  function stepCondemnSlide(u, dt) {
    const cs = u.condemnSlide;
    if (!cs) return;
    const step = Math.min(cs.distLeft, cs.speed * dt);
    u.x += cs.nx * step;
    u.y += cs.ny * step;
    const preX = u.x, preY = u.y;
    resolveArenaCollisions(u, false);
    const pushedBack = (preX - u.x) * cs.nx + (preY - u.y) * cs.ny;
    if (pushedBack > 1.5) {
      u.condemnSlide = null;
      if (cs.attacker && cs.attacker.alive) {
        const atkSt = getEffectiveStats(cs.attacker);
        const bonusRaw = 95 * lvlMult(cs.attacker) + 0.75 * atkSt.ad;
        dealDamage(cs.attacker, u, bonusRaw, 'phys', u.isChamp, false);
      }
      if (u.alive) {
        if (u.isChamp && u.id === 'olaf' && u.rBuffTimer > 0) {
          addFloatText(u.x, u.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
        } else {
          u.stunTimer = Math.max(u.stunTimer, 1.5);
          if (u.isChamp) {
            clearInterruptibleStates(u);
            addFloatText(u.x, u.y - 26, 'KẾT ÁN! CHOÁNG 1.5s!', '#fde047', 14.5);
          }
        }
      }
      state.slashFx.push({ type: 'vayneWallSlam', x: u.x, y: u.y - 12, life: 0.34, maxLife: 0.34 });
      spawnParticles(u.x, u.y - 14, 24, '#f43f5e', 195, 0.45, 4.2);
      spawnParticles(u.x, u.y - 14, 14, '#fde047', 165, 0.38, 3.8);
      triggerShake(7, 0.20);
      SFX.vayneWallStun();
      return;
    }
    cs.distLeft -= step;
    if (cs.distLeft <= 0) u.condemnSlide = null;
  }

  function wouldCondemnHitWall(vayne, target) {
    const ang = Math.atan2(target.y - vayne.y, target.x - vayne.x);
    const nx = Math.cos(ang), ny = Math.sin(ang);
    const dummy = { x: target.x, y: target.y, r: target.r, isMinion: false };
    for (let s = 0; s < 8; s++) {
      dummy.x += nx * 24;
      dummy.y += ny * 24;
      const preX = dummy.x, preY = dummy.y;
      resolveArenaCollisions(dummy, false);
      if ((preX - dummy.x) * nx + (preY - dummy.y) * ny > 1.5) return true;
    }
    return false;
  }

  function detonateJaxE(c) {
    if (!c || !c.alive) return;
    const dodged = c.jaxEDodged;
    c.jaxETimer = 0;
    c.jaxEAge = 0;
    c.jaxEDodged = 0;
    const lm = lvlMult(c);
    const dmgMult = 1 + 0.20 * dodged;
    const rad = 148;
    state.slashFx.push({ type: 'jaxEStun', x: c.x, y: c.y, r: rad, life: 0.34, maxLife: 0.34 });
    spawnParticles(c.x, c.y - 14, 24, '#c084fc', 190, 0.45, 4.2);
    spawnParticles(c.x, c.y - 14, 14, '#fde047', 160, 0.38, 3.6);
    triggerShake(6, 0.18);
    SFX.jaxEStun();

    for (const e of getEnemyUnits(c.team, false)) {
      if (dist(c.x, c.y, e.x, e.y) <= rad + e.r) {
        const raw = (55 * lm + 0.04 * e.maxHp) * dmgMult;
        dealDamage(c, e, raw, 'magic', false, false);
        if (e.alive) {
          if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) {
            addFloatText(e.x, e.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
          } else {
            e.stunTimer = Math.max(e.stunTimer, 1.0);
            if (e.isChamp) {
              clearInterruptibleStates(e);
              addFloatText(e.x, e.y - 24, dodged > 0 ? `CHOÁNG (+${dodged * 20}% ST)!` : 'CHOÁNG!', '#fde047', 13.5);
            }
          }
        }
      }
    }
  }

  function triggerJaxDodge(jax) {
    jax.jaxEDodged = Math.min(5, jax.jaxEDodged + 1);
    jax.specialStat++;
    spawnParticles(jax.x, jax.y - 16, 7, '#d8b4fe', 120, 0.25, 3);
    addFloatText(jax.x, jax.y - 22, `NÉ ĐÒN! (${jax.jaxEDodged})`, '#d8b4fe', 12);
    SFX.block();
  }

  function detonateEssenceFlux(ez, target, byAbility) {
    if (!ez || !target || !target.alive) return;
    if (target.wFluxTimer <= 0 || target.wFluxOwner !== ez) return;
    target.wFluxTimer = 0;
    target.wFluxOwner = null;
    const st = getEffectiveStats(ez);
    const popRaw = 95 * lvlMult(ez) + 0.60 * st.ad;
    dealDamage(ez, target, popRaw, 'magic', false, false);
    addEzPassive(ez);
    ez.specialStat++;
    if (byAbility) {
      ez.mana = Math.min(ez.maxMana, ez.mana + 50);
      addFloatText(ez.x, ez.y - 20, '+50 NL', '#60a5fa', 11.5);
    }
    state.slashFx.push({ type: 'ezFluxPop', x: target.x, y: target.y - (target.isTurret ? 28 : 14), life: 0.30, maxLife: 0.30 });
    spawnParticles(target.x, target.y - (target.isTurret ? 28 : 14), 20, '#fde047', 170, 0.42, 4.2);
    spawnParticles(target.x, target.y - (target.isTurret ? 28 : 14), 10, '#38bdf8', 140, 0.35, 3.5);
    addFloatText(target.x, target.y - 26, 'NỔ TINH HOA!', '#fde047', 13.5);
    SFX.ezFluxPop();
  }

  function triggerXinZhaoPassive(attacker, target) {
    attacker.pStacks++;
    if (attacker.pStacks >= 3) {
      attacker.pStacks = 0;
      const st = getEffectiveStats(attacker);
      if (target && target.alive) {
        dealDamage(attacker, target, 22 * lvlMult(attacker) + 0.30 * st.ad, 'phys', false, false);
      }
      healChampion(attacker, 46 + (attacker.level - 1) * 4, true);
      attacker.specialStat++;
      spawnParticles(attacker.x, attacker.y - 14, 12, '#4ade80', 110, 0.35, 3.5);
      addFloatText(attacker.x, attacker.y - 24, 'QUYẾT ĐOÁN!', '#86efac', 12);
    }
  }

  function spawnKatDagger(owner, sx, sy, ex, ey, armTime) {
    const clamped = { x: ex, y: ey, r: 16 };
    resolveArenaCollisions(clamped, true);
    state.daggers.push({
      owner, sx, sy,
      x: clamped.x, y: clamped.y,
      armTime, maxArm: armTime,
      life: 4.0, spin: 0
    });
  }

  function triggerKatDaggerSpin(kat, dag) {
    const st = getEffectiveStats(kat);
    kat.spinAnimTimer = 0.28;
    kat.cds.E = Math.min(kat.cds.E, Math.max(0.35, kat.cds.E * 0.18));
    kat.specialStat++;
    state.slashFx.push({ type: 'katSpin', x: kat.x, y: kat.y, r: 118, life: 0.28, maxLife: 0.28 });
    spawnParticles(kat.x, kat.y - 12, 20, '#f43f5e', 175, 0.38, 4);
    SFX.daggerSpin();
    addFloatText(kat.x, kat.y - 24, 'NHẶT DAO (-82% E)', '#fda4af', 12);
    const raw = 118 * lvlMult(kat) + 0.65 * st.ad;
    const enemies = getEnemyUnits(kat.team, false);
    for (const e of enemies) {
      if (dist(kat.x, kat.y, e.x, e.y) <= 118 + e.r) {
        dealDamage(kat, e, raw, 'magic', false, false);
        spawnParticles(e.x, e.y - 10, e.isChamp ? 14 : 6, '#fb7185', 140, 0.32, 3.4);
      }
    }
  }

  function alertTurretAndMinions(attacker, victim) {
    if (!attacker || !attacker.isChamp || !victim || !victim.isChamp) return;
    for (const tur of getAllTurrets().filter(t => t.team === victim.team)) {
      if (!tur || !tur.alive || dist(attacker.x, attacker.y, tur.x, tur.y) > tur.range + attacker.r) continue;
      if (tur.target !== attacker) {
        tur.target = attacker;
        tur.heatStacks = 0;
        withFeedback(isPlayerRelated(attacker), () => SFX.turretWarn());
        if (isPlayerRelated(attacker)) addFloatText(attacker.x, attacker.y - 28, 'BỊ TRỤ BẮN!', '#ef4444', 13);
      }
    }
    for (const m of state.minions) {
      if (m.alive && m.team === victim.team && dist(m.x, m.y, attacker.x, attacker.y) <= 215) {
        m.target = attacker;
        m.aggroTimer = 2.5;
      }
    }
  }

  let dealDamageHookDepth = 0;
  function dealDamage(attacker, target, rawDmg, type = 'phys', isCrit = false, applyLifesteal = false, isMarkPop = false) {
    if (!target || !target.alive || state.roundOver) return 0;
    const outerAllowed = isFeedbackAllowed();
    const playerDealt = isPlayerRelated(attacker);
    const playerTook = isPlayerRelated(target);
    const playerInvolved = playerDealt || playerTook;
    return withFeedback(playerInvolved, () => {
      if (target.isChamp && attacker && attacker.team !== target.team) {
        const atkChamp = attacker.isChamp ? attacker : (attacker.owner && attacker.owner.isChamp ? attacker.owner : null);
        if (atkChamp) {
          target.lastDamagedByChamp = atkChamp;
          target.lastDamagedTime = state.matchTime;
        }
      }

    // Ahri's Essence Theft window is used by her plugin to decide whether a
    // champion takedown can extend Spirit Rush and grant another cast.
    if (attacker && attacker.isChamp && attacker.id === 'ahri' && target.isChamp) {
      target.ahriEssenceDamager = attacker;
      target.ahriEssenceDamageTime = state.matchTime;
    }

    if (attacker && attacker.isChamp && target.isChamp) {
      alertTurretAndMinions(attacker, target);
    }
    if (attacker && attacker.isChamp && attacker.brushId && target.team !== attacker.team) {
      attacker.brushRevealTimer = 0.65;
    }
    if (target.isNeutral && target.alive && attacker && attacker.team !== 'neutral') {
      for (const cm of state.neutralMonsters) {
        if (cm.alive && cm.campId === target.campId && dist(cm.x, cm.y, cm.homeX, cm.homeY) <= cm.leashRange) {
          if (!cm.attackTarget) cm.attackTarget = attacker;
        }
      }
    }
    if (attacker && attacker.isChamp && attacker.redBuffTimer > 0 && type === 'phys' && !target.isTurret && target.alive && !isMarkPop) {
      target.slowTimer = Math.max(target.slowTimer || 0, 1.5);
      target.redBurnTimer = 3.0;
      target.redBurnTick = Math.min(target.redBurnTick > 0 ? target.redBurnTick : 0.45, 0.45);
      target.redBurnSource = attacker;
      spawnParticles(target.x, target.y - 12, 4, '#ef4444', 65, 0.2, 2.3);
    }

    // Exhaust 35% damage reduction on non-true damage
    if (attacker && attacker.isChamp && attacker.exhaustTimer > 0 && type !== 'true') {
      rawDmg *= 0.65;
    }

    if (target.isChamp && target.id === 'xinzhao' && target.rGuardTimer > 0 && attacker && !attacker.isTurret && dist(attacker.x, attacker.y, target.x, target.y) > 178) {
      if (rawDmg >= 16) {
        target.specialStat++;
        SFX.block();
        spawnParticles(target.x, target.y - 16, 10, '#fde047', 135, 0.32, 3.6);
        addFloatText(target.x, target.y - 18, 'BÁN NGUYỆT CHẶN!', '#fde047', 12.5);
      }
      return 0;
    }

    if (target.isChamp && target.id === 'masteryi' && target.yiMeditate && type !== 'true') {
      const isTur = attacker && attacker.isTurret;
      const dr = isTur ? 0.35 : (target.yiMeditate.age <= 0.5 ? 0.85 : 0.60);
      rawDmg *= (1 - dr);
    }

    if (target.isChamp && target.id === 'jax' && target.jaxETimer > 0 && attacker && attacker.isChamp && type !== 'true') {
      rawDmg *= 0.75;
    }

    if (target.isChamp && target.id === 'yasuo' && target.flow >= 100 && target.shield <= 0 && attacker && (attacker.isChamp || attacker.isTurret)) {
      target.flow = 0;
      target.shield = 155 + (target.level - 1) * 14;
      target.shieldTimer = 2.2;
      SFX.shield();
      spawnParticles(target.x, target.y, 14, '#7ef9ff', 140, 0.4, 4);
      addFloatText(target.x, target.y - 14, 'LÁ CHẮN GIÓ!', '#7ef9ff', 13);
    }

    const tStats = getEffectiveStats(target);
    let mult = 1.0;
    if (type === 'phys') {
      let effArmor = tStats.armor;
      if (attacker && attacker.isChamp && attacker.id === 'yasuo' && attacker.rPenTimer > 0) effArmor *= 0.60;
      if (attacker && attacker.isTurret) effArmor *= 0.70;
      mult = 100 / (100 + Math.max(0, effArmor));
    } else if (type === 'magic') {
      mult = 100 / (100 + Math.max(0, tStats.mr));
    }

    if (target.isTurret && target.backdoor) mult *= 0.34;

    let finalDmg = rawDmg * mult;
    let absorbed = 0;
    if (target.shield > 0) {
      absorbed = Math.min(target.shield, finalDmg);
      target.shield -= absorbed;
      finalDmg -= absorbed;
    }

    target.hp = Math.max(0, target.hp - finalDmg);
    target.hurtFlash = 0.12;
    const totalInflicted = finalDmg + absorbed;

    if (attacker && attacker.isChamp) {
      if (target.isChamp) attacker.dmgDealt += totalInflicted;
      else if (target.isTurret) attacker.turretDmgDealt += totalInflicted;
    }

    if (target.isChamp && !isMarkPop && target.deathMark && target.deathMark.attacker === attacker) {
      target.deathMark.storedDmg += totalInflicted;
    }
    if (attacker && attacker.isChamp && attacker.id === 'yone' && attacker.yoneBody && target.isChamp && !isMarkPop) {
      attacker.yoneBody.storedDmg += totalInflicted * 0.30;
    }

    const showNum = (attacker && attacker.isChamp) || target.isChamp || (attacker && attacker.isTurret && target.isChamp);
    const shown = Math.round(totalInflicted);
    if (showNum && shown > 0) {
      let col = '#f59e0b';
      if (isMarkPop) col = '#ff2a55';
      else if (type === 'magic') col = '#a78bfa';
      else if (type === 'true') col = '#ffffff';
      else if (isCrit) col = '#ff4d2e';
      else if (target.isTurret && target.backdoor) col = '#94a3b8';
      const txt = isCrit || isMarkPop ? `${shown}!` : `${shown}`;
      addFloatText(target.x, target.y, txt, col, (isCrit || isMarkPop) ? 19 : (target.isMinion ? 12 : 14));
    }

    if (finalDmg > 0 && attacker && attacker.isChamp && !target.isTurret) {
      if (attacker.id === 'leesin' && attacker.ironWillTimer > 0) {
        healChampion(attacker, finalDmg * 0.22, true);
      } else if (applyLifesteal) {
        const aStats = getEffectiveStats(attacker);
        if (aStats.ls > 0) healChampion(attacker, finalDmg * aStats.ls, true);
      }
    }

    if (target.isChamp && target.id === 'leblanc' && target.alive && target.hp > 0 && target.hp <= target.maxHp * 0.40 && target.lbPassiveCd <= 0) {
      triggerLbMirrorImage(target);
    }
    if (target.isChamp && target.id === 'locke' && target.lockeWTimer > 0 && finalDmg > 0) {
      target.lockeWStored += finalDmg;
    }
    if (attacker && attacker.isChamp && attacker.id === 'lucian' && target.lucianWMark && target.lucianWMark.owner === attacker && target.lucianWMark.timer > 0 && totalInflicted > 0) {
      attacker.lucianWMsTimer = Math.max(attacker.lucianWMsTimer, 1.6);
    }
    if (target.isChamp && target.id === 'blitzcrank' && target.alive && target.hp > 0 && target.hp <= target.maxHp * 0.30 && target.blitzPassiveCd <= 0) {
      triggerBlitzBarrier(target);
    }
    if (target.isChamp && target.alive && target.recall && totalInflicted > 0 && attacker && attacker !== target) {
      target.recall = null;
      addFloatText(target.x, target.y - 24, 'BỊ NGẮT BIẾN VỀ!', '#fca5a5', 13);
    }

    if (dealDamageHookDepth === 0 && totalInflicted > 0) {
      dealDamageHookDepth++;
      try {
        if (attacker && attacker.isChamp) {
          const atkPlugin = CHAMPIONS[attacker.id];
          if (atkPlugin && typeof atkPlugin.onDealDamage === 'function') {
            atkPlugin.onDealDamage(attacker, target, totalInflicted, { type, isCrit, finalDmg, isMarkPop }, champApi);
          }
        }
        if (target.isChamp && target.alive) {
          const tgtPlugin = CHAMPIONS[target.id];
          if (tgtPlugin && typeof tgtPlugin.onTakeDamage === 'function') {
            tgtPlugin.onTakeDamage(target, attacker, totalInflicted, { type, isCrit, finalDmg, isMarkPop }, champApi);
          }
        }
      } finally {
        dealDamageHookDepth--;
      }
    }

    if (playerTook && attacker && attacker.team !== target.team && totalInflicted > 0 && !outerAllowed && playerHitSfxCd <= 0) {
      playerHitSfxCd = 0.09;
      if (isCrit || totalInflicted >= target.maxHp * 0.12) {
        SFX.crit();
        triggerShake(4.2, 0.14);
      } else {
        SFX.slash(totalInflicted >= target.maxHp * 0.06);
        if (attacker.isChamp || attacker.isTurret) triggerShake(2.2, 0.09);
      }
    }

    if (target.hp <= 0) {
      if (target.isTurret) handleTurretDestroyed(target.team === 'red' ? 'blue' : 'red', target);
      else if (target.isChamp) handleChampionDeath(attacker, target);
      else if (target.isNeutral) handleNeutralMonsterDeath(attacker, target);
      else if (target.isMinion) handleMinionDeath(attacker, target);
    }
    return totalInflicted;
    });
  }

  function triggerRammusThorns(rammus, attacker) {
    if (!rammus || !rammus.isChamp || rammus.id !== 'rammus' || !rammus.alive || rammus.rammusWTimer <= 0) return;
    if (!attacker || !attacker.alive || attacker.isTurret || attacker.team === rammus.team) return;
    const stats = getEffectiveStats(rammus);
    const rawThorns = (14 + rammus.level * 3 + stats.armor * 0.16) * (attacker.isMinion ? 0.75 : 1.0);
    dealDamage(rammus, attacker, rawThorns, 'magic', false, false);
    if (attacker.isChamp) {
      rammus.rammusWTimer = Math.min(rammus.rammusWTimer + 0.30, Math.max(0, 7.0 - rammus.rammusWAge));
    }
    spawnParticles(rammus.x, rammus.y - 10, 5, '#fbbf24', 95, 0.22, 2.8);
    if (attacker.isChamp) SFX.rammusThorns();
  }

  function detonateRammusQ(rammus, hitUnit) {
    if (!rammus || rammus.rammusQTimer <= 0) return;
    rammus.rammusQTimer = 0;
    rammus.rammusQAge = 0;
    const cx = hitUnit ? (rammus.x + hitUnit.x) * 0.5 : rammus.x;
    const cy = hitUnit ? (rammus.y + hitUnit.y) * 0.5 : rammus.y;
    const dmg = 65 + (rammus.level - 1) * 18 + rammus.baseArmor * 0.45;
    const enemies = getEnemyUnits(rammus.team, false);
    for (const u of enemies) {
      if (!u.alive || u.untargetableTimer > 0) continue;
      if (dist(cx, cy, u.x, u.y) <= 125 + u.r * 0.5) {
        dealDamage(rammus, u, dmg, 'magic', false, false);
        u.slowTimer = Math.max(u.slowTimer, 2.0);
        if (!(u.isChamp && u.id === 'olaf' && u.rBuffTimer > 0)) {
          clearInterruptibleStates(u);
          u.airborneTimer = Math.max(u.airborneTimer, 0.45);
        }
      }
    }
    rammus.specialStat++;
    state.slashFx.push({ type: 'rammusQHit', x: cx, y: cy, radius: 125, life: 0.36, maxLife: 0.36 });
    spawnParticles(cx, cy - 8, 20, '#f59e0b', 175, 0.38, 4.2);
    spawnParticles(cx, cy - 8, 12, '#fde047', 140, 0.30, 3.2);
    addFloatText(cx, cy - 26, 'VA CHẠM!', '#fbbf24', 15);
    triggerShake(4.5, 0.16);
    SFX.rammusQHit();
  }

  function detonateLbSigil(owner, target) {
    if (!owner || !target || !target.alive || !target.lbQMark) return 0;
    if (target.lbQMark.owner !== owner || target.lbQMark.timer <= 0) return 0;
    const popDmg = target.lbQMark.basePopDmg;
    target.lbQMark = null;
    const wasAlive = target.alive;
    const dmgDealt = dealDamage(owner, target, popDmg, 'magic', false, false, true);
    owner.specialStat++;
    state.slashFx.push({ type: 'lbQPop', x: target.x, y: target.y - 12, life: 0.34, maxLife: 0.34 });
    spawnParticles(target.x, target.y - 14, 16, '#f0abfc', 160, 0.36, 3.8);
    addFloatText(target.x, target.y - 30, 'NỔ ẤN ÁC Ý!', '#e879f9', 14.5);
    SFX.lbQPop();
    if (wasAlive && !target.alive) {
      owner.mana = Math.min(owner.maxMana, owner.mana + 45);
      owner.cds.Q *= 0.70;
      addFloatText(owner.x, owner.y - 24, '+45 NL · -30% CD Q', '#7ef9ff', 11.5);
    }
    return dmgDealt;
  }

  function triggerLbMirrorImage(lb) {
    if (!lb || !lb.isChamp || lb.id !== 'leblanc' || !lb.alive || lb.hp <= 0) return;
    if (lb.hp / lb.maxHp > 0.40 || lb.lbPassiveCd > 0) return;
    lb.lbPassiveCd = 35.0;
    lb.lbStealthTimer = 1.0;
    lb.specialStat++;
    const dir = lb.facing + (Math.random() < 0.5 ? 0.52 : -0.52);
    const clone = {
      id: 'leblanc', isChamp: false, isMinion: false, isTurret: false, isClone: true,
      owner: lb, team: lb.team, name: lb.name, level: lb.level,
      x: lb.x + Math.cos(dir) * 24, y: lb.y + Math.sin(dir) * 24, r: lb.r, facing: dir,
      hp: lb.hp, maxHp: lb.maxHp, shield: 0, xp: lb.xp,
      mana: lb.mana, maxMana: lb.maxMana,
      airborneZ: 0, airborneTimer: 0, stunTimer: 0, tauntTimer: 0, rootTimer: 0,
      untargetableTimer: 0, hurtFlash: 0, vayneStealthTimer: 0, lbStealthTimer: 0,
      life: 6.5, maxLife: 6.5, walkCycle: lb.walkCycle,
      ms: getEffectiveStats(lb).ms * 0.96, alive: true
    };
    resolveArenaCollisions(clone);
    state.lbClones.push(clone);
    spawnParticles(lb.x, lb.y - 10, 18, '#e879f9', 145, 0.42, 4.0);
    addFloatText(lb.x, lb.y - 28, 'ẢO ẢNH!', '#f0abfc', 15);
    SFX.lbMirror();
  }

  function stepBlitzGrab(u, dt) {
    const bg = u.blitzGrab;
    if (!bg) return;
    bg.t += dt;
    const p = clamp(bg.t / bg.dur, 0, 1);
    u.x = lerp(bg.sx, bg.ex, p);
    u.y = lerp(bg.sy, bg.ey, p);
    resolveArenaCollisions(u, bg.ignoreCat !== false);
    if (Math.random() < 0.75) spawnParticles(u.x, u.y - 10, 1, bg.col || '#fde047', 65, 0.22, 3.0);
    if (p >= 1) {
      u.blitzGrab = null;
      resolveArenaCollisions(u);
    }
  }

  function finishLockeW(c) {
    if (!c || c.id !== 'locke' || !c.alive) return;
    const healAmt = c.lockeWStored * 0.55;
    c.lockeWTimer = 0;
    c.lockeWAge = 0;
    c.lockeWStored = 0;
    if (healAmt > 0 && c.alive) healChampion(c, healAmt, true);
    spawnParticles(c.x, c.y - 14, 16, '#67e8f9', 130, 0.36, 3.4);
    addFloatText(c.x, c.y - 24, 'HOÀN HUYẾT!', '#67e8f9', 13);
    SFX.lockeWHeal();
  }

  function applyLockeNail(owner, target) {
    if (!owner || !target || !target.alive || target.isTurret) return 0;
    const prev = target.lockeNails && target.lockeNails.owner === owner && target.lockeNails.timer > 0 ? target.lockeNails.stacks : 0;
    const next = Math.min(3, prev + 1);
    target.lockeNails = { owner, stacks: next, timer: 5.0 };
    if (target.isChamp && next > prev) {
      addFloatText(target.x, target.y - 24, `ĐINH TẾ x${next}`, '#67e8f9', 12);
    }
    return next;
  }

  function fireLockeNail(caster, angle) {
    const stats = getEffectiveStats(caster);
    caster.facing = angle;
    state.projectiles.push({
      type: 'lockeQ', owner: caster, hitIds: new Set(),
      x: caster.x + Math.cos(angle) * 18,
      y: caster.y - 14 + Math.sin(angle) * 18,
      prevX: caster.x, prevY: caster.y - 14,
      vx: Math.cos(angle) * 880,
      vy: Math.sin(angle) * 880,
      r: 11, distLeft: 430,
      dmg: 42 * lvlMult(caster) + 0.30 * stats.ad,
      spin: angle
    });
    spawnParticles(caster.x + Math.cos(angle) * 16, caster.y - 14, 7, '#67e8f9', 95, 0.22, 2.8);
    SFX.lockeQ();
  }

  function detonateShyvanaW(c) {
    if (!c || c.id !== 'shyvana' || !c.alive) return;
    c.shyWTimer = 0;
    c.shyWAge = 0;
    const rad = c.shyDragon ? 175 : 145;
    const stats = getEffectiveStats(c);
    const dmg = 75 * lvlMult(c) + 0.55 * stats.ad;
    let hitChamp = false;
    for (const e of getEnemyUnits(c.team, false)) {
      if (!e.alive || e.untargetableTimer > 0) continue;
      if (dist(c.x, c.y, e.x, e.y) <= rad + e.r * 0.5) {
        dealDamage(c, e, dmg, 'magic', false, false);
        if (e.isChamp) hitChamp = true;
      }
    }
    if (c.shyDragon && hitChamp && c.alive) {
      const healPct = Math.min(0.14, 0.08 + Math.floor(c.shyStacks / 2) * 0.01);
      healChampion(c, c.maxHp * healPct, true);
    }
    c.specialStat++;
    state.slashFx.push({ type: 'shyWBoom', x: c.x, y: c.y, radius: rad, isDragon: c.shyDragon, life: 0.34, maxLife: 0.34 });
    spawnParticles(c.x, c.y - 10, 22, c.shyDragon ? '#f97316' : '#fb923c', 175, 0.38, 4.0);
    triggerShake(4.5, 0.14);
    SFX.shyWBoom();
  }

  function revertShyvanaDragon(c) {
    if (!c || !c.shyDragon) return;
    c.shyDragon = false;
    c.maxHp = Math.max(100, c.maxHp - c.shyDragonHpBonus);
    c.shyDragonHpBonus = 0;
    c.hp = Math.min(c.hp, c.maxHp);
    spawnParticles(c.x, c.y - 12, 16, '#fb923c', 120, 0.36, 3.6);
  }

  function detonateLucianW(owner, x, y) {
    if (!owner) return;
    const stats = getEffectiveStats(owner);
    const dmg = 68 * lvlMult(owner) + 0.40 * stats.ad;
    for (const e of getEnemyUnits(owner.team, false)) {
      if (!e.alive || e.untargetableTimer > 0) continue;
      if (dist(x, y, e.x, e.y) <= 120 + e.r * 0.5) {
        dealDamage(owner, e, dmg, 'magic', false, false);
        if (e.alive) e.lucianWMark = { owner, timer: 4.5 };
      }
    }
    state.slashFx.push({ type: 'lucianWBoom', x, y, life: 0.32, maxLife: 0.32 });
    spawnParticles(x, y - 10, 18, '#fde047', 160, 0.34, 3.6);
    SFX.lucianWBoom();
  }

  function triggerBlitzBarrier(bc) {
    if (!bc || bc.id !== 'blitzcrank' || !bc.alive || bc.hp <= 0) return;
    if (bc.hp > bc.maxHp * 0.30 || bc.blitzPassiveCd > 0) return;
    bc.blitzPassiveCd = 35.0;
    bc.shield = Math.max(bc.shield, bc.maxMana * 0.35);
    bc.shieldTimer = Math.max(bc.shieldTimer, 6.0);
    bc.specialStat++;
    spawnParticles(bc.x, bc.y - 14, 18, '#fde047', 145, 0.40, 3.8);
    addFloatText(bc.x, bc.y - 26, 'LÁ CHẮN NĂNG LƯỢNG!', '#fde047', 14.5);
    SFX.blitzShield();
  }

  function getNaafiriMaxHounds(c) {
    if (!c) return 2;
    return c.level >= 15 ? 5 : (c.level >= 12 ? 4 : (c.level >= 9 ? 3 : 2));
  }

  function spawnNaafiriHound(owner, isTemp = false) {
    if (!owner) return null;
    const ang = owner.facing + (Math.random() - 0.5) * 1.4;
    const h = {
      owner,
      team: owner.team,
      x: owner.x - Math.cos(ang) * 26,
      y: owner.y - Math.sin(ang) * 26,
      facing: owner.facing,
      r: 10,
      isTemp,
      life: isTemp ? 5.0 : 9999,
      aaCd: 0,
      target: null,
      orbitOffset: Math.random() * Math.PI * 2,
      walkCycle: 0
    };
    state.naafiriHounds.push(h);
    spawnParticles(h.x, h.y - 8, 8, isTemp ? '#f97316' : '#ef4444', 95, 0.28, 3.0);
    return h;
  }

  function commandNaafiriHounds(owner, target) {
    if (!owner || owner.id !== 'naafiri' || !target || !target.alive) return;
    for (const h of state.naafiriHounds) {
      if (h.owner === owner) h.target = target;
    }
  }

  function fireNaafiriDagger(caster, angle, isQ2) {
    const stats = getEffectiveStats(caster);
    caster.facing = angle;
    state.projectiles.push({
      type: 'naafiriQ', owner: caster, isQ2, hitIds: new Set(),
      x: caster.x + Math.cos(angle) * 18,
      y: caster.y - 14 + Math.sin(angle) * 18,
      prevX: caster.x, prevY: caster.y - 14,
      vx: Math.cos(angle) * 860, vy: Math.sin(angle) * 860,
      r: isQ2 ? 14 : 12, distLeft: 430,
      dmg: (isQ2 ? 48 : 40) * lvlMult(caster) + (isQ2 ? 0.45 : 0.35) * stats.ad,
      spin: angle
    });
    spawnParticles(caster.x + Math.cos(angle) * 16, caster.y - 14, 8, isQ2 ? '#f87171' : '#ef4444', 110, 0.24, 3.0);
    SFX.naafiriQ();
  }

  function detonateJayceQ(p, x, y) {
    const minY = state.gameMode === '1v1' ? 120 : 30;
    const maxY = state.gameMode === '1v1' ? H - 40 : H - 30;
    const cx = clamp(x, 36, W - 36);
    const cy = clamp(y, minY, maxY);
    const rad = p.boosted ? 145 : 95;
    for (const e of getEnemyUnits(p.owner.team, false)) {
      if (!e.alive || e.untargetableTimer > 0) continue;
      if (dist(cx, cy, e.x, e.y) <= rad + e.r * 0.5) {
        dealDamage(p.owner, e, p.dmg, 'phys', !!p.boosted, false);
      }
    }
    state.slashFx.push({ type: 'jayceQBoom', x: cx, y: cy, radius: rad, boosted: !!p.boosted, life: 0.36, maxLife: 0.36 });
    spawnParticles(cx, cy - 10, p.boosted ? 26 : 16, p.boosted ? '#fde047' : '#38bdf8', p.boosted ? 200 : 150, 0.36, p.boosted ? 4.4 : 3.6);
    triggerShake(p.boosted ? 6.5 : 3.5, 0.16);
    SFX.jayceQBoom();
  }

  function handleMinionDeath(killer, minion) {
    minion.alive = false;
    spawnParticles(minion.x, minion.y - 8, 10, minion.team === 'blue' ? '#38bdf8' : '#f87171', 110, 0.35, 3);

    const isMelee = minion.kind === 'melee';
    const lastHitXp = isMelee ? 60 : 35;
    const proxXp = isMelee ? 20 : 12;
    const enemyChampsNear = getEnemyChampions(minion.team).filter(
      ch => ch && ch.alive && dist(ch.x, ch.y, minion.x, minion.y) <= 390
    );

    if (killer && killer.isChamp && killer.team !== minion.team) {
      killer.cs++;
      updateExtraScores();
      if (killer === getPlayer()) {
        addFloatText(minion.x, minion.y - 12, `+1 CS · +${lastHitXp} XP`, '#e9d5ff', 11.5);
      }
      grantXp(killer, lastHitXp, false);
      // Nearby ally (e.g. Support next to ADC) shares partial XP
      for (const ally of enemyChampsNear) {
        if (ally !== killer) grantXp(ally, Math.round(proxXp * 0.9), false);
      }
      if (killer.id === 'shyvana') {
        killer.shyMinionCount++;
        if (killer.shyMinionCount >= 3) {
          killer.shyMinionCount = 0;
          killer.shyStacks++;
          addFloatText(killer.x, killer.y - 22, '+1 VẢY RỒNG', '#fb923c', 12.5);
        }
      }
    } else if (enemyChampsNear.length > 0) {
      const share = enemyChampsNear.length > 1 ? Math.round(proxXp * 0.85) : proxXp;
      for (const ec of enemyChampsNear) grantXp(ec, share, ec === getPlayer());
    }

    for (const ec of enemyChampsNear) {
      if (ec.id === 'trundle' && dist(ec.x, ec.y, minion.x, minion.y) <= 380) {
        healChampion(ec, minion.maxHp * 0.06, ec === getPlayer());
        spawnParticles(ec.x, ec.y - 12, 6, '#4ade80', 80, 0.3, 3);
      }
    }
  }

  function handleChampionDeath(killer, victim) {
    revertShyvanaDragon(victim);
    victim.alive = false;
    victim.hp = 0;

    const resp = calcRespawnBreakdown(victim.level, state.matchTime);
    victim.respawnTimer = resp.total;
    victim.lastRespawnInfo = resp;

    victim.moveTarget = null;
    victim.attackTarget = null;
    victim.attackMove = false;
    victim.standAttack = false;
    victim.dash = null;
    victim.eDash = null;
    victim.rDash = null;
    victim.qDash = null;
    victim.wDash = null;
    victim.kickSlide = null;
    victim.rWindup = null;
    victim.j4EqDash = null;
    victim.j4RJump = null;
    victim.jaxQDash = null;
    victim.jaxETimer = 0;
    victim.jaxEAge = 0;
    victim.jaxEDodged = 0;
    victim.jaxWEmpowered = 0;
    victim.jaxPStacks = 0;
    victim.jaxRBuffTimer = 0;
    victim.yiAlpha = null;
    victim.yiMeditate = null;
    victim.recall = null;
    victim.yiWujuTimer = 0;
    victim.yiHighlanderTimer = 0;
    victim.yiPStacks = 0;
    victim.yiDoubleStrikeQueue = null;
    victim.vayneQDash = null;
    victim.vayneQEmpowered = 0;
    victim.vayneStealthTimer = 0;
    victim.brushId = null;
    victim.brushHidden = false;
    victim.brushRevealTimer = 0;
    if (killer && killer.isChamp && killer.alive && killer.team !== victim.team) {
      if (victim.blueBuffTimer > 0) {
        killer.blueBuffTimer = Math.max(killer.blueBuffTimer || 0, Math.max(45, victim.blueBuffTimer));
        addFloatText(killer.x, killer.y - 42, 'ĐOẠT BÙA XANH!', '#38bdf8', 13, true);
      }
      if (victim.redBuffTimer > 0) {
        killer.redBuffTimer = Math.max(killer.redBuffTimer || 0, Math.max(45, victim.redBuffTimer));
        addFloatText(killer.x, killer.y - 56, 'ĐOẠT BÙA ĐỎ!', '#f87171', 13, true);
      }
    }
    victim.blueBuffTimer = 0;
    victim.redBuffTimer = 0;
    victim.redBurnTimer = 0;
    victim.redBurnSource = null;
    victim.vayneRTimer = 0;
    if (victim.vayneWTarget) {
      victim.vayneWTarget.silverStacks = 0;
      victim.vayneWTarget.silverTimer = 0;
      victim.vayneWTarget.silverOwner = null;
      victim.vayneWTarget = null;
    }
    victim.silverStacks = 0;
    victim.silverTimer = 0;
    victim.silverOwner = null;
    victim.condemnSlide = null;
    victim.yoneQStacks = 0;
    victim.yoneQStackTimer = 0;
    victim.yoneQ3Dash = null;
    victim.yoneEDash = null;
    victim.yoneBody = null;
    victim.yoneESnap = null;
    victim.yoneRWindup = null;
    victim.rivenPStacks = 0;
    victim.rivenPTimer = 0;
    victim.rivenQStep = 0;
    victim.rivenQWindow = 0;
    victim.rivenQSubCd = 0;
    victim.rivenQDash = null;
    victim.rivenEDash = null;
    victim.rivenRTimer = 0;
    victim.rivenR1Age = 0;
    victim.rivenR2Ready = false;
    victim.wFluxTimer = 0;
    victim.wFluxOwner = null;
    victim.ezStacks = 0;
    victim.ezStackTimer = 0;
    victim.healMsTimer = 0;
    victim.exhaustTimer = 0;
    victim.qMarkTarget = null;
    victim.qMarkTimer = 0;
    victim.wRecastTimer = 0;
    victim.eRecastTimer = 0;
    victim.ultAnim = null;
    victim.rChannel = null;
    victim.deathMark = null;
    victim.igniteTimer = 0;
    victim.airborneTimer = 0;
    victim.airborneZ = 0;
    victim.stunTimer = 0;
    victim.tauntTimer = 0;
    victim.tauntTarget = null;
    victim.rootTimer = 0;
    victim.rammusQTimer = 0;
    victim.rammusQAge = 0;
    victim.rammusWTimer = 0;
    victim.rammusWAge = 0;
    victim.rammusETimer = 0;
    victim.rammusRJump = null;
    victim.lbStealthTimer = 0;
    victim.lbWDash = null;
    victim.lbWPad = null;
    victim.lbRPad = null;
    victim.lbWPhase = 0;
    victim.lbWRecastCd = 0;
    victim.lbRRecastCd = 0;
    victim.lbQMark = null;
    victim.silenceTimer = 0;
    victim.fearTimer = 0;
    victim.fearSource = null;
    victim.blitzGrab = null;
    victim.lockeNails = null;
    victim.lucianWMark = null;
    victim.blitzRMark = null;
    victim.lockeQCharges = 0;
    victim.lockeQWindow = 0;
    victim.lockeQSubCd = 0;
    victim.lockeWTimer = 0;
    victim.lockeWAge = 0;
    victim.lockeWStored = 0;
    victim.lockeEDash = null;
    victim.shyQCharges = 0;
    victim.shyQWindow = 0;
    victim.shyQSubCd = 0;
    victim.shyQStep = 0;
    victim.shyWTimer = 0;
    victim.shyWAge = 0;
    victim.shyRJump = null;
    victim.blitzQCastLock = 0;
    victim.blitzWTimer = 0;
    victim.blitzWSlowTimer = 0;
    victim.blitzEEmpowered = 0;
    victim.lucianPassive = 0;
    victim.lucianSecondShotQueue = null;
    victim.lucianWMsTimer = 0;
    victim.lucianEDash = null;
    victim.lucianR = null;
    victim.naafiriQWindow = 0;
    victim.naafiriQSubCd = 0;
    victim.naafiriWTimer = 0;
    victim.naafiriEDash = null;
    victim.naafiriRWindup = null;
    victim.naafiriRDash = null;
    victim.naafiriRMarkWindow = 0;
    victim.naafiriRRecast = 0;
    victim.jayceForm = 'cannon';
    victim.jayceOtherCds = { Q: 0, W: 0, E: 0 };
    if (victim.id === 'jayce') victim.maxCds = { ...victim.maxCds, Q: 7.0, W: 8.5, E: 11.0 };
    victim.jaycePassMs = 0;
    victim.jayceFormProc = 0;
    victim.jayceGateMs = 0;
    victim.jayceWCharges = 0;
    victim.jayceWChargeTimer = 0;
    victim.jayceWTimer = 0;
    victim.jayceWTick = 0;
    victim.jayceQJump = null;
    victim.naafiriBleed = null;
    victim.jayceShredTimer = 0;
    victim.ahriDash = null;
    victim.ahriRUntil = 0;
    victim.ahriRCharges = 0;
    victim.ahriRRecastCd = 0;
    victim.ahriWTimer = 0;
    victim.ahriShots = [];
    const victimPlugin = CHAMPIONS[victim.id];
    if (victimPlugin && typeof victimPlugin.onDeath === 'function') {
      victimPlugin.onDeath(victim, champApi, killer);
    }
    victim.fearSource = null;
    victim.untargetableTimer = 0;
    state.naafiriHounds = state.naafiriHounds.filter(h => h.owner !== victim);
    state.lbChains = state.lbChains.filter(c => c.owner !== victim && c.target !== victim);
    state.lbClones = state.lbClones.filter(cl => cl.owner !== victim);
    if (victim.subjugate && victim.subjugate.target) {
      victim.subjugate.target.lostArmor = 0;
      victim.subjugate.target.lostMr = 0;
      victim.subjugate = null;
    }

    const killerTeam = victim.team === 'blue' ? 'red' : 'blue';
    state.scores[killerTeam]++;
    document.getElementById('score-blue').textContent = state.scores.blue;
    document.getElementById('score-red').textContent = state.scores.red;

    let killerChamp = null;
    if (killer && killer.isChamp && killer.team === killerTeam) killerChamp = killer;
    else if (killer && killer.owner && killer.owner.isChamp && killer.owner.team === killerTeam) killerChamp = killer.owner;
    else if (victim.lastDamagedByChamp && victim.lastDamagedByChamp.team === killerTeam && (state.matchTime - (victim.lastDamagedTime || -99)) <= 10) {
      killerChamp = victim.lastDamagedByChamp;
    }

    victim.deaths = (victim.deaths || 0) + 1;
    victim.lastDamagedByChamp = null;
    victim.igniteSource = null;

    const localPl = getPlayer();
    const playerDeathOrKill = (state.gameMode === '1v1') || (victim === localPl) || (killerChamp === localPl);
    if (playerDeathOrKill) {
      withFeedback(true, () => {
        triggerShake(7, 0.28);
        SFX.thunder();
      });
      spawnParticles(victim.x, victim.y, 34, victim.team === 'blue' ? '#38bdf8' : '#ef4444', 210, 0.75, 4.8);
    }

    let killXp = 180 + 35 * victim.level;
    if (killerChamp) {
      killerChamp.kills = (killerChamp.kills || 0) + 1;
      if (victim.level > killerChamp.level) {
        killXp = Math.round(killXp * (1 + 0.15 * (victim.level - killerChamp.level)));
      }
      grantXp(killerChamp, killXp, killerChamp === localPl);
    }
    // Assist XP for nearby living allies of the killer team
    const assistXp = Math.round(killXp * 0.40);
    for (const ally of getTeamChampions(killerTeam)) {
      if (!ally || !ally.alive || ally === killerChamp) continue;
      if (dist(ally.x, ally.y, victim.x, victim.y) <= 900) {
        ally.assists = (ally.assists || 0) + 1;
        grantXp(ally, assistXp, ally === localPl);
      }
    }

    const killerPlugin = killerChamp && CHAMPIONS[killerChamp.id];
    if (killerChamp && killerChamp.alive && killerPlugin && typeof killerPlugin.onTakedown === 'function') {
      killerPlugin.onTakedown(killerChamp, champApi, victim);
    }

    if (killerChamp && killerChamp.alive && killerChamp.id === 'katarina') {
      for (const k of ['Q', 'W', 'E', 'R']) killerChamp.cds[k] = Math.max(0, killerChamp.cds[k] - 15);
      addFloatText(killerChamp.x, killerChamp.y - 26, 'THAM LAM (-15s CD)!', '#fda4af', 14);
    }
    if (killerChamp && killerChamp.alive && killerChamp.id === 'masteryi') {
      for (const k of ['Q', 'W', 'E']) killerChamp.cds[k] *= 0.30;
      if (killerChamp.yiHighlanderTimer > 0) killerChamp.yiHighlanderTimer = Math.min(12.0, killerChamp.yiHighlanderTimer + 4.0);
      addFloatText(killerChamp.x, killerChamp.y - 26, 'CHIẾN BINH (-70% CD)!', '#fde047', 14);
    }
    if (killerChamp && killerChamp.alive && killerChamp.id === 'vayne' && killerChamp.vayneRTimer > 0) {
      killerChamp.vayneRTimer = Math.min(12.0, killerChamp.vayneRTimer + 4.0);
      addFloatText(killerChamp.x, killerChamp.y - 26, 'GIỜ KHẮC CUỐI (+4s)!', '#c084fc', 14);
    }
    if (killerChamp && killerChamp.alive && killerChamp.id === 'trundle' && dist(killerChamp.x, killerChamp.y, victim.x, victim.y) <= 450) {
      healChampion(killerChamp, 120, true);
    }
    if (killerChamp && killerChamp.alive && killerChamp.id === 'shyvana') {
      killerChamp.shyStacks += 3;
      addFloatText(killerChamp.x, killerChamp.y - 26, '+3 VẢY RỒNG!', '#fb923c', 14);
    }
    if (killerChamp && killerChamp.alive && killerChamp.id === 'locke') {
      killerChamp.lockeSouls++;
      killerChamp.specialStat++;
      addFloatText(killerChamp.x, killerChamp.y - 26, `+1 LINH HỒN TẾ (${killerChamp.lockeSouls})!`, '#67e8f9', 14);
    }
    if (killerChamp && killerChamp.alive && killerChamp.id === 'naafiri') {
      killerChamp.naafiriSpawnCd = Math.max(0, killerChamp.naafiriSpawnCd - 3.0);
      if (killerChamp.naafiriRMarkWindow > 0) {
        killerChamp.naafiriRRecast = 10.0;
        killerChamp.naafiriRMarkWindow = 0;
        const kSt = getEffectiveStats(killerChamp);
        const rSh = 160 + 18 * (killerChamp.level - 1) + 0.70 * kSt.ad;
        killerChamp.shield = Math.max(killerChamp.shield, rSh);
        killerChamp.shieldTimer = Math.max(killerChamp.shieldTimer, 3.0);
        addFloatText(killerChamp.x, killerChamp.y - 28, 'TÁI KÍCH HOẠT R!', '#f87171', 15);
      }
    }

    if (playerDeathOrKill) {
      const killerLabel = (killer && killer.isTurret) ? killer.name : ((killer && killer.isMinion) ? 'Lính' : (killerChamp ? killerChamp.name : 'Trụ'));
      showBanner(
        `${killerLabel.toUpperCase()} ĐÃ HẠ GỤC ${victim.name.toUpperCase()}! (+${killXp} XP)`,
        `${victim.name} hồi sinh sau ${resp.total.toFixed(1)}s (Cấp ${victim.level}: ${resp.base.toFixed(1)}s + Thời gian trận: +${resp.timeBonus.toFixed(1)}s)`,
        killerTeam === 'blue' ? '#38bdf8' : '#f87171',
        2.8
      );
    }
  }

  function showEndOverlay(winnerTeam) {
    state.roundOver = true;
    const lt = getLocalTeam();
    const playerWon = winnerTeam === lt;
    const titleEl = document.getElementById('end-title');
    titleEl.textContent = playerWon ? 'CHIẾN THẮNG!' : 'THẤT BẠI!';
    titleEl.style.color = playerWon ? '#38bdf8' : '#ef4444';
    const b = state.fighters.blue, r = state.fighters.red;
    const me = lt === 'red' ? r : b;
    const opp = lt === 'red' ? b : r;
    const myKills = lt === 'red' ? state.scores.red : state.scores.blue;
    const oppKills = lt === 'red' ? state.scores.blue : state.scores.red;
    const is5v5 = state.gameMode === '5v5';
    if (is5v5) {
      const btAll = getAllTurrets().filter(t => t && t.team === 'blue');
      const rtAll = getAllTurrets().filter(t => t && t.team === 'red');
      const bAlive = btAll.filter(t => t.alive).length;
      const rAlive = rtAll.filter(t => t.alive).length;
      const bCsTot = getTeamChampions('blue').reduce((s, c) => s + c.cs, 0);
      const rCsTot = getTeamChampions('red').reduce((s, c) => s + c.cs, 0);
      document.getElementById('end-sub').textContent = winnerTeam === 'blue'
        ? `Đội Xanh (5v5) đã phá hủy toàn bộ Trụ Đỏ sau ${formatTime(state.matchTime)}!`
        : `Đội Đỏ (5v5) đã phá hủy toàn bộ Trụ Xanh sau ${formatTime(state.matchTime)}!`;
      document.getElementById('end-stats').innerHTML = `
        <div>Tỷ số đội (Xanh / Đỏ) <span>${state.scores.blue} - ${state.scores.red}</span></div>
        <div>K / D / A của Bạn <span>${me.kills || 0} / ${me.deaths || 0} / ${me.assists || 0}</span></div>
        <div>Cấp độ của Bạn <span>Lv.${me.level} (${me.cs} CS)</span></div>
        <div>Tổng CS (Xanh / Đỏ) <span>${bCsTot} - ${rCsTot}</span></div>
        <div>Trụ còn lại (Xanh / Đỏ) <span>${bAlive}/${btAll.length} - ${rAlive}/${rtAll.length}</span></div>
        <div>ST lên Tướng (Bạn) <span>${Math.round(me.dmgDealt)}</span></div>
        <div>ST lên Trụ (Bạn) <span>${Math.round(me.turretDmgDealt)}</span></div>
        <div>Thời gian trận đấu <span>${formatTime(state.matchTime)}</span></div>
      `;
    } else {
      document.getElementById('end-sub').textContent = winnerTeam === 'blue'
        ? `Đội Xanh (${b.name} Lv.${b.level}) đã phá hủy Trụ Đỏ sau ${formatTime(state.matchTime)}!`
        : `Đội Đỏ (${r.name} Lv.${r.level}) đã phá hủy Trụ Xanh sau ${formatTime(state.matchTime)}!`;

      const blueTurret = getAlliedTurret('blue'), redTurret = getAlliedTurret('red');
      const btPct = Math.round((blueTurret.hp / blueTurret.maxHp) * 100);
      const rtPct = Math.round((redTurret.hp / redTurret.maxHp) * 100);
      document.getElementById('end-stats').innerHTML = `
        <div>Cấp độ (Bạn / Địch) <span>Lv.${me.level} - Lv.${opp.level}</span></div>
        <div>Hạ gục (Bạn / Địch) <span>${myKills} - ${oppKills}</span></div>
        <div>Lính tiêu diệt (CS) <span>${me.cs} - ${opp.cs}</span></div>
        <div>Tổng XP tích lũy <span>${Math.round(me.totalXp)} / ${Math.round(opp.totalXp)}</span></div>
        <div>ST lên Tướng (Bạn / Địch) <span>${Math.round(me.dmgDealt)} / ${Math.round(opp.dmgDealt)}</span></div>
        <div>ST lên Trụ (Bạn / Địch) <span>${Math.round(me.turretDmgDealt)} / ${Math.round(opp.turretDmgDealt)}</span></div>
        <div>Máu Trụ Xanh / Đỏ <span>${btPct}% / ${rtPct}%</span></div>
        <div>Thời gian trận đấu <span>${formatTime(state.matchTime)}</span></div>
      `;
    }
    const playAgainBtn = document.getElementById('btn-play-again');
    if (isNetClient()) {
      playAgainBtn.disabled = true;
      playAgainBtn.textContent = 'CHỜ CHỦ PHÒNG...';
    } else {
      playAgainBtn.disabled = false;
      playAgainBtn.textContent = 'ĐẤU VÁN MỚI (SPACE)';
    }
    document.getElementById('respawn-pill').style.display = 'none';
    document.getElementById('enemy-respawn-pill').style.display = 'none';
    setTimeout(() => { document.getElementById('end-overlay').style.display = 'flex'; }, 700);
  }

  function handleTurretDestroyed(winnerTeam, turret) {
    turret.alive = false;
    turret.hp = 0;
    const teamStillHasTurrets = getAllTurrets().some(t => t.team === turret.team && t.alive);
    if (teamStillHasTurrets) {
      withFeedback(isPlayerNearby(turret, 950), () => SFX.turretBoom());
      spawnParticles(turret.x, turret.y - 25, 48, turret.team === 'blue' ? '#38bdf8' : '#f87171', 230, 0.9, 5);
      showBanner(`${turret.name.toUpperCase()} ĐÃ BỊ PHÁ HỦY!`, 'Đường đã mở. Tiến đến trụ tiếp theo!', turret.team === 'red' ? '#38bdf8' : '#f87171', 2.8);
      return;
    }
    state.roundOver = true;
    state.slowMoTimer = 0.65;
    withFeedback(true, () => {
      triggerShake(14, 0.6);
      SFX.turretBoom();
    });
    spawnParticles(turret.x, turret.y - 25, 65, turret.team === 'blue' ? '#38bdf8' : '#f87171', 280, 1.1, 6);
    spawnParticles(turret.x, turret.y - 25, 35, '#fde047', 230, 0.9, 5);
    if (isNetHost()) {
      window.GameNet.send({ t: 'end', winner: winnerTeam });
    }
    showEndOverlay(winnerTeam);
  }

  // =========================================================================
  // 8. ABILITY EXECUTION (ALL 20 CHAMPIONS + DYNAMIC SUMMONER SPELLS)
  // =========================================================================
  function findCursorTarget(caster, tx, ty, maxRange, opts = {}) {
    const { enemyChamp = true, enemyMinions = true, alliedMinions = false, neutralMonsters = enemyMinions } = opts;
    let best = null, bestScore = Infinity;
    if (enemyChamp) {
      for (const opp of getEnemyChampions(caster.team)) {
        if (opp && opp.alive && opp.untargetableTimer <= 0 && !isUnitStealthed(opp) && dist(caster.x, caster.y, opp.x, opp.y) <= maxRange) {
          const sc = dist(tx, ty, opp.x, opp.y) - 10;
          if (sc < bestScore) { best = opp; bestScore = sc; }
        }
      }
    }
    for (const m of state.minions) {
      if (!m.alive) continue;
      if (m.team !== caster.team && !enemyMinions) continue;
      if (m.team === caster.team && !alliedMinions) continue;
      if (dist(caster.x, caster.y, m.x, m.y) <= maxRange) {
        const sc = dist(tx, ty, m.x, m.y);
        if (sc < bestScore) { bestScore = sc; best = m; }
      }
    }
    if (neutralMonsters && state.gameMode === '5v5') {
      for (const nm of state.neutralMonsters) {
        if (!nm.alive || nm.untargetableTimer > 0) continue;
        if (dist(caster.x, caster.y, nm.x, nm.y) <= maxRange) {
          const sc = dist(tx, ty, nm.x, nm.y);
          if (sc < bestScore) { bestScore = sc; best = nm; }
        }
      }
    }
    return best;
  }

  function swapWithShadow(caster, sh) {
    const ox = caster.x, oy = caster.y;
    spawnParticles(ox, oy, 16, sh.kind === 'R' ? '#ef4444' : '#a855f7', 130, 0.36, 4);
    caster.x = sh.x; caster.y = sh.y;
    sh.x = ox; sh.y = oy;
    sh.dashing = false;
    sh.swapped = true;
    resolveArenaCollisions(caster, true);
    caster.moveTarget = null;
    spawnParticles(caster.x, caster.y, 18, sh.kind === 'R' ? '#f87171' : '#c084fc', 150, 0.4, 4.5);
    addFloatText(caster.x, caster.y - 16, 'ĐỔI BÓNG!', sh.kind === 'R' ? '#f87171' : '#d8b4fe', 13);
    SFX.shadowSwap();
  }

  function executeTrundleChomp(attacker, target) {
    const stats = getEffectiveStats(attacker);
    attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
    attacker.aaAnim = 0.24;
    attacker.aaSwingDir *= -1;
    attacker.qEmpowered = 0;
    attacker.qAdBuffTimer = 5.0;
    if (target.isChamp) {
      target.adSappedTimer = 5.0;
      if (!(target.id === 'olaf' && target.rBuffTimer > 0) && !(target.id === 'masteryi' && target.yiHighlanderTimer > 0)) target.slowTimer = Math.max(target.slowTimer, 0.55);
      addFloatText(target.x, target.y - 20, '-12 SMCK', '#38bdf8', 11);
    }
    const raw = 34 * lvlMult(attacker) + 1.12 * stats.ad;
    dealDamage(attacker, target, raw, 'phys', false, false);
    if (target.alive && target.isChamp && target.id === 'rammus') triggerRammusThorns(target, attacker);
    state.slashFx.push({ type: 'chomp', x: target.x, y: target.y, life: 0.25, maxLife: 0.25 });
    spawnParticles(target.x, target.y - 10, 14, '#7dd3fc', 145, 0.35, 3.8);
    if (attacker.passiveCd <= 0 && !target.isTurret) {
      attacker.passiveCd = 4.0;
      attacker.specialStat++;
      healChampion(attacker, 30 + (attacker.level - 1) * 3, true);
    }
    SFX.chomp();
  }

  function executeRivenQ(caster, step, angle) {
    caster.facing = angle;
    caster.moveTarget = null;
    caster.aaCd = 0;
    addRivenPassive(caster);
    if (step === 1) {
      caster.cds.Q = caster.maxCds.Q;
      caster.rivenQStep = 1;
      caster.rivenQWindow = 4.0;
      caster.rivenQSubCd = 0.22;
    } else if (step === 2) {
      caster.rivenQStep = 2;
      caster.rivenQWindow = 4.0;
      caster.rivenQSubCd = 0.22;
    } else {
      caster.rivenQStep = 0;
      caster.rivenQWindow = 0;
      caster.rivenQSubCd = 0;
    }
    const dashDist = step === 3 ? 130 : 105;
    caster.rivenQDash = {
      step,
      sx: caster.x, sy: caster.y,
      ex: caster.x + Math.cos(angle) * dashDist,
      ey: caster.y + Math.sin(angle) * dashDist,
      angle,
      t: 0, dur: step === 3 ? 0.24 : 0.17
    };
    spawnParticles(caster.x, caster.y - 12, 10, '#4ade80', 120, 0.26, 3.2);
    SFX.rivenQ(step);
  }

  function castLbSkill(caster, slot, isMimic, tx, ty) {
    const angle = Math.atan2(ty - caster.y, tx - caster.x);
    if (slot === 'Q') {
      if (!isMimic && caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
      const tgt = findCursorTarget(caster, tx, ty, 350, { enemyChamp: true, enemyMinions: true });
      if (!tgt) {
        addFloatText(caster.x, caster.y, 'Cần mục tiêu trong tầm (350)!', '#e879f9', 11.5);
        return false;
      }
      if (!isMimic) { caster.mana -= 45; caster.cds.Q = caster.maxCds.Q; caster.lbLastSkill = 'Q'; }
      else { caster.cds.R = caster.maxCds.R; }
      caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
      state.projectiles.push({
        type: 'lbQ', owner: caster, target: tgt,
        x: caster.x + Math.cos(caster.facing) * 16,
        y: caster.y - 14 + Math.sin(caster.facing) * 16,
        prevX: caster.x, prevY: caster.y - 14,
        vx: Math.cos(caster.facing) * (isMimic ? 760 : 700),
        vy: Math.sin(caster.facing) * (isMimic ? 760 : 700),
        r: isMimic ? 12 : 9.5,
        distLeft: 900,
        dmg: (isMimic ? 95 : 68) + (caster.level - 1) * (isMimic ? 26 : 18),
        popDmg: (isMimic ? 135 : 82) + (caster.level - 1) * (isMimic ? 34 : 22),
        isMimic, spin: caster.facing
      });
      spawnParticles(caster.x, caster.y - 12, 8, isMimic ? '#f472b6' : '#c084fc', 95, 0.28, 3.2);
      SFX.lbQ();
      if (isMimic) SFX.lbR();
      return true;
    }

    if (slot === 'W') {
      if (caster.rootTimer > 0) {
        addFloatText(caster.x, caster.y - 20, 'BỊ TRÓI CHÂN!', '#e879f9', 13);
        return false;
      }
      if (!isMimic && caster.mana < 55) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
      if (!isMimic) { caster.mana -= 55; caster.cds.W = caster.maxCds.W; caster.lbLastSkill = 'W'; }
      else { caster.cds.R = caster.maxCds.R; }
      const pad = { x: caster.x, y: caster.y, life: 4.0, maxLife: 4.0 };
      if (isMimic) { caster.lbRPad = pad; caster.lbRRecastCd = 0.25; }
      else { caster.lbWPad = pad; caster.lbWRecastCd = 0.25; }
      const d = clamp(dist(caster.x, caster.y, tx, ty), 45, 245);
      caster.facing = angle;
      caster.moveTarget = null;
      caster.attackTarget = null;
      caster.standAttack = false;
      caster.lbWDash = {
        sx: caster.x, sy: caster.y,
        ex: caster.x + Math.cos(angle) * d,
        ey: caster.y + Math.sin(angle) * d,
        t: 0, dur: 0.19,
        dmg: (isMimic ? 125 : 85) + (caster.level - 1) * (isMimic ? 32 : 22),
        isMimic
      };
      SFX.lbW();
      if (isMimic) SFX.lbR();
      return true;
    }

    if (slot === 'E') {
      if (!isMimic && caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
      if (!isMimic) { caster.mana -= 50; caster.cds.E = caster.maxCds.E; caster.lbLastSkill = 'E'; }
      else { caster.cds.R = caster.maxCds.R; }
      caster.facing = angle;
      state.projectiles.push({
        type: 'lbE', owner: caster,
        sx: caster.x, sy: caster.y,
        x: caster.x + Math.cos(angle) * 16,
        y: caster.y - 12 + Math.sin(angle) * 16,
        prevX: caster.x, prevY: caster.y - 12,
        vx: Math.cos(angle) * 820,
        vy: Math.sin(angle) * 820,
        r: isMimic ? 11 : 9,
        distLeft: 375,
        dmg: (isMimic ? 80 : 56) + (caster.level - 1) * (isMimic ? 22 : 15),
        tetherDmg: (isMimic ? 135 : 92) + (caster.level - 1) * (isMimic ? 34 : 24),
        isMimic, spin: angle
      });
      spawnParticles(caster.x + Math.cos(angle) * 14, caster.y - 12, 8, isMimic ? '#f472b6' : '#c084fc', 100, 0.25, 3.0);
      SFX.lbE();
      if (isMimic) SFX.lbR();
      return true;
    }
    return false;
  }

  function castAbility(caster, slot, tx, ty) {
    if (!caster || !caster.alive || state.roundOver || state.inChampSelect) return false;
    return withFeedback(isPlayerRelated(caster), () => castAbilityInner(caster, slot, tx, ty));
  }

  function castAbilityInner(caster, slot, tx, ty) {
    if (!caster.alive || state.roundOver || state.inChampSelect) return false;
    const championPlugin = CHAMPIONS[caster.id];
    if (caster.ultAnim || caster.rDash || caster.eDash || caster.qDash || caster.wDash || caster.kickSlide || caster.rWindup || caster.j4EqDash || caster.j4RJump || caster.jaxQDash || caster.yiAlpha || caster.vayneQDash || caster.condemnSlide || caster.yoneQ3Dash || caster.yoneEDash || caster.yoneESnap || caster.yoneRWindup || caster.rivenQDash || caster.rivenEDash || caster.rammusRJump || caster.lbWDash || caster.lockeEDash || caster.shyRJump || caster.lucianEDash || caster.blitzGrab || caster.blitzQCastLock > 0 || caster.naafiriEDash || caster.naafiriRWindup || caster.naafiriRDash || caster.jayceQJump || isPluginDashing(caster)) return false;

    const opp = getOpponent(caster, tx, ty);
    const stats = getEffectiveStats(caster);
    const lm = lvlMult(caster);
    const angle = Math.atan2(ty - caster.y, tx - caster.x);
    const isSummoner = slot === 'D' || slot === 'F';

    if ((caster.airborneTimer > 0 || caster.stunTimer > 0 || caster.tauntTimer > 0 || caster.fearTimer > 0 || (caster.silenceTimer > 0 && (!isSummoner || caster.spells[slot] === 'flash'))) && !(caster.id === 'olaf' && slot === 'R')) return false;

    const isChannelSafeSpell = isSummoner && caster.spells[slot] !== 'flash';
    if (caster.id === 'lucian' && caster.lucianR && slot !== 'E' && slot !== 'R' && !isChannelSafeSpell) return false;

    const isMobilityCast = (isSummoner && caster.spells[slot] === 'flash')
      || (caster.id === 'leblanc' && (slot === 'W' || (slot === 'R' && (caster.lbRPad || caster.lbLastSkill === 'W'))))
      || (caster.id === 'rammus' && slot === 'R')
      || (caster.id === 'locke' && slot === 'E')
      || (caster.id === 'shyvana' && slot === 'R')
      || (caster.id === 'lucian' && slot === 'E')
      || (caster.id === 'naafiri' && (slot === 'E' || slot === 'R'))
      || (caster.id === 'jayce' && caster.jayceForm === 'hammer' && slot === 'Q')
      || (caster.id === 'ezreal' && slot === 'E')
      || (caster.id === 'vayne' && slot === 'Q')
      || (caster.id === 'jax' && slot === 'Q')
      || (caster.id === 'xinzhao' && slot === 'E')
      || (caster.id === 'katarina' && slot === 'E')
      || (caster.id === 'riven' && (slot === 'Q' || slot === 'E'))
      || (caster.id === 'yasuo' && slot === 'E')
      || (caster.id === 'yone' && (slot === 'R' || (slot === 'Q' && caster.yoneQStacks >= 2) || (slot === 'E' && !caster.yoneBody)))
      || (caster.id === 'leesin' && ((slot === 'Q' && caster.qMarkTarget) || (slot === 'W' && caster.wRecastTimer <= 0)))
      || (caster.id === 'masteryi' && slot === 'Q')
      || (caster.id === 'zed' && ((slot === 'W' && getActiveShadow(caster, 'W')) || slot === 'R'))
      || (caster.id === 'ahri' && slot === 'R')
      || (championPlugin && typeof championPlugin.isMobilityCast === 'function' && championPlugin.isMobilityCast(caster, slot, champApi));
    if (caster.rootTimer > 0 && isMobilityCast) {
      addFloatText(caster.x, caster.y - 20, 'BỊ TRÓI CHÂN!', '#e879f9', 13);
      return false;
    }
    if (caster.rChannel && !isChannelSafeSpell) caster.rChannel = null;
    if (caster.yiMeditate && !isChannelSafeSpell) caster.yiMeditate = null;
    if (caster.recall) caster.recall = null;

    // --- JAX E RECAST ---
    if (caster.id === 'jax' && slot === 'E' && caster.jaxETimer > 0) {
      if (caster.jaxEAge >= 0.75) { detonateJaxE(caster); return true; }
      return false;
    }

    // --- JARVAN IV R RECAST ---
    if (caster.id === 'jarvaniv' && slot === 'R') {
      const catIdx = state.cataclysms.findIndex(ct => ct.owner === caster);
      if (catIdx >= 0) {
        const cat = state.cataclysms[catIdx];
        if (cat.age >= 0.45) {
          spawnParticles(cat.x, cat.y, 26, '#d97706', 180, 0.45, 4.5);
          state.cataclysms.splice(catIdx, 1);
          addFloatText(caster.x, caster.y - 20, 'PHÁ HỦY ĐẠI ĐỊA CHẤN!', '#fde047', 12.5);
          SFX.tempest();
          return true;
        }
        return false;
      }
    }

    // --- ZED SHADOW RECASTS ---
    if (caster.id === 'zed' && slot === 'W') {
      const wSh = getActiveShadow(caster, 'W');
      if (wSh) { swapWithShadow(caster, wSh); return true; }
    }
    if (caster.id === 'zed' && slot === 'R') {
      const rSh = getActiveShadow(caster, 'R');
      if (rSh) {
        if (rSh.age >= 0.45) { swapWithShadow(caster, rSh); return true; }
        return false;
      }
    }

    // --- LEE SIN 2ND-CAST RECASTS (Q2, W2, E2) ---
    if (caster.id === 'leesin') {
      if (slot === 'Q' && caster.qMarkTarget && caster.qMarkTarget.alive && caster.qMarkTimer > 0) {
        if (caster.energy < 25) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        const tgt = caster.qMarkTarget;
        const dT = dist(caster.x, caster.y, tgt.x, tgt.y);
        if (dT > 700 || tgt.untargetableTimer > 0) {
          addFloatText(caster.x, caster.y, 'Ngoài tầm Vô Ảnh Cước!', '#fca5a5', 12);
          return false;
        }
        caster.energy -= 25;
        caster.qMarkTarget = null; caster.qMarkTimer = 0; caster.moveTarget = null;
        caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        caster.qDash = { sx: caster.x, sy: caster.y, target: tgt, t: 0, dur: clamp(dT / 1150, 0.12, 0.34) };
        triggerLeeFlurry(caster);
        spawnParticles(caster.x, caster.y - 14, 14, '#7ef9ff', 140, 0.32, 3.5);
        addFloatText(caster.x, caster.y - 22, 'VÔ ẢNH CƯỚC!', '#7ef9ff', 13);
        SFX.dash();
        return true;
      }

      if (slot === 'W' && caster.wRecastTimer > 0) {
        if (caster.energy < 25) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 25; caster.wRecastTimer = 0; caster.ironWillTimer = 4.0;
        triggerLeeFlurry(caster);
        spawnParticles(caster.x, caster.y - 14, 16, '#fb923c', 120, 0.38, 3.8);
        addFloatText(caster.x, caster.y - 20, 'KIÊN ĐỊNH (+22% HÚT MÁU)', '#fb923c', 12);
        SFX.shield();
        return true;
      }

      if (slot === 'E' && caster.eRecastTimer > 0) {
        if (caster.energy < 25) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 25; caster.eRecastTimer = 0;
        triggerLeeFlurry(caster);
        let crippledAny = false;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (e.eMarkedTimer > 0 && dist(caster.x, caster.y, e.x, e.y) <= 300) {
            e.eMarkedTimer = 0;
            if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) {
              e.slowTimer = Math.max(e.slowTimer, 2.8);
              if (e.isChamp) addFloatText(e.x, e.y - 20, 'DƯ CHẤN (-45% TỐC)!', '#facc15', 12.5);
            }
            spawnParticles(e.x, e.y - 10, 12, '#facc15', 130, 0.35, 3.5);
            crippledAny = true;
          }
        }
        state.slashFx.push({ type: 'tempestSlam', x: caster.x, y: caster.y, r: 165, isE2: true, life: 0.25, maxLife: 0.25 });
        if (!crippledAny) addFloatText(caster.x, caster.y - 18, 'DƯ CHẤN!', '#fde047', 12);
        SFX.tempest();
        return true;
      }
    }

    // --- YONE E RECAST ---
    if (caster.id === 'yone' && slot === 'E' && caster.yoneBody) {
      if (caster.yoneBody.age >= 0.45) { snapBackYoneE(caster); return true; }
      return false;
    }

    // --- RIVEN Q2/Q3 & R2 RECASTS ---
    if (caster.id === 'riven' && slot === 'Q' && caster.rivenQStep > 0 && caster.rivenQWindow > 0) {
      if (caster.rivenQSubCd > 0) return false;
      executeRivenQ(caster, caster.rivenQStep + 1, angle);
      return true;
    }
    if (caster.id === 'riven' && slot === 'R' && caster.rivenRTimer > 0 && caster.rivenR2Ready) {
      if (caster.rivenR1Age < 0.35) return false;
      caster.rivenR2Ready = false;
      addRivenPassive(caster);
      caster.facing = angle;
      const sharedHitIds = new Set();
      const baseRaw = 95 * lm + 0.65 * stats.ad;
      for (const off of [-0.24, 0, 0.24]) {
        const a = angle + off;
        state.projectiles.push({
          type: 'rivenWindSlash', owner: caster, hitIds: sharedHitIds,
          x: caster.x + Math.cos(a) * 20, y: caster.y - 12 + Math.sin(a) * 20,
          prevX: caster.x, prevY: caster.y - 12,
          vx: Math.cos(a) * 860, vy: Math.sin(a) * 860,
          r: 28, distLeft: 440, raw: baseRaw, spin: a
        });
      }
      spawnParticles(caster.x + Math.cos(angle) * 20, caster.y - 14, 20, '#4ade80', 180, 0.40, 4.0);
      addFloatText(caster.x, caster.y - 24, 'CHÉM GIÓ!', '#6ee7b7', 15);
      triggerShake(6, 0.18);
      SFX.rivenR2();
      return true;
    }

    // --- RAMMUS Q2 / W2 EARLY CANCEL ---
    if (caster.id === 'rammus' && slot === 'Q' && caster.rammusQTimer > 0) {
      if (caster.rammusQAge < 0.35) return false;
      caster.rammusQTimer = 0; caster.rammusQAge = 0;
      addFloatText(caster.x, caster.y - 20, 'HỦY LĂN!', '#fbbf24', 12);
      return true;
    }
    if (caster.id === 'rammus' && slot === 'W' && caster.rammusWTimer > 0) {
      if (caster.rammusWAge < 0.45) return false;
      caster.rammusWTimer = 0; caster.rammusWAge = 0;
      addFloatText(caster.x, caster.y - 20, 'TẮT THẾ THỦ!', '#fbbf24', 12);
      return true;
    }

    // --- LEBLANC W2 / R2 PAD RETURN RECASTS ---
    if (caster.id === 'leblanc' && slot === 'W' && caster.lbWPad) {
      if (caster.lbWRecastCd > 0) return false;
      const pad = caster.lbWPad;
      caster.lbWPad = null;
      caster.lbWRecastCd = 0;
      spawnParticles(caster.x, caster.y - 12, 16, '#c084fc', 135, 0.32, 3.6);
      caster.x = pad.x; caster.y = pad.y;
      resolveArenaCollisions(caster, true);
      caster.moveTarget = null; caster.attackTarget = null;
      caster.flashGlow = 0.22;
      spawnParticles(caster.x, caster.y - 12, 18, '#e879f9', 150, 0.36, 4.0);
      addFloatText(caster.x, caster.y - 22, 'QUAY VỀ!', '#e879f9', 13);
      SFX.lbWBack();
      return true;
    }
    if (caster.id === 'leblanc' && slot === 'R' && caster.lbRPad) {
      if (caster.lbRRecastCd > 0) return false;
      const pad = caster.lbRPad;
      caster.lbRPad = null;
      caster.lbRRecastCd = 0;
      spawnParticles(caster.x, caster.y - 12, 16, '#f472b6', 135, 0.32, 3.6);
      caster.x = pad.x; caster.y = pad.y;
      resolveArenaCollisions(caster, true);
      caster.moveTarget = null; caster.attackTarget = null;
      caster.flashGlow = 0.22;
      spawnParticles(caster.x, caster.y - 12, 18, '#fde047', 150, 0.36, 4.0);
      addFloatText(caster.x, caster.y - 22, 'QUAY VỀ!', '#f472b6', 13);
      SFX.lbWBack();
      return true;
    }

    // --- LOCKE Q2/Q3 & W2, SHYVANA W2, LUCIAN R2 RECASTS ---
    if (caster.id === 'locke' && slot === 'Q' && caster.lockeQCharges > 0 && caster.lockeQWindow > 0) {
      if (caster.lockeQSubCd > 0) return false;
      caster.lockeQCharges--;
      caster.lockeQSubCd = 0.25;
      fireLockeNail(caster, angle);
      if (caster.lockeQCharges <= 0) caster.lockeQWindow = 0;
      return true;
    }
    if (caster.id === 'locke' && slot === 'W' && caster.lockeWTimer > 0) {
      if (caster.lockeWAge < 0.8) return false;
      finishLockeW(caster);
      return true;
    }
    if (caster.id === 'shyvana' && slot === 'W' && caster.shyWTimer > 0) {
      if (caster.shyWAge < 0.8) return false;
      detonateShyvanaW(caster);
      return true;
    }
    if (caster.id === 'lucian' && slot === 'R' && caster.lucianR) {
      if (caster.lucianR.maxTimer - caster.lucianR.timer < 0.35) return false;
      caster.lucianR = null;
      addFloatText(caster.x, caster.y - 20, 'NGỪNG THANH TRỪNG!', '#bae6fd', 12);
      return true;
    }

    // --- NAAFIRI Q2 & R2 RECASTS ---
    if (caster.id === 'naafiri' && slot === 'Q' && caster.naafiriQWindow > 0) {
      if (caster.naafiriQSubCd > 0) return false;
      caster.naafiriQWindow = 0;
      fireNaafiriDagger(caster, angle, true);
      return true;
    }
    if (caster.id === 'naafiri' && slot === 'R' && caster.naafiriRRecast > 0) {
      const tgt = findCursorTarget(caster, tx, ty, 490, { enemyChamp: true, enemyMinions: true });
      if (!tgt) {
        addFloatText(caster.x, caster.y, 'Cần chọn mục tiêu trong tầm (490)!', '#fca5a5', 11.5);
        return false;
      }
      caster.naafiriRRecast = 0;
      caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
      caster.moveTarget = null; caster.attackTarget = null; caster.standAttack = false;
      const rSh = 160 + 18 * (caster.level - 1) + 0.70 * stats.ad;
      caster.shield = Math.max(caster.shield, rSh);
      caster.shieldTimer = Math.max(caster.shieldTimer, 3.0);
      caster.naafiriRWindup = { target: tgt, t: 0, dur: 0.35, isRecast: true };
      addFloatText(caster.x, caster.y - 26, 'TRUY ĐUỔI R2!', '#f87171', 15);
      SFX.naafiriR();
      return true;
    }

    if (caster.cds[slot] > 0 && !(championPlugin && typeof championPlugin.canRecast === 'function' && championPlugin.canRecast(caster, slot, champApi))) return false;

    // --- DYNAMIC SUMMONER SPELLS (D & F) ---
    if (isSummoner) {
      const spId = caster.spells[slot];
      if (spId === 'flash') {
        const d = Math.min(185, dist(caster.x, caster.y, tx, ty));
        const flashDist = d < 35 ? 165 : d;
        spawnParticles(caster.x, caster.y, 16, '#fde047', 120, 0.35, 4);
        caster.x += Math.cos(angle) * flashDist;
        caster.y += Math.sin(angle) * flashDist;
        resolveArenaCollisions(caster, true);
        caster.facing = angle;
        caster.dash = null; caster.rChannel = null; caster.yiMeditate = null;
        caster.flashGlow = 0.35;
        caster.cds[slot] = caster.maxCds[slot];
        if (caster.id === 'yasuo') caster.flow = Math.min(100, caster.flow + 18);
        spawnParticles(caster.x, caster.y, 20, '#fef08a', 155, 0.4, 4.5);
        SFX.flash();
        return true;
      }
      if (spId === 'heal') {
        caster.cds[slot] = caster.maxCds[slot];
        healChampion(caster, 145 + (caster.level - 1) * 15, true);
        caster.healMsTimer = 1.5;
        spawnParticles(caster.x, caster.y - 14, 22, '#4ade80', 145, 0.45, 4);
        addFloatText(caster.x, caster.y - 22, 'HỒI MÁU (+30% TỐC)!', '#4ade80', 13);
        SFX.heal();
        return true;
      }
      if (spId === 'barrier') {
        caster.shield = Math.max(caster.shield, 170 + (caster.level - 1) * 18);
        caster.shieldTimer = Math.max(caster.shieldTimer, 2.5);
        caster.cds[slot] = caster.maxCds[slot];
        spawnParticles(caster.x, caster.y, 18, '#fef08a', 130, 0.45, 4);
        addFloatText(caster.x, caster.y - 14, 'LÁ CHẮN!', '#fde047', 13);
        SFX.shield();
        return true;
      }
      if (spId === 'ghost') {
        caster.ghostTimer = 6.0;
        caster.cds[slot] = caster.maxCds[slot];
        spawnParticles(caster.x, caster.y, 20, '#60a5fa', 150, 0.45, 4);
        addFloatText(caster.x, caster.y - 18, 'TỐC HÀNH!', '#60a5fa', 14);
        SFX.ghost();
        return true;
      }
      if (spId === 'ignite') {
        if (!opp.alive || opp.untargetableTimer > 0 || isUnitStealthed(opp)) return false;
        if (dist(caster.x, caster.y, opp.x, opp.y) > 420) {
          addFloatText(caster.x, caster.y, 'Ngoài tầm Thiêu Đốt!', '#fca5a5', 12);
          return false;
        }
        opp.igniteTimer = 5.0;
        opp.igniteTick = 0.01;
        opp.igniteDmgTick = 16 + (caster.level - 1) * 1.8;
        opp.igniteSource = caster;
        caster.cds[slot] = caster.maxCds[slot];
        spawnParticles(opp.x, opp.y, 18, '#fb923c', 130, 0.5, 4);
        addFloatText(opp.x, opp.y - 16, 'THIÊU ĐỐT!', '#fb923c', 13);
        SFX.ignite();
        return true;
      }
      if (spId === 'exhaust') {
        if (!opp.alive || opp.untargetableTimer > 0 || isUnitStealthed(opp)) return false;
        if (dist(caster.x, caster.y, opp.x, opp.y) > 420) {
          addFloatText(caster.x, caster.y, 'Ngoài tầm Kiệt Sức!', '#fca5a5', 12);
          return false;
        }
        caster.cds[slot] = caster.maxCds[slot];
        if (opp.id === 'olaf' && opp.rBuffTimer > 0) {
          addFloatText(opp.x, opp.y - 20, 'MIỄN NHIỄM!', '#fde047', 14);
        } else {
          opp.exhaustTimer = 3.0;
          spawnParticles(opp.x, opp.y - 14, 20, '#f59e0b', 140, 0.45, 3.8);
          addFloatText(opp.x, opp.y - 20, 'KIỆT SỨC (-35% ST)!', '#fbbf24', 13.5);
        }
        SFX.exhaust();
        return true;
      }
      if (spId === 'smite') {
        const smiteRange = 440;
        let tgt = null, bestSc = Infinity;
        if (state.gameMode === '5v5') {
          for (const nm of state.neutralMonsters) {
            if (!nm.alive || nm.untargetableTimer > 0) continue;
            if (dist(caster.x, caster.y, nm.x, nm.y) <= smiteRange) {
              const sc = dist(tx, ty, nm.x, nm.y) - (nm.boss ? 36 : 24);
              if (sc < bestSc) { bestSc = sc; tgt = nm; }
            }
          }
        }
        for (const m of state.minions) {
          if (!m.alive || m.team === caster.team) continue;
          if (dist(caster.x, caster.y, m.x, m.y) <= smiteRange) {
            const sc = dist(tx, ty, m.x, m.y);
            if (sc < bestSc) { bestSc = sc; tgt = m; }
          }
        }
        if (!tgt && opp && opp.alive && opp.untargetableTimer <= 0 && !isUnitStealthed(opp) && dist(caster.x, caster.y, opp.x, opp.y) <= smiteRange) {
          tgt = opp;
        }
        if (!tgt) {
          addFloatText(caster.x, caster.y, 'Cần quái rừng, lính hoặc tướng địch trong tầm Trừng Trị (440)!', '#fde047', 11.5);
          return false;
        }
        caster.cds[slot] = caster.maxCds[slot];
        caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        if (tgt.isChamp) {
          const champDmg = 65 + (caster.level - 1) * 10;
          dealDamage(caster, tgt, champDmg, 'true', false, false);
          if (tgt.alive) {
            if (!(tgt.id === 'olaf' && tgt.rBuffTimer > 0) && !(tgt.id === 'masteryi' && tgt.yiHighlanderTimer > 0)) {
              tgt.slowTimer = Math.max(tgt.slowTimer, 1.75);
            }
          }
          caster.healSpeedTimer = Math.max(caster.healSpeedTimer || 0, 1.5);
          state.slashFx.push({ type: 'smiteStrike', x: tgt.x, y: tgt.y, isChamp: true, life: 0.42, maxLife: 0.42 });
          spawnParticles(tgt.x, tgt.y - 12, 22, '#38bdf8', 175, 0.42, 4.0);
          spawnParticles(tgt.x, tgt.y - 12, 10, '#fde047', 140, 0.34, 3.2);
          addFloatText(tgt.x, tgt.y - 24, 'TRỪNG TRỊ TÁI TÊ!', '#38bdf8', 14);
          SFX.smite();
        } else {
          const mobDmg = 450 + (caster.level - 1) * 45;
          dealDamage(caster, tgt, mobDmg, 'true', false, false);
          if (tgt.isNeutral && caster.alive) {
            healChampion(caster, 85 + caster.maxHp * 0.08, true);
          }
          state.slashFx.push({ type: 'smiteStrike', x: tgt.x, y: tgt.y, isChamp: false, life: 0.42, maxLife: 0.42 });
          spawnParticles(tgt.x, tgt.y - 12, 26, '#fbbf24', 190, 0.46, 4.2);
          spawnParticles(tgt.x, tgt.y - 12, 12, '#fef08a', 145, 0.36, 3.4);
          triggerShake(5, 0.16);
          addFloatText(tgt.x, tgt.y - 26, 'TRỪNG TRỊ!', '#fde047', 14.5);
          SFX.smite();
        }
        return true;
      }
      return false;
    }

    // Champion files may provide their complete skill logic without editing the engine.
    const pluginDef = CHAMPIONS[caster.id];
    if (!isSummoner && pluginDef && typeof pluginDef.castAbility === 'function') {
      const handled = pluginDef.castAbility(caster, slot, tx, ty, champApi);
      if (handled !== undefined && handled !== null) return !!handled;
    }

    // ======================= MASTER YI SKILLS =======================
    if (caster.id === 'masteryi') {
      if (slot === 'Q') {
        if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        const tgt = findCursorTarget(caster, tx, ty, 355, { enemyChamp: true, enemyMinions: true });
        if (!tgt) {
          addFloatText(caster.x, caster.y, 'Cần kẻ địch trong tầm Tuyệt Kỹ Alpha (355)!', '#fca5a5', 11.5);
          return false;
        }
        caster.mana -= 50;
        caster.cds.Q = caster.maxCds.Q;
        caster.moveTarget = null;
        caster.untargetableTimer = 0.65;
        const enTur = getEnemyTurret(caster.team);
        if (enTur && enTur.target === caster) enTur.target = null;

        const strikes = [tgt];
        const extras = getEnemyUnits(caster.team, false)
          .filter(u => u !== tgt && dist(tgt.x, tgt.y, u.x, u.y) <= 255)
          .sort((a, b) => dist(tgt.x, tgt.y, a.x, a.y) - dist(tgt.x, tgt.y, b.x, b.y));
        for (let i = 0; i < extras.length && strikes.length < 4; i++) strikes.push(extras[i]);
        while (strikes.length < 4) strikes.push(tgt);

        caster.yiAlpha = {
          t: 0, dur: 0.65,
          sx: caster.x, sy: caster.y,
          primary: tgt,
          lastX: tgt.x, lastY: tgt.y,
          strikes,
          slashIdx: 0
        };
        spawnParticles(caster.x, caster.y - 14, 18, '#7ef9ff', 165, 0.35, 3.6);
        addFloatText(caster.x, caster.y - 24, 'TUYỆT KỸ ALPHA!', '#7ef9ff', 14);
        SFX.yiAlpha();
        return true;
      }

      if (slot === 'W') {
        if (caster.mana < 40) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 40;
        caster.cds.W = caster.maxCds.W;
        caster.aaCd = 0;
        caster.moveTarget = null;
        caster.attackTarget = null;
        caster.yiMeditate = { timer: 3.0, age: 0, maxTimer: 3.0, stackAcc: 0 };
        spawnParticles(caster.x, caster.y - 14, 16, '#4ade80', 110, 0.42, 3.6);
        addFloatText(caster.x, caster.y - 22, 'THIỀN! (-85% ST)', '#4ade80', 13);
        SFX.yiMeditate();
        return true;
      }

      if (slot === 'E') {
        caster.cds.E = caster.maxCds.E;
        caster.yiWujuTimer = 5.0;
        spawnParticles(caster.x, caster.y - 16, 16, '#fde047', 135, 0.36, 3.6);
        addFloatText(caster.x, caster.y - 22, 'VÕ THUẬT WUJU! (+ST CHUẨN)', '#fef08a', 13);
        SFX.yiWuju();
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 80;
        caster.cds.R = caster.maxCds.R;
        caster.yiHighlanderTimer = 7.0;
        caster.slowTimer = 0;
        spawnParticles(caster.x, caster.y - 16, 28, '#fde047', 210, 0.52, 4.4);
        addFloatText(caster.x, caster.y - 28, 'CHIẾN BINH SƠN CƯỚC!', '#fde047', 16.5);
        triggerShake(5, 0.18);
        SFX.yiHighlander();
        return true;
      }
    }

    // ======================= JAX SKILLS =======================
    if (caster.id === 'jax') {
      if (slot === 'Q') {
        if (caster.mana < 55) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        const maxRange = 345;
        let tgt = null, bestSc = 82;
        for (const ec of getEnemyChampions(caster.team)) {
          if (ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec) && dist(caster.x, caster.y, ec.x, ec.y) <= maxRange) {
            const dc = dist(tx, ty, ec.x, ec.y);
            if (dc < bestSc) { bestSc = dc; tgt = ec; }
          }
        }
        for (const m of state.minions) {
          if (m.alive && dist(caster.x, caster.y, m.x, m.y) <= maxRange) {
            const dc = dist(tx, ty, m.x, m.y);
            if (dc < bestSc) { bestSc = dc; tgt = m; }
          }
        }
        if (state.gameMode === '5v5') {
          for (const nm of state.neutralMonsters) {
            if (nm.alive && nm.untargetableTimer <= 0 && dist(caster.x, caster.y, nm.x, nm.y) <= maxRange) {
              const dc = dist(tx, ty, nm.x, nm.y);
              if (dc < bestSc) { bestSc = dc; tgt = nm; }
            }
          }
        }
        for (const wd of state.wards) {
          if (wd.owner === caster && dist(caster.x, caster.y, wd.x, wd.y) <= maxRange) {
            const dc = dist(tx, ty, wd.x, wd.y);
            if (dc < bestSc) { bestSc = dc; tgt = wd; }
          }
        }

        let destX, destY, isEnemyTarget = false;
        if (tgt) {
          destX = tgt.x; destY = tgt.y;
          isEnemyTarget = Boolean(tgt.team && tgt.team !== caster.team);
        } else {
          const hopD = clamp(dist(caster.x, caster.y, tx, ty), 55, 295);
          const wp = { x: caster.x + Math.cos(angle) * hopD, y: caster.y + Math.sin(angle) * hopD, r: 16 };
          resolveArenaCollisions(wp, true);
          destX = wp.x; destY = wp.y;
          const myWards = state.wards.filter(w => w.owner === caster);
          if (myWards.length >= 2) {
            const idx = state.wards.indexOf(myWards[0]);
            if (idx >= 0) state.wards.splice(idx, 1);
          }
          state.wards.push({ owner: caster, x: destX, y: destY, life: 6.5, maxLife: 6.5 });
          addFloatText(caster.x, caster.y - 20, 'CẮM MẮT NHẢY Q!', '#fde047', 12);
        }

        caster.mana -= 55;
        caster.cds.Q = caster.maxCds.Q;
        caster.moveTarget = null;
        caster.facing = Math.atan2(destY - caster.y, destX - caster.x);
        caster.jaxQDash = {
          sx: caster.x, sy: caster.y,
          ex: destX, ey: destY,
          target: isEnemyTarget ? tgt : null,
          t: 0, dur: 0.22
        };
        spawnParticles(caster.x, caster.y - 10, 12, '#c084fc', 110, 0.28, 3.2);
        SFX.wardHop();
        return true;
      }

      if (slot === 'W') {
        if (caster.mana < 30) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 30;
        caster.cds.W = caster.maxCds.W;
        caster.jaxWEmpowered = 6.0;
        caster.aaCd = 0;
        spawnParticles(caster.x, caster.y - 18, 12, '#fde047', 105, 0.30, 3.4);
        addFloatText(caster.x, caster.y - 20, 'VẬN SỨC!', '#fde047', 12);
        SFX.jaxW();
        return true;
      }

      if (slot === 'E') {
        if (caster.mana < 55) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 55;
        caster.cds.E = caster.maxCds.E;
        caster.jaxETimer = 2.0;
        caster.jaxEAge = 0;
        caster.jaxEDodged = 0;
        spawnParticles(caster.x, caster.y - 16, 16, '#c084fc', 135, 0.36, 3.6);
        addFloatText(caster.x, caster.y - 24, 'PHẢN CÔNG! (NÉ ĐÒN)', '#d8b4fe', 13);
        SFX.jaxESpin();
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 80;
        caster.cds.R = caster.maxCds.R;
        const rad = 185;
        const rRaw = 115 * lm + 0.75 * stats.ad;
        let hitChamp = false;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (dist(caster.x, caster.y, e.x, e.y) <= rad + e.r) {
            dealDamage(caster, e, rRaw, 'magic', false, false);
            spawnParticles(e.x, e.y - 12, e.isChamp ? 18 : 7, '#c084fc', 165, 0.38, 4);
            if (e.isChamp) hitChamp = true;
          }
        }
        caster.jaxRBuffTimer = 7.0;
        caster.jaxRArmBonus = 28 + (caster.level - 1) * 3 + (hitChamp ? 12 : 0);
        caster.jaxRMrBonus = 18 + (caster.level - 1) * 2 + (hitChamp ? 8 : 0);
        state.slashFx.push({ type: 'jaxRSweep', x: caster.x, y: caster.y, r: rad, life: 0.38, maxLife: 0.38 });
        spawnParticles(caster.x, caster.y - 16, 28, '#fde047', 195, 0.50, 4.4);
        addFloatText(caster.x, caster.y - 28, `BẬC THẦY VŨ KHÍ! (+${caster.jaxRArmBonus} GIÁP)`, '#fde047', 15.5);
        triggerShake(7, 0.22);
        SFX.jaxRActive();
        return true;
      }
    }

    // ======================= JARVAN IV SKILLS =======================
    if (caster.id === 'jarvaniv') {
      if (slot === 'Q') {
        if (caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 45;
        caster.cds.Q = caster.maxCds.Q;
        caster.facing = angle;
        const range = 285;
        const ex = caster.x + Math.cos(angle) * range;
        const ey = caster.y + Math.sin(angle) * range;
        state.slashFx.push({ type: 'j4Lance', x: caster.x, y: caster.y, ex, ey, angle, life: 0.24, maxLife: 0.24 });
        SFX.j4Lance();

        const qRaw = 68 * lm + 1.10 * stats.ad;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (pointToSegDist(e.x, e.y, caster.x, caster.y, ex, ey) <= e.r + 24) {
            dealDamage(caster, e, qRaw, 'phys', false, false);
            e.j4ShredTimer = 3.5;
            spawnParticles(e.x, e.y - 12, e.isChamp ? 14 : 6, '#fde047', 145, 0.34, 3.6);
            if (e.isChamp) addFloatText(e.x, e.y - 22, '-22% GIÁP!', '#fbbf24', 11.5);
          }
        }

        let targetFlag = null;
        for (const f of state.j4Flags) {
          if (f.owner !== caster) continue;
          if (pointToSegDist(f.x, f.y, caster.x, caster.y, ex, ey) <= 58) {
            targetFlag = f;
            break;
          }
        }
        if (targetFlag) {
          caster.moveTarget = null;
          caster.j4EqDash = {
            sx: caster.x, sy: caster.y,
            ex: targetFlag.x, ey: targetFlag.y,
            t: 0, dur: 0.22,
            knocked: new Set()
          };
          addFloatText(caster.x, caster.y - 24, 'COMBO E-Q!', '#fde047', 14);
          SFX.spearCharge();
        }
        return true;
      }

      if (slot === 'W') {
        if (caster.mana < 30) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 30;
        caster.cds.W = caster.maxCds.W;
        const rad = 185;
        let hitChamp = false;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (dist(caster.x, caster.y, e.x, e.y) <= rad + e.r) {
            if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) {
              e.slowTimer = Math.max(e.slowTimer, 2.0);
              if (e.isChamp) addFloatText(e.x, e.y - 18, 'LÀM CHẬM 32%!', '#fde047', 11.5);
            }
            if (e.isChamp) hitChamp = true;
          }
        }
        const shVal = (95 + (caster.level - 1) * 10) + (hitChamp ? (45 + 0.015 * caster.maxHp) : 0);
        caster.shield = Math.max(caster.shield, shVal);
        caster.shieldTimer = Math.max(caster.shieldTimer, 3.5);
        state.slashFx.push({ type: 'j4Aegis', x: caster.x, y: caster.y, r: rad, life: 0.34, maxLife: 0.34 });
        spawnParticles(caster.x, caster.y - 14, 18, '#fde047', 145, 0.40, 3.8);
        addFloatText(caster.x, caster.y - 22, 'HOÀNG KIM GIÁP!', '#fde047', 13);
        SFX.j4Aegis();
        return true;
      }

      if (slot === 'E') {
        if (caster.mana < 55) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 55;
        caster.cds.E = caster.maxCds.E;
        caster.facing = angle;
        const throwD = clamp(dist(caster.x, caster.y, tx, ty), 40, 340);
        const dest = { x: caster.x + Math.cos(angle) * throwD, y: caster.y + Math.sin(angle) * throwD, r: 16 };
        resolveArenaCollisions(dest, true);

        for (let i = state.j4Flags.length - 1; i >= 0; i--) {
          if (state.j4Flags[i].owner === caster) state.j4Flags.splice(i, 1);
        }
        state.j4Flags.push({ owner: caster, x: dest.x, y: dest.y, life: 7.5, maxLife: 7.5, dropAnim: 0.16 });
        const eRaw = 62 * lm + 0.40 * stats.ad;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (dist(dest.x, dest.y, e.x, e.y) <= 78 + e.r) {
            dealDamage(caster, e, eRaw, 'magic', false, false);
            spawnParticles(e.x, e.y - 10, 10, '#60a5fa', 130, 0.30, 3.4);
          }
        }
        spawnParticles(dest.x, dest.y - 12, 16, '#fde047', 125, 0.36, 3.8);
        SFX.j4Flag();
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        if (!opp.alive || opp.untargetableTimer > 0 || isUnitStealthed(opp)) return false;
        if (dist(caster.x, caster.y, opp.x, opp.y) > 345) {
          addFloatText(caster.x, caster.y, 'Ngoài tầm Đại Địa Chấn (345)!', '#fca5a5', 11.5);
          return false;
        }
        caster.mana -= 80;
        caster.cds.R = caster.maxCds.R;
        caster.moveTarget = null;
        caster.facing = Math.atan2(opp.y - caster.y, opp.x - caster.x);
        caster.j4RJump = { sx: caster.x, sy: caster.y, target: opp, t: 0, dur: 0.26 };
        addFloatText(caster.x, caster.y - 28, 'DEMACIA!! ĐẠI ĐỊA CHẤN!', '#fde047', 16.5);
        spawnParticles(caster.x, caster.y - 10, 20, '#f59e0b', 160, 0.38, 4);
        SFX.spearCharge();
        return true;
      }
    }

    // ======================= EZREAL SKILLS =======================
    if (caster.id === 'ezreal') {
      if (slot === 'Q') {
        if (caster.mana < 28) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 28;
        caster.facing = angle;
        caster.cds.Q = caster.maxCds.Q;
        const raw = 42 * lm + 1.20 * stats.ad;
        state.projectiles.push({
          type: 'ezQ', owner: caster,
          x: caster.x + Math.cos(angle) * 20, y: caster.y - 14 + Math.sin(angle) * 20,
          prevX: caster.x, prevY: caster.y - 14,
          vx: Math.cos(angle) * 880, vy: Math.sin(angle) * 880,
          r: 16, distLeft: 485, raw, spin: angle
        });
        spawnParticles(caster.x + Math.cos(angle) * 18, caster.y - 14, 7, '#7ef9ff', 100, 0.22, 3);
        SFX.ezQ();
        return true;
      }

      if (slot === 'W') {
        if (caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 45;
        caster.facing = angle;
        caster.cds.W = caster.maxCds.W;
        state.projectiles.push({
          type: 'ezW', owner: caster,
          x: caster.x + Math.cos(angle) * 20, y: caster.y - 14 + Math.sin(angle) * 20,
          prevX: caster.x, prevY: caster.y - 14,
          vx: Math.cos(angle) * 720, vy: Math.sin(angle) * 720,
          r: 20, distLeft: 470, raw: 0, spin: 0
        });
        SFX.ezW();
        return true;
      }

      if (slot === 'E') {
        if (caster.mana < 70) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 70;
        caster.cds.E = caster.maxCds.E;
        const blinkDist = clamp(dist(caster.x, caster.y, tx, ty), 55, 215);
        spawnParticles(caster.x, caster.y - 14, 18, '#38bdf8', 145, 0.36, 4);
        caster.x += Math.cos(angle) * blinkDist;
        caster.y += Math.sin(angle) * blinkDist;
        resolveArenaCollisions(caster, true);
        caster.facing = angle;
        caster.moveTarget = null;
        caster.flashGlow = 0.25;
        spawnParticles(caster.x, caster.y - 14, 22, '#fde047', 160, 0.38, 4.2);
        SFX.ezShift();

        const enTur = getEnemyTurret(caster.team);
        let boltTarget = null;
        let bestFluxChampD = 345;
        for (const ec of getEnemyChampions(caster.team)) {
          if (ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec) && ec.wFluxTimer > 0 && ec.wFluxOwner === caster) {
            const dc = dist(caster.x, caster.y, ec.x, ec.y);
            if (dc <= bestFluxChampD) { bestFluxChampD = dc; boltTarget = ec; }
          }
        }
        if (!boltTarget && enTur && enTur.alive && enTur.wFluxTimer > 0 && enTur.wFluxOwner === caster && dist(caster.x, caster.y, enTur.x, enTur.y) <= 345) {
          boltTarget = enTur;
        }
        if (!boltTarget) {
          if (state.gameMode === '5v5') {
            let bestMarkD = 345;
            for (const nm of state.neutralMonsters) {
              if (nm.alive && nm.untargetableTimer <= 0 && nm.wFluxTimer > 0 && nm.wFluxOwner === caster) {
                const dn = dist(caster.x, caster.y, nm.x, nm.y);
                if (dn <= bestMarkD) { bestMarkD = dn; boltTarget = nm; }
              }
            }
          }
          if (!boltTarget) {
            let bestCD = 330;
            for (const ec of getEnemyChampions(caster.team)) {
              if (ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec)) {
                const dc = dist(caster.x, caster.y, ec.x, ec.y);
                if (dc <= bestCD) { bestCD = dc; boltTarget = ec; }
              }
            }
          }
          if (!boltTarget) {
            let bestD = 330;
            for (const m of state.minions) {
              if (m.alive && m.team !== caster.team) {
                const dm = dist(caster.x, caster.y, m.x, m.y);
                if (dm < bestD) { bestD = dm; boltTarget = m; }
              }
            }
            if (state.gameMode === '5v5') {
              for (const nm of state.neutralMonsters) {
                if (nm.alive && nm.untargetableTimer <= 0) {
                  const dn = dist(caster.x, caster.y, nm.x, nm.y);
                  if (dn < bestD) { bestD = dn; boltTarget = nm; }
                }
              }
            }
            if (!boltTarget && enTur && enTur.alive && dist(caster.x, caster.y, enTur.x, enTur.y) <= 330) {
              boltTarget = enTur;
            }
          }
        }
        if (boltTarget) {
          const bAng = Math.atan2(boltTarget.y - caster.y, boltTarget.x - caster.x);
          state.projectiles.push({
            type: 'ezBolt', owner: caster, target: boltTarget,
            x: caster.x + Math.cos(bAng) * 16, y: caster.y - 14 + Math.sin(bAng) * 16,
            prevX: caster.x, prevY: caster.y - 14,
            vx: Math.cos(bAng) * 780, vy: Math.sin(bAng) * 780,
            r: 12, distLeft: 440, raw: 80 * lm + 0.50 * stats.ad, spin: bAng
          });
        }
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 80;
        caster.cds.R = caster.maxCds.R;
        caster.facing = angle;
        caster.moveTarget = null;
        caster.attackTarget = null;
        caster.rWindup = { t: 0, dur: 0.55, angle };
        addFloatText(caster.x, caster.y - 26, 'CUNG ÁNH SÁNG!', '#fde047', 16);
        spawnParticles(caster.x, caster.y - 18, 20, '#fde047', 140, 0.52, 4);
        SFX.ezUltCharge();
        return true;
      }
    }

    // ======================= LEE SIN SKILLS =======================
    if (caster.id === 'leesin') {
      if (slot === 'Q') {
        if (caster.energy < 50) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 50;
        caster.facing = angle;
        caster.cds.Q = caster.maxCds.Q;
        triggerLeeFlurry(caster);
        const raw = 58 * lm + 0.75 * stats.ad;
        state.projectiles.push({
          type: 'sonicWave', owner: caster,
          x: caster.x + Math.cos(angle) * 20, y: caster.y + Math.sin(angle) * 20,
          prevX: caster.x, prevY: caster.y,
          vx: Math.cos(angle) * 740, vy: Math.sin(angle) * 740,
          r: 20, distLeft: 465, raw, hit: false, spin: angle
        });
        SFX.sonicWave();
        return true;
      }

      if (slot === 'W') {
        if (caster.energy < 50) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 50;
        caster.cds.W = caster.maxCds.W;
        caster.moveTarget = null;
        triggerLeeFlurry(caster);

        let destX, destY, hoppedToUnit = false;
        let bestAlly = null, bestD = 75;
        for (const m of state.minions) {
          if (m.alive && m.team === caster.team && dist(caster.x, caster.y, m.x, m.y) <= 360) {
            const dc = dist(tx, ty, m.x, m.y);
            if (dc < bestD) { bestD = dc; bestAlly = m; }
          }
        }
        for (const wd of state.wards) {
          if (wd.owner === caster && dist(caster.x, caster.y, wd.x, wd.y) <= 360) {
            const dc = dist(tx, ty, wd.x, wd.y);
            if (dc < bestD) { bestD = dc; bestAlly = wd; }
          }
        }

        if (bestAlly) {
          destX = bestAlly.x; destY = bestAlly.y; hoppedToUnit = true;
        } else {
          const hopDist = clamp(dist(caster.x, caster.y, tx, ty), 45, 275);
          const wardPos = { x: caster.x + Math.cos(angle) * hopDist, y: caster.y + Math.sin(angle) * hopDist, r: 16 };
          resolveArenaCollisions(wardPos, true);
          destX = wardPos.x; destY = wardPos.y;
          const myWards = state.wards.filter(w => w.owner === caster);
          if (myWards.length >= 2) {
            const idx = state.wards.indexOf(myWards[0]);
            if (idx >= 0) state.wards.splice(idx, 1);
          }
          state.wards.push({ owner: caster, x: destX, y: destY, life: 6.5, maxLife: 6.5 });
        }

        caster.facing = Math.atan2(destY - caster.y, destX - caster.x);
        caster.wDash = { sx: caster.x, sy: caster.y, ex: destX, ey: destY, t: 0, dur: 0.16 };
        const sh = 95 + (caster.level - 1) * 10;
        caster.shield = Math.max(caster.shield, sh);
        caster.shieldTimer = Math.max(caster.shieldTimer, 2.2);
        caster.wRecastTimer = 3.0;
        spawnParticles(destX, destY - 8, 12, '#fde047', 110, 0.35, 3.5);
        addFloatText(caster.x, caster.y - 20, hoppedToUnit ? 'HỘ THỂ!' : 'CẮM MẮT HỘ THỂ!', '#fde047', 12);
        SFX.wardHop();
        return true;
      }

      if (slot === 'E') {
        if (caster.energy < 50) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 50;
        caster.cds.E = caster.maxCds.E;
        triggerLeeFlurry(caster);
        const eRaw = 65 * lm + 0.65 * stats.ad;
        const rad = 155;
        state.slashFx.push({ type: 'tempestSlam', x: caster.x, y: caster.y, r: rad, isE2: false, life: 0.30, maxLife: 0.30 });
        spawnParticles(caster.x, caster.y, 18, '#fbbf24', 165, 0.36, 3.8);
        SFX.tempest();
        let hitAny = false;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (dist(caster.x, caster.y, e.x, e.y) <= rad + e.r) {
            dealDamage(caster, e, eRaw, 'magic', false, false);
            e.eMarkedTimer = 3.0;
            hitAny = true;
          }
        }
        if (hitAny) caster.eRecastTimer = 3.0;
        return true;
      }

      if (slot === 'R') {
        if (!opp.alive || opp.untargetableTimer > 0 || isUnitStealthed(opp)) return false;
        if (dist(caster.x, caster.y, opp.x, opp.y) > 125 + opp.r) {
          addFloatText(caster.x, caster.y, 'Cần áp sát tướng địch để Nộ Long Cước!', '#fca5a5', 11.5);
          return false;
        }
        caster.cds.R = caster.maxCds.R;
        triggerLeeFlurry(caster);
        const kickAng = Math.atan2(opp.y - caster.y, opp.x - caster.x);
        caster.facing = kickAng;
        const rRaw = 165 * lm + 1.20 * stats.ad;
        state.slashFx.push({ type: 'dragonKick', x: caster.x, y: caster.y, angle: kickAng, life: 0.34, maxLife: 0.34 });
        spawnParticles(opp.x, opp.y - 14, 28, '#f97316', 220, 0.5, 4.8);
        addFloatText(caster.x, caster.y - 26, 'HIKU!! NỘ LONG CƯỚC!', '#fb923c', 16);
        triggerShake(9, 0.26);
        SFX.leeKick();

        dealDamage(caster, opp, rRaw, 'phys', false, false);
        if (opp.alive) {
          if (opp.id === 'olaf' && opp.rBuffTimer > 0) {
            addFloatText(opp.x, opp.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
          } else {
            clearInterruptibleStates(opp);
            opp.airborneTimer = Math.max(opp.airborneTimer, 0.75);
            opp.kickSlide = {
              attacker: caster,
              vx: Math.cos(kickAng) * 580,
              vy: Math.sin(kickAng) * 580,
              distLeft: 255,
              hitMinions: new Set(),
              bonusHp: Math.max(0, opp.maxHp - 1000)
            };
          }
        }
        caster.specialStat++;
        return true;
      }
    }

    // ======================= YASUO SKILLS =======================
    if (caster.id === 'yasuo') {
      if (slot === 'Q') {
        if (caster.dash) { caster.dash.eqQueued = true; caster.cds.Q = caster.maxCds.Q; return true; }
        caster.facing = angle;
        caster.cds.Q = caster.maxCds.Q;
        const isCrit = Math.random() < caster.critChance;
        if (isCrit) caster.critsLanded++;
        const raw = (32 * lm + stats.ad) * (isCrit ? caster.critMult : 1);

        if (caster.qStacks >= 2) {
          caster.qStacks = 0; caster.qStackTimer = 0;
          state.projectiles.push({
            type: 'tornado', owner: caster, hitIds: new Set(),
            x: caster.x + Math.cos(angle) * 26, y: caster.y + Math.sin(angle) * 26,
            prevX: caster.x, prevY: caster.y,
            vx: Math.cos(angle) * 540, vy: Math.sin(angle) * 540,
            r: 34, distLeft: 470, raw, isCrit, spin: 0
          });
          SFX.tornado();
        } else {
          const range = 165;
          const ex = caster.x + Math.cos(angle) * range, ey = caster.y + Math.sin(angle) * range;
          state.slashFx.push({ type: 'thrust', x: caster.x, y: caster.y, ex, ey, angle, life: 0.2, maxLife: 0.2 });
          SFX.slash(true);
          let hitAny = false;
          for (const e of getEnemyUnits(caster.team, false)) {
            if (pointToSegDist(e.x, e.y, caster.x, caster.y, ex, ey) <= e.r + 22) {
              if (e.isChamp && e.id === 'jax' && e.jaxETimer > 0) {
                triggerJaxDodge(e);
              } else {
                dealDamage(caster, e, raw, 'phys', isCrit, false);
                spawnParticles(e.x, e.y, e.isChamp ? 12 : 6, '#7ef9ff', 140, 0.32, 3.2);
                hitAny = true;
              }
            }
          }
          if (hitAny) {
            caster.qStacks = Math.min(2, caster.qStacks + 1);
            caster.qStackTimer = 6.5;
            if (caster.qStacks === 2) addFloatText(caster.x, caster.y - 16, 'LỐC SẴN SÀNG!', '#67e8f9', 13);
          }
        }
        return true;
      }

      if (slot === 'W') {
        caster.facing = angle; caster.cds.W = caster.maxCds.W;
        const cx = caster.x + Math.cos(angle) * 42, cy = caster.y + Math.sin(angle) * 42;
        const px = -Math.sin(angle), py = Math.cos(angle), halfW = 86;
        state.windWalls.push({
          owner: caster, cx, cy, angle, px, py, halfW,
          x1: cx - px * halfW, y1: cy - py * halfW,
          x2: cx + px * halfW, y2: cy + py * halfW,
          life: 3.5, maxLife: 3.5, driftSpeed: 65
        });
        spawnParticles(cx, cy, 20, '#67e8f9', 110, 0.45, 4);
        SFX.windWall();
        return true;
      }

      if (slot === 'E') {
        if (caster.dash) return false;
        let target = null, bestSc = Infinity;
        for (const ec of getEnemyChampions(caster.team)) {
          if (ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec) && dist(caster.x, caster.y, ec.x, ec.y) <= 245 && caster.eTargetImmunity <= 0) {
            const sc = dist(tx, ty, ec.x, ec.y);
            if (sc < bestSc) { target = ec; bestSc = sc; }
          }
        }
        for (const m of state.minions) {
          if (m.alive && m.team !== caster.team && m.eImmunity <= 0 && dist(caster.x, caster.y, m.x, m.y) <= 245) {
            const sc = dist(tx, ty, m.x, m.y);
            if (sc < bestSc) { bestSc = sc; target = m; }
          }
        }
        if (state.gameMode === '5v5') {
          for (const nm of state.neutralMonsters) {
            if (nm.alive && nm.untargetableTimer <= 0 && (nm.eImmunity || 0) <= 0 && dist(caster.x, caster.y, nm.x, nm.y) <= 245) {
              const sc = dist(tx, ty, nm.x, nm.y);
              if (sc < bestSc) { bestSc = sc; target = nm; }
            }
          }
        }
        if (!target) {
          addFloatText(caster.x, caster.y, 'Cần lính, quái rừng hoặc tướng địch gần để lướt E!', '#cbd5e1', 11.5);
          return false;
        }
        const dir = Math.atan2(target.y - caster.y, target.x - caster.x);
        caster.facing = dir; caster.cds.E = caster.maxCds.E;
        if (target.isChamp) caster.eTargetImmunity = 4.2; else target.eImmunity = 4.2;
        caster.flow = Math.min(100, caster.flow + 22);
        caster.moveTarget = null;
        caster.dash = {
          target, sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(dir) * 205, ey: caster.y + Math.sin(dir) * 205,
          t: 0, dur: 0.24, hitDone: false, eqQueued: false
        };
        SFX.dash();
        return true;
      }

      if (slot === 'R') {
        let rTgt = null, bestRD = Infinity;
        for (const ec of getEnemyChampions(caster.team)) {
          if (!ec || !ec.alive || ec.airborneTimer <= 0 || ec.untargetableTimer > 0) continue;
          const dc = dist(caster.x, caster.y, ec.x, ec.y);
          if (dc <= 540) {
            const curD = dist(tx, ty, ec.x, ec.y);
            if (curD < bestRD) { bestRD = curD; rTgt = ec; }
          }
        }
        if (!rTgt) {
          const anyAir = getEnemyChampions(caster.team).some(ec => ec && ec.alive && ec.airborneTimer > 0 && ec.untargetableTimer <= 0);
          addFloatText(caster.x, caster.y, anyAir ? 'Ngoài tầm Trăn Trối!' : 'Cần tướng địch bị Hất Tung!', '#fca5a5', 12);
          return false;
        }
        caster.cds.R = caster.maxCds.R;
        caster.dash = null; caster.flow = 100; caster.qStacks = 0; caster.qStackTimer = 0; caster.rPenTimer = 10.0;
        clearInterruptibleStates(rTgt); rTgt.airborneTimer = Math.max(rTgt.airborneTimer, 1.05);
        const behindAng = Math.atan2(rTgt.y - caster.y, rTgt.x - caster.x);
        caster.x = rTgt.x + Math.cos(behindAng) * 38; caster.y = rTgt.y + Math.sin(behindAng) * 38;
        resolveArenaCollisions(caster, true);
        caster.facing = behindAng + Math.PI;
        caster.ultAnim = { t: 0, dur: 0.92, target: rTgt, dmgDone: false, slashCount: 0 };
        addFloatText(caster.x, caster.y - 24, 'SORYE GE TON!', '#ffe082', 17);
        SFX.yasuoUlt(); triggerShake(5, 0.35);
        return true;
      }
    }

    // ======================= OLAF SKILLS =======================
    if (caster.id === 'olaf') {
      if (slot === 'Q') {
        caster.facing = angle; caster.cds.Q = caster.maxCds.Q;
        const throwDist = clamp(dist(caster.x, caster.y, tx, ty), 135, 420);
        const raw = 82 * lm + 0.45 * stats.ad;
        state.projectiles.push({
          type: 'axe', owner: caster, hitIds: new Set(),
          x: caster.x + Math.cos(angle) * 20, y: caster.y + Math.sin(angle) * 20,
          prevX: caster.x, prevY: caster.y,
          vx: Math.cos(angle) * 560, vy: Math.sin(angle) * 560,
          r: 22, distLeft: throwDist, raw, spin: 0
        });
        caster.axeOut = true; SFX.axeThrow();
        return true;
      }

      if (slot === 'W') {
        caster.cds.W = caster.maxCds.W; caster.wBuffTimer = 4.0;
        const missing = caster.maxHp - caster.hp;
        caster.shield = Math.max(caster.shield, 45 + (caster.level - 1) * 6 + 0.15 * missing);
        caster.shieldTimer = 2.5; caster.aaCd = 0;
        spawnParticles(caster.x, caster.y, 16, '#fb923c', 125, 0.4, 4);
        addFloatText(caster.x, caster.y - 16, 'NỔI KHÙNG!', '#fb923c', 13);
        SFX.shield();
        return true;
      }

      if (slot === 'E') {
        const tgt = findCursorTarget(caster, tx, ty, 112, { enemyChamp: true, enemyMinions: true });
        if (!tgt) {
          addFloatText(caster.x, caster.y, 'Cần áp sát địch để Bổ Củi!', '#fca5a5', 12);
          return false;
        }
        caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        caster.cds.E = caster.maxCds.E;
        const eDmg = 105 * lm + 0.30 * stats.ad;
        if (tgt.hp > eDmg) caster.hp = Math.max(1, caster.hp - eDmg * 0.28);
        dealDamage(caster, tgt, eDmg, 'true', false, false);
        if (tgt.isChamp && caster.rBuffTimer > 0) caster.rBuffTimer = Math.min(4.2, caster.rBuffTimer + 1.0);
        state.slashFx.push({ type: 'thunder', x: tgt.x, y: tgt.y, life: 0.28, maxLife: 0.28 });
        spawnParticles(tgt.x, tgt.y, 16, '#e0f2fe', 160, 0.36, 4);
        triggerShake(5, 0.14); SFX.thunder();
        return true;
      }

      if (slot === 'R') {
        caster.cds.R = caster.maxCds.R;
        caster.airborneTimer = 0; caster.airborneZ = 0; caster.stunTimer = 0; caster.slowTimer = 0; caster.exhaustTimer = 0;
        caster.tauntTimer = 0; caster.tauntTarget = null; caster.rootTimer = 0;
        caster.silenceTimer = 0; caster.fearTimer = 0; caster.fearSource = null;
        caster.rBuffTimer = 3.2; caster.rMsTimer = 1.6;
        spawnParticles(caster.x, caster.y, 28, '#ff4d2e', 180, 0.55, 5);
        addFloatText(caster.x, caster.y - 24, 'TẬN THẾ RAGNAROK!', '#ff5733', 16);
        triggerShake(6, 0.2); SFX.ragnarok();
        return true;
      }
    }

    // ======================= ZED SKILLS =======================
    if (caster.id === 'zed') {
      if (slot === 'Q') {
        if (caster.energy < 55) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 55; caster.facing = angle; caster.cds.Q = caster.maxCds.Q;
        const raw = 72 * lm + 0.85 * stats.ad;
        const castGroup = { id: ++state.castSeq, champHits: 0, energyRefunded: false };
        function fireShuriken(ox, oy, dir) {
          state.projectiles.push({
            type: 'shuriken', owner: caster, castGroup, hitIds: new Set(), pierced: false,
            x: ox + Math.cos(dir) * 18, y: oy + Math.sin(dir) * 18, prevX: ox, prevY: oy,
            vx: Math.cos(dir) * 650, vy: Math.sin(dir) * 650, r: 18, distLeft: 485, raw, spin: 0
          });
        }
        fireShuriken(caster.x, caster.y, angle);
        for (const s of state.shadows) {
          if (s.owner === caster) { const sa = Math.atan2(ty - s.y, tx - s.x); s.facing = sa; fireShuriken(s.x, s.y, sa); }
        }
        SFX.shuriken();
        return true;
      }

      if (slot === 'W') {
        if (caster.energy < 35) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 35; caster.facing = angle; caster.cds.W = caster.maxCds.W;
        for (let i = state.shadows.length - 1; i >= 0; i--) {
          if (state.shadows[i].owner === caster && state.shadows[i].kind === 'W') state.shadows.splice(i, 1);
        }
        const travel = clamp(dist(caster.x, caster.y, tx, ty), 110, 290);
        const dest = { x: caster.x + Math.cos(angle) * travel, y: caster.y + Math.sin(angle) * travel, r: 18 };
        resolveArenaCollisions(dest, true);
        state.shadows.push({
          owner: caster, kind: 'W', x: caster.x, y: caster.y, sx: caster.x, sy: caster.y, ex: dest.x, ey: dest.y,
          dashT: 0, dashDur: 0.17, dashing: true, life: 5.0, maxLife: 5.0, age: 0, facing: angle, swapped: false
        });
        spawnParticles(caster.x, caster.y, 12, '#a855f7', 95, 0.3, 3.5);
        SFX.shadowCast();
        return true;
      }

      if (slot === 'E') {
        if (caster.energy < 40) { addFloatText(caster.x, caster.y, 'Không đủ Nội Năng!', '#fde047', 12); return false; }
        caster.energy -= 40; caster.cds.E = caster.maxCds.E;
        const eRaw = 68 * lm + 0.65 * stats.ad, rad = 112;
        state.slashFx.push({ type: 'shadowSlash', x: caster.x, y: caster.y, r: rad, isShadow: false, life: 0.24, maxLife: 0.24 });
        const myShadows = state.shadows.filter(s => s.owner === caster);
        for (const s of myShadows) state.slashFx.push({ type: 'shadowSlash', x: s.x, y: s.y, r: rad, isShadow: true, life: 0.24, maxLife: 0.24 });

        for (const e of getEnemyUnits(caster.team, false)) {
          const zedHit = dist(caster.x, caster.y, e.x, e.y) <= rad + e.r;
          let shadowHits = 0;
          for (const s of myShadows) if (dist(s.x, s.y, e.x, e.y) <= rad + e.r) shadowHits++;
          if (zedHit || shadowHits > 0) {
            dealDamage(caster, e, eRaw, 'phys', false, false);
            spawnParticles(e.x, e.y, e.isChamp ? 14 : 6, '#ef4444', 140, 0.3, 3.2);
            if (e.isChamp) {
              if (zedHit) caster.cds.W = Math.max(0, caster.cds.W - 2.0);
              if (shadowHits > 0 && !((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0))) {
                e.slowTimer = Math.max(e.slowTimer, 1.5);
                addFloatText(e.x, e.y - 16, 'LÀM CHẬM!', '#c084fc', 12);
              }
              if ((zedHit && shadowHits > 0) || shadowHits >= 2) {
                caster.energy = Math.min(caster.maxEnergy, caster.energy + 35);
                caster.specialStat++;
                addFloatText(caster.x, caster.y - 22, '+35 NỘI NĂNG', '#facc15', 12);
              }
            }
          }
        }
        SFX.shadowSlash();
        return true;
      }

      if (slot === 'R') {
        if (!opp.alive || opp.untargetableTimer > 0 || isUnitStealthed(opp)) return false;
        if (dist(caster.x, caster.y, opp.x, opp.y) > 365) { addFloatText(caster.x, caster.y, 'Ngoài tầm Dấu Ấn Tử Thần!', '#fca5a5', 12); return false; }
        caster.cds.R = caster.maxCds.R; caster.moveTarget = null;
        for (let i = state.shadows.length - 1; i >= 0; i--) {
          if (state.shadows[i].owner === caster && state.shadows[i].kind === 'R') state.shadows.splice(i, 1);
        }
        state.shadows.push({
          owner: caster, kind: 'R', x: caster.x, y: caster.y, sx: caster.x, sy: caster.y, ex: caster.x, ey: caster.y,
          dashT: 1, dashDur: 0.1, dashing: false, life: 6.0, maxLife: 6.0, age: 0,
          facing: Math.atan2(opp.y - caster.y, opp.x - caster.x), swapped: false
        });
        caster.untargetableTimer = 0.55;
        const enTur = getEnemyTurret(caster.team);
        if (enTur && enTur.target === caster) enTur.target = null;
        caster.rDash = { t: 0, dur: 0.55, sx: caster.x, sy: caster.y, target: opp };
        spawnParticles(caster.x, caster.y, 24, '#dc2626', 170, 0.45, 4.5);
        addFloatText(caster.x, caster.y - 24, 'DẤU ẤN TỬ THẦN!', '#ff3355', 16);
        SFX.deathMarkCast(); triggerShake(5, 0.25);
        return true;
      }
    }

    // ======================= TRUNDLE SKILLS =======================
    if (caster.id === 'trundle') {
      if (slot === 'Q') {
        if (caster.mana < 20) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 20; caster.cds.Q = caster.maxCds.Q;
        const tgt = (caster.attackTarget && caster.attackTarget.alive && dist(caster.x, caster.y, caster.attackTarget.x, caster.attackTarget.y) <= caster.attackRange + caster.attackTarget.r + 28)
          ? caster.attackTarget
          : findCursorTarget(caster, tx, ty, caster.attackRange + 52, { enemyChamp: true, enemyMinions: true });
        if (tgt) {
          if (tgt.isChamp && tgt.id === 'jax' && tgt.jaxETimer > 0) {
            triggerJaxDodge(tgt);
          } else {
            executeTrundleChomp(caster, tgt);
          }
          caster.aaCd = 0.55 / stats.as;
        } else {
          caster.qEmpowered = 4.5; caster.aaCd = 0;
          spawnParticles(caster.x, caster.y - 16, 10, '#7dd3fc', 90, 0.3, 3.5);
          addFloatText(caster.x, caster.y - 18, 'NHAI NUỐT SẴN SÀNG!', '#7dd3fc', 12);
          SFX.chomp();
        }
        return true;
      }

      if (slot === 'W') {
        if (caster.mana < 40) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 40; caster.cds.W = caster.maxCds.W;
        const dW = Math.min(240, dist(caster.x, caster.y, tx, ty));
        const wx = clamp(caster.x + Math.cos(angle) * dW, 130, W - 130);
        const wy = clamp(caster.y + Math.sin(angle) * dW, 210, H - 130);
        for (let i = state.frozenDomains.length - 1; i >= 0; i--) if (state.frozenDomains[i].owner === caster) state.frozenDomains.splice(i, 1);
        state.frozenDomains.push({ owner: caster, x: wx, y: wy, r: 215, life: 7.0, maxLife: 7.0 });
        spawnParticles(wx, wy, 28, '#7dd3fc', 200, 0.55, 4.5);
        addFloatText(caster.x, caster.y - 20, 'VƯƠNG QUỐC BĂNG HÀN!', '#38bdf8', 14);
        SFX.frozenDomain();
        return true;
      }

      if (slot === 'E') {
        if (caster.mana < 60) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 60; caster.cds.E = caster.maxCds.E;
        const dE = Math.min(390, dist(caster.x, caster.y, tx, ty));
        const px = clamp(caster.x + Math.cos(angle) * dE, 95, W - 95);
        const py = clamp(caster.y + Math.sin(angle) * dE, 190, H - 110);
        for (let i = state.icePillars.length - 1; i >= 0; i--) if (state.icePillars[i].owner === caster) state.icePillars.splice(i, 1);
        const pillar = { owner: caster, x: px, y: py, r: 28, slowR: 132, life: 5.5, maxLife: 5.5 };
        state.icePillars.push(pillar);
        spawnParticles(px, py, 24, '#bae6fd', 175, 0.5, 4.5);
        triggerShake(5, 0.16); SFX.icePillar();

        for (const e of getEnemyUnits(caster.team, false)) {
          const dE2 = dist(px, py, e.x, e.y);
          if (dE2 <= pillar.r + e.r + 20) {
            const ka = dE2 > 1 ? Math.atan2(e.y - py, e.x - px) : angle;
            e.x = px + Math.cos(ka) * (pillar.r + e.r + 34);
            e.y = py + Math.sin(ka) * (pillar.r + e.r + 34);
            resolveArenaCollisions(e);
            if (!(e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0)) {
              if (e.isChamp) { clearInterruptibleStates(e); addFloatText(e.x, e.y - 20, 'ĐẨY LÙI!', '#7dd3fc', 13); }
              e.airborneTimer = Math.max(e.airborneTimer, 0.28);
              if (!(e.isChamp && e.id === 'masteryi' && e.yiHighlanderTimer > 0)) e.slowTimer = Math.max(e.slowTimer, 1.4);
            }
          }
        }
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        if (!opp.alive || opp.untargetableTimer > 0 || isUnitStealthed(opp)) return false;
        if (dist(caster.x, caster.y, opp.x, opp.y) > 365) { addFloatText(caster.x, caster.y, 'Ngoài tầm Chinh Phục!', '#fca5a5', 12); return false; }
        caster.mana -= 80; caster.cds.R = caster.maxCds.R;
        const baseArm = opp.baseArmor + (opp.id === 'olaf' ? 8 : 0) + (opp.id === 'jax' && opp.jaxRBuffTimer > 0 ? opp.jaxRArmBonus : 0);
        const baseMr = opp.baseMr + (opp.id === 'olaf' ? 8 : 0) + (opp.id === 'jax' && opp.jaxRBuffTimer > 0 ? opp.jaxRMrBonus : 0);
        const maxArmSteal = baseArm * 0.40, maxMrSteal = baseMr * 0.40;
        if (caster.subjugate && caster.subjugate.target) { caster.subjugate.target.lostArmor = 0; caster.subjugate.target.lostMr = 0; }
        caster.stolenArmor = maxArmSteal * 0.5; caster.stolenMr = maxMrSteal * 0.5;
        opp.lostArmor = caster.stolenArmor; opp.lostMr = caster.stolenMr;
        caster.subjugate = { target: opp, drainT: 4.0, totalT: 6.5, tickAcc: 0, maxArmSteal, maxMrSteal };
        const dealt = dealDamage(caster, opp, opp.maxHp * 0.10, 'magic', false, false);
        healChampion(caster, dealt, true);
        caster.specialStat++;
        spawnParticles(opp.x, opp.y - 12, 22, '#38bdf8', 160, 0.48, 4.5);
        spawnParticles(caster.x, caster.y - 16, 18, '#4ade80', 140, 0.48, 4);
        addFloatText(caster.x, caster.y - 26, 'CHINH PHỤC! (+GIÁP)', '#38bdf8', 16);
        triggerShake(6, 0.22); SFX.subjugate();
        return true;
      }
    }

    // ======================= XIN ZHAO SKILLS =======================
    if (caster.id === 'xinzhao') {
      if (slot === 'Q') {
        if (caster.mana < 30) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 30; caster.cds.Q = caster.maxCds.Q;
        caster.qCharges = 3; caster.qWindowTimer = 5.0; caster.aaCd = 0;
        spawnParticles(caster.x, caster.y - 16, 12, '#fde047', 100, 0.32, 3.5);
        addFloatText(caster.x, caster.y - 18, 'LIÊN HOÀN TAM KÍCH!', '#fde047', 12);
        SFX.slash(false);
        return true;
      }

      if (slot === 'W') {
        if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 50; caster.cds.W = caster.maxCds.W; caster.facing = angle;
        state.slashFx.push({ type: 'xzCone', x: caster.x, y: caster.y, angle, r: 138, life: 0.22, maxLife: 0.22 });
        SFX.slash(true);
        for (const e of getEnemyUnits(caster.team, false)) {
          const dE = dist(caster.x, caster.y, e.x, e.y);
          const aE = Math.atan2(e.y - caster.y, e.x - caster.x);
          if (dE <= 138 + e.r && angleDiff(aE, angle) <= 1.05) {
            dealDamage(caster, e, 38 * lm + 0.35 * stats.ad, 'phys', false, false);
            spawnParticles(e.x, e.y - 10, e.isChamp ? 10 : 5, '#93c5fd', 120, 0.28, 3.2);
          }
        }
        caster.wThrust = { t: 0.18, angle };
        return true;
      }

      if (slot === 'E') {
        if (caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        let tgt = null, bestSc = Infinity;
        for (const ec of getEnemyChampions(caster.team)) {
          const champMax = (ec && ec.alive && ec.challengedTimer > 0) ? 450 : 270;
          if (ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec) && dist(caster.x, caster.y, ec.x, ec.y) <= champMax) {
            const sc = dist(tx, ty, ec.x, ec.y) - 12;
            if (sc < bestSc) { tgt = ec; bestSc = sc; }
          }
        }
        for (const m of state.minions) {
          if (m.alive && m.team !== caster.team && dist(caster.x, caster.y, m.x, m.y) <= 270) {
            const sc = dist(tx, ty, m.x, m.y);
            if (sc < bestSc) { bestSc = sc; tgt = m; }
          }
        }
        if (state.gameMode === '5v5') {
          for (const nm of state.neutralMonsters) {
            const nmMax = (nm.challengedTimer > 0) ? 450 : 270;
            if (nm.alive && nm.untargetableTimer <= 0 && dist(caster.x, caster.y, nm.x, nm.y) <= nmMax) {
              const sc = dist(tx, ty, nm.x, nm.y);
              if (sc < bestSc) { bestSc = sc; tgt = nm; }
            }
          }
        }
        if (!tgt) { addFloatText(caster.x, caster.y, 'Ngoài tầm Can Trường!', '#fca5a5', 11.5); return false; }
        caster.mana -= 45; caster.cds.E = caster.maxCds.E; caster.moveTarget = null;
        caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        caster.eDash = { sx: caster.x, sy: caster.y, target: tgt, t: 0, dur: 0.19 };
        spawnParticles(caster.x, caster.y - 12, 14, '#60a5fa', 130, 0.32, 3.5);
        SFX.spearCharge();
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 80; caster.cds.R = caster.maxCds.R; caster.rGuardTimer = 4.0;
        state.slashFx.push({ type: 'crescentSweep', x: caster.x, y: caster.y, r: 175, life: 0.36, maxLife: 0.36 });
        spawnParticles(caster.x, caster.y - 14, 30, '#fde047', 210, 0.5, 4.5);
        addFloatText(caster.x, caster.y - 26, 'BÁN NGUYỆT THƯƠNG!', '#fde047', 16);
        triggerShake(7, 0.22); SFX.crescentGuard();

        for (const e of getEnemyUnits(caster.team, false)) {
          if (dist(caster.x, caster.y, e.x, e.y) <= 172 + e.r) {
            const rRaw = 85 * lm + 0.75 * stats.ad + 0.14 * e.hp;
            dealDamage(caster, e, rRaw, 'phys', false, false);
            if ((!e.isChamp || e.challengedTimer <= 0) && !(e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0)) {
              const ka = Math.atan2(e.y - caster.y, e.x - caster.x);
              e.x = caster.x + Math.cos(ka) * 218; e.y = caster.y + Math.sin(ka) * 218;
              resolveArenaCollisions(e);
              if (e.isChamp) { clearInterruptibleStates(e); addFloatText(e.x, e.y - 20, 'ĐẨY LÙI!', '#fde047', 14); }
              e.airborneTimer = Math.max(e.airborneTimer, 0.35);
            }
          }
        }
        return true;
      }
    }

    // ======================= KATARINA SKILLS =======================
    if (caster.id === 'katarina') {
      if (slot === 'Q') {
        const tgt = findCursorTarget(caster, tx, ty, 385, { enemyChamp: true, enemyMinions: true });
        if (!tgt) { addFloatText(caster.x, caster.y, 'Cần lính hoặc tướng địch trong tầm Q!', '#fca5a5', 11.5); return false; }
        const dir = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        caster.facing = dir; caster.cds.Q = caster.maxCds.Q;
        const raw = 92 * lm + 0.30 * stats.ad;
        state.projectiles.push({
          type: 'katDagger', owner: caster, target: tgt,
          x: caster.x + Math.cos(dir) * 18, y: caster.y + Math.sin(dir) * 18,
          prevX: caster.x, prevY: caster.y,
          vx: Math.cos(dir) * 660, vy: Math.sin(dir) * 660,
          dir, r: 18, distLeft: 480, raw, hit: false, spin: 0
        });
        SFX.daggerThrow();
        return true;
      }

      if (slot === 'W') {
        caster.cds.W = caster.maxCds.W; caster.wSpeedTimer = 1.25;
        spawnKatDagger(caster, caster.x, caster.y, caster.x, caster.y, 1.05);
        spawnParticles(caster.x, caster.y - 20, 14, '#fb7185', 120, 0.35, 3.5);
        addFloatText(caster.x, caster.y - 20, 'TUNG HỨNG!', '#fda4af', 13);
        SFX.daggerThrow();
        return true;
      }

      if (slot === 'E') {
        const maxRange = 390;
        let best = null, bestScore = Infinity;
        for (const ec of getEnemyChampions(caster.team)) {
          if (ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec) && dist(caster.x, caster.y, ec.x, ec.y) <= maxRange) {
            const sc = dist(tx, ty, ec.x, ec.y);
            if (sc < bestScore) { best = { kind: 'enemy', x: ec.x, y: ec.y, ref: ec }; bestScore = sc; }
          }
        }
        for (const m of state.minions) {
          if (m.alive && dist(caster.x, caster.y, m.x, m.y) <= maxRange) {
            const dc = dist(tx, ty, m.x, m.y);
            if (dc < bestScore) { bestScore = dc; best = { kind: m.team === caster.team ? 'ally' : 'enemy', x: m.x, y: m.y, ref: m }; }
          }
        }
        if (state.gameMode === '5v5') {
          for (const nm of state.neutralMonsters) {
            if (nm.alive && nm.untargetableTimer <= 0 && dist(caster.x, caster.y, nm.x, nm.y) <= maxRange) {
              const dc = dist(tx, ty, nm.x, nm.y);
              if (dc < bestScore) { bestScore = dc; best = { kind: 'enemy', x: nm.x, y: nm.y, ref: nm }; }
            }
          }
        }
        for (const d of state.daggers) {
          if (d.owner !== caster) continue;
          if (dist(caster.x, caster.y, d.x, d.y) <= maxRange) {
            const dc = dist(tx, ty, d.x, d.y) - 18;
            if (dc < bestScore) { bestScore = dc; best = { kind: 'dagger', x: d.x, y: d.y, ref: d }; }
          }
        }
        if (!best) { addFloatText(caster.x, caster.y, 'Cần lính, tướng hoặc Phi Dao trong tầm E!', '#fca5a5', 11.5); return false; }

        caster.cds.E = caster.maxCds.E; caster.aaCd = 0; caster.moveTarget = null;
        spawnParticles(caster.x, caster.y - 12, 16, '#f43f5e', 140, 0.32, 3.8);
        let destX = best.x, destY = best.y;
        if (best.kind === 'enemy') {
          const sideAng = dist(tx, ty, best.x, best.y) > 8 ? Math.atan2(ty - best.y, tx - best.x) : Math.atan2(best.y - caster.y, best.x - caster.x);
          destX = best.x + Math.cos(sideAng) * 30; destY = best.y + Math.sin(sideAng) * 30;
        }
        caster.x = destX; caster.y = destY;
        resolveArenaCollisions(caster, true);
        caster.facing = opp.alive ? Math.atan2(opp.y - caster.y, opp.x - caster.x) : angle;
        spawnParticles(caster.x, caster.y - 12, 18, '#fb7185', 160, 0.36, 4);
        SFX.shunpo();

        let strikeTarget = (best.kind === 'enemy' && best.ref.alive) ? best.ref : null;
        if (!strikeTarget) {
          let nearD = 140;
          for (const e of getEnemyUnits(caster.team, false)) {
            const de = dist(caster.x, caster.y, e.x, e.y);
            if (de <= nearD + e.r) { nearD = de; strikeTarget = e; }
          }
        }
        if (strikeTarget) {
          dealDamage(caster, strikeTarget, 52 * lm + 0.45 * stats.ad, 'magic', false, false);
          spawnParticles(strikeTarget.x, strikeTarget.y - 10, 10, '#f43f5e', 130, 0.28, 3.5);
          if (best.kind !== 'ally') caster.attackTarget = strikeTarget;
        }
        return true;
      }

      if (slot === 'R') {
        const hasNearEnemy = getEnemyChampions(caster.team).some(
          ec => ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec) && dist(caster.x, caster.y, ec.x, ec.y) <= 255
        );
        if (!hasNearEnemy) {
          addFloatText(caster.x, caster.y, 'Cần tướng địch trong tầm Bông Sen (255)!', '#fca5a5', 11.5);
          return false;
        }
        caster.cds.R = caster.maxCds.R; caster.moveTarget = null; caster.attackTarget = null;
        caster.rChannel = { timer: 2.4, maxTimer: 2.4, tickAcc: 0.01, spin: 0 };
        addFloatText(caster.x, caster.y - 26, 'BÔNG SEN TỬ THẦN!', '#f43f5e', 16);
        spawnParticles(caster.x, caster.y - 12, 26, '#f43f5e', 190, 0.45, 4.5);
        triggerShake(5, 0.2); SFX.daggerSpin();
        return true;
      }
    }

    // ======================= VAYNE SKILLS =======================
    if (caster.id === 'vayne') {
      if (slot === 'Q') {
        if (caster.mana < 30) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 30;
        caster.cds.Q = caster.vayneRTimer > 0 ? 2.4 : caster.maxCds.Q;
        caster.vayneQEmpowered = 5.0;
        caster.aaCd = 0;
        caster.moveTarget = null;
        caster.facing = angle;
        caster.vayneQDash = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * 115,
          ey: caster.y + Math.sin(angle) * 115,
          t: 0, dur: 0.16
        };
        if (caster.vayneRTimer > 0) {
          caster.vayneStealthTimer = 1.0;
          spawnParticles(caster.x, caster.y - 14, 16, '#a855f7', 130, 0.35, 3.6);
          addFloatText(caster.x, caster.y - 22, 'TÀNG HÌNH!', '#d8b4fe', 13);
        } else {
          spawnParticles(caster.x, caster.y - 10, 10, '#e2e8f0', 110, 0.25, 3.0);
        }
        SFX.vayneTumble();
        return true;
      }

      if (slot === 'W') return false;

      if (slot === 'E') {
        if (caster.mana < 70) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        const tgt = findCursorTarget(caster, tx, ty, 255, { enemyChamp: true, enemyMinions: true });
        if (!tgt) {
          addFloatText(caster.x, caster.y, 'Cần kẻ địch trong tầm Kết Án (255)!', '#fca5a5', 11.5);
          return false;
        }
        caster.mana -= 70;
        caster.vayneStealthTimer = 0;
        caster.cds.E = caster.maxCds.E;
        const dir = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        caster.facing = dir;
        state.projectiles.push({
          type: 'vayneE', owner: caster, target: tgt,
          x: caster.x + Math.cos(dir) * 18, y: caster.y - 14 + Math.sin(dir) * 18,
          prevX: caster.x, prevY: caster.y - 14,
          vx: Math.cos(dir) * 880, vy: Math.sin(dir) * 880,
          r: 14, distLeft: 440, raw: 55 * lm + 0.50 * stats.ad, spin: dir
        });
        spawnParticles(caster.x + Math.cos(dir) * 18, caster.y - 14, 10, '#f43f5e', 130, 0.26, 3.2);
        SFX.vayneCondemn();
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 80;
        caster.cds.R = caster.maxCds.R;
        caster.vayneRTimer = 8.0;
        spawnParticles(caster.x, caster.y - 16, 28, '#9333ea', 190, 0.50, 4.4);
        spawnParticles(caster.x, caster.y - 16, 14, '#f43f5e', 160, 0.42, 3.6);
        addFloatText(caster.x, caster.y - 28, 'GIỜ KHẮC CUỐI CÙNG!', '#d8b4fe', 16);
        triggerShake(5, 0.18);
        SFX.vayneUlt();
        return true;
      }
    }

    // ======================= YONE SKILLS =======================
    if (caster.id === 'yone') {
      if (slot === 'Q') {
        caster.cds.Q = clamp(2.8 / (stats.as / 0.98), 1.35, 2.8);
        const isCrit = Math.random() < caster.critChance;
        if (isCrit) caster.critsLanded++;
        const raw = (34 * lm + stats.ad) * (isCrit ? caster.critMult : 1);

        if (caster.yoneQStacks >= 2) {
          caster.yoneQStacks = 0;
          caster.yoneQStackTimer = 0;
          caster.moveTarget = null;
          caster.facing = angle;
          const hitIds = new Set();
          caster.yoneQ3Dash = {
            sx: caster.x, sy: caster.y,
            ex: caster.x + Math.cos(angle) * 225,
            ey: caster.y + Math.sin(angle) * 225,
            angle, t: 0, dur: 0.24, raw, isCrit, hitIds
          };
          state.projectiles.push({
            type: 'yoneQ3Wave', owner: caster, hitIds,
            x: caster.x + Math.cos(angle) * 24, y: caster.y - 12 + Math.sin(angle) * 24,
            prevX: caster.x, prevY: caster.y - 12,
            vx: Math.cos(angle) * 640, vy: Math.sin(angle) * 640,
            r: 30, distLeft: 380, raw, isCrit, spin: angle
          });
          SFX.yoneQ3();
        } else {
          caster.facing = angle;
          const range = 175;
          const ex = caster.x + Math.cos(angle) * range, ey = caster.y + Math.sin(angle) * range;
          state.slashFx.push({ type: 'yoneSteel', x: caster.x, y: caster.y, ex, ey, angle, life: 0.20, maxLife: 0.20 });
          SFX.yoneSteel();
          let hitAny = false;
          for (const e of getEnemyUnits(caster.team, false)) {
            if (pointToSegDist(e.x, e.y, caster.x, caster.y, ex, ey) <= e.r + 22) {
              if (e.isChamp && e.id === 'jax' && e.jaxETimer > 0) {
                triggerJaxDodge(e);
              } else {
                dealDamage(caster, e, raw, 'phys', isCrit, false);
                spawnParticles(e.x, e.y - 10, e.isChamp ? 12 : 5, '#7ef9ff', 140, 0.30, 3.2);
                hitAny = true;
              }
            }
          }
          if (hitAny) {
            caster.yoneQStacks = Math.min(2, caster.yoneQStacks + 1);
            caster.yoneQStackTimer = 6.0;
            if (caster.yoneQStacks === 2) addFloatText(caster.x, caster.y - 18, 'TỤ BÃO SẴN SÀNG!', '#7ef9ff', 13);
          }
        }
        return true;
      }

      if (slot === 'W') {
        caster.facing = angle;
        caster.cds.W = clamp(10.5 / (stats.as / 0.98), 5.5, 10.5);
        const rad = 195;
        state.slashFx.push({ type: 'yoneW', x: caster.x, y: caster.y, angle, r: rad, life: 0.28, maxLife: 0.28 });
        SFX.yoneW();
        let hitAny = false, hitChamp = false;
        for (const e of getEnemyUnits(caster.team, false)) {
          const dE = dist(caster.x, caster.y, e.x, e.y);
          const aE = Math.atan2(e.y - caster.y, e.x - caster.x);
          if (dE <= rad + e.r && angleDiff(aE, angle) <= 0.95) {
            let tot = 38 * lm + 0.08 * e.maxHp;
            if (e.isMinion || e.isNeutral) tot = Math.min(tot, 180 * lm);
            dealDamage(caster, e, tot * 0.5, 'phys', false, false);
            if (e.alive) dealDamage(caster, e, tot * 0.5, 'magic', false, false);
            spawnParticles(e.x, e.y - 12, e.isChamp ? 14 : 6, '#f43f5e', 140, 0.30, 3.4);
            hitAny = true;
            if (e.isChamp) hitChamp = true;
          }
        }
        if (hitAny) {
          const shVal = (65 + (caster.level - 1) * 8) * (hitChamp ? 2 : 1);
          caster.shield = Math.max(caster.shield, shVal);
          caster.shieldTimer = Math.max(caster.shieldTimer, 1.8);
          addFloatText(caster.x, caster.y - 22, hitChamp ? 'TRẢM HỒN! (x2 GIÁP)' : 'LÁ CHẮN TRẢM HỒN', '#7ef9ff', 12.5);
        }
        return true;
      }

      if (slot === 'E') {
        caster.facing = angle;
        caster.moveTarget = null;
        caster.yoneBody = {
          x: caster.x, y: caster.y,
          facing: angle,
          timer: 5.0, maxTimer: 5.0, age: 0,
          storedDmg: 0, target: opp
        };
        caster.yoneEDash = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * 115,
          ey: caster.y + Math.sin(angle) * 115,
          t: 0, dur: 0.14
        };
        spawnParticles(caster.x, caster.y - 14, 16, '#c084fc', 145, 0.35, 3.6);
        addFloatText(caster.x, caster.y - 22, 'XUẤT HỒN!', '#d8b4fe', 13.5);
        SFX.yoneECast();
        return true;
      }

      if (slot === 'R') {
        caster.cds.R = caster.maxCds.R;
        caster.facing = angle;
        caster.moveTarget = null;
        caster.attackTarget = null;
        caster.yoneRWindup = {
          t: 0, dur: 0.38, angle,
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * 420,
          ey: caster.y + Math.sin(angle) * 420
        };
        spawnParticles(caster.x, caster.y - 16, 20, '#f43f5e', 165, 0.42, 4.0);
        addFloatText(caster.x, caster.y - 26, 'ĐOẠT MỆNH!', '#f43f5e', 16);
        SFX.yoneRWindup();
        return true;
      }
    }

    // ======================= RIVEN SKILLS =======================
    if (caster.id === 'riven') {
      if (slot === 'Q') {
        executeRivenQ(caster, 1, angle);
        return true;
      }

      if (slot === 'W') {
        caster.cds.W = caster.maxCds.W;
        addRivenPassive(caster);
        const rad = caster.rivenRTimer > 0 ? 142 : 116;
        const wRaw = 62 * lm + 0.85 * stats.ad;
        state.slashFx.push({ type: 'rivenW', x: caster.x, y: caster.y, r: rad, life: 0.30, maxLife: 0.30 });
        spawnParticles(caster.x, caster.y - 14, 22, '#4ade80', 180, 0.38, 3.8);
        SFX.rivenW();
        for (const e of getEnemyUnits(caster.team, false)) {
          if (dist(caster.x, caster.y, e.x, e.y) <= rad + e.r) {
            dealDamage(caster, e, wRaw, 'phys', false, false);
            if (e.alive) {
              if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) {
                addFloatText(e.x, e.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
              } else {
                e.stunTimer = Math.max(e.stunTimer, 0.75);
                if (e.isChamp) {
                  clearInterruptibleStates(e);
                  addFloatText(e.x, e.y - 22, 'KÌNH LỰC! CHOÁNG!', '#6ee7b7', 13);
                }
              }
            }
          }
        }
        return true;
      }

      if (slot === 'E') {
        caster.cds.E = caster.maxCds.E;
        addRivenPassive(caster);
        caster.moveTarget = null;
        caster.facing = angle;
        const shVal = 85 + (caster.level - 1) * 9 + 0.80 * stats.ad;
        caster.shield = Math.max(caster.shield, shVal);
        caster.shieldTimer = Math.max(caster.shieldTimer, 1.8);
        caster.rivenEDash = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * 145,
          ey: caster.y + Math.sin(angle) * 145,
          t: 0, dur: 0.16
        };
        spawnParticles(caster.x, caster.y - 14, 14, '#6ee7b7', 135, 0.34, 3.4);
        addFloatText(caster.x, caster.y - 20, 'ANH DŨNG!', '#6ee7b7', 12.5);
        SFX.rivenE();
        return true;
      }

      if (slot === 'R') {
        caster.cds.R = caster.maxCds.R;
        addRivenPassive(caster);
        caster.rivenRTimer = 12.0;
        caster.rivenR1Age = 0;
        caster.rivenR2Ready = true;
        state.slashFx.push({ type: 'rivenR1', x: caster.x, y: caster.y, r: 95, life: 0.42, maxLife: 0.42 });
        spawnParticles(caster.x, caster.y - 16, 30, '#4ade80', 210, 0.52, 4.4);
        spawnParticles(caster.x, caster.y - 16, 14, '#fde047', 175, 0.42, 3.6);
        addFloatText(caster.x, caster.y - 28, 'LƯỠI KIẾM LƯU ĐÀY!', '#4ade80', 16.5);
        triggerShake(6, 0.20);
        SFX.rivenR1();
        return true;
      }
    }

    // ======================= RAMMUS SKILLS =======================
    if (caster.id === 'rammus') {
      if (slot === 'Q') {
        if (caster.mana < 40) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 40;
        caster.cds.Q = caster.maxCds.Q;
        caster.rammusWTimer = 0;
        caster.rammusWAge = 0;
        caster.rammusQTimer = 4.5;
        caster.rammusQAge = 0;
        caster.rammusSpinPhase = 0;
        spawnParticles(caster.x, caster.y - 10, 14, '#f59e0b', 135, 0.32, 3.4);
        addFloatText(caster.x, caster.y - 22, 'QUẢ CẦU TỐC ĐỘ!', '#fbbf24', 14);
        SFX.rammusQ();
        return true;
      }

      if (slot === 'W') {
        if (caster.mana < 35) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 35;
        caster.cds.W = caster.maxCds.W;
        caster.rammusQTimer = 0;
        caster.rammusQAge = 0;
        caster.rammusWTimer = 5.0;
        caster.rammusWAge = 0;
        spawnParticles(caster.x, caster.y - 10, 16, '#fbbf24', 120, 0.36, 3.8);
        addFloatText(caster.x, caster.y - 22, 'THẾ THỦ (+GIÁP / PHẢN ĐÒN)!', '#fbbf24', 13);
        SFX.rammusW();
        return true;
      }

      if (slot === 'E') {
        if (caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        const tgt = findCursorTarget(caster, tx, ty, 210, { enemyChamp: true, enemyMinions: true });
        if (!tgt) {
          addFloatText(caster.x, caster.y, 'Cần địch trong tầm Khiêu Khích (210)!', '#fbbf24', 11.5);
          return false;
        }
        caster.mana -= 45;
        caster.cds.E = caster.maxCds.E;
        caster.rammusETimer = 3.0;
        caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        spawnParticles(caster.x, caster.y - 10, 12, '#f97316', 120, 0.30, 3.2);
        if (tgt.isChamp && tgt.id === 'olaf' && tgt.rBuffTimer > 0) {
          addFloatText(tgt.x, tgt.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
        } else {
          clearInterruptibleStates(tgt);
          tgt.tauntTimer = Math.max(tgt.tauntTimer || 0, 1.65);
          tgt.tauntTarget = caster;
          if (tgt.isChamp) {
            tgt.moveTarget = null;
            tgt.attackTarget = caster;
            caster.specialStat++;
          } else if (tgt.isNeutral) {
            tgt.attackTarget = caster;
          } else {
            tgt.target = caster;
          }
          state.slashFx.push({ type: 'rammusTaunt', x: tgt.x, y: tgt.y - 14, target: tgt, life: 0.45, maxLife: 0.45 });
          addFloatText(tgt.x, tgt.y - 24, 'KHIÊU KHÍCH!', '#fb923c', 14);
        }
        SFX.rammusE();
        return true;
      }

      if (slot === 'R') {
        if (caster.mana < 80) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        const maxRange = clamp(240 + (stats.ms - 220) * 1.15, 240, 480);
        const d = clamp(dist(caster.x, caster.y, tx, ty), 55, maxRange);
        const fromQ = caster.rammusQTimer > 0;
        caster.rammusQTimer = 0;
        caster.rammusQAge = 0;
        caster.mana -= 80;
        caster.cds.R = caster.maxCds.R;
        caster.facing = angle;
        caster.moveTarget = null;
        caster.attackTarget = null;
        caster.standAttack = false;
        caster.rammusRJump = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * d,
          ey: caster.y + Math.sin(angle) * d,
          t: 0, dur: 0.42, fromQ
        };
        spawnParticles(caster.x, caster.y - 12, 18, '#f59e0b', 145, 0.38, 3.8);
        addFloatText(caster.x, caster.y - 28, 'CÚ NHẢY CHẤN ĐỘNG!', '#f59e0b', 15.5);
        return true;
      }
    }

    // ======================= LEBLANC SKILLS =======================
    if (caster.id === 'leblanc') {
      if (slot === 'Q' || slot === 'W' || slot === 'E') {
        return castLbSkill(caster, slot, false, tx, ty);
      }
      if (slot === 'R') {
        if (!caster.lbLastSkill) {
          addFloatText(caster.x, caster.y - 20, 'Chưa có chiêu để Mô Phỏng!', '#e879f9', 12);
          return false;
        }
        return castLbSkill(caster, caster.lbLastSkill, true, tx, ty);
      }
    }

    // ======================= LOCKE SKILLS =======================
    if (caster.id === 'locke') {
      if (slot === 'Q') {
        if (caster.mana < 55) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 55;
        caster.cds.Q = caster.maxCds.Q;
        caster.lockeQCharges = 2;
        caster.lockeQWindow = 4.0;
        caster.lockeQSubCd = 0.25;
        fireLockeNail(caster, angle);
        return true;
      }
      if (slot === 'W') {
        if (caster.mana < 55) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 55;
        caster.cds.W = caster.maxCds.W;
        caster.lockeWTimer = 3.5;
        caster.lockeWAge = 0;
        caster.lockeWStored = 0;
        spawnParticles(caster.x, caster.y - 12, 16, '#67e8f9', 135, 0.36, 3.6);
        addFloatText(caster.x, caster.y - 24, 'THIÊU HỒN HUYẾT TẾ!', '#67e8f9', 14);
        SFX.lockeW();
        return true;
      }
      if (slot === 'E') {
        if (caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 45;
        caster.cds.E = caster.maxCds.E;
        const d = clamp(dist(caster.x, caster.y, tx, ty), 55, 260);
        caster.facing = angle;
        caster.moveTarget = null;
        caster.attackTarget = null;
        caster.standAttack = false;
        caster.lockeEDash = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * d,
          ey: caster.y + Math.sin(angle) * d,
          t: 0, dur: 0.18, hitIds: new Set()
        };
        SFX.lockeE();
        return true;
      }
      if (slot === 'R') {
        if (caster.mana < 90) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 90;
        caster.cds.R = caster.maxCds.R;
        const d = Math.min(440, dist(caster.x, caster.y, tx, ty));
        const zx = clamp(caster.x + Math.cos(angle) * d, 76, W - 76);
        const zy = clamp(caster.y + Math.sin(angle) * d, 140, H - 80);
        caster.facing = angle;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (e.alive && dist(zx, zy, e.x, e.y) <= 138 + e.r * 0.5) {
            if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) {
              e.slowTimer = Math.max(e.slowTimer, 1.2);
            }
          }
        }
        state.lockeZones.push({ owner: caster, x: zx, y: zy, r: 138, delay: 0.55, maxDelay: 0.55 });
        spawnParticles(zx, zy - 8, 16, '#94a3b8', 135, 0.42, 3.6);
        addFloatText(caster.x, caster.y - 26, 'NGỤC MÔN TỎA HỒN!', '#cbd5e1', 15.5);
        return true;
      }
    }

    // ======================= SHYVANA SKILLS =======================
    if (caster.id === 'shyvana') {
      if (slot === 'Q') {
        caster.cds.Q = caster.maxCds.Q;
        caster.shyQCharges = caster.shyDragon ? 3 : 2;
        caster.shyQStep = 0;
        caster.shyQWindow = 4.0;
        caster.aaCd = 0;
        spawnParticles(caster.x, caster.y - 12, 12, '#f97316', 120, 0.30, 3.2);
        addFloatText(caster.x, caster.y - 22, caster.shyDragon ? 'TÀN HỎA x3!' : 'TÀN HỎA KÍCH!', '#fb923c', 13.5);
        SFX.shyQ();
        return true;
      }
      if (slot === 'W') {
        caster.cds.W = caster.maxCds.W;
        caster.shyWTimer = 2.2;
        caster.shyWAge = 0;
        const sh = 85 + (caster.level - 1) * 10 + 0.08 * caster.maxHp;
        caster.shield = Math.max(caster.shield, sh);
        caster.shieldTimer = Math.max(caster.shieldTimer, 2.2);
        spawnParticles(caster.x, caster.y - 12, 16, '#fb923c', 135, 0.34, 3.6);
        addFloatText(caster.x, caster.y - 22, 'KHIÊN HỎA NGỤC!', '#fb923c', 13.5);
        SFX.shyW();
        return true;
      }
      if (slot === 'E') {
        caster.cds.E = caster.maxCds.E;
        caster.facing = angle;
        state.projectiles.push({
          type: 'shyE', owner: caster, isDragon: caster.shyDragon,
          hitIds: new Set(), trailAcc: 0,
          x: caster.x + Math.cos(angle) * 20,
          y: caster.y - 14 + Math.sin(angle) * 20,
          prevX: caster.x, prevY: caster.y - 14,
          vx: Math.cos(angle) * (caster.shyDragon ? 720 : 660),
          vy: Math.sin(angle) * (caster.shyDragon ? 720 : 660),
          r: caster.shyDragon ? 22 : 16,
          distLeft: 440,
          dmg: 78 * lm + 0.65 * stats.ad,
          spin: angle
        });
        SFX.shyE();
        return true;
      }
      if (slot === 'R') {
        if (caster.shyDragon || caster.shyFury < 100) {
          addFloatText(caster.x, caster.y - 20, caster.shyDragon ? 'Đang ở Dạng Rồng!' : 'Cần 100 Nộ Long!', '#fb923c', 12.5);
          return false;
        }
        caster.cds.R = caster.maxCds.R;
        const d = clamp(dist(caster.x, caster.y, tx, ty), 80, 360);
        caster.facing = angle;
        caster.moveTarget = null;
        caster.attackTarget = null;
        caster.standAttack = false;
        caster.shyRJump = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * d,
          ey: caster.y + Math.sin(angle) * d,
          t: 0, dur: 0.36, hitIds: new Set()
        };
        spawnParticles(caster.x, caster.y - 12, 24, '#f97316', 175, 0.44, 4.2);
        addFloatText(caster.x, caster.y - 28, 'HÓA RỒNG!!', '#f97316', 16.5);
        SFX.shyR();
        return true;
      }
    }

    // ======================= BLITZCRANK SKILLS =======================
    if (caster.id === 'blitzcrank') {
      if (slot === 'Q') {
        if (caster.mana < 85) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 85;
        caster.cds.Q = caster.maxCds.Q;
        caster.facing = angle;
        caster.blitzQCastLock = 0.16;
        caster.moveTarget = null;
        caster.attackTarget = null;
        state.projectiles.push({
          type: 'blitzQ', owner: caster,
          sx: caster.x, sy: caster.y,
          x: caster.x + Math.cos(angle) * 20,
          y: caster.y - 14 + Math.sin(angle) * 20,
          prevX: caster.x, prevY: caster.y - 14,
          vx: Math.cos(angle) * 880,
          vy: Math.sin(angle) * 880,
          r: 16, distLeft: 475,
          dmg: 90 * lm + 0.45 * stats.ad,
          spin: angle
        });
        SFX.blitzQ();
        return true;
      }
      if (slot === 'W') {
        if (caster.mana < 60) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 60;
        caster.cds.W = caster.maxCds.W;
        caster.blitzWTimer = 4.0;
        caster.blitzWSlowTimer = 0;
        spawnParticles(caster.x, caster.y - 12, 16, '#fde047', 145, 0.36, 3.6);
        addFloatText(caster.x, caster.y - 22, 'TĂNG TỐC!', '#fde047', 14);
        SFX.blitzW();
        return true;
      }
      if (slot === 'E') {
        if (caster.mana < 25) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 25;
        caster.cds.E = caster.maxCds.E;
        caster.blitzEEmpowered = 5.0;
        caster.aaCd = 0;
        spawnParticles(caster.x, caster.y - 12, 12, '#fde047', 110, 0.28, 3.2);
        addFloatText(caster.x, caster.y - 22, 'ĐẤM MÓC SẴN SÀNG!', '#fde047', 13);
        SFX.blitzZap();
        return true;
      }
      if (slot === 'R') {
        if (caster.mana < 85) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 85;
        caster.cds.R = caster.maxCds.R;
        const rad = 215;
        const dmg = 145 * lm + 0.65 * stats.ad;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(caster.x, caster.y, e.x, e.y) <= rad + e.r * 0.5) {
            if (e.shield > 0) {
              e.shield = 0;
              if (e.isChamp) e.shieldTimer = 0;
              addFloatText(e.x, e.y - 28, 'PHÁ LÁ CHẮN!', '#7ef9ff', 13);
            }
            dealDamage(caster, e, dmg, 'magic', false, false);
            if (e.alive) {
              if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) {
                addFloatText(e.x, e.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
              } else {
                clearInterruptibleStates(e);
                e.silenceTimer = Math.max(e.silenceTimer, 0.85);
                if (e.isChamp) addFloatText(e.x, e.y - 22, 'CÂM LẶNG!', '#7ef9ff', 13.5);
              }
            }
          }
        }
        state.slashFx.push({ type: 'blitzR', x: caster.x, y: caster.y, radius: rad, life: 0.36, maxLife: 0.36 });
        spawnParticles(caster.x, caster.y - 12, 26, '#7ef9ff', 195, 0.44, 4.2);
        triggerShake(6, 0.18);
        SFX.blitzR();
        return true;
      }
    }

    // ======================= LUCIAN SKILLS =======================
    if (caster.id === 'lucian') {
      if (slot === 'Q') {
        if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        const tgt = findCursorTarget(caster, tx, ty, 285, { enemyChamp: true, enemyMinions: true });
        if (!tgt) {
          addFloatText(caster.x, caster.y, 'Cần mục tiêu trong tầm (285)!', '#bae6fd', 11.5);
          return false;
        }
        caster.mana -= 50;
        caster.cds.Q = caster.maxCds.Q;
        caster.lucianPassive = 3.5;
        const bAng = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        caster.facing = bAng;
        const ex = caster.x + Math.cos(bAng) * 430;
        const ey = caster.y + Math.sin(bAng) * 430;
        const qRaw = 92 * lm + 0.90 * stats.ad;
        for (const e of getEnemyUnits(caster.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (pointToSegDist(e.x, e.y, caster.x, caster.y, ex, ey) <= e.r + 22) {
            dealDamage(caster, e, qRaw, 'phys', false, false);
            spawnParticles(e.x, e.y - 10, e.isChamp ? 10 : 4, '#bae6fd', 135, 0.28, 3.0);
          }
        }
        state.slashFx.push({ type: 'lucianQ', x: caster.x, y: caster.y, ex, ey, life: 0.24, maxLife: 0.24 });
        SFX.lucianQ();
        return true;
      }
      if (slot === 'W') {
        if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 50;
        caster.cds.W = caster.maxCds.W;
        caster.lucianPassive = 3.5;
        caster.facing = angle;
        state.projectiles.push({
          type: 'lucianW', owner: caster,
          x: caster.x + Math.cos(angle) * 18,
          y: caster.y - 14 + Math.sin(angle) * 18,
          prevX: caster.x, prevY: caster.y - 14,
          vx: Math.cos(angle) * 740,
          vy: Math.sin(angle) * 740,
          r: 13, distLeft: 420, spin: angle
        });
        SFX.lucianW();
        return true;
      }
      if (slot === 'E') {
        if (caster.mana < 35) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 35;
        caster.cds.E = caster.maxCds.E;
        caster.lucianPassive = 3.5;
        caster.slowTimer = 0;
        caster.blitzWSlowTimer = 0;
        caster.lucianR = null;
        caster.aaCd = 0;
        const d = clamp(dist(caster.x, caster.y, tx, ty), 55, 175);
        caster.facing = angle;
        caster.moveTarget = null;
        caster.attackTarget = null;
        caster.standAttack = false;
        caster.lucianEDash = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * d,
          ey: caster.y + Math.sin(angle) * d,
          t: 0, dur: 0.16
        };
        SFX.lucianE();
        return true;
      }
      if (slot === 'R') {
        if (caster.mana < 85) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 85;
        caster.cds.R = caster.maxCds.R;
        caster.lucianPassive = 3.5;
        caster.facing = angle;
        caster.lucianR = { timer: 2.6, maxTimer: 2.6, angle, shotAcc: 0.01 };
        addFloatText(caster.x, caster.y - 26, 'THANH TRỪNG!', '#7ef9ff', 16);
        spawnParticles(caster.x + Math.cos(angle) * 16, caster.y - 12, 16, '#bae6fd', 150, 0.36, 3.6);
        return true;
      }
    }

    // ======================= NAAFIRI SKILLS =======================
    if (caster.id === 'naafiri') {
      if (slot === 'Q') {
        if (caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 45;
        caster.cds.Q = caster.maxCds.Q;
        caster.naafiriQWindow = 4.0;
        caster.naafiriQSubCd = 0.28;
        fireNaafiriDagger(caster, angle, false);
        return true;
      }
      if (slot === 'W') {
        if (caster.mana < 60) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 60;
        caster.cds.W = caster.maxCds.W;
        caster.untargetableTimer = Math.max(caster.untargetableTimer, 1.0);
        caster.naafiriWTimer = 5.0;
        spawnNaafiriHound(caster, true);
        spawnNaafiriHound(caster, true);
        state.slashFx.push({ type: 'naafiriW', x: caster.x, y: caster.y, life: 0.45, maxLife: 0.45 });
        spawnParticles(caster.x, caster.y - 14, 24, '#ef4444', 175, 0.45, 4.0);
        addFloatText(caster.x, caster.y - 26, 'TIẾNG GỌI BẦY ĐÀN!', '#f87171', 15);
        SFX.naafiriW();
        return true;
      }
      if (slot === 'E') {
        if (caster.mana < 45) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        caster.mana -= 45;
        caster.cds.E = caster.maxCds.E;
        const d = clamp(dist(caster.x, caster.y, tx, ty), 55, 245);
        caster.facing = angle;
        caster.moveTarget = null; caster.attackTarget = null; caster.standAttack = false;
        caster.naafiriEDash = {
          sx: caster.x, sy: caster.y,
          ex: caster.x + Math.cos(angle) * d,
          ey: caster.y + Math.sin(angle) * d,
          t: 0, dur: 0.18, hitIds: new Set()
        };
        SFX.naafiriE();
        return true;
      }
      if (slot === 'R') {
        if (caster.mana < 85) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
        const tgt = findCursorTarget(caster, tx, ty, 490, { enemyChamp: true, enemyMinions: true });
        if (!tgt) {
          addFloatText(caster.x, caster.y, 'Cần chọn mục tiêu trong tầm (490)!', '#fca5a5', 11.5);
          return false;
        }
        caster.mana -= 85;
        caster.cds.R = caster.maxCds.R;
        caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
        caster.moveTarget = null; caster.attackTarget = null; caster.standAttack = false;
        caster.naafiriRWindup = { target: tgt, t: 0, dur: 0.45, isRecast: false };
        addFloatText(caster.x, caster.y - 26, 'TRUY ĐUỔI!', '#ef4444', 15.5);
        spawnParticles(caster.x, caster.y - 12, 18, '#ef4444', 145, 0.38, 3.6);
        SFX.naafiriR();
        return true;
      }
    }

    // ======================= JAYCE SKILLS =======================
    if (caster.id === 'jayce') {
      const isHammer = caster.jayceForm === 'hammer';
      if (slot === 'R') {
        caster.cds.R = caster.maxCds.R;
        const prevCds = { Q: caster.cds.Q, W: caster.cds.W, E: caster.cds.E };
        caster.cds.Q = caster.jayceOtherCds.Q;
        caster.cds.W = caster.jayceOtherCds.W;
        caster.cds.E = caster.jayceOtherCds.E;
        caster.jayceOtherCds = prevCds;
        caster.jayceForm = isHammer ? 'cannon' : 'hammer';
        caster.maxCds = {
          ...caster.maxCds,
          Q: caster.jayceForm === 'hammer' ? 7.5 : 7.0,
          W: caster.jayceForm === 'hammer' ? 9.0 : 8.5,
          E: caster.jayceForm === 'hammer' ? 11.5 : 11.0
        };
        caster.jaycePassMs = 1.25;
        caster.jayceFormProc = 4.0;
        state.slashFx.push({ type: 'jayceSwap', x: caster.x, y: caster.y, toHammer: caster.jayceForm === 'hammer', life: 0.30, maxLife: 0.30 });
        spawnParticles(caster.x, caster.y - 14, 16, caster.jayceForm === 'hammer' ? '#fde047' : '#38bdf8', 145, 0.34, 3.6);
        addFloatText(caster.x, caster.y - 26, caster.jayceForm === 'hammer' ? 'BÚA THỦY NGÂN!' : 'PHÁO THỦY NGÂN!', '#7ef9ff', 14);
        SFX.jayceTransform();
        if (caster === getPlayer()) drawSkillIcons();
        return true;
      }
      if (!isHammer) {
        if (slot === 'Q') {
          if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
          caster.mana -= 50;
          caster.cds.Q = caster.maxCds.Q;
          caster.facing = angle;
          state.projectiles.push({
            type: 'jayceQ', owner: caster, boosted: false,
            x: caster.x + Math.cos(angle) * 20,
            y: caster.y - 14 + Math.sin(angle) * 20,
            prevX: caster.x, prevY: caster.y - 14,
            vx: Math.cos(angle) * 680, vy: Math.sin(angle) * 680,
            r: 14, distLeft: 440,
            dmg: 82 * lm + 0.90 * stats.ad,
            spin: angle
          });
          SFX.jayceQ();
          return true;
        }
        if (slot === 'W') {
          if (caster.mana < 40) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
          caster.mana -= 40;
          caster.cds.W = caster.maxCds.W;
          caster.jayceWCharges = 3;
          caster.jayceWChargeTimer = 4.0;
          caster.aaCd = 0;
          spawnParticles(caster.x, caster.y - 14, 14, '#fde047', 125, 0.30, 3.2);
          addFloatText(caster.x, caster.y - 24, 'TÍCH TỤ x3!', '#fde047', 13.5);
          SFX.jayceW();
          return true;
        }
        if (slot === 'E') {
          if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
          caster.mana -= 50;
          caster.cds.E = caster.maxCds.E;
          caster.facing = angle;
          const gd = clamp(dist(caster.x, caster.y, tx, ty), 40, 250);
          const gx = clamp(caster.x + Math.cos(angle) * gd, 50, W - 50);
          const gy = clamp(caster.y + Math.sin(angle) * gd, 130, H - 50);
          const px = -Math.sin(angle), py = Math.cos(angle), hw = 68;
          state.jayceGates.push({
            owner: caster, cx: gx, cy: gy,
            x1: gx - px * hw, y1: gy - py * hw,
            x2: gx + px * hw, y2: gy + py * hw,
            life: 4.0, maxLife: 4.0
          });
          if (gd <= 85) caster.jayceGateMs = Math.max(caster.jayceGateMs, 2.0);
          spawnParticles(gx, gy - 8, 16, '#38bdf8', 135, 0.34, 3.4);
          SFX.jayceE();
          return true;
        }
      } else {
        if (slot === 'Q') {
          if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
          const tgt = findCursorTarget(caster, tx, ty, 330, { enemyChamp: true, enemyMinions: true });
          if (!tgt) {
            addFloatText(caster.x, caster.y, 'Cần mục tiêu trong tầm (330)!', '#bae6fd', 11.5);
            return false;
          }
          caster.mana -= 50;
          caster.cds.Q = caster.maxCds.Q;
          caster.moveTarget = null; caster.attackTarget = tgt; caster.standAttack = false;
          const jd = dist(caster.x, caster.y, tgt.x, tgt.y);
          caster.facing = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
          caster.jayceQJump = {
            sx: caster.x, sy: caster.y, target: tgt,
            lx: tgt.x, ly: tgt.y, t: 0, dur: clamp(jd / 960, 0.16, 0.30)
          };
          SFX.jayceE();
          return true;
        }
        if (slot === 'W') {
          if (caster.mana < 40) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
          caster.mana -= 40;
          caster.cds.W = caster.maxCds.W;
          caster.jayceWTimer = 4.0;
          caster.jayceWTick = 0.01;
          spawnParticles(caster.x, caster.y - 12, 16, '#7ef9ff', 145, 0.34, 3.4);
          addFloatText(caster.x, caster.y - 24, 'SẤM CHỚP!', '#7ef9ff', 13.5);
          SFX.jayceW();
          return true;
        }
        if (slot === 'E') {
          if (caster.mana < 50) { addFloatText(caster.x, caster.y, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
          const tgt = findCursorTarget(caster, tx, ty, 128, { enemyChamp: true, enemyMinions: true });
          if (!tgt) {
            addFloatText(caster.x, caster.y, 'Cần áp sát địch để Lôi Phạt!', '#bae6fd', 11.5);
            return false;
          }
          caster.mana -= 50;
          caster.cds.E = caster.maxCds.E;
          const kAng = Math.atan2(tgt.y - caster.y, tgt.x - caster.x);
          caster.facing = kAng;
          const eDmg = 85 * lm + Math.min((tgt.isMinion || tgt.isNeutral) ? 180 : 280, tgt.maxHp * 0.12);
          dealDamage(caster, tgt, eDmg, 'magic', false, false);
          if (tgt.alive && !tgt.isTurret) {
            if (tgt.isNeutral && tgt.boss) {
              addFloatText(tgt.x, tgt.y - 22, 'MIỄN ĐẨY LÙI!', '#fde047', 13.5);
            } else if (tgt.isChamp && tgt.id === 'olaf' && tgt.rBuffTimer > 0) {
              addFloatText(tgt.x, tgt.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
            } else {
              const minY = state.gameMode === '1v1' ? 140 : 40;
              const maxY = state.gameMode === '1v1' ? H - 70 : H - 40;
              const ex = clamp(tgt.x + Math.cos(kAng) * 165, 48, W - 48);
              const ey = clamp(tgt.y + Math.sin(kAng) * 165, minY, maxY);
              if (tgt.isChamp) {
                clearInterruptibleStates(tgt);
                addFloatText(tgt.x, tgt.y - 24, 'LÔI PHẠT! ĐẨY LÙI!', '#7ef9ff', 14);
              }
              tgt.blitzGrab = { sx: tgt.x, sy: tgt.y, ex, ey, t: 0, dur: 0.18, ignoreCat: false, col: '#38bdf8' };
            }
          }
          state.slashFx.push({ type: 'jayceHammerE', x: tgt.x, y: tgt.y, angle: kAng, life: 0.30, maxLife: 0.30 });
          spawnParticles(tgt.x, tgt.y - 12, 18, '#7ef9ff', 165, 0.34, 3.6);
          triggerShake(5.5, 0.16);
          SFX.jayceHammerE();
          return true;
        }
      }
    }
    return false;
  }

  function performBasicAttack(attacker, target) {
    if (!target || !target.alive || target.untargetableTimer > 0 || isUnitStealthed(target)) return;
    if ((attacker.id === 'rammus' && attacker.rammusQTimer > 0) || attacker.lucianR || attacker.fearTimer > 0 || attacker.blitzGrab) return;
    const stats = getEffectiveStats(attacker);
    attacker.aaCd = 1.0 / stats.as;
    const atkPlugin = CHAMPIONS[attacker.id];
    if (atkPlugin && typeof atkPlugin.onBasicAttack === 'function') {
      const handled = atkPlugin.onBasicAttack(attacker, target, stats, champApi);
      if (handled) return;
    }

    if (attacker.id === 'ezreal') {
      attacker.aaAnim = 0.20;
      attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      state.projectiles.push({
        type: 'ezAuto', owner: attacker, target,
        x: attacker.x + Math.cos(attacker.facing) * 18,
        y: attacker.y - 16 + Math.sin(attacker.facing) * 18,
        prevX: attacker.x, prevY: attacker.y - 16,
        vx: Math.cos(attacker.facing) * 760,
        vy: Math.sin(attacker.facing) * 760,
        r: 9, distLeft: 380, raw: stats.ad, isCrit: false, spin: attacker.facing
      });
      SFX.ezAuto();
      return;
    }

    if (attacker.id === 'vayne') {
      attacker.aaAnim = 0.20;
      attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      attacker.vayneStealthTimer = 0;
      let rawV = stats.ad;
      let qEmp = false;
      if (attacker.vayneQEmpowered > 0) {
        attacker.vayneQEmpowered = 0;
        qEmp = true;
        rawV += stats.ad * (target.isTurret ? 0.50 : 0.75);
      }
      state.projectiles.push({
        type: 'vayneAuto', owner: attacker, target,
        x: attacker.x + Math.cos(attacker.facing) * 18,
        y: attacker.y - 16 + Math.sin(attacker.facing) * 18,
        prevX: attacker.x, prevY: attacker.y - 16,
        vx: Math.cos(attacker.facing) * 820,
        vy: Math.sin(attacker.facing) * 820,
        r: qEmp ? 11 : 9, distLeft: 380, raw: rawV, qEmp, isCrit: qEmp, spin: attacker.facing
      });
      SFX.vayneAuto();
      return;
    }

    if (attacker.id === 'leblanc') {
      attacker.aaAnim = 0.20;
      attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      state.projectiles.push({
        type: 'lbAuto', owner: attacker, target,
        x: attacker.x + Math.cos(attacker.facing) * 18,
        y: attacker.y - 16 + Math.sin(attacker.facing) * 18,
        prevX: attacker.x, prevY: attacker.y - 16,
        vx: Math.cos(attacker.facing) * 780,
        vy: Math.sin(attacker.facing) * 780,
        r: 8.5, distLeft: 420, raw: stats.ad, isCrit: false, spin: attacker.facing
      });
      SFX.ezAuto();
      return;
    }

    if (attacker.id === 'lucian') {
      attacker.aaAnim = 0.20;
      attacker.aaSwingDir *= -1;
      attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      state.projectiles.push({
        type: 'lucianAuto', owner: attacker, target,
        x: attacker.x + Math.cos(attacker.facing) * 18,
        y: attacker.y - 16 + Math.sin(attacker.facing) * 18,
        prevX: attacker.x, prevY: attacker.y - 16,
        vx: Math.cos(attacker.facing) * 820,
        vy: Math.sin(attacker.facing) * 820,
        r: 8.5, distLeft: 420, raw: stats.ad, isSecond: false, isCrit: false, spin: attacker.facing
      });
      if (attacker.lucianPassive > 0) {
        attacker.lucianPassive = 0;
        attacker.lucianSecondShotQueue = { target, delay: 0.11 };
      }
      SFX.lucianAuto();
      return;
    }

    if (attacker.id === 'jayce' && attacker.jayceForm === 'cannon') {
      attacker.aaAnim = 0.20;
      attacker.aaSwingDir *= -1;
      attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      let rawJ = stats.ad;
      if (attacker.jayceWCharges > 0) {
        attacker.jayceWCharges--;
        rawJ *= 1.05;
        if (attacker.jayceWCharges <= 0) attacker.jayceWChargeTimer = 0;
      }
      const isProc = !target.isTurret && attacker.jayceFormProc > 0;
      if (isProc) attacker.jayceFormProc = 0;
      state.projectiles.push({
        type: 'jayceAuto', owner: attacker, target,
        x: attacker.x + Math.cos(attacker.facing) * 18,
        y: attacker.y - 16 + Math.sin(attacker.facing) * 18,
        prevX: attacker.x, prevY: attacker.y - 16,
        vx: Math.cos(attacker.facing) * 800, vy: Math.sin(attacker.facing) * 800,
        r: 8.5, distLeft: 420, raw: rawJ, isProc, isCrit: false, spin: attacker.facing
      });
      SFX.jayceAuto();
      return;
    }

    if (!BUILTIN_MELEE_IDS.has(attacker.id) && getEffectiveAttackRange(attacker) >= 130) {
      attacker.aaAnim = 0.20;
      attacker.aaSwingDir *= -1;
      attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      const canCritP = !target.isTurret;
      const isCritP = canCritP && (Math.random() < attacker.critChance);
      if (isCritP && target.isChamp) attacker.critsLanded++;
      const rawP = stats.ad * (isCritP ? attacker.critMult : 1.0);
      const aaSpd = (atkPlugin && Number.isFinite(atkPlugin.autoSpeed)) ? atkPlugin.autoSpeed : 800;
      const ownAaKey = `${attacker.id}AA`;
      const renderType = CHAMP_PROJECTILES[ownAaKey]
        ? ownAaKey
        : ((atkPlugin && atkPlugin.autoProjType && CHAMP_PROJECTILES[atkPlugin.autoProjType]) ? atkPlugin.autoProjType : null);
      state.projectiles.push({
        type: 'pluginAuto',
        renderType,
        color: (atkPlugin && atkPlugin.autoColor) || '#60a5fa',
        speed: aaSpd,
        owner: attacker,
        target,
        x: attacker.x + Math.cos(attacker.facing) * 18,
        y: attacker.y - 16 + Math.sin(attacker.facing) * 18,
        prevX: attacker.x, prevY: attacker.y - 16,
        vx: Math.cos(attacker.facing) * aaSpd,
        vy: Math.sin(attacker.facing) * aaSpd,
        r: 8.5,
        distLeft: Math.max(420, getEffectiveAttackRange(attacker) * 2.2),
        raw: rawP,
        isCrit: isCritP,
        spin: attacker.facing,
        angle: attacker.facing
      });
      if (typeof SFX[ownAaKey] === 'function') SFX[ownAaKey]();
      else SFX.ezAuto();
      return;
    }

    if (target.isChamp && target.id === 'jax' && target.jaxETimer > 0) {
      attacker.aaAnim = 0.22;
      attacker.aaSwingDir *= -1;
      attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);
      triggerJaxDodge(target);
      return;
    }

    if (attacker.id === 'trundle' && attacker.qEmpowered > 0) {
      executeTrundleChomp(attacker, target);
      return;
    }

    attacker.aaAnim = 0.22;
    attacker.aaSwingDir *= -1;
    attacker.facing = Math.atan2(target.y - attacker.y, target.x - attacker.x);

    const canCrit = !target.isTurret;
    const isCrit = canCrit && (Math.random() < attacker.critChance);
    if (isCrit && target.isChamp) attacker.critsLanded++;
    let raw = stats.ad * (isCrit ? attacker.critMult : 1.0);

    let blitzEProc = false;
    if (attacker.id === 'blitzcrank' && attacker.blitzEEmpowered > 0) {
      attacker.blitzEEmpowered = 0;
      blitzEProc = true;
      raw = stats.ad * (target.isTurret ? 1.40 : 1.95);
    }
    if (attacker.id === 'jayce' && attacker.jayceWCharges > 0) {
      attacker.jayceWCharges--;
      raw *= 1.05;
      if (attacker.jayceWCharges <= 0) attacker.jayceWChargeTimer = 0;
    }

    let yiDoubleProc = false;
    if (attacker.id === 'masteryi') {
      attacker.cds.Q = Math.max(0, attacker.cds.Q - 1.0);
      if (attacker.yiPStacks >= 3) {
        attacker.yiPStacks = 0;
        attacker.yiPTimer = 0;
        yiDoubleProc = true;
        attacker.yiDoubleStrikeQueue = { target, delay: 0.10 };
      } else {
        attacker.yiPStacks++;
        attacker.yiPTimer = 4.5;
      }
    }

    let jaxWProc = false, jaxRProc = false;
    if (attacker.id === 'jax') {
      attacker.jaxPStacks = Math.min(8, attacker.jaxPStacks + 1);
      attacker.jaxPTimer = 3.5;
      if (attacker.jaxWEmpowered > 0) {
        attacker.jaxWEmpowered = 0;
        jaxWProc = true;
      }
      if (!target.isTurret) {
        attacker.jaxRCount++;
        attacker.jaxRTimer = 3.0;
        const thresh = attacker.jaxRBuffTimer > 0 ? 2 : 3;
        if (attacker.jaxRCount >= thresh) {
          attacker.jaxRCount = 0;
          jaxRProc = true;
        }
      }
    }

    let j4Proc = false;
    if (attacker.id === 'jarvaniv' && !target.isTurret && target.j4PassiveCd <= 0) {
      j4Proc = true;
      raw += target.hp * 0.08;
      target.j4PassiveCd = target.isChamp ? 6.0 : 3.0;
      if (target.isChamp) {
        attacker.specialStat++;
        addFloatText(target.x, target.y - 24, 'THƯƠNG THUẬT!', '#fde047', 13);
      }
      spawnParticles(target.x, target.y - 12, target.isChamp ? 14 : 6, '#fde047', 145, 0.34, 3.6);
    }

    let xzQ3 = false;
    if (attacker.id === 'xinzhao') {
      if (target.isChamp) target.challengedTimer = 3.5;
      if (attacker.qCharges > 0) {
        raw += 26 * lvlMult(attacker) + 0.25 * stats.ad;
        attacker.cds.W = Math.max(0, attacker.cds.W - 1.0);
        attacker.cds.E = Math.max(0, attacker.cds.E - 1.0);
        attacker.cds.R = Math.max(0, attacker.cds.R - 1.0);
        attacker.qCharges--;
        if (attacker.qCharges === 0) { attacker.qWindowTimer = 0; xzQ3 = true; }
      }
    }

    if (attacker.id === 'leesin' && attacker.flurryStacks > 0) {
      const refund = attacker.flurryStacks === 2 ? 20 : 10;
      attacker.energy = Math.min(attacker.maxEnergy, attacker.energy + refund);
      attacker.flurryStacks--;
      if (attacker.flurryStacks <= 0) attacker.flurryTimer = 0;
      addFloatText(attacker.x, attacker.y - 16, `+${refund} NN`, '#fde047', 11);
    }

    let rivenPProc = false;
    if (attacker.id === 'riven' && attacker.rivenPStacks > 0) {
      attacker.rivenPStacks--;
      if (attacker.rivenPStacks <= 0) attacker.rivenPTimer = 0;
      rivenPProc = true;
      const pMult = 0.26 + 0.014 * (attacker.level - 1);
      raw += stats.ad * pMult * (target.isTurret ? 0.50 : 1.0);
      attacker.specialStat++;
    }

    const isAzakana = attacker.id === 'yone' && attacker.yoneAttackCount === 1;
    if (attacker.id === 'yone') attacker.yoneAttackCount = isAzakana ? 0 : 1;

    if (isAzakana) {
      dealDamage(attacker, target, raw * 0.5, 'phys', isCrit, false);
      if (target.alive) dealDamage(attacker, target, raw * 0.5, 'magic', isCrit, false);
    } else {
      dealDamage(attacker, target, raw, 'phys', isCrit || blitzEProc || (j4Proc && target.isChamp), attacker.id === 'olaf');
    }

    if (blitzEProc && target.alive && !target.isTurret) {
      if (target.isChamp && target.id === 'olaf' && target.rBuffTimer > 0) {
        addFloatText(target.x, target.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
      } else {
        clearInterruptibleStates(target);
        target.airborneTimer = Math.max(target.airborneTimer, 1.0);
        if (target.isChamp) addFloatText(target.x, target.y - 24, 'ĐẤM MÓC! HẤT TUNG!', '#fde047', 14);
      }
      spawnParticles(target.x, target.y - 12, 16, '#fde047', 165, 0.36, 3.8);
      triggerShake(4.5, 0.14);
    }
    if (attacker.id === 'blitzcrank' && !target.isTurret && target.alive && attacker.cds.R <= 0) {
      target.blitzRMark = { owner: attacker, timer: 1.0, dmg: 42 * lvlMult(attacker) + 0.25 * stats.ad };
    }

    if (attacker.id === 'shyvana') {
      attacker.shyFury = Math.min(100, attacker.shyFury + (attacker.shyDragon ? 3 : 5));
      attacker.cds.Q = Math.max(0, attacker.cds.Q - 1.25);
      if (target.alive && !target.isTurret) {
        const pOnHit = Math.min(target.isMinion ? 35 : 999, target.maxHp * 0.025);
        dealDamage(attacker, target, pOnHit, 'magic', false, false);
      }
      if (attacker.shyQCharges > 0 && target.alive) {
        attacker.shyQCharges--;
        attacker.shyQStep++;
        attacker.shyQWindow = 4.0;
        if (attacker.shyDragon && attacker.shyQStep === 3) {
          const bitePhys = 0.65 * stats.ad;
          const biteMag = Math.min(target.isMinion ? 85 : 999, target.maxHp * 0.08);
          dealDamage(attacker, target, bitePhys, 'phys', true, false);
          if (target.alive && !target.isTurret) dealDamage(attacker, target, biteMag, 'magic', false, false);
          addFloatText(target.x, target.y - 24, 'LONG TRẢO CẮN!', '#f97316', 14);
          spawnParticles(target.x, target.y - 12, 16, '#f97316', 165, 0.36, 3.8);
        } else {
          const cleavePhys = 0.35 * stats.ad;
          const cleaveMag = target.maxHp * 0.035;
          for (const e of getEnemyUnits(attacker.team, false)) {
            if (!e.alive || e.untargetableTimer > 0) continue;
            if (dist(target.x, target.y, e.x, e.y) <= 105 + e.r * 0.5) {
              dealDamage(attacker, e, cleavePhys, 'phys', false, false);
              if (e.alive) dealDamage(attacker, e, Math.min(e.isMinion ? 45 : 999, cleaveMag), 'magic', false, false);
            }
          }
          state.slashFx.push({ type: 'shyQ', x: attacker.x, y: attacker.y, angle: attacker.facing, isDragon: attacker.shyDragon, life: 0.22, maxLife: 0.22 });
        }
        if (attacker.shyQCharges <= 0) { attacker.shyQWindow = 0; attacker.shyQStep = 0; }
      }
    }

    if (attacker.id === 'locke' && target.alive) {
      const missingRatio = clamp(1 - target.hp / target.maxHp, 0, 1);
      const pRaw = (10 + attacker.level * 2.5 + 0.14 * stats.ad) * (1 + 1.2 * missingRatio) * (target.isTurret ? 0.5 : 1.0);
      dealDamage(attacker, target, pRaw, 'magic', false, false);
      if (target.alive && target.lockeNails && target.lockeNails.owner === attacker && target.lockeNails.timer > 0) {
        const st = target.lockeNails.stacks;
        target.lockeNails = null;
        const popDmg = (34 + attacker.level * 10) * st;
        attacker.specialStat += st;
        dealDamage(attacker, target, popDmg, 'magic', false, false, true);
        state.slashFx.push({ type: 'lockePop', x: target.x, y: target.y - 12, stacks: st, life: 0.34, maxLife: 0.34 });
        spawnParticles(target.x, target.y - 12, 14 + st * 4, '#67e8f9', 165, 0.36, 3.8);
        addFloatText(target.x, target.y - 26, `NỔ ${st} ĐINH!`, '#67e8f9', 14.5);
        SFX.lockePop();
      }
    }

    if (attacker.id === 'rammus' && target.alive) {
      const pRaw = (12 + attacker.level * 2.5 + stats.armor * 0.24) * (attacker.rammusWTimer > 0 ? 1.5 : 1.0) * (target.isTurret ? 0.5 : 1.0);
      dealDamage(attacker, target, pRaw, 'magic', false, false);
      spawnParticles(target.x, target.y - 10, 6, '#fbbf24', 110, 0.25, 3.0);
    }

    if (target.alive && target.isChamp && target.id === 'rammus') {
      triggerRammusThorns(target, attacker);
    }

    if (attacker.id === 'masteryi' && attacker.yiWujuTimer > 0 && target.alive && !target.isTurret) {
      const eTrue = 24 + (attacker.level - 1) * 3 + 0.25 * stats.ad;
      dealDamage(attacker, target, eTrue, 'true', false, false);
      spawnParticles(target.x, target.y - 12, 8, '#fef08a', 130, 0.26, 3.2);
    }

    if (attacker.id === 'jax' && target.alive) {
      const lm = lvlMult(attacker);
      if (jaxWProc) {
        const wRaw = (65 * lm + 0.45 * stats.ad) * (target.isTurret ? 0.5 : 1.0);
        dealDamage(attacker, target, wRaw, 'magic', false, false);
        spawnParticles(target.x, target.y - 14, 14, '#fde047', 150, 0.34, 3.8);
      }
      if (jaxRProc && target.alive) {
        const rProcRaw = 80 * lm + 0.45 * stats.ad;
        dealDamage(attacker, target, rProcRaw, 'magic', false, false);
        spawnParticles(target.x, target.y - 14, 18, '#c084fc', 175, 0.38, 4.2);
        if (target.isChamp) addFloatText(target.x, target.y - 26, 'BẬC THẦY!', '#e879f9', 14);
        triggerShake(4, 0.12);
      }
    }

    if (attacker.id === 'xinzhao') {
      if (xzQ3 && target.alive && !target.isTurret) {
        if (target.isChamp && target.id === 'olaf' && target.rBuffTimer > 0) {
          addFloatText(target.x, target.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
        } else {
          if (target.isChamp) { clearInterruptibleStates(target); }
          target.airborneTimer = Math.max(target.airborneTimer, 0.75);
          if (target.isChamp) addFloatText(target.x, target.y - 22, 'HẤT TUNG!', '#fde047', 14);
          spawnParticles(target.x, target.y - 10, 12, '#fde047', 150, 0.35, 3.8);
        }
      }
      triggerXinZhaoPassive(attacker, target);
    }

    if (attacker.id === 'zed' && target.alive && !target.isTurret && target.hp / target.maxHp <= 0.50) {
      if (target.isMinion || attacker.passiveCd <= 0) {
        if (target.isChamp) attacker.passiveCd = 8.0;
        dealDamage(attacker, target, target.maxHp * 0.09, 'magic', false, false);
        spawnParticles(target.x, target.y, target.isChamp ? 14 : 6, '#c084fc', 140, 0.32, 3.5);
        if (target.isChamp) addFloatText(target.x, target.y - 22, 'KHINH THƯỜNG!', '#d8b4fe', 13);
      }
    }

    if (attacker.id === 'naafiri' && target.alive) {
      commandNaafiriHounds(attacker, target);
    }
    if (attacker.id === 'jayce' && attacker.jayceForm === 'hammer') {
      if (!target.isTurret) {
        const mRec = 10 + 1.5 * attacker.level;
        attacker.mana = Math.min(attacker.maxMana, attacker.mana + mRec);
        if (target.alive && attacker.jayceFormProc > 0) {
          attacker.jayceFormProc = 0;
          dealDamage(attacker, target, 35 * lvlMult(attacker) + 0.30 * stats.ad, 'magic', false, false);
          spawnParticles(target.x, target.y - 12, 12, '#38bdf8', 135, 0.28, 3.2);
          if (target.isChamp) addFloatText(target.x, target.y - 24, 'ĐẬP SÉT!', '#7ef9ff', 13);
        }
      }
    }

    if (atkPlugin && typeof atkPlugin.onBasicAttackHit === 'function') {
      atkPlugin.onBasicAttackHit(attacker, target, raw, isCrit, champApi);
    }

    const fxType = attacker.id === 'yone' ? (isAzakana ? 'yoneAzakana' : 'yoneSteel')
      : ({ yasuo: 'katana', riven: 'rivenSlash', masteryi: 'yiSlash', olaf: 'axeSlash', zed: 'zedClaw', katarina: 'zedClaw', naafiri: 'zedClaw', trundle: 'iceClub', blitzcrank: 'iceClub', jayce: 'iceClub', leesin: 'leeStrike', rammus: 'leeStrike', locke: 'yoneSteel', shyvana: 'axeSlash', jax: 'jaxLamp' }[attacker.id] || 'spearHit');
    state.slashFx.push({
      type: fxType, x: attacker.x, y: attacker.y, angle: attacker.facing,
      dir: attacker.aaSwingDir, crit: isCrit || blitzEProc || xzQ3 || j4Proc || jaxWProc || jaxRProc || rivenPProc || (attacker.id === 'masteryi' && attacker.yiWujuTimer > 0) || (attacker.id === 'riven' && attacker.rivenRTimer > 0), life: 0.18, maxLife: 0.18
    });
    const partCol = attacker.id === 'yone' ? (isAzakana ? '#f43f5e' : '#7ef9ff')
      : attacker.id === 'riven' ? (rivenPProc || attacker.rivenRTimer > 0 ? '#4ade80' : '#a7f3d0')
      : attacker.id === 'masteryi' ? (attacker.yiWujuTimer > 0 ? '#fef08a' : '#86efac')
      : (attacker.id === 'jax' || attacker.id === 'blitzcrank') ? (jaxRProc ? '#e879f9' : '#fde047')
      : attacker.id === 'xinzhao' ? (xzQ3 ? '#fde047' : '#93c5fd')
      : ({ zed: '#f43f5e', katarina: '#f43f5e', naafiri: '#ef4444', trundle: '#7dd3fc', locke: '#67e8f9', shyvana: '#f97316', jayce: '#38bdf8', leesin: '#fbbf24', jarvaniv: '#fbbf24', rammus: '#fbbf24' }[attacker.id] || (isCrit ? '#fbbf24' : '#e2e8f0'));
    spawnParticles(target.x, target.y, (isCrit || blitzEProc || xzQ3 || j4Proc || jaxRProc || yiDoubleProc || rivenPProc) ? 12 : 6, partCol, 115, 0.26, 3);

    if (attacker.id === 'olaf') {
      attacker.cds.E = Math.max(0, attacker.cds.E - 0.85);
      if (target.isChamp && attacker.rBuffTimer > 0) attacker.rBuffTimer = Math.min(4.2, attacker.rBuffTimer + 0.8);
      SFX.axeHit();
    } else if (attacker.id === 'masteryi') yiDoubleProc ? SFX.yiDoubleStrike() : SFX.slash(attacker.yiWujuTimer > 0);
    else if (attacker.id === 'yone' || attacker.id === 'locke') isAzakana ? SFX.yoneAzakana() : SFX.yoneSteel();
    else if (attacker.id === 'shyvana') SFX.slash(attacker.shyDragon);
    else if (attacker.id === 'blitzcrank') blitzEProc ? SFX.blitzE() : SFX.clubHit();
    else if (attacker.id === 'jayce') SFX.clubHit();
    else if (attacker.id === 'naafiri') SFX.slash(false);
    else if (attacker.id === 'riven') SFX.slash(rivenPProc || attacker.rivenRTimer > 0);
    else if (attacker.id === 'jax') jaxRProc ? SFX.jaxRProc() : (jaxWProc ? SFX.jaxW() : SFX.jaxLamp());
    else if (attacker.id === 'trundle') SFX.clubHit();
    else if (attacker.id === 'leesin' || attacker.id === 'rammus') SFX.martialHit();
    else if (attacker.id === 'jarvaniv') j4Proc ? SFX.j4Lance() : SFX.slash(false);
    else if (attacker.id === 'xinzhao') xzQ3 ? SFX.spearThrust() : SFX.slash(false);
    else if (attacker.id === 'zed' || attacker.id === 'katarina') SFX.slash(false);
    else if (typeof SFX[`${attacker.id}AA`] === 'function') SFX[`${attacker.id}AA`]();
    else isCrit ? SFX.crit() : SFX.slash(false);
  }

  // =========================================================================
  // 9. TURRET & MINION WAVE SIMULATION
  // =========================================================================
  function updateTurret(tur, dt) {
    if (!tur.alive) return;
    tur.aaCd = Math.max(0, tur.aaCd - dt);
    tur.hurtFlash = Math.max(0, tur.hurtFlash - dt);
    if (tur.wFluxTimer > 0) {
      tur.wFluxTimer = Math.max(0, tur.wFluxTimer - dt);
      if (tur.wFluxTimer <= 0) tur.wFluxOwner = null;
    }

    let hasEnemyMinions = false;
    for (const m of state.minions) {
      if (m.alive && m.team !== tur.team && dist(tur.x, tur.y, m.x, m.y) <= tur.range + 22) {
        hasEnemyMinions = true;
        break;
      }
    }
    tur.backdoor = !hasEnemyMinions;

    if (tur.target) {
      const t = tur.target;
      if (!t.alive || t.untargetableTimer > 0 || dist(tur.x, tur.y, t.x, t.y) > tur.range + t.r + 8) {
        tur.target = null;
      }
    }

    if (!tur.target) {
      let bestMelee = null, dM = Infinity;
      let bestCaster = null, dC = Infinity;
      for (const m of state.minions) {
        if (!m.alive || m.team === tur.team) continue;
        const dm = dist(tur.x, tur.y, m.x, m.y);
        if (dm <= tur.range + m.r) {
          if (m.kind === 'melee' && dm < dM) { dM = dm; bestMelee = m; }
          else if (m.kind === 'caster' && dm < dC) { dC = dm; bestCaster = m; }
        }
      }
      if (bestMelee) { tur.target = bestMelee; tur.heatStacks = 0; }
      else if (bestCaster) { tur.target = bestCaster; tur.heatStacks = 0; }
      else {
        let bestOpp = null, bestOppD = Infinity;
        for (const opp of getEnemyChampions(tur.team)) {
          if (opp && opp.alive && opp.untargetableTimer <= 0) {
            const do_ = dist(tur.x, tur.y, opp.x, opp.y);
            if (do_ <= tur.range + opp.r && do_ < bestOppD) { bestOppD = do_; bestOpp = opp; }
          }
        }
        if (bestOpp) tur.target = bestOpp;
        else tur.heatStacks = 0;
      }
    }

    if (tur.target && tur.aaCd <= 0) {
      tur.aaCd = 1.0 / tur.as;
      let rawDmg = tur.ad;
      if (tur.target.isMinion) {
        rawDmg = tur.target.kind === 'melee' ? 132 : 126;
      } else if (tur.target.isChamp) {
        rawDmg = tur.ad * (1 + 0.40 * Math.min(3, tur.heatStacks));
        tur.heatStacks = Math.min(3, tur.heatStacks + 1);
      }
      state.projectiles.push({
        type: 'turretShot', owner: tur, target: tur.target,
        x: tur.x, y: tur.y - 68, prevX: tur.x, prevY: tur.y - 68,
        vx: 0, vy: 0, r: 12, distLeft: 650, raw: rawDmg, spin: 0
      });
      spawnParticles(tur.x, tur.y - 68, 8, tur.team === 'blue' ? '#7dd3fc' : '#fca5a5', 90, 0.25, 3.2);
      withFeedback(isPlayerRelated(tur.target), () => SFX.turretShot());
    }
  }

  function updateMinions(dt) {
    if (!state.roundOver) {
      state.waveTimer -= dt;
      if (state.waveTimer <= 0) {
        state.waveTimer = 18.0;
        queueMinionWave();
      }
      for (let i = state.spawnQueue.length - 1; i >= 0; i--) {
        const sq = state.spawnQueue[i];
        sq.delay -= dt;
        if (sq.delay <= 0) {
          const lane = sq.lane || 'mid';
          const sp = getMinionPath(sq.team, lane)[0];
          const jx = (Math.random() - 0.5) * 18, jy = (Math.random() - 0.5) * 18;
          state.minions.push(createMinion(sq.team, sq.kind, sp.x + jx, sp.y + jy, lane));
          state.spawnQueue.splice(i, 1);
        }
      }
    }

    for (let i = state.minions.length - 1; i >= 0; i--) {
      const m = state.minions[i];
      if (!m.alive) { state.minions.splice(i, 1); continue; }

      m.aaCd = Math.max(0, m.aaCd - dt);
      m.aaAnim = Math.max(0, m.aaAnim - dt);
      m.hurtFlash = Math.max(0, m.hurtFlash - dt);
      m.slowTimer = Math.max(0, m.slowTimer - dt);
      m.stunTimer = Math.max(0, m.stunTimer - dt);
      m.silenceTimer = Math.max(0, m.silenceTimer - dt);
      m.rootTimer = Math.max(0, m.rootTimer - dt);
      if (m.fearTimer > 0) {
        m.fearTimer = Math.max(0, m.fearTimer - dt);
        if (m.fearTimer <= 0) m.fearSource = null;
      }
      if (m.tauntTimer > 0) {
        m.tauntTimer = Math.max(0, m.tauntTimer - dt);
        if (m.tauntTimer <= 0 || !m.tauntTarget || !m.tauntTarget.alive) {
          m.tauntTimer = 0; m.tauntTarget = null;
        }
      }
      if (m.lbQMark) {
        m.lbQMark.timer -= dt;
        if (m.lbQMark.timer <= 0) m.lbQMark = null;
      }
      if (m.lockeNails) {
        m.lockeNails.timer -= dt;
        if (m.lockeNails.timer <= 0) m.lockeNails = null;
      }
      if (m.lucianWMark) {
        m.lucianWMark.timer -= dt;
        if (m.lucianWMark.timer <= 0) m.lucianWMark = null;
      }
      if (m.blitzRMark) {
        m.blitzRMark.timer -= dt;
        if (m.blitzRMark.timer <= 0) {
          const bm = m.blitzRMark;
          m.blitzRMark = null;
          if (bm.owner && bm.owner.alive) {
            dealDamage(bm.owner, m, bm.dmg, 'magic', false, false);
            state.slashFx.push({ type: 'blitzZap', x: m.x, y: m.y - 10, life: 0.24, maxLife: 0.24 });
          }
        }
        if (!m.alive) continue;
      }
      m.jayceShredTimer = Math.max(0, m.jayceShredTimer - dt);
      if (m.naafiriBleed) {
        m.naafiriBleed.timer -= dt;
        m.naafiriBleed.tickAcc -= dt;
        if (m.naafiriBleed.tickAcc <= 0 && m.naafiriBleed.owner) {
          m.naafiriBleed.tickAcc += 0.5;
          dealDamage(m.naafiriBleed.owner, m, m.naafiriBleed.tickDmg, 'phys', false, false);
          if (!m.alive) continue;
        }
        if (m.naafiriBleed.timer <= 0) m.naafiriBleed = null;
      }
      m.eImmunity = Math.max(0, m.eImmunity - dt);
      m.eMarkedTimer = Math.max(0, m.eMarkedTimer - dt);
      m.j4PassiveCd = Math.max(0, m.j4PassiveCd - dt);
      m.j4ShredTimer = Math.max(0, m.j4ShredTimer - dt);
      m.aggroTimer = Math.max(0, m.aggroTimer - dt);
      if (m.silverTimer > 0) {
        m.silverTimer -= dt;
        if (m.silverTimer <= 0) { m.silverStacks = 0; m.silverOwner = null; }
      }

      if (m.condemnSlide) {
        stepCondemnSlide(m, dt);
        continue;
      }
      if (m.blitzGrab) {
        stepBlitzGrab(m, dt);
        continue;
      }

      if (m.airborneTimer > 0) {
        m.airborneTimer = Math.max(0, m.airborneTimer - dt);
        m.airborneZ = Math.sin(clamp(m.airborneTimer / 0.8, 0, 1) * Math.PI) * 34;
        continue;
      } else {
        m.airborneZ = 0;
      }
      if (m.stunTimer > 0) continue;

      if (m.fearTimer > 0 && m.fearSource) {
        if (m.rootTimer <= 0) {
          const away = Math.atan2(m.y - m.fearSource.y, m.x - m.fearSource.x);
          const step = m.ms * 0.65 * dt;
          m.x += Math.cos(away) * step; m.y += Math.sin(away) * step;
          m.facing = away; m.walkCycle += step * 0.14;
          resolveArenaCollisions(m);
        }
        continue;
      }

      if (m.tauntTimer > 0 && m.tauntTarget && m.tauntTarget.alive && m.tauntTarget.untargetableTimer <= 0) {
        m.target = m.tauntTarget;
      } else if (m.target) {
        const t = m.target;
        if (!t.alive || t.untargetableTimer > 0 || isUnitStealthed(t) || dist(m.x, m.y, t.x, t.y) > 245 || (t.isChamp && m.aggroTimer <= 0 && dist(m.x, m.y, t.x, t.y) > 175)) {
          m.target = null;
        }
      }

      if (!m.target) {
        let best = null, bestD = 195;
        for (const other of state.minions) {
          if (!other.alive || other.team === m.team) continue;
          const dm = dist(m.x, m.y, other.x, other.y);
          if (dm < bestD) { bestD = dm; best = other; }
        }
        if (!best) {
          let bestTurD = Infinity;
          for (const tur of getAllTurrets()) {
            if (!tur || !tur.alive || tur.team === m.team) continue;
            const dtTur = dist(m.x, m.y, tur.x, tur.y);
            if (dtTur <= Math.max(195, m.range + tur.r + 30) && dtTur < bestTurD) {
              bestTurD = dtTur; best = tur;
            }
          }
        }
        if (!best) {
          let bestOppD = 170;
          for (const opp of getEnemyChampions(m.team)) {
            if (!opp || !opp.alive || opp.untargetableTimer > 0 || isUnitStealthed(opp)) continue;
            const do_ = dist(m.x, m.y, opp.x, opp.y);
            if (do_ <= bestOppD) { bestOppD = do_; best = opp; }
          }
        }
        m.target = best;
      }

      const effMs = m.ms * (m.slowTimer > 0 ? 0.65 : 1.0);

      if (m.target) {
        const dT = dist(m.x, m.y, m.target.x, m.target.y);
        const atkDist = m.range + m.target.r;
        m.facing = Math.atan2(m.target.y - m.y, m.target.x - m.x);
        if (dT <= atkDist) {
          if (m.aaCd <= 0) {
            m.aaCd = 1.0 / m.as;
            m.aaAnim = 0.20;
            if (m.kind === 'melee') {
              if (m.target.isChamp && m.target.id === 'jax' && m.target.jaxETimer > 0) {
                triggerJaxDodge(m.target);
              } else {
                dealDamage(m, m.target, m.ad, 'phys', false, false);
                if (m.target.alive && m.target.isChamp && m.target.id === 'rammus') triggerRammusThorns(m.target, m);
              }
            } else {
              state.projectiles.push({
                type: 'minionBolt', owner: m, target: m.target,
                x: m.x + Math.cos(m.facing) * 10, y: m.y - 10 + Math.sin(m.facing) * 10,
                prevX: m.x, prevY: m.y - 10,
                vx: Math.cos(m.facing) * 440, vy: Math.sin(m.facing) * 440,
                r: 7, distLeft: 280, raw: m.ad, spin: 0
              });
            }
          }
        } else if (m.rootTimer <= 0) {
          const step = effMs * dt;
          m.x += Math.cos(m.facing) * step; m.y += Math.sin(m.facing) * step;
          m.walkCycle += step * 0.14;
        }
      } else if (m.rootTimer <= 0) {
        if (state.gameMode === '1v1') {
          const enTur = getEnemyTurret(m.team);
          const wp = (m.team === 'blue' && m.x < LANE_MID.x - 45)
            ? LANE_MID
            : (m.team === 'red' && m.x > LANE_MID.x + 45)
              ? LANE_MID
              : (enTur || (m.team === 'blue' ? RED_TURRET_POS : BLUE_TURRET_POS));
          const a = Math.atan2(wp.y - m.y, wp.x - m.x);
          const step = effMs * dt;
          m.x += Math.cos(a) * step; m.y += Math.sin(a) * step;
          m.facing = a; m.walkCycle += step * 0.14;
        } else {
          const path = getMinionPath(m.team, m.lane || 'mid');
          while (m.wpIndex < path.length - 1) {
            const curWp = path[m.wpIndex];
            const nextWp = path[m.wpIndex + 1];
            if (dist(m.x, m.y, curWp.x, curWp.y) <= 95 || dist(m.x, m.y, nextWp.x, nextWp.y) < dist(curWp.x, curWp.y, nextWp.x, nextWp.y) * 0.96) {
              m.wpIndex++;
            } else {
              break;
            }
          }
          const wp = path[m.wpIndex] || (m.team === 'blue' ? RED_SPAWN : BLUE_SPAWN);
          const a = Math.atan2(wp.y - m.y, wp.x - m.x);
          const step = effMs * dt;
          m.x += Math.cos(a) * step; m.y += Math.sin(a) * step;
          m.facing = a; m.walkCycle += step * 0.14;
        }
      }

      for (let j = i - 1; j >= 0; j--) {
        const o = state.minions[j];
        if (!o.alive) continue;
        const dx = m.x - o.x, dy = m.y - o.y;
        const d = Math.hypot(dx, dy);
        const minSep = m.r + o.r + 3;
        if (d > 0.1 && d < minSep) {
          const push = (minSep - d) * 0.45;
          const nx = dx / d, ny = dy / d;
          m.x += nx * push; m.y += ny * push;
          o.x -= nx * push; o.y -= ny * push;
        }
      }
      resolveArenaCollisions(m);
    }
  }

  // =========================================================================
  // 10. LANE-AWARE FINITE STATE MACHINE (FSM) AI FOR ALL 22 CHAMPIONS
  // =========================================================================
  let aiThinkTimer = 0;
  let aiStrafeSign = 1;

  function tryAiSummonerSpells(ai, pl, d) {
    for (const slot of ['D', 'F']) {
      if (ai.cds[slot] > 0) continue;
      const sp = ai.spells[slot];
      if (sp === 'heal' && ai.hp < ai.maxHp * 0.44) {
        castAbility(ai, slot, ai.x, ai.y);
      } else if (sp === 'barrier' && ai.hp < ai.maxHp * 0.36 && d < 280) {
        castAbility(ai, slot, ai.x, ai.y);
      } else if (sp === 'ghost' && ((d > 155 && d < 380) || ai.hp < ai.maxHp * 0.62)) {
        castAbility(ai, slot, ai.x, ai.y);
      } else if (sp === 'ignite' && d < 380 && (pl.hp < pl.maxHp * 0.72 || pl.deathMark)) {
        castAbility(ai, slot, pl.x, pl.y);
      } else if (sp === 'exhaust' && d < 380 && ((pl.id === 'masteryi' && pl.yiHighlanderTimer > 0) || (pl.id === 'katarina' && pl.rChannel) || (pl.id === 'olaf' && pl.rBuffTimer > 0) || (pl.id === 'riven' && pl.rivenRTimer > 0) || (pl.id === 'vayne' && pl.vayneRTimer > 0) || (pl.id === 'yone' && pl.yoneBody) || ai.hp < ai.maxHp * 0.55)) {
        castAbility(ai, slot, pl.x, pl.y);
      }
    }
  }

  function isAiBusyAnimating(ai) {
    return !!(ai.ultAnim || ai.rDash || ai.eDash || ai.qDash || ai.wDash || ai.kickSlide || ai.rWindup || ai.j4EqDash || ai.j4RJump || ai.jaxQDash || ai.yiAlpha || ai.vayneQDash || ai.condemnSlide || ai.yoneQ3Dash || ai.yoneEDash || ai.yoneESnap || ai.yoneRWindup || ai.rivenQDash || ai.rivenEDash || ai.rammusRJump || ai.lbWDash || ai.lockeEDash || ai.shyRJump || ai.lucianEDash || ai.blitzGrab || ai.blitzQCastLock > 0 || ai.naafiriEDash || ai.naafiriRWindup || ai.naafiriRDash || ai.jayceQJump || isPluginDashing(ai));
  }

  function tryRetreatMobility(ai, retreatAng, blueTur, blueTurRange, takingTurretAggro) {
    if (ai.id === 'yone' && ai.yoneBody && ai.yoneBody.age >= 0.45 && (!blueTur || dist(ai.yoneBody.x, ai.yoneBody.y, blueTur.x, blueTur.y) > blueTurRange + 15)) {
      castAbility(ai, 'E', ai.x, ai.y);
      return true;
    }
    if (ai.id === 'vayne' && ai.cds.Q <= 0 && ai.mana >= 30) {
      castAbility(ai, 'Q', ai.x + Math.cos(retreatAng) * 140, ai.y + Math.sin(retreatAng) * 140);
      return true;
    }
    if (ai.id === 'riven' && ai.cds.E <= 0) {
      castAbility(ai, 'E', ai.x + Math.cos(retreatAng) * 160, ai.y + Math.sin(retreatAng) * 160);
      return true;
    }
    if (ai.id === 'jax' && ai.cds.Q <= 0 && ai.mana >= 55) {
      castAbility(ai, 'Q', ai.x + Math.cos(retreatAng) * 240, ai.y + Math.sin(retreatAng) * 240);
      return true;
    }
    if (ai.id === 'leesin' && ai.cds.W <= 0 && ai.energy >= 50) {
      castAbility(ai, 'W', ai.x + Math.cos(retreatAng) * 230, ai.y + Math.sin(retreatAng) * 230);
      return true;
    }
    if (ai.id === 'ezreal' && ai.cds.E <= 0 && ai.mana >= 70) {
      castAbility(ai, 'E', ai.x + Math.cos(retreatAng) * 200, ai.y + Math.sin(retreatAng) * 200);
      return true;
    }
    if (ai.id === 'jarvaniv' && ai.cds.E <= 0 && ai.cds.Q <= 0 && ai.mana >= 100) {
      const fx = ai.x + Math.cos(retreatAng) * 250, fy = ai.y + Math.sin(retreatAng) * 250;
      castAbility(ai, 'E', fx, fy);
      castAbility(ai, 'Q', fx, fy);
      return true;
    }
    if (ai.id === 'leblanc' && ai.lbWPad && ai.lbWRecastCd <= 0 && (!blueTur || dist(ai.lbWPad.x, ai.lbWPad.y, blueTur.x, blueTur.y) > blueTurRange + 15)) {
      castAbility(ai, 'W', ai.x, ai.y);
      return true;
    }
    if (ai.id === 'leblanc' && ai.cds.W <= 0 && ai.mana >= 55 && ai.rootTimer <= 0) {
      castAbility(ai, 'W', ai.x + Math.cos(retreatAng) * 220, ai.y + Math.sin(retreatAng) * 220);
      return true;
    }
    if (ai.id === 'rammus' && ai.cds.Q <= 0 && ai.mana >= 40 && ai.rammusQTimer <= 0) {
      castAbility(ai, 'Q', ai.x + Math.cos(retreatAng) * 180, ai.y + Math.sin(retreatAng) * 180);
    }
    if (ai.id === 'lucian' && ai.cds.E <= 0 && ai.mana >= 35 && ai.rootTimer <= 0) {
      castAbility(ai, 'E', ai.x + Math.cos(retreatAng) * 170, ai.y + Math.sin(retreatAng) * 170);
    }
    if (ai.id === 'locke' && ai.cds.E <= 0 && ai.mana >= 45 && ai.rootTimer <= 0) {
      castAbility(ai, 'E', ai.x + Math.cos(retreatAng) * 240, ai.y + Math.sin(retreatAng) * 240);
    }
    if (ai.id === 'shyvana' && ai.cds.W <= 0 && ai.shyWTimer <= 0) {
      castAbility(ai, 'W', ai.x, ai.y);
    }
    if (ai.id === 'blitzcrank' && ai.cds.W <= 0 && ai.mana >= 60 && ai.blitzWTimer <= 0) {
      castAbility(ai, 'W', ai.x, ai.y);
    }
    if (ai.id === 'naafiri' && ai.cds.W <= 0 && ai.mana >= 60 && takingTurretAggro) {
      castAbility(ai, 'W', ai.x, ai.y);
      return true;
    }
    if (ai.id === 'naafiri' && ai.cds.E <= 0 && ai.mana >= 45 && ai.rootTimer <= 0) {
      castAbility(ai, 'E', ai.x + Math.cos(retreatAng) * 230, ai.y + Math.sin(retreatAng) * 230);
      return true;
    }
    if (ai.id === 'jayce' && ai.jayceForm === 'cannon' && ai.cds.E <= 0 && ai.mana >= 50) {
      castAbility(ai, 'E', ai.x + Math.cos(retreatAng) * 60, ai.y + Math.sin(retreatAng) * 60);
    }
    return false;
  }

  function getAiEngageRange(ai) {
    const aiPluginDef = CHAMPIONS[ai.id];
    const defaultEngageRange = (getEffectiveAttackRange(ai) >= 130) ? 430 : 330;
    return (aiPluginDef && Number.isFinite(aiPluginDef.aiEngageRange))
      ? aiPluginDef.aiEngageRange
      : (ai.id === 'ezreal' ? 450 : ((ai.id === 'vayne' || ai.id === 'leblanc' || ai.id === 'lucian' || ai.id === 'blitzcrank' || ai.id === 'locke' || ai.id === 'naafiri' || (ai.id === 'jayce' && ai.jayceForm === 'cannon')) ? 430 : defaultEngageRange));
  }

  function runTurretPushAbilities(ai, enTur, distToTur, strafeSign) {
    if (distToTur >= 230) return;
    if (ai.id === 'masteryi' && ai.cds.R <= 0 && ai.mana >= 80 && enTur.hp < 1100 && distToTur < 135) castAbility(ai, 'R', enTur.x, enTur.y);
    if (ai.id === 'ezreal' && ai.cds.W <= 0 && ai.mana >= 80) castAbility(ai, 'W', enTur.x, enTur.y);
    if (ai.id === 'jax' && ai.cds.W <= 0 && ai.mana >= 50 && distToTur < 140) castAbility(ai, 'W', enTur.x, enTur.y);
    if (ai.id === 'jarvaniv' && ai.cds.E <= 0 && ai.mana >= 120 && distToTur < 155) castAbility(ai, 'E', ai.x, ai.y);
    if (ai.id === 'trundle' && ai.cds.W <= 0 && ai.mana >= 40 && distToTur < 135) castAbility(ai, 'W', ai.x, ai.y);
    if (ai.id === 'trundle' && ai.cds.Q <= 0 && ai.mana >= 20 && distToTur < 135) castAbility(ai, 'Q', enTur.x, enTur.y);
    if (ai.id === 'olaf' && ai.cds.W <= 0 && distToTur < 135) castAbility(ai, 'W', enTur.x, enTur.y);
    if (ai.id === 'xinzhao' && ai.cds.Q <= 0 && ai.mana >= 30 && distToTur < 135) castAbility(ai, 'Q', enTur.x, enTur.y);
    if (ai.id === 'leesin' && ai.flurryStacks === 0 && ai.cds.E <= 0 && ai.energy >= 90 && distToTur < 135) castAbility(ai, 'E', enTur.x, enTur.y);
    if (ai.id === 'vayne' && ai.cds.Q <= 0 && ai.mana >= 60 && distToTur < 185) {
      const sa = Math.atan2(enTur.y - ai.y, enTur.x - ai.x) + 1.2 * strafeSign;
      castAbility(ai, 'Q', ai.x + Math.cos(sa) * 80, ai.y + Math.sin(sa) * 80);
    }
    if (ai.id === 'yone' && ai.cds.Q <= 0 && ai.yoneQStacks < 2 && distToTur < 140) castAbility(ai, 'Q', enTur.x, enTur.y);
    if (ai.id === 'riven' && ai.cds.Q <= 0 && ai.rivenPStacks === 0 && distToTur < 135) castAbility(ai, 'Q', enTur.x, enTur.y);
  }

  function runFarmAbilities(ai, tgt, nearD, strafeSign) {
    if (!tgt) return;
    if (ai.id === 'masteryi' && ai.cds.E <= 0 && nearD < 130 && tgt.isNeutral) castAbility(ai, 'E', tgt.x, tgt.y);
    if (ai.id === 'masteryi' && ai.cds.Q <= 0 && ai.mana >= 75 && nearD < 240 && tgt.isNeutral) castAbility(ai, 'Q', tgt.x, tgt.y);
    if (ai.id === 'lucian' && ai.cds.Q <= 0 && ai.mana >= 120 && nearD < 275 && !ai.lucianR) {
      castAbility(ai, 'Q', tgt.x, tgt.y);
    } else if (ai.id === 'naafiri' && (ai.naafiriQWindow > 0 || (ai.cds.Q <= 0 && ai.mana >= 100)) && nearD < 380) {
      castAbility(ai, 'Q', tgt.x, tgt.y);
    } else if (ai.id === 'jayce' && ai.jayceForm === 'cannon' && ai.cds.Q <= 0 && ai.mana >= 110 && nearD < 410) {
      castAbility(ai, 'Q', tgt.x, tgt.y);
    } else if (ai.id === 'shyvana' && ai.cds.E <= 0 && nearD < 360) {
      castAbility(ai, 'E', tgt.x, tgt.y);
    } else if (ai.id === 'ezreal' && ai.cds.Q <= 0 && ai.mana >= 95 && nearD < 440) {
      castAbility(ai, 'Q', tgt.x, tgt.y);
    } else if (ai.id === 'leblanc' && ai.cds.Q <= 0 && ai.mana >= 110 && nearD < 340) {
      castAbility(ai, 'Q', tgt.x, tgt.y);
    } else if (ai.id === 'vayne' && ai.cds.Q <= 0 && ai.mana >= 120 && nearD < 185) {
      const sa = Math.atan2(tgt.y - ai.y, tgt.x - ai.x) + 1.2 * strafeSign;
      castAbility(ai, 'Q', ai.x + Math.cos(sa) * 75, ai.y + Math.sin(sa) * 75);
    } else if (nearD < 155) {
      if (ai.id === 'jax' && ai.cds.W <= 0 && ai.mana >= 90 && nearD < 110) castAbility(ai, 'W', tgt.x, tgt.y);
      if (ai.id === 'jarvaniv' && ai.cds.Q <= 0 && ai.mana >= 120 && nearD < 220) castAbility(ai, 'Q', tgt.x, tgt.y);
      if (ai.id === 'yasuo' && ai.cds.Q <= 0) castAbility(ai, 'Q', tgt.x, tgt.y);
      if (ai.id === 'zed' && ai.cds.E <= 0 && ai.energy >= 80 && nearD < 110) castAbility(ai, 'E', tgt.x, tgt.y);
      if (ai.id === 'leesin' && ai.cds.E <= 0 && ai.energy >= 100 && nearD < 140) castAbility(ai, 'E', tgt.x, tgt.y);
      if (ai.id === 'olaf' && ai.cds.Q <= 0 && nearD < 260) castAbility(ai, 'Q', tgt.x, tgt.y);
      if (ai.id === 'trundle' && ai.cds.Q <= 0 && ai.mana >= 80 && nearD < 100) castAbility(ai, 'Q', tgt.x, tgt.y);
      if (ai.id === 'xinzhao' && ai.cds.W <= 0 && ai.mana >= 120 && nearD < 220) castAbility(ai, 'W', tgt.x, tgt.y);
      if (ai.id === 'katarina' && ai.cds.Q <= 0 && nearD < 320) castAbility(ai, 'Q', tgt.x, tgt.y);
      if (ai.id === 'yone' && ai.cds.Q <= 0 && nearD < 165) castAbility(ai, 'Q', tgt.x, tgt.y);
      if (ai.id === 'yone' && ai.cds.W <= 0 && nearD < 180) castAbility(ai, 'W', tgt.x, tgt.y);
      if (ai.id === 'riven' && ai.cds.Q <= 0 && nearD < 130) castAbility(ai, 'Q', tgt.x, tgt.y);
      if (ai.id === 'rammus' && ai.cds.W <= 0 && ai.mana >= 60 && tgt.isNeutral && nearD < 130) castAbility(ai, 'W', ai.x, ai.y);
    }
  }

  function updateAI(dt) {
    if (isPvPMode()) return;
    if (state.gameMode === '5v5' && window.GameAI5v5) {
      if (!state.aiEnabled) {
        for (const ch of getAllChampions()) {
          if (ch && !ch.isPlayerControlled) { ch.moveTarget = null; ch.attackTarget = null; }
        }
        return;
      }
      withFeedback(false, () => {
        window.GameAI5v5.updateAll(dt, {
          state,
          worldW: W,
          worldH: H,
          riftScale: RIFT_SCALE,
          getAllChampions,
          getTeamChampions,
          getEnemyChampions,
          getPlayer,
          getAllTurrets,
          getTeamFountain,
          getMinionPath,
          isUnitStealthed,
          castAbility,
          isBusyAnimating: isAiBusyAnimating,
          tryRetreatMobility,
          getEngageRange: getAiEngageRange,
          runTurretPushAbilities,
          runFarmAbilities,
          runChampionMicroCombat
        });
      });
      return;
    }

    const ai = state.fighters.red;
    const pl = state.fighters.blue;
    if (!state.aiEnabled) { ai.moveTarget = null; ai.attackTarget = null; return; }
    if (!ai.alive || state.roundOver) return;
    if ((ai.airborneTimer > 0 || ai.stunTimer > 0 || ai.tauntTimer > 0 || ai.fearTimer > 0) && !(ai.id === 'olaf' && ai.cds.R <= 0)) return;
    if (isAiBusyAnimating(ai)) return;

    const diffScale = [0.68, 1.0, 1.25][state.difficulty];
    aiThinkTimer -= dt;
    if (aiThinkTimer > 0) return;
    aiThinkTimer = [0.24, 0.14, 0.08][state.difficulty];
    if (Math.random() < 0.22) aiStrafeSign *= -1;

    const blueTur = getAlliedTurret('blue');
    const blueTurRange = (blueTur && blueTur.range) ? blueTur.range : TURRET_RANGE;
    const distToBlueTur = blueTur.alive ? dist(ai.x, ai.y, blueTur.x, blueTur.y) : 9999;
    const redMinionsUnderBlue = state.minions.some(m => m.alive && m.team === 'red' && dist(m.x, m.y, blueTur.x, blueTur.y) <= blueTurRange + 10);
    const takingTurretAggro = blueTur.alive && blueTur.target === ai;

    if (takingTurretAggro || (distToBlueTur <= blueTurRange + 22 && !redMinionsUnderBlue && blueTur.hp > 160)) {
      const retreatAng = Math.atan2(RED_SPAWN.y - ai.y, RED_SPAWN.x - ai.x);
      if (takingTurretAggro && ai.hp < ai.maxHp * 0.35) {
        for (const sl of ['D', 'F']) {
          if (ai.spells[sl] === 'flash' && ai.cds[sl] <= 0) {
            castAbility(ai, sl, ai.x + Math.cos(retreatAng) * 180, ai.y + Math.sin(retreatAng) * 180);
            return;
          }
        }
      }
      if (tryRetreatMobility(ai, retreatAng, blueTur, blueTurRange, takingTurretAggro)) return;
      ai.moveTarget = { x: ai.x + Math.cos(retreatAng) * 165, y: ai.y + Math.sin(retreatAng) * 165 };
      ai.attackTarget = null; ai.rChannel = null; ai.yiMeditate = null;
      return;
    }

    if (ai.hp < ai.maxHp * 0.20 && pl.alive && dist(ai.x, ai.y, RED_SPAWN.x, RED_SPAWN.y) > 90 && blueTur.hp > 220) {
      if (ai.id === 'masteryi' && ai.yiMeditate) return;
      ai.moveTarget = { x: RED_SPAWN.x, y: RED_SPAWN.y }; ai.attackTarget = null;
      return;
    }

    const plAlive = pl.alive && pl.untargetableTimer <= 0 && !isUnitStealthed(pl);
    const dPl = plAlive ? dist(ai.x, ai.y, pl.x, pl.y) : 9999;
    const plSafeToFight = plAlive && (!blueTur.alive || dist(pl.x, pl.y, blueTur.x, blueTur.y) > blueTurRange + 18 || (redMinionsUnderBlue && pl.hp < 180));

    if (ai.id === 'ezreal' && plAlive && ai.cds.R <= 0 && ai.mana >= 80 && pl.hp < pl.maxHp * 0.36 && dPl > 220 && dPl < 880) {
      castAbility(ai, 'R', pl.x, pl.y);
      return;
    }

    if (blueTur.alive && redMinionsUnderBlue && (!plAlive || dPl > 210)) {
      ai.attackTarget = blueTur; ai.moveTarget = null; ai.yiMeditate = null;
      runTurretPushAbilities(ai, blueTur, distToBlueTur, aiStrafeSign);
      return;
    }

    const engageRange = getAiEngageRange(ai);
    if (!plSafeToFight || dPl > engageRange) {
      if (ai.id === 'masteryi' && ai.yiMeditate) {
        if (ai.hp < ai.maxHp * 0.85) return;
        ai.yiMeditate = null;
      }
      if (ai.id === 'masteryi' && ai.cds.W <= 0 && ai.mana >= 90 && ai.hp < ai.maxHp * 0.52 && dPl > 280) {
        castAbility(ai, 'W', ai.x, ai.y);
        return;
      }
      let nearMinion = null, nearD = Infinity;
      for (const m of state.minions) {
        if (m.alive && m.team === 'blue') {
          if (blueTur.alive && dist(m.x, m.y, blueTur.x, blueTur.y) <= blueTurRange + 15 && !redMinionsUnderBlue) continue;
          const dm = dist(ai.x, ai.y, m.x, m.y);
          if (dm < nearD) { nearD = dm; nearMinion = m; }
        }
      }
      if (nearMinion) {
        ai.attackTarget = nearMinion; ai.moveTarget = null;
        runFarmAbilities(ai, nearMinion, nearD, aiStrafeSign);
      } else {
        ai.moveTarget = { x: LANE_MID.x + 65, y: LANE_MID.y - 25 }; ai.attackTarget = null;
      }
      return;
    }

    const d = dPl;
    const angToPl = Math.atan2(pl.y - ai.y, pl.x - ai.x);
    runChampionMicroCombat(ai, pl, d, angToPl, diffScale, aiStrafeSign, dt);
  }

  function runChampionMicroCombat(ai, pl, d, angToPl, diffScale, aiStrafeSign, dt) {
    const blueTur = getEnemyTurret(ai.team);
    const blueTurRange = (blueTur && blueTur.range) ? blueTur.range : TURRET_RANGE;
    tryAiSummonerSpells(ai, pl, d);

    // ----- MASTER YI AI FSM -----
    if (ai.id === 'masteryi') {
      if (ai.yiMeditate) {
        if (pl.hp < 180 || ai.hp > ai.maxHp * 0.62 || ai.yiMeditate.age >= 1.6) {
          ai.yiMeditate = null;
        } else {
          return;
        }
      }
      const dangerProj = state.projectiles.find(p => (p.type === 'tornado' || p.type === 'axe' || p.type === 'sonicWave' || p.type === 'ezUlt' || p.type === 'yoneQ3Wave' || p.type === 'rivenWindSlash' || p.type === 'lbQ' || p.type === 'lbE' || p.type === 'blitzQ' || p.type === 'shyE' || p.type === 'lockeQ' || p.type === 'lucianRShot' || p.type === 'naafiriQ' || p.type === 'jayceQ') && p.owner !== ai && dist(ai.x, ai.y, p.x, p.y) < 185);
      const jaxAboutToStun = pl.id === 'jax' && pl.jaxETimer > 0 && pl.jaxETimer < 0.48 && d < 175;
      if (ai.cds.Q <= 0 && ai.mana >= 50 && d <= 345 && (dangerProj || jaxAboutToStun || d > 145 || pl.hp < pl.maxHp * 0.42)) {
        castAbility(ai, 'Q', pl.x, pl.y);
        return;
      }
      if (ai.cds.R <= 0 && ai.mana >= 80 && d <= 290 && (pl.hp < pl.maxHp * 0.85 || ai.hp < ai.maxHp * 0.78)) {
        castAbility(ai, 'R', pl.x, pl.y);
      }
      if (ai.cds.E <= 0 && d <= 145 && !(pl.id === 'jax' && pl.jaxETimer > 0.6)) {
        castAbility(ai, 'E', pl.x, pl.y);
      }
      if (ai.cds.W <= 0 && ai.mana >= 40 && ai.hp < ai.maxHp * 0.34 && pl.hp > 200) {
        castAbility(ai, 'W', ai.x, ai.y);
        return;
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- JAX AI FSM -----
    if (ai.id === 'jax') {
      if (ai.jaxETimer > 0 && ai.jaxEAge >= 0.85 && d <= 140 && (ai.jaxEDodged >= 2 || pl.rChannel || pl.yiMeditate || ai.jaxEAge >= 1.35)) {
        castAbility(ai, 'E', pl.x, pl.y);
      }
      if (ai.jaxETimer <= 0 && ai.cds.E <= 0 && ai.mana >= 55 && d <= 270) {
        castAbility(ai, 'E', pl.x, pl.y);
      }
      if (ai.cds.Q <= 0 && ai.mana >= 55 && d <= 340 && (d > 105 || ai.jaxETimer > 0)) {
        castAbility(ai, 'Q', pl.x, pl.y);
        return;
      }
      if (ai.cds.R <= 0 && ai.mana >= 80 && d <= 175 && (ai.hp < ai.maxHp * 0.78 || pl.hp < pl.maxHp * 0.72)) {
        castAbility(ai, 'R', pl.x, pl.y);
      }
      if (ai.cds.W <= 0 && ai.mana >= 30 && ai.jaxWEmpowered <= 0 && d <= 115 && ai.aaCd > 0.12) {
        castAbility(ai, 'W', pl.x, pl.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- JARVAN IV AI FSM -----
    if (ai.id === 'jarvaniv') {
      const activeFlag = state.j4Flags.find(f => f.owner === ai);
      const activeCat = state.cataclysms.find(ct => ct.owner === ai);

      if (activeCat && activeCat.age >= 0.55 && dist(pl.x, pl.y, activeCat.x, activeCat.y) > activeCat.r + 25) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (activeFlag && ai.cds.Q <= 0 && ai.mana >= 45 && dist(ai.x, ai.y, activeFlag.x, activeFlag.y) <= 280) {
        if (pointToSegDist(pl.x, pl.y, ai.x, ai.y, activeFlag.x, activeFlag.y) <= pl.r + 48) {
          castAbility(ai, 'Q', activeFlag.x, activeFlag.y);
          return;
        }
      }
      if (ai.cds.E <= 0 && ai.cds.Q <= 0 && ai.mana >= 100 && d < 285 && d > 55) {
        const fx = pl.x + Math.cos(angToPl) * 32;
        const fy = pl.y + Math.sin(angToPl) * 32;
        if (castAbility(ai, 'E', fx, fy)) {
          castAbility(ai, 'Q', fx, fy);
          return;
        }
      }
      if (!activeCat && ai.cds.R <= 0 && ai.mana >= 80 && d <= 335 && (pl.hp < pl.maxHp * 0.72 || pl.rChannel)) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (ai.cds.W <= 0 && ai.mana >= 30 && d <= 175 && (ai.hp < ai.maxHp * 0.88 || d < 120)) {
        castAbility(ai, 'W', pl.x, pl.y);
      }
      if (ai.cds.Q <= 0 && ai.mana >= 45 && d <= 265) {
        castAbility(ai, 'Q', pl.x, pl.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- EZREAL AI FSM -----
    if (ai.id === 'ezreal') {
      if (ai.cds.E <= 0 && ai.mana >= 70) {
        if (d < 130) {
          const awayAng = Math.atan2(ai.y - pl.y, ai.x - pl.x);
          castAbility(ai, 'E', ai.x + Math.cos(awayAng) * 205, ai.y + Math.sin(awayAng) * 205);
          return;
        } else if (pl.wFluxTimer > 0 && pl.wFluxOwner === ai && pl.hp < pl.maxHp * 0.45 && d < 320 && d > 175) {
          const strafeAng = angToPl + (Math.PI / 3) * aiStrafeSign;
          castAbility(ai, 'E', ai.x + Math.cos(strafeAng) * 165, ai.y + Math.sin(strafeAng) * 165);
          return;
        }
      }
      if (ai.cds.W <= 0 && ai.mana >= 85 && d < 435 && pl.wFluxTimer <= 0) {
        castAbility(ai, 'W', pl.x, pl.y);
      }
      if (ai.cds.Q <= 0 && ai.mana >= 28 && d < 460) {
        let lx = pl.x, ly = pl.y;
        if (pl.moveTarget && state.difficulty >= 1) {
          const ma = Math.atan2(pl.moveTarget.y - pl.y, pl.moveTarget.x - pl.x);
          lx += Math.cos(ma) * 32; ly += Math.sin(ma) * 32;
        }
        let blockedByMinion = false;
        if (state.difficulty >= 1) {
          for (const m of state.minions) {
            if (m.alive && m.team !== ai.team && dist(ai.x, ai.y, m.x, m.y) < d - 15) {
              if (pointToSegDist(m.x, m.y, ai.x, ai.y, lx, ly) <= m.r + 18) { blockedByMinion = true; break; }
            }
          }
        }
        if (!blockedByMinion) castAbility(ai, 'Q', lx, ly);
      }
      if (ai.cds.R <= 0 && ai.mana >= 80 && d > 155 && d < 470 && pl.hp < pl.maxHp * 0.58) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (d < 165 && ai.aaCd > 0.22) {
        const kiteAng = Math.atan2(ai.y - pl.y, ai.x - pl.x) + aiStrafeSign * 0.35;
        ai.moveTarget = { x: ai.x + Math.cos(kiteAng) * 110, y: ai.y + Math.sin(kiteAng) * 110 };
        ai.attackTarget = null;
      } else {
        ai.attackTarget = pl; ai.moveTarget = null;
      }
      return;
    }

    // ----- LEE SIN AI FSM -----
    if (ai.id === 'leesin') {
      if (ai.qMarkTarget === pl && ai.qMarkTimer > 0) {
        if (ai.cds.R <= 0 && d <= 125 + pl.r && pl.hp < pl.maxHp * 0.72) {
          castAbility(ai, 'R', pl.x, pl.y);
          return;
        }
        if (ai.energy >= 25 && (d > 135 || pl.hp < pl.maxHp * 0.55 || ai.qMarkTimer < 0.85)) {
          castAbility(ai, 'Q', pl.x, pl.y);
          return;
        }
      }
      if (ai.cds.Q <= 0 && !ai.qMarkTarget && ai.energy >= 75 && d < 425 && d > 50) {
        let lx = pl.x, ly = pl.y;
        if (pl.moveTarget && state.difficulty >= 1) {
          const ma = Math.atan2(pl.moveTarget.y - pl.y, pl.moveTarget.x - pl.x);
          lx += Math.cos(ma) * 34; ly += Math.sin(ma) * 34;
        }
        let wallBlocks = false;
        if (state.difficulty === 2 && state.windWalls.length > 0) {
          const w = state.windWalls[0];
          wallBlocks = !!segIntersect(ai.x, ai.y, lx, ly, w.x1, w.y1, w.x2, w.y2);
        }
        if (!wallBlocks) castAbility(ai, 'Q', lx, ly);
      }
      if (ai.cds.R <= 0 && d <= 122 + pl.r && (pl.rChannel || pl.yiMeditate || pl.hp < pl.maxHp * 0.45 || ai.hp < ai.maxHp * 0.40)) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (ai.wRecastTimer > 0 && ai.energy >= 25 && d < 145 && ai.hp < ai.maxHp * 0.82) {
        castAbility(ai, 'W', ai.x, ai.y);
      } else if (ai.cds.W <= 0 && ai.energy >= 80 && d < 130 && ai.hp < ai.maxHp * 0.78) {
        const behindPlX = pl.x - Math.cos(angToPl) * 55;
        const behindPlY = pl.y - Math.sin(angToPl) * 55;
        castAbility(ai, 'W', ai.cds.R <= 0 ? behindPlX : ai.x, ai.cds.R <= 0 ? behindPlY : ai.y);
        return;
      }
      if (ai.eRecastTimer > 0 && ai.energy >= 25 && pl.eMarkedTimer > 0 && d < 260) {
        castAbility(ai, 'E', pl.x, pl.y);
      } else if (ai.cds.E <= 0 && ai.energy >= 60 && d < 148) {
        castAbility(ai, 'E', pl.x, pl.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    if (ai.id === 'olaf') {
      const threat = state.projectiles.find(p => p.type === 'tornado' && p.owner !== ai);
      if (threat && dist(ai.x, ai.y, threat.x, threat.y) < 230) {
        if (ai.cds.R <= 0 && ai.hp < ai.maxHp * 0.78 && state.difficulty >= 1) castAbility(ai, 'R', pl.x, pl.y);
        else if (ai.rBuffTimer <= 0 && Math.random() < 0.42 * diffScale) {
          const perp = Math.atan2(threat.vy, threat.vx) + (Math.PI / 2) * aiStrafeSign;
          ai.moveTarget = { x: ai.x + Math.cos(perp) * 110, y: ai.y + Math.sin(perp) * 110 };
          ai.attackTarget = null; return;
        }
      }
      if ((ai.airborneTimer > 0 || ai.stunTimer > 0) && ai.cds.R <= 0 && (state.difficulty >= 1 || Math.random() < 0.5)) castAbility(ai, 'R', pl.x, pl.y);
      if (ai.cds.R <= 0 && ai.hp < ai.maxHp * 0.58 && d < 280) castAbility(ai, 'R', pl.x, pl.y);
      if (ai.cds.W <= 0 && d < 120 && ai.hp < ai.maxHp * 0.80) castAbility(ai, 'W', pl.x, pl.y);
      if (ai.cds.E <= 0 && d < 98) castAbility(ai, 'E', pl.x, pl.y);
      if (ai.cds.Q <= 0 && d < 395 && d > 58) {
        let leadX = pl.x, leadY = pl.y;
        if (pl.moveTarget && state.difficulty >= 1) {
          const ma = Math.atan2(pl.moveTarget.y - pl.y, pl.moveTarget.x - pl.x);
          leadX += Math.cos(ma) * 38; leadY += Math.sin(ma) * 38;
        }
        castAbility(ai, 'Q', leadX, leadY);
      }
      const axe = state.axesOnGround.find(a => a.owner === ai && (!blueTur.alive || dist(a.x, a.y, blueTur.x, blueTur.y) > blueTurRange + 15));
      if (axe && dist(ai.x, ai.y, axe.x, axe.y) < 185 && pl.hp > 140) { ai.moveTarget = { x: axe.x, y: axe.y }; ai.attackTarget = null; }
      else { ai.attackTarget = pl; ai.moveTarget = null; }
      return;
    }

    if (ai.id === 'yasuo') {
      const incProj = state.projectiles.find(p => (p.type === 'axe' || p.type === 'shuriken' || p.type === 'katDagger' || p.type === 'lotusDagger' || p.type === 'sonicWave' || p.type === 'ezQ' || p.type === 'ezW' || p.type === 'ezUlt' || p.type === 'vayneAuto' || p.type === 'vayneE' || p.type === 'yoneQ3Wave' || p.type === 'rivenWindSlash' || p.type === 'lbQ' || p.type === 'lbE' || p.type === 'lbAuto' || p.type === 'lockeQ' || p.type === 'shyE' || p.type === 'blitzQ' || p.type === 'lucianW' || p.type === 'lucianAuto' || p.type === 'lucianRShot' || p.type === 'naafiriQ' || p.type === 'jayceQ' || p.type === 'jayceAuto') && p.owner !== ai);
      if (incProj && ai.cds.W <= 0 && dist(ai.x, ai.y, incProj.x, incProj.y) < 235 && Math.random() < 0.62 * diffScale) castAbility(ai, 'W', incProj.x, incProj.y);
      if (pl.airborneTimer > 0 && ai.cds.R <= 0 && d < 500) { castAbility(ai, 'R', pl.x, pl.y); return; }
      if (ai.cds.Q <= 0) {
        if (ai.qStacks >= 2 && d < 420 && pl.rBuffTimer <= 0) castAbility(ai, 'Q', pl.x, pl.y);
        else if (ai.qStacks < 2 && d < 155) castAbility(ai, 'Q', pl.x, pl.y);
      }
      if (ai.cds.E <= 0 && ai.eTargetImmunity <= 0 && d < 220 && d > 85) {
        castAbility(ai, 'E', pl.x, pl.y);
        if (ai.cds.Q <= 0 && Math.random() < 0.6) castAbility(ai, 'Q', pl.x, pl.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    if (ai.id === 'zed') {
      const rSh = getActiveShadow(ai, 'R'), wSh = getActiveShadow(ai, 'W');
      if (ai.cds.R <= 0 && !rSh && d < 340 && ai.energy >= 95 && pl.hp < pl.maxHp * 0.86) { castAbility(ai, 'R', pl.x, pl.y); return; }
      if (ai.cds.W <= 0 && !wSh && ai.energy >= 120 && d < 380 && d > 95) {
        const wDist = Math.min(260, d * 0.85);
        castAbility(ai, 'W', ai.x + Math.cos(angToPl) * wDist, ai.y + Math.sin(angToPl) * wDist);
      }
      const myShadows = state.shadows.filter(s => s.owner === ai);
      if (ai.cds.E <= 0 && ai.energy >= 40 && (d <= 118 || myShadows.some(s => dist(s.x, s.y, pl.x, pl.y) <= 118))) castAbility(ai, 'E', pl.x, pl.y);
      if (ai.cds.Q <= 0 && ai.energy >= 55 && d < 450) castAbility(ai, 'Q', pl.x, pl.y);
      if (rSh && rSh.age >= 1.2 && ai.cds.Q > 1.0 && ai.cds.E > 1.0 && (ai.hp < ai.maxHp * 0.45 || (pl.deathMark && pl.deathMark.timer < 0.9))) {
        if (dist(rSh.x, rSh.y, pl.x, pl.y) > d + 60) { castAbility(ai, 'R', pl.x, pl.y); return; }
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    if (ai.id === 'trundle') {
      if (ai.cds.W <= 0 && ai.mana >= 40 && d < 300) castAbility(ai, 'W', ai.x + Math.cos(angToPl) * 60, ai.y + Math.sin(angToPl) * 60);
      if (ai.cds.R <= 0 && ai.mana >= 80 && d < 345 && (pl.hp < pl.maxHp * 0.88 || ai.hp < ai.maxHp * 0.75 || pl.rBuffTimer > 0)) castAbility(ai, 'R', pl.x, pl.y);
      if (ai.cds.E <= 0 && ai.mana >= 60 && d > 105 && d < 345) castAbility(ai, 'E', pl.x + Math.cos(angToPl) * 38, pl.y + Math.sin(angToPl) * 38);
      if (ai.cds.Q <= 0 && ai.mana >= 20 && d < 155) castAbility(ai, 'Q', pl.x, pl.y);
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    if (ai.id === 'xinzhao') {
      if (ai.cds.W <= 0 && ai.mana >= 50 && d < 365) castAbility(ai, 'W', pl.x, pl.y);
      const eMax = pl.challengedTimer > 0 ? 445 : 265;
      if (ai.cds.E <= 0 && ai.mana >= 45 && d <= eMax && (d > 105 || ai.eAsBuffTimer <= 0)) { castAbility(ai, 'E', pl.x, pl.y); return; }
      if (ai.cds.Q <= 0 && ai.mana >= 30 && ai.qCharges === 0 && d < 135) castAbility(ai, 'Q', pl.x, pl.y);
      if (ai.cds.R <= 0 && ai.mana >= 80 && ((d < 165 && pl.hp < pl.maxHp * 0.85) || ai.hp < ai.maxHp * 0.50)) castAbility(ai, 'R', pl.x, pl.y);
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    if (ai.id === 'katarina') {
      if (ai.rChannel) { if (d <= 245) return; ai.rChannel = null; }
      if (ai.cds.Q <= 0 && d <= 365) castAbility(ai, 'Q', pl.x, pl.y);
      const myDags = state.daggers.filter(dg => dg.owner === ai);
      const hotDag = myDags.find(dg => dist(dg.x, dg.y, pl.x, pl.y) <= 135 && dist(ai.x, ai.y, dg.x, dg.y) <= 385);
      if (ai.cds.E <= 0 && hotDag) {
        castAbility(ai, 'E', hotDag.x, hotDag.y);
        if (ai.cds.W <= 0) castAbility(ai, 'W', ai.x, ai.y);
        return;
      }
      if (ai.cds.E <= 0 && d <= 370 && (ai.cds.W <= 0 || pl.hp < 240)) {
        castAbility(ai, 'E', pl.x, pl.y);
        if (ai.cds.W <= 0) castAbility(ai, 'W', ai.x, ai.y);
        return;
      }
      if (ai.cds.W <= 0 && d <= 125) castAbility(ai, 'W', ai.x, ai.y);
      if (ai.cds.R <= 0 && d <= 205 && pl.hp < pl.maxHp * 0.85) { castAbility(ai, 'R', pl.x, pl.y); return; }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- VAYNE AI FSM -----
    if (ai.id === 'vayne') {
      if (ai.cds.R <= 0 && ai.mana >= 80 && d <= 280 && (pl.hp < pl.maxHp * 0.85 || ai.hp < ai.maxHp * 0.78)) {
        castAbility(ai, 'R', pl.x, pl.y);
      }
      if (ai.cds.E <= 0 && ai.mana >= 70 && d <= 250 && (wouldCondemnHitWall(ai, pl) || d < 105)) {
        castAbility(ai, 'E', pl.x, pl.y);
        return;
      }
      if (ai.cds.Q <= 0 && ai.mana >= 30 && d < 260 && (d < 125 || ai.vayneRTimer > 0 || ai.aaCd > 0.18)) {
        const tumbleAng = (d < 125 ? Math.atan2(ai.y - pl.y, ai.x - pl.x) : angToPl + Math.PI * 0.45 * aiStrafeSign);
        castAbility(ai, 'Q', ai.x + Math.cos(tumbleAng) * 115, ai.y + Math.sin(tumbleAng) * 115);
        return;
      }
      if (d < 155 && ai.aaCd > 0.20) {
        const kiteAng = Math.atan2(ai.y - pl.y, ai.x - pl.x) + aiStrafeSign * 0.40;
        ai.moveTarget = { x: ai.x + Math.cos(kiteAng) * 110, y: ai.y + Math.sin(kiteAng) * 110 };
        ai.attackTarget = null;
      } else {
        ai.attackTarget = pl; ai.moveTarget = null;
      }
      return;
    }

    // ----- YONE AI FSM -----
    if (ai.id === 'yone') {
      if (ai.yoneBody && ai.yoneBody.age >= 0.50 && (ai.yoneBody.storedDmg >= pl.hp + pl.shield || ai.hp < ai.maxHp * 0.25)) {
        castAbility(ai, 'E', ai.x, ai.y);
        return;
      }
      if (ai.cds.R <= 0 && d <= 390 && (pl.airborneTimer > 0 || pl.hp < pl.maxHp * 0.75 || ai.yoneBody)) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (!ai.yoneBody && ai.cds.E <= 0 && d <= 320 && d > 85) {
        castAbility(ai, 'E', pl.x, pl.y);
        return;
      }
      if (ai.cds.Q <= 0 && ai.yoneQStacks >= 2 && d <= 340) {
        castAbility(ai, 'Q', pl.x, pl.y);
        return;
      }
      if (ai.cds.W <= 0 && d <= 185) {
        castAbility(ai, 'W', pl.x, pl.y);
      }
      if (ai.cds.Q <= 0 && ai.yoneQStacks < 2 && d <= 168) {
        castAbility(ai, 'Q', pl.x, pl.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- RIVEN AI FSM -----
    if (ai.id === 'riven') {
      if (ai.rivenRTimer > 0 && ai.rivenR2Ready && ai.rivenR1Age >= 0.35 && d <= 410 && (pl.hp < pl.maxHp * 0.38 || ai.rivenRTimer < 1.8)) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (ai.cds.R <= 0 && ai.rivenRTimer <= 0 && d <= 260 && (pl.hp < pl.maxHp * 0.88 || ai.hp < ai.maxHp * 0.75)) {
        castAbility(ai, 'R', pl.x, pl.y);
      }
      if (ai.cds.E <= 0 && d <= 280 && (d > 110 || ai.hp < ai.maxHp * 0.75)) {
        castAbility(ai, 'E', pl.x, pl.y);
        return;
      }
      if (ai.cds.W <= 0 && d <= (ai.rivenRTimer > 0 ? 136 : 112)) {
        castAbility(ai, 'W', pl.x, pl.y);
      }
      if ((ai.cds.Q <= 0 || (ai.rivenQStep > 0 && ai.rivenQWindow > 0 && ai.rivenQSubCd <= 0)) && ((d > 105 && d <= 240) || (d <= 135 && ai.rivenPStacks < 2 && ai.aaCd > 0.12))) {
        castAbility(ai, 'Q', pl.x, pl.y);
        return;
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- RAMMUS AI FSM -----
    if (ai.id === 'rammus') {
      if (ai.rammusQTimer > 0) {
        if (ai.cds.R <= 0 && ai.mana >= 80 && d <= 380 && (d > 110 || pl.hp < pl.maxHp * 0.75)) {
          castAbility(ai, 'R', pl.x, pl.y);
          return;
        }
        ai.moveTarget = { x: pl.x, y: pl.y }; ai.attackTarget = null;
        return;
      }
      if (ai.cds.E <= 0 && ai.mana >= 45 && d <= 205) {
        castAbility(ai, 'E', pl.x, pl.y);
      }
      if (ai.cds.W <= 0 && ai.mana >= 35 && ai.rammusWTimer <= 0 && ai.rammusQTimer <= 0 && d <= 155) {
        castAbility(ai, 'W', ai.x, ai.y);
      }
      if (ai.cds.Q <= 0 && ai.mana >= 40 && d > 135 && d <= 360 && ai.rammusWTimer <= 0) {
        castAbility(ai, 'Q', pl.x, pl.y);
        ai.moveTarget = { x: pl.x, y: pl.y }; ai.attackTarget = null;
        return;
      }
      if (ai.cds.R <= 0 && ai.mana >= 80 && d <= 420 && ((d > 155 && pl.hp < pl.maxHp * 0.78) || ai.hp < ai.maxHp * 0.45)) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- LEBLANC AI FSM -----
    if (ai.id === 'leblanc') {
      if (ai.lbWPad && ai.lbWRecastCd <= 0 && (ai.hp < ai.maxHp * 0.35 || (ai.cds.Q > 0.6 && ai.cds.E > 0.6 && d < 115))) {
        castAbility(ai, 'W', ai.x, ai.y);
        return;
      }
      if (ai.cds.Q <= 0 && ai.mana >= 45 && d <= 345) {
        castAbility(ai, 'Q', pl.x, pl.y);
      }
      if (ai.cds.W <= 0 && ai.mana >= 55 && ai.rootTimer <= 0 && d <= 240 && !ai.lbWPad) {
        castAbility(ai, 'W', pl.x, pl.y);
        return;
      }
      if (ai.cds.E <= 0 && ai.mana >= 50 && d <= 355) {
        let ex = pl.x, ey = pl.y;
        if (pl.moveTarget && state.difficulty >= 1) {
          const ma = Math.atan2(pl.moveTarget.y - pl.y, pl.moveTarget.x - pl.x);
          ex += Math.cos(ma) * 28; ey += Math.sin(ma) * 28;
        }
        castAbility(ai, 'E', ex, ey);
      }
      if (ai.cds.R <= 0 && ai.lbLastSkill && !ai.lbRPad) {
        if (ai.lbLastSkill === 'Q' && d <= 345) castAbility(ai, 'R', pl.x, pl.y);
        else if (ai.lbLastSkill === 'W' && ai.rootTimer <= 0 && d <= 240) { castAbility(ai, 'R', pl.x, pl.y); return; }
        else if (ai.lbLastSkill === 'E' && d <= 355) castAbility(ai, 'R', pl.x, pl.y);
      }
      if (d < 155 && ai.aaCd > 0.22 && ai.rootTimer <= 0) {
        const kiteAng = Math.atan2(ai.y - pl.y, ai.x - pl.x) + aiStrafeSign * 0.40;
        ai.moveTarget = { x: ai.x + Math.cos(kiteAng) * 110, y: ai.y + Math.sin(kiteAng) * 110 };
        ai.attackTarget = null;
      } else {
        ai.attackTarget = pl; ai.moveTarget = null;
      }
      return;
    }

    // ----- LOCKE AI FSM -----
    if (ai.id === 'locke') {
      if (ai.lockeWTimer > 0 && ai.lockeWAge >= 0.85 && (ai.hp < ai.maxHp * 0.25 || (ai.lockeWStored >= ai.maxHp * 0.20 && ai.lockeWTimer < 0.9))) {
        castAbility(ai, 'W', ai.x, ai.y);
        return;
      }
      const execThresh = Math.min(0.32, 0.14 + 0.03 * ai.lockeSouls);
      if (ai.cds.R <= 0 && ai.mana >= 90 && d <= 410 && (pl.hp / Math.max(1, pl.maxHp) <= execThresh + 0.16 || (d < 210 && pl.hp < pl.maxHp * 0.65))) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (ai.cds.E <= 0 && ai.mana >= 45 && ai.rootTimer <= 0 && d > 115 && d <= 275) {
        castAbility(ai, 'E', pl.x, pl.y);
        return;
      }
      if (((ai.lockeQCharges > 0 && ai.lockeQSubCd <= 0) || (ai.cds.Q <= 0 && ai.mana >= 55)) && d <= 410) {
        castAbility(ai, 'Q', pl.x, pl.y);
      }
      if (ai.cds.W <= 0 && ai.mana >= 55 && ai.lockeWTimer <= 0 && d < 210 && ai.hp > ai.maxHp * 0.28) {
        castAbility(ai, 'W', ai.x, ai.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- SHYVANA AI FSM -----
    if (ai.id === 'shyvana') {
      if (ai.cds.R <= 0 && !ai.shyDragon && ai.shyFury >= 100 && ai.rootTimer <= 0 && d <= 355 && pl.hp < pl.maxHp * 0.92) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (ai.shyWTimer > 0 && ai.shyWAge >= 0.85 && d <= (ai.shyDragon ? 170 : 140) && ((ai.shyDragon && ai.hp < ai.maxHp * 0.72) || ai.shyWTimer < 0.7)) {
        castAbility(ai, 'W', ai.x, ai.y);
      }
      if (ai.cds.E <= 0 && d <= 425) {
        castAbility(ai, 'E', pl.x, pl.y);
      }
      if (ai.cds.W <= 0 && ai.shyWTimer <= 0 && d < 260) {
        castAbility(ai, 'W', ai.x, ai.y);
      }
      if (ai.cds.Q <= 0 && ai.shyQCharges <= 0 && d <= (ai.shyDragon ? 150 : 115)) {
        castAbility(ai, 'Q', ai.x, ai.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- BLITZCRANK AI FSM -----
    if (ai.id === 'blitzcrank') {
      if (ai.cds.R <= 0 && ai.mana >= 85 && d <= 205 && (pl.shield > 20 || pl.hp < pl.maxHp * 0.72 || d < 140)) {
        castAbility(ai, 'R', pl.x, pl.y);
      }
      if (ai.cds.Q <= 0 && ai.mana >= 85 && d >= 105 && d <= 460 && Math.random() < 0.45 + 0.45 * diffScale) {
        let qx = pl.x, qy = pl.y;
        if (pl.moveTarget && state.difficulty >= 1) {
          const ma = Math.atan2(pl.moveTarget.y - pl.y, pl.moveTarget.x - pl.x);
          qx += Math.cos(ma) * 30; qy += Math.sin(ma) * 30;
        }
        castAbility(ai, 'Q', qx, qy);
        return;
      }
      if (ai.cds.W <= 0 && ai.mana >= 60 && ai.blitzWTimer <= 0 && d > 115 && d < 320) {
        castAbility(ai, 'W', pl.x, pl.y);
      }
      if (ai.cds.E <= 0 && ai.mana >= 25 && d < 130) {
        castAbility(ai, 'E', pl.x, pl.y);
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- LUCIAN AI FSM -----
    if (ai.id === 'lucian') {
      if (ai.lucianR) {
        const curAng = Math.atan2(pl.y - ai.y, pl.x - ai.x);
        let diffAng = Math.abs(curAng - ai.lucianR.angle);
        while (diffAng > Math.PI) diffAng = Math.abs(diffAng - Math.PI * 2);
        if (diffAng > 0.75 && ai.cds.E <= 0 && ai.mana >= 35 && ai.rootTimer <= 0) {
          castAbility(ai, 'E', pl.x, pl.y);
          return;
        }
        const desiredD = clamp(d, 155, 250);
        ai.moveTarget = {
          x: pl.x - Math.cos(ai.lucianR.angle) * desiredD,
          y: pl.y - Math.sin(ai.lucianR.angle) * desiredD
        };
        ai.attackTarget = null;
        return;
      }
      if (ai.lucianPassive <= 0) {
        if (ai.cds.Q <= 0 && ai.mana >= 50 && d <= 280) {
          castAbility(ai, 'Q', pl.x, pl.y);
        } else if (ai.cds.W <= 0 && ai.mana >= 50 && d <= 390 && d > 85) {
          castAbility(ai, 'W', pl.x, pl.y);
        } else if (ai.cds.E <= 0 && ai.mana >= 35 && ai.rootTimer <= 0 && (d < 105 || (d > 210 && d < 340 && pl.hp < ai.hp * 1.1))) {
          const eAng = d < 105
            ? Math.atan2(ai.y - pl.y, ai.x - pl.x) + aiStrafeSign * 0.50
            : Math.atan2(pl.y - ai.y, pl.x - ai.x) + aiStrafeSign * 0.55;
          castAbility(ai, 'E', ai.x + Math.cos(eAng) * 165, ai.y + Math.sin(eAng) * 165);
          return;
        } else if (ai.cds.R <= 0 && ai.mana >= 85 && d >= 165 && d <= 405 && pl.hp < pl.maxHp * 0.65 && ai.aaCd > 0.14) {
          castAbility(ai, 'R', pl.x, pl.y);
          return;
        }
      }
      if (d < 135 && ai.aaCd > 0.20 && ai.rootTimer <= 0) {
        const kiteAng = Math.atan2(ai.y - pl.y, ai.x - pl.x) + aiStrafeSign * 0.42;
        ai.moveTarget = { x: ai.x + Math.cos(kiteAng) * 105, y: ai.y + Math.sin(kiteAng) * 105 };
        ai.attackTarget = null;
      } else {
        ai.attackTarget = pl; ai.moveTarget = null;
      }
      return;
    }

    // ----- NAAFIRI AI FSM -----
    if (ai.id === 'naafiri') {
      if (ai.naafiriRRecast > 0 && d <= 475) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (ai.cds.W <= 0 && ai.mana >= 60 && d <= 360 && (ai.hp < ai.maxHp * 0.55 || pl.hp < pl.maxHp * 0.72)) {
        castAbility(ai, 'W', ai.x, ai.y);
      }
      if (((ai.naafiriQWindow > 0 && ai.naafiriQSubCd <= 0) || (ai.cds.Q <= 0 && ai.mana >= 45)) && d <= 415) {
        castAbility(ai, 'Q', pl.x, pl.y);
      }
      if (ai.cds.R <= 0 && ai.mana >= 85 && d >= 145 && d <= 465 && pl.hp < pl.maxHp * 0.78) {
        castAbility(ai, 'R', pl.x, pl.y);
        return;
      }
      if (ai.cds.E <= 0 && ai.mana >= 45 && ai.rootTimer <= 0 && d <= 265 && d > 85) {
        castAbility(ai, 'E', pl.x, pl.y);
        return;
      }
      ai.attackTarget = pl; ai.moveTarget = null;
      return;
    }

    // ----- JAYCE AI FSM -----
    if (ai.id === 'jayce') {
      if (ai.jayceForm === 'cannon') {
        if (ai.cds.Q <= 0 && ai.mana >= 100 && ai.cds.E <= 0 && d <= 520) {
          const gateAng = Math.atan2(pl.y - ai.y, pl.x - ai.x);
          castAbility(ai, 'E', ai.x + Math.cos(gateAng) * 72, ai.y + Math.sin(gateAng) * 72);
          castAbility(ai, 'Q', pl.x, pl.y);
        } else if (ai.cds.Q <= 0 && ai.mana >= 50 && d <= 425) {
          castAbility(ai, 'Q', pl.x, pl.y);
        }
        if (ai.cds.W <= 0 && ai.mana >= 40 && d <= 215 && ai.jayceWCharges <= 0) {
          castAbility(ai, 'W', pl.x, pl.y);
        }
        if (ai.cds.R <= 0 && d <= 285 && ai.cds.Q > 1.2 && ai.jayceOtherCds.Q <= 0 && ai.mana >= 90 && (pl.hp < pl.maxHp * 0.78 || d < 165)) {
          castAbility(ai, 'R', pl.x, pl.y);
          return;
        }
        if (d < 135 && ai.aaCd > 0.20 && ai.rootTimer <= 0) {
          const kiteAng = Math.atan2(ai.y - pl.y, ai.x - pl.x) + aiStrafeSign * 0.40;
          ai.moveTarget = { x: ai.x + Math.cos(kiteAng) * 105, y: ai.y + Math.sin(kiteAng) * 105 };
          ai.attackTarget = null;
        } else {
          ai.attackTarget = pl; ai.moveTarget = null;
        }
      } else {
        if (ai.cds.Q <= 0 && ai.mana >= 50 && ai.rootTimer <= 0 && d <= 325) {
          castAbility(ai, 'Q', pl.x, pl.y);
          return;
        }
        if (ai.cds.W <= 0 && ai.mana >= 40 && d <= 145) {
          castAbility(ai, 'W', ai.x, ai.y);
        }
        if (ai.cds.E <= 0 && ai.mana >= 50 && d <= 122 && (pl.hp < pl.maxHp * 0.35 || ai.hp < ai.maxHp * 0.42 || (ai.cds.Q > 1.5 && ai.cds.R <= 0.5))) {
          castAbility(ai, 'E', pl.x, pl.y);
        }
        if (ai.cds.R <= 0 && ai.cds.Q > 1.5 && ai.cds.E > 1.5 && ai.jayceOtherCds.Q <= 0 && d > 130) {
          castAbility(ai, 'R', pl.x, pl.y);
          return;
        }
        ai.attackTarget = pl; ai.moveTarget = null;
      }
      return;
    }

    const aiPlugin = CHAMPIONS[ai.id];
    if (aiPlugin && typeof aiPlugin.updateAI === 'function') {
      aiPlugin.updateAI(ai, pl, dt, champApi, { d, angToPl, strafeSign: aiStrafeSign, diffScale });
      return;
    }

    // Generic plugin fallback AI (ranged kite / melee chase + Q/W/E/R casting)
    const isRangedAi = getEffectiveAttackRange(ai) >= 130;
    const canCastSlot = slot => {
      if (ai.cds[slot] <= 0) return true;
      return !!(aiPlugin && typeof aiPlugin.canRecast === 'function' && aiPlugin.canRecast(ai, slot, champApi));
    };
    const isRecastSlot = slot => !!(aiPlugin && typeof aiPlugin.canRecast === 'function' && aiPlugin.canRecast(ai, slot, champApi));
    const qRange = isRangedAi ? 430 : 280;
    const wRange = isRangedAi ? 380 : 210;
    const eRange = isRangedAi ? 420 : 260;
    const rRange = isRangedAi ? 460 : 300;
    if (canCastSlot('E') && d <= eRange) {
      if (castAbility(ai, 'E', pl.x, pl.y)) return;
    }
    if (canCastSlot('Q') && d <= qRange) {
      if (castAbility(ai, 'Q', pl.x, pl.y)) return;
    }
    if (canCastSlot('W') && d <= wRange && (ai.hp < ai.maxHp * 0.85 || d <= 260 || isRecastSlot('W'))) {
      if (castAbility(ai, 'W', pl.x, pl.y)) return;
    }
    if (canCastSlot('R') && d <= rRange && (pl.hp < pl.maxHp * 0.72 || ai.hp < ai.maxHp * 0.55 || isRecastSlot('R'))) {
      if (castAbility(ai, 'R', pl.x, pl.y)) return;
    }
    if (isRangedAi && d < 135 && ai.aaCd > 0.20 && ai.rootTimer <= 0) {
      const kiteAng = Math.atan2(ai.y - pl.y, ai.x - pl.x) + aiStrafeSign * 0.40;
      ai.moveTarget = { x: ai.x + Math.cos(kiteAng) * 105, y: ai.y + Math.sin(kiteAng) * 105 };
      ai.attackTarget = null;
    } else {
      ai.attackTarget = pl; ai.moveTarget = null;
    }
  }

  // =========================================================================
  // 11. CORE PHYSICS & SIMULATION LOOP (DELTA-TIME)
  // =========================================================================
  function syncOlafAxeState() {
    for (const ch of getAllChampions()) {
      if (ch && ch.id === 'olaf') {
        ch.axeOut = state.axesOnGround.some(a => a.owner === ch) ||
                    state.projectiles.some(p => p.type === 'axe' && p.owner === ch);
      }
    }
  }

  function updateChampion(c, dt) {
    if (!c) return;
    withFeedback(isPlayerRelated(c), () => updateChampionInner(c, dt));
  }

  function updateChampionInner(c, dt) {
    if (!c.alive) {
      if (state.roundOver) return;
      c.respawnTimer -= dt;
      for (const k in c.cds) c.cds[k] = Math.max(0, c.cds[k] - dt);
      for (const k in c.jayceOtherCds) c.jayceOtherCds[k] = Math.max(0, c.jayceOtherCds[k] - dt);
      if (c.respawnTimer <= 0) {
        const fnt = (state.gameMode === '5v5' && window.GameAI5v5)
          ? window.GameAI5v5.getFountainSlotPos(c.team, c.role || 'mid', RIFT_SCALE)
          : getTeamFountain(c.team);
        c.alive = true; c.x = fnt.tpX !== undefined ? fnt.tpX : fnt.x; c.y = fnt.tpY !== undefined ? fnt.tpY : fnt.y;
        c.recall = null;
        c.hp = c.maxHp; c.mana = c.maxMana; c.energy = c.maxEnergy;
        c.flow = c.id === 'yasuo' ? 35 : 0;
        c.shield = 0; c.shieldTimer = 0; c.slowTimer = 0; c.exhaustTimer = 0; c.stunTimer = 0; c.tauntTimer = 0; c.tauntTarget = null; c.rootTimer = 0; c.gwTimer = 0; c.armorShredTimer = 0; c.j4ShredTimer = 0;
        c.silenceTimer = 0; c.fearTimer = 0; c.fearSource = null; c.blitzGrab = null; c.lockeNails = null; c.lucianWMark = null; c.blitzRMark = null;
        c.naafiriBleed = null; c.jayceShredTimer = 0;
        c.lbQMark = null; c.rammusQTimer = 0; c.rammusWTimer = 0; c.rammusETimer = 0; c.lbStealthTimer = 0; c.lbWPad = null; c.lbRPad = null;
        c.lockeQCharges = 0; c.lockeQWindow = 0; c.lockeQSubCd = 0; c.lockeWTimer = 0; c.lockeWAge = 0; c.lockeWStored = 0; c.lockeEDash = null;
        if (c.shyDragon) revertShyvanaDragon(c);
        c.shyQCharges = 0; c.shyQWindow = 0; c.shyQSubCd = 0; c.shyQStep = 0; c.shyWTimer = 0; c.shyWAge = 0; c.shyRJump = null;
        if (c.id === 'shyvana') c.shyFury = Math.max(c.shyFury, 25);
        c.blitzQCastLock = 0; c.blitzWTimer = 0; c.blitzWSlowTimer = 0; c.blitzEEmpowered = 0;
        c.lucianPassive = 0; c.lucianSecondShotQueue = null; c.lucianWMsTimer = 0; c.lucianEDash = null; c.lucianR = null;
        c.naafiriQWindow = 0; c.naafiriQSubCd = 0; c.naafiriWTimer = 0; c.naafiriEDash = null;
        c.naafiriRWindup = null; c.naafiriRDash = null; c.naafiriRMarkWindow = 0; c.naafiriRRecast = 0;
        c.naafiriSpawnCd = Math.max(7.0, 12.0 - 0.25 * (c.level - 1));
        if (c.id === 'naafiri') {
          state.naafiriHounds = state.naafiriHounds.filter(h => h.owner !== c);
          spawnNaafiriHound(c, false);
          spawnNaafiriHound(c, false);
        }
        c.jayceForm = 'cannon';
        c.jayceOtherCds = { Q: 0, W: 0, E: 0 };
        c.jaycePassMs = 0; c.jayceFormProc = 0; c.jayceGateMs = 0;
        c.jayceWCharges = 0; c.jayceWChargeTimer = 0; c.jayceWTimer = 0; c.jayceWTick = 0; c.jayceQJump = null;
        c.ahriDash = null; c.ahriRUntil = 0; c.ahriRCharges = 0; c.ahriRRecastCd = 0; c.ahriWTimer = 0; c.ahriShots = [];
        const respPlugin = CHAMPIONS[c.id];
        if (respPlugin && typeof respPlugin.onRespawn === 'function') {
          respPlugin.onRespawn(c, champApi);
        }
        if (c.id === 'jayce') {
          c.maxCds = { ...c.maxCds, Q: 7.0, W: 8.5, E: 11.0 };
          if (c === getPlayer()) drawSkillIcons();
        }
        c.flashGlow = 0.5;
        c.lastRespawnInfo = null;
        spawnParticles(c.x, c.y - 12, 24, c.team === 'blue' ? '#38bdf8' : '#f87171', 150, 0.55, 4);
        addFloatText(c.x, c.y - 24, 'HỒI SINH!', '#4ade80', 15);
      }
      return;
    }

    const opp = getOpponent(c);
    const stats = getEffectiveStats(c);
    const lm = lvlMult(c);

    const ownSpawn = c.team === 'blue' ? BLUE_SPAWN : RED_SPAWN;
    const ownFnt = getTeamFountain(c.team);
    const inFountain = dist(c.x, c.y, ownFnt.x, ownFnt.y) <= ownFnt.r
      || (state.gameMode === '5v5' && dist(c.x, c.y, ownSpawn.x, ownSpawn.y) <= 135);
    c.inFountain = inFountain;
    if (inFountain) {
      const needHeal = c.hp < c.maxHp || (c.maxMana > 0 && c.mana < c.maxMana);
      if (c.hp < c.maxHp) {
        c.hp = Math.min(c.maxHp, c.hp + Math.max(125 + c.level * 12, c.maxHp * 0.20) * dt);
      }
      if (c.maxMana > 0) {
        c.mana = Math.min(c.maxMana, c.mana + Math.max(80, c.maxMana * 0.25) * dt);
      }
      if (c.maxEnergy > 0) {
        c.energy = Math.min(c.maxEnergy, c.energy + Math.max(60, c.maxEnergy * 0.35) * dt);
      }
      if (needHeal && Math.random() < 0.35) {
        spawnParticles(c.x + (Math.random() - 0.5) * 30, c.y - 6, 1, c.team === 'blue' ? '#34d399' : '#fb923c', 55, 0.45, 3.0);
      }
    }

    for (const k in c.cds) {
      const cdStep = (c.blueBuffTimer > 0 && (k === 'Q' || k === 'W' || k === 'E' || k === 'R')) ? dt * 1.25 : dt;
      c.cds[k] = Math.max(0, c.cds[k] - cdStep);
    }
    if (c.blueBuffTimer > 0) {
      c.blueBuffTimer = Math.max(0, c.blueBuffTimer - dt);
      if (c.maxMana > 0) c.mana = Math.min(c.maxMana, c.mana + 14 * dt);
      if (c.id === 'zed' || c.id === 'leesin') c.energy = Math.min(c.maxEnergy, c.energy + 18 * dt);
      if (c.id === 'yasuo') c.flow = Math.min(100, c.flow + 4 * dt);
    }
    if (c.redBuffTimer > 0) {
      c.redBuffTimer = Math.max(0, c.redBuffTimer - dt);
      if (c.hp < c.maxHp) c.hp = Math.min(c.maxHp, c.hp + c.maxHp * 0.015 * dt);
    }
    if (c.redBurnTimer > 0) {
      c.redBurnTimer -= dt;
      c.redBurnTick -= dt;
      if (c.redBurnTick <= 0 && c.alive) {
        c.redBurnTick = 0.5;
        const src = c.redBurnSource;
        const bDmg = 7 + 1.5 * ((src && src.level) || 1);
        dealDamage(src, c, bDmg, 'true', false, false);
        spawnParticles(c.x, c.y - 12, 4, '#ef4444', 65, 0.22, 2.5);
      }
      if (c.redBurnTimer <= 0) c.redBurnSource = null;
    }
    const championPlugin = CHAMPIONS[c.id];
    if (championPlugin && typeof championPlugin.updateChampion === 'function') championPlugin.updateChampion(c, dt, champApi);
    c.aaCd = Math.max(0, c.aaCd - dt);
    c.aaAnim = Math.max(0, c.aaAnim - dt);
    c.eTargetImmunity = Math.max(0, c.eTargetImmunity - dt);
    c.rPenTimer = Math.max(0, c.rPenTimer - dt);
    c.wBuffTimer = Math.max(0, c.wBuffTimer - dt);
    c.rBuffTimer = Math.max(0, c.rBuffTimer - dt);
    c.rMsTimer = Math.max(0, c.rMsTimer - dt);
    c.slowTimer = Math.max(0, c.slowTimer - dt);
    c.exhaustTimer = Math.max(0, c.exhaustTimer - dt);
    c.stunTimer = Math.max(0, c.stunTimer - dt);
    c.armorShredTimer = Math.max(0, c.armorShredTimer - dt);
    c.j4ShredTimer = Math.max(0, c.j4ShredTimer - dt);
    c.j4PassiveCd = Math.max(0, c.j4PassiveCd - dt);
    c.gwTimer = Math.max(0, c.gwTimer - dt);
    c.flashGlow = Math.max(0, c.flashGlow - dt);
    c.hurtFlash = Math.max(0, c.hurtFlash - dt);
    c.passiveCd = Math.max(0, c.passiveCd - dt);
    c.untargetableTimer = Math.max(0, c.untargetableTimer - dt);
    c.qEmpowered = Math.max(0, c.qEmpowered - dt);
    c.qAdBuffTimer = Math.max(0, c.qAdBuffTimer - dt);
    c.adSappedTimer = Math.max(0, c.adSappedTimer - dt);
    c.ghostTimer = Math.max(0, c.ghostTimer - dt);
    c.healMsTimer = Math.max(0, c.healMsTimer - dt);
    c.eAsBuffTimer = Math.max(0, c.eAsBuffTimer - dt);
    c.rGuardTimer = Math.max(0, c.rGuardTimer - dt);
    c.challengedTimer = Math.max(0, c.challengedTimer - dt);
    c.wSpeedTimer = Math.max(0, c.wSpeedTimer - dt);
    c.spinAnimTimer = Math.max(0, c.spinAnimTimer - dt);
    c.wRecastTimer = Math.max(0, c.wRecastTimer - dt);
    c.ironWillTimer = Math.max(0, c.ironWillTimer - dt);
    c.eRecastTimer = Math.max(0, c.eRecastTimer - dt);
    c.eMarkedTimer = Math.max(0, c.eMarkedTimer - dt);
    c.jaxWEmpowered = Math.max(0, c.jaxWEmpowered - dt);
    c.jaxRBuffTimer = Math.max(0, c.jaxRBuffTimer - dt);
    c.vayneQEmpowered = Math.max(0, c.vayneQEmpowered - dt);
    c.vayneStealthTimer = Math.max(0, c.vayneStealthTimer - dt);
    c.brushRevealTimer = Math.max(0, (c.brushRevealTimer || 0) - dt);
    c.dragonBuffTimer = Math.max(0, (c.dragonBuffTimer || 0) - dt);
    c.roshanBuffTimer = Math.max(0, (c.roshanBuffTimer || 0) - dt);
    c.vayneRTimer = Math.max(0, c.vayneRTimer - dt);
    if (c.silverTimer > 0) {
      c.silverTimer -= dt;
      if (c.silverTimer <= 0) { c.silverStacks = 0; c.silverOwner = null; }
    }
    if (c.yoneQStackTimer > 0) {
      c.yoneQStackTimer -= dt;
      if (c.yoneQStackTimer <= 0) c.yoneQStacks = 0;
    }
    if (c.rivenPTimer > 0) {
      c.rivenPTimer -= dt;
      if (c.rivenPTimer <= 0) c.rivenPStacks = 0;
    }
    c.rivenQSubCd = Math.max(0, c.rivenQSubCd - dt);
    if (c.rivenQWindow > 0) {
      c.rivenQWindow -= dt;
      if (c.rivenQWindow <= 0) { c.rivenQStep = 0; c.rivenQSubCd = 0; }
    }
    c.lbPassiveCd = Math.max(0, c.lbPassiveCd - dt);
    c.lbStealthTimer = Math.max(0, c.lbStealthTimer - dt);
    c.lbWRecastCd = Math.max(0, c.lbWRecastCd - dt);
    c.lbRRecastCd = Math.max(0, c.lbRRecastCd - dt);
    if (c.lbWPad) { c.lbWPad.life -= dt; if (c.lbWPad.life <= 0) c.lbWPad = null; }
    if (c.lbRPad) { c.lbRPad.life -= dt; if (c.lbRPad.life <= 0) c.lbRPad = null; }
    if (c.lbQMark) { c.lbQMark.timer -= dt; if (c.lbQMark.timer <= 0) c.lbQMark = null; }
    if (c.lockeNails) { c.lockeNails.timer -= dt; if (c.lockeNails.timer <= 0) c.lockeNails = null; }
    if (c.lucianWMark) { c.lucianWMark.timer -= dt; if (c.lucianWMark.timer <= 0) c.lucianWMark = null; }
    if (c.blitzRMark) {
      c.blitzRMark.timer -= dt;
      if (c.blitzRMark.timer <= 0) {
        const bm = c.blitzRMark;
        c.blitzRMark = null;
        if (bm.owner && bm.owner.alive) {
          dealDamage(bm.owner, c, bm.dmg, 'magic', false, false);
          state.slashFx.push({ type: 'blitzZap', x: c.x, y: c.y - 14, life: 0.24, maxLife: 0.24 });
          spawnParticles(c.x, c.y - 14, 10, '#7ef9ff', 120, 0.26, 3.0);
          SFX.blitzZap();
        }
      }
      if (!c.alive) return;
    }
    c.silenceTimer = Math.max(0, c.silenceTimer - dt);
    if (c.fearTimer > 0) {
      c.fearTimer = Math.max(0, c.fearTimer - dt);
      if (c.fearTimer <= 0) c.fearSource = null;
    }
    c.rootTimer = Math.max(0, c.rootTimer - dt);
    c.lockeQSubCd = Math.max(0, c.lockeQSubCd - dt);
    if (c.lockeQWindow > 0) {
      c.lockeQWindow -= dt;
      if (c.lockeQWindow <= 0) {
        if (c.lockeQCharges > 0) {
          const refMana = 15 * c.lockeQCharges;
          const refCd = 1.2 * c.lockeQCharges;
          c.mana = Math.min(c.maxMana, c.mana + refMana);
          c.cds.Q = Math.max(0, c.cds.Q - refCd);
          addFloatText(c.x, c.y - 22, `+${refMana} NL · -${refCd.toFixed(1)}s Q`, '#67e8f9', 11.5);
        }
        c.lockeQCharges = 0; c.lockeQWindow = 0;
      }
    }
    if (c.lockeWTimer > 0) {
      c.lockeWAge += dt;
      c.lockeWTimer -= dt;
      const burn = c.maxHp * 0.045 * dt;
      const taken = Math.min(Math.max(0, c.hp - 1), burn);
      if (taken > 0) { c.hp -= taken; c.lockeWStored += taken; }
      if (Math.random() < 0.35) spawnParticles(c.x, c.y - 12, 1, '#67e8f9', 35, 0.26, 2.8);
      if (c.lockeWTimer <= 0) finishLockeW(c);
    }
    c.shyQSubCd = Math.max(0, c.shyQSubCd - dt);
    if (c.shyQWindow > 0) {
      c.shyQWindow -= dt;
      if (c.shyQWindow <= 0) { c.shyQCharges = 0; c.shyQStep = 0; }
    }
    if (c.shyWTimer > 0) {
      c.shyWAge += dt;
      c.shyWTimer -= dt;
      if (Math.random() < 0.4) spawnParticles(c.x, c.y - 12, 1, c.shyDragon ? '#f97316' : '#fb923c', 45, 0.26, 3.0);
      if (c.shyWTimer <= 0) detonateShyvanaW(c);
    }
    if (c.id === 'shyvana') {
      if (c.shyDragon) {
        c.shyFury = Math.max(0, c.shyFury - 8.5 * dt);
        if (Math.random() < 0.35) spawnParticles(c.x, c.y - 16, 1, '#f97316', 50, 0.28, 3.2);
        if (c.shyFury <= 0) revertShyvanaDragon(c);
      } else {
        c.shyFury = Math.min(100, c.shyFury + 2.2 * dt);
      }
    }
    c.blitzQCastLock = Math.max(0, c.blitzQCastLock - dt);
    if (c.blitzWTimer > 0) {
      c.blitzWTimer -= dt;
      if (Math.random() < 0.35) spawnParticles(c.x, c.y - 12, 1, '#fde047', 45, 0.24, 2.8);
      if (c.blitzWTimer <= 0) {
        c.blitzWTimer = 0;
        c.blitzWSlowTimer = 1.5;
        addFloatText(c.x, c.y - 22, 'QUÁ TẢI (-TỐC)', '#94a3b8', 11.5);
      }
    }
    c.blitzWSlowTimer = Math.max(0, c.blitzWSlowTimer - dt);
    c.blitzEEmpowered = Math.max(0, c.blitzEEmpowered - dt);
    c.lucianPassive = Math.max(0, c.lucianPassive - dt);
    c.lucianWMsTimer = Math.max(0, c.lucianWMsTimer - dt);
    if (c.lucianWMsTimer > 0 && Math.random() < 0.35) spawnParticles(c.x, c.y - 12, 1, '#fde047', 40, 0.24, 2.8);
    c.jayceShredTimer = Math.max(0, c.jayceShredTimer - dt);
    if (c.naafiriBleed) {
      c.naafiriBleed.timer -= dt;
      c.naafiriBleed.tickAcc -= dt;
      if (c.naafiriBleed.tickAcc <= 0 && c.naafiriBleed.owner) {
        c.naafiriBleed.tickAcc += 0.5;
        const tickDmg = c.naafiriBleed.tickDmg || (10 * lvlMult(c.naafiriBleed.owner) + 0.14 * getEffectiveStats(c.naafiriBleed.owner).ad);
        dealDamage(c.naafiriBleed.owner, c, tickDmg, 'phys', false, false);
        spawnParticles(c.x, c.y - 12, 3, '#ef4444', 60, 0.22, 2.5);
        if (!c.alive) return;
      }
      if (c.naafiriBleed && c.naafiriBleed.timer <= 0) c.naafiriBleed = null;
    }
    if (c.naafiriQWindow > 0) {
      c.naafiriQWindow = Math.max(0, c.naafiriQWindow - dt);
      if (c.naafiriQWindow <= 0 && c.id === 'naafiri') c.cds.Q = Math.max(0.5, c.cds.Q);
    }
    c.naafiriQSubCd = Math.max(0, c.naafiriQSubCd - dt);
    if (c.naafiriWTimer > 0) {
      c.naafiriWTimer = Math.max(0, c.naafiriWTimer - dt);
      if (Math.random() < 0.35) spawnParticles(c.x, c.y - 14, 1, '#ef4444', 45, 0.24, 3.0);
    }
    c.naafiriRMarkWindow = Math.max(0, c.naafiriRMarkWindow - dt);
    c.naafiriRRecast = Math.max(0, c.naafiriRRecast - dt);
    if (c.id === 'naafiri') {
      const maxHounds = getNaafiriMaxHounds(c);
      const permCount = state.naafiriHounds.filter(h => h.owner === c && !h.isTemp).length;
      const baseSpawnCd = Math.max(7.0, 12.0 - 0.25 * (c.level - 1));
      if (permCount < maxHounds) {
        c.naafiriSpawnCd -= dt;
        if (c.naafiriSpawnCd <= 0) {
          spawnNaafiriHound(c, false);
          c.naafiriSpawnCd = baseSpawnCd;
          addFloatText(c.x, c.y - 24, '+1 CHÓ SĂN!', '#f87171', 12);
        }
      } else {
        c.naafiriSpawnCd = baseSpawnCd;
      }
    }
    for (const k in c.jayceOtherCds) c.jayceOtherCds[k] = Math.max(0, c.jayceOtherCds[k] - dt);
    c.jaycePassMs = Math.max(0, c.jaycePassMs - dt);
    c.jayceFormProc = Math.max(0, c.jayceFormProc - dt);
    if (c.jayceGateMs > 0) {
      c.jayceGateMs = Math.max(0, c.jayceGateMs - dt);
      if (Math.random() < 0.30) spawnParticles(c.x, c.y - 12, 1, '#38bdf8', 42, 0.24, 2.8);
    }
    if (c.jayceWCharges > 0) {
      c.jayceWChargeTimer = Math.max(0, c.jayceWChargeTimer - dt);
      if (c.jayceWChargeTimer <= 0) c.jayceWCharges = 0;
    }
    if (c.jayceWTimer > 0) {
      c.jayceWTimer = Math.max(0, c.jayceWTimer - dt);
      c.jayceWTick -= dt;
      if (Math.random() < 0.35) spawnParticles(c.x + (Math.random() - 0.5) * 40, c.y - 12, 1, '#7ef9ff', 50, 0.24, 2.8);
      if (c.jayceWTick <= 0) {
        c.jayceWTick = 0.5;
        const wDmg = 28 * lm + 0.25 * stats.ad;
        for (const e of getEnemyUnits(c.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(c.x, c.y, e.x, e.y) <= 130 + e.r * 0.4) {
            dealDamage(c, e, wDmg, 'magic', false, false);
          }
        }
      }
    }
    if (c.lucianSecondShotQueue) {
      c.lucianSecondShotQueue.delay -= dt;
      if (c.lucianSecondShotQueue.delay <= 0) {
        const lq = c.lucianSecondShotQueue;
        c.lucianSecondShotQueue = null;
        let tgt = (lq.target && lq.target.alive && lq.target.untargetableTimer <= 0 && dist(c.x, c.y, lq.target.x, lq.target.y) <= c.attackRange + lq.target.r + 120) ? lq.target : null;
        if (!tgt) {
          tgt = getEnemyUnits(c.team, true).find(e => e.alive && e.untargetableTimer <= 0 && !isUnitStealthed(e) && dist(c.x, c.y, e.x, e.y) <= c.attackRange + e.r + 45);
        }
        if (tgt) {
          const ang2 = Math.atan2(tgt.y - c.y, tgt.x - c.x);
          if (!c.lucianR) c.facing = ang2;
          c.aaAnim = 0.16; c.aaSwingDir *= -1;
          state.projectiles.push({
            type: 'lucianAuto', owner: c, target: tgt,
            x: c.x + Math.cos(ang2) * 18,
            y: c.y - 16 + Math.sin(ang2) * 18,
            prevX: c.x, prevY: c.y - 16,
            vx: Math.cos(ang2) * 860,
            vy: Math.sin(ang2) * 860,
            r: 8, distLeft: 440, raw: stats.ad * 0.55, isSecond: true, isCrit: false, spin: ang2
          });
          SFX.lucianPassive();
        }
      }
    }
    if (c.tauntTimer > 0) {
      c.tauntTimer = Math.max(0, c.tauntTimer - dt);
      if (c.tauntTimer <= 0 || !c.tauntTarget || !c.tauntTarget.alive) { c.tauntTimer = 0; c.tauntTarget = null; }
    }
    c.rammusETimer = Math.max(0, c.rammusETimer - dt * ((c.rammusQTimer > 0 || c.rammusWTimer > 0) ? 0.35 : 1.0));
    if (c.rammusQTimer > 0) {
      c.rammusQAge += dt;
      c.rammusQTimer -= dt;
      c.rammusSpinPhase += dt * (12 + 16 * clamp(c.rammusQAge / 2.0, 0, 1));
      if (c.rammusQTimer <= 0) { c.rammusQTimer = 0; c.rammusQAge = 0; }
    }
    if (c.rammusWTimer > 0) {
      c.rammusWAge += dt;
      c.rammusWTimer -= dt;
      if (c.rammusWTimer <= 0) { c.rammusWTimer = 0; c.rammusWAge = 0; }
    }
    if (c.rivenRTimer > 0) {
      c.rivenRTimer -= dt;
      c.rivenR1Age += dt;
      if (c.rivenRTimer <= 0) { c.rivenRTimer = 0; c.rivenR1Age = 0; c.rivenR2Ready = false; }
    }

    if (!c.yiMeditate) {
      c.yiWujuTimer = Math.max(0, c.yiWujuTimer - dt);
      c.yiHighlanderTimer = Math.max(0, c.yiHighlanderTimer - dt);
    }
    if (c.yiPTimer > 0 && !c.yiMeditate) {
      c.yiPTimer -= dt;
      if (c.yiPTimer <= 0) c.yiPStacks = 0;
    }

    if (c.yiDoubleStrikeQueue) {
      c.yiDoubleStrikeQueue.delay -= dt;
      if (c.yiDoubleStrikeQueue.delay <= 0) {
        const tgt = c.yiDoubleStrikeQueue.target;
        c.yiDoubleStrikeQueue = null;
        if (tgt && tgt.alive && tgt.untargetableTimer <= 0 && dist(c.x, c.y, tgt.x, tgt.y) <= c.attackRange + tgt.r + 65) {
          if (tgt.isChamp && tgt.id === 'jax' && tgt.jaxETimer > 0) {
            triggerJaxDodge(tgt);
          } else {
            c.aaAnim = 0.16;
            c.aaSwingDir *= -1;
            c.cds.Q = Math.max(0, c.cds.Q - 1.0);
            dealDamage(c, tgt, 0.50 * stats.ad, 'phys', false, false);
            if (tgt.alive && tgt.isChamp && tgt.id === 'rammus') triggerRammusThorns(tgt, c);
            if (c.yiWujuTimer > 0 && tgt.alive && !tgt.isTurret) {
              dealDamage(c, tgt, 24 + (c.level - 1) * 3 + 0.25 * stats.ad, 'true', false, false);
            }
            state.slashFx.push({ type: 'yiSlash', x: c.x, y: c.y, angle: c.facing, dir: c.aaSwingDir, crit: true, life: 0.16, maxLife: 0.16 });
            spawnParticles(tgt.x, tgt.y - 12, 10, '#fde047', 140, 0.26, 3.4);
            if (tgt.isChamp) addFloatText(tgt.x, tgt.y - 24, 'CHÉM ĐÔI!', '#fde047', 12.5);
          }
        }
      }
    }

    if (c.jaxPTimer > 0) {
      c.jaxPTimer -= dt;
      if (c.jaxPTimer <= 0) c.jaxPStacks = 0;
    }
    if (c.jaxRTimer > 0) {
      c.jaxRTimer -= dt;
      if (c.jaxRTimer <= 0) c.jaxRCount = 0;
    }
    if (c.jaxETimer > 0) {
      c.jaxEAge += dt;
      c.jaxETimer -= dt;
      if (c.jaxETimer <= 0) detonateJaxE(c);
    }

    if (c.wFluxTimer > 0) {
      c.wFluxTimer = Math.max(0, c.wFluxTimer - dt);
      if (c.wFluxTimer <= 0) c.wFluxOwner = null;
    }
    if (c.ezStackTimer > 0) {
      c.ezStackTimer -= dt;
      if (c.ezStackTimer <= 0) c.ezStacks = 0;
    }
    if (c.flurryTimer > 0) {
      c.flurryTimer -= dt;
      if (c.flurryTimer <= 0) c.flurryStacks = 0;
    }
    if (c.qMarkTimer > 0) {
      c.qMarkTimer -= dt;
      if (c.qMarkTimer <= 0 || !c.qMarkTarget || !c.qMarkTarget.alive) {
        c.qMarkTarget = null; c.qMarkTimer = 0;
      }
    }

    if (c.qWindowTimer > 0) { c.qWindowTimer -= dt; if (c.qWindowTimer <= 0) c.qCharges = 0; }
    if (c.id === 'zed' || c.id === 'leesin') c.energy = Math.min(c.maxEnergy, c.energy + 16 * dt);
    if (c.id === 'ezreal') c.mana = Math.min(c.maxMana, c.mana + 15 * dt);
    if (c.id === 'trundle' || c.id === 'xinzhao' || c.id === 'jarvaniv' || c.id === 'jax' || c.id === 'masteryi') c.mana = Math.min(c.maxMana, c.mana + 14 * dt);
    if (c.id === 'vayne' || c.id === 'rammus') c.mana = Math.min(c.maxMana, c.mana + 14.5 * dt);
    if (c.id === 'leblanc' || c.id === 'ahri') c.mana = Math.min(c.maxMana, c.mana + 16 * dt);
    if (c.id === 'locke' || c.id === 'lucian' || c.id === 'naafiri' || c.id === 'jayce') c.mana = Math.min(c.maxMana, c.mana + 15.5 * dt);
    if (c.id === 'blitzcrank') c.mana = Math.min(c.maxMana, c.mana + 16.5 * dt);
    if (!BUILTIN_CHAMP_IDS.has(c.id)) {
      const pDef = CHAMPIONS[c.id];
      const pRes = (pDef && pDef.info && pDef.info.res) || '';
      if (pDef && Number.isFinite(pDef.energyRegen)) c.energy = Math.min(c.maxEnergy, c.energy + pDef.energyRegen * dt);
      else if (/NỘI NĂNG/i.test(pRes)) c.energy = Math.min(c.maxEnergy, c.energy + 16 * dt);
      if (pDef && Number.isFinite(pDef.manaRegen)) c.mana = Math.min(c.maxMana, c.mana + pDef.manaRegen * dt);
      else if (/NĂNG LƯỢNG/i.test(pRes)) c.mana = Math.min(c.maxMana, c.mana + 15.5 * dt);
    }
    if (c.id === 'trundle' && c.hp < c.maxHp) healChampion(c, 4.0 * dt, false);
    if (c.ghostTimer > 0 && Math.random() < 0.35) spawnParticles(c.x, c.y - 12, 1, '#60a5fa', 35, 0.3, 3);
    if (c.healMsTimer > 0 && Math.random() < 0.35) spawnParticles(c.x, c.y - 12, 1, '#4ade80', 40, 0.28, 3);
    if (c.wSpeedTimer > 0 && Math.random() < 0.35) spawnParticles(c.x, c.y - 12, 1, '#fb7185', 40, 0.25, 2.8);
    if (c.yiHighlanderTimer > 0 && Math.random() < 0.45) spawnParticles(c.x, c.y - 14, 1, '#fde047', 55, 0.26, 3.2);
    if (c.vayneStealthTimer > 0 && Math.random() < 0.4) spawnParticles(c.x, c.y - 14, 1, '#a855f7', 40, 0.26, 3.0);
    if (c.lbStealthTimer > 0 && Math.random() < 0.4) spawnParticles(c.x, c.y - 14, 1, '#e879f9', 40, 0.26, 3.0);
    if (c.rivenRTimer > 0 && Math.random() < 0.4) spawnParticles(c.x, c.y - 14, 1, '#4ade80', 45, 0.26, 3.0);

    if (c.yoneBody) {
      c.yoneBody.age += dt;
      c.yoneBody.timer -= dt;
      if (c.yoneBody.timer <= 0 && !c.yoneRWindup && !c.yoneQ3Dash) {
        snapBackYoneE(c);
      }
    }

    if (c.condemnSlide) {
      stepCondemnSlide(c, dt);
      return;
    }
    if (c.blitzGrab) {
      stepBlitzGrab(c, dt);
      return;
    }
    if (c.blitzQCastLock > 0) {
      resolveArenaCollisions(c);
      return;
    }

    if (c.yoneESnap) {
      const es = c.yoneESnap;
      es.t += dt;
      const p = clamp(es.t / es.dur, 0, 1);
      c.x = lerp(es.sx, es.ex, p);
      c.y = lerp(es.sy, es.ey, p);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.7) spawnParticles(c.x, c.y - 14, 1, '#c084fc', 65, 0.22, 3.2);
      if (p >= 1) {
        c.untargetableTimer = 0;
        c.yoneESnap = null;
        if (es.storedDmg >= 1 && es.target && es.target.alive) {
          dealDamage(c, es.target, es.storedDmg, 'true', false, false, true);
          c.specialStat++;
          state.slashFx.push({ type: 'yoneEPop', x: es.target.x, y: es.target.y - 14, life: 0.34, maxLife: 0.34 });
          spawnParticles(es.target.x, es.target.y - 14, 24, '#f43f5e', 190, 0.45, 4.4);
          addFloatText(es.target.x, es.target.y - 26, 'XUẤT HỒN KẾT LIỄU!', '#ff2a55', 15);
          triggerShake(7, 0.20);
        }
      }
      return;
    }

    if (c.yoneRWindup) {
      const yr = c.yoneRWindup;
      yr.t += dt;
      c.facing = yr.angle;
      if (Math.random() < 0.7) spawnParticles(c.x, c.y - 16, 1, '#f43f5e', 95, 0.24, 3.4);
      if (yr.t >= yr.dur) {
        c.yoneRWindup = null;
        const physRaw = 95 * lm + 0.65 * stats.ad;
        const magicRaw = 95 * lm + 0.65 * stats.ad;
        const hitEnemies = [];
        let lastChamp = null;
        for (const e of getEnemyUnits(c.team, false)) {
          if (pointToSegDist(e.x, e.y, yr.sx, yr.sy, yr.ex, yr.ey) <= e.r + 36) {
            dealDamage(c, e, physRaw, 'phys', false, false);
            if (e.alive) dealDamage(c, e, magicRaw, 'magic', false, false);
            hitEnemies.push(e);
            if (e.isChamp) lastChamp = e;
          }
        }
        const landX = lastChamp ? clamp(lastChamp.x + Math.cos(yr.angle) * 48, 56, W - 56) : yr.ex;
        const landY = lastChamp ? clamp(lastChamp.y + Math.sin(yr.angle) * 48, 56, H - 56) : yr.ey;
        c.x = landX; c.y = landY;
        resolveArenaCollisions(c, true);
        const pullX = lastChamp ? lastChamp.x : (landX - Math.cos(yr.angle) * 44);
        const pullY = lastChamp ? lastChamp.y : (landY - Math.sin(yr.angle) * 44);
        for (const e of hitEnemies) {
          if (!e.alive) continue;
          if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) {
            addFloatText(e.x, e.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
          } else {
            e.x = pullX + (Math.random() - 0.5) * 18;
            e.y = pullY + (Math.random() - 0.5) * 18;
            resolveArenaCollisions(e, true);
            if (e.isChamp) {
              clearInterruptibleStates(e);
              addFloatText(e.x, e.y - 26, 'ĐOẠT MỆNH! HẤT TUNG!', '#f43f5e', 14.5);
            }
            e.airborneTimer = Math.max(e.airborneTimer, 1.0);
            spawnParticles(e.x, e.y - 14, e.isChamp ? 20 : 8, '#f43f5e', 180, 0.42, 4.2);
          }
        }
        state.slashFx.push({ type: 'yoneR', x: yr.sx, y: yr.sy, ex: landX, ey: landY, angle: yr.angle, life: 0.38, maxLife: 0.38 });
        spawnParticles(landX, landY - 14, 24, '#7ef9ff', 180, 0.44, 4.2);
        triggerShake(9, 0.25);
        SFX.yoneRStrike();
        if (lastChamp && lastChamp.alive) c.attackTarget = lastChamp;
      }
      return;
    }

    if (c.yoneQ3Dash) {
      const qd = c.yoneQ3Dash;
      qd.t += dt;
      const p = clamp(qd.t / qd.dur, 0, 1);
      c.x = lerp(qd.sx, qd.ex, p);
      c.y = lerp(qd.sy, qd.ey, p);
      c.facing = qd.angle;
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 14, 1, '#7ef9ff', 75, 0.22, 3.2);
      for (const e of getEnemyUnits(c.team, false)) {
        if (qd.hitIds.has(e)) continue;
        if (dist(c.x, c.y, e.x, e.y) <= c.r + e.r + 22) {
          qd.hitIds.add(e);
          dealDamage(c, e, qd.raw, 'phys', qd.isCrit, false);
          if (e.alive) {
            if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) addFloatText(e.x, e.y - 20, 'MIỄN NHIỄM!', '#fde047', 14);
            else {
              if (e.isChamp) { clearInterruptibleStates(e); addFloatText(e.x, e.y - 22, 'HẤT TUNG!', '#7ef9ff', 14); }
              e.airborneTimer = Math.max(e.airborneTimer, 0.85);
            }
          }
          spawnParticles(e.x, e.y - 12, e.isChamp ? 14 : 6, '#7ef9ff', 150, 0.34, 3.6);
        }
      }
      if (p >= 1) c.yoneQ3Dash = null;
      return;
    }

    if (c.yoneEDash) {
      const ed = c.yoneEDash;
      ed.t += dt;
      const p = clamp(ed.t / ed.dur, 0, 1);
      c.x = lerp(ed.sx, ed.ex, p);
      c.y = lerp(ed.sy, ed.ey, p);
      resolveArenaCollisions(c, false);
      if (p >= 1) c.yoneEDash = null;
      return;
    }

    if (c.vayneQDash) {
      const vq = c.vayneQDash;
      vq.t += dt;
      const p = clamp(vq.t / vq.dur, 0, 1);
      c.x = lerp(vq.sx, vq.ex, p);
      c.y = lerp(vq.sy, vq.ey, p);
      resolveArenaCollisions(c, false);
      if (Math.random() < 0.6) spawnParticles(c.x, c.y - 12, 1, c.vayneStealthTimer > 0 ? '#a855f7' : '#e2e8f0', 45, 0.22, 2.8);
      if (p >= 1) c.vayneQDash = null;
      return;
    }

    if (c.rammusRJump) {
      const rj = c.rammusRJump;
      rj.t += dt;
      const p = clamp(rj.t / rj.dur, 0, 1);
      c.x = lerp(rj.sx, rj.ex, p);
      c.y = lerp(rj.sy, rj.ey, p);
      c.airborneZ = Math.sin(p * Math.PI) * 90;
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 12, 2, '#f59e0b', 75, 0.28, 3.4);
      if (p >= 1) {
        c.airborneZ = 0;
        c.rammusRJump = null;
        const impactDmg = 105 + (c.level - 1) * 28 + c.baseArmor * 0.55;
        const rad = 165;
        for (const e of getEnemyUnits(c.team, true)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          const dE = dist(c.x, c.y, e.x, e.y);
          if (dE <= rad + e.r * 0.5) {
            const mult = e.isTurret ? 2.0 : 1.0;
            dealDamage(c, e, impactDmg * mult, 'magic', false, false);
            if (e.alive && !e.isTurret) {
              e.slowTimer = Math.max(e.slowTimer, 1.5);
              if (rj.fromQ && dE <= 120 + e.r * 0.5) {
                if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) addFloatText(e.x, e.y - 20, 'MIỄN NHIỄM!', '#fde047', 14);
                else {
                  clearInterruptibleStates(e);
                  e.airborneTimer = Math.max(e.airborneTimer, 0.85);
                }
              }
            }
          }
        }
        state.rammusQuakes.push({
          owner: c, x: c.x, y: c.y, r: rad,
          pulsesLeft: 4, pulseTimer: 0.8,
          pulseDmg: 36 + (c.level - 1) * 10 + c.baseArmor * 0.22
        });
        c.specialStat++;
        state.slashFx.push({ type: 'rammusRSlam', x: c.x, y: c.y, radius: rad, fromQ: rj.fromQ, life: 0.45, maxLife: 0.45 });
        spawnParticles(c.x, c.y - 10, 28, '#f59e0b', 190, 0.48, 4.4);
        triggerShake(7.0, 0.28);
        SFX.rammusR();
      }
      return;
    }

    if (c.lbWDash) {
      const wd = c.lbWDash;
      wd.t += dt;
      const p = clamp(wd.t / wd.dur, 0, 1);
      c.x = lerp(wd.sx, wd.ex, p);
      c.y = lerp(wd.sy, wd.ey, p);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 12, 2, wd.isMimic ? '#f472b6' : '#c084fc', 65, 0.25, 3.0);
      if (p >= 1) {
        c.lbWDash = null;
        for (const u of getEnemyUnits(c.team, false)) {
          if (!u.alive || u.untargetableTimer > 0) continue;
          if (dist(c.x, c.y, u.x, u.y) <= 112 + u.r * 0.5) {
            detonateLbSigil(c, u);
            if (u.alive) dealDamage(c, u, wd.dmg, 'magic', false, false);
          }
        }
        state.slashFx.push({ type: 'lbWSlam', x: c.x, y: c.y, radius: 112, isMimic: wd.isMimic, life: 0.34, maxLife: 0.34 });
        spawnParticles(c.x, c.y - 10, 20, wd.isMimic ? '#f472b6' : '#c084fc', 165, 0.38, 4.0);
        SFX.lbW();
      }
      return;
    }

    if (c.lockeEDash) {
      const ld = c.lockeEDash;
      ld.t += dt;
      const p = clamp(ld.t / ld.dur, 0, 1);
      c.x = lerp(ld.sx, ld.ex, p);
      c.y = lerp(ld.sy, ld.ey, p);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 12, 2, '#67e8f9', 65, 0.22, 3.0);
      for (const u of getEnemyUnits(c.team, false)) {
        if (!u.alive || u.untargetableTimer > 0 || ld.hitIds.has(u)) continue;
        if (dist(c.x, c.y, u.x, u.y) <= c.r + u.r + 18) {
          ld.hitIds.add(u);
          dealDamage(c, u, 68 * lm + 0.55 * stats.ad, 'magic', false, false);
          if (u.alive && u.isChamp) applyLockeNail(c, u);
          spawnParticles(u.x, u.y - 12, u.isChamp ? 10 : 5, '#67e8f9', 120, 0.26, 3.0);
        }
      }
      if (p >= 1) c.lockeEDash = null;
      return;
    }

    if (c.shyRJump) {
      const rj = c.shyRJump;
      if (!c.shyDragon) {
        c.shyDragon = true;
        const hpBonus = 180 + (c.level - 1) * 28;
        c.shyDragonHpBonus = hpBonus;
        c.maxHp += hpBonus;
        c.hp += hpBonus;
      }
      rj.t += dt;
      const p = clamp(rj.t / rj.dur, 0, 1);
      c.x = lerp(rj.sx, rj.ex, p);
      c.y = lerp(rj.sy, rj.ey, p);
      c.airborneZ = Math.sin(p * Math.PI) * 58;
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.85) spawnParticles(c.x, c.y - 16, 2, '#f97316', 110, 0.28, 3.8);
      for (const u of getEnemyUnits(c.team, false)) {
        if (!u.alive || u.untargetableTimer > 0 || rj.hitIds.has(u)) continue;
        if (dist(c.x, c.y, u.x, u.y) <= c.r + u.r + 36) {
          rj.hitIds.add(u);
          dealDamage(c, u, 145 * lm + 0.70 * stats.ad, 'magic', false, false);
          if (u.alive) {
            if (u.isChamp && u.id === 'olaf' && u.rBuffTimer > 0) addFloatText(u.x, u.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
            else {
              if (u.isChamp) { clearInterruptibleStates(u); addFloatText(u.x, u.y - 24, 'HOẢNG SỢ!', '#f97316', 14); }
              u.fearTimer = Math.max(u.fearTimer, 1.15);
              u.fearSource = c;
            }
          }
        }
      }
      if (p >= 1) {
        c.airborneZ = 0;
        for (const u of getEnemyUnits(c.team, false)) {
          if (!u.alive || u.untargetableTimer > 0 || rj.hitIds.has(u)) continue;
          if (dist(c.x, c.y, u.x, u.y) <= 135 + u.r * 0.5) {
            rj.hitIds.add(u);
            dealDamage(c, u, 145 * lm + 0.70 * stats.ad, 'magic', false, false);
            if (u.alive) {
              if (u.isChamp && u.id === 'olaf' && u.rBuffTimer > 0) addFloatText(u.x, u.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
              else {
                if (u.isChamp) { clearInterruptibleStates(u); addFloatText(u.x, u.y - 24, 'HOẢNG SỢ!', '#f97316', 14); }
                u.fearTimer = Math.max(u.fearTimer, 1.15);
                u.fearSource = c;
              }
            }
          }
        }
        state.slashFx.push({ type: 'shyRLand', x: c.x, y: c.y, radius: 135, life: 0.42, maxLife: 0.42 });
        spawnParticles(c.x, c.y - 10, 28, '#f97316', 210, 0.48, 4.6);
        triggerShake(8.0, 0.28);
        c.shyRJump = null;
      }
      return;
    }

    if (c.lucianEDash) {
      const led = c.lucianEDash;
      led.t += dt;
      const p = clamp(led.t / led.dur, 0, 1);
      c.x = lerp(led.sx, led.ex, p);
      c.y = lerp(led.sy, led.ey, p);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 12, 2, '#bae6fd', 65, 0.22, 3.0);
      if (p >= 1) c.lucianEDash = null;
      return;
    }

    if (c.naafiriEDash) {
      const ed = c.naafiriEDash;
      ed.t += dt;
      const p = clamp(ed.t / ed.dur, 0, 1);
      c.x = lerp(ed.sx, ed.ex, p);
      c.y = lerp(ed.sy, ed.ey, p);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 12, 2, '#ef4444', 75, 0.24, 3.2);
      const passDmg = 45 * lm + 0.45 * stats.ad;
      for (const e of getEnemyUnits(c.team, false)) {
        if (!e.alive || e.untargetableTimer > 0 || ed.hitIds.has(e)) continue;
        if (dist(c.x, c.y, e.x, e.y) <= 44 + e.r * 0.4) {
          ed.hitIds.add(e);
          dealDamage(c, e, passDmg, 'phys', false, false);
        }
      }
      if (p >= 1) {
        c.naafiriEDash = null;
        for (const h of state.naafiriHounds) {
          if (h.owner !== c) continue;
          const off = h.orbitOffset || 0;
          h.x = c.x + Math.cos(c.facing + Math.PI + Math.sin(off) * 0.8) * 24;
          h.y = c.y + Math.sin(c.facing + Math.PI + Math.sin(off) * 0.8) * 24;
          if (h.isTemp) h.life += 1.5;
          spawnParticles(h.x, h.y - 6, 4, '#ef4444', 65, 0.22, 2.5);
        }
        const burstDmg = 78 * lm + 0.70 * stats.ad;
        state.slashFx.push({ type: 'naafiriE', x: c.x, y: c.y, r: 115, life: 0.34, maxLife: 0.34 });
        spawnParticles(c.x, c.y - 10, 22, '#ef4444', 175, 0.38, 3.8);
        triggerShake(5.5, 0.16);
        for (const e of getEnemyUnits(c.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(c.x, c.y, e.x, e.y) <= 115 + e.r * 0.4) {
            dealDamage(c, e, burstDmg, 'phys', false, false);
            spawnParticles(e.x, e.y - 12, e.isChamp ? 12 : 5, '#ef4444', 135, 0.28, 3.2);
            if (e.alive && e.isChamp) {
              c.attackTarget = e;
              commandNaafiriHounds(c, e);
            }
          }
        }
      }
      return;
    }

    if (c.naafiriRWindup) {
      const rw = c.naafiriRWindup;
      if (!rw.target || !rw.target.alive) {
        c.naafiriRWindup = null;
        return;
      }
      rw.t += dt;
      c.facing = Math.atan2(rw.target.y - c.y, rw.target.x - c.x);
      resolveArenaCollisions(c);
      if (Math.random() < 0.55) spawnParticles(c.x, c.y - 12, 2, '#ef4444', 90, 0.24, 3.0);
      if (rw.t >= rw.dur) {
        const dR = dist(c.x, c.y, rw.target.x, rw.target.y);
        c.naafiriRDash = {
          target: rw.target,
          sx: c.x, sy: c.y,
          lx: rw.target.x, ly: rw.target.y,
          t: 0, dur: clamp(dR / 1150, 0.18, 0.36),
          isRecast: rw.isRecast
        };
        c.naafiriRWindup = null;
        SFX.naafiriE();
      }
      return;
    }

    if (c.naafiriRDash) {
      const rd = c.naafiriRDash;
      if (rd.target && rd.target.alive) {
        rd.lx = rd.target.x;
        rd.ly = rd.target.y;
      }
      rd.t += dt;
      const p = clamp(rd.t / rd.dur, 0, 1);
      c.x = lerp(rd.sx, rd.lx, p);
      c.y = lerp(rd.sy, rd.ly, p);
      const rAng = Math.atan2(rd.ly - rd.sy, rd.lx - rd.sx);
      c.facing = rAng;
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.8) spawnParticles(c.x, c.y - 12, 3, '#ef4444', 95, 0.26, 3.4);
      for (const h of state.naafiriHounds) {
        if (h.owner !== c) continue;
        h.x = lerp(h.x, c.x - Math.cos(rAng) * 20, Math.min(1, dt * 18));
        h.y = lerp(h.y, c.y - Math.sin(rAng) * 20, Math.min(1, dt * 18));
      }
      if (p >= 1) {
        c.naafiriRDash = null;
        c.x = rd.lx - Math.cos(rAng) * 24;
        c.y = rd.ly - Math.sin(rAng) * 24;
        resolveArenaCollisions(c);
        const myHounds = state.naafiriHounds.filter(h => h.owner === c);
        if (rd.target && rd.target.alive) commandNaafiriHounds(c, rd.target);
        const rDmg = 135 * lm + 1.05 * stats.ad + myHounds.length * (18 * lm + 0.12 * stats.ad);
        state.slashFx.push({ type: 'naafiriR', x: rd.lx, y: rd.ly, r: 92, life: 0.38, maxLife: 0.38 });
        spawnParticles(rd.lx, rd.ly - 12, 26, '#ef4444', 195, 0.42, 4.2);
        triggerShake(6.5, 0.18);
        SFX.naafiriRHit();
        if (rd.target && rd.target.alive && rd.target.untargetableTimer <= 0) {
          if (rd.target.isChamp && !rd.isRecast) c.naafiriRMarkWindow = 7.0;
          dealDamage(c, rd.target, rDmg, 'phys', true, false);
          if (rd.target.alive) {
            if (!(rd.target.isChamp && ((rd.target.id === 'olaf' && rd.target.rBuffTimer > 0) || (rd.target.id === 'masteryi' && rd.target.yiHighlanderTimer > 0)))) {
              rd.target.slowTimer = Math.max(rd.target.slowTimer, 1.25);
            }
            if (rd.target.isChamp) c.attackTarget = rd.target;
          }
        }
      }
      return;
    }

    if (c.jayceQJump) {
      const jq = c.jayceQJump;
      if (jq.target && jq.target.alive) {
        jq.lx = jq.target.x;
        jq.ly = jq.target.y;
      }
      jq.t += dt;
      const p = clamp(jq.t / jq.dur, 0, 1);
      c.x = lerp(jq.sx, jq.lx, p);
      c.y = lerp(jq.sy, jq.ly, p);
      c.airborneZ = Math.sin(p * Math.PI) * 52;
      c.facing = Math.atan2(jq.ly - jq.sy, jq.lx - jq.sx);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.65) spawnParticles(c.x, c.y - 14, 2, '#38bdf8', 75, 0.24, 3.0);
      if (p >= 1) {
        c.airborneZ = 0;
        c.jayceQJump = null;
        const qDmg = 82 * lm + 0.85 * stats.ad;
        state.slashFx.push({ type: 'jayceHammerQ', x: c.x, y: c.y, r: 120, life: 0.34, maxLife: 0.34 });
        spawnParticles(c.x, c.y - 10, 22, '#38bdf8', 175, 0.38, 3.8);
        triggerShake(6.0, 0.16);
        SFX.jayceHammerQ();
        for (const e of getEnemyUnits(c.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(c.x, c.y, e.x, e.y) <= 120 + e.r * 0.4) {
            dealDamage(c, e, qDmg, 'phys', false, false);
            if (e.alive && !(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) {
              e.slowTimer = Math.max(e.slowTimer, 1.5);
            }
          }
        }
        if (jq.target && jq.target.alive && jq.target.isChamp) c.attackTarget = jq.target;
      }
      return;
    }

    if (c.rivenQDash) {
      const rq = c.rivenQDash;
      rq.t += dt;
      const p = clamp(rq.t / rq.dur, 0, 1);
      c.x = lerp(rq.sx, rq.ex, p);
      c.y = lerp(rq.sy, rq.ey, p);
      c.facing = rq.angle;
      if (rq.step === 3) c.airborneZ = Math.sin(p * Math.PI) * 54;
      resolveArenaCollisions(c, rq.step === 3);
      if (p >= 1) {
        c.airborneZ = 0;
        c.rivenQDash = null;
        const rBoost = c.rivenRTimer > 0 ? 22 : 0;
        const rad = (rq.step === 3 ? 116 : 96) + rBoost;
        const qRaw = (rq.step === 3 ? 48 : 36) * lm + (rq.step === 3 ? 0.65 : 0.55) * stats.ad;
        if (rq.step === 3) {
          state.slashFx.push({ type: 'rivenQSlam', x: c.x, y: c.y, r: rad, life: 0.34, maxLife: 0.34 });
          spawnParticles(c.x, c.y - 10, 24, '#4ade80', 185, 0.42, 4.0);
          triggerShake(6, 0.16);
        } else {
          state.slashFx.push({ type: 'rivenSlash', x: c.x, y: c.y, angle: rq.angle, dir: rq.step === 1 ? 1 : -1, crit: c.rivenRTimer > 0, rMult: (rad / 44) * 0.72, life: 0.22, maxLife: 0.22 });
        }
        for (const e of getEnemyUnits(c.team, false)) {
          if (dist(c.x, c.y, e.x, e.y) <= rad + e.r) {
            dealDamage(c, e, qRaw, 'phys', false, false);
            spawnParticles(e.x, e.y - 12, e.isChamp ? 12 : 5, '#4ade80', 135, 0.30, 3.2);
            if (rq.step === 3 && e.alive) {
              if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) addFloatText(e.x, e.y - 20, 'MIỄN NHIỄM!', '#fde047', 14);
              else {
                if (e.isChamp) { clearInterruptibleStates(e); addFloatText(e.x, e.y - 22, 'HẤT TUNG!', '#6ee7b7', 13.5); }
                e.airborneTimer = Math.max(e.airborneTimer, 0.75);
              }
            }
          }
        }
      }
      return;
    }

    if (c.rivenEDash) {
      const re = c.rivenEDash;
      re.t += dt;
      const p = clamp(re.t / re.dur, 0, 1);
      c.x = lerp(re.sx, re.ex, p);
      c.y = lerp(re.sy, re.ey, p);
      resolveArenaCollisions(c, false);
      if (p >= 1) c.rivenEDash = null;
      return;
    }

    if (c.yiAlpha) {
      const ya = c.yiAlpha;
      ya.t += dt;
      if (ya.primary && ya.primary.alive) { ya.lastX = ya.primary.x; ya.lastY = ya.primary.y; }
      const expectedSlash = Math.floor((ya.t / ya.dur) * 4);
      while (ya.slashIdx < expectedSlash && ya.slashIdx < 4) {
        const prevNode = ya.slashIdx === 0 ? { x: ya.sx, y: ya.sy } : ya.strikes[ya.slashIdx - 1];
        const curNode = ya.strikes[ya.slashIdx];
        const fxX = (curNode && curNode.alive) ? curNode.x : ya.lastX;
        const fxY = (curNode && curNode.alive) ? curNode.y : ya.lastY;
        const px = prevNode ? prevNode.x : ya.sx;
        const py = prevNode ? prevNode.y : ya.sy;
        state.slashFx.push({ type: 'yiAlphaZip', x1: px, y1: py - 14, x2: fxX, y2: fxY - 14, life: 0.26, maxLife: 0.26 });
        spawnParticles(fxX, fxY - 14, 9, '#7ef9ff', 155, 0.28, 3.4);
        ya.slashIdx++;
      }
      if (ya.t >= ya.dur) {
        c.untargetableTimer = 0;
        const landAng = Math.atan2(ya.sy - ya.lastY, ya.sx - ya.lastX);
        c.x = ya.lastX + Math.cos(landAng) * 32;
        c.y = ya.lastY + Math.sin(landAng) * 32;
        resolveArenaCollisions(c, true);
        c.facing = landAng + Math.PI;
        const baseStrike = 55 * lm + 0.60 * stats.ad;
        const hitCounts = new Map();
        for (const t of ya.strikes) {
          if (!t || !t.alive || t.untargetableTimer > 0) continue;
          const cnt = hitCounts.get(t) || 0;
          hitCounts.set(t, cnt + 1);
          const mult = cnt === 0 ? 1.0 : 0.25;
          dealDamage(c, t, baseStrike * mult, 'phys', cnt === 0 && t.isChamp, false);
        }
        spawnParticles(c.x, c.y - 14, 20, '#fde047', 175, 0.38, 4);
        if (ya.primary && ya.primary.alive) c.attackTarget = ya.primary;
        c.yiAlpha = null;
      }
      return;
    }

    if (c.recall) {
      const rcKeys = c.team === 'blue' ? state.keys : (isNetHost() ? state.remoteKeys : null);
      if (c.airborneTimer > 0 || c.stunTimer > 0 || c.tauntTimer > 0 || c.fearTimer > 0 || c.silenceTimer > 0
        || (rcKeys && (rcKeys.ArrowLeft || rcKeys.ArrowRight || rcKeys.ArrowUp || rcKeys.ArrowDown))) {
        c.recall = null;
        addFloatText(c.x, c.y - 22, 'NGẮT BIẾN VỀ!', '#fca5a5', 12.5);
      } else {
        c.recall.timer -= dt;
        c.recall.age += dt;
        if (Math.random() < 0.55) {
          spawnParticles(c.x + (Math.random() - 0.5) * 34, c.y - 4, 1, Math.random() < 0.5 ? '#38bdf8' : '#fde047', 65, 0.42, 2.8);
        }
        if (c.recall.timer <= 0) {
          const ox = c.x, oy = c.y;
          c.recall = null;
          state.slashFx.push({ type: 'recallBlink', x: ox, y: oy, life: 0.45, maxLife: 0.45 });
          spawnParticles(ox, oy - 12, 20, '#38bdf8', 150, 0.42, 3.8);
          c.x = ownFnt.tpX;
          c.y = ownFnt.tpY;
          resolveArenaCollisions(c, true);
          c.moveTarget = null;
          c.attackTarget = null;
          c.attackMove = false;
          c.standAttack = false;
          c.facing = c.team === 'blue' ? -Math.PI * 0.25 : Math.PI * 0.75;
          c.flashGlow = 0.45;
          state.slashFx.push({ type: 'recallBlink', x: c.x, y: c.y, life: 0.45, maxLife: 0.45 });
          spawnParticles(c.x, c.y - 12, 24, '#38bdf8', 165, 0.48, 4.2);
          spawnParticles(c.x, c.y - 12, 12, '#fde047', 120, 0.40, 3.2);
          addFloatText(c.x, c.y - 26, 'ĐÃ BIẾN VỀ TẾ ĐÀN!', '#38bdf8', 14.5);
          SFX.recallDone();
          if (c === getPlayer() && state.gameMode === '5v5') {
            camera.x = clamp(c.x - VIEW_W / 2, 0, W - VIEW_W);
            camera.y = clamp(c.y - VIEW_H / 2, 0, H - VIEW_H);
          }
        }
      }
      if (c.recall) return;
    }

    if (c.yiMeditate) {
      if (c.airborneTimer > 0 || c.stunTimer > 0) {
        c.yiMeditate = null;
        addFloatText(c.x, c.y - 20, 'NGẮT THIỀN!', '#fca5a5', 13);
      } else {
        const md = c.yiMeditate;
        md.timer -= dt;
        md.age += dt;
        md.stackAcc += dt;
        const missingPct = clamp(1 - c.hp / c.maxHp, 0, 1);
        const healPerSec = (58 + (c.level - 1) * 7) * (1 + missingPct);
        healChampion(c, healPerSec * dt, false);
        if (Math.random() < 0.45) spawnParticles(c.x + (Math.random() - 0.5) * 36, c.y - 6, 1, '#4ade80', 45, 0.4, 3.2);
        if (md.stackAcc >= 1.0) {
          md.stackAcc -= 1.0;
          c.yiPStacks = Math.min(3, c.yiPStacks + 1);
          c.yiPTimer = 4.5;
          addFloatText(c.x, c.y - 18, `+${Math.round(healPerSec * getHealAmp(c))}`, '#4ade80', 12);
        }
        const mdKeys = c.team === 'blue' ? state.keys : (isNetHost() ? state.remoteKeys : null);
        if (mdKeys && (mdKeys['ArrowLeft'] || mdKeys['ArrowRight'] || mdKeys['ArrowUp'] || mdKeys['ArrowDown'])) {
          c.yiMeditate = null;
        }
        if (md.timer <= 0) c.yiMeditate = null;
      }
      if (c.yiMeditate) return;
    }

    if (c.jaxQDash) {
      const jq = c.jaxQDash;
      jq.t += dt;
      const p = clamp(jq.t / jq.dur, 0, 1);
      const tx = (jq.target && jq.target.alive) ? jq.target.x : jq.ex;
      const ty = (jq.target && jq.target.alive) ? jq.target.y : jq.ey;
      c.x = lerp(jq.sx, tx, p);
      c.y = lerp(jq.sy, ty, p);
      c.airborneZ = Math.sin(p * Math.PI) * 58;
      c.facing = Math.atan2(ty - jq.sy, tx - jq.sx);
      resolveArenaCollisions(c, true);
      if (p >= 1) {
        c.airborneZ = 0;
        c.jaxQDash = null;
        if (jq.target && jq.target.alive && jq.target.untargetableTimer <= 0) {
          const qRaw = 68 * lm + 0.90 * stats.ad;
          dealDamage(c, jq.target, qRaw, 'phys', false, false);
          spawnParticles(jq.target.x, jq.target.y - 12, 14, '#fde047', 150, 0.34, 3.8);
          if (c.jaxWEmpowered > 0 && jq.target.alive) {
            c.jaxWEmpowered = 0;
            dealDamage(c, jq.target, 65 * lm + 0.45 * stats.ad, 'magic', false, false);
            spawnParticles(jq.target.x, jq.target.y - 14, 14, '#c084fc', 160, 0.36, 4);
            SFX.jaxW();
          } else {
            SFX.jaxLamp();
          }
          c.attackTarget = jq.target;
        }
      }
      return;
    }

    if (c.j4EqDash) {
      const jd = c.j4EqDash;
      jd.t += dt;
      const p = clamp(jd.t / jd.dur, 0, 1);
      c.x = lerp(jd.sx, jd.ex, p);
      c.y = lerp(jd.sy, jd.ey, p);
      c.facing = Math.atan2(jd.ey - jd.sy, jd.ex - jd.sx);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 14, 2, '#fde047', 85, 0.24, 3.4);

      for (const e of getEnemyUnits(c.team, false)) {
        if (jd.knocked.has(e)) continue;
        if (dist(c.x, c.y, e.x, e.y) <= c.r + e.r + 30) {
          jd.knocked.add(e);
          if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) {
            addFloatText(e.x, e.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
          } else {
            if (e.isChamp) { clearInterruptibleStates(e); addFloatText(e.x, e.y - 24, 'HẤT TUNG!', '#fde047', 14); }
            e.airborneTimer = Math.max(e.airborneTimer, 0.85);
            spawnParticles(e.x, e.y - 10, e.isChamp ? 16 : 7, '#fde047', 155, 0.36, 3.8);
          }
        }
      }
      if (p >= 1) {
        c.j4EqDash = null;
        if (opp.alive && dist(c.x, c.y, opp.x, opp.y) <= 135) c.attackTarget = opp;
      }
      return;
    }

    if (c.j4RJump) {
      const jr = c.j4RJump;
      jr.t += dt;
      const p = clamp(jr.t / jr.dur, 0, 1);
      const tx = jr.target.alive ? jr.target.x : jr.sx;
      const ty = jr.target.alive ? jr.target.y : jr.sy;
      c.x = lerp(jr.sx, tx, p);
      c.y = lerp(jr.sy, ty, p);
      c.airborneZ = Math.sin(p * Math.PI) * 78;
      if (p >= 1) {
        c.airborneZ = 0;
        const cx = clamp(tx, 115, W - 115);
        const cy = clamp(ty, 215, H - 135);
        const landAng = Math.atan2(jr.sy - cy, jr.sx - cx);
        c.x = cx + Math.cos(landAng) * 34;
        c.y = cy + Math.sin(landAng) * 34;
        resolveArenaCollisions(c, true);
        c.j4RJump = null;

        for (let i = state.cataclysms.length - 1; i >= 0; i--) {
          if (state.cataclysms[i].owner === c) state.cataclysms.splice(i, 1);
        }
        const cat = { owner: c, x: cx, y: cy, r: 142, halfThick: 12, life: 3.5, maxLife: 3.5, age: 0 };
        state.cataclysms.push(cat);
        state.slashFx.push({ type: 'j4CatImpact', x: cx, y: cy, r: 142, life: 0.40, maxLife: 0.40 });
        spawnParticles(cx, cy, 40, '#d97706', 240, 0.60, 5.2);
        spawnParticles(cx, cy, 24, '#fde047', 195, 0.50, 4.2);
        triggerShake(10, 0.30);
        SFX.j4Cataclysm();

        const rRaw = 180 * lm + 1.25 * stats.ad;
        for (const e of getEnemyUnits(c.team, false)) {
          if (dist(cx, cy, e.x, e.y) <= 142 + e.r) {
            dealDamage(c, e, rRaw, 'phys', false, false);
          }
          resolveCataclysmRing(e, cat);
        }
        if (jr.target.alive) c.attackTarget = jr.target;
      }
      return;
    }

    if (c.rWindup) {
      c.rWindup.t += dt;
      c.facing = c.rWindup.angle;
      if (Math.random() < 0.65) spawnParticles(c.x + Math.cos(c.facing) * 18, c.y - 18, 1, '#fde047', 90, 0.25, 3.2);
      if (c.rWindup.t >= c.rWindup.dur) {
        const ang = c.rWindup.angle;
        c.rWindup = null;
        const rRaw = 220 * lm + 1.00 * stats.ad;
        state.projectiles.push({
          type: 'ezUlt', owner: c, hitIds: new Set(),
          x: c.x + Math.cos(ang) * 26, y: c.y - 14 + Math.sin(ang) * 26,
          prevX: c.x, prevY: c.y - 14,
          vx: Math.cos(ang) * 840, vy: Math.sin(ang) * 840,
          r: 44, distLeft: 1450, raw: rRaw, spin: ang
        });
        spawnParticles(c.x + Math.cos(ang) * 24, c.y - 14, 24, '#fde047', 190, 0.45, 4.5);
        triggerShake(7, 0.22);
        SFX.ezUltFire();
      }
      return;
    }

    if (c.kickSlide) {
      const ks = c.kickSlide;
      const sx = ks.vx * dt, sy = ks.vy * dt;
      c.x += sx; c.y += sy;
      resolveArenaCollisions(c);
      ks.distLeft -= Math.hypot(sx, sy);
      if (Math.random() < 0.7) spawnParticles(c.x, c.y - 16, 2, '#f97316', 90, 0.25, 3.5);

      for (const m of state.minions) {
        if (!m.alive || m.team !== c.team || ks.hitMinions.has(m)) continue;
        if (dist(c.x, c.y, m.x, m.y) <= c.r + m.r + 18) {
          ks.hitMinions.add(m);
          const kStats = getEffectiveStats(ks.attacker);
          const colDmg = 165 * lvlMult(ks.attacker) + 1.20 * kStats.ad + 0.12 * ks.bonusHp;
          dealDamage(ks.attacker, m, colDmg, 'phys', false, false);
          m.airborneTimer = Math.max(m.airborneTimer, 0.85);
          spawnParticles(m.x, m.y - 10, 10, '#fb923c', 140, 0.35, 3.5);
        }
      }
      if (ks.distLeft <= 0) c.kickSlide = null;
      if (c.airborneTimer > 0) {
        c.airborneTimer = Math.max(0, c.airborneTimer - dt);
        c.airborneZ = Math.sin(clamp(c.airborneTimer / 0.85, 0, 1) * Math.PI) * 52;
      }
      return;
    }

    if (c.qDash) {
      const qd = c.qDash;
      qd.t += dt;
      const p = clamp(qd.t / qd.dur, 0, 1);
      if (!qd.target || !qd.target.alive) { c.qDash = null; return; }
      const ang = Math.atan2(qd.target.y - qd.sy, qd.target.x - qd.sx);
      const stopX = qd.target.x - Math.cos(ang) * (c.r + qd.target.r - 4);
      const stopY = qd.target.y - Math.sin(ang) * (c.r + qd.target.r - 4);
      c.x = lerp(qd.sx, stopX, p); c.y = lerp(qd.sy, stopY, p); c.facing = ang;
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.75) spawnParticles(c.x, c.y - 14, 1, '#7ef9ff', 60, 0.22, 3.2);
      if (p >= 1) {
        c.qDash = null;
        if (qd.target.alive && qd.target.untargetableTimer <= 0) {
          const missingPct = clamp(1 - qd.target.hp / qd.target.maxHp, 0, 1);
          const q2Raw = (58 * lm + 0.75 * stats.ad) * (1 + missingPct);
          dealDamage(c, qd.target, q2Raw, 'phys', missingPct >= 0.45, false);
          spawnParticles(qd.target.x, qd.target.y - 12, 16, '#7ef9ff', 170, 0.36, 4);
          SFX.martialHit();
          c.attackTarget = qd.target;
        }
      }
      return;
    }

    if (c.wDash) {
      const wd = c.wDash;
      wd.t += dt;
      const p = clamp(wd.t / wd.dur, 0, 1);
      c.x = lerp(wd.sx, wd.ex, p); c.y = lerp(wd.sy, wd.ey, p);
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.65) spawnParticles(c.x, c.y - 12, 1, '#fde047', 45, 0.22, 3);
      if (p >= 1) c.wDash = null;
      return;
    }

    if (c.rChannel) {
      if (c.airborneTimer > 0 || c.stunTimer > 0) {
        c.rChannel = null;
        addFloatText(c.x, c.y - 20, 'NGẮT BÔNG SEN!', '#fca5a5', 13);
      } else {
        c.rChannel.timer -= dt; c.rChannel.spin += dt * 26; c.rChannel.tickAcc -= dt;
        c.facing = c.rChannel.spin;
        if (Math.random() < 0.65) spawnParticles(c.x, c.y - 14, 1, '#f43f5e', 140, 0.28, 3.2);
        if (c.rChannel.tickAcc <= 0) {
          c.rChannel.tickAcc += 0.16;
          const katTargets = getEnemyChampions(c.team)
            .filter(ec => ec && ec.alive && ec.untargetableTimer <= 0 && !isUnitStealthed(ec) && dist(c.x, c.y, ec.x, ec.y) <= 255)
            .sort((a, b) => dist(c.x, c.y, a.x, a.y) - dist(c.x, c.y, b.x, b.y))
            .slice(0, 3);
          for (const kt of katTargets) {
            const dir = Math.atan2(kt.y - c.y, kt.x - c.x);
            state.projectiles.push({
              type: 'lotusDagger', owner: c,
              x: c.x + Math.cos(dir) * 16, y: c.y + Math.sin(dir) * 16, prevX: c.x, prevY: c.y,
              vx: Math.cos(dir) * 860, vy: Math.sin(dir) * 860,
              r: 14, distLeft: 270, raw: 24 * lm + 0.14 * stats.ad, hit: false, spin: dir
            });
          }
          if (katTargets.length > 0) SFX.lotusTick();
        }
        if (c.rChannel.timer <= 0) c.rChannel = null;
      }
      const rcKeys = (c === getPlayer()) ? state.keys : (isNetHost() && c === state.fighters.red ? state.remoteKeys : null);
      if (c.rChannel && rcKeys && (rcKeys['ArrowLeft'] || rcKeys['ArrowRight'] || rcKeys['ArrowUp'] || rcKeys['ArrowDown'])) {
        c.rChannel = null;
      }
      if (c.rChannel) return;
    }

    if (c.wThrust) {
      c.wThrust.t -= dt;
      if (c.wThrust.t <= 0) {
        const ang = c.wThrust.angle; c.wThrust = null;
        const ex = c.x + Math.cos(ang) * 375, ey = c.y + Math.sin(ang) * 375;
        state.slashFx.push({ type: 'xzThrust', x: c.x, y: c.y, ex, ey, angle: ang, life: 0.24, maxLife: 0.24 });
        SFX.spearThrust();
        let hitChamp = null;
        for (const e of getEnemyUnits(c.team, false)) {
          if (pointToSegDist(e.x, e.y, c.x, c.y, ex, ey) <= e.r + 24) {
            dealDamage(c, e, 62 * lm + 0.75 * stats.ad, 'phys', false, false);
            if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) e.slowTimer = Math.max(e.slowTimer, 1.5);
            spawnParticles(e.x, e.y - 12, e.isChamp ? 16 : 6, '#60a5fa', 150, 0.35, 3.6);
            if (e.isChamp) { e.challengedTimer = 3.5; addFloatText(e.x, e.y - 22, 'THÁCH THỨC!', '#fde047', 12); hitChamp = e; }
          }
        }
        if (hitChamp && hitChamp.alive) triggerXinZhaoPassive(c, hitChamp);
      }
    }

    if (c.eDash) {
      const ed = c.eDash;
      ed.t += dt;
      const p = clamp(ed.t / ed.dur, 0, 1);
      const ang = Math.atan2(ed.target.y - ed.sy, ed.target.x - ed.sx);
      const stopX = ed.target.x - Math.cos(ang) * (c.r + ed.target.r - 2);
      const stopY = ed.target.y - Math.sin(ang) * (c.r + ed.target.r - 2);
      c.x = lerp(ed.sx, stopX, p); c.y = lerp(ed.sy, stopY, p); c.facing = ang;
      resolveArenaCollisions(c, true);
      if (Math.random() < 0.7) spawnParticles(c.x, c.y - 14, 1, '#93c5fd', 50, 0.22, 3);
      if (p >= 1) {
        c.eDash = null; c.eAsBuffTimer = 4.5;
        for (const e of getEnemyUnits(c.team, false)) {
          if (dist(c.x, c.y, e.x, e.y) <= 95 + e.r) {
            dealDamage(c, e, 68 * lm, 'magic', false, false);
            if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) e.slowTimer = Math.max(e.slowTimer, 0.6);
            if (e.isChamp) e.challengedTimer = 3.5;
            spawnParticles(e.x, e.y - 10, 10, '#60a5fa', 140, 0.32, 3.5);
          }
        }
        if (ed.target.alive) c.attackTarget = ed.target;
      }
      return;
    }

    if (c.subjugate) {
      const sub = c.subjugate;
      sub.totalT -= dt;
      if (sub.totalT <= 0 || !sub.target.alive) {
        c.stolenArmor = 0; c.stolenMr = 0;
        sub.target.lostArmor = 0; sub.target.lostMr = 0;
        c.subjugate = null;
      } else if (sub.drainT > 0) {
        sub.drainT = Math.max(0, sub.drainT - dt);
        const frac = 0.5 + 0.5 * (1 - sub.drainT / 4.0);
        c.stolenArmor = sub.maxArmSteal * frac; c.stolenMr = sub.maxMrSteal * frac;
        sub.target.lostArmor = c.stolenArmor; sub.target.lostMr = c.stolenMr;
        sub.tickAcc += dt;
        if (sub.tickAcc >= 0.5) {
          sub.tickAcc -= 0.5;
          const dealt = dealDamage(c, sub.target, sub.target.maxHp * 0.0125, 'magic', false, false);
          healChampion(c, dealt, true);
          spawnParticles(sub.target.x, sub.target.y - 14, 5, '#38bdf8', 90, 0.3, 3);
        }
      }
    }

    if (c.qStackTimer > 0) { c.qStackTimer -= dt; if (c.qStackTimer <= 0) c.qStacks = 0; }
    if (c.shieldTimer > 0) { c.shieldTimer -= dt; if (c.shieldTimer <= 0) c.shield = 0; }

    if (c.igniteTimer > 0) {
      c.igniteTimer -= dt; c.igniteTick -= dt;
      if (c.igniteTick <= 0) {
        c.igniteTick = 0.5;
        dealDamage(c.igniteSource || opp, c, c.igniteDmgTick, 'true', false, false);
        spawnParticles(c.x, c.y - 12, 4, '#fb923c', 55, 0.3, 3);
      }
    }

    if (c.deathMark) {
      c.deathMark.timer -= dt;
      if (c.deathMark.timer <= 0) {
        const dm = c.deathMark; c.deathMark = null;
        if (c.alive) {
          const atkStats = getEffectiveStats(dm.attacker);
          const popRaw = atkStats.ad + 0.38 * dm.storedDmg;
          dm.attacker.specialStat++;
          state.slashFx.push({ type: 'markPop', x: c.x, y: c.y, life: 0.36, maxLife: 0.36 });
          spawnParticles(c.x, c.y - 12, 30, '#ff2a55', 220, 0.55, 5);
          addFloatText(c.x, c.y - 26, 'NỔ DẤU ẤN!', '#ff2a55', 16);
          SFX.deathMarkPop(); triggerShake(8, 0.24);
          dealDamage(dm.attacker, c, popRaw, 'phys', false, false, true);
        }
      }
    }

    if (c.rDash) {
      const rd = c.rDash; rd.t += dt;
      const p = clamp(rd.t / rd.dur, 0, 1);
      c.x = lerp(rd.sx, rd.target.x, p); c.y = lerp(rd.sy, rd.target.y, p);
      if (Math.random() < 0.7) spawnParticles(c.x, c.y - 14, 2, '#dc2626', 60, 0.25, 3.5);
      if (p >= 1) {
        const ang = Math.atan2(rd.target.y - rd.sy, rd.target.x - rd.sx);
        c.x = rd.target.x + Math.cos(ang) * 44; c.y = rd.target.y + Math.sin(ang) * 44;
        resolveArenaCollisions(c, true); c.facing = ang + Math.PI; c.untargetableTimer = 0;
        if (rd.target.alive) {
          rd.target.deathMark = { attacker: c, timer: 3.0, maxTimer: 3.0, storedDmg: 0 };
          state.slashFx.push({ type: 'markApply', x: rd.target.x, y: rd.target.y, life: 0.35, maxLife: 0.35 });
          spawnParticles(rd.target.x, rd.target.y - 16, 18, '#ff2a55', 150, 0.4, 4);
          c.attackTarget = rd.target;
        }
        c.rDash = null;
      }
      return;
    }

    if (c.airborneTimer > 0) {
      c.airborneTimer = Math.max(0, c.airborneTimer - dt);
      c.airborneZ = Math.sin(clamp(c.airborneTimer / 1.05, 0, 1) * Math.PI) * 58;
      if (c.airborneTimer <= 0) c.airborneZ = 0;
    } else c.airborneZ = 0;

    if (c.ultAnim) {
      const u = c.ultAnim; u.t += dt; c.airborneZ = 42;
      if (u.target.alive) u.target.airborneZ = 46;
      const expectedSlashes = Math.floor(u.t / 0.16);
      if (expectedSlashes > u.slashCount && u.slashCount < 4) {
        u.slashCount++;
        state.slashFx.push({ type: 'ultSlash', x: u.target.x, y: u.target.y - 36, angle: Math.random() * Math.PI, life: 0.24, maxLife: 0.24 });
        spawnParticles(u.target.x, u.target.y - 32, 8, '#fde047', 160, 0.3, 3.5);
      }
      if (u.t >= u.dur * 0.8 && !u.dmgDone) {
        u.dmgDone = true;
        if (u.target.alive) dealDamage(c, u.target, 210 * lm + 0.75 * stats.ad, 'phys', false, false);
        triggerShake(8, 0.22);
        spawnParticles(u.target.x, u.target.y, 26, '#7ef9ff', 220, 0.5, 4.5);
      }
      if (u.t >= u.dur) { c.ultAnim = null; c.airborneZ = 0; }
      return;
    }

    if (c.dash) {
      const ds = c.dash; ds.t += dt;
      const p = clamp(ds.t / ds.dur, 0, 1);
      c.x = lerp(ds.sx, ds.ex, p); c.y = lerp(ds.sy, ds.ey, p);
      resolveArenaCollisions(c, true);

      if (!ds.hitDone && ds.target && ds.target.alive && ds.target.untargetableTimer <= 0 && dist(c.x, c.y, ds.target.x, ds.target.y) <= c.r + ds.target.r + 22) {
        ds.hitDone = true;
        dealDamage(c, ds.target, 78 * lm, 'magic', false, false);
        spawnParticles(ds.target.x, ds.target.y, 10, '#60a5fa', 120, 0.3, 3);
      }
      if (p >= 1) {
        if (ds.eqQueued) {
          const isCrit = Math.random() < c.critChance;
          if (isCrit) c.critsLanded++;
          const raw = (32 * lm + stats.ad) * (isCrit ? c.critMult : 1);
          const isQ3 = c.qStacks >= 2;
          state.slashFx.push({ type: 'eqSpin', x: c.x, y: c.y, r: 108, q3: isQ3, life: 0.32, maxLife: 0.32 });
          isQ3 ? SFX.tornado() : SFX.slash(true);
          let hitAny = false;
          for (const e of getEnemyUnits(c.team, false)) {
            if (dist(c.x, c.y, e.x, e.y) <= 108 + e.r) {
              hitAny = true;
              dealDamage(c, e, raw, 'phys', isCrit, false);
              if (isQ3) {
                if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) addFloatText(e.x, e.y - 20, 'MIỄN NHIỄM!', '#fde047', 14);
                else {
                  if (e.isChamp) { clearInterruptibleStates(e); addFloatText(e.x, e.y - 20, 'HẤT TUNG!', '#7ef9ff', 14); }
                  e.airborneTimer = 1.1;
                }
              }
            }
          }
          if (isQ3) { c.qStacks = 0; c.qStackTimer = 0; }
          else if (hitAny) { c.qStacks = Math.min(2, c.qStacks + 1); c.qStackTimer = 6.5; }
        }
        c.dash = null;
      }
      return;
    }

    if (isPluginDashing(c)) return;

    if (c.airborneTimer > 0 || c.stunTimer > 0) return;

    if (c.lucianR) {
      c.lucianR.timer -= dt;
      c.lucianR.shotAcc -= dt;
      c.facing = c.lucianR.angle;
      const cadence = clamp(0.11 / Math.max(0.75, stats.as), 0.055, 0.13);
      while (c.lucianR.shotAcc <= 0 && c.lucianR.timer > 0) {
        c.lucianR.shotAcc += cadence;
        const side = ((Math.floor(c.lucianR.timer * 32) % 2) === 0 ? 1 : -1) * 7;
        const ang = c.lucianR.angle;
        const sx = c.x + Math.cos(ang) * 18 - Math.sin(ang) * side;
        const sy = c.y - 14 + Math.sin(ang) * 18 + Math.cos(ang) * side;
        state.projectiles.push({
          type: 'lucianRShot', owner: c,
          x: sx, y: sy, prevX: c.x, prevY: c.y - 14,
          vx: Math.cos(ang) * 860, vy: Math.sin(ang) * 860,
          r: 9, distLeft: 460,
          dmg: 32 * lm + 0.28 * stats.ad,
          spin: ang
        });
        SFX.lucianRShot();
      }
      if (c.lucianR.timer <= 0) c.lucianR = null;
    }

    if (c.fearTimer > 0 && c.fearSource) {
      c.moveTarget = null; c.attackTarget = null; c.standAttack = false; c.attackMove = false;
      if (c.rootTimer <= 0) {
        const away = Math.atan2(c.y - c.fearSource.y, c.x - c.fearSource.x);
        const step = stats.ms * 0.65 * dt;
        c.x += Math.cos(away) * step; c.y += Math.sin(away) * step;
        c.facing = away; c.walkCycle += step * 0.085;
        resolveArenaCollisions(c);
      }
      return;
    }

    if (c.tauntTimer > 0 && c.tauntTarget && c.tauntTarget.alive && c.tauntTarget.untargetableTimer <= 0 && !isUnitStealthed(c.tauntTarget)) {
      const tt = c.tauntTarget;
      const dT = dist(c.x, c.y, tt.x, tt.y);
      const effRangeTaunt = getEffectiveAttackRange(c);
      c.facing = Math.atan2(tt.y - c.y, tt.x - c.x);
      c.moveTarget = null; c.attackTarget = tt; c.standAttack = false; c.attackMove = false;
      if (dT <= effRangeTaunt + tt.r) {
        if (c.aaCd <= 0) performBasicAttack(c, tt);
      } else if (c.rootTimer <= 0) {
        const step = stats.ms * dt;
        c.x += Math.cos(c.facing) * step;
        c.y += Math.sin(c.facing) * step;
        c.walkCycle += step * 0.085;
      }
      resolveArenaCollisions(c);
      return;
    }

    let movedDist = 0;
    const mvKeys = (c === getPlayer()) ? state.keys : (isNetHost() && c === state.fighters.red ? state.remoteKeys : null);
    if (mvKeys && c.rootTimer <= 0) {
      let kx = 0, ky = 0;
      if (mvKeys['ArrowLeft']) kx -= 1;
      if (mvKeys['ArrowRight']) kx += 1;
      if (mvKeys['ArrowUp']) ky -= 1;
      if (mvKeys['ArrowDown']) ky += 1;
      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        const step = stats.ms * dt;
        c.x += (kx / len) * step; c.y += (ky / len) * step;
        c.facing = Math.atan2(ky, kx);
        c.moveTarget = null; c.attackTarget = null; c.attackMove = false; c.standAttack = false;
        movedDist = step;
      }
    }

    const effRange = getEffectiveAttackRange(c);
    if (c.attackTarget && !c.attackTarget.alive) c.attackTarget = null;

    if (c.standAttack) {
      c.moveTarget = null;
      c.attackMove = false;
      if (c.attackTarget && (c.attackTarget.untargetableTimer > 0 || isUnitStealthed(c.attackTarget) || dist(c.x, c.y, c.attackTarget.x, c.attackTarget.y) > effRange + c.attackTarget.r)) {
        c.attackTarget = null;
      }
      if (!c.attackTarget) {
        let nearTarget = null, bestD = Infinity;
        for (const e of getEnemyUnits(c.team, true)) {
          if (isUnitStealthed(e)) continue;
          const de = dist(c.x, c.y, e.x, e.y);
          if (de <= effRange + e.r && de - e.r < bestD) {
            bestD = de - e.r;
            nearTarget = e;
          }
        }
        c.attackTarget = nearTarget;
      }
      if (c.attackTarget && c.attackTarget.alive && c.attackTarget.untargetableTimer <= 0 && !isUnitStealthed(c.attackTarget)) {
        c.facing = Math.atan2(c.attackTarget.y - c.y, c.attackTarget.x - c.x);
        if (c.aaCd <= 0) performBasicAttack(c, c.attackTarget);
      }
    } else if (c.attackTarget && c.attackTarget.alive) {
      if (isUnitStealthed(c.attackTarget)) {
        c.attackTarget = null;
      } else if (c.attackTarget.untargetableTimer <= 0) {
        const d = dist(c.x, c.y, c.attackTarget.x, c.attackTarget.y);
        const qRollTarget = (c.id === 'rammus' && c.rammusQTimer > 0 && !c.attackTarget.isTurret);
        const stopD = qRollTarget ? (c.r + c.attackTarget.r * 0.5) : (effRange + c.attackTarget.r);
        if (d <= stopD) {
          c.facing = Math.atan2(c.attackTarget.y - c.y, c.attackTarget.x - c.x);
          if (!qRollTarget && c.aaCd <= 0) performBasicAttack(c, c.attackTarget);
        } else if (c.rootTimer <= 0) {
          const a = Math.atan2(c.attackTarget.y - c.y, c.attackTarget.x - c.x);
          const step = stats.ms * dt;
          c.x += Math.cos(a) * step; c.y += Math.sin(a) * step;
          c.facing = a; movedDist = step;
        }
      }
    } else if (c.moveTarget) {
      const d = dist(c.x, c.y, c.moveTarget.x, c.moveTarget.y);
      if (c.attackMove) {
        let autoTarget = null, bestD = effRange + 42;
        for (const e of getEnemyUnits(c.team, true)) {
          if (isUnitStealthed(e)) continue;
          const de = dist(c.x, c.y, e.x, e.y) - e.r;
          if (de < bestD) { bestD = de; autoTarget = e; }
        }
        if (autoTarget) { c.attackTarget = autoTarget; c.moveTarget = null; c.attackMove = false; }
      }
      if (c.moveTarget && c.rootTimer <= 0) {
        if (d <= 6) { c.moveTarget = null; c.attackMove = false; }
        else {
          const a = Math.atan2(c.moveTarget.y - c.y, c.moveTarget.x - c.x);
          const step = Math.min(d, stats.ms * dt);
          c.x += Math.cos(a) * step; c.y += Math.sin(a) * step;
          c.facing = a; movedDist = step;
        }
      }
    }

    if (movedDist > 0) {
      c.walkCycle += movedDist * 0.085;
      if (c.id === 'yasuo' && c.shield <= 0) c.flow = Math.min(100, c.flow + movedDist * 0.088);
    }

    resolveArenaCollisions(c);

    if (c.id === 'rammus' && c.rammusQTimer > 0) {
      for (const u of getEnemyUnits(c.team, false)) {
        if (!u.alive || u.untargetableTimer > 0) continue;
        if (dist(c.x, c.y, u.x, u.y) <= c.r + u.r + 8) {
          detonateRammusQ(c, u);
          break;
        }
      }
    }

    if (c.lucianR) c.facing = c.lucianR.angle;

    for (const other of getAllChampions()) {
      if (!other || other === c || !other.alive) continue;
      const sepD = dist(c.x, c.y, other.x, other.y);
      const minSep = c.r + other.r - 4;
      if (sepD > 0.1 && sepD < minSep && !other.dash && !other.ultAnim && !other.rDash && !other.eDash && !other.qDash && !other.wDash && !other.j4EqDash && !other.j4RJump && !other.jaxQDash && !other.yiAlpha && !other.vayneQDash && !other.condemnSlide && !other.yoneQ3Dash && !other.yoneEDash && !other.yoneESnap && !other.yoneRWindup && !other.rivenQDash && !other.rivenEDash && !other.rammusRJump && !other.lbWDash && !other.lockeEDash && !other.shyRJump && !other.lucianEDash && !other.naafiriEDash && !other.naafiriRWindup && !other.naafiriRDash && !other.jayceQJump && !isPluginDashing(other) && !other.blitzGrab && other.untargetableTimer <= 0) {
        const push = (minSep - sepD) * 0.5;
        const nx = (c.x - other.x) / sepD, ny = (c.y - other.y) / sepD;
        c.x += nx * push; c.y += ny * push;
        resolveArenaCollisions(c);
      }
    }
  }

  function updateAmbientWeather(rawDt) {
    const dt = Math.min(0.05, rawDt);
    if (Math.random() < dt * 8) {
      const pud = PUDDLES[Math.floor(Math.random() * PUDDLES.length)];
      state.ripples.push({ x: pud.x + (Math.random() - 0.5) * pud.rx * 1.2, y: pud.y + (Math.random() - 0.5) * pud.ry * 1.1, r: 2, maxR: 15 + Math.random() * 10, life: 0.65, maxLife: 0.65 });
    }
    for (let i = state.ripples.length - 1; i >= 0; i--) { const rp = state.ripples[i]; rp.life -= dt; rp.r = lerp(rp.maxR, 2, rp.life / rp.maxLife); if (rp.life <= 0) state.ripples.splice(i, 1); }
    if (state.gameMode === '1v1') {
      for (const r of state.rain) { r.x -= r.spd * 0.24 * dt; r.y += r.spd * dt; if (r.y > H) { r.y = -20; r.x = Math.random() * (W + 260); } }
      for (const pt of state.petals) { pt.phase += dt * 2.5; pt.x += (pt.vx + Math.sin(pt.phase) * 20) * dt; pt.y += pt.vy * dt; pt.rot += pt.vrot * dt; if (pt.y > H + 12 || pt.x < -12) { pt.x = 340 + Math.random() * 520; pt.y = -10; } }
    } else {
      for (const pt of state.petals) {
        pt.phase += dt * 1.8;
        pt.x += (pt.vx + Math.sin(pt.phase) * 14) * dt;
        pt.y += pt.vy * dt;
        if (pt.y < -12) pt.y = H + 12;
        if (pt.x < -12) pt.x = W + 12;
        else if (pt.x > W + 12) pt.x = -12;
      }
    }
  }

  function updateWorld(rawDt) {
    let dt = Math.min(0.05, rawDt);
    if (state.slowMoTimer > 0) { state.slowMoTimer -= rawDt; dt *= 0.35; }
    if (!state.roundOver) state.matchTime += dt;
    if (playerHitSfxCd > 0) playerHitSfxCd = Math.max(0, playerHitSfxCd - rawDt);
    if (state.shakeTimer > 0) { state.shakeTimer = Math.max(0, state.shakeTimer - rawDt); if (state.shakeTimer <= 0) state.shakeMag = 0; }
    if (state.banner) { state.banner.timer -= rawDt; if (state.banner.timer <= 0) state.banner = null; }

    for (let i = state.wards.length - 1; i >= 0; i--) {
      state.wards[i].life -= dt;
      if (state.wards[i].life <= 0) state.wards.splice(i, 1);
    }

    for (let i = state.j4Flags.length - 1; i >= 0; i--) {
      const f = state.j4Flags[i];
      f.life -= dt;
      if (f.dropAnim > 0) f.dropAnim = Math.max(0, f.dropAnim - dt);
      if (f.life <= 0) state.j4Flags.splice(i, 1);
    }

    for (let i = state.cataclysms.length - 1; i >= 0; i--) {
      const ct = state.cataclysms[i];
      ct.life -= dt;
      ct.age += dt;
      if (ct.life <= 0) {
        spawnParticles(ct.x, ct.y, 18, '#a16207', 140, 0.4, 4);
        state.cataclysms.splice(i, 1);
      }
    }

    for (let i = state.lockeZones.length - 1; i >= 0; i--) {
      const z = state.lockeZones[i];
      z.delay -= dt;
      if (z.delay > 0) {
        for (const e of getEnemyUnits(z.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(z.x, z.y, e.x, e.y) <= z.r + e.r * 0.4) {
            if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) {
              e.slowTimer = Math.max(e.slowTimer, 0.25);
            }
          }
        }
      } else {
        const st = getEffectiveStats(z.owner);
        const lmZ = lvlMult(z.owner);
        const burstRaw = 185 * lmZ + 0.85 * st.ad;
        const champExecPct = Math.min(0.32, 0.14 + 0.03 * z.owner.lockeSouls);
        for (const e of getEnemyUnits(z.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(z.x, z.y, e.x, e.y) <= z.r + e.r * 0.5) {
            dealDamage(z.owner, e, burstRaw, 'magic', false, false);
            if (e.alive) {
              const thr = e.isChamp ? champExecPct : 0.25;
              if (e.hp / Math.max(1, e.maxHp) <= thr) {
                if (e.isChamp) { addFloatText(e.x, e.y - 26, 'NGỤC MÔN HÀNH QUYẾT!', '#ff2a55', 15); SFX.lockeExec(); }
                dealDamage(z.owner, e, Math.max(e.hp + (e.shield || 0) + 99, e.maxHp * 0.4), 'true', true, false, true);
              }
            }
          }
        }
        state.slashFx.push({ type: 'lockeRBoom', x: z.x, y: z.y, radius: z.r, life: 0.42, maxLife: 0.42 });
        spawnParticles(z.x, z.y - 10, 32, '#cbd5e1', 210, 0.50, 4.4);
        withFeedback(isPlayerRelated(z.owner), () => {
          triggerShake(8.0, 0.26);
          SFX.lockeR();
        });
        state.lockeZones.splice(i, 1);
      }
    }

    for (let i = state.shyvanaFires.length - 1; i >= 0; i--) {
      const sf = state.shyvanaFires[i];
      sf.life -= dt;
      sf.tickAcc -= dt;
      if (Math.random() < 0.35) spawnParticles(sf.x + (Math.random() - 0.5) * sf.r * 0.9, sf.y - 6, 1, '#f97316', 45, 0.30, 3.0);
      if (sf.tickAcc <= 0) {
        sf.tickAcc = 0.45;
        const st = getEffectiveStats(sf.owner);
        const tickDmg = 18 * lvlMult(sf.owner) + 0.12 * st.ad;
        for (const e of getEnemyUnits(sf.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(sf.x, sf.y, e.x, e.y) <= sf.r + e.r * 0.4) {
            dealDamage(sf.owner, e, tickDmg, 'magic', false, false);
          }
        }
      }
      if (sf.life <= 0) state.shyvanaFires.splice(i, 1);
    }

    for (let i = state.jayceGates.length - 1; i >= 0; i--) {
      const g = state.jayceGates[i];
      g.life -= dt;
      if (Math.random() < 0.35) {
        const t = Math.random();
        spawnParticles(lerp(g.x1, g.x2, t), lerp(g.y1, g.y2, t) - 6, 1, '#38bdf8', 35, 0.25, 2.5);
      }
      if (g.owner && g.owner.alive && pointToSegDist(g.owner.x, g.owner.y, g.x1, g.y1, g.x2, g.y2) <= g.owner.r + 16) {
        g.owner.jayceGateMs = Math.max(g.owner.jayceGateMs, 2.0);
      }
      if (g.life <= 0) state.jayceGates.splice(i, 1);
    }

    for (let i = state.naafiriHounds.length - 1; i >= 0; i--) {
      const h = state.naafiriHounds[i];
      if (!h.owner || !h.owner.alive) {
        state.naafiriHounds.splice(i, 1);
        continue;
      }
      if (h.isTemp) {
        h.life -= dt;
        if (h.life <= 0) {
          spawnParticles(h.x, h.y - 6, 5, '#f97316', 65, 0.22, 2.2);
          state.naafiriHounds.splice(i, 1);
          continue;
        }
      }
      h.aaCd = Math.max(0, h.aaCd - dt);
      h.walkCycle += dt * 11;
      if (h.target && (!h.target.alive || h.target.untargetableTimer > 0 || isUnitStealthed(h.target) || dist(h.owner.x, h.owner.y, h.target.x, h.target.y) > 650)) {
        h.target = null;
      }
      if (!h.target && h.owner.attackTarget && h.owner.attackTarget.alive && h.owner.attackTarget.untargetableTimer <= 0 && !isUnitStealthed(h.owner.attackTarget) && dist(h.owner.x, h.owner.y, h.owner.attackTarget.x, h.owner.attackTarget.y) <= 520) {
        h.target = h.owner.attackTarget;
      }
      if (h.target) {
        const dT = dist(h.x, h.y, h.target.x, h.target.y);
        const biteR = h.target.r + 22;
        if (dT > biteR) {
          const ang = Math.atan2(h.target.y - h.y, h.target.x - h.x);
          const spdH = h.owner.naafiriWTimer > 0 ? 440 : 370;
          const stepH = Math.min(dT - biteR + 2, spdH * dt);
          h.x += Math.cos(ang) * stepH;
          h.y += Math.sin(ang) * stepH;
          h.facing = ang;
        } else if (h.aaCd <= 0) {
          h.aaCd = 0.85;
          h.facing = Math.atan2(h.target.y - h.y, h.target.x - h.x);
          const st = getEffectiveStats(h.owner);
          let hDmg = 14 * lvlMult(h.owner) + 0.16 * st.ad;
          if (h.owner.naafiriWTimer > 0) hDmg *= 1.30;
          if (h.target.isTurret) hDmg *= 0.50;
          dealDamage(h.owner, h.target, hDmg, 'phys', false, false);
          spawnParticles(h.target.x, h.target.y - 10, 4, '#ef4444', 90, 0.20, 2.5);
          if (Math.random() < 0.38) withFeedback(isPlayerRelated(h.owner) || isPlayerRelated(h.target), () => SFX.naafiriBite());
        }
      } else {
        const formAng = h.owner.facing + Math.PI + Math.sin(h.orbitOffset + state.matchTime * 1.8) * 0.95;
        const gx = h.owner.x + Math.cos(formAng) * 34;
        const gy = h.owner.y + Math.sin(formAng) * 34;
        const dG = dist(h.x, h.y, gx, gy);
        if (dG > 3) {
          const ang = Math.atan2(gy - h.y, gx - h.x);
          const stepG = Math.min(dG, 360 * dt);
          h.x += Math.cos(ang) * stepG;
          h.y += Math.sin(ang) * stepG;
        }
        h.facing = h.owner.facing;
      }
      const minYH = state.gameMode === '1v1' ? 120 : 30;
      const maxYH = state.gameMode === '1v1' ? H - 40 : H - 30;
      h.x = clamp(h.x, 34, W - 34);
      h.y = clamp(h.y, minYH, maxYH);
    }

    for (let i = state.daggers.length - 1; i >= 0; i--) {
      const dg = state.daggers[i];
      dg.spin += dt * 10;
      if (dg.armTime > 0) dg.armTime = Math.max(0, dg.armTime - dt);
      else {
        dg.life -= dt;
        if (dg.owner.alive && dist(dg.owner.x, dg.owner.y, dg.x, dg.y) <= 58) {
          withFeedback(isPlayerRelated(dg.owner), () => triggerKatDaggerSpin(dg.owner, dg));
          state.daggers.splice(i, 1); continue;
        }
      }
      if (dg.life <= 0 || !dg.owner.alive) state.daggers.splice(i, 1);
    }

    for (let i = state.frozenDomains.length - 1; i >= 0; i--) {
      state.frozenDomains[i].life -= dt;
      if (state.frozenDomains[i].life <= 0) state.frozenDomains.splice(i, 1);
    }

    for (let i = state.icePillars.length - 1; i >= 0; i--) {
      const p = state.icePillars[i];
      p.life -= dt;
      for (const e of getEnemyUnits(p.owner.team, false)) {
        if (dist(p.x, p.y, e.x, e.y) <= p.slowR) {
          if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) e.slowTimer = Math.max(e.slowTimer, 0.25);
        }
      }
      if (p.life <= 0) state.icePillars.splice(i, 1);
    }

    for (let i = state.windWalls.length - 1; i >= 0; i--) {
      const w = state.windWalls[i];
      w.life -= dt;
      w.cx += Math.cos(w.angle) * w.driftSpeed * dt; w.cy += Math.sin(w.angle) * w.driftSpeed * dt;
      w.driftSpeed *= 0.90;
      w.x1 = w.cx - w.px * w.halfW; w.y1 = w.cy - w.py * w.halfW;
      w.x2 = w.cx + w.px * w.halfW; w.y2 = w.cy + w.py * w.halfW;
      if (w.life <= 0) state.windWalls.splice(i, 1);
    }

    for (let i = state.shadows.length - 1; i >= 0; i--) {
      const s = state.shadows[i];
      s.life -= dt; s.age += dt;
      if (s.dashing) {
        const prevX = s.x, prevY = s.y;
        s.dashT += dt;
        const p = clamp(s.dashT / s.dashDur, 0, 1);
        s.x = lerp(s.sx, s.ex, p); s.y = lerp(s.sy, s.ey, p);
        for (const w of state.windWalls) {
          if (w.owner.team === s.owner.team) continue;
          const hit = segIntersect(prevX, prevY, s.x, s.y, w.x1, w.y1, w.x2, w.y2);
          if (hit) {
            const back = Math.atan2(prevY - hit.y, prevX - hit.x);
            s.x = hit.x + Math.cos(back) * 16; s.y = hit.y + Math.sin(back) * 16; s.dashing = false;
            withFeedback(isPlayerRelated(s.owner) || isPlayerRelated(w.owner), () => SFX.block());
            spawnParticles(hit.x, hit.y, 12, '#7ef9ff', 120, 0.35, 3.5);
            addFloatText(hit.x, hit.y, 'CẢN PHÂN THÂN!', '#7ef9ff', 12);
            break;
          }
        }
        if (p >= 1) s.dashing = false;
      }
      if (s.life <= 0 || !s.owner.alive) {
        const opp = getOpponent(s.owner);
        if (opp && opp.alive && opp.id === 'trundle' && dist(opp.x, opp.y, s.x, s.y) <= 420) healChampion(opp, 35, true);
        state.shadows.splice(i, 1);
      }
    }

    for (let i = state.rammusQuakes.length - 1; i >= 0; i--) {
      const qk = state.rammusQuakes[i];
      qk.pulseTimer -= dt;
      if (qk.pulseTimer <= 0) {
        qk.pulsesLeft--;
        qk.pulseTimer += 0.8;
        for (const e of getEnemyUnits(qk.owner.team, true)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(qk.x, qk.y, e.x, e.y) <= qk.r + e.r * 0.5) {
            const mult = e.isTurret ? 2.0 : 1.0;
            dealDamage(qk.owner, e, qk.pulseDmg * mult, 'magic', false, false);
            if (e.alive && !e.isTurret) e.slowTimer = Math.max(e.slowTimer, 1.0);
          }
        }
        state.slashFx.push({ type: 'rammusTremor', x: qk.x, y: qk.y, radius: qk.r, life: 0.28, maxLife: 0.28 });
        spawnParticles(qk.x, qk.y - 6, 12, '#f59e0b', 145, 0.34, 3.4);
        withFeedback(isPlayerRelated(qk.owner), () => SFX.rammusTremor());
        if (qk.pulsesLeft <= 0) state.rammusQuakes.splice(i, 1);
      }
    }

    for (let i = state.lbChains.length - 1; i >= 0; i--) {
      const ch = state.lbChains[i];
      if (!ch.owner.alive || !ch.target.alive || ch.target.untargetableTimer > 0 || dist(ch.owner.x, ch.owner.y, ch.target.x, ch.target.y) > ch.breakRange) {
        state.lbChains.splice(i, 1);
        continue;
      }
      ch.timer -= dt;
      if (ch.timer <= 0) {
        const tgt = ch.target;
        state.lbChains.splice(i, 1);
        detonateLbSigil(ch.owner, tgt);
        if (tgt.alive) {
          dealDamage(ch.owner, tgt, ch.tetherDmg, 'magic', false, false);
          if (tgt.alive) {
            if (tgt.isChamp && tgt.id === 'olaf' && tgt.rBuffTimer > 0) {
              addFloatText(tgt.x, tgt.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
            } else {
              tgt.rootTimer = Math.max(tgt.rootTimer, ch.rootDur);
              addFloatText(tgt.x, tgt.y - 24, 'TRÓI CHÂN!', '#e879f9', 14);
            }
          }
        }
        spawnParticles(tgt.x, tgt.y - 12, 16, ch.isMimic ? '#f472b6' : '#c084fc', 150, 0.36, 3.6);
        withFeedback(isPlayerRelated(ch.owner) || isPlayerRelated(tgt), () => SFX.lbERoot());
      }
    }

    for (let i = state.lbClones.length - 1; i >= 0; i--) {
      const cl = state.lbClones[i];
      cl.life -= dt;
      if (!cl.owner.alive || cl.life <= 0) {
        spawnParticles(cl.x, cl.y - 12, 14, '#e879f9', 110, 0.34, 3.4);
        state.lbClones.splice(i, 1);
        continue;
      }
      const step = cl.ms * dt;
      cl.x += Math.cos(cl.facing) * step;
      cl.y += Math.sin(cl.facing) * step;
      cl.walkCycle += step * 0.085;
      resolveArenaCollisions(cl);
    }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      feedbackScopeStack.push(isPlayerRelated(p.owner) || isPlayerRelated(p.target));
      try {
      p.prevX = p.x; p.prevY = p.y;

      const isHoming = p.type === 'turretShot' || p.type === 'minionBolt' || p.type === 'katDagger' || p.type === 'ezAuto' || p.type === 'ezBolt' || p.type === 'vayneAuto' || p.type === 'vayneE' || p.type === 'lbQ' || p.type === 'lbAuto' || p.type === 'lucianAuto' || p.type === 'jayceAuto' || p.type === 'pluginAuto';
      if (isHoming) {
        if (!p.target || !p.target.alive) {
          if (p.type === 'katDagger') spawnKatDagger(p.owner, p.x, p.y, p.x, p.y, 0.35);
          state.projectiles.splice(i, 1); continue;
        }
        if (p.target.untargetableTimer > 0 && (p.type === 'turretShot' || p.type === 'ezAuto' || p.type === 'ezBolt' || p.type === 'vayneAuto' || p.type === 'vayneE' || p.type === 'lbQ' || p.type === 'lbAuto' || p.type === 'lucianAuto' || p.type === 'jayceAuto' || p.type === 'pluginAuto')) {
          spawnParticles(p.x, p.y, 8, '#fde047', 80, 0.25, 3);
          state.projectiles.splice(i, 1); continue;
        }
        const spd = p.type === 'turretShot' ? 620
          : (p.type === 'pluginAuto' ? (p.speed || 800)
            : (p.type === 'katDagger' ? 660
              : (p.type === 'vayneE' ? 880
                : (p.type === 'vayneAuto' ? 820
                  : (p.type === 'jayceAuto' ? 800
                    : (p.type === 'lucianAuto' ? (p.isSecond ? 860 : 820)
                      : (p.type === 'lbQ' ? (p.isMimic ? 760 : 700)
                        : ((p.type === 'ezAuto' || p.type === 'ezBolt' || p.type === 'lbAuto') ? 780 : 440))))))));
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        const a = Math.atan2(ty - p.y, p.target.x - p.x);
        p.vx = Math.cos(a) * spd; p.vy = Math.sin(a) * spd; p.dir = a; p.spin = a; p.angle = a;
      }

      const stepX = p.vx * dt, stepY = p.vy * dt;
      p.x += stepX; p.y += stepY;
      p.distLeft -= Math.hypot(stepX, stepY);
      if (p.type === 'jayceQ' && !p.boosted) {
        for (const g of state.jayceGates) {
          if (g.owner.team !== p.owner.team) continue;
          const gxHit = segIntersect(p.prevX, p.prevY + 14, p.x, p.y + 14, g.x1, g.y1, g.x2, g.y2);
          const gxNear = pointToSegDist(p.x, p.y + 14, g.x1, g.y1, g.x2, g.y2) <= 24;
          if (gxHit || gxNear) {
            p.boosted = true;
            p.vx *= 1.55;
            p.vy *= 1.55;
            p.distLeft += 240;
            p.r = 22;
            p.dmg *= 1.40;
            spawnParticles(p.x, p.y, 14, '#fde047', 165, 0.34, 3.8);
            addFloatText(p.x, p.y - 22, 'CẦU SẤM GIA TỐC!', '#fde047', 13.5);
            SFX.jayceQBoost();
            break;
          }
        }
      }
      if (p.type === 'shyE' && p.isDragon) {
        p.trailAcc = (p.trailAcc || 0) + dt;
        if (p.trailAcc >= 0.11) {
          p.trailAcc = 0;
          state.shyvanaFires.push({ owner: p.owner, x: p.x, y: p.y + 8, r: 58, life: 3.5, maxLife: 3.5, tickAcc: 0.25 });
        }
      }
      if (p.type !== 'sonicWave' && p.type !== 'ezQ' && p.type !== 'ezUlt' && p.type !== 'ezAuto' && p.type !== 'ezBolt' && p.type !== 'vayneAuto' && p.type !== 'vayneE' && p.type !== 'yoneQ3Wave' && p.type !== 'rivenWindSlash' && p.type !== 'lbQ' && p.type !== 'lbE' && p.type !== 'lbAuto' && p.type !== 'lockeQ' && p.type !== 'shyE' && p.type !== 'blitzQ' && p.type !== 'lucianW' && p.type !== 'lucianAuto' && p.type !== 'lucianRShot' && p.type !== 'naafiriQ' && p.type !== 'jayceQ' && p.type !== 'jayceAuto' && p.type !== 'pluginAuto') {
        p.spin += dt * ((p.type === 'shuriken' || p.type === 'katDagger') ? 24 : 16);
      }

      let blocked = false;
      if (p.type !== 'turretShot') {
        for (const w of state.windWalls) {
          if (w.owner.team === p.owner.team) continue;
          const hit = segIntersect(p.prevX, p.prevY, p.x, p.y, w.x1, w.y1, w.x2, w.y2);
          const near = pointToSegDist(p.x, p.y, w.x1, w.y1, w.x2, w.y2) <= (p.type === 'ezUlt' ? 28 : 14);
          if (hit || near) {
            const ix = hit ? hit.x : p.x, iy = hit ? hit.y : p.y;
            blocked = true; w.owner.specialStat++;
            if (p.type !== 'minionBolt' && (p.type !== 'lotusDagger' || Math.random() < 0.35)) {
              SFX.block(); spawnParticles(ix, iy, p.type === 'ezUlt' ? 24 : (p.type === 'lotusDagger' ? 6 : 14), '#7ef9ff', 150, 0.38, 3.8);
              const lbl = p.type === 'axe' ? 'CHẶN RÌU!'
                : (p.type === 'shuriken' ? 'CHẶN PHI TIÊU!'
                  : (p.type === 'sonicWave' ? 'CHẶN SÓNG ÂM!'
                    : (p.type === 'ezQ' ? 'CHẶN PHÁT BẮN!'
                      : (p.type === 'ezW' ? 'CHẶN TINH HOA!'
                        : (p.type === 'ezUlt' ? 'CHẶN CUNG ÁNH SÁNG!'
                          : (p.type === 'vayneAuto' ? 'CHẶN NỎ BẠC!'
                            : (p.type === 'vayneE' ? 'CHẶN KẾT ÁN!'
                              : (p.type === 'yoneQ3Wave' ? 'CHẶN TỬ KIẾM!'
                                : (p.type === 'rivenWindSlash' ? 'CHẶN CHÉM GIÓ!'
                                  : (p.type === 'lbQ' ? 'CHẶN ẤN!'
                                    : (p.type === 'lbE' ? 'CHẶN XÍCH!'
                                      : (p.type === 'lockeQ' ? 'CHẶN ĐINH TẾ!'
                                        : (p.type === 'shyE' ? 'CHẶN BỘC VIÊM!'
                                          : (p.type === 'blitzQ' ? 'CHẶN BÀN TAY!'
                                            : (p.type === 'lucianW' ? 'CHẶN TIA SÁNG!'
                                              : ((p.type === 'lucianAuto' || p.type === 'lucianRShot') ? 'CHẶN ÁNH SÁNG!'
                                                : (p.type === 'naafiriQ' ? 'CHẶN DAO DARKIN!'
                                                  : (p.type === 'jayceQ' ? 'CHẶN CẦU SẤM!'
                                                    : (p.type === 'jayceAuto' ? 'CHẶN PHÁO!'
                                                      : ((p.type === 'ezAuto' || p.type === 'ezBolt' || p.type === 'lbAuto' || p.type === 'pluginAuto') ? 'CHẶN ĐÒN!'
                                                        : ((p.type === 'katDagger' || p.type === 'lotusDagger') ? 'CHẶN PHI DAO!' : 'CHẶN LỐC!')))))))))))))))))))));
              addFloatText(ix, iy, lbl, '#7ef9ff', 13);
            }
            if (p.type === 'axe') {
              const backAng = Math.atan2(p.prevY - iy, p.prevX - ix);
              state.axesOnGround.push({ owner: p.owner, x: ix + Math.cos(backAng) * 18, y: iy + Math.sin(backAng) * 18, life: 8.0, rot: p.spin });
            }
            state.projectiles.splice(i, 1); break;
          }
        }
      }
      if (blocked) continue;

      if (p.type === 'vayneAuto') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 12) {
          if (p.target.isChamp && p.target.id === 'jax' && p.target.jaxETimer > 0) {
            triggerJaxDodge(p.target);
          } else {
            dealDamage(p.owner, p.target, p.raw, 'phys', p.isCrit, false);
            spawnParticles(p.x, p.y, p.qEmp ? 12 : 7, p.qEmp ? '#c084fc' : '#e2e8f0', 115, 0.28, 3.0);
            if (p.target.alive) {
              applyVayneSilverBolt(p.owner, p.target);
              if (p.target.alive && p.target.isChamp && p.target.id === 'rammus') triggerRammusThorns(p.target, p.owner);
            }
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'pluginAuto') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 12) {
          if (p.target.isChamp && p.target.id === 'jax' && p.target.jaxETimer > 0) {
            triggerJaxDodge(p.target);
          } else {
            dealDamage(p.owner, p.target, p.raw, 'phys', p.isCrit, true);
            spawnParticles(p.x, p.y, p.isCrit ? 11 : 7, p.color || '#60a5fa', 110, 0.25, 2.8);
            if (p.owner && p.owner.alive) {
              const ownerPlugin = CHAMPIONS[p.owner.id];
              if (ownerPlugin && typeof ownerPlugin.onBasicAttackHit === 'function') {
                ownerPlugin.onBasicAttackHit(p.owner, p.target, p.raw, p.isCrit, champApi);
              }
            }
            if (p.target.alive && p.target.isChamp && p.target.id === 'rammus') triggerRammusThorns(p.target, p.owner);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lbAuto') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 12) {
          if (p.target.isChamp && p.target.id === 'jax' && p.target.jaxETimer > 0) {
            triggerJaxDodge(p.target);
          } else {
            dealDamage(p.owner, p.target, p.raw, 'phys', p.isCrit, false);
            spawnParticles(p.x, p.y, 7, '#e879f9', 105, 0.25, 2.8);
            if (p.target.alive && p.target.isChamp && p.target.id === 'rammus') triggerRammusThorns(p.target, p.owner);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lucianAuto') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 12) {
          if (p.target.isChamp && p.target.id === 'jax' && p.target.jaxETimer > 0) {
            triggerJaxDodge(p.target);
          } else {
            dealDamage(p.owner, p.target, p.raw, 'phys', p.isCrit, true);
            spawnParticles(p.x, p.y, p.isSecond ? 9 : 7, '#bae6fd', 110, 0.25, 2.8);
            if (p.isSecond && p.owner.alive) {
              const red = p.target.isChamp ? 2.5 : 1.5;
              p.owner.cds.E = Math.max(0, p.owner.cds.E - red);
              p.owner.specialStat++;
              if (p.target.isChamp) addFloatText(p.owner.x, p.owner.y - 24, '-2.5s E', '#bae6fd', 11.5);
            }
            if (p.target.alive && p.target.isChamp && p.target.id === 'rammus') triggerRammusThorns(p.target, p.owner);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'jayceAuto') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 12) {
          if (p.target.isChamp && p.target.id === 'jax' && p.target.jaxETimer > 0) {
            triggerJaxDodge(p.target);
          } else {
            dealDamage(p.owner, p.target, p.raw, 'phys', p.isCrit, false);
            spawnParticles(p.x, p.y, p.isProc ? 11 : 7, p.isProc ? '#fde047' : '#38bdf8', 115, 0.26, 3.0);
            if (p.isProc && p.target.alive) {
              p.target.jayceShredTimer = 4.0;
              if (p.target.isChamp) addFloatText(p.target.x, p.target.y - 24, '-20% GIÁP/KP!', '#fde047', 12.5);
            }
            if (p.target.alive && p.target.isChamp && p.target.id === 'rammus') triggerRammusThorns(p.target, p.owner);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'jayceQ') {
        let hitFirst = null;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) { hitFirst = e; break; }
        }
        if (hitFirst) {
          detonateJayceQ(p, p.x, p.y + 12);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'naafiriQ') {
        const st = getEffectiveStats(p.owner);
        const lmv = lvlMult(p.owner);
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0 || p.hitIds.has(e)) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) {
            p.hitIds.add(e);
            if (p.isQ2) {
              if (e.naafiriBleed && e.naafiriBleed.owner === p.owner) {
                const tickD = e.naafiriBleed.tickDmg || (10 * lmv + 0.14 * st.ad);
                const bleedBonus = (e.naafiriBleed.timer / 0.5) * tickD * 0.65;
                const missScale = 1 + 0.50 * clamp(1 - e.hp / Math.max(1, e.maxHp), 0, 1);
                const q2Total = (p.dmg + bleedBonus) * missScale;
                e.naafiriBleed = null;
                dealDamage(p.owner, e, q2Total, 'phys', true, false);
                state.slashFx.push({ type: 'naafiriQPop', x: e.x, y: e.y - 12, life: 0.30, maxLife: 0.30 });
                spawnParticles(e.x, e.y - 12, e.isChamp ? 18 : 8, '#ef4444', 165, 0.34, 3.6);
                if (e.isChamp) {
                  if (!p.healedOnQ2) {
                    p.healedOnQ2 = true;
                    const q2Heal = 52 + p.owner.level * 8 + 0.35 * st.ad;
                    healChampion(p.owner, q2Heal, true);
                    SFX.naafiriQPop();
                  }
                  addFloatText(e.x, e.y - 26, 'XÉ TOẠC!', '#f87171', 14);
                  if (e.alive) commandNaafiriHounds(p.owner, e);
                }
              } else {
                dealDamage(p.owner, e, p.dmg, 'phys', false, false);
                if (e.alive) {
                  e.naafiriBleed = { owner: p.owner, timer: 4.0, maxTimer: 4.0, tickAcc: 0.5, tickDmg: 10 * lmv + 0.14 * st.ad };
                  if (e.isChamp) commandNaafiriHounds(p.owner, e);
                }
                spawnParticles(e.x, e.y - 10, e.isChamp ? 12 : 5, '#f87171', 130, 0.28, 3.0);
              }
            } else {
              dealDamage(p.owner, e, p.dmg, 'phys', false, false);
              if (e.alive) {
                e.naafiriBleed = { owner: p.owner, timer: 4.0, maxTimer: 4.0, tickAcc: 0.5, tickDmg: 10 * lmv + 0.14 * st.ad };
                if (e.isChamp) {
                  commandNaafiriHounds(p.owner, e);
                  addFloatText(e.x, e.y - 24, 'CHẢY MÁU!', '#ef4444', 12.5);
                }
              }
              spawnParticles(e.x, e.y - 10, e.isChamp ? 12 : 5, '#ef4444', 130, 0.28, 3.0);
            }
          }
        }
      } else if (p.type === 'blitzQ') {
        let hitFirst = null;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) { hitFirst = e; break; }
        }
        if (hitFirst) {
          dealDamage(p.owner, hitFirst, p.dmg, 'magic', false, false);
          if (hitFirst.alive) {
            if (hitFirst.isNeutral && hitFirst.boss) {
              addFloatText(hitFirst.x, hitFirst.y - 22, 'MIỄN ĐẨY LÙI!', '#fde047', 13.5);
            } else if (hitFirst.isChamp && hitFirst.id === 'olaf' && hitFirst.rBuffTimer > 0) {
              addFloatText(hitFirst.x, hitFirst.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
            } else {
              const pullAng = Math.atan2(hitFirst.y - p.owner.y, hitFirst.x - p.owner.x);
              const frontD = p.owner.r + hitFirst.r + 6;
              const minY = state.gameMode === '1v1' ? 140 : 40;
              const maxY = state.gameMode === '1v1' ? H - 70 : H - 40;
              const ex = clamp(p.owner.x + Math.cos(pullAng) * frontD, 48, W - 48);
              const ey = clamp(p.owner.y + Math.sin(pullAng) * frontD, minY, maxY);
              if (hitFirst.isChamp) {
                clearInterruptibleStates(hitFirst);
                hitFirst.stunTimer = Math.max(hitFirst.stunTimer, 0.65);
                p.owner.specialStat++;
                addFloatText(hitFirst.x, hitFirst.y - 24, 'KÉO TRÚNG!', '#fde047', 14.5);
              }
              hitFirst.blitzGrab = { sx: hitFirst.x, sy: hitFirst.y, ex, ey, t: 0, dur: 0.18 };
            }
          }
          spawnParticles(hitFirst.x, hitFirst.y - 12, 16, '#fde047', 155, 0.34, 3.6);
          SFX.blitzGrab();
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lucianW') {
        let hitFirst = null;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) { hitFirst = e; break; }
        }
        if (hitFirst) {
          detonateLucianW(p.owner, hitFirst.x, hitFirst.y);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lucianRShot') {
        let hitFirst = null;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) { hitFirst = e; break; }
        }
        if (hitFirst) {
          const mult = hitFirst.isMinion ? 1.50 : 1.0;
          dealDamage(p.owner, hitFirst, p.dmg * mult, 'phys', false, false);
          spawnParticles(hitFirst.x, hitFirst.y - 10, hitFirst.isChamp ? 8 : 4, '#bae6fd', 120, 0.22, 2.8);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lockeQ') {
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0 || p.hitIds.has(e)) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) {
            p.hitIds.add(e);
            dealDamage(p.owner, e, p.dmg, 'magic', false, false);
            if (e.alive) {
              applyLockeNail(p.owner, e);
              if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) {
                e.slowTimer = Math.max(e.slowTimer, 1.4);
              }
            }
            spawnParticles(e.x, e.y - 10, e.isChamp ? 10 : 5, '#67e8f9', 130, 0.26, 3.0);
          }
        }
      } else if (p.type === 'shyE') {
        let triggerExplosion = false;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (!e.alive || e.untargetableTimer > 0 || p.hitIds.has(e)) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) {
            if (!p.isDragon || e.isChamp) {
              triggerExplosion = true;
              break;
            }
            p.hitIds.add(e);
            dealDamage(p.owner, e, p.dmg * 1.15, 'magic', false, false);
            if (e.alive && !(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) {
              e.slowTimer = Math.max(e.slowTimer, 1.5);
            }
            spawnParticles(e.x, e.y - 10, 8, '#f97316', 135, 0.28, 3.2);
          }
        }
        if (triggerExplosion) {
          const splashR = p.isDragon ? 105 : 85;
          const splashDmg = p.isDragon ? p.dmg * 1.15 : p.dmg;
          for (const u of getEnemyUnits(p.owner.team, false)) {
            if (!u.alive || u.untargetableTimer > 0 || p.hitIds.has(u)) continue;
            if (dist(p.x, p.y, u.x, u.y) <= splashR + u.r * 0.4) {
              p.hitIds.add(u);
              dealDamage(p.owner, u, splashDmg, 'magic', false, false);
              if (u.alive && !(u.isChamp && ((u.id === 'olaf' && u.rBuffTimer > 0) || (u.id === 'masteryi' && u.yiHighlanderTimer > 0)))) {
                u.slowTimer = Math.max(u.slowTimer, 1.5);
              }
            }
          }
          if (p.isDragon) {
            state.shyvanaFires.push({ owner: p.owner, x: p.x, y: p.y, r: 88, life: 3.5, maxLife: 3.5, tickAcc: 0.25 });
          }
          state.slashFx.push({ type: 'shyEBoom', x: p.x, y: p.y, radius: splashR, isDragon: p.isDragon, life: 0.34, maxLife: 0.34 });
          spawnParticles(p.x, p.y - 10, p.isDragon ? 24 : 16, p.isDragon ? '#f97316' : '#fb923c', 170, 0.36, 4.0);
          SFX.shyEHit();
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lbQ') {
        const ty = p.target.isChamp ? p.target.y - 16 : p.target.y - 8;
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 14) {
          detonateLbSigil(p.owner, p.target);
          if (p.target.alive) {
            const wasAlive = p.target.alive;
            dealDamage(p.owner, p.target, p.dmg, 'magic', false, false);
            if (wasAlive && !p.target.alive) {
              p.owner.mana = Math.min(p.owner.maxMana, p.owner.mana + 45);
              p.owner.cds.Q *= 0.70;
              addFloatText(p.owner.x, p.owner.y - 24, '+45 NL · -30% CD Q', '#7ef9ff', 11.5);
            } else if (p.target.alive) {
              p.target.lbQMark = { owner: p.owner, timer: 3.5, maxTimer: 3.5, basePopDmg: p.popDmg, isMimic: p.isMimic };
            }
          }
          spawnParticles(p.x, p.y, 12, p.isMimic ? '#f472b6' : '#c084fc', 135, 0.30, 3.2);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lbE') {
        let hitFirst = null;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) { hitFirst = e; break; }
        }
        if (hitFirst) {
          detonateLbSigil(p.owner, hitFirst);
          if (hitFirst.alive) {
            dealDamage(p.owner, hitFirst, p.dmg, 'magic', false, false);
            if (hitFirst.alive) {
              state.lbChains.push({
                owner: p.owner, target: hitFirst,
                timer: 1.5, maxTimer: 1.5,
                breakRange: 385, rootDur: 1.5,
                tetherDmg: p.tetherDmg, isMimic: p.isMimic
              });
            }
          }
          spawnParticles(hitFirst.x, hitFirst.y - 12, 12, p.isMimic ? '#f472b6' : '#c084fc', 135, 0.30, 3.2);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'vayneE') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 14) {
          dealDamage(p.owner, p.target, p.raw, 'phys', false, false);
          if (p.target.alive) applyVayneSilverBolt(p.owner, p.target);
          if (p.target.alive && !p.target.isTurret) {
            if (p.target.isNeutral && p.target.boss) {
              addFloatText(p.target.x, p.target.y - 22, 'MIỄN ĐẨY LÙI!', '#fde047', 13.5);
            } else if (p.target.isChamp && p.target.id === 'olaf' && p.target.rBuffTimer > 0) {
              addFloatText(p.target.x, p.target.y - 22, 'MIỄN NHIỄM!', '#fde047', 14);
            } else {
              if (p.target.isChamp) clearInterruptibleStates(p.target);
              p.target.condemnSlide = {
                attacker: p.owner,
                nx: Math.cos(p.dir),
                ny: Math.sin(p.dir),
                distLeft: 195,
                speed: 920
              };
            }
          }
          spawnParticles(p.x, p.y, 12, '#f43f5e', 140, 0.30, 3.4);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'ezAuto') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 12) {
          if (p.target.isChamp && p.target.id === 'jax' && p.target.jaxETimer > 0) {
            triggerJaxDodge(p.target);
          } else {
            dealDamage(p.owner, p.target, p.raw, 'phys', p.isCrit, false);
            spawnParticles(p.x, p.y, 7, '#fde047', 105, 0.25, 2.8);
            detonateEssenceFlux(p.owner, p.target, false);
            if (p.target.alive && p.target.isChamp && p.target.id === 'rammus') triggerRammusThorns(p.target, p.owner);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'ezBolt') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 14) {
          dealDamage(p.owner, p.target, p.raw, 'magic', false, false);
          addEzPassive(p.owner);
          spawnParticles(p.x, p.y, 12, '#38bdf8', 130, 0.30, 3.2);
          detonateEssenceFlux(p.owner, p.target, true);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'ezQ') {
        let hitFirst = null;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (dist(p.x, p.y, e.x, e.y - 12) <= p.r + e.r) { hitFirst = e; break; }
        }
        if (hitFirst) {
          if (hitFirst.isChamp && hitFirst.id === 'jax' && hitFirst.jaxETimer > 0) {
            triggerJaxDodge(hitFirst);
          } else {
            dealDamage(p.owner, hitFirst, p.raw, 'phys', false, false);
            addEzPassive(p.owner);
            for (const ck of ['Q', 'W', 'E', 'R']) p.owner.cds[ck] = Math.max(0, p.owner.cds[ck] - 1.2);
            spawnParticles(hitFirst.x, hitFirst.y - 12, 12, '#7ef9ff', 145, 0.30, 3.4);
            detonateEssenceFlux(p.owner, hitFirst, true);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'ezW') {
        let stuck = null;
        for (const opp of getEnemyChampions(p.owner.team)) {
          if (opp && opp.alive && opp.untargetableTimer <= 0 && dist(p.x, p.y, opp.x, opp.y - 12) <= p.r + opp.r) {
            stuck = opp; break;
          }
        }
        if (!stuck && state.gameMode === '5v5') {
          for (const nm of state.neutralMonsters) {
            if (nm.alive && nm.untargetableTimer <= 0 && (nm.boss || nm.buffType) && dist(p.x, p.y, nm.x, nm.y - 12) <= p.r + nm.r) {
              stuck = nm; break;
            }
          }
        }
        if (!stuck) {
          for (const tur of getAllTurrets()) {
            if (tur && tur.alive && tur.team !== p.owner.team && dist(p.x, p.y, tur.x, tur.y - 24) <= p.r + tur.r) {
              stuck = tur; break;
            }
          }
        }
        if (stuck) {
          stuck.wFluxTimer = 4.0;
          stuck.wFluxOwner = p.owner;
          addEzPassive(p.owner);
          spawnParticles(stuck.x, stuck.y - (stuck.isTurret ? 28 : 14), 12, '#fde047', 110, 0.32, 3.4);
          addFloatText(stuck.x, stuck.y - 22, 'TINH HOA!', '#fde047', 12);
          SFX.ezFluxStick();
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'ezUlt') {
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (p.hitIds.has(e)) continue;
          if (dist(p.x, p.y, e.x, e.y - 10) <= p.r + e.r) {
            p.hitIds.add(e);
            const mult = e.isMinion ? 0.70 : 1.0;
            dealDamage(p.owner, e, p.raw * mult, 'magic', false, false);
            addEzPassive(p.owner);
            spawnParticles(e.x, e.y - 12, e.isChamp ? 22 : 8, '#fde047', 175, 0.38, 4.2);
            if (e.isChamp) detonateEssenceFlux(p.owner, e, true);
          }
        }
      } else if (p.type === 'sonicWave') {
        let hitFirst = null;
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (dist(p.x, p.y, e.x, e.y) <= p.r + e.r) { hitFirst = e; break; }
        }
        if (hitFirst) {
          dealDamage(p.owner, hitFirst, p.raw, 'phys', false, false);
          spawnParticles(hitFirst.x, hitFirst.y - 12, 14, '#7ef9ff', 145, 0.35, 3.8);
          SFX.martialHit();
          if (hitFirst.alive) {
            p.owner.qMarkTarget = hitFirst;
            p.owner.qMarkTimer = 3.0;
            if (hitFirst.isChamp) addFloatText(hitFirst.x, hitFirst.y - 22, 'SÓNG ÂM!', '#7ef9ff', 12.5);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'turretShot' || p.type === 'minionBolt') {
        const ty = p.target.isChamp ? p.target.y - 16 : (p.target.isTurret ? p.target.y - 30 : p.target.y - 8);
        if (dist(p.x, p.y, p.target.x, ty) <= p.target.r + 12) {
          if (p.type === 'minionBolt' && p.target.isChamp && p.target.id === 'jax' && p.target.jaxETimer > 0) {
            triggerJaxDodge(p.target);
          } else {
            dealDamage(p.owner, p.target, p.raw, 'phys', false, false);
            spawnParticles(p.x, p.y, p.type === 'turretShot' ? 12 : 4, p.owner.team === 'blue' ? '#38bdf8' : '#f87171', 110, 0.28, p.type === 'turretShot' ? 3.8 : 2.2);
            if (p.type === 'minionBolt' && p.target.alive && p.target.isChamp && p.target.id === 'rammus') triggerRammusThorns(p.target, p.owner);
          }
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'katDagger') {
        if (dist(p.x, p.y, p.target.x, p.target.y) <= p.r + p.target.r) {
          const first = p.target;
          dealDamage(p.owner, first, p.raw, 'magic', false, false);
          spawnParticles(first.x, first.y - 10, 10, '#f43f5e', 140, 0.3, 3.2);
          SFX.slash(false);
          const bounced = [first]; let bounces = 0;
          for (const e of getEnemyUnits(p.owner.team, false)) {
            if (bounces >= 2) break;
            if (bounced.includes(e)) continue;
            if (dist(first.x, first.y, e.x, e.y) <= 195) {
              bounced.push(e); bounces++;
              dealDamage(p.owner, e, p.raw, 'magic', false, false);
              spawnParticles(e.x, e.y - 8, 6, '#fb7185', 110, 0.25, 2.8);
            }
          }
          spawnKatDagger(p.owner, first.x, first.y, first.x + Math.cos(p.dir) * 112, first.y + Math.sin(p.dir) * 112, 0.45);
          state.projectiles.splice(i, 1); continue;
        }
      } else if (p.type === 'lotusDagger') {
        let hitOpp = null;
        for (const opp of getEnemyChampions(p.owner.team)) {
          if (opp && opp.alive && opp.untargetableTimer <= 0 && !isUnitStealthed(opp) && dist(p.x, p.y, opp.x, opp.y) <= p.r + opp.r) {
            hitOpp = opp; break;
          }
        }
        if (hitOpp) {
          const blockedByGuard = hitOpp.id === 'xinzhao' && hitOpp.rGuardTimer > 0 && dist(p.owner.x, p.owner.y, hitOpp.x, hitOpp.y) > 178;
          dealDamage(p.owner, hitOpp, p.raw, 'magic', false, false);
          if (!blockedByGuard) { hitOpp.gwTimer = Math.max(hitOpp.gwTimer, 3.0); spawnParticles(hitOpp.x, hitOpp.y - 10, 4, '#f43f5e', 110, 0.22, 2.8); }
          state.projectiles.splice(i, 1); continue;
        }
      } else {
        for (const e of getEnemyUnits(p.owner.team, false)) {
          if (p.hitIds.has(e)) continue;
          if (dist(p.x, p.y, e.x, e.y) <= p.r + e.r) {
            p.hitIds.add(e);
            const blockedByGuard = e.isChamp && e.id === 'xinzhao' && e.rGuardTimer > 0 && dist(p.owner.x, p.owner.y, e.x, e.y) > 178;
            if (p.type === 'tornado' || p.type === 'yoneQ3Wave') {
              const isYoneQ3 = p.type === 'yoneQ3Wave';
              const dealt = dealDamage(p.owner, e, p.raw, 'phys', p.isCrit, false);
              if (!blockedByGuard && dealt >= 0) {
                if (e.isChamp && e.id === 'olaf' && e.rBuffTimer > 0) addFloatText(e.x, e.y - 20, 'MIỄN NHIỄM!', '#fde047', 14);
                else {
                  if (e.isChamp) { clearInterruptibleStates(e); addFloatText(e.x, e.y - 20, 'HẤT TUNG!', isYoneQ3 ? '#93c5fd' : '#7ef9ff', 14); }
                  e.airborneTimer = isYoneQ3 ? 0.85 : 1.1;
                }
                spawnParticles(e.x, e.y, e.isChamp ? 16 : 6, isYoneQ3 ? '#bae6fd' : '#a5f3fc', 150, 0.36, 3.6);
              }
            } else if (p.type === 'rivenWindSlash') {
              const missFrac = clamp((1 - e.hp / Math.max(1, e.maxHp)) / 0.75, 0, 1);
              const windDmg = p.raw * (1 + 1.60 * missFrac);
              const dealt = dealDamage(p.owner, e, windDmg, 'phys', false, false);
              if (!blockedByGuard && dealt >= 0) {
                spawnParticles(e.x, e.y - 10, e.isChamp ? 16 : 6, '#4ade80', 155, 0.34, 3.6);
                if (e.isChamp) SFX.slash(true);
              }
            } else if (p.type === 'axe') {
              dealDamage(p.owner, e, p.raw, 'phys', false, false);
              if (!blockedByGuard) {
                if (e.isChamp) e.armorShredTimer = 4.0;
                if (!(e.isChamp && ((e.id === 'olaf' && e.rBuffTimer > 0) || (e.id === 'masteryi' && e.yiHighlanderTimer > 0)))) e.slowTimer = 1.8;
                spawnParticles(e.x, e.y, e.isChamp ? 14 : 6, '#7dd3fc', 135, 0.32, 3.2);
                if (e.isChamp) SFX.axeHit();
              }
            } else if (p.type === 'shuriken') {
              let mult = p.pierced ? 0.60 : 1.0;
              if (e.isChamp && p.castGroup.champHits > 0) mult = Math.min(mult, 0.65);
              p.pierced = true;
              dealDamage(p.owner, e, p.raw * mult, 'phys', false, false);
              if (!blockedByGuard) {
                spawnParticles(e.x, e.y, e.isChamp ? 12 : 5, '#f87171', 140, 0.3, 3.2);
                if (e.isChamp) SFX.slash(false);
              }
              if (e.isChamp) {
                p.castGroup.champHits++;
                if (p.castGroup.champHits >= 2 && !p.castGroup.energyRefunded) {
                  p.castGroup.energyRefunded = true;
                  p.owner.energy = Math.min(p.owner.maxEnergy, p.owner.energy + 35);
                  p.owner.specialStat++;
                  addFloatText(p.owner.x, p.owner.y - 22, '+35 NỘI NĂNG', '#facc15', 12);
                }
              }
            }
          }
        }
      }

      const minYBound = state.gameMode === '1v1' ? 120 : 30;
      const maxYBound = state.gameMode === '1v1' ? H - 40 : H - 30;
      const outOfBounds = p.type === 'ezUlt'
        ? (p.x < -80 || p.x > W + 80 || p.y < -80 || p.y > H + 80)
        : (p.x < 30 || p.x > W - 30 || p.y < minYBound || p.y > maxYBound);
      if (p.distLeft <= 0 || outOfBounds) {
        if (p.type === 'axe') {
          state.axesOnGround.push({ owner: p.owner, x: clamp(p.x, 84, W - 84), y: clamp(p.y, 180, H - 104), life: 8.0, rot: p.spin });
        } else if (p.type === 'katDagger' && !p.hit) {
          spawnKatDagger(p.owner, p.x, p.y, p.x, p.y, 0.35);
        } else if (p.type === 'lucianW') {
          detonateLucianW(p.owner, clamp(p.x, 40, W - 40), clamp(p.y, minYBound, maxYBound));
        } else if (p.type === 'jayceQ') {
          detonateJayceQ(p, clamp(p.x, 40, W - 40), clamp(p.y + 12, minYBound, maxYBound));
        } else if (p.type === 'shyE' && p.isDragon) {
          const ex = clamp(p.x, 40, W - 40), ey = clamp(p.y, minYBound, maxYBound);
          for (const u of getEnemyUnits(p.owner.team, false)) {
            if (!u.alive || u.untargetableTimer > 0 || p.hitIds.has(u)) continue;
            if (dist(ex, ey, u.x, u.y) <= 105 + u.r * 0.4) {
              p.hitIds.add(u);
              dealDamage(p.owner, u, p.dmg * 1.15, 'magic', false, false);
              if (u.alive && !(u.isChamp && ((u.id === 'olaf' && u.rBuffTimer > 0) || (u.id === 'masteryi' && u.yiHighlanderTimer > 0)))) {
                u.slowTimer = Math.max(u.slowTimer, 1.5);
              }
            }
          }
          state.shyvanaFires.push({ owner: p.owner, x: ex, y: ey, r: 88, life: 3.5, maxLife: 3.5, tickAcc: 0.25 });
          state.slashFx.push({ type: 'shyEBoom', x: ex, y: ey, radius: 105, isDragon: true, life: 0.34, maxLife: 0.34 });
          spawnParticles(ex, ey - 10, 22, '#f97316', 170, 0.36, 4.0);
          SFX.shyEHit();
        }
        state.projectiles.splice(i, 1);
      }
      } finally {
        feedbackScopeStack.pop();
      }
    }

    for (let i = state.axesOnGround.length - 1; i >= 0; i--) {
      const a = state.axesOnGround[i]; a.life -= dt;
      if (a.owner.alive && dist(a.owner.x, a.owner.y, a.x, a.y) <= 44) {
        a.owner.cds.Q = Math.max(0.4, a.owner.cds.Q - 4.5);
        a.owner.specialStat++;
        withFeedback(isPlayerRelated(a.owner), () => SFX.axePickup());
        spawnParticles(a.x, a.y, 12, '#7dd3fc', 100, 0.32, 3.5);
        addFloatText(a.owner.x, a.owner.y - 16, 'NHẶT RÌU (-4.5s Q)', '#7dd3fc', 12);
        state.axesOnGround.splice(i, 1);
      } else if (a.life <= 0) state.axesOnGround.splice(i, 1);
    }
    syncOlafAxeState();

    for (const tur of getAllTurrets()) updateTurret(tur, dt);
    withFeedback(false, () => {
      updateJungleMonsters(dt);
      updateMinions(dt);
    });
    updateAI(dt);
    for (const ch of getAllChampions()) updateChampion(ch, dt);

    for (let i = state.slashFx.length - 1; i >= 0; i--) { state.slashFx[i].life -= dt; if (state.slashFx[i].life <= 0) state.slashFx.splice(i, 1); }
    for (let i = state.particles.length - 1; i >= 0; i--) { const p = state.particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; if (p.life <= 0) state.particles.splice(i, 1); }
    for (let i = state.floatTexts.length - 1; i >= 0; i--) { const f = state.floatTexts[i]; f.life -= dt; f.y += f.vy * dt; f.vy *= 0.92; if (f.life <= 0) state.floatTexts.splice(i, 1); }
    for (let i = state.clickMarkers.length - 1; i >= 0; i--) { state.clickMarkers[i].life -= dt; if (state.clickMarkers[i].life <= 0) state.clickMarkers.splice(i, 1); }
    if (state.attackRangeFlash > 0) state.attackRangeFlash = Math.max(0, state.attackRangeFlash - rawDt);

    updateAmbientWeather(rawDt);
  }

  // =========================================================================
  // 12. RENDERING (TURRETS, MINIONS, FLAGS, CATACLYSM, 22 CHAMPIONS & VFX)
  // =========================================================================
  function getChampScale(ch) {
    const def = CHAMPIONS[ch.id];
    let sc = (def && def.getScale) ? def.getScale(ch) : 1.0;
    const opp = getOpponent(ch);
    for (const d of CHAMP_TARGET_SCALERS) sc *= d.getTargetScale(ch, opp);
    return sc;
  }

  function drawMeleeSlash(ctx, s, strokeStyle, lineWidth, radSlash) {
    ctx.translate(s.x, s.y - 16);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.arc(0, 0, radSlash, s.angle - 0.85, s.angle + 0.85);
    ctx.stroke();
  }

  function drawWard(c, w) {
    c.save(); c.translate(w.x, w.y);
    const alpha = clamp(w.life / 0.8, 0, 1);
    c.globalAlpha = alpha;
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(0, 4, 11, 5.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(253, 224, 71, 0.55)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, 2, 16, 8, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#92400e'; c.lineWidth = 3.2;
    c.beginPath(); c.moveTo(0, 3); c.lineTo(0, -16); c.stroke();
    c.shadowColor = '#fde047'; c.shadowBlur = 10;
    c.fillStyle = '#fde047';
    c.beginPath(); c.ellipse(0, -18, 7, 4.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#065f46';
    c.beginPath(); c.arc(0, -18, 2.3, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0; c.restore();
  }

  function drawTurret(c, tur) {
    c.save(); c.translate(tur.x, tur.y);
    const isBlue = tur.team === 'blue';
    const crystalCol = isBlue ? '#38bdf8' : '#ef4444';
    const crystalGlow = isBlue ? '#0ea5e9' : '#dc2626';

    if (!tur.alive) {
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 36, 18, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#475569'; c.strokeStyle = '#1a2428'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-28, 6); c.lineTo(-16, -12); c.lineTo(4, -6); c.lineTo(18, -14); c.lineTo(28, 8); c.closePath(); c.fill(); c.stroke();
      c.restore(); return;
    }

    // Soft cast shadow & carved octagonal stone plinth
    c.fillStyle = 'rgba(8, 14, 18, 0.50)'; c.beginPath(); c.ellipse(2, 9, 36, 18, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = isBlue ? '#536572' : '#585c66';
    c.strokeStyle = '#182126'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(0, 4, 31, 15.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();

    c.fillStyle = isBlue ? '#708493' : '#737782';
    c.beginPath(); c.ellipse(0, 1, 25, 12.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = isBlue ? 'rgba(56, 189, 248, 0.72)' : 'rgba(248, 113, 113, 0.72)';
    c.lineWidth = 1.8; c.stroke();

    // Fluted carved stone obelisk shaft
    const bodyG = c.createLinearGradient(-22, -58, 22, 4);
    bodyG.addColorStop(0, tur.hurtFlash > 0 ? '#ffffff' : '#9fb0ba');
    bodyG.addColorStop(0.45, tur.hurtFlash > 0 ? '#e2e8f0' : '#71808b');
    bodyG.addColorStop(1, '#39464f');
    c.fillStyle = bodyG;
    c.beginPath(); c.moveTo(-21, 3); c.lineTo(-15, -56); c.lineTo(15, -56); c.lineTo(21, 3); c.closePath(); c.fill();
    c.strokeStyle = '#182126'; c.lineWidth = 2; c.stroke();

    // Gilded bronze trim bands & recessed core crest
    c.fillStyle = '#c8aa6e';
    c.fillRect(-19, -18, 38, 4.5);
    c.fillRect(-17, -57, 34, 6);
    c.strokeStyle = '#47361a'; c.lineWidth = 1;
    c.strokeRect(-17, -57, 34, 6);

    c.fillStyle = isBlue ? '#0284c7' : '#b91c1c';
    c.beginPath(); c.moveTo(-8.5, -47); c.lineTo(8.5, -47); c.lineTo(8.5, -22); c.lineTo(0, -14); c.lineTo(-8.5, -22); c.closePath(); c.fill();
    c.strokeStyle = '#182126'; c.lineWidth = 1.2; c.stroke();

    // Stone crown cradle prongs
    c.strokeStyle = '#c8aa6e'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-14, -56); c.lineTo(-10, -68);
    c.moveTo(14, -56); c.lineTo(10, -68);
    c.stroke();

    const hpPct = tur.hp / tur.maxHp;
    if (hpPct < 0.66) { c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -40); c.lineTo(-4, -28); c.lineTo(-10, -16); c.stroke(); }
    if (hpPct < 0.33) { c.strokeStyle = '#ef4444'; c.lineWidth = 2; c.beginPath(); c.moveTo(10, -45); c.lineTo(3, -30); c.lineTo(12, -12); c.stroke(); }

    const bob = Math.sin(performance.now() * 0.005) * 3.5;
    c.save(); c.translate(0, -70 + bob);
    c.shadowColor = crystalGlow; c.shadowBlur = 16; c.fillStyle = crystalCol;
    c.beginPath(); c.moveTo(0, -16); c.lineTo(11, 0); c.lineTo(0, 16); c.lineTo(-11, 0); c.closePath(); c.fill();
    c.strokeStyle = '#172229'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -11); c.lineTo(-5.5, 0); c.lineTo(0, 7); c.closePath(); c.fill();
    c.shadowBlur = 0; c.restore();

    if (tur.backdoor) {
      c.strokeStyle = 'rgba(203, 213, 225, 0.55)'; c.lineWidth = 2; c.setLineDash([5, 4]);
      c.beginPath(); c.arc(0, -34, 34, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    }

    for (const def of CHAMP_TURRET_MARKS) def.drawTurretMarks(c, tur, champApi);

    const bw = 96, bh = 10, by = -104;
    c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(-bw / 2 - 2, by - 2, bw + 4, bh + 4);
    c.fillStyle = isBlue ? '#38bdf8' : '#ef4444'; c.fillRect(-bw / 2, by, bw * hpPct, bh);
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 1;
    for (let k = 1; k < 4; k++) { const tx = -bw / 2 + (bw / 4) * k; c.beginPath(); c.moveTo(tx, by); c.lineTo(tx, by + bh); c.stroke(); }
    c.font = 'bold 10px "Segoe UI", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
    c.fillText(`${Math.ceil(tur.hp)} / ${tur.maxHp}`, 0, by - 5);
    if (tur.backdoor) { c.font = 'bold 9px "Segoe UI", sans-serif'; c.fillStyle = '#cbd5e1'; c.fillText('GIÁP CHỐNG LÉN (-66% ST)', 0, by - 16); }
    c.restore();
  }

  function drawMinion(c, m) {
    c.save(); c.translate(m.x, m.y);
    const isBlue = m.team === 'blue';
    const mainCol = isBlue ? '#2563eb' : '#dc2626';
    const trimCol = isBlue ? '#93c5fd' : '#fca5a5';

    c.fillStyle = 'rgba(0,0,0,0.38)'; c.beginPath(); c.ellipse(0, 4, 11, 5.5, 0, 0, Math.PI * 2); c.fill();
    for (const def of CHAMP_MINION_MARKS) def.drawMinionMarks(c, m, champApi);

    c.translate(0, -m.airborneZ);
    const bob = Math.sin(m.walkCycle) * 1.8;
    const flip = Math.cos(m.facing) < 0 ? -1 : 1;
    c.scale(flip, 1);

    if (m.kind === 'melee') {
      c.fillStyle = m.hurtFlash > 0 ? '#ffffff' : mainCol;
      c.beginPath(); c.moveTo(-9, 2); c.lineTo(-7, -18 + bob); c.lineTo(7, -18 + bob); c.lineTo(9, 2); c.closePath(); c.fill();
      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(0, -18 + bob, 6.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fde047'; c.fillRect(1, -19 + bob, 2.2, 2.2); c.fillRect(4, -19 + bob, 2.2, 2.2);
      c.fillStyle = trimCol; c.fillRect(6, -14 + bob, 5, 11);
      const sw = m.aaAnim > 0 ? 0.9 : 0;
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-6, -10 + bob); c.lineTo(8 + sw * 8, -16 - sw * 6 + bob); c.stroke();
    } else {
      c.fillStyle = m.hurtFlash > 0 ? '#ffffff' : mainCol;
      c.beginPath(); c.moveTo(-8, 2); c.lineTo(-5, -16 + bob); c.lineTo(5, -16 + bob); c.lineTo(8, 2); c.closePath(); c.fill();
      c.fillStyle = isBlue ? '#1d4ed8' : '#991b1b';
      c.beginPath(); c.moveTo(-8, -14 + bob); c.lineTo(-3, -27 + bob); c.lineTo(8, -14 + bob); c.closePath(); c.fill();
      c.fillStyle = '#fde047'; c.fillRect(2, -17 + bob, 2, 2);
      c.strokeStyle = '#78350f'; c.lineWidth = 2; c.beginPath(); c.moveTo(7, 2); c.lineTo(9, -20 + bob); c.stroke();
      c.fillStyle = trimCol; c.beginPath(); c.arc(9, -21 + bob, 3.2, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    if (m.stunTimer > 0) {
      const t = performance.now() * 0.01;
      c.save(); c.fillStyle = '#fde047';
      for (let k = 0; k < 3; k++) {
        const a = t + (k * Math.PI * 2) / 3;
        c.beginPath(); c.arc(m.x + Math.cos(a) * 10, m.y - 36 + Math.sin(a) * 4, 2.2, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }

    const bw = 28, bh = 3.5;
    const bx = m.x - bw / 2, by = m.y - 31 - m.airborneZ;
    c.fillStyle = 'rgba(0,0,0,0.75)'; c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    c.fillStyle = isBlue ? '#38bdf8' : '#ef4444'; c.fillRect(bx, by, bw * clamp(m.hp / m.maxHp, 0, 1), bh);
  }

  function drawCommonGroundRings(c, ch) {
    const opp = getOpponent(ch);
    for (const r of CHAMP_RINGS_S1) r.draw(c, ch, opp, champApi);
    if (ch.exhaustTimer > 0) {
      c.strokeStyle = 'rgba(245, 158, 11, 0.85)'; c.lineWidth = 2.4; c.setLineDash([5, 4]);
      c.beginPath(); c.ellipse(0, 5, 30, 14, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    }
    for (const r of CHAMP_RINGS_S2) r.draw(c, ch, opp, champApi);
    if (ch.tauntTimer > 0) {
      const pulse = 31 + Math.sin(performance.now() * 0.018) * 3;
      c.strokeStyle = 'rgba(249, 115, 22, 0.92)'; c.lineWidth = 2.6;
      c.beginPath(); c.ellipse(0, 4, pulse, pulse * 0.48, 0, 0, Math.PI * 2); c.stroke();
    }
    if (ch.rootTimer > 0) {
      c.strokeStyle = 'rgba(232, 121, 249, 0.95)'; c.lineWidth = 2.8;
      c.beginPath(); c.ellipse(0, 5, 29, 14, 0, 0, Math.PI * 2); c.stroke();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + 0.4;
        c.beginPath(); c.moveTo(Math.cos(a) * 20, 5 + Math.sin(a) * 9); c.lineTo(Math.cos(a) * 34, 5 + Math.sin(a) * 16); c.stroke();
      }
    }
    for (const r of CHAMP_RINGS_S3) r.draw(c, ch, opp, champApi);
    if (ch.fearTimer > 0) {
      const pulse = 32 + Math.sin(performance.now() * 0.024) * 3.5;
      c.strokeStyle = 'rgba(249, 115, 22, 0.95)'; c.lineWidth = 2.8;
      c.setLineDash([5, 3]);
      c.beginPath(); c.ellipse(0, 4, pulse, pulse * 0.48, 0, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
    }
    if (ch.silenceTimer > 0) {
      c.strokeStyle = 'rgba(126, 249, 255, 0.9)'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(0, 5, 27, 12, 0, 0, Math.PI * 2); c.stroke();
    }
    if (ch.recall) {
      const prog = clamp(1 - ch.recall.timer / ch.recall.maxTimer, 0, 1);
      const t = performance.now() * 0.004;
      c.save();
      // Rising vertical cyan arcane light beam
      const beamG = c.createLinearGradient(0, -110 * (0.4 + prog * 0.6), 0, 12);
      beamG.addColorStop(0, 'rgba(56, 189, 248, 0)');
      beamG.addColorStop(0.65, `rgba(56, 189, 248, ${(0.20 + prog * 0.25).toFixed(3)})`);
      beamG.addColorStop(1, `rgba(186, 230, 253, ${(0.35 + prog * 0.30).toFixed(3)})`);
      c.fillStyle = beamG;
      c.fillRect(-22, -110 * (0.4 + prog * 0.6), 44, 118 * (0.4 + prog * 0.6));
      // Spinning outer cyan rune ring
      c.strokeStyle = 'rgba(56, 189, 248, 0.92)';
      c.lineWidth = 2.6;
      c.setLineDash([8, 5]);
      c.lineDashOffset = -t * 14;
      c.beginPath(); c.ellipse(0, 4, 34, 16, 0, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      // Golden progress arc filling up to full recall
      c.strokeStyle = '#fde047';
      c.lineWidth = 3.0;
      c.beginPath();
      c.ellipse(0, 4, 28, 13, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
      c.stroke();
      c.restore();
    }
    for (const r of CHAMP_RINGS_S4) r.draw(c, ch, opp, champApi);
    if (ch === getPlayer() && (ch.standAttack || ch.attackMove || state.attackRangeFlash > 0)) {
      const standRad = getEffectiveAttackRange(ch);
      const aAlpha = Math.max(ch.attackMove ? 0.28 : 0, 0.56 * clamp(state.attackRangeFlash / 0.65, 0, 1));
      const alpha = Math.max(ch.standAttack ? 0.38 : 0, aAlpha);
      c.save();
      c.strokeStyle = aAlpha > 0
        ? `rgba(248, 113, 113, ${alpha.toFixed(3)})`
        : `rgba(251, 191, 36, ${alpha.toFixed(3)})`;
      c.lineWidth = aAlpha > 0.28 ? 2.0 : 1.6;
      c.setLineDash([7, 6]);
      c.beginPath(); c.arc(0, 0, standRad, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      c.restore();
    }
  }

  function drawOverheadBar(c, ch) {
    if (!ch || !ch.alive || ch.untargetableTimer > 0) return;
    if (ch.team !== getLocalTeam() && isUnitStealthed(ch)) return;
    if (state.gameMode === '5v5' && !isNearCamera(ch.x, ch.y, 120)) return;
    const sc = getChampScale(ch);
    const x = ch.x, y = ch.y - 68 * sc - ch.airborneZ;
    const bw = 78, bh = 8;
    const isMe = ch === getPlayer();
    c.save();
    if (ch.team === getLocalTeam() && ch.brushHidden) c.globalAlpha = isMe ? 0.78 : 0.65;
    let displayName = ch.name;
    if (state.gameMode === '5v5' && window.GameAI5v5 && ch.role) {
      const rl = window.GameAI5v5.ROLE_LABELS[ch.role];
      if (rl) displayName = `[${rl.short}] ${ch.name}`;
    }
    c.font = 'bold 12px "Segoe UI", sans-serif'; c.textAlign = 'center';
    c.fillStyle = '#000'; c.fillText(displayName, x + 1, y - 6);
    c.fillStyle = isMe ? '#fde047' : '#f8fafc'; c.fillText(displayName, x, y - 7);

    if (ch.stunTimer > 0) {
      const t = performance.now() * 0.011;
      c.fillStyle = '#fde047'; c.shadowColor = '#f59e0b'; c.shadowBlur = 8;
      for (let k = 0; k < 3; k++) {
        const a = t + (k * Math.PI * 2) / 3;
        c.beginPath(); c.arc(x + Math.cos(a) * 18, y - 30 + Math.sin(a) * 6, 3.2, 0, Math.PI * 2); c.fill();
      }
      c.shadowBlur = 0;
    }

    const opp = getOpponent(ch);
    let ohStatus = null;
    const considerStatus = (cand) => {
      if (cand && (!ohStatus || cand.priority < ohStatus.priority)) ohStatus = cand;
    };
    if (ch.stunTimer > 0) considerStatus({ priority: 20, text: `CHOÁNG (${ch.stunTimer.toFixed(1)}s)`, color: '#fde047' });
    if (ch.exhaustTimer > 0) considerStatus({ priority: 30, text: `KIỆT SỨC (${ch.exhaustTimer.toFixed(1)}s)`, color: '#fbbf24' });
    if (ch.tauntTimer > 0) considerStatus({ priority: 160, text: `BỊ KHIÊU KHÍCH (${ch.tauntTimer.toFixed(1)}s)`, color: '#fb923c' });
    if (ch.rootTimer > 0) considerStatus({ priority: 170, text: `BỊ TRÓI CHÂN (${ch.rootTimer.toFixed(1)}s)`, color: '#e879f9' });
    if (ch.airborneTimer > 0) considerStatus({ priority: 230, text: 'HẤT TUNG', color: '#7ef9ff' });
    if (ch.gwTimer > 0) considerStatus({ priority: 260, text: 'VẾT THƯƠNG SÂU', color: '#f43f5e' });
    if (ch.igniteTimer > 0) considerStatus({ priority: 270, text: 'THIÊU ĐỐT', color: '#fb923c' });
    if (ch.redBurnTimer > 0) considerStatus({ priority: 275, text: 'THIÊU ĐỐT (BÙA ĐỎ)', color: '#f87171' });
    if (ch.fearTimer > 0) considerStatus({ priority: 280, text: `HOẢNG SỢ (${ch.fearTimer.toFixed(1)}s)`, color: '#f97316' });
    if (ch.brushHidden) considerStatus({ priority: 155, text: 'TÀNG HÌNH · BỤI CỎ', color: '#6ee7b7' });
    if (ch.recall) considerStatus({ priority: 145, text: `BIẾN VỀ (${ch.recall.timer.toFixed(1)}s)`, color: '#38bdf8' });
    if (ch.inFountain && (ch.hp < ch.maxHp || (ch.maxMana > 0 && ch.mana < ch.maxMana))) {
      considerStatus({ priority: 310, text: 'TẾ ĐÀN · HỒI PHỤC', color: '#34d399' });
    }
    if (ch.silenceTimer > 0) considerStatus({ priority: 290, text: `CÂM LẶNG (${ch.silenceTimer.toFixed(1)}s)`, color: '#7ef9ff' });
    if (!state.aiEnabled && !isPvPMode() && ch === getEnemy()) considerStatus({ priority: 999, text: 'AI: TẮT', color: '#94a3b8' });
    for (const def of CHAMP_OVERHEAD_STATUS) {
      considerStatus(def.getOverheadStatus(ch, opp, champApi));
    }
    if (ohStatus) {
      if (ohStatus.drawExtra) ohStatus.drawExtra(c, x, y);
      c.font = 'bold 10px "Segoe UI", sans-serif';
      c.fillStyle = ohStatus.color;
      c.fillText(ohStatus.text, x, y - 20);
    }
    if (ch.recall) {
      const rProg = clamp(1 - ch.recall.timer / ch.recall.maxTimer, 0, 1);
      const rbw = 70, rbh = 4.5, rbx = x - rbw / 2, rby = y - 38;
      c.fillStyle = 'rgba(6, 14, 26, 0.85)';
      c.fillRect(rbx - 1, rby - 1, rbw + 2, rbh + 2);
      c.fillStyle = '#38bdf8';
      c.fillRect(rbx, rby, rbw * rProg, rbh);
    }

    const bx = x - bw / 2 - 11, by = y + 4;
    c.fillStyle = '#091428';
    c.strokeStyle = ch.team === 'blue' ? '#38bdf8' : '#ef4444';
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(bx, by, 10, 0, Math.PI * 2); c.fill(); c.stroke();

    const xpFrac = ch.level >= MAX_LEVEL ? 1 : clamp(ch.xp / xpToNext(ch.level), 0, 1);
    if (xpFrac > 0) {
      c.strokeStyle = '#c084fc'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(bx, by, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * xpFrac); c.stroke();
    }
    c.fillStyle = '#fde047';
    c.font = `800 ${ch.level >= 10 ? 9 : 10}px sans-serif`;
    c.fillText(String(ch.level), bx, by + 3.5);

    c.fillStyle = '#0b1017'; c.fillRect(x - bw / 2 - 1, y - 1, bw + 2, bh + 6);

    const hpPct = clamp(ch.hp / ch.maxHp, 0, 1);
    const shPct = clamp(ch.shield / ch.maxHp, 0, 1 - hpPct);
    c.fillStyle = ch === getPlayer() ? '#22c55e' : (ch.team === getLocalTeam() ? '#38bdf8' : '#dc2626');
    c.fillRect(x - bw / 2, y, bw * hpPct, bh);
    if (shPct > 0) { c.fillStyle = '#e2e8f0'; c.fillRect(x - bw / 2 + bw * hpPct, y, bw * shPct, bh); }

    const ticks = Math.min(10, Math.max(4, Math.floor(ch.maxHp / 250)));
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1;
    for (let t = 1; t < ticks; t++) {
      const tx = x - bw / 2 + (bw / ticks) * t;
      c.beginPath(); c.moveTo(tx, y); c.lineTo(tx, y + bh); c.stroke();
    }

    const resDef = CHAMPIONS[ch.id];
    const resInfo = (resDef && resDef.getResourceBar) ? resDef.getResourceBar(ch, hpPct, champApi) : null;
    const resPct = resInfo ? resInfo.pct : (ch.mana / ch.maxMana);
    const resCol = resInfo ? resInfo.color : '#3b82f6';
    c.fillStyle = resCol; c.fillRect(x - bw / 2, y + bh + 1, bw * resPct, 3);
    c.restore();
  }

  function updateCamera() {
    if (state.gameMode === '1v1') { camera.x = 0; camera.y = 0; }
    else {
      const player = getPlayer();
      if (player) {
        const targetX = clamp(player.x - VIEW_W / 2, 0, W - VIEW_W);
        const targetY = clamp(player.y - VIEW_H / 2, 0, H - VIEW_H);
        camera.x = lerp(camera.x, targetX, 0.16);
        camera.y = lerp(camera.y, targetY, 0.16);
      }
    }
    if (state.mouse.inCanvas) {
      state.mouse.x = camera.x + state.mouse.vx;
      state.mouse.y = camera.y + state.mouse.vy;
    }
  }

  function renderGame() {
    updateCamera();
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * state.shakeMag * 2, (Math.random() - 0.5) * state.shakeMag * 2);
    }
    ctx.translate(-camera.x, -camera.y);

    if (state.gameMode === '1v1') {
      ctx.drawImage(bgCanvas, 0, 0);
    } else {
      // Blit visible 1:1 native-resolution map tiles with bleed overlap (zero seams)
      const maxTileIdx = Math.ceil(W / TILE_WORLD) - 1;
      const tx0 = clamp(Math.floor(camera.x / TILE_WORLD), 0, maxTileIdx);
      const ty0 = clamp(Math.floor(camera.y / TILE_WORLD), 0, maxTileIdx);
      const tx1 = clamp(Math.floor((camera.x + VIEW_W) / TILE_WORLD), 0, maxTileIdx);
      const ty1 = clamp(Math.floor((camera.y + VIEW_H) / TILE_WORLD), 0, maxTileIdx);
      for (let ty = ty0; ty <= ty1; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          const tile = getMapTile(tx, ty);
          ctx.drawImage(
            tile,
            TILE_BLEED - 0.5, TILE_BLEED - 0.5, TILE_WORLD + 1, TILE_WORLD + 1,
            tx * TILE_WORLD - 0.5, ty * TILE_WORLD - 0.5, TILE_WORLD + 1, TILE_WORLD + 1
          );
        }
      }

      if (mapRenderer) {
        mapRenderer.renderAnimated(
          ctx,
          camera.x / WORLD_SCALE,
          camera.y / WORLD_SCALE,
          VIEW_W / WORLD_SCALE,
          VIEW_H / WORLD_SCALE,
          WORLD_SCALE,
          performance.now() * 0.001
        );
      }
    }

    for (const rp of state.ripples) {
      const a = (rp.life / rp.maxLife) * 0.45;
      ctx.strokeStyle = `rgba(210, 236, 250, ${a})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    }

    const pl = getPlayer();
    for (const tur of getAllTurrets()) {
      if (!tur || !tur.alive) continue;
      const isEnemyTur = tur.team !== (pl ? pl.team : 'blue');
      const dPl = pl && pl.alive ? dist(pl.x, pl.y, tur.x, tur.y) : 9999;
      const targetingPlayer = tur.target === pl;
      const showRing = (isEnemyTur && dPl < tur.range + 115) || (!isEnemyTur && dPl < tur.range + 50);
      if (showRing) {
        ctx.save();
        ctx.strokeStyle = targetingPlayer
          ? 'rgba(239, 68, 68, 0.85)'
          : (isEnemyTur ? (tur.backdoor ? 'rgba(248, 113, 113, 0.50)' : 'rgba(250, 204, 21, 0.45)') : 'rgba(56, 189, 248, 0.28)');
        ctx.lineWidth = targetingPlayer ? 2.8 : 1.8;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(tur.x, tur.y, tur.range, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    for (const gfx of CHAMP_GROUND_FX_PRE) gfx.draw(ctx, champApi);

    for (const m of state.clickMarkers) {
      const p = 1 - m.life / m.maxLife;
      ctx.strokeStyle = m.stand ? `rgba(251,191,36,${1 - p})` : (m.attack ? `rgba(239,68,68,${1 - p})` : `rgba(74,222,128,${1 - p})`);
      ctx.lineWidth = m.stand ? 2.4 : 2;
      ctx.beginPath(); ctx.ellipse(m.x, m.y, 6 + p * 18, (6 + p * 18) * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    }

    for (const gfx of CHAMP_GROUND_FX_POST) gfx.draw(ctx, champApi);

    const nowSec = performance.now() * 0.001;
    if (state.gameMode === '5v5' && window.GameJungle) {
      window.GameJungle.draw(ctx, state.jungleCampRespawns, state.matchTime);
    }

    const renderList = getAllTurrets()
      .map(tur => ({ y: tur.y + 4, draw: () => drawTurret(ctx, tur) }));
    if (state.gameMode === '1v1') renderList.push({ y: BENCH_OBB.y + 8, draw: () => drawWoodenBench(ctx) });
    for (const def of CHAMP_COLLECTORS) def.collectRenderItems(renderList, ctx, champApi);
    for (const wd of state.wards) renderList.push({ y: wd.y - 1, draw: () => drawWard(ctx, wd) });
    for (const m of state.minions) if (m.alive) renderList.push({ y: m.y, draw: () => drawMinion(ctx, m) });
    if (state.gameMode === '5v5' && window.GameNeutralMonsters) {
      for (const nm of state.neutralMonsters) {
        if (!nm.alive) continue;
        renderList.push({
          y: nm.y,
          draw: () => window.GameNeutralMonsters.draw(ctx, nm, nowSec)
        });
      }
    }
    const localTeamNow = getLocalTeam();
    for (const ch of getAllChampions()) {
      if (ch && ch.alive) {
        if (ch.team !== localTeamNow && isUnitStealthed(ch)) continue;
        if (state.gameMode === '5v5' && !isNearCamera(ch.x, ch.y, 160)) continue;
        const isMe = ch === getPlayer();
        const allyBushStealth = !!(ch.team === localTeamNow && ch.brushHidden);
        renderList.push({
          y: ch.y,
          draw: () => {
            if (isMe && state.gameMode === '5v5') {
              ctx.save();
              ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
              ctx.lineWidth = 2.0;
              ctx.beginPath();
              ctx.ellipse(ch.x, ch.y + 5, 29, 12.5, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
            if (ch.dragonBuffTimer > 0 || ch.roshanBuffTimer > 0 || ch.blueBuffTimer > 0 || ch.redBuffTimer > 0) {
              ctx.save();
              if (ch.dragonBuffTimer > 0 || ch.roshanBuffTimer > 0) {
                const pulse = 0.28 + 0.14 * Math.sin(nowSec * 3.8);
                ctx.strokeStyle = ch.roshanBuffTimer > 0
                  ? `rgba(250, 204, 21, ${pulse.toFixed(3)})`
                  : `rgba(251, 146, 60, ${pulse.toFixed(3)})`;
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.ellipse(ch.x, ch.y + 5, 28, 12, 0, 0, Math.PI * 2);
                ctx.stroke();
              }
              if (ch.blueBuffTimer > 0) {
                const bp = 0.50 + 0.24 * Math.sin(nowSec * 4.4);
                ctx.strokeStyle = `rgba(56, 189, 248, ${bp.toFixed(3)})`;
                ctx.lineWidth = 2.6;
                ctx.setLineDash([12, 6]);
                ctx.lineDashOffset = -nowSec * 28;
                ctx.beginPath();
                ctx.ellipse(ch.x, ch.y + 5, 25, 10.5, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
              }
              if (ch.redBuffTimer > 0) {
                const rp = 0.50 + 0.24 * Math.sin(nowSec * 4.8 + 1.0);
                ctx.strokeStyle = `rgba(239, 68, 68, ${rp.toFixed(3)})`;
                ctx.lineWidth = 2.6;
                ctx.setLineDash([12, 6]);
                ctx.lineDashOffset = nowSec * 28;
                ctx.beginPath();
                ctx.ellipse(ch.x, ch.y + 5, 31, 13, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
              }
              ctx.restore();
            }
            if (allyBushStealth) {
              ctx.save();
              if (isMe) {
                const mp = 0.28 + 0.14 * Math.sin(nowSec * 4.2);
                ctx.strokeStyle = `rgba(110, 231, 183, ${mp.toFixed(3)})`;
                ctx.fillStyle = `rgba(16, 185, 129, ${(mp * 0.35).toFixed(3)})`;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.ellipse(ch.x, ch.y + 5, 24, 10.5, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              }
              ctx.globalAlpha = isMe ? 0.46 : 0.55;
              (CHAMPIONS[ch.id] || CHAMPIONS.katarina).draw(ctx, ch, champApi);
              ctx.restore();
              if (window.GameJungle && window.GameJungle.drawBushOverlay) {
                window.GameJungle.drawBushOverlay(ctx, ch, nowSec);
              }
            } else {
              (CHAMPIONS[ch.id] || CHAMPIONS.katarina).draw(ctx, ch, champApi);
            }
          }
        });
      }
    }
    for (const p of state.projectiles) {
      renderList.push({
        y: p.y + (p.type === 'turretShot' ? 60 : (CHAMP_PROJ_Y_OFFSET[p.type] || 0)),
        draw: () => {
          ctx.save(); ctx.translate(p.x, p.y);
          if (p.type === 'pluginAuto') {
            if (p.renderType && CHAMP_PROJECTILES[p.renderType]) {
              CHAMP_PROJECTILES[p.renderType](ctx, p, champApi);
            } else {
              const col = p.color || '#60a5fa';
              ctx.shadowColor = col; ctx.shadowBlur = 10;
              ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-1, -1, 2.4, 0, Math.PI * 2); ctx.fill();
              ctx.shadowBlur = 0;
            }
          } else if (CHAMP_PROJECTILES[p.type]) {
            CHAMP_PROJECTILES[p.type](ctx, p, champApi);
          } else if (p.type === 'turretShot') {
            const col = p.owner.team === 'blue' ? '#38bdf8' : '#ef4444';
            ctx.shadowColor = col; ctx.shadowBlur = 18;
            ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
          } else if (p.type === 'minionBolt') {
            ctx.fillStyle = p.owner.team === 'blue' ? '#7dd3fc' : '#fca5a5';
            ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      });
    }

    renderList.sort((a, b) => a.y - b.y);
    for (const item of renderList) item.draw();

    for (const tur of getAllTurrets()) {
      if (!tur || !tur.alive || !tur.target || !tur.target.alive) continue;
      const isChampTarget = tur.target.isChamp;
      ctx.save();
      ctx.strokeStyle = isChampTarget ? 'rgba(239, 68, 68, 0.85)' : (tur.team === 'blue' ? 'rgba(56, 189, 248, 0.42)' : 'rgba(248, 113, 113, 0.42)');
      ctx.lineWidth = isChampTarget ? 2.6 : 1.4;
      ctx.beginPath(); ctx.moveTo(tur.x, tur.y - 68); ctx.lineTo(tur.target.x, tur.target.y - (isChampTarget ? 22 : 10)); ctx.stroke();
      ctx.restore();
    }

    for (const s of state.slashFx) {
      const a = s.life / s.maxLife;
      ctx.save();
      if (CHAMP_SLASH_FX[s.type]) {
        CHAMP_SLASH_FX[s.type](ctx, s, a, champApi);
      } else if (s.type === 'neutralShot') {
        ctx.globalAlpha = a;
        if (s.style === 'lightning') {
          const mx = (s.sx + s.ex) * 0.5 + (Math.sin(nowSec * 60 + s.sx) * 14);
          const my = (s.sy + s.ey) * 0.5 + (Math.cos(nowSec * 52 + s.sy) * 10);
          ctx.strokeStyle = s.color || '#38bdf8';
          ctx.shadowColor = s.color || '#38bdf8';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 3.2 * a + 1;
          ctx.beginPath();
          ctx.moveTo(s.sx, s.sy);
          ctx.lineTo(mx, my);
          ctx.lineTo(s.ex, s.ey);
          ctx.stroke();
          ctx.shadowBlur = 0;
        } else {
          const tProg = 1 - a;
          const px = lerp(s.sx, s.ex, tProg);
          const py = lerp(s.sy, s.ey, tProg);
          ctx.strokeStyle = s.color || '#f97316';
          ctx.lineWidth = s.style === 'fire' ? 4.5 : 2.6;
          ctx.beginPath();
          ctx.moveTo(lerp(s.sx, s.ex, Math.max(0, tProg - 0.35)), lerp(s.sy, s.ey, Math.max(0, tProg - 0.35)));
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.fillStyle = s.style === 'fire' ? '#fef08a' : '#f8fafc';
          ctx.shadowColor = s.color || '#f97316';
          ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(px, py, s.style === 'fire' ? 7 : 5, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }
      } else if (s.type === 'neutralStomp') {
        const p = 1 - a;
        const rr = 16 + p * (s.r || 135);
        ctx.strokeStyle = s.color || '#f59e0b';
        ctx.globalAlpha = a * 0.9;
        ctx.lineWidth = 5 * a + 1.5;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 4, rr, rr * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = a * 0.22;
        ctx.fillStyle = s.color || '#f59e0b';
        ctx.fill();
      } else if (s.type === 'smiteStrike') {
        const boltCol = s.isChamp ? '#38bdf8' : '#fbbf24';
        const glowCol = s.isChamp ? 'rgba(56, 189, 248, 0.35)' : 'rgba(251, 191, 36, 0.38)';
        const coreCol = s.isChamp ? '#e0f2fe' : '#fefce8';
        const topY = s.y - 195;
        const p = 1 - a;

        // Vertical outer aura column
        ctx.fillStyle = glowCol;
        ctx.globalAlpha = a * 0.85;
        ctx.fillRect(s.x - 16 * a, topY, 32 * a, 198);

        // Ground shockwave ellipse ring
        ctx.strokeStyle = boltCol;
        ctx.lineWidth = 4.2 * a + 1.0;
        ctx.globalAlpha = a * 0.92;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 4, 14 + p * 54, 8 + p * 30, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Jagged primary lightning bolt
        const zig = [
          [s.x + 8, topY],
          [s.x - 10, topY + 46],
          [s.x + 12, topY + 86],
          [s.x - 11, topY + 130],
          [s.x + 7, topY + 162],
          [s.x, s.y + 2]
        ];
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = boltCol;
        ctx.lineWidth = 9.5 * a + 2;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.moveTo(zig[0][0], zig[0][1]);
        for (let zi = 1; zi < zig.length; zi++) ctx.lineTo(zig[zi][0], zig[zi][1]);
        ctx.stroke();

        // Forked side arcs
        ctx.lineWidth = 3.2 * a + 1;
        ctx.beginPath();
        ctx.moveTo(zig[2][0], zig[2][1]);
        ctx.lineTo(zig[2][0] + 22, zig[2][1] + 26);
        ctx.lineTo(zig[2][0] + 30, zig[2][1] + 44);
        ctx.moveTo(zig[3][0], zig[3][1]);
        ctx.lineTo(zig[3][0] - 20, zig[3][1] + 22);
        ctx.stroke();

        // White-hot core bolt
        ctx.strokeStyle = coreCol;
        ctx.lineWidth = 3.6 * a + 1.0;
        ctx.beginPath();
        ctx.moveTo(zig[0][0], zig[0][1]);
        for (let zi = 1; zi < zig.length; zi++) ctx.lineTo(zig[zi][0], zig[zi][1]);
        ctx.stroke();
      } else if (s.type === 'recallBlink') {
        const p = 1 - a;
        const grad = ctx.createLinearGradient(s.x, s.y - 160, s.x, s.y + 12);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.55, `rgba(56, 189, 248, ${(0.45 * a).toFixed(3)})`);
        grad.addColorStop(1, `rgba(253, 224, 71, ${(0.55 * a).toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(s.x - 24 * a, s.y - 160, 48 * a, 172);
        ctx.strokeStyle = `rgba(125, 211, 252, ${a.toFixed(3)})`;
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 4, 18 + p * 50, 9 + p * 24, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.type === 'levelUp') {
        const grad = ctx.createLinearGradient(s.x, s.y - 130, s.x, s.y + 10);
        grad.addColorStop(0, 'rgba(253, 224, 71, 0)');
        grad.addColorStop(0.5, `rgba(253, 224, 71, ${0.42 * a})`);
        grad.addColorStop(1, `rgba(192, 132, 252, ${0.55 * a})`);
        ctx.fillStyle = grad;
        ctx.fillRect(s.x - 24 * a, s.y - 130, 48 * a, 140);
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(s.x, s.y + 4, 24 + (1 - a) * 42, 12 + (1 - a) * 20, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    for (const p of state.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (state.gameMode === '1v1') {
      ctx.strokeStyle = 'rgba(205, 224, 240, 0.28)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const r of state.rain) { ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.len * 0.24, r.y + r.len); }
      ctx.stroke();

      for (const pt of state.petals) {
        ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
        ctx.fillStyle = 'rgba(249, 182, 206, 0.85)'; ctx.beginPath(); ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      // Subtle sunlit golden dust motes & fireflies (viewport-culled)
      const nowSec = performance.now() * 0.001;
      for (const pt of state.petals) {
        if (pt.x < camera.x - 16 || pt.x > camera.x + VIEW_W + 16 || pt.y < camera.y - 16 || pt.y > camera.y + VIEW_H + 16) continue;
        const glowA = 0.25 + 0.30 * (0.5 + 0.5 * Math.sin(nowSec * 2.4 + pt.phase));
        ctx.fillStyle = `rgba(254, 240, 165, ${glowA.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const ch of getAllChampions()) drawOverheadBar(ctx, ch);
    for (const cl of state.lbClones) {
      if (!cl.alive) continue;
      drawOverheadBar(ctx, cl);
    }
    for (const m of state.minions) {
      if (!m.alive) continue;
      for (const def of CHAMP_MINION_OVERLAY_MARKS) def.drawMinionOverlayMarks(ctx, m, champApi);
    }

    for (const f of state.floatTexts) {
      ctx.save(); ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
      ctx.font = `${f.bold ? '800 ' : ''}${f.size}px "Segoe UI", sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillText(f.text, f.x + 1.5, f.y + 1.5);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    if (state.banner) {
      const bn = state.banner;
      const alpha = clamp(bn.timer / 0.45, 0, 1);
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(7, 15, 28, 0.86)'; ctx.strokeStyle = bn.color; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(camera.x + VIEW_W / 2 - 295, camera.y + 86, 590, 56, 8); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = '800 16.5px "Segoe UI", sans-serif'; ctx.fillStyle = bn.color; ctx.fillText(bn.text, camera.x + VIEW_W / 2, camera.y + 111);
      if (bn.sub) { ctx.font = '600 11.8px "Segoe UI", sans-serif'; ctx.fillStyle = '#e2d5b5'; ctx.fillText(bn.sub, camera.x + VIEW_W / 2, camera.y + 131); }
      ctx.restore();
    }

    ctx.restore();
    renderMinimap();
  }

  function renderMinimap() {
    const mc = miniCtx, mw = 160, mh = 160;
    mc.save();
    mc.setTransform(2, 0, 0, 2, 0, 0);
    const is1v1 = state.gameMode === '1v1';
    if (is1v1) {
      mc.fillStyle = '#0a1622'; mc.fillRect(0, 0, mw, mh);
      mc.fillStyle = '#1d3228'; mc.fillRect(6, 6, mw - 12, mh - 12);
      mc.fillStyle = '#3f3526';
      mc.beginPath(); mc.moveTo(10, 145); mc.lineTo(50, 50); mc.lineTo(148, 16); mc.lineTo(150, 95); mc.lineTo(95, 148); mc.closePath(); mc.fill();
    } else {
      mc.drawImage(minimapBgCanvas, 0, 0, mw, mh);
    }

    for (const tur of getAllTurrets()) {
      if (!tur || !tur.alive) continue;
      const mx = (tur.x / W) * mw, my = (tur.y / H) * mh;
      mc.fillStyle = tur.team === 'blue' ? '#38bdf8' : '#ef4444';
      mc.strokeStyle = '#fef08a'; mc.lineWidth = is1v1 ? 1.5 : 1.2;
      const sz = is1v1 ? 5 : 4;
      mc.fillRect(mx - sz, my - sz, sz * 2, sz * 2); mc.strokeRect(mx - sz, my - sz, sz * 2, sz * 2);
    }

    for (const m of state.minions) {
      if (!m.alive) continue;
      mc.fillStyle = m.team === 'blue' ? '#7dd3fc' : '#fca5a5';
      mc.beginPath(); mc.arc((m.x / W) * mw, (m.y / H) * mh, is1v1 ? 2.2 : 2.0, 0, Math.PI * 2); mc.fill();
    }
    for (const mm of CHAMP_MINIMAP_PRE) mm.draw(mc, mw, mh, W, H, is1v1, champApi);
    for (const wd of state.wards) {
      mc.fillStyle = '#fde047';
      mc.beginPath(); mc.arc((wd.x / W) * mw, (wd.y / H) * mh, 2.5, 0, Math.PI * 2); mc.fill();
    }
    if (!is1v1 && window.GameJungle) {
      for (const camp of window.GameJungle.camps) {
        const aliveUnits = state.neutralMonsters.filter(m => m.alive && m.campId === camp.id);
        if (!aliveUnits.length) continue;
        const mx = (camp.x / W) * mw;
        const my = (camp.y / H) * mh;
        if (camp.boss) {
          mc.save();
          mc.translate(mx, my);
          mc.rotate(Math.PI / 4);
          mc.fillStyle = camp.pitType === 'dragon' ? '#f97316' : '#fde047';
          mc.strokeStyle = '#0f172a';
          mc.lineWidth = 1.0;
          mc.fillRect(-3.6, -3.6, 7.2, 7.2);
          mc.strokeRect(-3.6, -3.6, 7.2, 7.2);
          mc.restore();
        } else if (camp.buffType === 'blue' || camp.buffType === 'red') {
          mc.fillStyle = camp.buffType === 'blue' ? '#38bdf8' : '#ef4444';
          mc.strokeStyle = '#0f172a';
          mc.lineWidth = 0.9;
          mc.beginPath(); mc.arc(mx, my, 3.4, 0, Math.PI * 2); mc.fill(); mc.stroke();
        } else {
          mc.fillStyle = camp.tier === 'ancient' ? '#5eead4' : '#eab308';
          mc.beginPath(); mc.arc(mx, my, camp.tier === 'ancient' ? 2.7 : 2.1, 0, Math.PI * 2); mc.fill();
        }
      }
    }
    if (is1v1) {
      mc.fillStyle = '#6e4c2c';
      mc.save(); mc.translate((BENCH_OBB.x / W) * mw, (BENCH_OBB.y / H) * mh); mc.rotate(BENCH_OBB.angle); mc.fillRect(-13, -3, 26, 6); mc.restore();
    }

    for (const mm of CHAMP_MINIMAP_MID) mm.draw(mc, mw, mh, W, H, is1v1, champApi);
    for (const ch of getAllChampions()) {
      if (!ch || !ch.alive || (ch.team !== getLocalTeam() && isUnitStealthed(ch))) continue;
      const mx = (ch.x / W) * mw, my = (ch.y / H) * mh;
      const isMe = ch === getPlayer();
      mc.fillStyle = ch.team === 'blue' ? (isMe ? '#22c55e' : '#0ea5e9') : '#dc2626';
      mc.strokeStyle = isMe ? '#fde047' : '#ffffff';
      mc.lineWidth = is1v1 ? 1.8 : (isMe ? 1.9 : 1.2);
      const rad = is1v1 ? 5.5 : (isMe ? 5.6 : 4.5);
      mc.beginPath(); mc.arc(mx, my, rad, 0, Math.PI * 2); mc.fill(); mc.stroke();
      if (!is1v1 && window.GameAI5v5 && ch.role) {
        const rl = window.GameAI5v5.ROLE_LABELS[ch.role];
        if (rl) {
          mc.fillStyle = '#ffffff';
          mc.font = '800 5.5px sans-serif';
          mc.textAlign = 'center';
          mc.textBaseline = 'middle';
          mc.fillText(rl.initial, mx, my + 0.4);
        }
      }
    }
    for (const mm of CHAMP_MINIMAP_POST) mm.draw(mc, mw, mh, W, H, is1v1, champApi);

    if (!is1v1) {
      // Subtle camera viewport indicator rectangle
      mc.strokeStyle = 'rgba(248, 250, 252, 0.72)';
      mc.lineWidth = 1.1;
      mc.strokeRect((camera.x / W) * mw, (camera.y / H) * mh, (VIEW_W / W) * mw, (VIEW_H / H) * mh);
    }
    mc.restore();
  }

  // =========================================================================
  // 13. REUSABLE PROCEDURAL PORTRAITS, SPELL ICONS & SKILL ICONS
  // =========================================================================
  function drawChampionPortraitTo(c, t, size = 96) {
    c.save();
    c.clearRect(0, 0, size, size);
    c.scale(size / 96, size / 96);

    const def = CHAMPIONS[t] || CHAMPIONS.katarina;
    const bg = c.createRadialGradient(48, 42, 8, 48, 48, 48);
    bg.addColorStop(0, def.portraitBg || '#6b102c');
    bg.addColorStop(1, '#070f1d');
    c.fillStyle = bg; c.fillRect(0, 0, 96, 96);
    def.drawPortrait(c);
    c.restore();
  }

  function drawSpellIcon(c, spellId, size = 48) {
    c.save();
    c.clearRect(0, 0, size, size);
    c.scale(size / 48, size / 48);
    if (spellId === 'flash') {
      c.fillStyle = '#3d300b'; c.fillRect(0, 0, 48, 48);
      c.fillStyle = '#fde047';
      c.beginPath(); c.moveTo(28, 6); c.lineTo(14, 26); c.lineTo(24, 26); c.lineTo(18, 42); c.lineTo(34, 20); c.lineTo(24, 20); c.closePath(); c.fill();
    } else if (spellId === 'ignite') {
      c.fillStyle = '#47180a'; c.fillRect(0, 0, 48, 48);
      c.fillStyle = '#fb923c';
      c.beginPath(); c.moveTo(24, 8); c.quadraticCurveTo(38, 24, 32, 38); c.quadraticCurveTo(24, 42, 16, 38); c.quadraticCurveTo(10, 24, 24, 8); c.fill();
      c.fillStyle = '#fef08a'; c.beginPath(); c.arc(24, 30, 6, 0, Math.PI * 2); c.fill();
    } else if (spellId === 'heal') {
      c.fillStyle = '#0c361e'; c.fillRect(0, 0, 48, 48);
      c.fillStyle = '#4ade80'; c.fillRect(20, 10, 8, 28); c.fillRect(10, 20, 28, 8);
      c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.beginPath(); c.arc(24, 24, 17, 0, Math.PI * 2); c.stroke();
    } else if (spellId === 'barrier') {
      c.fillStyle = '#3b2e0c'; c.fillRect(0, 0, 48, 48);
      c.strokeStyle = '#fde047'; c.lineWidth = 3.5; c.beginPath(); c.arc(24, 24, 14, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(253,224,71,0.35)'; c.fill();
      c.fillStyle = '#fef08a'; c.beginPath(); c.arc(24, 24, 5, 0, Math.PI * 2); c.fill();
    } else if (spellId === 'ghost') {
      c.fillStyle = '#0c2340'; c.fillRect(0, 0, 48, 48);
      c.strokeStyle = '#60a5fa'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(8, 16); c.lineTo(22, 16); c.moveTo(6, 24); c.lineTo(20, 24); c.moveTo(10, 32); c.lineTo(24, 32); c.stroke();
      c.fillStyle = '#bae6fd'; c.beginPath(); c.arc(32, 15, 5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(31, 20); c.lineTo(25, 36); c.lineTo(35, 34); c.lineTo(38, 22); c.closePath(); c.fill();
    } else if (spellId === 'exhaust') {
      c.fillStyle = '#2e1612'; c.fillRect(0, 0, 48, 48);
      c.strokeStyle = '#f59e0b'; c.lineWidth = 3;
      c.beginPath(); c.arc(24, 24, 15, 0.2, Math.PI * 1.75); c.stroke();
      c.strokeStyle = '#a855f7'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(24, 24, 9, Math.PI, Math.PI * 2.5); c.stroke();
      c.fillStyle = '#fca5a5';
      c.beginPath(); c.moveTo(24, 34); c.lineTo(17, 23); c.lineTo(21, 23); c.lineTo(21, 14); c.lineTo(27, 14); c.lineTo(27, 23); c.lineTo(31, 23); c.closePath(); c.fill();
    } else if (spellId === 'smite') {
      const sg = c.createLinearGradient(0, 0, 0, 48);
      sg.addColorStop(0, '#3a1906');
      sg.addColorStop(1, '#180a04');
      c.fillStyle = sg; c.fillRect(0, 0, 48, 48);
      // Bottom golden-orange impact ring
      c.strokeStyle = 'rgba(251, 191, 36, 0.85)'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(24, 38, 13, 5.2, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(249, 115, 22, 0.45)'; c.fill();
      // Blazing-gold lightning bolt striking downward
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.moveTo(27, 4); c.lineTo(15, 22); c.lineTo(24, 22);
      c.lineTo(19, 39); c.lineTo(34, 18); c.lineTo(25, 18);
      c.closePath(); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.moveTo(26, 8); c.lineTo(19, 20); c.lineTo(25, 20);
      c.lineTo(22, 32); c.lineTo(30, 19); c.lineTo(25, 19);
      c.closePath(); c.fill();
      // Side sparks
      c.fillStyle = '#fde047';
      c.beginPath(); c.arc(13, 14, 1.8, 0, Math.PI * 2); c.arc(36, 28, 1.6, 0, Math.PI * 2); c.arc(12, 32, 1.4, 0, Math.PI * 2); c.fill();
    } else if (spellId === 'recall') {
      const rg = c.createRadialGradient(24, 24, 4, 24, 24, 28);
      rg.addColorStop(0, '#0f3d6e');
      rg.addColorStop(1, '#061326');
      c.fillStyle = rg; c.fillRect(0, 0, 48, 48);
      // Glowing cyan-gold rune portal ring
      c.strokeStyle = '#38bdf8'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(24, 25, 14, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(253, 224, 71, 0.78)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(24, 34, 13, 4.5, 0, 0, Math.PI * 2); c.stroke();
      // Vertical beam + upward recall chevron
      c.fillStyle = 'rgba(125, 211, 252, 0.35)';
      c.fillRect(20, 8, 8, 26);
      c.fillStyle = '#e0f2fe';
      c.beginPath();
      c.moveTo(24, 8); c.lineTo(15, 21); c.lineTo(20.5, 21);
      c.lineTo(20.5, 32); c.lineTo(27.5, 32); c.lineTo(27.5, 21); c.lineTo(33, 21);
      c.closePath(); c.fill();
    }
    c.restore();
  }

  function drawSkillIcons() {
    const pl = getPlayer();
    const t = getLocalChampType();
    const spells = getLocalSpells();
    const def = CHAMPIONS[t] || CHAMPIONS.katarina;
    const isHammer = t === 'jayce' && pl && pl.jayceForm === 'hammer';
    document.getElementById('champ-name-tag').textContent = CHAMP_LABEL[t].toUpperCase();
    function drawIco(id, fn) {
      const el = document.getElementById(id), c = el.getContext('2d');
      c.clearRect(0, 0, el.width, el.height); fn(c, el.width, el.height);
    }

    const iconOpts = { isHammer };
    drawIco('ico-P', (c, w, h) => def.drawSkillIcon('P', c, w, h, iconOpts));
    drawIco('ico-Q', (c, w, h) => def.drawSkillIcon('Q', c, w, h, iconOpts));
    drawIco('ico-W', (c, w, h) => def.drawSkillIcon('W', c, w, h, iconOpts));
    drawIco('ico-E', (c, w, h) => def.drawSkillIcon('E', c, w, h, iconOpts));
    drawIco('ico-R', (c, w, h) => def.drawSkillIcon('R', c, w, h, iconOpts));

    drawIco('ico-D', (c, w) => drawSpellIcon(c, spells.D, w));
    drawIco('ico-F', (c, w) => drawSpellIcon(c, spells.F, w));
    const icoB = document.getElementById('ico-B');
    if (icoB) drawIco('ico-B', (c, w) => drawSpellIcon(c, 'recall', w));
  }

  // =========================================================================
  // 14. PRE-MATCH CHAMPION SELECT & SUMMONER SPELL LOBBY CONTROLLER
  // =========================================================================
  function renderRoomBar() {
    const bar = document.getElementById('cs-room-bar');
    if (!bar) return;
    const pvp = isPvPMode();
    bar.style.display = pvp ? 'flex' : 'none';
    if (!pvp) return;

    const ns = getNetState();
    const roomActive = ns.role !== 'none' && ns.status !== 'idle' && ns.status !== 'error';
    document.getElementById('cs-room-idle').style.display = roomActive ? 'none' : 'flex';
    document.getElementById('cs-room-active').style.display = roomActive ? 'flex' : 'none';

    const codeEl = document.getElementById('cs-room-code');
    if (codeEl) codeEl.textContent = ns.roomCode || '......';

    const copyCodeBtn = document.getElementById('cs-room-copy-code');
    const copyLinkBtn = document.getElementById('cs-room-copy-link');
    if (copyCodeBtn) copyCodeBtn.disabled = !ns.roomCode;
    if (copyLinkBtn) copyLinkBtn.disabled = !ns.roomCode;

    const statusEl = document.getElementById('cs-room-status');
    const stText = netStatusText || ns.error || '';
    let stKind = netStatusKind;
    if (!stKind && stText) {
      if (ns.status === 'error') stKind = 'error';
      else if (ns.connected) stKind = 'connected';
      else stKind = 'waiting';
    }
    statusEl.textContent = stText;
    statusEl.className = `cs-room-status${stText && stKind ? ' ' + stKind : ''}`;
  }

  function initChampSelectUI() {
    const grid = document.getElementById('cs-champ-grid');
    grid.innerHTML = '';

    for (const id of CHAMP_LIST) {
      const card = document.createElement('div');
      card.className = 'cs-card';
      card.dataset.champ = id;
      card.innerHTML = `
        <span class="cs-card-tag tag-b">BẠN</span>
        <span class="cs-card-tag tag-r">ĐỊCH</span>
        <canvas width="64" height="64"></canvas>
        <div class="cs-card-name">${CHAMP_LABEL[id]}</div>
        <div class="cs-card-role">${CHAMP_INFO[id].role}</div>
      `;
      drawChampionPortraitTo(card.querySelector('canvas').getContext('2d'), id, 64);
      card.addEventListener('click', () => {
        SFX.init(); SFX.uiClick();
        const side = isPvPMode() ? getLocalTeam() : state.csTargetSide;
        if (side === 'blue') {
          state.playerType = id;
        } else {
          state.enemyType = id;
          if (!isPvPMode()) {
            state.enemySpells = { D: CHAMP_INFO[id].spells[0], F: CHAMP_INFO[id].spells[1] };
          }
        }
        sendLobbySync();
        refreshChampSelectUI();
      });
      grid.appendChild(card);
    }

    // 23rd Card: Random Champion!
    const randCard = document.createElement('div');
    randCard.className = 'cs-card random-card';
    randCard.innerHTML = `
      <div class="cs-random-ico">?</div>
      <div class="cs-card-name" style="color:#fde047;">Ngẫu Nhiên</div>
      <div class="cs-card-role">Chọn ngẫu nhiên</div>
    `;
    randCard.addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      const pick = CHAMP_LIST[Math.floor(Math.random() * CHAMP_LIST.length)];
      const side = isPvPMode() ? getLocalTeam() : state.csTargetSide;
      if (side === 'blue') {
        state.playerType = pick;
      } else {
        state.enemyType = pick;
        if (!isPvPMode()) {
          state.enemySpells = { D: CHAMP_INFO[pick].spells[0], F: CHAMP_INFO[pick].spells[1] };
        }
      }
      sendLobbySync();
      refreshChampSelectUI();
    });
    grid.appendChild(randCard);

    // Summoner Spell 7-button grid
    const spGrid = document.getElementById('cs-spell-grid');
    spGrid.innerHTML = '';
    for (const spId of SPELL_LIST) {
      const btn = document.createElement('div');
      btn.className = 'cs-spell-btn';
      btn.dataset.spell = spId;
      btn.innerHTML = `<canvas width="48" height="48"></canvas><span>${SPELL_META[spId].name}</span>`;
      drawSpellIcon(btn.querySelector('canvas').getContext('2d'), spId, 48);
      btn.addEventListener('mouseenter', () => {
        document.getElementById('cs-spell-desc').innerHTML = `<b style="color:#fde047;">${SPELL_META[spId].name}</b> (${SPELL_META[spId].meta}): ${SPELL_META[spId].desc}`;
      });
      btn.addEventListener('click', () => {
        SFX.init(); SFX.uiClick();
        const active = state.csActiveSpellSlot;
        const other = active === 'D' ? 'F' : 'D';
        const targetSpells = (isPvPMode() && getLocalTeam() === 'red') ? state.enemySpells : state.playerSpells;
        if (targetSpells[other] === spId) {
          targetSpells[other] = targetSpells[active];
        }
        targetSpells[active] = spId;
        sendLobbySync();
        refreshChampSelectUI();
      });
      spGrid.appendChild(btn);
    }

    document.getElementById('cs-slot-D').addEventListener('click', () => {
      if (isPvPMode() && getLocalTeam() === 'red') return;
      SFX.init(); SFX.uiClick();
      state.csActiveSpellSlot = 'D';
      refreshChampSelectUI();
    });
    document.getElementById('cs-slot-F').addEventListener('click', () => {
      if (isPvPMode() && getLocalTeam() === 'red') return;
      SFX.init(); SFX.uiClick();
      state.csActiveSpellSlot = 'F';
      refreshChampSelectUI();
    });

    function cycleEnemySpell(slot) {
      if (isPvPMode()) {
        if (getLocalTeam() === 'red') {
          SFX.init(); SFX.uiClick();
          state.csActiveSpellSlot = slot;
          refreshChampSelectUI();
        }
        return;
      }
      SFX.init(); SFX.uiClick();
      const other = slot === 'D' ? 'F' : 'D';
      let idx = (SPELL_LIST.indexOf(state.enemySpells[slot]) + 1) % SPELL_LIST.length;
      if (SPELL_LIST[idx] === state.enemySpells[other]) {
        idx = (idx + 1) % SPELL_LIST.length;
      }
      state.enemySpells[slot] = SPELL_LIST[idx];
      refreshChampSelectUI();
    }
    document.getElementById('cs-enemy-slot-D').addEventListener('click', () => cycleEnemySpell('D'));
    document.getElementById('cs-enemy-slot-F').addEventListener('click', () => cycleEnemySpell('F'));

    document.getElementById('cs-tab-blue').addEventListener('click', () => {
      if (isPvPMode()) return;
      SFX.init(); SFX.uiClick();
      state.csTargetSide = 'blue';
      refreshChampSelectUI();
    });
    document.getElementById('cs-tab-red').addEventListener('click', () => {
      if (isPvPMode()) return;
      SFX.init(); SFX.uiClick();
      state.csTargetSide = 'red';
      refreshChampSelectUI();
    });

    document.getElementById('cs-sub-ai').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      leavePvPRoom();
      state.matchSubMode = 'ai';
      refreshChampSelectUI();
    });
    document.getElementById('cs-sub-pvp').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      if (state.gameMode !== '1v1') {
        state.matchSubMode = 'pvp';
        setGameMode('1v1', false);
      } else {
        state.matchSubMode = 'pvp';
        state.csTargetSide = getLocalTeam();
        refreshChampSelectUI();
      }
    });

    document.getElementById('cs-room-create').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      state.gameMode = '1v1';
      state.matchSubMode = 'pvp';
      state.localTeam = 'blue';
      state.csTargetSide = 'blue';
      if (window.GameNet) {
        window.GameNet.createRoom({ onStatus: handleNetStatus, onMessage: handleNetMessage });
      }
      refreshChampSelectUI();
    });

    document.getElementById('cs-room-join').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      const raw = document.getElementById('cs-room-input').value;
      state.gameMode = '1v1';
      state.matchSubMode = 'pvp';
      if (window.GameNet) {
        window.GameNet.joinRoom(raw, { onStatus: handleNetStatus, onMessage: handleNetMessage });
      }
      refreshChampSelectUI();
    });

    document.getElementById('cs-room-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('cs-room-join').click();
      }
    });

    document.getElementById('cs-room-copy-code').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      const ns = getNetState();
      if (ns.roomCode && window.GameNet) {
        window.GameNet.copyText(ns.roomCode).then(
          () => showTempRoomStatus(`Đã copy mã phòng ${ns.roomCode}!`, 'connected'),
          () => showTempRoomStatus('Không copy được, hãy tô đen mã phòng.', 'error')
        );
      }
    });

    document.getElementById('cs-room-copy-link').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      const ns = getNetState();
      if (ns.roomCode && window.GameNet) {
        const share = window.GameNet.buildShareUrl(ns.roomCode);
        window.GameNet.copyText(share.url).then(
          () => showTempRoomStatus(share.isHttp ? 'Đã copy link mời bạn!' : `Đã copy mã ${ns.roomCode} (mở qua web mới có link)`, 'connected'),
          () => showTempRoomStatus('Không copy được link.', 'error')
        );
      }
    });

    document.getElementById('cs-room-leave').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      leavePvPRoom();
      refreshChampSelectUI();
    });

    document.getElementById('cs-btn-ai').addEventListener('click', () => {
      document.getElementById('btn-ai').click();
      refreshChampSelectUI();
    });
    document.getElementById('cs-btn-diff').addEventListener('click', () => {
      document.getElementById('btn-diff').click();
      refreshChampSelectUI();
    });
    document.getElementById('cs-btn-sfx').addEventListener('click', () => {
      document.getElementById('btn-sfx').click();
      refreshChampSelectUI();
    });
    document.getElementById('cs-mode-1v1').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      if (state.gameMode !== '1v1') setGameMode('1v1', false);
      else refreshChampSelectUI();
    });
    document.getElementById('cs-mode-5v5').addEventListener('click', () => {
      SFX.init(); SFX.uiClick();
      if (state.gameMode !== '5v5') setGameMode('5v5', false);
      else refreshChampSelectUI();
    });

    document.querySelectorAll('#cs-role-row [data-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.init(); SFX.uiClick();
        const role = btn.dataset.role || 'auto';
        state.playerRole = role;
        if (role === 'jungle' && state.playerSpells.D !== 'smite' && state.playerSpells.F !== 'smite') {
          state.playerSpells.F = 'smite';
        }
        refreshChampSelectUI();
      });
    });

    document.getElementById('cs-start-btn').addEventListener('click', () => {
      if (isPvPMode() && (!isNetConnected() || isNetClient())) return;
      SFX.init(); SFX.uiClick();
      startMatchFromHost();
    });
    document.getElementById('cs-resume-btn').addEventListener('click', () => {
      if (isNetClient()) return;
      SFX.init(); SFX.uiClick();
      state.inChampSelect = false;
      document.getElementById('champ-select-overlay').style.display = 'none';
      if (isNetHost()) window.GameNet.send({ t: 'resume' });
    });

    refreshChampSelectUI();
  }

  function renderSkillPreviewList(elId, champId) {
    const el = document.getElementById(elId);
    const meta = SKILL_META[champId];
    el.innerHTML = ['P', 'Q', 'W', 'E', 'R'].map(k => {
      const m = meta[k];
      return `<div class="cs-skill-item"><b>[${k}] ${m.name}:</b> ${m.desc}</div>`;
    }).join('');
  }

  function refreshChampSelectUI() {
    const is1v1 = state.gameMode === '1v1';
    const pvp = isPvPMode();
    const localTeam = pvp ? getLocalTeam() : 'blue';
    if (pvp) state.csTargetSide = localTeam;

    // 1v1 sub-mode switcher & PvP room bar
    document.getElementById('cs-submode-row').style.display = is1v1 ? 'flex' : 'none';
    const roleRowEl = document.getElementById('cs-role-row');
    if (roleRowEl) {
      roleRowEl.style.display = is1v1 ? 'none' : 'flex';
      roleRowEl.querySelectorAll('[data-role]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.role === (state.playerRole || 'auto'));
      });
      const previewEl = document.getElementById('cs-team-preview');
      if (previewEl && window.GameAI5v5) {
        const effRole = state.playerRole === 'auto'
          ? window.GameAI5v5.getDefaultRole(state.playerType)
          : state.playerRole;
        const rl = window.GameAI5v5.ROLE_LABELS[effRole] || window.GameAI5v5.ROLE_LABELS.mid;
        previewEl.innerHTML = `Mỗi bên 5 tướng đủ 5 vị trí (<b>TOP · JG · MID · ADC · SUP</b>) tại tế đàn — Bạn sẽ đảm nhận <b>${rl.name} (${rl.short})</b>${effRole === 'jungle' ? ' · Khuyên dùng <b>Trừng Trị</b>' : ''}`;
      }
    }
    document.getElementById('cs-sub-ai').classList.toggle('active', state.matchSubMode !== 'pvp');
    document.getElementById('cs-sub-pvp').classList.toggle('active', state.matchSubMode === 'pvp');
    renderRoomBar();

    // Relocate spell picker grid to active player's panel
    const spellGridEl = document.getElementById('cs-spell-grid');
    const spellDescEl = document.getElementById('cs-spell-desc');
    const targetSpellBox = document.getElementById((pvp && localTeam === 'red') ? 'cs-red-spells-box' : 'cs-blue-spells-box');
    if (spellGridEl.parentElement !== targetSpellBox) {
      targetSpellBox.appendChild(spellGridEl);
      targetSpellBox.appendChild(spellDescEl);
    }

    // Tabs & Grid selection highlights
    const tabBlue = document.getElementById('cs-tab-blue');
    const tabRed = document.getElementById('cs-tab-red');
    tabBlue.className = `cs-tab-btn${state.csTargetSide === 'blue' ? ' active-blue' : ''}`;
    tabRed.className = `cs-tab-btn${state.csTargetSide === 'red' ? ' active-red' : ''}`;
    tabBlue.disabled = pvp && localTeam === 'red';
    tabRed.disabled = pvp && localTeam === 'blue';
    if (!pvp) {
      tabBlue.textContent = 'Chọn cho: BẠN (Xanh)';
      tabRed.textContent = 'Chọn cho: ĐỊCH (Đỏ)';
    } else if (localTeam === 'red') {
      tabBlue.textContent = 'Chủ phòng (Xanh tự chọn)';
      tabRed.textContent = 'Tướng của BẠN (Đỏ)';
    } else {
      tabBlue.textContent = 'Tướng của BẠN (Xanh)';
      tabRed.textContent = 'Đối thủ (Đỏ tự chọn)';
    }

    const blueTagText = !pvp ? 'BẠN' : (localTeam === 'blue' ? 'BẠN' : 'CHỦ PHÒNG');
    const redTagText = !pvp ? 'ĐỊCH' : (localTeam === 'red' ? 'BẠN' : 'ĐỐI THỦ');
    document.querySelectorAll('#cs-champ-grid .cs-card[data-champ]').forEach(card => {
      const id = card.dataset.champ;
      card.classList.toggle('sel-blue', id === state.playerType);
      card.classList.toggle('sel-red', id === state.enemyType);
      const tb = card.querySelector('.tag-b');
      const tr = card.querySelector('.tag-r');
      if (tb) tb.textContent = blueTagText;
      if (tr) tr.textContent = redTagText;
    });

    // Team panel headings & spell slot labels
    if (!pvp) {
      document.getElementById('cs-blue-badge-title').textContent = 'ĐỘI XANH · TƯỚNG CỦA BẠN';
      document.getElementById('cs-red-badge-title').textContent = 'ĐỘI ĐỎ · ĐỐI THỦ';
      document.getElementById('cs-blue-spells-title').textContent = 'PHÉP BỔ TRỢ CỦA BẠN';
      document.getElementById('cs-blue-spells-hint').textContent = 'Nhấp D hoặc F rồi chọn phép';
      document.getElementById('cs-blue-key-D').textContent = 'PHÍM D';
      document.getElementById('cs-blue-key-F').textContent = 'PHÍM F';
      document.getElementById('cs-red-spells-title').textContent = 'PHÉP BỔ TRỢ ĐỐI THỦ';
      document.getElementById('cs-red-spells-hint').textContent = 'Nhấp để đổi phép địch';
      document.getElementById('cs-red-key-D').textContent = 'ĐỊCH · D';
      document.getElementById('cs-red-key-F').textContent = 'ĐỊCH · F';
    } else if (localTeam === 'red') {
      document.getElementById('cs-blue-badge-title').textContent = 'ĐỘI XANH · CHỦ PHÒNG';
      document.getElementById('cs-red-badge-title').textContent = 'ĐỘI ĐỎ · TƯỚNG CỦA BẠN';
      document.getElementById('cs-blue-spells-title').textContent = 'PHÉP BỔ TRỢ CHỦ PHÒNG';
      document.getElementById('cs-blue-spells-hint').textContent = 'Chủ phòng tự chọn phép';
      document.getElementById('cs-blue-key-D').textContent = 'ĐỐI THỦ · D';
      document.getElementById('cs-blue-key-F').textContent = 'ĐỐI THỦ · F';
      document.getElementById('cs-red-spells-title').textContent = 'PHÉP BỔ TRỢ CỦA BẠN';
      document.getElementById('cs-red-spells-hint').textContent = 'Nhấp D hoặc F rồi chọn phép';
      document.getElementById('cs-red-key-D').textContent = 'PHÍM D';
      document.getElementById('cs-red-key-F').textContent = 'PHÍM F';
    } else {
      document.getElementById('cs-blue-badge-title').textContent = 'ĐỘI XANH · BẠN (CHỦ PHÒNG)';
      document.getElementById('cs-red-badge-title').textContent = 'ĐỘI ĐỎ · ĐỐI THỦ';
      document.getElementById('cs-blue-spells-title').textContent = 'PHÉP BỔ TRỢ CỦA BẠN';
      document.getElementById('cs-blue-spells-hint').textContent = 'Nhấp D hoặc F rồi chọn phép';
      document.getElementById('cs-blue-key-D').textContent = 'PHÍM D';
      document.getElementById('cs-blue-key-F').textContent = 'PHÍM F';
      document.getElementById('cs-red-spells-title').textContent = 'PHÉP BỔ TRỢ ĐỐI THỦ';
      document.getElementById('cs-red-spells-hint').textContent = 'Đối thủ tự chọn phép';
      document.getElementById('cs-red-key-D').textContent = 'ĐỐI THỦ · D';
      document.getElementById('cs-red-key-F').textContent = 'ĐỐI THỦ · F';
    }

    // Blue Side Preview
    const bInfo = CHAMP_INFO[state.playerType];
    document.getElementById('cs-blue-name').textContent = CHAMP_LABEL[state.playerType];
    document.getElementById('cs-blue-role').textContent = bInfo.role;
    document.getElementById('cs-blue-res-tag').textContent = bInfo.res;
    document.getElementById('cs-blue-stats').innerHTML = `<span>Máu: <b>${bInfo.hp}</b></span><span>Công: <b>${bInfo.ad}</b></span><span>Giáp: <b>${bInfo.arm}</b></span><span>TĐĐ: <b>${bInfo.as.toFixed(2)}</b></span>`;
    drawChampionPortraitTo(document.getElementById('cs-blue-portrait').getContext('2d'), state.playerType, 96);
    renderSkillPreviewList('cs-blue-skills', state.playerType);

    // Red Side Preview
    const rInfo = CHAMP_INFO[state.enemyType];
    document.getElementById('cs-red-name').textContent = CHAMP_LABEL[state.enemyType];
    document.getElementById('cs-red-role').textContent = rInfo.role;
    document.getElementById('cs-red-res-tag').textContent = rInfo.res;
    document.getElementById('cs-red-stats').innerHTML = `<span>Máu: <b>${rInfo.hp}</b></span><span>Công: <b>${rInfo.ad}</b></span><span>Giáp: <b>${rInfo.arm}</b></span><span>TĐĐ: <b>${rInfo.as.toFixed(2)}</b></span>`;
    drawChampionPortraitTo(document.getElementById('cs-red-portrait').getContext('2d'), state.enemyType, 96);
    renderSkillPreviewList('cs-red-skills', state.enemyType);

    // Summoner Spell slots & grid
    const blueSlotD = document.getElementById('cs-slot-D');
    const blueSlotF = document.getElementById('cs-slot-F');
    const redSlotD = document.getElementById('cs-enemy-slot-D');
    const redSlotF = document.getElementById('cs-enemy-slot-F');
    const isLocalRed = pvp && localTeam === 'red';
    blueSlotD.classList.toggle('active-slot', !isLocalRed && state.csActiveSpellSlot === 'D');
    blueSlotF.classList.toggle('active-slot', !isLocalRed && state.csActiveSpellSlot === 'F');
    blueSlotD.classList.toggle('locked-slot', isLocalRed);
    blueSlotF.classList.toggle('locked-slot', isLocalRed);
    redSlotD.classList.toggle('active-slot', isLocalRed && state.csActiveSpellSlot === 'D');
    redSlotF.classList.toggle('active-slot', isLocalRed && state.csActiveSpellSlot === 'F');
    redSlotD.classList.toggle('locked-slot', pvp && !isLocalRed);
    redSlotF.classList.toggle('locked-slot', pvp && !isLocalRed);

    for (const s of ['D', 'F']) {
      const spId = state.playerSpells[s];
      document.getElementById(`cs-name-${s}`).textContent = SPELL_META[spId].name;
      drawSpellIcon(document.getElementById(`cs-ico-${s}`).getContext('2d'), spId, 48);

      const eSpId = state.enemySpells[s];
      document.getElementById(`cs-enemy-name-${s}`).textContent = SPELL_META[eSpId].name;
      drawSpellIcon(document.getElementById(`cs-enemy-ico-${s}`).getContext('2d'), eSpId, 48);
    }

    const activeSpells = isLocalRed ? state.enemySpells : state.playerSpells;
    document.querySelectorAll('#cs-spell-grid .cs-spell-btn').forEach(btn => {
      const spId = btn.dataset.spell;
      btn.classList.toggle('in-use', activeSpells.D === spId || activeSpells.F === spId);
    });

    const curSp = SPELL_META[activeSpells[state.csActiveSpellSlot]];
    document.getElementById('cs-spell-desc').innerHTML = `<b style="color:#fde047;">[${state.csActiveSpellSlot}] ${curSp.name}</b> (${curSp.meta}): ${curSp.desc}`;

    // Sync option buttons & mode switcher
    document.getElementById('cs-mode-1v1').classList.toggle('active', is1v1);
    document.getElementById('cs-mode-5v5').classList.toggle('active', !is1v1);
    document.getElementById('cs-subtitle').textContent = !is1v1
      ? 'Chế độ 5 vs 5 · Bản Đồ 3 Đường mở rộng — Chọn tướng và 2 Phép Bổ Trợ (D / F)'
      : (pvp
        ? 'Chế độ 1 vs 1 Online (PvP) — Tạo phòng hoặc nhập mã/link để đấu với bạn'
        : 'Chế độ 1 vs 1 · Đấu Trường Ionia cổ điển — Chọn tướng và 2 Phép Bổ Trợ (D / F)');
    document.getElementById('btn-mode').textContent = `Chế độ: ${is1v1 ? '1v1' : '5v5'}`;
    document.getElementById('cs-btn-ai').style.display = pvp ? 'none' : '';
    document.getElementById('cs-btn-diff').style.display = pvp ? 'none' : '';
    document.getElementById('cs-btn-ai').textContent = `AI Địch: ${state.aiEnabled ? 'Bật' : 'Tắt'}`;
    document.getElementById('cs-btn-diff').textContent = `Độ khó AI: ${['Dễ', 'Chuẩn', 'Khó'][state.difficulty]}`;
    document.getElementById('cs-btn-sfx').textContent = `Âm thanh: ${SFX.enabled ? 'Bật' : 'Tắt'}`;

    const startBtn = document.getElementById('cs-start-btn');
    if (!pvp) {
      startBtn.disabled = false;
      startBtn.textContent = 'VÀO TRẬN NGAY! (ENTER)';
    } else if (isNetClient()) {
      startBtn.disabled = true;
      startBtn.textContent = 'ĐANG CHỜ CHỦ PHÒNG...';
    } else if (isNetConnected()) {
      startBtn.disabled = false;
      startBtn.textContent = 'BẮT ĐẦU TRẬN 1V1 (ENTER)';
    } else {
      startBtn.disabled = true;
      startBtn.textContent = 'HÃY TẠO HOẶC VÀO PHÒNG TRƯỚC';
    }
    document.getElementById('cs-resume-btn').style.display = (state.matchTime > 0 && !state.roundOver && !isNetClient()) ? 'inline-block' : 'none';
  }

  function openChampSelect() {
    state.inChampSelect = true;
    refreshChampSelectUI();
    document.getElementById('end-overlay').style.display = 'none';
    document.getElementById('champ-select-overlay').style.display = 'flex';
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updateHUD() {
    const pl = getPlayer();
    const en = getEnemy();
    if (!pl || !en) return;
    const st = getEffectiveStats(pl);

    document.getElementById('score-blue').textContent = state.scores.blue;
    document.getElementById('score-red').textContent = state.scores.red;
    updateExtraScores();
    document.getElementById('match-timer').textContent = formatTime(state.matchTime);
    const curResp = calcRespawnBreakdown(pl.level, state.matchTime);
    document.getElementById('respawn-scale-hint').textContent = `HS HIỆN TẠI: ${curResp.total.toFixed(1)}s`;
    document.getElementById('hud-lvl').textContent = pl.level;

    const is5v5Hud = state.gameMode === '5v5';
    const stripEl = document.getElementById('team-strip-5v5');
    if (stripEl) {
      stripEl.style.display = is5v5Hud ? 'flex' : 'none';
      if (is5v5Hud && window.GameAI5v5) {
        const renderTeamRow = (elId, team, cls) => {
          const row = document.getElementById(elId);
          if (!row) return;
          const champs = getTeamChampions(team);
          row.innerHTML = champs.map(ch => {
            const rl = window.GameAI5v5.ROLE_LABELS[ch.role] || { short: '?', color: '#cbd5e1' };
            const pct = ch.alive ? clamp((ch.hp / Math.max(1, ch.maxHp)) * 100, 0, 100) : 0;
            const barCol = ch === pl ? '#22c55e' : (team === 'blue' ? '#38bdf8' : '#ef4444');
            return `<div class="ts-chip ${cls}${ch === pl ? ' ts-me' : ''}${ch.alive ? '' : ' ts-dead'}">`
              + `<div class="ts-top"><span class="ts-role" style="color:${rl.color};">${rl.short}</span><span class="ts-name">${ch.name}</span></div>`
              + (ch.alive
                ? `<div class="ts-hp-track"><div class="ts-hp-fill" style="width:${pct.toFixed(0)}%;background:${barCol};"></div></div>`
                : `<div class="ts-dead-txt">${Math.max(0, ch.respawnTimer).toFixed(0)}s</div>`)
              + `</div>`;
          }).join('');
        };
        renderTeamRow('team-strip-blue', 'blue', 'ts-blue-c');
        renderTeamRow('team-strip-red', 'red', 'ts-red-c');
      }
    }

    if (is5v5Hud) {
      const btAll = getAllTurrets().filter(t => t && t.team === 'blue');
      const rtAll = getAllTurrets().filter(t => t && t.team === 'red');
      const bAlive = btAll.filter(t => t.alive).length;
      const rAlive = rtAll.filter(t => t.alive).length;
      const btPct = Math.ceil((btAll.reduce((s, t) => s + t.hp, 0) / Math.max(1, btAll.reduce((s, t) => s + t.maxHp, 0))) * 100);
      const rtPct = Math.ceil((rtAll.reduce((s, t) => s + t.hp, 0) / Math.max(1, rtAll.reduce((s, t) => s + t.maxHp, 0))) * 100);
      document.getElementById('blue-turret-pct').textContent = `${bAlive}/${btAll.length}`;
      document.getElementById('red-turret-pct').textContent = `${rAlive}/${rtAll.length}`;
      document.getElementById('blue-turret-fill').style.width = `${btPct}%`;
      document.getElementById('red-turret-fill').style.width = `${rtPct}%`;
    } else {
      const blueTurret = getAlliedTurret('blue'), redTurret = getAlliedTurret('red');
      const btPct = Math.ceil((blueTurret.hp / blueTurret.maxHp) * 100);
      const rtPct = Math.ceil((redTurret.hp / redTurret.maxHp) * 100);
      document.getElementById('blue-turret-pct').textContent = `${btPct}%`;
      document.getElementById('red-turret-pct').textContent = `${rtPct}%`;
      document.getElementById('blue-turret-fill').style.width = `${btPct}%`;
      document.getElementById('red-turret-fill').style.width = `${rtPct}%`;
    }

    const respPill = document.getElementById('respawn-pill');
    if (!pl.alive && !state.roundOver) {
      respPill.style.display = 'block';
      document.getElementById('respawn-sec').textContent = Math.max(0, pl.respawnTimer).toFixed(1);
      if (pl.lastRespawnInfo) {
        document.getElementById('respawn-detail').textContent = ` (Lv.${pl.level} + ${pl.lastRespawnInfo.timeBonus.toFixed(1)}s trận)`;
      }
    } else respPill.style.display = 'none';

    const enRespPill = document.getElementById('enemy-respawn-pill');
    if (!is5v5Hud && !en.alive && !state.roundOver) {
      enRespPill.style.display = 'block';
      document.getElementById('enemy-respawn-name').textContent = en.name.toUpperCase();
      document.getElementById('enemy-respawn-sec').textContent = Math.max(0, en.respawnTimer).toFixed(1);
    } else enRespPill.style.display = 'none';

    const hpPct = clamp((pl.hp / pl.maxHp) * 100, 0, 100);
    const shPct = clamp((pl.shield / pl.maxHp) * 100, 0, 100);
    document.getElementById('hp-fill').style.width = `${hpPct}%`;
    const shieldEl = document.getElementById('shield-fill');
    shieldEl.style.width = `${shPct}%`;
    shieldEl.style.left = `${Math.min(hpPct, 100 - shPct)}%`;
    document.getElementById('hp-text').textContent = !pl.alive
      ? `ĐANG HỒI SINH (${Math.max(0, pl.respawnTimer).toFixed(1)}s)`
      : (pl.shield > 1 ? `${Math.ceil(pl.hp)} (+${Math.ceil(pl.shield)}) / ${Math.round(pl.maxHp)}` : `${Math.ceil(pl.hp)} / ${Math.round(pl.maxHp)}`);

    const reqXp = xpToNext(pl.level);
    if (pl.level >= MAX_LEVEL) {
      document.getElementById('xp-fill').style.width = '100%';
      document.getElementById('xp-text').textContent = `Lv.${MAX_LEVEL} · CẤP TỐI ĐA`;
    } else {
      const xpPct = clamp((pl.xp / reqXp) * 100, 0, 100);
      document.getElementById('xp-fill').style.width = `${xpPct}%`;
      document.getElementById('xp-text').textContent = `Lv.${pl.level} · ${Math.floor(pl.xp)} / ${reqXp} XP`;
    }

    document.getElementById('stk-W').textContent = '';
    document.getElementById('stk-E').textContent = '';
    document.getElementById('stk-R').textContent = '';

    const plPlugin = CHAMPIONS[pl.id];
    const pluginHud = (plPlugin && typeof plPlugin.getHudState === 'function') ? plPlugin.getHudState(pl, en, champApi) : null;

    if (pl.id === 'masteryi') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.yiPStacks >= 3 ? 'ĐÔI' : (pl.yiPStacks > 0 ? `${pl.yiPStacks}/3` : '');
      document.getElementById('stk-Q').textContent = '';
      if (pl.yiMeditate) document.getElementById('stk-W').textContent = `${pl.yiMeditate.timer.toFixed(1)}s`;
      if (pl.yiWujuTimer > 0) document.getElementById('stk-E').textContent = `${Math.ceil(pl.yiWujuTimer)}s`;
      if (pl.yiHighlanderTimer > 0) document.getElementById('stk-R').textContent = `${Math.ceil(pl.yiHighlanderTimer)}s`;
    } else if (pl.id === 'jax') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.jaxPStacks > 0 ? `x${pl.jaxPStacks}` : '';
      document.getElementById('stk-Q').textContent = '';
      if (pl.jaxWEmpowered > 0) document.getElementById('stk-W').textContent = 'SẴN';
      if (pl.jaxETimer > 0) document.getElementById('stk-E').textContent = pl.jaxEAge >= 0.75 ? 'CHOÁNG' : `${pl.jaxETimer.toFixed(1)}s`;
      const thresh = pl.jaxRBuffTimer > 0 ? 2 : 3;
      document.getElementById('stk-R').textContent = pl.jaxRBuffTimer > 0 ? `${Math.ceil(pl.jaxRBuffTimer)}s` : `${pl.jaxRCount}/${thresh}`;
    } else if (pl.id === 'jarvaniv') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = (en.alive && en.j4PassiveCd <= 0) ? 'SẴN' : (en.alive ? `${Math.ceil(en.j4PassiveCd)}s` : '');
      const myFlag = state.j4Flags.find(f => f.owner === pl);
      document.getElementById('stk-Q').textContent = (myFlag && dist(pl.x, pl.y, myFlag.x, myFlag.y) <= 325) ? 'E-Q' : '';
      document.getElementById('stk-E').textContent = isNearJ4Flag(pl) ? '+32%' : '+16%';
    } else if (pl.id === 'ezreal') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.ezStacks > 0 ? `x${pl.ezStacks}` : '';
      document.getElementById('stk-Q').textContent = '';
    } else if (pl.id === 'yasuo') {
      document.getElementById('res-fill').style.width = `${pl.flow}%`;
      document.getElementById('res-fill').style.background = pl.flow >= 100 ? 'linear-gradient(180deg,#ffffff,#7ef9ff)' : 'linear-gradient(180deg,#5ce1e6,#1d8bb8)';
      const fl = Math.floor(pl.flow);
      document.getElementById('res-text').textContent = `${fl < 10 ? '0' : ''}${fl} / 100`;
      document.getElementById('stk-P').textContent = pl.flow >= 100 ? 'MAX' : '';
      document.getElementById('stk-Q').textContent = pl.qStacks > 0 ? `${pl.qStacks}/2` : '';
    } else if (pl.id === 'olaf') {
      const ragePct = Math.round(clamp((1 - pl.hp / pl.maxHp) / 0.7, 0, 1) * 100);
      document.getElementById('res-fill').style.width = `${ragePct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#fb923c,#dc2626)';
      document.getElementById('res-text').textContent = `Điên Cuồng: ${ragePct}%`;
      document.getElementById('stk-P').textContent = ragePct > 0 ? `+${Math.round(ragePct * 0.58)}%` : '';
      document.getElementById('stk-Q').textContent = pl.axeOut ? 'RÌU' : '';
    } else if (pl.id === 'zed') {
      const enPct = clamp((pl.energy / pl.maxEnergy) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${enPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#fde047,#ca8a04)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.energy)} / ${pl.maxEnergy}`;
      document.getElementById('stk-P').textContent = pl.passiveCd <= 0 ? 'SẴN' : `${Math.ceil(pl.passiveCd)}s`;
      const shCount = state.shadows.filter(s => s.owner === pl).length;
      document.getElementById('stk-Q').textContent = shCount > 0 ? `x${shCount + 1}` : '';
    } else if (pl.id === 'leesin') {
      const enPct = clamp((pl.energy / pl.maxEnergy) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${enPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#fde047,#ca8a04)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.energy)} / ${pl.maxEnergy}`;
      document.getElementById('stk-P').textContent = pl.flurryStacks > 0 ? `x${pl.flurryStacks}` : '';
      document.getElementById('stk-Q').textContent = (pl.qMarkTarget && pl.qMarkTimer > 0) ? 'Q2' : '';
    } else if (pl.id === 'trundle') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = isInFrozenDomain(pl) ? '+25%' : (pl.passiveCd <= 0 ? 'SẴN' : `${Math.ceil(pl.passiveCd)}s`);
      document.getElementById('stk-Q').textContent = pl.qEmpowered > 0 ? 'CẮN' : '';
    } else if (pl.id === 'xinzhao') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = `${pl.pStacks}/3`;
      document.getElementById('stk-Q').textContent = pl.qCharges > 0 ? `${pl.qCharges}` : '';
    } else if (pl.id === 'vayne') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.vayneStealthTimer > 0 ? 'ẨN' : (pl.vayneRTimer > 0 ? '+30%' : '');
      document.getElementById('stk-Q').textContent = pl.vayneQEmpowered > 0 ? 'BẠC' : '';
      const wt = pl.vayneWTarget;
      document.getElementById('stk-W').textContent = (wt && wt.alive && wt.silverStacks > 0 && wt.silverTimer > 0) ? `${wt.silverStacks}/3` : '';
      if (pl.vayneRTimer > 0) document.getElementById('stk-R').textContent = `${Math.ceil(pl.vayneRTimer)}s`;
    } else if (pl.id === 'yone') {
      if (pl.yoneBody) {
        document.getElementById('res-fill').style.width = `${clamp((pl.yoneBody.timer / pl.yoneBody.maxTimer) * 100, 0, 100)}%`;
        document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#d8b4fe,#be123c)';
        document.getElementById('res-text').textContent = `Xuất Hồn: ${pl.yoneBody.timer.toFixed(1)}s · Tích ${Math.round(pl.yoneBody.storedDmg)}`;
      } else if (pl.yoneQStacks >= 2) {
        document.getElementById('res-fill').style.width = '100%';
        document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#e0f2fe,#0284c7)';
        document.getElementById('res-text').textContent = 'Tử Kiếm Q3 · Lốc xoáy sẵn sàng';
      } else {
        document.getElementById('res-fill').style.width = '100%';
        document.getElementById('res-fill').style.background = pl.yoneAttackCount === 1 ? 'linear-gradient(180deg,#fb7185,#9f1239)' : 'linear-gradient(180deg,#94a3b8,#475569)';
        document.getElementById('res-text').textContent = pl.yoneAttackCount === 1 ? 'Kiếm Azakana (50% Phép)' : 'Kiếm Thép · Không tiêu hao';
      }
      document.getElementById('stk-P').textContent = pl.yoneAttackCount === 1 ? 'QUỶ' : '';
      document.getElementById('stk-Q').textContent = pl.yoneQStacks > 0 ? `${pl.yoneQStacks}/2` : '';
      if (pl.yoneBody) document.getElementById('stk-E').textContent = `${pl.yoneBody.timer.toFixed(1)}s`;
    } else if (pl.id === 'riven') {
      document.getElementById('res-fill').style.width = `${clamp((pl.rivenPStacks / 3) * 100, 0, 100)}%`;
      document.getElementById('res-fill').style.background = pl.rivenRTimer > 0 ? 'linear-gradient(180deg,#bbf7d0,#16a34a)' : 'linear-gradient(180deg,#4ade80,#15803d)';
      document.getElementById('res-text').textContent = pl.rivenRTimer > 0
        ? `Lưu Đày (${pl.rivenRTimer.toFixed(1)}s) · Cổ Ngữ ${pl.rivenPStacks}/3`
        : `Kiếm Cổ Ngữ: ${pl.rivenPStacks} / 3`;
      document.getElementById('stk-P').textContent = pl.rivenPStacks > 0 ? `x${pl.rivenPStacks}` : '';
      document.getElementById('stk-Q').textContent = pl.rivenQStep > 0 ? `Q${pl.rivenQStep + 1}` : '';
      if (pl.rivenRTimer > 0) document.getElementById('stk-R').textContent = (pl.rivenR2Ready && pl.rivenR1Age >= 0.35) ? 'R2' : `${Math.ceil(pl.rivenRTimer)}s`;
    } else if (pl.id === 'rammus') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.rammusWTimer > 0 ? 'x1.5' : `+${Math.round(12 + pl.level * 2.5 + st.armor * 0.24)}`;
      document.getElementById('stk-Q').textContent = pl.rammusQTimer > 0 ? (pl.rammusQAge >= 0.35 ? 'HỦY' : `${pl.rammusQTimer.toFixed(1)}s`) : '';
      if (pl.rammusWTimer > 0) document.getElementById('stk-W').textContent = pl.rammusWAge >= 0.45 ? 'TẮT' : `${pl.rammusWTimer.toFixed(1)}s`;
      if (pl.rammusETimer > 0) document.getElementById('stk-E').textContent = `${pl.rammusETimer.toFixed(1)}s`;
    } else if (pl.id === 'leblanc') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.lbPassiveCd <= 0 ? 'SẴN' : `${Math.ceil(pl.lbPassiveCd)}s`;
      document.getElementById('stk-Q').textContent = '';
      if (pl.lbWPad) document.getElementById('stk-W').textContent = pl.lbWRecastCd <= 0 ? 'VỀ' : `${pl.lbWPad.life.toFixed(1)}s`;
      document.getElementById('stk-R').textContent = pl.lbRPad ? (pl.lbRRecastCd <= 0 ? 'VỀ' : `${pl.lbRPad.life.toFixed(1)}s`) : (pl.lbLastSkill ? `R-${pl.lbLastSkill}` : '');
    } else if (pl.id === 'locke') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.lockeSouls > 0 ? `${pl.lockeSouls}` : '';
      document.getElementById('stk-Q').textContent = pl.lockeQCharges > 0 ? `${pl.lockeQCharges}` : '';
      if (pl.lockeWTimer > 0) document.getElementById('stk-W').textContent = pl.lockeWAge >= 0.8 ? 'HỒI' : `${pl.lockeWTimer.toFixed(1)}s`;
      document.getElementById('stk-R').textContent = `${Math.min(32, 14 + 3 * pl.lockeSouls)}%`;
    } else if (pl.id === 'shyvana') {
      const fPct = clamp(pl.shyFury, 0, 100);
      document.getElementById('res-fill').style.width = `${fPct}%`;
      document.getElementById('res-fill').style.background = (pl.shyDragon || pl.shyFury >= 100) ? 'linear-gradient(180deg,#fde047,#dc2626)' : 'linear-gradient(180deg,#fb923c,#c2410c)';
      document.getElementById('res-text').textContent = pl.shyDragon ? `DẠNG RỒNG (${Math.floor(pl.shyFury)})` : `Nộ Long: ${Math.floor(pl.shyFury)} / 100`;
      document.getElementById('stk-P').textContent = pl.shyStacks > 0 ? `+${Math.round(pl.shyStacks * 1.5)}` : '';
      document.getElementById('stk-Q').textContent = pl.shyQCharges > 0 ? `x${pl.shyQCharges}` : '';
      if (pl.shyWTimer > 0) document.getElementById('stk-W').textContent = pl.shyWAge >= 0.8 ? 'NỔ' : `${pl.shyWTimer.toFixed(1)}s`;
      document.getElementById('stk-R').textContent = pl.shyDragon ? 'RỒNG' : (pl.shyFury >= 100 ? 'SẴN' : `${Math.floor(pl.shyFury)}`);
    } else if (pl.id === 'blitzcrank') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.blitzPassiveCd <= 0 ? 'SẴN' : `${Math.ceil(pl.blitzPassiveCd)}s`;
      document.getElementById('stk-Q').textContent = '';
      if (pl.blitzWTimer > 0) document.getElementById('stk-W').textContent = `${pl.blitzWTimer.toFixed(1)}s`;
      else if (pl.blitzWSlowTimer > 0) document.getElementById('stk-W').textContent = 'CHẬM';
      if (pl.blitzEEmpowered > 0) document.getElementById('stk-E').textContent = 'ĐẤM';
      if (pl.cds.R <= 0) document.getElementById('stk-R').textContent = 'SÉT';
    } else if (pl.id === 'lucian') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = pl.lucianPassive > 0 ? 'x2' : '';
      document.getElementById('stk-Q').textContent = '';
      if (pl.lucianWMsTimer > 0) document.getElementById('stk-W').textContent = '+30%';
      if (pl.lucianR) document.getElementById('stk-R').textContent = `${pl.lucianR.timer.toFixed(1)}s`;
    } else if (pl.id === 'naafiri') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      const myH = state.naafiriHounds.filter(h => h.owner === pl).length;
      document.getElementById('stk-P').textContent = `${myH}/${getNaafiriMaxHounds(pl)}`;
      document.getElementById('stk-Q').textContent = pl.naafiriQWindow > 0 ? 'Q2' : '';
      if (pl.naafiriWTimer > 0) document.getElementById('stk-W').textContent = `${pl.naafiriWTimer.toFixed(1)}s`;
      if (pl.naafiriRRecast > 0) document.getElementById('stk-R').textContent = 'R2';
      else if (pl.naafiriRMarkWindow > 0) document.getElementById('stk-R').textContent = `${pl.naafiriRMarkWindow.toFixed(1)}s`;
    } else if (pl.id === 'jayce') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      const isH = pl.jayceForm === 'hammer';
      document.getElementById('stk-P').textContent = pl.jayceFormProc > 0 ? (isH ? '+PHÉP' : 'PHÁ') : '';
      document.getElementById('stk-Q').textContent = '';
      if (pl.jayceWCharges > 0) document.getElementById('stk-W').textContent = `x${pl.jayceWCharges}`;
      else if (pl.jayceWTimer > 0) document.getElementById('stk-W').textContent = `${pl.jayceWTimer.toFixed(1)}s`;
      if (pl.jayceGateMs > 0) document.getElementById('stk-E').textContent = '+TỐC';
      document.getElementById('stk-R').textContent = isH ? 'BÚA' : 'PHÁO';
    } else if (pl.id === 'ahri') {
      const manaPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
      document.getElementById('res-fill').style.width = `${manaPct}%`;
      document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
      document.getElementById('res-text').textContent = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      document.getElementById('stk-P').textContent = '';
      document.getElementById('stk-Q').textContent = '';
      if (pl.ahriWTimer > 0) document.getElementById('stk-W').textContent = `${pl.ahriWTimer.toFixed(1)}s`;
      const ahriRCharges = Number.isFinite(pl.ahriRCharges) ? Math.max(0, pl.ahriRCharges) : 0;
      if (pl.ahriRUntil > 0) {
        document.getElementById('stk-R').textContent = ahriRCharges > 0 ? `x${ahriRCharges}` : `${Math.ceil(pl.ahriRUntil)}s`;
      }
    } else if (pl.id === 'katarina') {
      const myDags = state.daggers.filter(d => d.owner === pl).length;
      if (pl.rChannel) {
        document.getElementById('res-fill').style.width = `${(pl.rChannel.timer / pl.rChannel.maxTimer) * 100}%`;
        document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#fda4af,#e11d48)';
        document.getElementById('res-text').textContent = `Bông Sen: ${pl.rChannel.timer.toFixed(1)}s`;
      } else {
        document.getElementById('res-fill').style.width = '100%';
        document.getElementById('res-fill').style.background = 'linear-gradient(180deg,#be123c,#881337)';
        document.getElementById('res-text').textContent = myDags > 0 ? `Phi Dao trên sân: ${myDags}` : 'Ác Kiếm — Không tiêu hao';
      }
      document.getElementById('stk-P').textContent = myDags > 0 ? `x${myDags}` : '';
      document.getElementById('stk-Q').textContent = '';
    } else {
      const resLabel = (plPlugin && plPlugin.info && plPlugin.info.res) || '';
      let resPct = 100;
      let resBg = 'linear-gradient(180deg,#64748b,#334155)';
      let resTxt = resLabel || 'Không tiêu hao';
      if (/NĂNG LƯỢNG/i.test(resLabel) && pl.maxMana > 0) {
        resPct = clamp((pl.mana / pl.maxMana) * 100, 0, 100);
        resBg = 'linear-gradient(180deg,#38bdf8,#1d4ed8)';
        resTxt = `${Math.floor(pl.mana)} / ${pl.maxMana}`;
      } else if (/NỘI NĂNG/i.test(resLabel) && pl.maxEnergy > 0) {
        resPct = clamp((pl.energy / pl.maxEnergy) * 100, 0, 100);
        resBg = 'linear-gradient(180deg,#fde047,#ca8a04)';
        resTxt = `${Math.floor(pl.energy)} / ${pl.maxEnergy}`;
      }
      if (pluginHud) {
        if (Number.isFinite(pluginHud.resPct)) resPct = clamp(pluginHud.resPct, 0, 100);
        if (pluginHud.resColor) resBg = pluginHud.resColor;
        if (pluginHud.resText !== undefined) resTxt = String(pluginHud.resText);
      }
      document.getElementById('res-fill').style.width = `${resPct}%`;
      document.getElementById('res-fill').style.background = resBg;
      document.getElementById('res-text').textContent = resTxt;
      document.getElementById('stk-P').textContent = '';
      document.getElementById('stk-Q').textContent = '';
      if (pluginHud && pluginHud.stacks) {
        for (const s of ['P', 'Q', 'W', 'E', 'R']) {
          if (pluginHud.stacks[s] !== undefined) {
            document.getElementById(`stk-${s}`).textContent = String(pluginHud.stacks[s]);
          }
        }
      }
    }

    const wSh = pl.id === 'zed' ? getActiveShadow(pl, 'W') : null;
    const rSh = pl.id === 'zed' ? getActiveShadow(pl, 'R') : null;
    const j4Cat = pl.id === 'jarvaniv' ? state.cataclysms.find(ct => ct.owner === pl) : null;
    const jaxERecast = pl.id === 'jax' && pl.jaxETimer > 0 && pl.jaxEAge >= 0.75;
    const leeQ2 = pl.id === 'leesin' && pl.qMarkTarget && pl.qMarkTarget.alive && pl.qMarkTimer > 0;
    const leeW2 = pl.id === 'leesin' && pl.wRecastTimer > 0;
    const leeE2 = pl.id === 'leesin' && pl.eRecastTimer > 0;
    const yoneE2 = pl.id === 'yone' && pl.yoneBody && pl.yoneBody.age >= 0.45;
    const rivenQWin = pl.id === 'riven' && pl.rivenQStep > 0 && pl.rivenQWindow > 0;
    const rivenR2 = pl.id === 'riven' && pl.rivenRTimer > 0 && pl.rivenR2Ready && pl.rivenR1Age >= 0.35;
    const rammusQ2 = pl.id === 'rammus' && pl.rammusQTimer > 0 && pl.rammusQAge >= 0.35;
    const rammusW2 = pl.id === 'rammus' && pl.rammusWTimer > 0 && pl.rammusWAge >= 0.45;
    const lbW2 = pl.id === 'leblanc' && pl.lbWPad && pl.lbWRecastCd <= 0;
    const lbR2 = pl.id === 'leblanc' && pl.lbRPad && pl.lbRRecastCd <= 0;
    const lockeQ2 = pl.id === 'locke' && pl.lockeQCharges > 0 && pl.lockeQWindow > 0;
    const lockeW2 = pl.id === 'locke' && pl.lockeWTimer > 0 && pl.lockeWAge >= 0.8;
    const shyW2 = pl.id === 'shyvana' && pl.shyWTimer > 0 && pl.shyWAge >= 0.8;
    const lucianR2 = pl.id === 'lucian' && pl.lucianR && (pl.lucianR.maxTimer - pl.lucianR.timer >= 0.35);
    const naafiriQ2 = pl.id === 'naafiri' && pl.naafiriQWindow > 0 && pl.naafiriQSubCd <= 0;
    const naafiriR2 = pl.id === 'naafiri' && pl.naafiriRRecast > 0;

    for (const k of ['Q', 'W', 'E', 'R', 'D', 'F']) {
      const cd = pl.cds[k];
      const mask = document.getElementById(`cd-${k}`);
      const slotEl = mask.parentElement;
      const pluginRecast = !!(plPlugin && typeof plPlugin.canRecast === 'function' && plPlugin.canRecast(pl, k, champApi));
      const isRecastReady = (k === 'W' && (wSh || leeW2 || rammusW2 || lbW2 || lockeW2 || shyW2))
        || (k === 'R' && ((rSh && rSh.age >= 0.45) || (j4Cat && j4Cat.age >= 0.45) || rivenR2 || lbR2 || lucianR2 || naafiriR2))
        || (k === 'Q' && (leeQ2 || rivenQWin || rammusQ2 || lockeQ2 || naafiriQ2)) || (k === 'E' && (leeE2 || jaxERecast || yoneE2))
        || pluginRecast;

      const ahriRLockout = pl.id === 'ahri' && k === 'R' && pl.ahriRUntil > 0 && pl.ahriRCharges > 0 && pl.ahriRRecastCd > 0;
      const pluginCdOverride = (pluginHud && pluginHud.cdOverride && Number.isFinite(pluginHud.cdOverride[k]) && pluginHud.cdOverride[k] > 0) ? pluginHud.cdOverride[k] : 0;
      if (ahriRLockout) { mask.style.opacity = '1'; mask.textContent = pl.ahriRRecastCd.toFixed(1); }
      else if (pluginCdOverride > 0) { mask.style.opacity = '1'; mask.textContent = pluginCdOverride >= 10 ? Math.ceil(pluginCdOverride) : pluginCdOverride.toFixed(1); }
      else if (cd > 0 && !isRecastReady) { mask.style.opacity = '1'; mask.textContent = cd >= 10 ? Math.ceil(cd) : cd.toFixed(1); }
      else mask.style.opacity = '0';
      slotEl.classList.remove('ready-glow', 'shadow-glow', 'ult-glow', 'crimson-glow', 'emerald-glow', 'amber-glow', 'magenta-glow', 'slate-glow', 'ember-glow', 'volt-glow', 'light-glow', 'darkin-glow', 'hextech-glow', 'disabled-slot');

      if (!pl.alive) { slotEl.classList.add('disabled-slot'); continue; }

      if (k === 'D' || k === 'F') {
        const spId = pl.spells[k];
        const stkEl = document.getElementById(`stk-${k}`);
        if (stkEl) stkEl.textContent = spId === 'smite' ? `${450 + (pl.level - 1) * 45}` : '';
        if (spId === 'ghost' && pl.ghostTimer > 0) slotEl.classList.add('ready-glow');
        if (spId === 'smite' && cd <= 0) {
          const hasSmiteTarget = (en.alive && en.untargetableTimer <= 0 && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 440)
            || state.minions.some(m => m.alive && m.team !== pl.team && dist(pl.x, pl.y, m.x, m.y) <= 440)
            || (state.gameMode === '5v5' && state.neutralMonsters.some(nm => nm.alive && nm.untargetableTimer <= 0 && dist(pl.x, pl.y, nm.x, nm.y) <= 440));
          if (hasSmiteTarget) slotEl.classList.add('amber-glow');
        }
        continue;
      }

      if (pl.id === 'masteryi') {
        const hasYiQTgt = (en.alive && en.untargetableTimer <= 0 && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 355)
          || state.minions.some(m => m.alive && m.team !== pl.team && dist(pl.x, pl.y, m.x, m.y) <= 355)
          || (state.gameMode === '5v5' && state.neutralMonsters.some(nm => nm.alive && nm.untargetableTimer <= 0 && dist(pl.x, pl.y, nm.x, nm.y) <= 355));
        if (k === 'Q' && cd <= 0 && hasYiQTgt && pl.mana >= 50) slotEl.classList.add('ready-glow');
        if (k === 'W' && pl.yiMeditate) slotEl.classList.add('ready-glow');
        if (k === 'E' && pl.yiWujuTimer > 0) slotEl.classList.add('ult-glow');
        if (k === 'R' && pl.yiHighlanderTimer > 0) slotEl.classList.add('ult-glow');
        const yiCost = { Q: 50, W: 40, E: 0, R: 80 };
        if (cd <= 0 && pl.mana < yiCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'jax') {
        if (k === 'W' && pl.jaxWEmpowered > 0) slotEl.classList.add('ready-glow');
        if (k === 'E' && pl.jaxETimer > 0) slotEl.classList.add('shadow-glow');
        if (k === 'R' && pl.jaxRBuffTimer > 0) slotEl.classList.add('ult-glow');
        const jaxCost = { Q: 55, W: 30, E: jaxERecast ? 0 : 55, R: 80 };
        if (cd <= 0 && !isRecastReady && pl.mana < jaxCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'jarvaniv') {
        const myFlag = state.j4Flags.find(f => f.owner === pl);
        if (k === 'Q' && cd <= 0 && myFlag && dist(pl.x, pl.y, myFlag.x, myFlag.y) <= 325 && pl.mana >= 45) slotEl.classList.add('ready-glow');
        if (k === 'R' && j4Cat && j4Cat.age >= 0.45) { slotEl.classList.add('ult-glow'); document.getElementById('stk-R').textContent = 'HỦY'; }
        else if (k === 'R' && cd <= 0 && en.alive && dist(pl.x, pl.y, en.x, en.y) <= 345 && pl.mana >= 80) slotEl.classList.add('ult-glow');
        const jCost = { Q: 45, W: 30, E: 55, R: j4Cat ? 0 : 80 };
        if (cd <= 0 && !isRecastReady && pl.mana < jCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'ezreal') {
        const redTurret = getEnemyTurret('blue');
        const wMarked = (en.alive && en.wFluxTimer > 0 && en.wFluxOwner === pl) || (redTurret.alive && redTurret.wFluxTimer > 0 && redTurret.wFluxOwner === pl);
        if (wMarked && (k === 'Q' || k === 'E') && cd <= 0) slotEl.classList.add('ready-glow');
        if (k === 'R' && cd <= 0 && pl.mana >= 80 && en.alive && en.hp < en.maxHp * 0.45) slotEl.classList.add('ult-glow');
        const ezCost = { Q: 28, W: 45, E: 70, R: 80 };
        if (cd <= 0 && pl.mana < ezCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'leesin') {
        if (k === 'Q' && leeQ2) slotEl.classList.add('ready-glow');
        if (k === 'W' && leeW2) { slotEl.classList.add('ready-glow'); document.getElementById('stk-W').textContent = 'W2'; }
        if (k === 'E' && leeE2) { slotEl.classList.add('ready-glow'); document.getElementById('stk-E').textContent = 'E2'; }
        if (k === 'R' && cd <= 0 && en.alive && dist(pl.x, pl.y, en.x, en.y) <= 125 + en.r) slotEl.classList.add('ult-glow');
        const lCost = { Q: leeQ2 ? 25 : 50, W: leeW2 ? 25 : 50, E: leeE2 ? 25 : 50, R: 0 };
        if ((cd <= 0 || isRecastReady) && pl.energy < lCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'yasuo') {
        if (k === 'Q' && pl.qStacks >= 2 && cd <= 0) slotEl.classList.add('ready-glow');
        if (k === 'R') {
          if (en.alive && en.airborneTimer > 0 && cd <= 0) slotEl.classList.add('ult-glow');
          else if (cd <= 0) slotEl.classList.add('disabled-slot');
        }
      } else if (pl.id === 'olaf') {
        if (k === 'R' && pl.rBuffTimer > 0) slotEl.classList.add('ult-glow');
      } else if (pl.id === 'zed') {
        if (k === 'W' && wSh) { slotEl.classList.add('shadow-glow'); document.getElementById('stk-W').textContent = 'ĐỔI'; }
        if (k === 'R' && rSh && rSh.age >= 0.45) { slotEl.classList.add('ult-glow'); document.getElementById('stk-R').textContent = 'ĐỔI'; }
        else if (k === 'R' && cd <= 0 && en.alive && dist(pl.x, pl.y, en.x, en.y) <= 365) slotEl.classList.add('ult-glow');
        const costMap = { Q: 55, W: wSh ? 0 : 35, E: 40, R: 0 };
        if (cd <= 0 && !isRecastReady && pl.energy < costMap[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'trundle') {
        if (k === 'Q' && pl.qEmpowered > 0) slotEl.classList.add('ready-glow');
        if (k === 'W' && isInFrozenDomain(pl)) { slotEl.classList.add('ready-glow'); document.getElementById('stk-W').textContent = 'BĂNG'; }
        if (k === 'R' && pl.subjugate) { slotEl.classList.add('ult-glow'); document.getElementById('stk-R').textContent = `${Math.ceil(pl.subjugate.totalT)}s`; }
        else if (k === 'R' && cd <= 0 && en.alive && dist(pl.x, pl.y, en.x, en.y) <= 365 && pl.mana >= 80) slotEl.classList.add('ult-glow');
        const mCost = { Q: 20, W: 40, E: 60, R: 80 };
        if (cd <= 0 && pl.mana < mCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'xinzhao') {
        if (k === 'Q' && pl.qCharges > 0) slotEl.classList.add('ready-glow');
        if (k === 'E' && cd <= 0 && en.alive && en.challengedTimer > 0 && dist(pl.x, pl.y, en.x, en.y) <= 450 && pl.mana >= 45) {
          slotEl.classList.add('ready-glow'); document.getElementById('stk-E').textContent = 'XA';
        }
        if (k === 'R' && pl.rGuardTimer > 0) { slotEl.classList.add('ult-glow'); document.getElementById('stk-R').textContent = `${Math.ceil(pl.rGuardTimer)}s`; }
        const xCost = { Q: 30, W: 50, E: 45, R: 80 };
        if (cd <= 0 && pl.mana < xCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'katarina') {
        const myDags = state.daggers.filter(d => d.owner === pl && dist(pl.x, pl.y, d.x, d.y) <= 390);
        if (k === 'E' && cd <= 0 && myDags.length > 0) { slotEl.classList.add('crimson-glow'); document.getElementById('stk-E').textContent = 'DAO'; }
        if (k === 'R') {
          if (pl.rChannel) { slotEl.classList.add('crimson-glow'); document.getElementById('stk-R').textContent = `${pl.rChannel.timer.toFixed(1)}s`; }
          else if (cd <= 0 && en.alive && dist(pl.x, pl.y, en.x, en.y) <= 255) slotEl.classList.add('crimson-glow');
          else if (cd <= 0) slotEl.classList.add('disabled-slot');
        }
      } else if (pl.id === 'vayne') {
        if (k === 'Q' && (pl.vayneQEmpowered > 0 || pl.vayneStealthTimer > 0)) slotEl.classList.add('shadow-glow');
        if (k === 'E' && cd <= 0 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 360 && wouldCondemnHitWall(pl, en)) {
          slotEl.classList.add('ready-glow'); document.getElementById('stk-E').textContent = 'GHIM';
        }
        if (k === 'R' && pl.vayneRTimer > 0) slotEl.classList.add('ult-glow');
        const vCost = { Q: 30, W: 0, E: 70, R: 80 };
        if (cd <= 0 && pl.mana < vCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'yone') {
        if (k === 'Q' && pl.yoneQStacks >= 2 && cd <= 0) slotEl.classList.add('ready-glow');
        if (k === 'E' && yoneE2) { slotEl.classList.add('shadow-glow'); document.getElementById('stk-E').textContent = 'VỀ'; }
        else if (k === 'E' && pl.yoneBody) slotEl.classList.add('shadow-glow');
        if (k === 'R' && cd <= 0 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 430) slotEl.classList.add('ult-glow');
      } else if (pl.id === 'riven') {
        if (k === 'Q' && rivenQWin) slotEl.classList.add('emerald-glow');
        if (k === 'R' && rivenR2) slotEl.classList.add('emerald-glow');
        else if (k === 'R' && pl.rivenRTimer > 0) slotEl.classList.add('ult-glow');
      } else if (pl.id === 'rammus') {
        if (k === 'Q' && pl.rammusQTimer > 0) slotEl.classList.add('amber-glow');
        if (k === 'W' && pl.rammusWTimer > 0) slotEl.classList.add('amber-glow');
        if (k === 'E' && pl.rammusETimer > 0) slotEl.classList.add('amber-glow');
        const rRange = clamp(240 + (st.ms - 220) * 1.15, 240, 480);
        if (k === 'R' && cd <= 0 && pl.mana >= 80 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= rRange) slotEl.classList.add('amber-glow');
        const rCost = { Q: rammusQ2 ? 0 : 40, W: rammusW2 ? 0 : 35, E: 45, R: 80 };
        if (cd <= 0 && !isRecastReady && pl.mana < rCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'leblanc') {
        if (k === 'W' && pl.lbWPad) slotEl.classList.add('magenta-glow');
        if (k === 'R') {
          if (pl.lbRPad) slotEl.classList.add('magenta-glow');
          else if (!pl.lbLastSkill) slotEl.classList.add('disabled-slot');
          else if (cd <= 0) slotEl.classList.add('magenta-glow');
        }
        const lbCost = { Q: 45, W: pl.lbWPad ? 0 : 55, E: 50, R: 0 };
        if (cd <= 0 && !isRecastReady && pl.mana < lbCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'locke') {
        if (k === 'Q' && pl.lockeQCharges > 0) slotEl.classList.add('slate-glow');
        if (k === 'W' && pl.lockeWTimer > 0) slotEl.classList.add('slate-glow');
        if (k === 'R' && cd <= 0 && pl.mana >= 90 && en.alive && dist(pl.x, pl.y, en.x, en.y) <= 440) slotEl.classList.add('slate-glow');
        const lckCost = { Q: pl.lockeQCharges > 0 ? 0 : 55, W: pl.lockeWTimer > 0 ? 0 : 55, E: 45, R: 90 };
        if (cd <= 0 && !isRecastReady && pl.mana < lckCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'shyvana') {
        if (k === 'Q' && pl.shyQCharges > 0) slotEl.classList.add('ember-glow');
        if (k === 'W' && pl.shyWTimer > 0) slotEl.classList.add('ember-glow');
        if (k === 'R') {
          if (pl.shyDragon || (cd <= 0 && pl.shyFury >= 100)) slotEl.classList.add('ember-glow');
          else if (cd <= 0 && pl.shyFury < 100) slotEl.classList.add('disabled-slot');
        }
      } else if (pl.id === 'blitzcrank') {
        if (k === 'Q' && cd <= 0 && pl.mana >= 85 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 475) slotEl.classList.add('volt-glow');
        if (k === 'W' && pl.blitzWTimer > 0) slotEl.classList.add('volt-glow');
        if (k === 'E' && pl.blitzEEmpowered > 0) slotEl.classList.add('volt-glow');
        if (k === 'R' && cd <= 0 && pl.mana >= 85 && en.alive && dist(pl.x, pl.y, en.x, en.y) <= 215) slotEl.classList.add('volt-glow');
        const bzCost = { Q: 85, W: 60, E: 25, R: 85 };
        if (cd <= 0 && pl.mana < bzCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'lucian') {
        if (k === 'Q' && cd <= 0 && pl.mana >= 50 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 285) slotEl.classList.add('light-glow');
        if (k === 'W' && pl.lucianWMsTimer > 0) slotEl.classList.add('light-glow');
        if (k === 'R' && pl.lucianR) slotEl.classList.add('light-glow');
        const luCost = { Q: 50, W: 50, E: 35, R: pl.lucianR ? 0 : 85 };
        if (cd <= 0 && !isRecastReady && pl.mana < luCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'naafiri') {
        if (k === 'Q' && naafiriQ2) slotEl.classList.add('darkin-glow');
        if (k === 'W' && pl.naafiriWTimer > 0) slotEl.classList.add('darkin-glow');
        if (k === 'R' && (naafiriR2 || (cd <= 0 && pl.mana >= 85 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 490))) slotEl.classList.add('darkin-glow');
        const nfCost = { Q: naafiriQ2 ? 0 : 45, W: 60, E: 45, R: naafiriR2 ? 0 : 85 };
        if ((cd <= 0 || isRecastReady) && pl.mana < nfCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'jayce') {
        const isH = pl.jayceForm === 'hammer';
        if (k === 'Q' && !isH && cd <= 0 && pl.mana >= 50 && state.jayceGates.some(g => g.owner === pl)) slotEl.classList.add('hextech-glow');
        if (k === 'Q' && isH && cd <= 0 && pl.mana >= 50 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 330) slotEl.classList.add('hextech-glow');
        if (k === 'W' && (pl.jayceWCharges > 0 || pl.jayceWTimer > 0)) slotEl.classList.add('hextech-glow');
        if (k === 'E' && isH && cd <= 0 && pl.mana >= 50 && en.alive && !isUnitStealthed(en) && dist(pl.x, pl.y, en.x, en.y) <= 128) slotEl.classList.add('hextech-glow');
        if (k === 'R' && pl.jayceFormProc > 0) slotEl.classList.add('hextech-glow');
        const jcCost = { Q: 50, W: 40, E: 50, R: 0 };
        if (cd <= 0 && pl.mana < jcCost[k]) slotEl.classList.add('disabled-slot');
      } else if (pl.id === 'ahri') {
        if (k === 'W' && pl.ahriWTimer > 0) slotEl.classList.add('ready-glow');
        if (k === 'R' && pl.ahriRUntil > 0 && pl.ahriRCharges > 0) slotEl.classList.add('ult-glow');
        const ahriRecastR = pl.ahriRUntil > 0 && pl.ahriRCharges > 0;
        const ahriCost = { Q: 55, W: 35, E: 60, R: ahriRecastR ? 0 : 90 };
        if ((cd <= 0 || isRecastReady) && pl.mana < ahriCost[k]) slotEl.classList.add('disabled-slot');
      } else {
        const VALID_GLOWS = new Set(['ready-glow', 'shadow-glow', 'ult-glow', 'crimson-glow', 'emerald-glow', 'amber-glow', 'magenta-glow', 'slate-glow', 'ember-glow', 'volt-glow', 'light-glow', 'darkin-glow', 'hextech-glow']);
        const glowVal = pluginHud && pluginHud.glows && pluginHud.glows[k];
        if (glowVal === true) slotEl.classList.add(k === 'R' ? 'ult-glow' : 'ready-glow');
        else if (typeof glowVal === 'string' && VALID_GLOWS.has(glowVal)) slotEl.classList.add(glowVal);
        else if (pluginRecast) slotEl.classList.add(k === 'R' ? 'ult-glow' : 'ready-glow');
        if (pluginHud && pluginHud.disabled && pluginHud.disabled[k]) {
          slotEl.classList.add('disabled-slot');
        } else if (cd <= 0 || isRecastReady) {
          const pRes = (plPlugin && plPlugin.info && plPlugin.info.res) || '';
          if (pluginHud && pluginHud.costs && Number.isFinite(pluginHud.costs[k])) {
            if (/NĂNG LƯỢNG/i.test(pRes) && pl.mana < pluginHud.costs[k]) slotEl.classList.add('disabled-slot');
            else if (/NỘI NĂNG/i.test(pRes) && pl.energy < pluginHud.costs[k]) slotEl.classList.add('disabled-slot');
          } else if (plPlugin && plPlugin.manaCosts && Number.isFinite(plPlugin.manaCosts[k]) && pl.mana < plPlugin.manaCosts[k]) {
            slotEl.classList.add('disabled-slot');
          } else if (plPlugin && plPlugin.energyCosts && Number.isFinite(plPlugin.energyCosts[k]) && pl.energy < plPlugin.energyCosts[k]) {
            slotEl.classList.add('disabled-slot');
          }
        }
      }
    }

    const bMask = document.getElementById('cd-B');
    if (bMask) {
      const bSlot = bMask.parentElement;
      const bStk = document.getElementById('stk-B');
      bMask.style.opacity = '0';
      bSlot.classList.remove('ready-glow', 'disabled-slot');
      if (!pl.alive) {
        bSlot.classList.add('disabled-slot');
        if (bStk) bStk.textContent = '';
      } else if (pl.recall) {
        bSlot.classList.add('ready-glow');
        if (bStk) bStk.textContent = `${pl.recall.timer.toFixed(1)}s`;
      } else if (bStk) {
        bStk.textContent = '';
      }
    }

    document.getElementById('st-ad').textContent = Math.round(st.ad);
    document.getElementById('st-arm').textContent = Math.round(st.armor);
    document.getElementById('st-as').textContent = st.as.toFixed(2);
    document.getElementById('st-mr').textContent = Math.round(st.mr);
    document.getElementById('st-ms').textContent = Math.round(st.ms);
    document.getElementById('st-cs').textContent = pl.cs;
  }

  // =========================================================================
  // 15. INPUT HANDLING (CLICK CHAMP / MINION / TURRET, SMART-CAST QWERDF)
  // =========================================================================
  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform((rect.width / VIEW_W) * dpr, 0, 0, (rect.height / VIEW_H) * dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);

  function toWorld(e) {
    const rect = canvas.getBoundingClientRect();
    const vx = (e.clientX - rect.left) * (VIEW_W / rect.width);
    const vy = (e.clientY - rect.top) * (VIEW_H / rect.height);
    return {
      x: camera.x + vx,
      y: camera.y + vy,
      vx, vy
    };
  }

  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('mousemove', e => {
    const p = toWorld(e);
    state.mouse.x = p.x; state.mouse.y = p.y;
    state.mouse.vx = p.vx; state.mouse.vy = p.vy; state.mouse.inCanvas = true;
  });

  function findClickedEnemyEntity(team, wx, wy) {
    let clicked = null;
    let bestOppD = Infinity;
    for (const opp of getEnemyChampions(team)) {
      if (opp && opp.alive && opp.untargetableTimer <= 0 && !isUnitStealthed(opp)) {
        const dc = dist(wx, wy, opp.x, opp.y);
        if (dc <= opp.r + 24 && dc < bestOppD) { bestOppD = dc; clicked = opp; }
      }
    }
    if (!clicked) {
      let bestD = Infinity;
      for (const m of state.minions) {
        if (m.alive && m.team !== team) {
          const dm = dist(wx, wy, m.x, m.y);
          if (dm <= m.r + 16 && dm < bestD) { bestD = dm; clicked = m; }
        }
      }
    }
    if (!clicked && state.gameMode === '5v5') {
      let bestNmD = Infinity;
      for (const nm of state.neutralMonsters) {
        if (nm && nm.alive) {
          const dn = dist(wx, wy, nm.x, nm.y);
          if (dn <= nm.r + 18 && dn < bestNmD) { bestNmD = dn; clicked = nm; }
        }
      }
    }
    if (!clicked) {
      let bestTurD = Infinity;
      for (const tur of getAllTurrets()) {
        if (tur && tur.alive && tur.team !== team) {
          const dtTur = dist(wx, wy, tur.x, tur.y - 24);
          if (dtTur <= tur.r + 28 && dtTur < bestTurD) { bestTurD = dtTur; clicked = tur; }
        }
      }
    }
    return clicked;
  }

  function applyPlayerCommand(team, cmd, isLocal) {
    const pl = state.fighters[team];
    if (!pl || !pl.alive || !cmd) return;
    withFeedback(team === getLocalTeam(), () => {

    if (cmd.type === 'click') {
      if (pl.tauntTimer > 0 || pl.fearTimer > 0 || pl.blitzGrab) return;
      if (pl.rChannel) pl.rChannel = null;
      if (pl.yiMeditate) pl.yiMeditate = null;
      if (pl.recall) pl.recall = null;
      const clicked = findClickedEnemyEntity(team, cmd.wx, cmd.wy);
      if (cmd.btn === 2) {
        const effRange = getEffectiveAttackRange(pl);
        pl.moveTarget = null;
        pl.attackMove = false;
        pl.standAttack = true;
        pl.attackTarget = (clicked && dist(pl.x, pl.y, clicked.x, clicked.y) <= effRange + clicked.r) ? clicked : null;
        if (isLocal) state.clickMarkers.push({ x: pl.x, y: pl.y, attack: true, stand: true, life: 0.40, maxLife: 0.40 });
      } else {
        pl.standAttack = false;
        if (clicked) {
          pl.attackTarget = clicked; pl.moveTarget = null; pl.attackMove = false;
          if (isLocal) state.clickMarkers.push({ x: clicked.x, y: clicked.y, attack: true, life: 0.35, maxLife: 0.35 });
        } else {
          pl.moveTarget = { x: cmd.wx, y: cmd.wy }; pl.attackTarget = null; pl.attackMove = false;
          if (isLocal) state.clickMarkers.push({ x: cmd.wx, y: cmd.wy, attack: false, life: 0.35, maxLife: 0.35 });
        }
      }
    } else if (cmd.type === 'cast') {
      castAbility(pl, cmd.slot, cmd.wx, cmd.wy);
    } else if (cmd.type === 'A') {
      if (pl.tauntTimer > 0 || pl.fearTimer > 0 || pl.blitzGrab) return;
      if (isLocal) state.attackRangeFlash = 0.65;
      if (pl.rChannel) pl.rChannel = null;
      if (pl.yiMeditate) pl.yiMeditate = null;
      if (pl.recall) pl.recall = null;
      const effRange = getEffectiveAttackRange(pl);
      const inRange = getEnemyUnits(pl.team, true).filter(
        eu => !isUnitStealthed(eu) && dist(pl.x, pl.y, eu.x, eu.y) <= effRange + eu.r
      );
      let target = null;
      if (inRange.length > 0 && cmd.inCanvas) {
        let bestCursorD = 260;
        for (const eu of inRange) {
          const ey = eu.isTurret ? eu.y - 24 : eu.y;
          const de = dist(cmd.wx, cmd.wy, eu.x, ey) - eu.r;
          if (de < bestCursorD) { bestCursorD = de; target = eu; }
        }
      }
      if (!target && inRange.length > 0) {
        let bestSelfD = Infinity;
        for (const eu of inRange) {
          const de = dist(pl.x, pl.y, eu.x, eu.y) - eu.r;
          if (de < bestSelfD) { bestSelfD = de; target = eu; }
        }
      }
      pl.moveTarget = null;
      pl.attackMove = false;
      pl.standAttack = true;
      pl.attackTarget = target;
      if (isLocal) {
        if (target) {
          state.clickMarkers.push({ x: target.x, y: target.y, attack: true, life: 0.35, maxLife: 0.35 });
        } else {
          state.clickMarkers.push({ x: pl.x, y: pl.y, attack: true, stand: true, life: 0.40, maxLife: 0.40 });
        }
      }
    } else if (cmd.type === 'S') {
      if (pl.tauntTimer > 0 || pl.fearTimer > 0 || pl.blitzGrab) return;
      pl.rChannel = null; pl.yiMeditate = null; pl.recall = null; pl.moveTarget = null; pl.attackTarget = null; pl.attackMove = false; pl.standAttack = false;
    } else if (cmd.type === 'B') {
      if (pl.recall) return;
      if (pl.airborneTimer > 0 || pl.stunTimer > 0 || pl.tauntTimer > 0 || pl.rootTimer > 0 || pl.fearTimer > 0 || pl.silenceTimer > 0) return;
      if (pl.ultAnim || pl.rDash || pl.eDash || pl.qDash || pl.wDash || pl.kickSlide || pl.rWindup || pl.j4EqDash || pl.jaxQDash || pl.yiAlpha || pl.vayneQDash || pl.yoneQ3Dash || pl.yoneEDash || pl.yoneRWindup || pl.rivenQDash || pl.rivenEDash || pl.rammusRJump || pl.lbWDash || pl.lockeEDash || pl.shyRJump || pl.lucianEDash || pl.naafiriEDash || pl.naafiriRWindup || pl.naafiriRDash || pl.jayceQJump || isPluginDashing(pl) || pl.blitzGrab) return;
      pl.moveTarget = null;
      pl.attackTarget = null;
      pl.attackMove = false;
      pl.standAttack = false;
      pl.rChannel = null;
      pl.yiMeditate = null;
      pl.recall = { timer: 4.5, maxTimer: 4.5, age: 0 };
      addFloatText(pl.x, pl.y - 24, 'BIẾN VỀ... (4.5s)', '#38bdf8', 13.5);
      SFX.recallStart();
    }
    });
  }

  function sendOrApplyCommand(cmd) {
    if (isNetClient()) {
      window.GameNet.send({ t: 'cmd', c: cmd });
    } else {
      applyPlayerCommand(getLocalTeam(), cmd, true);
    }
  }

  function syncArrowKeysToHost() {
    if (!isNetClient()) return;
    const l = !!state.keys.ArrowLeft;
    const r = !!state.keys.ArrowRight;
    const u = !!state.keys.ArrowUp;
    const d = !!state.keys.ArrowDown;
    const sig = `${l ? 1 : 0}${r ? 1 : 0}${u ? 1 : 0}${d ? 1 : 0}`;
    if (sig !== lastSentArrowKey) {
      lastSentArrowKey = sig;
      window.GameNet.send({ t: 'keys', l, r, u, d });
    }
  }

  canvas.addEventListener('mousedown', e => {
    SFX.init();
    if (state.roundOver || state.inChampSelect) return;
    const p = toWorld(e);
    state.mouse.x = p.x; state.mouse.y = p.y;
    state.mouse.vx = p.vx; state.mouse.vy = p.vy; state.mouse.inCanvas = true;
    const pl = getPlayer();
    if (!pl || !pl.alive || pl.tauntTimer > 0 || pl.fearTimer > 0 || pl.blitzGrab) return;

    if (e.button === 2 || e.button === 0) {
      if (isNetClient()) {
        const clicked = findClickedEnemyEntity(pl.team, p.x, p.y);
        if (e.button === 2) {
          state.clickMarkers.push({ x: pl.x, y: pl.y, attack: true, stand: true, life: 0.40, maxLife: 0.40 });
        } else if (clicked) {
          state.clickMarkers.push({ x: clicked.x, y: clicked.y, attack: true, life: 0.35, maxLife: 0.35 });
        } else {
          state.clickMarkers.push({ x: p.x, y: p.y, attack: false, life: 0.35, maxLife: 0.35 });
        }
      }
      sendOrApplyCommand({ type: 'click', btn: e.button, wx: p.x, wy: p.y });
    }
  });

  window.addEventListener('keydown', e => {
    SFX.init();
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    state.keys[e.code] = true;
    if (e.code && e.code.startsWith('Arrow')) syncArrowKeysToHost();

    if (state.inChampSelect) {
      if (e.code === 'Enter') {
        e.preventDefault();
        if (!(isPvPMode() && (!isNetConnected() || isNetClient()))) {
          startMatchFromHost();
        }
      } else if (e.code === 'Escape' && state.matchTime > 0 && !state.roundOver && !isNetClient()) {
        state.inChampSelect = false;
        document.getElementById('champ-select-overlay').style.display = 'none';
        if (isNetHost()) window.GameNet.send({ t: 'resume' });
      }
      return;
    }
    if (state.roundOver && e.code === 'Space') {
      if (isNetClient() || (isPvPMode() && !isNetConnected())) return;
      startMatchFromHost();
      return;
    }

    const pl = getPlayer();
    if (!pl || !pl.alive) return;
    const k = e.key.toUpperCase();
    if (['Q', 'W', 'E', 'R', 'D', 'F'].includes(k)) {
      e.preventDefault();
      sendOrApplyCommand({ type: 'cast', slot: k, wx: state.mouse.x, wy: state.mouse.y });
    } else if (e.code === 'KeyA' || k === 'A') {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      if (pl.tauntTimer > 0 || pl.fearTimer > 0 || pl.blitzGrab) return;
      if (e.repeat) { state.attackRangeFlash = Math.max(state.attackRangeFlash, 0.25); return; }
      if (isNetClient()) state.attackRangeFlash = 0.65;
      sendOrApplyCommand({ type: 'A', wx: state.mouse.x, wy: state.mouse.y, inCanvas: state.mouse.inCanvas });
    } else if (k === 'S') {
      if (pl.tauntTimer > 0 || pl.fearTimer > 0 || pl.blitzGrab) return;
      sendOrApplyCommand({ type: 'S' });
    } else if (e.code === 'KeyB' || k === 'B') {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      e.preventDefault();
      sendOrApplyCommand({ type: 'B' });
    }
  });
  window.addEventListener('keyup', e => {
    state.keys[e.code] = false;
    if (e.code && e.code.startsWith('Arrow')) syncArrowKeysToHost();
  });
  window.addEventListener('blur', () => {
    state.keys = {};
    syncArrowKeysToHost();
  });

  const tooltip = document.getElementById('tooltip');
  document.querySelectorAll('.skill-slot').forEach(slotEl => {
    const slot = slotEl.dataset.slot;
    slotEl.addEventListener('mouseenter', () => {
      const localSpells = getLocalSpells();
      const localChamp = getLocalChampType();
      let m = null;
      if (slot === 'D' || slot === 'F') {
        const sp = SPELL_META[localSpells[slot]];
        if (sp) m = { name: `${sp.name} (${slot})`, meta: sp.meta, desc: sp.desc };
      } else if (slot === 'B') {
        m = { name: 'Biến Về (B)', meta: 'Vận sức: 4.5s | Dịch chuyển về Tế Đàn', desc: 'Vận sức trong 4.5s để dịch chuyển về Tế Đàn và hồi phục nhanh Máu / Năng Lượng / Nội Năng. Di chuyển, dùng chiêu hoặc nhận sát thương sẽ hủy Biến Về.' };
      } else {
        m = SKILL_META[localChamp][slot];
      }
      if (!m) return;
      tooltip.innerHTML = `<div class="tt-title">${m.name}</div><div class="tt-meta">${m.meta}</div><div>${m.desc}</div>`;
      tooltip.style.display = 'block';
    });
    slotEl.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });
    slotEl.addEventListener('mousedown', e => {
      e.stopPropagation(); SFX.init();
      if (slot !== 'P' && !state.roundOver && !state.inChampSelect) {
        const pl = getPlayer();
        if (!pl || !pl.alive) return;
        if (slot === 'B') {
          sendOrApplyCommand({ type: 'B' });
          return;
        }
        const en = getOpponent(pl);
        const enTur = getEnemyTurret(pl.team);
        const tx = (en && en.alive) ? en.x : enTur.x;
        const ty = (en && en.alive) ? en.y : enTur.y;
        sendOrApplyCommand({ type: 'cast', slot, wx: tx, wy: ty });
      }
    });
  });

  document.getElementById('btn-champ-select').addEventListener('click', () => {
    SFX.init(); SFX.uiClick();
    openChampSelect();
    if (isNetHost()) window.GameNet.send({ t: 'lobbyOpen' });
  });
  const championFolderInput = document.getElementById('champion-folder-input');
  document.getElementById('btn-load-champions').addEventListener('click', () => championFolderInput.click());
  championFolderInput.addEventListener('change', async () => {
    const files = Array.from(championFolderInput.files || []).filter(f => /\.js$/i.test(f.name));
    let added = 0, failed = [];
    for (const file of files) {
      const id = file.name.replace(/\.js$/i, '').toLowerCase();
      if (CHAMPIONS[id]) continue;
      try {
        const idsBefore = new Set(Object.keys(CHAMPIONS));
        const code = await file.text();
        const script = document.createElement('script');
        script.textContent = `${code}\n//# sourceURL=${file.name}`;
        document.body.appendChild(script);
        script.remove();
        const addedId = Object.keys(CHAMPIONS).find(key => !idsBefore.has(key));
        const def = addedId && CHAMPIONS[addedId];
        if (!def || !def.info || !def.growth || !def.skills || !def.draw || !def.drawPortrait || !def.drawSkillIcon) {
          if (addedId) {
            delete CHAMPIONS[addedId];
            const invalidIndex = CHAMP_LIST.indexOf(addedId);
            if (invalidIndex >= 0) CHAMP_LIST.splice(invalidIndex, 1);
          }
          failed.push(file.name); continue;
        }
        CHAMPION_LIST.push(def);
        registerChampionRuntime(def);
        added++;
      } catch (err) { failed.push(file.name); console.error('Không nạp được tướng:', file.name, err); }
    }
    if (added) {
      initChampSelectUI();
      refreshChampSelectUI();
    }
    const msg = added
      ? `Đã nạp ${added} tướng mới. Mở sảnh chọn tướng để sử dụng.`
      : 'Không tìm thấy tướng mới hợp lệ trong thư mục đã chọn.';
    alert(failed.length ? `${msg}\nKhông nạp được: ${failed.join(', ')}` : msg);
    championFolderInput.value = '';
  });
  document.getElementById('btn-mode').addEventListener('click', () => {
    SFX.init(); SFX.uiClick();
    setGameMode(state.gameMode === '1v1' ? '5v5' : '1v1', true);
  });
  document.getElementById('btn-swap').addEventListener('click', () => {
    SFX.init();
    const idx = (CHAMP_LIST.indexOf(state.playerType) + 1) % CHAMP_LIST.length;
    state.playerType = CHAMP_LIST[idx];
    refreshChampSelectUI();
    resetRound(true);
  });
  document.getElementById('btn-enemy').addEventListener('click', () => {
    SFX.init();
    const idx = (CHAMP_LIST.indexOf(state.enemyType) + 1) % CHAMP_LIST.length;
    state.enemyType = CHAMP_LIST[idx];
    state.enemySpells = { D: CHAMP_INFO[state.enemyType].spells[0], F: CHAMP_INFO[state.enemyType].spells[1] };
    refreshChampSelectUI();
    resetRound(true);
  });
  document.getElementById('btn-ai').addEventListener('click', () => {
    SFX.init();
    state.aiEnabled = !state.aiEnabled;
    const btn = document.getElementById('btn-ai');
    btn.textContent = `AI: ${state.aiEnabled ? 'Bật' : 'Tắt'}`;
    btn.classList.toggle('off-state', !state.aiEnabled);
    const ai = getEnemy();
    if (!state.aiEnabled) {
      for (const ch of getAllChampions()) {
        if (ch && !ch.isPlayerControlled) {
          ch.moveTarget = null; ch.attackTarget = null; ch.rChannel = null; ch.yiMeditate = null;
        }
      }
      if (ai && ai.alive && !state.inChampSelect) addFloatText(ai.x, ai.y - 20, 'AI ĐÃ TẮT', '#cbd5e1', 13);
    } else if (ai) {
      aiThinkTimer = 0;
      if (ai.alive && !state.inChampSelect) addFloatText(ai.x, ai.y - 20, 'AI ĐÃ BẬT', '#4ade80', 13);
    }
  });
  document.getElementById('btn-diff').addEventListener('click', () => {
    SFX.init();
    state.difficulty = (state.difficulty + 1) % 3;
    document.getElementById('btn-diff').textContent = `Độ khó: ${['Dễ', 'Chuẩn', 'Khó'][state.difficulty]}`;
  });
  document.getElementById('btn-sfx').addEventListener('click', () => {
    SFX.init();
    SFX.enabled = !SFX.enabled;
    document.getElementById('btn-sfx').textContent = `Âm thanh: ${SFX.enabled ? 'Bật' : 'Tắt'}`;
  });
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (isNetClient()) return;
    SFX.init();
    startMatchFromHost();
  });
  document.getElementById('btn-play-again').addEventListener('click', () => {
    if (isNetClient() || (isPvPMode() && !isNetConnected())) return;
    SFX.init();
    startMatchFromHost();
  });
  document.getElementById('btn-end-champ-select').addEventListener('click', () => {
    SFX.init(); SFX.uiClick();
    openChampSelect();
    if (isNetHost()) window.GameNet.send({ t: 'lobbyOpen' });
  });

  // =========================================================================
  // 16. BOOTSTRAP & MAIN REQUESTANIMATIONFRAME LOOP
  // =========================================================================
  buildStaticArena();
  initWeather();
  resizeCanvas();
  initChampSelectUI();
  resetRound(false);

  const urlRoom = window.GameNet ? window.GameNet.getUrlRoomCode() : '';
  if (urlRoom) {
    state.gameMode = '1v1';
    state.matchSubMode = 'pvp';
    const roomInp = document.getElementById('cs-room-input');
    if (roomInp) roomInp.value = urlRoom;
    refreshChampSelectUI();
    window.GameNet.joinRoom(urlRoom, { onStatus: handleNetStatus, onMessage: handleNetMessage });
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    if (state.inChampSelect) {
      updateAmbientWeather(dt);
    } else if (isNetClient()) {
      updateClientEffects(dt);
    } else {
      updateWorld(dt);
      sendNetSnapshot(dt);
    }
    renderGame();
    updateHUD();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
