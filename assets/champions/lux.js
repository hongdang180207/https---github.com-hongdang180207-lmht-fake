// lux.js
(function () {
  'use strict';

  const CHAMP_ID = 'lux';
  const ATTACK_RANGE = 205;
  const BASE_MAX_MANA = 440;
  const MANA_REGEN_PER_SEC = 15;

  const MANA_COST = {
    Q: 50,
    W: 60,
    E: 70,
    R: 100
  };

  const COOLDOWNS = {
    Q: 10,
    W: 12,
    E: 10,
    R: 60
  };

  const Q_RANGE = 370;
  const Q_SPEED = 640;
  const Q_RADIUS = 22;
  const Q_ROOT_DUR = 2.0;

  const W_RANGE = 310;
  const W_SPEED = 650;
  const W_HIT_RADIUS = 32;
  const W_SHIELD_DUR = 2.5;

  const E_MAX_RANGE = 360;
  const E_SPEED = 590;
  const E_RADIUS = 92;
  const E_ZONE_DUR = 5.0;
  const E_RECAST_LOCK = 0.24;

  const R_RANGE = 980;
  const R_HALF_WIDTH = 44;
  const R_CHARGE_DUR = 0.85;
  const R_FIRE_DUR = 0.58;

  const MARK_DUR = 6.0;

  function num(v, fallback) {
    return Number.isFinite(v) ? v : fallback;
  }

  function clamp(v, a, b) {
    return v < a ? a : (v > b ? b : v);
  }

  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function getLevel(ch) {
    return Math.max(1, Math.floor(num(ch && ch.level, 1)));
  }

  function getUnitRadius(u) {
    if (!u) return 18;
    if (Number.isFinite(u.r) && u.r > 0) return u.r;
    if (u.isTurret || u.type === 'turret') return 28;
    if (u.isMinion || u.type === 'minion' || u.kind === 'minion') return 12;
    if (u.isMonster || u.isNeutral || u.type === 'monster') return 18;
    return 20;
  }

  function isTurretUnit(u) {
    return !!(u && (u.isTurret || u.type === 'turret' || u.kind === 'turret'));
  }

  function isChampionUnit(u, api) {
    if (!u) return false;
    if (u.isTurret || u.type === 'turret' || u.isMinion || u.type === 'minion' || u.kind === 'minion' || u.isNeutral || u.isMonster) {
      return false;
    }
    if (api && typeof api.getAllChampions === 'function') {
      if (api.getAllChampions().indexOf(u) !== -1) return true;
    }
    if (api && api.state && api.state.fighters) {
      const f = api.state.fighters;
      if (f.blue === u || f.red === u) return true;
      if (Array.isArray(f.blue) && f.blue.indexOf(u) !== -1) return true;
      if (Array.isArray(f.red) && f.red.indexOf(u) !== -1) return true;
    }
    return !!u.cds || !!u.isChamp || !!u.isChampion;
  }

  function forEachFighter(api, fn) {
    if (!api || !api.state) return;
    if (typeof api.getAllChampions === 'function') {
      const all = api.getAllChampions();
      for (let i = 0; i < all.length; i++) {
        if (all[i]) fn(all[i]);
      }
      return;
    }
    if (!api.state.fighters) return;
    const f = api.state.fighters;
    const list = [];
    if (f.blue) {
      if (Array.isArray(f.blue)) {
        for (let i = 0; i < f.blue.length; i++) list.push(f.blue[i]);
      } else {
        list.push(f.blue);
      }
    }
    if (f.red) {
      if (Array.isArray(f.red)) {
        for (let i = 0; i < f.red.length; i++) list.push(f.red[i]);
      } else {
        list.push(f.red);
      }
    }
    for (let i = 0; i < list.length; i++) {
      if (list[i]) fn(list[i]);
    }
  }

  function forEachLux(api, fn) {
    forEachFighter(api, function (f) {
      if (f && f.luxInit) fn(f);
    });
  }

  function callSfx(api, name) {
    if (api && api.SFX && typeof api.SFX[name] === 'function') {
      api.SFX[name]();
    }
  }

  function getStats(ch, api) {
    const st = (api && typeof api.getEffectiveStats === 'function') ? api.getEffectiveStats(ch) : null;
    return {
      ad: num(st && st.ad, num(ch && ch.ad, 54)),
      armor: num(st && st.armor, num(ch && ch.armor, 21)),
      mr: num(st && st.mr, num(ch && ch.mr, 30)),
      ms: num(st && st.ms, num(ch && ch.ms, 180)),
      as: Math.max(0.3, num(st && st.as, num(ch && ch.as, 0.67)))
    };
  }

  function getPassiveDamage(ch, api) {
    const lvl = getLevel(ch);
    const st = getStats(ch, api);
    return Math.round(32 + (lvl - 1) * 10 + st.ad * 0.25);
  }

  function getQDamage(ch, api) {
    const lvl = getLevel(ch);
    const st = getStats(ch, api);
    return Math.round(80 + (lvl - 1) * 17 + st.ad * 0.65);
  }

  function getWShieldAmount(ch, api) {
    const lvl = getLevel(ch);
    const st = getStats(ch, api);
    return Math.round(58 + (lvl - 1) * 11 + st.ad * 0.45);
  }

  function getEDamage(ch, api) {
    const lvl = getLevel(ch);
    const st = getStats(ch, api);
    return Math.round(72 + (lvl - 1) * 18 + st.ad * 0.65);
  }

  function getESlowPct(ch) {
    const lvl = getLevel(ch);
    return clamp(0.25 + (lvl - 1) * 0.015, 0.25, 0.45);
  }

  function getRDamage(ch, api) {
    const lvl = getLevel(ch);
    const st = getStats(ch, api);
    return Math.round(255 + (lvl - 1) * 32 + st.ad * 1.15);
  }

  function getRCooldown(ch) {
    const lvl = getLevel(ch);
    if (lvl >= 16) return 20;
    if (lvl >= 11) return 25;
    return 30;
  }

  function safeAngle(ch, tx, ty) {
    const dx = num(tx, ch.x) - ch.x;
    const dy = num(ty, ch.y) - ch.y;
    if (Math.hypot(dx, dy) < 1e-3) {
      return num(ch.facing, 0);
    }
    return Math.atan2(dy, dx);
  }

  function roundRectPath(c, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function drawFourPointStar(c, x, y, outerR, innerR, rot) {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = (i % 2 === 0) ? outerR : innerR;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.restore();
  }

  function ensureInit(ch) {
    if (!ch) return;
    if (!ch.luxInit) {
      ch.luxInit = true;
      ch.attackRange = ATTACK_RANGE;
      if (!Number.isFinite(ch.maxMana) || ch.maxMana <= 0) {
        ch.maxMana = BASE_MAX_MANA;
      }
      if (!Number.isFinite(ch.mana)) {
        ch.mana = ch.maxMana;
      }
      if (!ch.cds) {
        ch.cds = { Q: 0, W: 0, E: 0, R: 0 };
      }
      ch.luxQShots = [];
      ch.luxWand = null;
      ch.luxESphere = null;
      ch.luxERecastLock = 0;
      ch.luxRBeam = null;
      ch.luxMarks = [];
      ch.luxRoots = [];
      ch.luxSlows = [];
      ch.luxShield = { amount: 0, maxAmount: 0, timer: 0, maxTimer: 0, prevHp: num(ch.hp, 580) };
      ch.luxAllyShields = [];
      ch.luxCastAnim = 0;
      ch.luxCastSlot = '';
      ch.luxAnimTime = 0;
      ch.luxWasDead = false;
      ch.luxPrevX = num(ch.x, 0);
      ch.luxPrevY = num(ch.y, 0);
      ch.luxMoveBlend = 0;
    } else {
      ch.attackRange = ATTACK_RANGE;
      if (!Number.isFinite(ch.maxMana) || ch.maxMana <= 0) ch.maxMana = BASE_MAX_MANA;
      if (!Number.isFinite(ch.mana)) ch.mana = ch.maxMana;
      if (!Array.isArray(ch.luxQShots)) ch.luxQShots = [];
      if (!Array.isArray(ch.luxMarks)) ch.luxMarks = [];
      if (!Array.isArray(ch.luxRoots)) ch.luxRoots = [];
      if (!Array.isArray(ch.luxSlows)) ch.luxSlows = [];
      if (!Array.isArray(ch.luxAllyShields)) ch.luxAllyShields = [];
      if (!ch.luxShield || typeof ch.luxShield !== 'object') {
        ch.luxShield = { amount: 0, maxAmount: 0, timer: 0, maxTimer: 0, prevHp: num(ch.hp, 580) };
      }
      if (!Number.isFinite(ch.luxERecastLock)) ch.luxERecastLock = 0;
      if (!Number.isFinite(ch.luxCastAnim)) ch.luxCastAnim = 0;
      if (!Number.isFinite(ch.luxAnimTime)) ch.luxAnimTime = 0;
      if (!Number.isFinite(ch.luxMoveBlend)) ch.luxMoveBlend = 0;
      if (!Number.isFinite(ch.luxPrevX)) ch.luxPrevX = num(ch.x, 0);
      if (!Number.isFinite(ch.luxPrevY)) ch.luxPrevY = num(ch.y, 0);
    }
  }

  function resetRuntimeState(ch) {
    ch.luxQShots = [];
    ch.luxWand = null;
    ch.luxESphere = null;
    ch.luxERecastLock = 0;
    ch.luxRBeam = null;
    ch.luxMarks = [];
    ch.luxRoots = [];
    ch.luxSlows = [];
    ch.luxAllyShields = [];
    ch.luxShield = { amount: 0, maxAmount: 0, timer: 0, maxTimer: 0, prevHp: num(ch.hp, num(ch.maxHp, 580)) };
    ch.luxCastAnim = 0;
    ch.luxCastSlot = '';
    ch.luxMoveBlend = 0;
  }

  function applyOrRefreshMark(ch, target, grace) {
    if (!target || !target.alive || isTurretUnit(target)) return;
    const g = Math.max(0.06, num(grace, 0.12));
    for (let i = 0; i < ch.luxMarks.length; i++) {
      const m = ch.luxMarks[i];
      if (m.target === target) {
        m.timer = MARK_DUR;
        m.maxTimer = MARK_DUR;
        m.spellGrace = Math.max(num(m.spellGrace, 0), g);
        m.prevHp = num(target.hp, 0);
        return;
      }
    }
    ch.luxMarks.push({
      target: target,
      timer: MARK_DUR,
      maxTimer: MARK_DUR,
      spellGrace: g,
      prevHp: num(target.hp, 0)
    });
  }

  function igniteMark(ch, target, api, keepMark) {
    let idx = -1;
    for (let i = 0; i < ch.luxMarks.length; i++) {
      if (ch.luxMarks[i].target === target) {
        idx = i;
        break;
      }
    }
    if (idx === -1) {
      if (keepMark) applyOrRefreshMark(ch, target, 0.14);
      return false;
    }

    const dmg = getPassiveDamage(ch, api);
    if (target && target.alive) {
      api.dealDamage(ch, target, dmg, 'magic', false, false);
      api.spawnParticles(target.x, target.y - 10, 12, '#fef08a', 140, 0.34, 3.2);
      api.spawnParticles(target.x, target.y - 10, 6, '#bae6fd', 110, 0.28, 2.6);
      api.addFloatText(target.x, target.y - 36, 'CHỚP LỬA!', '#fde047', 12);
      if (api.state && Array.isArray(api.state.slashFx)) {
        api.state.slashFx.push({
          type: 'luxPassiveProc',
          x: target.x,
          y: target.y - 8,
          life: 0.34,
          maxLife: 0.34,
          radius: getUnitRadius(target) + 26
        });
      }
      callSfx(api, 'luxPassiveProc');
    }

    if (keepMark && target && target.alive) {
      const m = ch.luxMarks[idx];
      m.timer = MARK_DUR;
      m.maxTimer = MARK_DUR;
      m.spellGrace = 0.14;
      m.prevHp = num(target.hp, 0);
    } else {
      ch.luxMarks.splice(idx, 1);
    }
    return true;
  }

  function addRootVisual(ch, target, dur) {
    if (!target || !target.alive) return;
    for (let i = 0; i < ch.luxRoots.length; i++) {
      if (ch.luxRoots[i].target === target) {
        ch.luxRoots[i].timer = Math.max(ch.luxRoots[i].timer, dur);
        ch.luxRoots[i].maxTimer = Math.max(ch.luxRoots[i].maxTimer, dur);
        return;
      }
    }
    ch.luxRoots.push({ target: target, timer: dur, maxTimer: dur });
  }

  function addSlowVisual(ch, target, dur, slowPct) {
    if (!target || !target.alive) return;
    target.slowTimer = Math.max(num(target.slowTimer, 0), dur);
    target.slowAmt = Math.max(num(target.slowAmt, 0), slowPct);
    target.slowMult = Math.min(num(target.slowMult, 1), 1 - slowPct);
    for (let i = 0; i < ch.luxSlows.length; i++) {
      if (ch.luxSlows[i].target === target) {
        ch.luxSlows[i].timer = Math.max(ch.luxSlows[i].timer, dur);
        ch.luxSlows[i].pct = Math.max(ch.luxSlows[i].pct, slowPct);
        return;
      }
    }
    ch.luxSlows.push({ target: target, timer: dur, pct: slowPct });
  }

  function grantShieldToSelf(ch, addAmt, api, showFx) {
    const cap = addAmt * 2.25;
    const cur = (num(ch.luxShield.timer, 0) > 0) ? num(ch.luxShield.amount, 0) : 0;
    const next = Math.min(cap, cur + addAmt);
    ch.luxShield.amount = next;
    ch.luxShield.maxAmount = Math.max(num(ch.luxShield.maxAmount, 0), next);
    ch.luxShield.timer = W_SHIELD_DUR;
    ch.luxShield.maxTimer = W_SHIELD_DUR;
    ch.luxShield.prevHp = num(ch.hp, 0);

    if (showFx) {
      api.spawnParticles(ch.x, ch.y - 12, 10, '#fef08a', 95, 0.36, 2.8);
      api.spawnParticles(ch.x, ch.y - 12, 6, '#e0f2fe', 80, 0.32, 2.4);
      api.addFloatText(ch.x, ch.y - 42, '+' + Math.round(addAmt) + ' GIÁP', '#fef08a', 12);
      if (api.state && Array.isArray(api.state.slashFx)) {
        api.state.slashFx.push({
          type: 'luxWShield',
          x: ch.x,
          y: ch.y - 6,
          life: 0.36,
          maxLife: 0.36,
          radius: 36
        });
      }
      callSfx(api, 'luxWShield');
    }
  }

  function grantShieldToAlly(ch, ally, addAmt, api) {
    if (!ally || ally === ch || !ally.alive) return;
    let rec = null;
    for (let i = 0; i < ch.luxAllyShields.length; i++) {
      if (ch.luxAllyShields[i].target === ally) {
        rec = ch.luxAllyShields[i];
        break;
      }
    }
    const cap = addAmt * 2.25;
    if (rec) {
      rec.amount = Math.min(cap, rec.amount + addAmt);
      rec.maxAmount = Math.max(rec.maxAmount, rec.amount);
      rec.timer = W_SHIELD_DUR;
      rec.maxTimer = W_SHIELD_DUR;
      rec.prevHp = num(ally.hp, 0);
    } else {
      ch.luxAllyShields.push({
        target: ally,
        amount: addAmt,
        maxAmount: addAmt,
        timer: W_SHIELD_DUR,
        maxTimer: W_SHIELD_DUR,
        prevHp: num(ally.hp, 0)
      });
    }
    api.spawnParticles(ally.x, ally.y - 10, 8, '#fef08a', 85, 0.32, 2.5);
    api.addFloatText(ally.x, ally.y - 38, '+' + Math.round(addAmt) + ' GIÁP', '#fef08a', 11);
    callSfx(api, 'luxWShield');
  }

  function detonateESphere(ch, sphere, api) {
    if (!sphere || sphere.detonated) return;
    sphere.detonated = true;
    const dmg = getEDamage(ch, api);
    const enemies = api.getEnemyUnits(ch.team, false) || [];
    for (let i = 0; i < enemies.length; i++) {
      const u = enemies[i];
      if (!u || !u.alive) continue;
      const d = dist(sphere.x, sphere.y, u.x, u.y);
      if (d <= E_RADIUS + getUnitRadius(u)) {
        api.dealDamage(ch, u, dmg, 'magic', false, false);
        addSlowVisual(ch, u, 1.0, getESlowPct(ch));
        applyOrRefreshMark(ch, u, 0.14);
      }
    }
    api.spawnParticles(sphere.x, sphere.y, 24, '#fef08a', 190, 0.45, 3.8);
    api.spawnParticles(sphere.x, sphere.y, 14, '#7dd3fc', 165, 0.40, 3.0);
    api.spawnParticles(sphere.x, sphere.y, 10, '#f5d0fe', 145, 0.38, 2.8);
    if (api.state && Array.isArray(api.state.slashFx)) {
      api.state.slashFx.push({
        type: 'luxEBurst',
        x: sphere.x,
        y: sphere.y,
        life: 0.42,
        maxLife: 0.42,
        radius: E_RADIUS
      });
    }
    callSfx(api, 'luxEDetonate');
    ch.luxESphere = null;
  }

  function fireFinalSpark(ch, beam, api) {
    const dmg = getRDamage(ch, api);
    const enemies = api.getEnemyUnits(ch.team, false) || [];
    let hitCount = 0;
    for (let i = 0; i < enemies.length; i++) {
      const u = enemies[i];
      if (!u || !u.alive) continue;
      const d = api.pointToSegDist(u.x, u.y, beam.x1, beam.y1, beam.x2, beam.y2);
      if (d <= R_HALF_WIDTH + getUnitRadius(u)) {
        hitCount++;
        igniteMark(ch, u, api, true);
        if (u.alive) {
          api.dealDamage(ch, u, dmg, 'magic', false, false);
          applyOrRefreshMark(ch, u, 0.16);
          api.spawnParticles(u.x, u.y - 8, 18, '#ffffff', 210, 0.42, 3.6);
          api.spawnParticles(u.x, u.y - 8, 12, '#fde047', 180, 0.38, 3.2);
          if (api.state && Array.isArray(api.state.slashFx)) {
            api.state.slashFx.push({
              type: 'luxRBurst',
              x: u.x,
              y: u.y - 6,
              life: 0.38,
              maxLife: 0.38,
              radius: 42
            });
          }
        }
      }
    }

    const sampleSteps = 14;
    for (let s = 1; s <= sampleSteps; s++) {
      const t = s / sampleSteps;
      const px = api.lerp(beam.x1, beam.x2, t);
      const py = api.lerp(beam.y1, beam.y2, t);
      api.spawnParticles(px, py, 3, (s % 2 === 0) ? '#fef08a' : '#bae6fd', 130, 0.38, 3.2);
    }

    if (api.state && Array.isArray(api.state.slashFx)) {
      api.state.slashFx.push({
        type: 'luxRBurst',
        x: beam.x1,
        y: beam.y1,
        life: 0.45,
        maxLife: 0.45,
        radius: 68
      });
    }

    if (hitCount > 0) {
      api.addFloatText(ch.x, ch.y - 54, 'CẦU VỒNG TỐI THƯỢNG!', '#fde047', 13);
    }
    callSfx(api, 'luxRFire');
  }

  function updateShieldRecord(rec, target, dt, api) {
    if (!rec || !target || !target.alive) return false;
    rec.timer = num(rec.timer, 0) - dt;
    if (rec.timer <= 0 || num(rec.amount, 0) <= 0) return false;

    const curHp = num(target.hp, 0);
    const prevHp = num(rec.prevHp, curHp);
    const drop = prevHp - curHp;
    if (drop > 0.25 && rec.amount > 0) {
      const absorb = Math.min(rec.amount, drop);
      rec.amount -= absorb;
      api.healChampion(target, absorb, false);
      api.spawnParticles(target.x, target.y - 10, 4, '#fef08a', 75, 0.24, 2.2);
      if (absorb >= 8) {
        api.addFloatText(target.x, target.y - 28, '-' + Math.round(absorb) + ' GIÁP', '#e0f2fe', 10);
      }
    }
    rec.prevHp = num(target.hp, curHp);
    return rec.amount > 0.1 && rec.timer > 0;
  }

  function drawRadiantStaff(c, x, y, angle, scale, glowPower, isSpinning, spinAngle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);

    if (isSpinning) {
      c.rotate(spinAngle);
    }

    // Shaft shadow
    c.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    c.lineWidth = 4.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-14, 1.5);
    c.lineTo(15, 1.5);
    c.stroke();

    // Ornate gold shaft
    const shaftGrad = c.createLinearGradient(-15, -2, 16, 2);
    shaftGrad.addColorStop(0, '#92400e');
    shaftGrad.addColorStop(0.5, '#facc15');
    shaftGrad.addColorStop(1, '#fef08a');
    c.strokeStyle = shaftGrad;
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(-15, 0);
    c.lineTo(15, 0);
    c.stroke();

    // Butt gem
    c.fillStyle = '#38bdf8';
    c.beginPath();
    c.moveTo(-18, 0);
    c.lineTo(-14, -2.5);
    c.lineTo(-11, 0);
    c.lineTo(-14, 2.5);
    c.closePath();
    c.fill();

    // Top crescent cradle
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(19, 0, 7.2, Math.PI * 0.52, Math.PI * 1.48);
    c.stroke();

    c.strokeStyle = '#fef9c3';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(14, -5.5);
    c.lineTo(22, -7.8);
    c.moveTo(14, 5.5);
    c.lineTo(22, 7.8);
    c.stroke();

    // Glowing star crystal
    const orbR = 4.4 + glowPower * 2.2;
    const halo = c.createRadialGradient(20, 0, 0, 20, 0, orbR * 3.1);
    halo.addColorStop(0, 'rgba(255, 255, 255, ' + clamp(0.85 + glowPower * 0.15, 0, 1) + ')');
    halo.addColorStop(0.35, 'rgba(254, 240, 138, ' + clamp(0.55 + glowPower * 0.3, 0, 0.9) + ')');
    halo.addColorStop(0.7, 'rgba(125, 211, 252, ' + clamp(0.2 + glowPower * 0.25, 0, 0.5) + ')');
    halo.addColorStop(1, 'rgba(125, 211, 252, 0)');
    c.fillStyle = halo;
    c.beginPath();
    c.arc(20, 0, orbR * 3.1, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#ffffff';
    drawFourPointStar(c, 20, 0, orbR * 1.55, orbR * 0.48, glowPower * 1.2);
    c.fill();

    c.restore();
  }

  function drawRainbowBeam(ctx, beam, now) {
    const dx = beam.x2 - beam.x1;
    const dy = beam.y2 - beam.y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(beam.x1, beam.y1);
    ctx.rotate(ang);

    if (beam.phase === 'charge') {
      const p = clamp(1 - beam.timer / R_CHARGE_DUR, 0, 1);
      const warnW = R_HALF_WIDTH * (1 - p * 0.15);

      // Outer faint golden zone corridor
      const bg = ctx.createLinearGradient(0, -warnW, 0, warnW);
      bg.addColorStop(0, 'rgba(250, 204, 21, 0)');
      bg.addColorStop(0.5, 'rgba(254, 240, 138, ' + (0.09 + p * 0.16) + ')');
      bg.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, -warnW, len, warnW * 2);

      // Converging crisp warning lines
      const edgeOff = R_HALF_WIDTH * (1 - p * 0.88);
      ctx.strokeStyle = 'rgba(248, 113, 113, ' + (0.45 + p * 0.5) + ')';
      ctx.lineWidth = 1.6 + p * 1.4;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -now * 160;
      ctx.beginPath();
      ctx.moveTo(0, -R_HALF_WIDTH);
      ctx.lineTo(len, -R_HALF_WIDTH);
      ctx.moveTo(0, R_HALF_WIDTH);
      ctx.lineTo(len, R_HALF_WIDTH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Converging bright gold rails
      ctx.strokeStyle = 'rgba(254, 240, 138, ' + (0.55 + p * 0.45) + ')';
      ctx.lineWidth = 1.8 + p * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -edgeOff);
      ctx.lineTo(len, -edgeOff);
      ctx.moveTo(0, edgeOff);
      ctx.lineTo(len, edgeOff);
      ctx.stroke();

      // Thin central razor indicator
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.5 + p * 0.5) + ')';
      ctx.lineWidth = 1.5 + p * 4.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();

      // Origin sigil flare
      const flareR = 16 + p * 34;
      const og = ctx.createRadialGradient(0, 0, 0, 0, 0, flareR);
      og.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      og.addColorStop(0.45, 'rgba(253, 224, 71, 0.72)');
      og.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(0, 0, flareR, 0, Math.PI * 2);
      ctx.fill();
    } else if (beam.phase === 'fire') {
      const p = clamp(beam.timer / R_FIRE_DUR, 0, 1);
      const alpha = Math.pow(p, 0.65);
      const pulse = 1 + Math.sin(now * 58) * 0.08;
      const hw = R_HALF_WIDTH * (0.45 + 0.78 * p) * pulse;

      // Iridescent rainbow fringe
      const prism = ctx.createLinearGradient(0, -hw * 1.45, 0, hw * 1.45);
      prism.addColorStop(0, 'rgba(192, 132, 252, 0)');
      prism.addColorStop(0.18, 'rgba(244, 114, 182, ' + (0.38 * alpha) + ')');
      prism.addColorStop(0.32, 'rgba(56, 189, 248, ' + (0.58 * alpha) + ')');
      prism.addColorStop(0.44, 'rgba(253, 224, 71, ' + (0.9 * alpha) + ')');
      prism.addColorStop(0.5, 'rgba(255, 255, 255, ' + alpha + ')');
      prism.addColorStop(0.56, 'rgba(253, 224, 71, ' + (0.9 * alpha) + ')');
      prism.addColorStop(0.68, 'rgba(56, 189, 248, ' + (0.58 * alpha) + ')');
      prism.addColorStop(0.82, 'rgba(244, 114, 182, ' + (0.38 * alpha) + ')');
      prism.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = prism;
      ctx.fillRect(-10, -hw * 1.45, len + 28, hw * 2.9);

      // Blazing golden outer stream
      ctx.fillStyle = 'rgba(254, 240, 138, ' + (0.88 * alpha) + ')';
      ctx.fillRect(0, -hw * 0.62, len + 12, hw * 1.24);

      // Pure white incandescent core
      ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha + ')';
      ctx.fillRect(0, -hw * 0.34, len + 18, hw * 0.68);

      // Chromatic streaks racing downrange
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.75 * alpha) + ')';
      ctx.lineWidth = 2.4;
      for (let i = -2; i <= 2; i++) {
        const yy = i * hw * 0.25;
        ctx.beginPath();
        const offset = (now * 1600 + i * 190) % 240;
        for (let sx = -offset; sx < len; sx += 240) {
          ctx.moveTo(Math.max(0, sx), yy);
          ctx.lineTo(Math.min(len, sx + 115), yy);
        }
        ctx.stroke();
      }

      // Origin supernova burst
      const origR = hw * 2.1;
      const og = ctx.createRadialGradient(0, 0, 0, 0, 0, origR);
      og.addColorStop(0, 'rgba(255, 255, 255, ' + alpha + ')');
      og.addColorStop(0.32, 'rgba(254, 240, 138, ' + (0.88 * alpha) + ')');
      og.addColorStop(0.65, 'rgba(125, 211, 252, ' + (0.4 * alpha) + ')');
      og.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(0, 0, origR, 0, Math.PI * 2);
      ctx.fill();

      // Tip burst cap
      const tipG = ctx.createRadialGradient(len, 0, 0, len, 0, hw * 1.4);
      tipG.addColorStop(0, 'rgba(255, 255, 255, ' + alpha + ')');
      tipG.addColorStop(0.5, 'rgba(253, 224, 71, ' + (0.65 * alpha) + ')');
      tipG.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = tipG;
      ctx.beginPath();
      ctx.arc(len, 0, hw * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  window.registerChampion({
    id: CHAMP_ID,
    label: 'Lux',
    info: {
      role: 'PHÁP SƯ / HỖ TRỢ',
      res: 'NĂNG LƯỢNG',
      hp: 580,
      ad: 54,
      arm: 21,
      as: 0.67,
      spells: ['flash', 'ignite']
    },
    growth: {
      hpG: 99,
      adG: 3.3,
      asG: 0.015,
      armG: 5.2,
      mrG: 1.3
    },
    cooldowns: {
      Q: COOLDOWNS.Q,
      W: COOLDOWNS.W,
      E: COOLDOWNS.E,
      R: COOLDOWNS.R
    },
    skills: {
      P: {
        name: 'Chớp Lửa Soi Rọi',
        meta: 'Nội tại • Đánh dấu 6s',
        desc: 'Kỹ năng gây sát thương của Lux phủ năng lượng ánh sáng lên kẻ địch trong 6 giây. Đòn đánh thường kế tiếp hoặc Cầu Vồng Tối Thượng sẽ kích nổ dấu ấn, gây thêm sát thương phép theo cấp độ.'
      },
      Q: {
        name: 'Khóa Ánh Sáng',
        meta: '50 NL • 10s',
        desc: 'Phóng ra quả cầu ánh sáng theo đường thẳng, gây sát thương phép và trói chân tối đa 2 mục tiêu đầu tiên trúng phải trong 2 giây, đồng thời gắn dấu Chớp Lửa Soi Rọi.'
      },
      W: {
        name: 'Lăng Kính Phòng Hộ',
        meta: '60 NL • 12s',
        desc: 'Ném quyền trượng theo hướng chỉ định rồi bay ngược về, tạo lá chắn ánh sáng cộng dồn cho Lux và đồng minh trên cả hai lượt đi và về trong 2.5 giây.'
      },
      E: {
        name: 'Quả Cầu Ánh Sáng',
        meta: '70 NL • 10s • Tái kích hoạt',
        desc: 'Bắn vùng ánh sáng xoắn làm chậm 25%–45% kẻ địch bên trong và tồn tại 5 giây. Tái kích hoạt E để kích nổ sớm, gây sát thương phép diện rộng và gắn dấu Chớp Lửa Soi Rọi.'
      },
      R: {
        name: 'Cầu Vồng Tối Thượng',
        meta: '100 NL • 30/25/20s',
        desc: 'Sau 0.85 giây tụ năng lượng, bắn chùm tia sáng khổng lồ xuyên suốt đường thẳng tầm rất xa, gây sát thương phép lớn. Kích nổ ngay và làm mới lại dấu ấn Chớp Lửa Soi Rọi.'
      }
    },
    portraitBg: '#1e2f56',

    drawPortrait(c) {
      c.save();

      // Luminous Demacian royal sky & golden rays
      const bg = c.createRadialGradient(48, 36, 4, 48, 48, 68);
      bg.addColorStop(0, '#4f7bd9');
      bg.addColorStop(0.55, '#1e3566');
      bg.addColorStop(1, '#0f172a');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Soft prismatic diagonal sunbeams
      c.save();
      c.translate(48, 44);
      for (let i = 0; i < 6; i++) {
        c.rotate(Math.PI / 3);
        const rayG = c.createLinearGradient(0, 0, 56, 0);
        rayG.addColorStop(0, (i % 2 === 0) ? 'rgba(254, 240, 138, 0.28)' : 'rgba(125, 211, 252, 0.2)');
        rayG.addColorStop(1, 'rgba(254, 240, 138, 0)');
        c.fillStyle = rayG;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(62, -9);
        c.lineTo(62, 9);
        c.closePath();
        c.fill();
      }
      c.restore();

      // Warm golden aura behind head
      const aura = c.createRadialGradient(48, 40, 6, 48, 40, 34);
      aura.addColorStop(0, 'rgba(254, 249, 195, 0.62)');
      aura.addColorStop(0.55, 'rgba(250, 204, 21, 0.16)');
      aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
      c.fillStyle = aura;
      c.beginPath();
      c.arc(48, 40, 34, 0, Math.PI * 2);
      c.fill();

      // Back blonde hair volume
      const backHairG = c.createLinearGradient(22, 22, 74, 80);
      backHairG.addColorStop(0, '#facc15');
      backHairG.addColorStop(0.55, '#d97706');
      backHairG.addColorStop(1, '#92400e');
      c.fillStyle = backHairG;
      c.beginPath();
      c.moveTo(22, 42);
      c.quadraticCurveTo(14, 62, 20, 86);
      c.lineTo(76, 86);
      c.quadraticCurveTo(82, 60, 74, 42);
      c.quadraticCurveTo(70, 12, 48, 12);
      c.quadraticCurveTo(26, 12, 22, 42);
      c.closePath();
      c.fill();

      // Royal blue inner tunic / cloak
      c.fillStyle = '#1e3a8a';
      c.beginPath();
      c.moveTo(10, 96);
      c.lineTo(22, 72);
      c.lineTo(74, 72);
      c.lineTo(86, 96);
      c.closePath();
      c.fill();

      // White Demacian chestplate
      const armorG = c.createLinearGradient(28, 66, 68, 96);
      armorG.addColorStop(0, '#ffffff');
      armorG.addColorStop(0.55, '#e2e8f0');
      armorG.addColorStop(1, '#cbd5e1');
      c.fillStyle = armorG;
      c.beginPath();
      c.moveTo(26, 96);
      c.lineTo(31, 69);
      c.quadraticCurveTo(48, 76, 65, 69);
      c.lineTo(70, 96);
      c.closePath();
      c.fill();

      // Winged gold shoulder pauldrons
      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#d97706';
      c.lineWidth = 2.0;
      c.beginPath();
      c.moveTo(12, 85);
      c.quadraticCurveTo(16, 64, 34, 68);
      c.lineTo(31, 86);
      c.closePath();
      c.fill();
      c.stroke();

      c.beginPath();
      c.moveTo(84, 85);
      c.quadraticCurveTo(80, 64, 62, 68);
      c.lineTo(65, 86);
      c.closePath();
      c.fill();
      c.stroke();

      // Gold armor trim V
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(33, 71);
      c.lineTo(48, 86);
      c.lineTo(63, 71);
      c.stroke();

      // Collar sapphire brooch
      c.fillStyle = '#0284c7';
      c.strokeStyle = '#fde047';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(48, 74);
      c.lineTo(52.5, 79.5);
      c.lineTo(48, 85);
      c.lineTo(43.5, 79.5);
      c.closePath();
      c.fill();
      c.stroke();

      // Neck
      c.fillStyle = '#f5c7a9';
      c.fillRect(42.5, 58, 11, 14);
      c.fillStyle = 'rgba(180, 83, 9, 0.16)';
      c.beginPath();
      c.ellipse(48, 61, 6, 3.2, 0, 0, Math.PI * 2);
      c.fill();

      // Face oval
      const skinG = c.createRadialGradient(46, 40, 4, 48, 44, 22);
      skinG.addColorStop(0, '#fff1e6');
      skinG.addColorStop(0.75, '#fbd4b7');
      skinG.addColorStop(1, '#efb792');
      c.fillStyle = skinG;
      c.beginPath();
      c.moveTo(31, 38);
      c.quadraticCurveTo(31, 56, 48, 62);
      c.quadraticCurveTo(65, 56, 65, 38);
      c.quadraticCurveTo(65, 22, 48, 22);
      c.quadraticCurveTo(31, 22, 31, 38);
      c.closePath();
      c.fill();

      // Rosy cheeks
      c.fillStyle = 'rgba(244, 114, 182, 0.25)';
      c.beginPath();
      c.ellipse(38.5, 48.5, 4.2, 2.2, 0, 0, Math.PI * 2);
      c.ellipse(57.5, 48.5, 4.2, 2.2, 0, 0, Math.PI * 2);
      c.fill();

      // Expressive bright blue eyes
      const drawEye = function (ex) {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.ellipse(ex, 43.5, 4.1, 3.3, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0284c7';
        c.beginPath();
        c.arc(ex, 43.7, 2.6, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.arc(ex, 43.8, 1.35, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(ex - 1.1, 42.6, 1.0, 0, Math.PI * 2);
        c.fill();
        // Upper lash line
        c.strokeStyle = '#334155';
        c.lineWidth = 1.6;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(ex, 44.3, 4.5, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();
      };
      drawEye(40.2);
      drawEye(55.8);

      // Eyebrows
      c.strokeStyle = '#b45309';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(35.5, 37.8);
      c.quadraticCurveTo(40, 35.8, 44.2, 37.5);
      c.moveTo(51.8, 37.5);
      c.quadraticCurveTo(56, 35.8, 60.5, 37.8);
      c.stroke();

      // Subtle nose & optimistic smile
      c.strokeStyle = '#d48d68';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(48, 45.5);
      c.lineTo(47.2, 49.4);
      c.lineTo(49, 49.9);
      c.stroke();

      c.strokeStyle = '#be4b62';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(42.5, 53.2);
      c.quadraticCurveTo(48, 57.2, 53.5, 53.2);
      c.stroke();

      // Front golden blonde bangs & framing locks
      const hairG = c.createLinearGradient(28, 13, 68, 46);
      hairG.addColorStop(0, '#fef9c3');
      hairG.addColorStop(0.32, '#fde047');
      hairG.addColorStop(0.7, '#eab308');
      hairG.addColorStop(1, '#ca8a04');
      c.fillStyle = hairG;

      // Top crown hair
      c.beginPath();
      c.moveTo(27, 42);
      c.quadraticCurveTo(22, 16, 48, 14);
      c.quadraticCurveTo(74, 16, 69, 42);
      c.quadraticCurveTo(64, 28, 55, 29);
      c.lineTo(50, 37);
      c.lineTo(46, 28);
      c.lineTo(40, 37);
      c.quadraticCurveTo(33, 28, 27, 42);
      c.closePath();
      c.fill();

      // Side framing locks
      c.beginPath();
      c.moveTo(31, 30);
      c.quadraticCurveTo(24, 52, 29, 70);
      c.quadraticCurveTo(35, 56, 33, 40);
      c.closePath();
      c.fill();

      c.beginPath();
      c.moveTo(65, 30);
      c.quadraticCurveTo(72, 52, 67, 70);
      c.quadraticCurveTo(61, 56, 63, 40);
      c.closePath();
      c.fill();

      // Hair highlight sheen
      c.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      c.lineWidth = 2.0;
      c.beginPath();
      c.arc(48, 30, 15.5, Math.PI * 1.15, Math.PI * 1.82);
      c.stroke();

      // Small gold-blue Demacian hair circlet
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(48, 33, 18.5, Math.PI * 1.24, Math.PI * 1.76);
      c.stroke();
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.moveTo(48, 12.2);
      c.lineTo(50.8, 15.5);
      c.lineTo(48, 18.8);
      c.lineTo(45.2, 15.5);
      c.closePath();
      c.fill();

      // Radiant Staff glowing head in lower right foreground
      drawRadiantStaff(c, 77, 79, -1.08, 0.78, 0.7, false, 0);

      // Ambient sparkles
      c.fillStyle = '#ffffff';
      drawFourPointStar(c, 18, 22, 5.2, 1.5, 0.2);
      c.fill();
      c.fillStyle = '#fef08a';
      drawFourPointStar(c, 78, 20, 4.4, 1.2, 0.6);
      c.fill();
      c.fillStyle = '#bae6fd';
      drawFourPointStar(c, 22, 54, 3.2, 1.0, 0.1);
      c.fill();

      c.restore();
    },

    drawSkillIcon(slot, c, w, h, opts) {
      c.save();
      const s = Math.min(w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const isRecast = !!(opts && opts.recast);

      // Shared base dark navy square gradient
      const bg = c.createRadialGradient(cx, cy * 0.85, s * 0.05, cx, cy, s * 0.78);
      if (slot === 'P') {
        bg.addColorStop(0, '#78350f');
        bg.addColorStop(0.55, '#1e293b');
        bg.addColorStop(1, '#090f1d');
      } else if (slot === 'Q') {
        bg.addColorStop(0, '#0c4a6e');
        bg.addColorStop(0.6, '#172554');
        bg.addColorStop(1, '#0b1020');
      } else if (slot === 'W') {
        bg.addColorStop(0, '#1e40af');
        bg.addColorStop(0.55, '#1e1b4b');
        bg.addColorStop(1, '#0b1020');
      } else if (slot === 'E') {
        bg.addColorStop(0, isRecast ? '#b45309' : '#0e7490');
        bg.addColorStop(0.58, '#1e1b4b');
        bg.addColorStop(1, '#0a0f1f');
      } else {
        bg.addColorStop(0, '#7c2d12');
        bg.addColorStop(0.45, '#1e3a8a');
        bg.addColorStop(1, '#090d1a');
      }
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);

      if (slot === 'P') {
        // Chớp Lửa Soi Rọi: golden starburst seal
        const halo = c.createRadialGradient(cx, cy, 0, cx, cy, s * 0.48);
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        halo.addColorStop(0.35, 'rgba(253, 224, 71, 0.75)');
        halo.addColorStop(0.7, 'rgba(125, 211, 252, 0.25)');
        halo.addColorStop(1, 'rgba(125, 211, 252, 0)');
        c.fillStyle = halo;
        c.beginPath();
        c.arc(cx, cy, s * 0.48, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = '#fde047';
        c.lineWidth = s * 0.04;
        c.beginPath();
        c.arc(cx, cy, s * 0.30, 0, Math.PI * 2);
        c.stroke();

        c.fillStyle = '#fef9c3';
        drawFourPointStar(c, cx, cy, s * 0.42, s * 0.11, 0);
        c.fill();
        c.fillStyle = '#ffffff';
        drawFourPointStar(c, cx, cy, s * 0.26, s * 0.07, Math.PI / 4);
        c.fill();
      } else if (slot === 'Q') {
        // Khóa Ánh Sáng: twin light binding orbs & snare ribbons
        c.strokeStyle = '#38bdf8';
        c.lineWidth = s * 0.07;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(w * 0.12, h * 0.78);
        c.quadraticCurveTo(w * 0.48, h * 0.56, w * 0.82, h * 0.22);
        c.stroke();

        c.strokeStyle = '#fef08a';
        c.lineWidth = s * 0.035;
        c.beginPath();
        c.moveTo(w * 0.12, h * 0.78);
        c.quadraticCurveTo(w * 0.48, h * 0.56, w * 0.82, h * 0.22);
        c.stroke();

        // Bound diamond cage rings
        const orbPts = [{ x: w * 0.36, y: h * 0.62, r: s * 0.17 }, { x: w * 0.69, y: h * 0.32, r: s * 0.20 }];
        for (let i = 0; i < orbPts.length; i++) {
          const p = orbPts[i];
          const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.6);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.45, 'rgba(253, 224, 71, 0.85)');
          g.addColorStop(1, 'rgba(56, 189, 248, 0)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(p.x, p.y, p.r * 1.6, 0, Math.PI * 2);
          c.fill();

          c.strokeStyle = '#ffffff';
          c.lineWidth = s * 0.03;
          c.save();
          c.translate(p.x, p.y);
          c.rotate(Math.PI / 4);
          c.strokeRect(-p.r * 0.72, -p.r * 0.72, p.r * 1.44, p.r * 1.44);
          c.restore();
        }
      } else if (slot === 'W') {
        // Lăng Kính Phòng Hộ: curved prismatic barrier + radiant wand
        const shieldG = c.createLinearGradient(w * 0.12, h * 0.12, w * 0.88, h * 0.88);
        shieldG.addColorStop(0, '#fef08a');
        shieldG.addColorStop(0.45, '#7dd3fc');
        shieldG.addColorStop(0.8, '#f5d0fe');
        shieldG.addColorStop(1, '#fef08a');

        c.strokeStyle = shieldG;
        c.lineWidth = s * 0.075;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(cx, cy + s * 0.06, s * 0.34, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();

        c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        c.lineWidth = s * 0.04;
        c.beginPath();
        c.arc(cx, cy + s * 0.04, s * 0.22, Math.PI * 1.05, Math.PI * 1.95);
        c.stroke();

        c.strokeStyle = 'rgba(254, 240, 138, 0.65)';
        c.lineWidth = s * 0.04;
        c.beginPath();
        c.arc(cx, cy - s * 0.06, s * 0.32, Math.PI * 0.15, Math.PI * 0.85);
        c.stroke();

        drawRadiantStaff(c, cx - s * 0.02, cy + s * 0.04, -0.78, s / 62, 0.45, false, 0);
      } else if (slot === 'E') {
        // Quả Cầu Ánh Sáng: swirling prism singularity vortex
        const vg = c.createRadialGradient(cx, cy, 0, cx, cy, s * 0.44);
        vg.addColorStop(0, '#ffffff');
        vg.addColorStop(0.28, isRecast ? '#fde047' : '#fef08a');
        vg.addColorStop(0.62, isRecast ? 'rgba(249, 115, 22, 0.62)' : 'rgba(56, 189, 248, 0.58)');
        vg.addColorStop(1, 'rgba(192, 132, 252, 0)');
        c.fillStyle = vg;
        c.beginPath();
        c.arc(cx, cy, s * 0.44, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = isRecast ? '#fef08a' : '#bae6fd';
        c.lineWidth = s * 0.045;
        c.beginPath();
        c.arc(cx, cy, s * 0.31, 0, Math.PI * 1.55);
        c.stroke();

        c.strokeStyle = '#f5d0fe';
        c.lineWidth = s * 0.032;
        c.beginPath();
        c.arc(cx, cy, s * 0.22, Math.PI * 0.5, Math.PI * 1.88);
        c.stroke();

        c.fillStyle = '#ffffff';
        drawFourPointStar(c, cx, cy, s * (isRecast ? 0.34 : 0.24), s * 0.075, 0.3);
        c.fill();
      } else {
        // Cầu Vồng Tối Thượng: massive diagonal rainbow laser beam
        c.save();
        c.translate(cx, cy);
        c.rotate(-0.68);
        const bw = s * 0.48;
        const beamG = c.createLinearGradient(0, -bw * 0.62, 0, bw * 0.62);
        beamG.addColorStop(0, 'rgba(192, 132, 252, 0)');
        beamG.addColorStop(0.2, 'rgba(244, 114, 182, 0.85)');
        beamG.addColorStop(0.36, 'rgba(56, 189, 248, 0.92)');
        beamG.addColorStop(0.46, '#fde047');
        beamG.addColorStop(0.5, '#ffffff');
        beamG.addColorStop(0.54, '#fde047');
        beamG.addColorStop(0.64, 'rgba(56, 189, 248, 0.92)');
        beamG.addColorStop(0.8, 'rgba(244, 114, 182, 0.85)');
        beamG.addColorStop(1, 'rgba(192, 132, 252, 0)');
        c.fillStyle = beamG;
        c.fillRect(-s * 0.72, -bw * 0.62, s * 1.44, bw * 1.24);

        c.fillStyle = '#ffffff';
        c.fillRect(-s * 0.72, -bw * 0.14, s * 1.44, bw * 0.28);
        c.restore();

        const fl = c.createRadialGradient(w * 0.22, h * 0.78, 0, w * 0.22, h * 0.78, s * 0.28);
        fl.addColorStop(0, '#ffffff');
        fl.addColorStop(0.5, 'rgba(253, 224, 71, 0.8)');
        fl.addColorStop(1, 'rgba(253, 224, 71, 0)');
        c.fillStyle = fl;
        c.beginPath();
        c.arc(w * 0.22, h * 0.78, s * 0.28, 0, Math.PI * 2);
        c.fill();
      }

      // Crisp inner gold border accent
      c.strokeStyle = 'rgba(254, 240, 138, 0.35)';
      c.lineWidth = Math.max(1, s * 0.025);
      roundRectPath(c, 1, 1, w - 2, h - 2, s * 0.1);
      c.stroke();

      c.restore();
    },

    draw(c, ch, api) {
      ensureInit(ch);
      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const scale = num(api.getChampScale(ch), 1);
      const t = num(ch.luxAnimTime, 0);
      const facing = num(ch.facing, 0);
      const flipX = Math.cos(facing) < -0.05 ? -1 : 1;
      const moveAmt = clamp(num(ch.luxMoveBlend, 0), 0, 1);
      const isChargingR = !!(ch.luxRBeam && ch.luxRBeam.phase === 'charge');
      const isFiringR = !!(ch.luxRBeam && ch.luxRBeam.phase === 'fire');
      const castAnim = clamp(num(ch.luxCastAnim, 0), 0, 1);
      const bob = Math.sin(t * (moveAmt > 0.2 ? 9.5 : 3.2)) * (moveAmt > 0.2 ? 1.8 : 1.1) - (isChargingR ? 2.2 : 0);

      c.scale(scale, scale);

      // Soft ground shadow
      c.fillStyle = 'rgba(15, 23, 42, 0.34)';
      c.beginPath();
      c.ellipse(0, 8, 17, 7.5, 0, 0, Math.PI * 2);
      c.fill();

      // Radiant energy glow underneath while casting R
      if (isChargingR || isFiringR) {
        const rg = c.createRadialGradient(0, 2, 2, 0, 2, 34);
        rg.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
        rg.addColorStop(0.55, 'rgba(253, 224, 71, 0.35)');
        rg.addColorStop(1, 'rgba(253, 224, 71, 0)');
        c.fillStyle = rg;
        c.beginPath();
        c.arc(0, 2, 34, 0, Math.PI * 2);
        c.fill();
      }

      // Draw upright 2.5D body (flipped horizontally with facing)
      c.save();
      c.translate(0, bob);
      c.scale(flipX, 1);

      const capeSway = Math.sin(t * (moveAmt > 0.2 ? 9.0 : 2.6)) * (2.2 + moveAmt * 3.0);

      // Billowing royal navy cape behind her
      c.fillStyle = '#1e3a8a';
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-7, -14);
      c.quadraticCurveTo(-15 - moveAmt * 4, -2 + capeSway * 0.4, -12 - moveAmt * 6 + capeSway * 0.45, 7);
      c.lineTo(10, 6);
      c.quadraticCurveTo(11, -5, 6, -14);
      c.closePath();
      c.fill();
      c.stroke();

      // Legs & white-gold greaves
      const stride = Math.sin(t * 9.5) * 3.4 * moveAmt;
      c.fillStyle = '#1e3a8a';
      c.fillRect(-5.5 + stride * 0.4, 0, 4.4, 9);
      c.fillRect(1.5 - stride * 0.4, 0, 4.4, 9);

      c.fillStyle = '#f8fafc';
      c.fillRect(-5.8 + stride * 0.4, 4.5, 4.8, 5.2);
      c.fillRect(1.2 - stride * 0.4, 4.5, 4.8, 5.2);
      c.fillStyle = '#eab308';
      c.fillRect(-6.0 + stride * 0.4, 8.2, 5.2, 2.0);
      c.fillRect(1.0 - stride * 0.4, 8.2, 5.2, 2.0);

      // White Demacian battle skirt plates over royal blue tabard
      c.fillStyle = '#2563eb';
      c.beginPath();
      c.moveTo(-9, -4);
      c.lineTo(9, -4);
      c.lineTo(11.5, 5.5);
      c.lineTo(0, 7.5);
      c.lineTo(-11.5, 5.5);
      c.closePath();
      c.fill();

      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#d97706';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-9.5, -5);
      c.lineTo(-2.2, -5);
      c.lineTo(-4.0, 5.5);
      c.lineTo(-12, 4.2);
      c.closePath();
      c.fill();
      c.stroke();

      c.beginPath();
      c.moveTo(9.5, -5);
      c.lineTo(2.2, -5);
      c.lineTo(4.0, 5.5);
      c.lineTo(12, 4.2);
      c.closePath();
      c.fill();
      c.stroke();

      // Gold belt sash
      c.fillStyle = '#f59e0b';
      c.fillRect(-7.5, -7.2, 15, 2.8);
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.arc(0, -5.8, 1.9, 0, Math.PI * 2);
      c.fill();

      // Torso breastplate
      const bodyG = c.createLinearGradient(-8, -20, 8, -6);
      bodyG.addColorStop(0, '#ffffff');
      bodyG.addColorStop(0.6, '#e2e8f0');
      bodyG.addColorStop(1, '#cbd5e1');
      c.fillStyle = bodyG;
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-8.5, -18.5);
      c.lineTo(8.5, -18.5);
      c.lineTo(6.5, -7);
      c.lineTo(-6.5, -7);
      c.closePath();
      c.fill();
      c.stroke();

      // Gold V trim & sapphire collar brooch
      c.strokeStyle = '#d97706';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-6, -18);
      c.lineTo(0, -10.5);
      c.lineTo(6, -18);
      c.stroke();

      c.fillStyle = '#0284c7';
      c.beginPath();
      c.moveTo(0, -17.8);
      c.lineTo(2.3, -15.3);
      c.lineTo(0, -12.8);
      c.lineTo(-2.3, -15.3);
      c.closePath();
      c.fill();

      // Ornate shoulder pauldrons
      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#eab308';
      c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(-9.5, -17.5, 4.6, 3.3, -0.35, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.ellipse(9.5, -17.5, 4.6, 3.3, 0.35, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Back golden blonde hair flow
      const hairSway = capeSway * 0.55;
      const hairBackG = c.createLinearGradient(-10, -34, 10, -14);
      hairBackG.addColorStop(0, '#fde047');
      hairBackG.addColorStop(0.6, '#d97706');
      hairBackG.addColorStop(1, '#92400e');
      c.fillStyle = hairBackG;
      c.beginPath();
      c.moveTo(-9.5, -24);
      c.quadraticCurveTo(-13.5 + hairSway * 0.5, -15, -10.5 + hairSway * 0.7, -9);
      c.lineTo(8.5, -11);
      c.quadraticCurveTo(11, -18, 9.2, -25);
      c.closePath();
      c.fill();

      // Head
      c.fillStyle = '#fce0c9';
      c.beginPath();
      c.arc(0, -25.8, 8.6, 0, Math.PI * 2);
      c.fill();

      // Eyes (subtle facing right inside flipped group)
      c.fillStyle = '#0284c7';
      c.beginPath();
      c.arc(1.2, -25.5, 1.35, 0, Math.PI * 2);
      c.arc(5.4, -25.5, 1.25, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(0.9, -25.9, 0.55, 0, Math.PI * 2);
      c.arc(5.1, -25.9, 0.5, 0, Math.PI * 2);
      c.fill();

      // Rosy blush & warm smile
      c.fillStyle = 'rgba(244, 114, 182, 0.30)';
      c.beginPath();
      c.arc(0.3, -23.4, 1.3, 0, Math.PI * 2);
      c.arc(6.0, -23.4, 1.1, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = '#be4b62';
      c.lineWidth = 0.9;
      c.beginPath();
      c.arc(3.3, -23.2, 1.9, 0.15, Math.PI * 0.85);
      c.stroke();

      // Front golden blonde hair crown & side lock
      const hairG = c.createLinearGradient(-9, -35, 9, -20);
      hairG.addColorStop(0, '#fef9c3');
      hairG.addColorStop(0.45, '#fde047');
      hairG.addColorStop(1, '#ca8a04');
      c.fillStyle = hairG;
      c.beginPath();
      c.arc(0, -27.2, 9.2, Math.PI * 0.92, Math.PI * 2.08);
      c.quadraticCurveTo(6, -30.5, 2, -27.5);
      c.lineTo(-2, -30.2);
      c.quadraticCurveTo(-6.5, -25.5, -9, -24.5);
      c.closePath();
      c.fill();

      // Small sapphire circlet gem
      c.fillStyle = '#38bdf8';
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(2.4, -35.6);
      c.lineTo(4.0, -33.8);
      c.lineTo(2.4, -32.0);
      c.lineTo(0.8, -33.8);
      c.closePath();
      c.fill();
      c.stroke();

      // Off-hand raised subtly when casting W or R
      if (isChargingR || castAnim > 0.1) {
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 3.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-7.5, -16);
        c.lineTo(-14, -20 - castAnim * 4);
        c.stroke();
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(-15, -21 - castAnim * 4, 2.8, 0, Math.PI * 2);
        c.fill();
      }

      c.restore();

      // Radiant Staff aimed cleanly along true facing vector (hidden while W wand is thrown!)
      if (!ch.luxWand) {
        const glowPower = isFiringR ? 1.0 : (isChargingR ? 0.88 : (castAnim > 0 ? 0.5 + castAnim * 0.4 : 0.25));
        const staffX = Math.cos(facing) * 11;
        const staffY = Math.sin(facing) * 8 - 13 + bob;
        drawRadiantStaff(c, staffX, staffY, facing, 0.92, glowPower, false, 0);
      }

      c.restore();
    },

    castAbility(ch, slot, tx, ty, api) {
      if (slot !== 'Q' && slot !== 'W' && slot !== 'E' && slot !== 'R') {
        return null;
      }
      ensureInit(ch);
      if (!ch.alive) return false;
      if (!ch.cds) ch.cds = { Q: 0, W: 0, E: 0, R: 0 };

      // Do not interrupt Final Spark charge channel
      if (ch.luxRBeam && ch.luxRBeam.phase === 'charge') {
        return false;
      }

      // E Recast detonate early (0 mana, bypasses ch.cds.E)
      if (slot === 'E' && ch.luxESphere && !ch.luxESphere.detonated) {
        if (num(ch.luxERecastLock, 0) > 0) return false;
        if (ch.luxESphere.phase === 'zone') {
          detonateESphere(ch, ch.luxESphere, api);
        } else {
          ch.luxESphere.detonateQueued = true;
          api.addFloatText(ch.x, ch.y - 44, 'CHỜ KÍCH NỔ', '#38bdf8', 11);
        }
        return true;
      }

      // Check cooldown
      if (num(ch.cds[slot], 0) > 0) return false;

      // Check mana
      const cost = num(MANA_COST[slot], 0);
      if (num(ch.mana, 0) < cost) {
        api.addFloatText(ch.x, ch.y - 44, 'THIẾU NĂNG LƯỢNG!', '#60a5fa', 12);
        return false;
      }

      const ang = safeAngle(ch, tx, ty);
      ch.facing = ang;

      if (slot === 'Q') {
        ch.mana -= cost;
        ch.cds.Q = COOLDOWNS.Q;
        ch.luxCastAnim = 0.28;
        ch.luxCastSlot = 'Q';
        ch.luxQShots.push({
          x: ch.x + Math.cos(ang) * 18,
          y: ch.y + Math.sin(ang) * 14,
          prevX: ch.x,
          prevY: ch.y,
          angle: ang,
          vx: Math.cos(ang) * Q_SPEED,
          vy: Math.sin(ang) * Q_SPEED,
          traveled: 0,
          maxRange: Q_RANGE,
          hitCount: 0,
          hitUnits: []
        });
        api.spawnParticles(ch.x + Math.cos(ang) * 20, ch.y + Math.sin(ang) * 16 - 8, 7, '#fef08a', 90, 0.25, 2.5);
        callSfx(api, 'luxQCast');
        return true;
      }

      if (slot === 'W') {
        ch.mana -= cost;
        ch.cds.W = COOLDOWNS.W;
        ch.luxCastAnim = 0.30;
        ch.luxCastSlot = 'W';

        const shieldAmt = getWShieldAmount(ch, api);
        grantShieldToSelf(ch, shieldAmt, api, true);

        const targetX = api.clamp(ch.x + Math.cos(ang) * W_RANGE, 35, api.worldWidth - 35);
        const targetY = api.clamp(ch.y + Math.sin(ang) * W_RANGE, 35, api.worldHeight - 35);
        ch.luxWand = {
          x: ch.x + Math.cos(ang) * 16,
          y: ch.y + Math.sin(ang) * 12,
          prevX: ch.x,
          prevY: ch.y,
          tx: targetX,
          ty: targetY,
          angle: ang,
          spin: 0,
          phase: 'out',
          shieldAmt: shieldAmt,
          outHit: [ch],
          retHit: []
        };
        callSfx(api, 'luxWCast');
        return true;
      }

      if (slot === 'E') {
        ch.mana -= cost;
        ch.cds.E = COOLDOWNS.E;
        ch.luxERecastLock = E_RECAST_LOCK;
        ch.luxCastAnim = 0.28;
        ch.luxCastSlot = 'E';

        const dRaw = dist(ch.x, ch.y, num(tx, ch.x), num(ty, ch.y));
        const dClamped = Math.min(dRaw > 4 ? dRaw : E_MAX_RANGE * 0.65, E_MAX_RANGE);
        const dstX = api.clamp(ch.x + Math.cos(ang) * dClamped, 35, api.worldWidth - 35);
        const dstY = api.clamp(ch.y + Math.sin(ang) * dClamped, 35, api.worldHeight - 35);
        const totalDist = Math.max(1, dist(ch.x, ch.y, dstX, dstY));

        ch.luxESphere = {
          sx: ch.x,
          sy: ch.y,
          x: ch.x,
          y: ch.y,
          tx: dstX,
          ty: dstY,
          phase: 'travel',
          traveled: 0,
          totalDist: totalDist,
          timer: E_ZONE_DUR,
          maxTimer: E_ZONE_DUR,
          detonateQueued: false,
          detonated: false
        };
        api.spawnParticles(ch.x + Math.cos(ang) * 18, ch.y + Math.sin(ang) * 12 - 8, 8, '#bae6fd', 100, 0.28, 2.5);
        callSfx(api, 'luxECast');
        return true;
      }

      if (slot === 'R') {
        ch.mana -= cost;
        ch.cds.R = getRCooldown(ch);
        ch.luxCastAnim = R_CHARGE_DUR + 0.35;
        ch.luxCastSlot = 'R';

        // Lock movement & attacks during beam channel
        ch.moveTarget = null;
        ch.attackTarget = null;
        ch.standAttack = false;
        ch.attackMove = false;

        ch.luxRBeam = {
          x1: ch.x + Math.cos(ang) * 16,
          y1: ch.y + Math.sin(ang) * 16,
          x2: ch.x + Math.cos(ang) * R_RANGE,
          y2: ch.y + Math.sin(ang) * R_RANGE,
          angle: ang,
          phase: 'charge',
          timer: R_CHARGE_DUR,
          fired: false
        };
        api.addFloatText(ch.x, ch.y - 48, 'TỤ SÁNG!', '#fef08a', 12);
        callSfx(api, 'luxRCharge');
        return true;
      }

      return false;
    },

    updateChampion(ch, rawDt, api) {
      ensureInit(ch);
      const dt = api.clamp(num(rawDt, 0), 0, 0.1);

      // Death & Respawn safety
      if (!ch.alive) {
        if (!ch.luxWasDead) {
          ch.luxWasDead = true;
          resetRuntimeState(ch);
        }
        return;
      }
      if (ch.luxWasDead) {
        ch.luxWasDead = false;
        resetRuntimeState(ch);
        ch.mana = ch.maxMana;
      }

      // Animation timing & movement blend
      ch.luxAnimTime += dt;
      const moved = dist(ch.luxPrevX, ch.luxPrevY, ch.x, ch.y);
      const targetBlend = (dt > 0 && moved / dt > 12) ? 1 : 0;
      ch.luxMoveBlend = api.lerp(ch.luxMoveBlend, targetBlend, clamp(dt * 12, 0, 1));
      ch.luxPrevX = ch.x;
      ch.luxPrevY = ch.y;

      // Mana regen
      ch.mana = Math.min(ch.maxMana, num(ch.mana, ch.maxMana) + MANA_REGEN_PER_SEC * dt);

      // Cooldown & cast anim timers
      if (ch.luxERecastLock > 0) ch.luxERecastLock = Math.max(0, ch.luxERecastLock - dt);
      if (ch.luxCastAnim > 0) ch.luxCastAnim = Math.max(0, ch.luxCastAnim - dt);

      // 1) Update self shield (Prismatic Barrier)
      if (ch.luxShield && num(ch.luxShield.timer, 0) > 0 && num(ch.luxShield.amount, 0) > 0) {
        const alive = updateShieldRecord(ch.luxShield, ch, dt, api);
        if (!alive) {
          ch.luxShield.amount = 0;
          ch.luxShield.timer = 0;
          ch.luxShield.maxAmount = 0;
        }
      } else if (ch.luxShield) {
        ch.luxShield.prevHp = num(ch.hp, 0);
      }

      // Update ally shields in 5v5
      for (let i = ch.luxAllyShields.length - 1; i >= 0; i--) {
        const rec = ch.luxAllyShields[i];
        if (!updateShieldRecord(rec, rec.target, dt, api)) {
          ch.luxAllyShields.splice(i, 1);
        }
      }

      // 2) Update Q Light Binding projectiles (pierce up to 2 targets, 2.0s root)
      const enemies = api.getEnemyUnits(ch.team, false) || [];
      for (let i = ch.luxQShots.length - 1; i >= 0; i--) {
        const orb = ch.luxQShots[i];
        orb.prevX = orb.x;
        orb.prevY = orb.y;
        const stepX = orb.vx * dt;
        const stepY = orb.vy * dt;
        orb.x += stepX;
        orb.y += stepY;
        orb.traveled += Math.hypot(stepX, stepY);

        let destroyed = false;
        for (let j = 0; j < enemies.length; j++) {
          const u = enemies[j];
          if (!u || !u.alive || orb.hitUnits.indexOf(u) !== -1) continue;
          const d = api.pointToSegDist(u.x, u.y, orb.prevX, orb.prevY, orb.x, orb.y);
          if (d <= Q_RADIUS + getUnitRadius(u)) {
            orb.hitUnits.push(u);
            orb.hitCount++;

            const dmg = getQDamage(ch, api);
            api.dealDamage(ch, u, dmg, 'magic', false, false);
            u.rootTimer = Math.max(num(u.rootTimer, 0), Q_ROOT_DUR);
            if (isChampionUnit(u, api)) {
              u.moveTarget = null;
            }
            addRootVisual(ch, u, Q_ROOT_DUR);
            applyOrRefreshMark(ch, u, 0.14);

            api.spawnParticles(u.x, u.y - 6, 12, '#fef08a', 130, 0.34, 3.0);
            api.spawnParticles(u.x, u.y - 6, 6, '#38bdf8', 110, 0.28, 2.6);
            api.addFloatText(u.x, u.y - 34, 'TRÓI CHÂN!', '#fde047', 11);
            if (api.state && Array.isArray(api.state.slashFx)) {
              api.state.slashFx.push({
                type: 'luxQHit',
                x: u.x,
                y: u.y - 4,
                life: 0.35,
                maxLife: 0.35,
                radius: getUnitRadius(u) + 18
              });
            }
            callSfx(api, 'luxQHit');

            if (orb.hitCount >= 2) {
              destroyed = true;
              break;
            }
          }
        }

        if (destroyed || orb.traveled >= orb.maxRange || orb.x < -30 || orb.x > api.worldWidth + 30 || orb.y < -30 || orb.y > api.worldHeight + 30) {
          if (!destroyed) {
            api.spawnParticles(orb.x, orb.y, 6, '#fef08a', 70, 0.24, 2.2);
          }
          ch.luxQShots.splice(i, 1);
        }
      }

      // 3) Update W Prismatic Barrier wand (outbound -> return)
      if (ch.luxWand) {
        const w = ch.luxWand;
        w.prevX = w.x;
        w.prevY = w.y;
        w.spin += dt * 16;

        const targetX = (w.phase === 'out') ? w.tx : ch.x;
        const targetY = (w.phase === 'out') ? w.ty : ch.y;
        const d = dist(w.x, w.y, targetX, targetY);
        const step = W_SPEED * dt;

        if (d <= step + 8) {
          w.x = targetX;
          w.y = targetY;
          if (w.phase === 'out') {
            w.phase = 'return';
            w.retHit = [];
            api.spawnParticles(w.x, w.y, 8, '#e0f2fe', 85, 0.28, 2.6);
          } else {
            grantShieldToSelf(ch, w.shieldAmt, api, true);
            ch.luxWand = null;
          }
        } else {
          const ang = Math.atan2(targetY - w.y, targetX - w.x);
          w.angle = ang;
          w.x += Math.cos(ang) * step;
          w.y += Math.sin(ang) * step;
        }

        // Ally shielding along wand path
        if (ch.luxWand) {
          const hitList = (ch.luxWand.phase === 'out') ? ch.luxWand.outHit : ch.luxWand.retHit;
          forEachFighter(api, function (f) {
            if (!f || !f.alive || f === ch || f.team !== ch.team) return;
            if (hitList.indexOf(f) !== -1) return;
            const dSeg = api.pointToSegDist(f.x, f.y, ch.luxWand.prevX, ch.luxWand.prevY, ch.luxWand.x, ch.luxWand.y);
            if (dSeg <= W_HIT_RADIUS + getUnitRadius(f)) {
              hitList.push(f);
              grantShieldToAlly(ch, f, ch.luxWand.shieldAmt, api);
            }
          });
        }
      }

      // 4) Update E Lucent Singularity (travel -> slow zone -> detonate)
      if (ch.luxESphere && !ch.luxESphere.detonated) {
        const sp = ch.luxESphere;
        if (sp.phase === 'travel') {
          const step = E_SPEED * dt;
          const rem = dist(sp.x, sp.y, sp.tx, sp.ty);
          if (rem <= step + 2) {
            sp.x = sp.tx;
            sp.y = sp.ty;
            sp.traveled = sp.totalDist;
            sp.phase = 'zone';
            sp.timer = E_ZONE_DUR;
            sp.maxTimer = E_ZONE_DUR;
            api.spawnParticles(sp.x, sp.y, 12, '#bae6fd', 110, 0.32, 2.8);
            if (sp.detonateQueued) {
              detonateESphere(ch, sp, api);
            }
          } else {
            const ang = Math.atan2(sp.ty - sp.y, sp.tx - sp.x);
            sp.x += Math.cos(ang) * step;
            sp.y += Math.sin(ang) * step;
            sp.traveled += step;
          }
        } else if (sp.phase === 'zone') {
          sp.timer -= dt;
          const slowPct = getESlowPct(ch);
          for (let j = 0; j < enemies.length; j++) {
            const u = enemies[j];
            if (!u || !u.alive) continue;
            if (dist(sp.x, sp.y, u.x, u.y) <= E_RADIUS + getUnitRadius(u)) {
              addSlowVisual(ch, u, 0.25, slowPct);
            }
          }
          if (sp.timer <= 0 || sp.detonateQueued) {
            detonateESphere(ch, sp, api);
          }
        }
      }

      // 5) Update R Final Spark (charge telegraph -> beam blast -> linger fade)
      if (ch.luxRBeam) {
        const beam = ch.luxRBeam;
        ch.facing = beam.angle;
        beam.x1 = ch.x + Math.cos(beam.angle) * 16;
        beam.y1 = ch.y + Math.sin(beam.angle) * 16;
        beam.x2 = ch.x + Math.cos(beam.angle) * R_RANGE;
        beam.y2 = ch.y + Math.sin(beam.angle) * R_RANGE;

        if (beam.phase === 'charge') {
          ch.moveTarget = null;
          ch.attackTarget = null;
          ch.standAttack = false;
          ch.attackMove = false;
          beam.timer -= dt;

          if (Math.random() < 0.65) {
            const a = Math.random() * Math.PI * 2;
            const r = 24 + Math.random() * 14;
            api.spawnParticles(beam.x1 + Math.cos(a) * r, beam.y1 + Math.sin(a) * r, 1, '#fef08a', 20, 0.2, 2.2);
          }

          if (beam.timer <= 0 && !beam.fired) {
            beam.fired = true;
            beam.phase = 'fire';
            beam.timer = R_FIRE_DUR;
            fireFinalSpark(ch, beam, api);
          }
        } else if (beam.phase === 'fire') {
          beam.timer -= dt;
          if (beam.timer > R_FIRE_DUR * 0.55) {
            ch.moveTarget = null;
          }
          if (beam.timer <= 0) {
            ch.luxRBeam = null;
          }
        }
      }

      // 6) Update Passive Illumination marks (ignite when basic attack hits marked target)
      for (let i = ch.luxMarks.length - 1; i >= 0; i--) {
        const m = ch.luxMarks[i];
        const target = m.target;
        m.timer -= dt;
        m.spellGrace = Math.max(0, num(m.spellGrace, 0) - dt);

        if (!target || !target.alive || m.timer <= 0) {
          ch.luxMarks.splice(i, 1);
          continue;
        }

        const curHp = num(target.hp, 0);
        const drop = num(m.prevHp, curHp) - curHp;
        const inAtkRange = dist(ch.x, ch.y, target.x, target.y) <= num(ch.attackRange, ATTACK_RANGE) + 42;
        const isAttackingThis = (ch.attackTarget === target) || (inAtkRange && (ch.standAttack || ch.attackMove));
        if (m.spellGrace <= 0 && drop > 1.0 && isAttackingThis && !api.isUnitStealthed(target)) {
          igniteMark(ch, target, api, false);
          continue;
        }
        m.prevHp = curHp;
      }

      // 7) Update root & slow visual trackers
      for (let i = ch.luxRoots.length - 1; i >= 0; i--) {
        const r = ch.luxRoots[i];
        r.timer -= dt;
        if (!r.target || !r.target.alive || r.timer <= 0) {
          ch.luxRoots.splice(i, 1);
        }
      }
      for (let i = ch.luxSlows.length - 1; i >= 0; i--) {
        const s = ch.luxSlows[i];
        s.timer -= dt;
        if (!s.target || !s.target.alive || s.timer <= 0) {
          ch.luxSlows.splice(i, 1);
        }
      }
    },

    canRecast(ch, slot) {
      return slot === 'E' && !!(ch && ch.luxESphere && !ch.luxESphere.detonated) && num(ch.luxERecastLock, 0) <= 0;
    },

    onTakedown(ch, api, victim) {
      ensureInit(ch);
      if (victim) {
        for (let i = ch.luxMarks.length - 1; i >= 0; i--) {
          if (ch.luxMarks[i].target === victim) ch.luxMarks.splice(i, 1);
        }
        for (let i = ch.luxRoots.length - 1; i >= 0; i--) {
          if (ch.luxRoots[i].target === victim) ch.luxRoots.splice(i, 1);
        }
        for (let i = ch.luxSlows.length - 1; i >= 0; i--) {
          if (ch.luxSlows[i].target === victim) ch.luxSlows.splice(i, 1);
        }
      }
      if (!ch.alive) return;
      const missingMana = Math.max(0, ch.maxMana - num(ch.mana, 0));
      const restore = Math.min(missingMana, Math.round(missingMana * 0.25 + 40));
      if (restore > 0) {
        ch.mana = Math.min(ch.maxMana, ch.mana + restore);
        api.spawnParticles(ch.x, ch.y - 12, 12, '#bae6fd', 120, 0.36, 2.8);
        api.addFloatText(ch.x, ch.y - 46, '+' + restore + ' NL', '#38bdf8', 11);
      }
    },

    collectRenderItems(items, ctx, api) {
      const now = num(api.state && api.state.matchTime, 0);
      forEachLux(api, function (ch) {
        if (!ch.alive && (!ch.luxQShots || ch.luxQShots.length === 0)) return;

        // Q Light Binding orbs
        const shots = ch.luxQShots || [];
        for (let i = 0; i < shots.length; i++) {
          const orb = shots[i];
          items.push({
            y: orb.y + 8,
            draw: function () {
              ctx.save();
              ctx.translate(orb.x, orb.y - 6);
              const ang = orb.angle;

              // Trailing twin ribbon tail
              ctx.save();
              ctx.rotate(ang);
              const tailG = ctx.createLinearGradient(-46, 0, 0, 0);
              tailG.addColorStop(0, 'rgba(56, 189, 248, 0)');
              tailG.addColorStop(0.65, 'rgba(253, 224, 71, 0.55)');
              tailG.addColorStop(1, 'rgba(255, 255, 255, 0.92)');
              ctx.strokeStyle = tailG;
              ctx.lineWidth = 10;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(-46, 0);
              ctx.lineTo(0, 0);
              ctx.stroke();

              ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(-40, Math.sin(now * 22 + i) * 5);
              ctx.quadraticCurveTo(-18, -Math.sin(now * 22 + i) * 7, 0, 0);
              ctx.stroke();
              ctx.restore();

              // Outer prism glow
              const og = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
              og.addColorStop(0, 'rgba(255, 255, 255, 1)');
              og.addColorStop(0.32, 'rgba(254, 240, 138, 0.88)');
              og.addColorStop(0.68, 'rgba(56, 189, 248, 0.42)');
              og.addColorStop(1, 'rgba(56, 189, 248, 0)');
              ctx.fillStyle = og;
              ctx.beginPath();
              ctx.arc(0, 0, 26, 0, Math.PI * 2);
              ctx.fill();

              // Rotating binding diamond frame
              ctx.save();
              ctx.rotate(now * 6.5 + i);
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.8;
              ctx.strokeRect(-9, -9, 18, 18);
              ctx.restore();

              // Core white orb
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
              ctx.fill();

              ctx.restore();
            }
          });
        }

        // W Flying Radiant Wand
        if (ch.luxWand) {
          const w = ch.luxWand;
          items.push({
            y: w.y + 10,
            draw: function () {
              ctx.save();
              // Soft rainbow shield ribbon halo around spinning wand
              const wg = ctx.createRadialGradient(w.x, w.y - 8, 2, w.x, w.y - 8, 32);
              wg.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
              wg.addColorStop(0.55, 'rgba(125, 211, 252, 0.35)');
              wg.addColorStop(0.82, 'rgba(245, 208, 254, 0.25)');
              wg.addColorStop(1, 'rgba(245, 208, 254, 0)');
              ctx.fillStyle = wg;
              ctx.beginPath();
              ctx.arc(w.x, w.y - 8, 32, 0, Math.PI * 2);
              ctx.fill();

              drawRadiantStaff(ctx, w.x, w.y - 8, w.angle, 0.96, 0.65, true, w.spin);
              ctx.restore();
            }
          });
        }

        // E Floating Lucent Singularity core orb
        if (ch.luxESphere && !ch.luxESphere.detonated) {
          const sp = ch.luxESphere;
          items.push({
            y: sp.y + 12,
            draw: function () {
              ctx.save();
              let oy = sp.y;
              let s = 1;
              if (sp.phase === 'travel') {
                const prog = clamp(sp.traveled / Math.max(1, sp.totalDist), 0, 1);
                oy -= Math.sin(prog * Math.PI) * 42 + 6;
                s = 0.8 + Math.sin(prog * Math.PI) * 0.28;
              } else {
                const urgent = sp.timer < 1.0 ? (1 + Math.sin(now * 28) * 0.14) : 1;
                oy -= 14 + Math.sin(now * 5.2) * 3.5;
                s = (0.95 + Math.sin(now * 8.0) * 0.08) * urgent;
              }

              ctx.translate(sp.x, oy);
              ctx.scale(s, s);

              const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, 28);
              cg.addColorStop(0, 'rgba(255, 255, 255, 1)');
              cg.addColorStop(0.28, 'rgba(253, 224, 71, 0.88)');
              cg.addColorStop(0.62, 'rgba(56, 189, 248, 0.45)');
              cg.addColorStop(0.84, 'rgba(245, 208, 254, 0.24)');
              cg.addColorStop(1, 'rgba(245, 208, 254, 0)');
              ctx.fillStyle = cg;
              ctx.beginPath();
              ctx.arc(0, 0, 28, 0, Math.PI * 2);
              ctx.fill();

              // Orbiting prism halo ring
              ctx.save();
              ctx.rotate(now * 3.8);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.ellipse(0, 0, 16, 6.2, 0.35, 0, Math.PI * 2);
              ctx.stroke();
              ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
              ctx.beginPath();
              ctx.ellipse(0, 0, 16, 6.2, -0.35, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();

              ctx.fillStyle = '#ffffff';
              drawFourPointStar(ctx, 0, 0, 11.5, 4.2, now * 2.5);
              ctx.fill();

              ctx.restore();
            }
          });
        }

        // Illumination passive mark orbs floating on marked enemies
        const marks = ch.luxMarks || [];
        for (let i = 0; i < marks.length; i++) {
          const m = marks[i];
          const u = m.target;
          if (!u || !u.alive || api.isUnitStealthed(u)) continue;
          items.push({
            y: u.y + 18,
            draw: function () {
              const alpha = clamp(m.timer < 1.0 ? m.timer : 1, 0, 1);
              const pulse = 1 + Math.sin(now * 9.0 + i) * 0.14;
              const r = getUnitRadius(u);
              ctx.save();
              ctx.translate(u.x, u.y - r * 0.55);
              ctx.globalAlpha = alpha;

              const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, 18 * pulse);
              mg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
              mg.addColorStop(0.45, 'rgba(253, 224, 71, 0.78)');
              mg.addColorStop(1, 'rgba(253, 224, 71, 0)');
              ctx.fillStyle = mg;
              ctx.beginPath();
              ctx.arc(0, 0, 18 * pulse, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = 'rgba(254, 249, 195, 0.92)';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(0, 0, 11 * pulse, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = '#ffffff';
              drawFourPointStar(ctx, 0, 0, 11.5 * pulse, 3.2, now * 3.0);
              ctx.fill();

              ctx.restore();
            }
          });
        }

        // R Final Spark beam rendered high above champions & minions when firing
        if (ch.luxRBeam && ch.luxRBeam.phase === 'fire') {
          const beam = ch.luxRBeam;
          items.push({
            y: Math.max(beam.y1, beam.y2, num(api.worldHeight, 900)) + 200,
            draw: function () {
              drawRainbowBeam(ctx, beam, now);
            }
          });
        }
      });
    },

    groundFx: [
      {
        order: 150,
        draw(ctx, api) {
          const now = num(api.state && api.state.matchTime, 0);
          forEachLux(api, function (ch) {
            // E Ground Zone / landing telegraph
            if (ch.luxESphere && !ch.luxESphere.detonated) {
              const sp = ch.luxESphere;
              ctx.save();
              ctx.translate(sp.tx, sp.ty);
              if (sp.phase === 'travel') {
                ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
                ctx.lineWidth = 1.6;
                ctx.setLineDash([7, 6]);
                ctx.beginPath();
                ctx.arc(0, 0, E_RADIUS * 0.95, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
              } else {
                const pct = clamp(sp.timer / Math.max(0.01, sp.maxTimer), 0, 1);
                const pulse = Math.sin(now * 6.5) * 0.05;
                const fg = ctx.createRadialGradient(0, 0, 4, 0, 0, E_RADIUS);
                fg.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
                fg.addColorStop(0.45, 'rgba(254, 240, 138, 0.20)');
                fg.addColorStop(0.78, 'rgba(56, 189, 248, 0.24)');
                fg.addColorStop(1, 'rgba(192, 132, 252, 0.06)');
                ctx.fillStyle = fg;
                ctx.beginPath();
                ctx.arc(0, 0, E_RADIUS * (1 + pulse), 0, Math.PI * 2);
                ctx.fill();

                // Rotating prismatic ring arc
                ctx.save();
                ctx.rotate(now * 1.8);
                ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
                ctx.lineWidth = 2.2;
                ctx.setLineDash([18, 12]);
                ctx.beginPath();
                ctx.arc(0, 0, E_RADIUS, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();

                // Remaining time indicator arc
                ctx.strokeStyle = sp.timer < 1.0 ? 'rgba(253, 224, 71, 0.92)' : 'rgba(254, 249, 195, 0.78)';
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.arc(0, 0, E_RADIUS - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
                ctx.stroke();

                // Inward caustic pulse ring
                const innerR = E_RADIUS * (0.25 + ((now * 1.1) % 0.72));
                ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.45 * (1 - innerR / E_RADIUS)) + ')';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.arc(0, 0, innerR, 0, Math.PI * 2);
                ctx.stroke();
              }
              ctx.restore();
            }

            // R telegraph ground corridor while charging
            if (ch.luxRBeam && ch.luxRBeam.phase === 'charge') {
              drawRainbowBeam(ctx, ch.luxRBeam, now);
            }

            // Q Root binding ground diamond cages
            const roots = ch.luxRoots || [];
            for (let i = 0; i < roots.length; i++) {
              const r = roots[i];
              const u = r.target;
              if (!u || !u.alive || api.isUnitStealthed(u)) continue;
              const ur = getUnitRadius(u);
              const alpha = clamp(r.timer < 0.35 ? r.timer / 0.35 : 1, 0, 1);
              ctx.save();
              ctx.translate(u.x, u.y + 4);
              ctx.globalAlpha = alpha;

              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.ellipse(0, 0, ur + 8, (ur + 8) * 0.58, 0, 0, Math.PI * 2);
              ctx.stroke();

              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.8;
              ctx.save();
              ctx.scale(1, 0.58);
              ctx.rotate(Math.PI / 4 + now * 1.2);
              const box = (ur + 5) * 1.15;
              ctx.strokeRect(-box * 0.5, -box * 0.5, box, box);
              ctx.restore();

              ctx.restore();
            }

            // E Slow ground halo under slowed enemies
            const slows = ch.luxSlows || [];
            for (let i = 0; i < slows.length; i++) {
              const s = slows[i];
              const u = s.target;
              if (!u || !u.alive || api.isUnitStealthed(u)) continue;
              const ur = getUnitRadius(u);
              ctx.save();
              ctx.translate(u.x, u.y + 5);
              ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
              ctx.lineWidth = 1.8;
              ctx.setLineDash([5, 5]);
              ctx.beginPath();
              ctx.ellipse(0, 0, ur + 4, (ur + 4) * 0.55, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            }
          });
        }
      }
    ],

    championRings: [
      {
        order: 305,
        draw(c, ch, opp, api) {
          if (!ch || !ch.alive || !ch.luxInit) return;
          const now = num(api.state && api.state.matchTime, 0);

          // Prismatic Barrier shield shell around Lux
          if (ch.luxShield && num(ch.luxShield.timer, 0) > 0 && num(ch.luxShield.amount, 0) > 0) {
            const pct = clamp(ch.luxShield.amount / Math.max(1, ch.luxShield.maxAmount), 0.15, 1);
            c.save();
            c.translate(ch.x, ch.y - 10);

            const sg = c.createRadialGradient(0, 0, 12, 0, 0, 30);
            sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
            sg.addColorStop(0.75, 'rgba(125, 211, 252, ' + (0.20 + pct * 0.16) + ')');
            sg.addColorStop(1, 'rgba(254, 240, 138, ' + (0.45 + pct * 0.25) + ')');
            c.fillStyle = sg;
            c.beginPath();
            c.arc(0, 0, 29, 0, Math.PI * 2);
            c.fill();

            c.strokeStyle = 'rgba(254, 249, 195, 0.88)';
            c.lineWidth = 2.0;
            c.beginPath();
            c.arc(0, 0, 28, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * clamp(ch.luxShield.timer / W_SHIELD_DUR, 0, 1));
            c.stroke();

            c.save();
            c.rotate(now * 2.2);
            c.strokeStyle = 'rgba(245, 208, 254, 0.65)';
            c.lineWidth = 1.6;
            c.beginPath();
            c.arc(0, 0, 24, 0, Math.PI * 0.6);
            c.moveTo(0, 0);
            c.stroke();
            c.beginPath();
            c.arc(0, 0, 24, Math.PI, Math.PI * 1.6);
            c.stroke();
            c.restore();

            c.restore();
          }

          // Ally Prismatic Barrier rings (5v5)
          const allyShields = ch.luxAllyShields || [];
          for (let i = 0; i < allyShields.length; i++) {
            const rec = allyShields[i];
            const ally = rec.target;
            if (!ally || !ally.alive || rec.amount <= 0 || rec.timer <= 0) continue;
            c.save();
            c.translate(ally.x, ally.y - 8);
            c.strokeStyle = 'rgba(254, 240, 138, 0.82)';
            c.lineWidth = 2.2;
            c.beginPath();
            c.arc(0, 0, getUnitRadius(ally) + 7, 0, Math.PI * 2);
            c.stroke();
            c.restore();
          }

          // Radiant charge halo while channeling Final Spark
          if (ch.luxRBeam && ch.luxRBeam.phase === 'charge') {
            const p = clamp(1 - ch.luxRBeam.timer / R_CHARGE_DUR, 0, 1);
            c.save();
            c.translate(ch.x, ch.y - 8);
            c.strokeStyle = 'rgba(253, 224, 71, ' + (0.5 + p * 0.5) + ')';
            c.lineWidth = 2.4;
            c.beginPath();
            c.arc(0, 0, 42 - p * 16, 0, Math.PI * 2);
            c.stroke();
            c.restore();
          }

          // Extra subtle golden ring under marked opponent champion
          if (opp && opp.alive && !api.isUnitStealthed(opp)) {
            for (let i = 0; i < ch.luxMarks.length; i++) {
              if (ch.luxMarks[i].target === opp) {
                c.save();
                c.translate(opp.x, opp.y + 4);
                c.strokeStyle = 'rgba(254, 240, 138, 0.72)';
                c.lineWidth = 1.8;
                c.beginPath();
                c.ellipse(0, 0, getUnitRadius(opp) + 10, (getUnitRadius(opp) + 10) * 0.54, 0, 0, Math.PI * 2);
                c.stroke();
                c.restore();
                break;
              }
            }
          }
        }
      }
    ],

    slashFx: {
      luxPassiveProc(ctx, fx) {
        const maxL = Math.max(0.01, num(fx.maxLife, 0.34));
        const p = clamp(1 - num(fx.life, 0) / maxL, 0, 1);
        const alpha = 1 - p;
        const r = num(fx.radius, 42) * (0.4 + p * 0.95);
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.globalAlpha = alpha;

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.2 * (1 - p * 0.7);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        drawFourPointStar(ctx, 0, 0, r * 1.15, r * 0.22, p * 0.45);
        ctx.fill();
        ctx.restore();
      },

      luxQHit(ctx, fx) {
        const maxL = Math.max(0.01, num(fx.maxLife, 0.35));
        const p = clamp(1 - num(fx.life, 0) / maxL, 0, 1);
        const alpha = 1 - p;
        const r = num(fx.radius, 36) * (0.55 + p * 0.65);
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.rotate(Math.PI / 4 + p * 0.5);
        ctx.strokeRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2);
        ctx.strokeStyle = '#fde047';
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-r * 0.5, -r * 0.5, r, r);
        ctx.restore();
      },

      luxWShield(ctx, fx) {
        const maxL = Math.max(0.01, num(fx.maxLife, 0.36));
        const p = clamp(1 - num(fx.life, 0) / maxL, 0, 1);
        const alpha = 1 - p;
        const r = num(fx.radius, 36) * (0.55 + p * 0.85);
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 3.5 * (1 - p * 0.65);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      },

      luxEBurst(ctx, fx) {
        const maxL = Math.max(0.01, num(fx.maxLife, 0.42));
        const p = clamp(1 - num(fx.life, 0) / maxL, 0, 1);
        const alpha = Math.pow(1 - p, 0.85);
        const r = num(fx.radius, E_RADIUS) * (0.28 + p * 0.92);
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.globalAlpha = alpha;

        const bg = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        bg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        bg.addColorStop(0.35, 'rgba(253, 224, 71, 0.78)');
        bg.addColorStop(0.7, 'rgba(56, 189, 248, 0.42)');
        bg.addColorStop(0.9, 'rgba(245, 208, 254, 0.25)');
        bg.addColorStop(1, 'rgba(245, 208, 254, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4.5 * (1 - p * 0.72);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        drawFourPointStar(ctx, 0, 0, r * 0.88, r * 0.16, p * 0.35);
        ctx.fill();
        ctx.restore();
      },

      luxRBurst(ctx, fx) {
        const maxL = Math.max(0.01, num(fx.maxLife, 0.42));
        const p = clamp(1 - num(fx.life, 0) / maxL, 0, 1);
        const alpha = 1 - p;
        const r = num(fx.radius, 52) * (0.45 + p * 0.95);
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.globalAlpha = alpha;

        const fg = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        fg.addColorStop(0, '#ffffff');
        fg.addColorStop(0.45, 'rgba(254, 240, 138, 0.85)');
        fg.addColorStop(0.78, 'rgba(244, 114, 182, 0.32)');
        fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        drawFourPointStar(ctx, 0, 0, r * 1.1, r * 0.18, 0);
        ctx.fill();
        ctx.restore();
      }
    },

    getOverheadStatus(ch) {
      if (!ch || !ch.alive || !ch.luxInit) return null;
      if (ch.luxRBeam && ch.luxRBeam.phase === 'charge') {
        return { priority: 290, text: 'CẦU VỒNG TỐI THƯỢNG!', color: '#fde047' };
      }
      if (ch.luxESphere && !ch.luxESphere.detonated) {
        return { priority: 290, text: 'E: KÍCH NỔ', color: '#38bdf8' };
      }
      if (ch.luxShield && num(ch.luxShield.timer, 0) > 0 && num(ch.luxShield.amount, 0) > 0) {
        return { priority: 290, text: 'GIÁP +' + Math.ceil(ch.luxShield.amount), color: '#fef08a' };
      }
      return null;
    },

    getResourceBar(ch) {
      const maxM = Math.max(1, num(ch && ch.maxMana, BASE_MAX_MANA));
      const m = clamp(num(ch && ch.mana, maxM), 0, maxM);
      return { pct: m / maxM, color: '#38bdf8' };
    },

    sfx: {
      luxQCast() {
        this.whoosh(520, 1480, 0.16, 0.12, 2.2);
        this.tone('sine', 780, 1240, 0.14, 0.10);
      },
      luxQHit() {
        this.tone('triangle', 980, 620, 0.18, 0.12);
        this.tone('sine', 1480, 1760, 0.12, 0.08);
      },
      luxWCast() {
        this.whoosh(360, 1180, 0.22, 0.10, 1.8);
        this.tone('sine', 660, 990, 0.22, 0.09);
      },
      luxWShield() {
        this.tone('sine', 880, 1320, 0.18, 0.09);
        this.tone('triangle', 1175, 1760, 0.15, 0.06);
      },
      luxECast() {
        this.whoosh(320, 980, 0.20, 0.11, 1.5);
        this.tone('sine', 520, 880, 0.18, 0.08);
      },
      luxEDetonate() {
        this.whoosh(1100, 260, 0.24, 0.15, 1.1);
        this.tone('triangle', 840, 220, 0.26, 0.13);
        this.tone('sine', 1560, 620, 0.18, 0.09);
      },
      luxPassiveProc() {
        this.tone('sine', 1320, 2100, 0.12, 0.11);
        this.tone('triangle', 990, 1480, 0.14, 0.08);
      },
      luxRCharge() {
        this.tone('sawtooth', 180, 640, 0.72, 0.08);
        this.tone('sine', 360, 1440, 0.75, 0.10);
        this.whoosh(240, 1800, 0.65, 0.10, 2.0);
      },
      luxRFire() {
        this.whoosh(1800, 140, 0.55, 0.22, 0.8);
        this.tone('sawtooth', 420, 95, 0.48, 0.14);
        this.tone('sine', 1240, 310, 0.44, 0.12);
      }
    }
  });
})();