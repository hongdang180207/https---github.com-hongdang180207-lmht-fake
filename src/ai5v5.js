window.GameAI5v5 = (() => {
  'use strict';

  const ROLES = ['top', 'jungle', 'mid', 'adc', 'support'];

  const ROLE_LABELS = {
    top:     { short: 'TOP', name: 'Đường Trên', color: '#f59e0b', initial: 'T' },
    jungle:  { short: 'JG',  name: 'Đi Rừng',    color: '#22c55e', initial: 'J' },
    mid:     { short: 'MID', name: 'Đường Giữa', color: '#a855f7', initial: 'M' },
    adc:     { short: 'ADC', name: 'Xạ Thủ',     color: '#38bdf8', initial: 'A' },
    support: { short: 'SUP', name: 'Hỗ Trợ',     color: '#f472b6', initial: 'S' }
  };

  const ROLE_POOLS = {
    top:     ['jax', 'riven', 'olaf', 'trundle', 'jayce', 'yone', 'zaahen', 'shyvana', 'yasuo'],
    jungle:  ['leesin', 'jarvaniv', 'masteryi', 'xinzhao', 'rammus', 'shyvana', 'olaf', 'trundle', 'naafiri'],
    mid:     ['ahri', 'zed', 'yasuo', 'yone', 'leblanc', 'katarina', 'lux', 'naafiri', 'locke', 'jayce'],
    adc:     ['ezreal', 'lucian', 'vayne', 'valhein', 'jayce'],
    support: ['blitzcrank', 'lux', 'rammus', 'jarvaniv', 'ahri']
  };

  const CHAMP_PROFILES = {
    jax:        { defaultRole: 'top',     archetype: 'bruiser',  splitPushScore: 0.95 },
    trundle:    { defaultRole: 'top',     archetype: 'bruiser',  splitPushScore: 0.92 },
    riven:      { defaultRole: 'top',     archetype: 'bruiser',  splitPushScore: 0.86 },
    yone:       { defaultRole: 'mid',     archetype: 'assassin', splitPushScore: 0.84 },
    yasuo:      { defaultRole: 'mid',     archetype: 'bruiser',  splitPushScore: 0.82 },
    masteryi:   { defaultRole: 'jungle',  archetype: 'assassin', splitPushScore: 0.88 },
    zaahen:     { defaultRole: 'top',     archetype: 'bruiser',  splitPushScore: 0.84 },
    olaf:       { defaultRole: 'top',     archetype: 'bruiser',  splitPushScore: 0.80 },
    jayce:      { defaultRole: 'top',     archetype: 'marksman', splitPushScore: 0.82 },
    shyvana:    { defaultRole: 'jungle',  archetype: 'bruiser',  splitPushScore: 0.79 },
    leesin:     { defaultRole: 'jungle',  archetype: 'bruiser',  splitPushScore: 0.62 },
    xinzhao:    { defaultRole: 'jungle',  archetype: 'bruiser',  splitPushScore: 0.64 },
    jarvaniv:   { defaultRole: 'jungle',  archetype: 'tank',     splitPushScore: 0.36 },
    rammus:     { defaultRole: 'jungle',  archetype: 'tank',     splitPushScore: 0.32 },
    zed:        { defaultRole: 'mid',     archetype: 'assassin', splitPushScore: 0.76 },
    leblanc:    { defaultRole: 'mid',     archetype: 'assassin', splitPushScore: 0.58 },
    katarina:   { defaultRole: 'mid',     archetype: 'assassin', splitPushScore: 0.45 },
    naafiri:    { defaultRole: 'mid',     archetype: 'assassin', splitPushScore: 0.68 },
    locke:      { defaultRole: 'mid',     archetype: 'assassin', splitPushScore: 0.60 },
    ahri:       { defaultRole: 'mid',     archetype: 'mage',     splitPushScore: 0.38 },
    lux:        { defaultRole: 'support', archetype: 'mage',     splitPushScore: 0.24 },
    ezreal:     { defaultRole: 'adc',     archetype: 'marksman', splitPushScore: 0.34 },
    lucian:     { defaultRole: 'adc',     archetype: 'marksman', splitPushScore: 0.48 },
    vayne:      { defaultRole: 'adc',     archetype: 'marksman', splitPushScore: 0.66 },
    valhein:    { defaultRole: 'adc',     archetype: 'marksman', splitPushScore: 0.52 },
    blitzcrank: { defaultRole: 'support', archetype: 'support',  splitPushScore: 0.12 }
  };

  // Safe semicircle fountain slots in 1280 map coordinates (verified collider-free).
  const FOUNTAIN_OFFSETS_BLUE = {
    top:     { x: 59, y: 1205 },
    jungle:  { x: 63, y: 1209 },
    mid:     { x: 68, y: 1212 },
    adc:     { x: 72, y: 1217 },
    support: { x: 75, y: 1221 }
  };
  const FOUNTAIN_OFFSETS_RED = {
    top:     { x: 1205, y: 59 },
    jungle:  { x: 1209, y: 63 },
    mid:     { x: 1212, y: 68 },
    adc:     { x: 1217, y: 72 },
    support: { x: 1221, y: 75 }
  };

  const CAMP_ORDERS = {
    blue: ['rad_blue_buff', 'rad_wolf', 'rad_ancient', 'rad_kobold', 'rad_red_buff', 'rad_centaur', 'rad_satyr'],
    red:  ['dir_red_buff', 'dir_harpy', 'dir_mud', 'dir_blue_buff', 'dir_hellbear', 'dir_satyr', 'dir_ancient']
  };

  const WARD_SPOTS = {
    blue: [
      { x: 578, y: 558 }, // mid river NW
      { x: 710, y: 693 }, // mid river SE
      { x: 796, y: 808 }, // dragon pit W
      { x: 412, y: 466 }, // roshan pit W
      { x: 1038, y: 868 }, // bot river SE
      { x: 504, y: 718 }  // mid W flank
    ],
    red: [
      { x: 710, y: 693 }, // mid river SE
      { x: 578, y: 558 }, // mid river NW
      { x: 552, y: 442 }, // roshan pit E
      { x: 958, y: 766 }, // dragon pit E
      { x: 254, y: 434 }, // top river NW
      { x: 776, y: 560 }  // mid E flank
    ]
  };

  function getChampProfile(id) {
    return CHAMP_PROFILES[id] || { defaultRole: 'mid', archetype: 'bruiser', splitPushScore: 0.50 };
  }

  function getDefaultRole(champId) {
    return getChampProfile(champId).defaultRole;
  }

  function getRoleSpells(role, champId) {
    if (role === 'jungle') return { D: 'flash', F: 'smite' };
    if (role === 'adc') return { D: 'flash', F: 'heal' };
    if (role === 'support') return { D: 'flash', F: (champId === 'lux' ? 'ignite' : 'exhaust') };
    if (role === 'top') return { D: 'flash', F: (champId === 'olaf' || champId === 'trundle' || champId === 'shyvana' ? 'ghost' : 'ignite') };
    return { D: 'flash', F: (champId === 'lux' || champId === 'ahri' ? 'barrier' : 'ignite') };
  }

  function pickUniqueChamp(pool, fallbackList, usedSet) {
    const candidates = pool.filter(id => fallbackList.includes(id) && !usedSet.has(id));
    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
    const rest = fallbackList.filter(id => !usedSet.has(id));
    if (rest.length > 0) {
      return rest[Math.floor(Math.random() * rest.length)];
    }
    return fallbackList[0];
  }

  function composeTeams(playerChampId, playerRolePref, playerSpells, enemyChampId, availableIds) {
    const avail = (Array.isArray(availableIds) && availableIds.length > 0)
      ? availableIds.slice()
      : Object.keys(CHAMP_PROFILES);

    const pId = avail.includes(playerChampId) ? playerChampId : avail[0];
    const pRole = ROLES.includes(playerRolePref) ? playerRolePref : getDefaultRole(pId);

    const eId = (enemyChampId && avail.includes(enemyChampId))
      ? enemyChampId
      : avail.find(id => id !== pId) || avail[0];
    const eDefault = getDefaultRole(eId);
    const eRole = (ROLE_POOLS[pRole] && ROLE_POOLS[pRole].includes(eId)) ? pRole : eDefault;

    const blueUsed = new Set([pId]);
    const blueByRole = {};
    blueByRole[pRole] = {
      id: pId,
      role: pRole,
      spells: playerSpells ? { D: playerSpells.D, F: playerSpells.F } : getRoleSpells(pRole, pId),
      isPlayer: true
    };
    for (const r of ROLES) {
      if (blueByRole[r]) continue;
      const cid = pickUniqueChamp(ROLE_POOLS[r], avail, blueUsed);
      blueUsed.add(cid);
      blueByRole[r] = { id: cid, role: r, spells: getRoleSpells(r, cid), isPlayer: false };
    }

    const redUsed = new Set([eId]);
    const redByRole = {};
    redByRole[eRole] = {
      id: eId,
      role: eRole,
      spells: getRoleSpells(eRole, eId),
      isPlayer: false
    };
    for (const r of ROLES) {
      if (redByRole[r]) continue;
      const cid = pickUniqueChamp(ROLE_POOLS[r], avail, redUsed);
      redUsed.add(cid);
      redByRole[r] = { id: cid, role: r, spells: getRoleSpells(r, cid), isPlayer: false };
    }

    return {
      blue: ROLES.map(r => blueByRole[r]),
      red: ROLES.map(r => redByRole[r]),
      playerRole: pRole
    };
  }

  function getFountainSlotPos(team, role, riftScale) {
    const sc = riftScale || 7.5;
    const table = team === 'blue' ? FOUNTAIN_OFFSETS_BLUE : FOUNTAIN_OFFSETS_RED;
    const slot = table[role] || table.mid;
    return { x: slot.x * sc, y: slot.y * sc };
  }

  // -------------------------------------------------------------------------
  // 80 x 80 COLLIDER-DRIVEN A* NAVIGATION GRID
  // -------------------------------------------------------------------------
  const NAV_N = 80;
  let navGrid = null;
  let navWorldW = 9600;
  let navWorldH = 9600;
  let navCellW = 120;
  let navCellH = 120;

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function ptSegDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const d2 = vx * vx + vy * vy;
    const t = d2 > 1e-6 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / d2)) : 0;
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }

  function ptPolySignedDist(px, py, pts) {
    let best = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d = ptSegDist(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d < best) best = d;
    }
    return pointInPoly(px, py, pts) ? -best : best;
  }

  function buildNavGrid(colliders, worldW, worldH) {
    navWorldW = worldW || 9600;
    navWorldH = worldH || 9600;
    navCellW = navWorldW / NAV_N;
    navCellH = navWorldH / NAV_N;
    navGrid = new Uint8Array(NAV_N * NAV_N);
    const pad = 28;
    const polys = (colliders && colliders.polygons) ? colliders.polygons : [];
    const caps = (colliders && colliders.capsules) ? colliders.capsules : [];
    const circs = (colliders && colliders.circles) ? colliders.circles : [];

    for (let gy = 0; gy < NAV_N; gy++) {
      const y = (gy + 0.5) * navCellH;
      for (let gx = 0; gx < NAV_N; gx++) {
        const x = (gx + 0.5) * navCellW;
        let blocked = 0;
        if (x < 90 || x > navWorldW - 90 || y < 90 || y > navWorldH - 90) {
          blocked = 1;
        }
        if (!blocked) {
          for (let i = 0; i < caps.length; i++) {
            const cp = caps[i];
            if (x < cp.bbox[0] - pad || x > cp.bbox[2] + pad || y < cp.bbox[1] - pad || y > cp.bbox[3] + pad) continue;
            if (ptSegDist(x, y, cp.ax, cp.ay, cp.bx, cp.by) < cp.r + pad) { blocked = 1; break; }
          }
        }
        if (!blocked) {
          for (let i = 0; i < circs.length; i++) {
            const ci = circs[i];
            if (Math.hypot(x - ci.x, y - ci.y) < ci.r + pad) { blocked = 1; break; }
          }
        }
        if (!blocked) {
          for (let i = 0; i < polys.length; i++) {
            const pl = polys[i];
            const bb = pl.bbox;
            if (x < bb[0] - pad || x > bb[2] + pad || y < bb[1] - pad || y > bb[3] + pad) continue;
            if (ptPolySignedDist(x, y, pl.pts) < pad) { blocked = 1; break; }
          }
        }
        navGrid[gy * NAV_N + gx] = blocked;
      }
    }
    return navGrid;
  }

  function isCellWalkable(gx, gy) {
    if (!navGrid || gx < 0 || gy < 0 || gx >= NAV_N || gy >= NAV_N) return false;
    return navGrid[gy * NAV_N + gx] === 0;
  }

  function snapWalkable(gx, gy) {
    gx = Math.max(0, Math.min(NAV_N - 1, gx));
    gy = Math.max(0, Math.min(NAV_N - 1, gy));
    if (isCellWalkable(gx, gy)) return [gx, gy];
    for (let rad = 1; rad <= 5; rad++) {
      let best = null, bestD = Infinity;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const nx = gx + dx, ny = gy + dy;
          if (!isCellWalkable(nx, ny)) continue;
          const d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; best = [nx, ny]; }
        }
      }
      if (best) return best;
    }
    return [gx, gy];
  }

  function hasLineOfSight(ax, ay, bx, by) {
    if (!navGrid) return true;
    const d = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(2, Math.ceil(d / (navCellW * 0.45)));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const gx = Math.floor((ax + (bx - ax) * t) / navCellW);
      const gy = Math.floor((ay + (by - ay) * t) / navCellH);
      if (!isCellWalkable(gx, gy)) return false;
    }
    return true;
  }

  function findPath(sx, sy, gx, gy) {
    if (!navGrid) return [{ x: gx, y: gy }];
    const [sGX, sGY] = snapWalkable(Math.floor(sx / navCellW), Math.floor(sy / navCellH));
    const [gGX, gGY] = snapWalkable(Math.floor(gx / navCellW), Math.floor(gy / navCellH));
    if (sGX === gGX && sGY === gGY) return [{ x: gx, y: gy }];
    if (hasLineOfSight(sx, sy, gx, gy)) return [{ x: gx, y: gy }];

    const total = NAV_N * NAV_N;
    const gScore = new Float32Array(total);
    const fScore = new Float32Array(total);
    const cameFrom = new Int32Array(total);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);
    gScore.fill(1e9);
    fScore.fill(1e9);
    cameFrom.fill(-1);

    const startIdx = sGY * NAV_N + sGX;
    const goalIdx = gGY * NAV_N + gGX;
    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(gGX - sGX, gGY - sGY);
    const open = [startIdx];
    inOpen[startIdx] = 1;

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]
    ];

    let iter = 0;
    let bestIdx = startIdx;
    let bestH = Math.hypot(gGX - sGX, gGY - sGY);

    while (open.length > 0 && iter < 1600) {
      iter++;
      let bestPos = 0;
      let cur = open[0];
      let curF = fScore[cur];
      for (let i = 1; i < open.length; i++) {
        const idx = open[i];
        if (fScore[idx] < curF) { curF = fScore[idx]; cur = idx; bestPos = i; }
      }
      open[bestPos] = open[open.length - 1];
      open.pop();
      inOpen[cur] = 0;

      if (cur === goalIdx) { bestIdx = cur; break; }
      closed[cur] = 1;

      const cx = cur % NAV_N;
      const cy = (cur - cx) / NAV_N;
      const hCur = Math.hypot(gGX - cx, gGY - cy);
      if (hCur < bestH) { bestH = hCur; bestIdx = cur; }

      for (let d = 0; d < 8; d++) {
        const dx = dirs[d][0], dy = dirs[d][1];
        const nx = cx + dx, ny = cy + dy;
        if (!isCellWalkable(nx, ny)) continue;
        if (dx !== 0 && dy !== 0 && (!isCellWalkable(cx + dx, cy) || !isCellWalkable(cx, cy + dy))) continue;
        const nIdx = ny * NAV_N + nx;
        if (closed[nIdx]) continue;
        const tentative = gScore[cur] + dirs[d][2];
        if (tentative < gScore[nIdx]) {
          cameFrom[nIdx] = cur;
          gScore[nIdx] = tentative;
          fScore[nIdx] = tentative + Math.hypot(gGX - nx, gGY - ny);
          if (!inOpen[nIdx]) {
            open.push(nIdx);
            inOpen[nIdx] = 1;
          }
        }
      }
    }

    const raw = [];
    let p = bestIdx;
    while (p !== -1 && p !== startIdx) {
      const px = p % NAV_N;
      const py = (p - px) / NAV_N;
      raw.push({ x: (px + 0.5) * navCellW, y: (py + 0.5) * navCellH });
      p = cameFrom[p];
    }
    raw.reverse();
    if (bestIdx === goalIdx && raw.length > 0) {
      raw[raw.length - 1] = { x: gx, y: gy };
    }
    if (raw.length <= 2) return raw.length ? raw : [{ x: gx, y: gy }];

    // Line-of-sight string pulling for smooth natural paths
    const smooth = [];
    let anchorX = sx, anchorY = sy;
    let i = 0;
    while (i < raw.length) {
      let far = i;
      for (let j = raw.length - 1; j > i; j--) {
        if (hasLineOfSight(anchorX, anchorY, raw[j].x, raw[j].y)) {
          far = j;
          break;
        }
      }
      smooth.push(raw[far]);
      anchorX = raw[far].x;
      anchorY = raw[far].y;
      i = far + 1;
    }
    return smooth;
  }

  function navigateTo(ai, tx, ty, ctx) {
    const W = ctx.worldW, H = ctx.worldH;
    const gx = Math.max(96, Math.min(W - 96, tx));
    const gy = Math.max(96, Math.min(H - 96, ty));
    const now = ctx.state.matchTime;

    if (!ai._navLastPos) ai._navLastPos = { x: ai.x, y: ai.y, t: now };
    let forceRecompute = false;
    if (now - ai._navLastPos.t >= 0.48) {
      const moved = Math.hypot(ai.x - ai._navLastPos.x, ai.y - ai._navLastPos.y);
      if (moved < 16 && Math.hypot(gx - ai.x, gy - ai.y) > 95) {
        forceRecompute = true;
        const ang = Math.atan2(gy - ai.y, gx - ai.x) + (ai._strafeSign || 1) * Math.PI * 0.5;
        ai._strafeSign = -(ai._strafeSign || 1);
        ai.moveTarget = { x: Math.max(96, Math.min(W - 96, ai.x + Math.cos(ang) * 90)), y: Math.max(96, Math.min(H - 96, ai.y + Math.sin(ang) * 90)) };
        ai._navLastPos = { x: ai.x, y: ai.y, t: now };
        ai._navPath = null;
        return;
      }
      ai._navLastPos = { x: ai.x, y: ai.y, t: now };
    }

    const goalMoved = !ai._navGoal || Math.hypot(ai._navGoal.x - gx, ai._navGoal.y - gy) > 220;
    const expired = !ai._navPathAt || (now - ai._navPathAt) > 0.72;
    if (forceRecompute || goalMoved || expired || !ai._navPath || ai._navPath.length === 0) {
      ai._navGoal = { x: gx, y: gy };
      ai._navPathAt = now;
      ai._navPath = findPath(ai.x, ai.y, gx, gy);
    }

    while (ai._navPath.length > 1 && Math.hypot(ai._navPath[0].x - ai.x, ai._navPath[0].y - ai.y) <= 95) {
      ai._navPath.shift();
    }
    const wp = ai._navPath[0] || { x: gx, y: gy };
    ai.moveTarget = { x: wp.x, y: wp.y };
    ai.attackTarget = null;
  }

  // -------------------------------------------------------------------------
  // TEAM MACRO COORDINATOR (PRO-LEVEL EARLY / MID / LATE GAME DECISIONS)
  // -------------------------------------------------------------------------
  const macroState = {
    blue: { updatedAt: -99, plan: 'LANING', phase: 'early', targetLane: 'mid', splitId: null, objectiveCamp: null, defenders: new Set() },
    red:  { updatedAt: -99, plan: 'LANING', phase: 'early', targetLane: 'mid', splitId: null, objectiveCamp: null, defenders: new Set() }
  };

  function resetMacro() {
    for (const t of ['blue', 'red']) {
      macroState[t] = { updatedAt: -99, plan: 'LANING', phase: 'early', targetLane: 'mid', splitId: null, objectiveCamp: null, defenders: new Set() };
    }
  }

  function getTurretList(ctx, lane, team) {
    const lt = ctx.state.laneTurrets;
    return (lt && lt[lane] && lt[lane][team]) ? lt[lane][team] : [];
  }

  function getActiveEnemyTurret(ctx, lane, team) {
    const enemy = team === 'blue' ? 'red' : 'blue';
    const list = getTurretList(ctx, lane, enemy);
    return list.find(t => t && t.alive) || list[list.length - 1] || null;
  }

  function getActiveAlliedTurret(ctx, lane, team) {
    const list = getTurretList(ctx, lane, team);
    return list.find(t => t && t.alive) || list[list.length - 1] || null;
  }

  function getLaneFront(ctx, lane, team) {
    const enemy = team === 'blue' ? 'red' : 'blue';
    const path = ctx.getMinionPath(team, lane);
    let furthestWp = 0;
    let bestM = null;
    for (const m of ctx.state.minions) {
      if (!m.alive || m.team !== team || m.lane !== lane) continue;
      if (m.wpIndex > furthestWp) { furthestWp = m.wpIndex; bestM = m; }
    }
    if (bestM) return { x: bestM.x, y: bestM.y, fromWave: true };

    const allyTur = getActiveAlliedTurret(ctx, lane, team);
    const enTur = getActiveEnemyTurret(ctx, lane, team);
    if (allyTur && allyTur.alive && enTur && enTur.alive) {
      return { x: (allyTur.x + enTur.x) * 0.5, y: (allyTur.y + enTur.y) * 0.5, fromWave: false };
    }
    const wp = path[Math.floor(path.length * 0.5)] || { x: ctx.worldW * 0.5, y: ctx.worldH * 0.5 };
    return { x: wp.x, y: wp.y, fromWave: false };
  }

  function getBossCamp(campId) {
    if (!window.GameJungle || !window.GameJungle.camps) return null;
    return window.GameJungle.camps.find(c => c.id === campId) || null;
  }

  function isCampAlive(ctx, campId) {
    return ctx.state.neutralMonsters.some(m => m && m.alive && m.campId === campId);
  }

  function evaluateTeamMacro(team, ctx) {
    const now = ctx.state.matchTime;
    const ms = macroState[team];
    if (now - ms.updatedAt < 0.75) return ms;
    ms.updatedAt = now;

    const enemyTeam = team === 'blue' ? 'red' : 'blue';
    const allies = ctx.getTeamChampions(team);
    const enemies = ctx.getEnemyChampions(team);
    const aliveAllies = allies.filter(a => a && a.alive);
    const aliveEnemies = enemies.filter(e => e && e.alive);
    const visibleEnemies = aliveEnemies.filter(e => !ctx.isUnitStealthed(e));

    // Count turrets down to classify game phase
    let outerT1Alive = 0;
    let anyT2Down = false;
    for (const lane of ['top', 'mid', 'bot']) {
      for (const tm of ['blue', 'red']) {
        const list = getTurretList(ctx, lane, tm);
        if (list[0] && list[0].alive) outerT1Alive++;
        if (list[1] && !list[1].alive) anyT2Down = true;
      }
    }
    const avgLvl = aliveAllies.length
      ? aliveAllies.reduce((s, a) => s + a.level, 0) / aliveAllies.length
      : 1;

    if (now >= 310 || anyT2Down || avgLvl >= 9) ms.phase = 'late';
    else if (now >= 145 || outerT1Alive <= 4) ms.phase = 'mid';
    else ms.phase = 'early';

    ms.defenders = new Set();
    ms.splitId = null;
    ms.objectiveCamp = null;
    ms.aliveAdv = aliveAllies.length - aliveEnemies.length;
    ms.missingEnemies = Math.max(0, aliveEnemies.length - visibleEnemies.length);

    // 1. Base Defense Check (any allied T3 turret under attack/threat)
    let threatenedBaseLane = null;
    let worstThreatScore = 0;
    for (const lane of ['top', 'mid', 'bot']) {
      const list = getTurretList(ctx, lane, team);
      const t3 = list[2];
      if (!t3 || !t3.alive) continue;
      const enChamps = visibleEnemies.filter(e => Math.hypot(e.x - t3.x, e.y - t3.y) < 950).length;
      const enMins = ctx.state.minions.filter(m => m.alive && m.team === enemyTeam && Math.hypot(m.x - t3.x, m.y - t3.y) < 760).length;
      const score = enChamps * 3 + (enMins >= 3 ? 2 : 0) + (t3.hp < t3.maxHp * 0.65 && (enChamps > 0 || enMins > 0) ? 2 : 0);
      if (score >= 2 && score > worstThreatScore) {
        worstThreatScore = score;
        threatenedBaseLane = lane;
      }
    }
    if (threatenedBaseLane) {
      ms.plan = 'DEFEND_BASE';
      ms.targetLane = threatenedBaseLane;
      const t3 = getTurretList(ctx, threatenedBaseLane, team)[2];
      const sorted = aliveAllies.slice().sort((a, b) => Math.hypot(a.x - t3.x, a.y - t3.y) - Math.hypot(b.x - t3.x, b.y - t3.y));
      const needCount = Math.min(sorted.length, worstThreatScore >= 5 ? 5 : (worstThreatScore >= 3 ? 3 : 2));
      for (let i = 0; i < needCount; i++) ms.defenders.add(sorted[i]);
      return ms;
    }

    // Check Boss buffs & pits
    const hasTeamRoshan = aliveAllies.some(a => a.roshanBuffTimer > 0);
    const hasTeamDragon = aliveAllies.some(a => a.dragonBuffTimer > 0);
    const roshanAlive = isCampAlive(ctx, 'roshan_pit');
    const dragonAlive = isCampAlive(ctx, 'dragon_pit');
    const roshanCamp = getBossCamp('roshan_pit');
    const dragonCamp = getBossCamp('dragon_pit');

    // Pick best lane to push (most vulnerable / damaged enemy turret)
    let bestPushLane = 'mid';
    let bestLaneScore = -999;
    for (const lane of ['mid', 'top', 'bot']) {
      const enTur = getActiveEnemyTurret(ctx, lane, team);
      if (!enTur || !enTur.alive) continue;
      const tierBonus = (enTur.laneOrder || 1) * 28;
      const hpBonus = (1 - enTur.hp / Math.max(1, enTur.maxHp)) * 26;
      const midBonus = lane === 'mid' ? 12 : 0;
      const sc = tierBonus + hpBonus + midBonus;
      if (sc > bestLaneScore) { bestLaneScore = sc; bestPushLane = lane; }
    }
    ms.targetLane = bestPushLane;

    // Human player cooperation signal for Blue team
    const localPl = ctx.getPlayer();
    const plActiveObj = (team === 'blue' && localPl && localPl.alive)
      ? ((dragonAlive && dragonCamp && Math.hypot(localPl.x - dragonCamp.x, localPl.y - dragonCamp.y) < 720) ? 'dragon_pit'
        : ((roshanAlive && roshanCamp && Math.hypot(localPl.x - roshanCamp.x, localPl.y - roshanCamp.y) < 720) ? 'roshan_pit' : null))
      : null;

    if (plActiveObj && aliveAllies.length >= 2) {
      ms.plan = plActiveObj === 'roshan_pit' ? 'OBJECTIVE_ROSHAN' : 'OBJECTIVE_DRAGON';
      ms.objectiveCamp = getBossCamp(plActiveObj);
      return ms;
    }

    // 2. Early Game: strict 5-role laning + occasional Dragon call
    if (ms.phase === 'early') {
      if (now >= 80 && dragonAlive && dragonCamp && aliveAllies.filter(a => a.hp > a.maxHp * 0.45).length >= 3) {
        const jg = allies.find(a => a.role === 'jungle' && a.alive && a.hp > a.maxHp * 0.50);
        const enNearDrag = visibleEnemies.filter(e => Math.hypot(e.x - dragonCamp.x, e.y - dragonCamp.y) < 820).length;
        if (jg && Math.hypot(jg.x - dragonCamp.x, jg.y - dragonCamp.y) < 1650 && enNearDrag <= 1 && ms.aliveAdv >= 0) {
          ms.plan = 'OBJECTIVE_DRAGON';
          ms.objectiveCamp = dragonCamp;
          return ms;
        }
      }
      ms.plan = 'LANING';
      return ms;
    }

    // 3. Major Objectives: Roshan / Dragon
    const healthyCount = aliveAllies.filter(a => a.hp > a.maxHp * 0.42).length;
    if (roshanAlive && roshanCamp && (ms.phase === 'late' || now >= 210) && !hasTeamRoshan && healthyCount >= 3) {
      const enAtRosh = visibleEnemies.filter(e => Math.hypot(e.x - roshanCamp.x, e.y - roshanCamp.y) < 920).length;
      if (ms.aliveAdv >= 1 || (ms.aliveAdv >= 0 && enAtRosh <= 2)) {
        ms.plan = 'OBJECTIVE_ROSHAN';
        ms.objectiveCamp = roshanCamp;
        return ms;
      }
    }
    if (dragonAlive && dragonCamp && now >= 90 && !hasTeamDragon && healthyCount >= 2) {
      const enAtDrag = visibleEnemies.filter(e => Math.hypot(e.x - dragonCamp.x, e.y - dragonCamp.y) < 920).length;
      if (ms.aliveAdv >= 0 && enAtDrag <= 2) {
        ms.plan = 'OBJECTIVE_DRAGON';
        ms.objectiveCamp = dragonCamp;
        return ms;
      }
    }

    // 4. Late / Mid Game: Group Siege vs Pro 1-4 Split Push
    const anyEnemyT3Exposed = ['top', 'mid', 'bot'].some(ln => {
      const list = getTurretList(ctx, ln, enemyTeam);
      return list[0] && !list[0].alive && list[1] && !list[1].alive && list[2] && list[2].alive;
    });

    if (hasTeamRoshan || hasTeamDragon || ms.aliveAdv >= 2 || anyEnemyT3Exposed) {
      ms.plan = 'GROUP_PUSH';
      return ms;
    }

    // Find best split-pusher candidate when teams are even & side lane turrets remain
    const sideLanesOpen = ['top', 'bot'].filter(ln => {
      const t = getActiveEnemyTurret(ctx, ln, team);
      return t && t.alive;
    });
    const splitCand = aliveAllies
      .filter(a => !a.isPlayerControlled && a.role !== 'support' && a.role !== 'adc')
      .map(a => ({ ch: a, score: getChampProfile(a.id).splitPushScore + (a.role === 'top' ? 0.14 : 0) }))
      .sort((a, b) => b.score - a.score)[0];

    if (splitCand && splitCand.score >= 0.78 && sideLanesOpen.length > 0 && aliveAllies.length >= 3) {
      ms.plan = 'SPLIT_1_4';
      ms.splitId = splitCand.ch;
      // Split opposite side of the active objective (Top if Dragon up, Bot if Roshan up)
      const preferredSplit = dragonAlive ? 'top' : 'bot';
      ms.splitLane = sideLanesOpen.includes(preferredSplit) ? preferredSplit : sideLanesOpen[0];
      ms.targetLane = (bestPushLane === ms.splitLane) ? 'mid' : bestPushLane;
      return ms;
    }

    ms.plan = 'GROUP_PUSH';
    return ms;
  }

  // -------------------------------------------------------------------------
  // ROLE & TACTICAL AI EXECUTION FOR ALL 5v5 BOTS
  // -------------------------------------------------------------------------
  function scoreTargetForRole(ai, en, ctx) {
    const d = Math.hypot(en.x - ai.x, en.y - ai.y);
    const prof = getChampProfile(ai.id);
    const hpRatio = en.hp / Math.max(1, en.maxHp);
    let score = 500 - d * 0.75 + (1 - hpRatio) * 190;

    if (prof.archetype === 'assassin') {
      const eProf = getChampProfile(en.id);
      if (eProf.archetype === 'marksman' || eProf.archetype === 'mage' || en.role === 'adc' || en.role === 'mid') score += 165;
      if (hpRatio < 0.42) score += 140;
    } else if (prof.archetype === 'marksman' || prof.archetype === 'mage') {
      // Kiting DPS hits nearest safe threat first
      score = 620 - d * 1.15 + (1 - hpRatio) * 110;
    } else if (prof.archetype === 'support') {
      // Peel enemies threatening allied ADC or Human Player
      const protect = ctx.getTeamChampions(ai.team).find(a => a && a.alive && (a.isPlayerControlled || a.role === 'adc'));
      if (protect && Math.hypot(en.x - protect.x, en.y - protect.y) < 380) score += 260;
    }
    return score;
  }

  function findNearbyEnemyTurretThreat(ai, ctx) {
    const allTurrets = ctx.getAllTurrets();
    for (let i = 0; i < allTurrets.length; i++) {
      const tur = allTurrets[i];
      if (!tur || !tur.alive || tur.team === ai.team) continue;
      const tRange = tur.range || 333;
      const d = Math.hypot(ai.x - tur.x, ai.y - tur.y);
      const alliedMinionsUnder = ctx.state.minions.some(
        m => m.alive && m.team === ai.team && Math.hypot(m.x - tur.x, m.y - tur.y) <= tRange + 15
      );
      if (tur.target === ai || (d <= tRange + 32 && !alliedMinionsUnder && tur.hp > 160)) {
        return { tur, d, tRange, aggro: tur.target === ai, alliedMinionsUnder };
      }
    }
    return null;
  }

  function tryUseSmite(ai, monster, ctx) {
    if (!monster || !monster.alive) return false;
    const d = Math.hypot(ai.x - monster.x, ai.y - monster.y);
    if (d > 430) return false;
    for (const slot of ['D', 'F']) {
      if (ai.spells[slot] === 'smite' && ai.cds[slot] <= 0) {
        const smiteDmg = 450 + 45 * ai.level;
        const canExec = monster.hp <= smiteDmg + 65;
        const sustainClear = !monster.boss && !monster.buffType && monster.hp <= monster.maxHp * 0.55 && ai.hp < ai.maxHp * 0.72;
        if (canExec || sustainClear) {
          return ctx.castAbility(ai, slot, monster.x, monster.y);
        }
      }
    }
    return false;
  }

  function findBestCampForJungler(ai, ctx) {
    const order = CAMP_ORDERS[ai.team] || CAMP_ORDERS.blue;
    let best = null, bestScore = -9999;
    for (let i = 0; i < order.length; i++) {
      const cid = order[i];
      if (!isCampAlive(ctx, cid)) continue;
      const camp = getBossCamp(cid);
      if (!camp) continue;
      const d = Math.hypot(ai.x - camp.x, ai.y - camp.y);
      const buffBonus = camp.buffType ? 220 : 0;
      const orderBonus = (order.length - i) * 18;
      const sc = buffBonus + orderBonus - d * 0.14;
      if (sc > bestScore) { bestScore = sc; best = camp; }
    }
    return best;
  }

  function findGankTarget(ai, ctx) {
    if (ai.hp < ai.maxHp * 0.55) return null;
    const enemies = ctx.getEnemyChampions(ai.team);
    let best = null, bestScore = 0;
    for (const en of enemies) {
      if (!en || !en.alive || ctx.isUnitStealthed(en) || en.untargetableTimer > 0) continue;
      const d = Math.hypot(ai.x - en.x, ai.y - en.y);
      if (d > 2400) continue;
      const allyNear = ctx.getTeamChampions(ai.team).some(a => a && a !== ai && a.alive && Math.hypot(a.x - en.x, a.y - en.y) < 760);
      const hpRatio = en.hp / Math.max(1, en.maxHp);
      // Gank low enemy or enemy pushed onto our side
      const pushedToOurSide = ai.team === 'blue' ? (en.x + en.y > 1280 * 7.5 * 0.96) : (en.x + en.y < 1280 * 7.5 * 1.04);
      if (hpRatio < 0.65 || (pushedToOurSide && allyNear)) {
        const sc = (1 - hpRatio) * 180 + (allyNear ? 120 : 0) + (pushedToOurSide ? 80 : 0) - d * 0.06;
        if (sc > bestScore) { bestScore = sc; best = en; }
      }
    }
    return best;
  }

  function updateSingleAI(ai, dt, ctx) {
    if (!ai || !ai.alive || ai.isPlayerControlled || ctx.state.roundOver) return;
    if ((ai.airborneTimer > 0 || ai.stunTimer > 0 || ai.tauntTimer > 0 || ai.fearTimer > 0) && !(ai.id === 'olaf' && ai.cds.R <= 0)) return;
    if (ctx.isBusyAnimating(ai)) return;

    const diff = ctx.state.difficulty;
    const diffScale = [0.68, 1.0, 1.25][diff];
    ai._aiThinkTimer = (ai._aiThinkTimer || 0) - dt;
    if (ai._aiThinkTimer > 0) return;
    ai._aiThinkTimer = [0.22, 0.14, 0.09][diff] + Math.random() * 0.03;
    if (Math.random() < 0.22) ai._strafeSign = -(ai._strafeSign || 1);

    const ownFnt = ctx.getTeamFountain(ai.team);
    const enemyTeam = ai.team === 'blue' ? 'red' : 'blue';
    const allies = ctx.getTeamChampions(ai.team);
    const enemies = ctx.getEnemyChampions(ai.team);
    const visibleEnemies = enemies.filter(e => e && e.alive && e.untargetableTimer <= 0 && !ctx.isUnitStealthed(e));

    // Support ward CD
    if (ai.role === 'support') {
      ai._wardCd = Math.max(0, (ai._wardCd || 0) - 0.16);
    }

    // 1. Stay in fountain while healing up
    if (ai.inFountain && (ai.hp < ai.maxHp * 0.88 || (ai.maxMana > 0 && ai.mana < ai.maxMana * 0.70))) {
      ai.moveTarget = null;
      ai.attackTarget = null;
      ai.recall = null;
      return;
    }

    // 2. If channeling recall safely, continue channeling
    if (ai.recall) {
      const threatNear = visibleEnemies.some(e => Math.hypot(e.x - ai.x, e.y - ai.y) < 420);
      if (threatNear) {
        ai.recall = null;
      } else {
        return;
      }
    }

    // 3. Tower Safety (check ALL enemy turrets!)
    const turThreat = findNearbyEnemyTurretThreat(ai, ctx);
    if (turThreat) {
      const retreatAng = Math.atan2(ownFnt.y - ai.y, ownFnt.x - ai.x);
      if (turThreat.aggro && ai.hp < ai.maxHp * 0.35) {
        for (const sl of ['D', 'F']) {
          if (ai.spells[sl] === 'flash' && ai.cds[sl] <= 0) {
            ctx.castAbility(ai, sl, ai.x + Math.cos(retreatAng) * 180, ai.y + Math.sin(retreatAng) * 180);
            return;
          }
        }
      }
      if (ctx.tryRetreatMobility(ai, retreatAng, turThreat.tur, turThreat.tRange, turThreat.aggro)) return;
      ai.moveTarget = { x: ai.x + Math.cos(retreatAng) * 195, y: ai.y + Math.sin(retreatAng) * 195 };
      ai.attackTarget = null;
      ai.rChannel = null;
      ai.yiMeditate = null;
      return;
    }

    // Nearest visible enemy & local headcount
    let nearestEn = null, nearestEnD = Infinity;
    for (const e of visibleEnemies) {
      const d = Math.hypot(e.x - ai.x, e.y - ai.y);
      if (d < nearestEnD) { nearestEnD = d; nearestEn = e; }
    }
    const nearbyEnemies = visibleEnemies.filter(e => Math.hypot(e.x - ai.x, e.y - ai.y) < 760).length;
    const nearbyAllies = allies.filter(a => a && a.alive && Math.hypot(a.x - ai.x, a.y - ai.y) < 760).length;

    // 4. Low-HP retreat & recall discipline
    if (ai.hp < ai.maxHp * 0.24 && (!nearestEn || nearestEn.hp > nearestEn.maxHp * 0.16 || nearestEnD > 260)) {
      if (ai.id === 'masteryi' && ai.yiMeditate) return;
      if (nearestEnD > 520 && ai.airborneTimer <= 0 && ai.stunTimer <= 0 && ai.rootTimer <= 0 && ai.silenceTimer <= 0) {
        ai.recall = { timer: 4.5, maxTimer: 4.5 };
        ai.moveTarget = null;
        ai.attackTarget = null;
        return;
      }
      if (nearestEn && nearestEnD < 320 && ai.hp < ai.maxHp * 0.16) {
        const retAng = Math.atan2(ownFnt.y - ai.y, ownFnt.x - ai.x);
        ctx.tryRetreatMobility(ai, retAng, null, 0, false);
      }
      navigateTo(ai, ownFnt.x, ownFnt.y, ctx);
      return;
    }

    // 5. Outnumbered retreat (don't blindly 1v3!)
    const finishLowKill = nearestEn && nearestEn.hp < nearestEn.maxHp * 0.16 && nearestEnD < 260;
    if (nearbyEnemies >= nearbyAllies + 2 && !finishLowKill && ai.hp < ai.maxHp * 0.85) {
      navigateTo(ai, ownFnt.x, ownFnt.y, ctx);
      return;
    }

    const macro = evaluateTeamMacro(ai.team, ctx);

    // 6. Pro Split-Pusher Anti-Collapse Check
    if (macro.plan === 'SPLIT_1_4' && macro.splitId === ai) {
      const deepPastRiver = ai.team === 'blue' ? (ai.x + ai.y < 1280 * 7.5 * 0.90) : (ai.x + ai.y > 1280 * 7.5 * 1.10);
      const enemiesClosing = visibleEnemies.filter(e => Math.hypot(e.x - ai.x, e.y - ai.y) < 1150).length;
      if (deepPastRiver && (enemiesClosing >= 2 || (macro.missingEnemies >= 3 && nearbyAllies <= 1))) {
        const allyTur = getActiveAlliedTurret(ctx, macro.splitLane || 'top', ai.team);
        const safePt = allyTur ? { x: allyTur.x, y: allyTur.y } : ownFnt;
        navigateTo(ai, safePt.x, safePt.y, ctx);
        return;
      }
    }

    // 7. Support proactive warding when nearby an unwarded strategic bush
    if (ai.role === 'support' && ai._wardCd <= 0 && (!nearestEn || nearestEnD > 420)) {
      const spots = WARD_SPOTS[ai.team] || [];
      for (const sp of spots) {
        const wx = sp.x * ctx.riftScale, wy = sp.y * ctx.riftScale;
        if (Math.hypot(ai.x - wx, ai.y - wy) < 280) {
          const alreadyWarded = ctx.state.wards.some(w => w.team === ai.team && Math.hypot(w.x - wx, w.y - wy) < 260);
          if (!alreadyWarded) {
            ctx.state.wards.push({ x: wx, y: wy, team: ai.team, life: 75, maxLife: 75 });
            ai._wardCd = 42;
            break;
          }
        }
      }
    }

    // 8. Check if Player (blue) needs immediate nearby backup in mid/late game
    const localPl = ctx.getPlayer();
    const shouldHelpPlayer = (ai.team === 'blue' && macro.phase !== 'early' && localPl && localPl.alive &&
      Math.hypot(ai.x - localPl.x, ai.y - localPl.y) < 920 &&
      visibleEnemies.some(e => Math.hypot(e.x - localPl.x, e.y - localPl.y) < 520));

    // 9. Best combat target evaluation
    const engageRange = ctx.getEngageRange(ai);
    const searchRange = shouldHelpPlayer ? engageRange + 180 : engageRange;
    let bestTarget = null, bestScore = -9999, bestD = Infinity;
    for (const en of visibleEnemies) {
      const d = Math.hypot(en.x - ai.x, en.y - ai.y);
      if (d > searchRange) continue;
      const underEnemyTurret = ctx.getAllTurrets().some(tur => tur && tur.alive && tur.team !== ai.team &&
        Math.hypot(en.x - tur.x, en.y - tur.y) <= (tur.range || 333) + 20 &&
        !ctx.state.minions.some(m => m.alive && m.team === ai.team && Math.hypot(m.x - tur.x, m.y - tur.y) <= (tur.range || 333) + 15) &&
        en.hp > 200);
      if (underEnemyTurret) continue;
      const sc = scoreTargetForRole(ai, en, ctx);
      if (sc > bestScore) { bestScore = sc; bestTarget = en; bestD = d; }
    }

    // Ezreal global R snipe on low enemy
    if (ai.id === 'ezreal' && ai.cds.R <= 0 && ai.mana >= 80) {
      const snipe = visibleEnemies.find(e => e.hp < e.maxHp * 0.30 && Math.hypot(e.x - ai.x, e.y - ai.y) > 360 && Math.hypot(e.x - ai.x, e.y - ai.y) < 1200);
      if (snipe) {
        ctx.castAbility(ai, 'R', snipe.x, snipe.y);
        return;
      }
    }

    // Engage visible champion if safe
    if (bestTarget && !(macro.plan === 'OBJECTIVE_ROSHAN' && bestD > 310) && !(macro.plan === 'OBJECTIVE_DRAGON' && bestD > 310)) {
      const angTo = Math.atan2(bestTarget.y - ai.y, bestTarget.x - ai.x);
      ai.recall = null;
      ctx.runChampionMicroCombat(ai, bestTarget, bestD, angTo, diffScale, ai._strafeSign || 1, dt);
      return;
    }

    // 10. Macro Objective Handling: DEFEND_BASE
    if (macro.plan === 'DEFEND_BASE' && macro.defenders.has(ai)) {
      const t3 = getTurretList(ctx, macro.targetLane, ai.team)[2];
      if (t3) {
        const threatMin = ctx.state.minions
          .filter(m => m.alive && m.team === enemyTeam && Math.hypot(m.x - t3.x, m.y - t3.y) < 820)
          .sort((a, b) => Math.hypot(a.x - ai.x, a.y - ai.y) - Math.hypot(b.x - ai.x, b.y - ai.y))[0];
        if (threatMin && Math.hypot(threatMin.x - ai.x, threatMin.y - ai.y) < 520) {
          ai.attackTarget = threatMin;
          ai.moveTarget = null;
          ctx.runFarmAbilities(ai, threatMin, Math.hypot(threatMin.x - ai.x, threatMin.y - ai.y), ai._strafeSign || 1);
          return;
        }
        navigateTo(ai, t3.x + (ai.team === 'blue' ? 95 : -95), t3.y + (ai.team === 'blue' ? -95 : 95), ctx);
        return;
      }
    }

    // 11. Macro Objective Handling: DRAGON / ROSHAN
    if ((macro.plan === 'OBJECTIVE_DRAGON' || macro.plan === 'OBJECTIVE_ROSHAN') && macro.objectiveCamp && macro.splitId !== ai) {
      const camp = macro.objectiveCamp;
      const bossUnits = ctx.state.neutralMonsters.filter(m => m && m.alive && m.campId === camp.id);
      if (bossUnits.length > 0) {
        const mouthX = camp.x + Math.cos(camp.openAngle) * (camp.r * ctx.riftScale + 85);
        const mouthY = camp.y + Math.sin(camp.openAngle) * (camp.r * ctx.riftScale + 85);
        const dCamp = Math.hypot(ai.x - camp.x, ai.y - camp.y);
        if (dCamp > camp.r * ctx.riftScale + 240) {
          navigateTo(ai, mouthX, mouthY, ctx);
          return;
        }
        const focus = bossUnits.sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || a.hp - b.hp)[0];
        tryUseSmite(ai, focus, ctx);
        ai.attackTarget = focus;
        ai.moveTarget = null;
        ctx.runFarmAbilities(ai, focus, Math.hypot(focus.x - ai.x, focus.y - ai.y), ai._strafeSign || 1);
        return;
      }
    }

    // 12. Jungler Role Logic (Camp Clear, Smite & Lane Ganks)
    if (ai.role === 'jungle' && macro.plan === 'LANING') {
      const gankTgt = findGankTarget(ai, ctx);
      if (gankTgt && Math.hypot(gankTgt.x - ai.x, gankTgt.y - ai.y) < 1850) {
        navigateTo(ai, gankTgt.x, gankTgt.y, ctx);
        return;
      }
      const camp = findBestCampForJungler(ai, ctx);
      if (camp) {
        const campUnits = ctx.state.neutralMonsters.filter(m => m && m.alive && m.campId === camp.id);
        const mouthX = camp.x + Math.cos(camp.openAngle) * (camp.r * ctx.riftScale + 85);
        const mouthY = camp.y + Math.sin(camp.openAngle) * (camp.r * ctx.riftScale + 85);
        const dCamp = Math.hypot(ai.x - camp.x, ai.y - camp.y);
        if (dCamp > camp.r * ctx.riftScale + 180) {
          navigateTo(ai, mouthX, mouthY, ctx);
          return;
        }
        if (campUnits.length > 0) {
          const target = campUnits.sort((a, b) => b.maxHp - a.maxHp)[0];
          tryUseSmite(ai, target, ctx);
          ai.attackTarget = target;
          ai.moveTarget = null;
          ctx.runFarmAbilities(ai, target, Math.hypot(target.x - ai.x, target.y - ai.y), ai._strafeSign || 1);
          return;
        }
      }
    }

    // 13. Determine Assigned Lane & Push / Farm Behavior
    let assignedLane = 'mid';
    if (macro.plan === 'GROUP_PUSH') {
      assignedLane = macro.targetLane || 'mid';
    } else if (macro.plan === 'SPLIT_1_4') {
      assignedLane = (macro.splitId === ai) ? (macro.splitLane || 'top') : (macro.targetLane || 'mid');
    } else if (macro.plan === 'OBJECTIVE_DRAGON' || macro.plan === 'OBJECTIVE_ROSHAN') {
      assignedLane = (macro.splitId === ai) ? (macro.splitLane || 'top') : (ai.role === 'top' ? 'top' : (ai.role === 'mid' ? 'mid' : 'bot'));
    } else {
      assignedLane = (ai.role === 'adc' || ai.role === 'support') ? 'bot' : (ai.role === 'top' ? 'top' : 'mid');
    }

    // Help player fight if nearby in mid/late
    if (shouldHelpPlayer && localPl) {
      navigateTo(ai, localPl.x + (Math.random() - 0.5) * 90, localPl.y + (Math.random() - 0.5) * 90, ctx);
      return;
    }

    // Support shadows allied ADC during laning
    if (ai.role === 'support' && macro.plan === 'LANING') {
      const adc = allies.find(a => a && a.alive && a.role === 'adc');
      if (adc && Math.hypot(ai.x - adc.x, ai.y - adc.y) > 290) {
        navigateTo(ai, adc.x + (ai.team === 'blue' ? -60 : 60), adc.y + (ai.team === 'blue' ? 40 : -40), ctx);
        return;
      }
    }

    const enTur = getActiveEnemyTurret(ctx, assignedLane, ai.team);
    const alliedMinionsUnderTur = enTur && enTur.alive && ctx.state.minions.some(
      m => m.alive && m.team === ai.team && Math.hypot(m.x - enTur.x, m.y - enTur.y) <= (enTur.range || 333) + 15
    );

    // Siege enemy turret if allied minions are tanking
    if (enTur && enTur.alive && alliedMinionsUnderTur && Math.hypot(ai.x - enTur.x, ai.y - enTur.y) < 760) {
      ai.attackTarget = enTur;
      ai.moveTarget = null;
      ai.yiMeditate = null;
      ctx.runTurretPushAbilities(ai, enTur, Math.hypot(ai.x - enTur.x, ai.y - enTur.y), ai._strafeSign || 1);
      return;
    }

    // Farm / clear nearby enemy minions safely (prefer last-hitting low HP minions)
    const allyAdcNear = ai.role === 'support' && allies.some(a => a && a.alive && a.role === 'adc' && Math.hypot(a.x - ai.x, a.y - ai.y) < 360);
    let bestMinion = null, bestMinScore = -9999, bestMinD = Infinity;
    for (const m of ctx.state.minions) {
      if (!m.alive || m.team !== enemyTeam) continue;
      const dm = Math.hypot(ai.x - m.x, ai.y - m.y);
      if (dm > 720) continue;
      const underUnsafeTur = ctx.getAllTurrets().some(tur => tur && tur.alive && tur.team !== ai.team &&
        Math.hypot(m.x - tur.x, m.y - tur.y) <= (tur.range || 333) + 18 &&
        !ctx.state.minions.some(am => am.alive && am.team === ai.team && Math.hypot(am.x - tur.x, am.y - tur.y) <= (tur.range || 333) + 15));
      if (underUnsafeTur) continue;
      const lastHit = m.hp <= (ai.baseAd || 65) * 1.45;
      if (allyAdcNear && lastHit) continue; // Support leaves last-hits to ADC!
      const sc = (lastHit ? 300 : 0) + (m.lane === assignedLane ? 120 : 0) - dm * 0.45;
      if (sc > bestMinScore) { bestMinScore = sc; bestMinion = m; bestMinD = dm; }
    }

    if (bestMinion) {
      ai.attackTarget = bestMinion;
      ai.moveTarget = null;
      if (!allyAdcNear) ctx.runFarmAbilities(ai, bestMinion, bestMinD, ai._strafeSign || 1);
      return;
    }

    // Walk toward active wave front in assigned lane (with slight grouping offset in GROUP_PUSH)
    const front = getLaneFront(ctx, assignedLane, ai.team);
    let destX = front.x, destY = front.y;
    if (macro.plan === 'GROUP_PUSH' && !front.fromWave) {
      const idx = ROLES.indexOf(ai.role);
      const offA = (idx / 5) * Math.PI * 2;
      destX += Math.cos(offA) * 90;
      destY += Math.sin(offA) * 90;
    }
    if (Math.hypot(ai.x - destX, ai.y - destY) > 130) {
      navigateTo(ai, destX, destY, ctx);
    } else {
      ai.moveTarget = null;
    }
  }

  function updateAll(dt, ctx) {
    if (!ctx.state.aiEnabled || ctx.state.roundOver) return;
    const all = ctx.getAllChampions();
    for (let i = 0; i < all.length; i++) {
      const ch = all[i];
      if (!ch || !ch.alive || ch.isPlayerControlled) continue;
      updateSingleAI(ch, dt, ctx);
    }
  }

  function getMacroSummary(team) {
    return macroState[team] || null;
  }

  return {
    ROLES,
    ROLE_LABELS,
    ROLE_POOLS,
    getChampProfile,
    getDefaultRole,
    getRoleSpells,
    composeTeams,
    getFountainSlotPos,
    buildNavGrid,
    findPath,
    resetMacro,
    evaluateTeamMacro,
    updateAll,
    getMacroSummary
  };
})();
