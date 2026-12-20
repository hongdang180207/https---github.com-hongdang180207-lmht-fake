(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  reg('blue_sentinel', {
    name: 'Khổng Lồ Đá Xanh (Bùa Xanh)',
    hp: 1550, ad: 52, armor: 18, mr: 16, ms: 76, range: 58, as: 0.56,
    r: 30, xp: 165, size: 1.38, shadowRx: 36, shadowRy: 14, barY: 86,
    buffType: 'blue'
  }, (ctx, m, spec, s) => {
    ctx.save();
    ctx.translate(0, s.bob * 0.45);

    // Pulsing cyan arcane Blue Buff aura on ground
    const pulse = 0.30 + 0.16 * Math.sin(s.t * 3.4);
    const auraG = ctx.createRadialGradient(0, 5, 4, 0, 5, 36);
    auraG.addColorStop(0, `rgba(56, 189, 248, ${(pulse * 0.52).toFixed(3)})`);
    auraG.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = auraG;
    ctx.beginPath(); ctx.ellipse(0, 5, 36, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(125, 211, 252, ${pulse.toFixed(3)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, 5, 30, 11.5, 0, 0, Math.PI * 2); ctx.stroke();

    const bodyCol = s.hurt ? '#e0f2fe' : '#31445c';
    const hiCol = s.hurt ? '#f8fafc' : '#537094';
    const darkCol = '#101a28';
    const glowCol = '#38bdf8';

    // Pillar stone legs
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.lineTo(-16, 11); ctx.lineTo(-5, 11); ctx.lineTo(-4, 0); ctx.closePath();
    ctx.moveTo(4, 0); ctx.lineTo(5, 11); ctx.lineTo(16, 11); ctx.lineTo(14, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Hulking cobalt-slate sentinel torso
    ctx.beginPath();
    ctx.moveTo(-21, -2);
    ctx.lineTo(-27, -21);
    ctx.lineTo(-15, -36);
    ctx.lineTo(0, -40);
    ctx.lineTo(15, -36);
    ctx.lineTo(27, -20);
    ctx.lineTo(21, -1);
    ctx.lineTo(10, 3);
    ctx.lineTo(-10, 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Lit runic top stone facets
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.moveTo(-15, -35); ctx.lineTo(0, -39); ctx.lineTo(11, -26); ctx.lineTo(-6, -22); ctx.closePath();
    ctx.fill();

    // Floating arcane shoulder rune stones
    for (const side of [-1, 1]) {
      const fy = Math.sin(s.t * 3.8 + side * 1.4) * 2.5;
      ctx.save();
      ctx.translate(side * 25, -28 + fy);
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, -2); ctx.lineTo(0, -10); ctx.lineTo(8, -2); ctx.lineTo(4, 7); ctx.lineTo(-6, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(2, 2); ctx.stroke();
      ctx.restore();
    }

    // Massive runic stone fists
    for (const side of [-1, 1]) {
      const slam = (side === 1 && m.aaAnim > 0) ? -9 : 0;
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(side * 21, -13 + slam);
      ctx.lineTo(side * 33, -7 + slam);
      ctx.lineTo(side * 30, 7 + slam);
      ctx.lineTo(side * 19, 5 + slam);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Cyan glyph line on fist
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(side * 23, -6 + slam); ctx.lineTo(side * 28, 1 + slam);
      ctx.stroke();
    }

    // Glowing cyan crystal chest core
    ctx.fillStyle = glowCol;
    ctx.shadowColor = '#0ea5e9';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(-7, -14); ctx.lineTo(0, -4); ctx.lineTo(7, -14); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(-3.5, -14); ctx.lineTo(0, -8); ctx.lineTo(3.5, -14); ctx.closePath();
    ctx.fill();

    // Glowing sapphire rune crown & eyes
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(-5, -39); ctx.lineTo(0, -50); ctx.lineTo(5, -39); ctx.closePath();
    ctx.fill();
    ctx.fillRect(-7, -29, 5, 3);
    ctx.fillRect(2, -29, 5, 3);
    ctx.shadowBlur = 0;

    ctx.restore();
  });
})();
