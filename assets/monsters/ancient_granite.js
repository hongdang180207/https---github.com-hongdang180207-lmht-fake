(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawGraniteGolem(ctx, m, s, isAncient) {
    ctx.save();
    ctx.translate(0, s.bob * 0.4);

    if (isAncient) {
      // Subtle Granite Aura ring (max HP aura vibe)
      const a = 0.24 + 0.12 * Math.sin(s.t * 2.8);
      ctx.strokeStyle = `rgba(110, 231, 183, ${a.toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(0, 6, 30, 11.5, 0, 0, Math.PI * 2); ctx.stroke();
    }

    const baseCol = s.hurt ? '#ecfdf5' : (isAncient ? '#596a66' : '#6c7974');
    const hiCol = s.hurt ? '#ffffff' : (isAncient ? '#839892' : '#94a39d');
    const darkCol = '#1f2b29';
    const crystalCol = isAncient ? '#5eead4' : '#6ee7b7';

    // Pillar legs
    ctx.fillStyle = baseCol;
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-15, 0); ctx.lineTo(-17, 10); ctx.lineTo(-6, 10); ctx.lineTo(-5, 0); ctx.closePath();
    ctx.moveTo(5, 0); ctx.lineTo(6, 10); ctx.lineTo(17, 10); ctx.lineTo(15, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Monolithic torso slabs
    ctx.beginPath();
    ctx.moveTo(-22, -2);
    ctx.lineTo(-27, -20);
    ctx.lineTo(-16, -34);
    ctx.lineTo(-2, -37);
    ctx.lineTo(15, -35);
    ctx.lineTo(26, -18);
    ctx.lineTo(22, -1);
    ctx.lineTo(10, 3);
    ctx.lineTo(-10, 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Lit granite facet planes
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.moveTo(-16, -33); ctx.lineTo(-2, -36); ctx.lineTo(10, -25); ctx.lineTo(-6, -21); ctx.closePath();
    ctx.fill();

    // Shoulder monoliths & moss caps
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.moveTo(-27, -18); ctx.lineTo(-34, -30); ctx.lineTo(-22, -37); ctx.lineTo(-14, -27); ctx.closePath();
    ctx.moveTo(26, -18); ctx.lineTo(34, -30); ctx.lineTo(22, -37); ctx.lineTo(14, -27); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#3f6d3c';
    ctx.beginPath();
    ctx.ellipse(-24, -31, 7, 3.2, -0.35, 0, Math.PI * 2);
    ctx.ellipse(23, -31, 6.5, 3, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Heavy stone fists
    for (const side of [-1, 1]) {
      const punch = (side === 1 && m.aaAnim > 0) ? -7 : 0;
      ctx.fillStyle = baseCol;
      ctx.beginPath();
      ctx.moveTo(side * 22, -14 + punch);
      ctx.lineTo(side * 32, -8 + punch);
      ctx.lineTo(side * 30, 5 + punch);
      ctx.lineTo(side * 19, 4 + punch);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Crystal core fissures & glowing rune eyes
    ctx.strokeStyle = crystalCol;
    ctx.lineWidth = isAncient ? 2.1 : 1.4;
    ctx.shadowColor = crystalCol;
    ctx.shadowBlur = isAncient ? 11 : 7;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(-6, -11); ctx.lineTo(0, -4); ctx.lineTo(6, -11); ctx.closePath();
    ctx.stroke();

    if (isAncient) {
      // Glowing crown crystal shard
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-4, -36); ctx.lineTo(0, -48); ctx.lineTo(4, -36); ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#a7f3d0';
    ctx.fillRect(-7, -26, 5, 2.8);
    ctx.fillRect(3, -26, 5, 2.8);
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  reg('rock_golem', {
    name: 'Rock Golem', hp: 680, ad: 36, armor: 14, mr: 14, ms: 72, range: 52, as: 0.54,
    r: 22, xp: 76, size: 1.06, shadowRx: 26, shadowRy: 10, barY: 60
  }, (ctx, m, spec, s) => {
    drawGraniteGolem(ctx, m, s, false);
  });

  reg('granite_golem', {
    name: 'Ancient Granite Golem', hp: 1280, ad: 58, armor: 20, mr: 18, ms: 66, range: 58, as: 0.50,
    r: 29, xp: 145, size: 1.36, shadowRx: 34, shadowRy: 13, barY: 78
  }, (ctx, m, spec, s) => {
    drawGraniteGolem(ctx, m, s, true);
  });
})();
