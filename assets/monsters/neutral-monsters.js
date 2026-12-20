window.GameNeutralMonsters = (() => {
  'use strict';

  const types = {};
  const drawFns = {};

  // Backward-compatibility aliases for earlier prototype camp definitions.
  const aliases = {
    wolf: 'giant_wolf',
    direwolf: 'alpha_wolf',
    stone_ancient: 'granite_golem',
    stoneling: 'rock_golem',
    harpy: 'harpy_stormcrafter',
    centaur: 'centaur_conqueror',
    dragon: 'ancient_black_dragon'
  };

  function resolveType(typeId) {
    if (types[typeId]) return typeId;
    return aliases[typeId] || 'giant_wolf';
  }

  function register(id, spec, drawFn) {
    if (!id || !spec || typeof drawFn !== 'function') return;
    types[id] = { id, ...spec };
    drawFns[id] = drawFn;
  }

  function drawShadow(ctx, rx, ry, yOff = 6) {
    ctx.save();
    ctx.fillStyle = 'rgba(4, 10, 14, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, yOff, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHealthBar(ctx, m, spec) {
    if (!m.alive) return;
    const isBoss = !!spec.boss;
    const isBuff = spec.buffType === 'blue' || spec.buffType === 'red';
    if (!isBoss && !isBuff && m.hp >= m.maxHp && !m.attackTarget) return;

    const w = isBoss ? 114 : (isBuff ? 80 : 52);
    const h = isBoss ? 9 : (isBuff ? 7 : 6);
    const yOff = isBoss ? (spec.barY || 118) : (spec.barY || 56);
    const x = m.x - w / 2;
    const y = m.y - yOff - (m.airborneZ || 0);
    const p = Math.max(0, Math.min(1, m.hp / Math.max(1, m.maxHp)));

    ctx.save();
    if (isBoss) {
      ctx.font = '800 11.5px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillText(spec.name, m.x + 1, y - 5);
      ctx.fillStyle = spec.bossType === 'roshan' ? '#fde047' : '#fdba74';
      ctx.fillText(spec.name, m.x, y - 6);

      ctx.fillStyle = 'rgba(10, 8, 12, 0.92)';
      ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
      ctx.strokeStyle = spec.bossType === 'roshan' ? '#f59e0b' : '#f97316';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);

      const g = ctx.createLinearGradient(x, y, x + w, y);
      if (spec.bossType === 'roshan') {
        g.addColorStop(0, '#d97706');
        g.addColorStop(1, '#facc15');
      } else {
        g.addColorStop(0, '#b91c1c');
        g.addColorStop(1, '#fb923c');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w * p, h);

      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        const tx = x + (w / 6) * i;
        ctx.beginPath();
        ctx.moveTo(tx, y);
        ctx.lineTo(tx, y + h);
        ctx.stroke();
      }
    } else if (isBuff) {
      const isBlue = spec.buffType === 'blue';
      ctx.font = '800 10.5px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillText(isBlue ? 'BÙA XANH' : 'BÙA ĐỎ', m.x + 1, y - 4);
      ctx.fillStyle = isBlue ? '#7dd3fc' : '#fca5a5';
      ctx.fillText(isBlue ? 'BÙA XANH' : 'BÙA ĐỎ', m.x, y - 5);

      ctx.fillStyle = 'rgba(8, 12, 18, 0.92)';
      ctx.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
      ctx.strokeStyle = isBlue ? '#38bdf8' : '#ef4444';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x - 1.5, y - 1.5, w + 3, h + 3);
      ctx.fillStyle = isBlue ? '#0ea5e9' : '#dc2626';
      ctx.fillRect(x, y, Math.max(0, w * p), h);
      ctx.strokeStyle = 'rgba(0,0,0,0.42)';
      ctx.lineWidth = 0.8;
      for (let i = 1; i < 4; i++) {
        const tx = x + (w / 4) * i;
        ctx.beginPath();
        ctx.moveTo(tx, y);
        ctx.lineTo(tx, y + h);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(8, 13, 18, 0.90)';
      ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = m.attackTarget ? '#fb923c' : '#86efac';
      ctx.fillRect(x, y, Math.max(0, w * p), h);
      if (m.hp < m.maxHp) {
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, y);
        ctx.lineTo(x + w * 0.5, y + h);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function draw(ctx, m, timeSec) {
    const typeId = resolveType(m.monsterType);
    const spec = types[typeId];
    const drawFn = drawFns[typeId];
    if (!spec || !drawFn) return;

    const t = timeSec || 0;
    const scale = (spec.size || 1) * (m.drawScale || 1);
    const bob = Math.sin(t * 3.2 + (m.uid || 0) * 1.7) * (spec.boss ? 2.4 : 1.5);
    const lunge = m.aaAnim > 0 ? Math.sin((m.aaAnim / 0.24) * Math.PI) * (spec.boss ? 11 : 6.5) : 0;
    const flipX = Math.cos(m.facing || 0) < 0 ? -1 : 1;
    const hurt = m.hurtFlash > 0;

    ctx.save();
    ctx.translate(m.x + Math.cos(m.facing || 0) * lunge, m.y - (m.airborneZ || 0));
    drawShadow(ctx, (spec.shadowRx || spec.r * 1.15), (spec.shadowRy || spec.r * 0.45), 6);
    ctx.scale(flipX * scale, scale);
    if (m.slowTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 5, 16, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawFn(ctx, m, spec, { t, hurt, bob, lunge });
    ctx.restore();

    drawHealthBar(ctx, m, spec);
  }

  return { types, drawFns, aliases, resolveType, register, draw, drawShadow, drawHealthBar };
})();
