(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  reg('red_brambleback', {
    name: 'Bụi Gai Đỏ (Bùa Đỏ)',
    hp: 1550, ad: 56, armor: 16, mr: 16, ms: 80, range: 58, as: 0.60,
    r: 30, xp: 165, size: 1.38, shadowRx: 36, shadowRy: 14, barY: 86,
    buffType: 'red'
  }, (ctx, m, spec, s) => {
    ctx.save();
    ctx.translate(0, s.bob * 0.45);

    // Pulsing crimson-ember Red Buff aura on ground
    const pulse = 0.30 + 0.16 * Math.sin(s.t * 3.8 + 0.8);
    const auraG = ctx.createRadialGradient(0, 5, 4, 0, 5, 36);
    auraG.addColorStop(0, `rgba(239, 68, 68, ${(pulse * 0.52).toFixed(3)})`);
    auraG.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = auraG;
    ctx.beginPath(); ctx.ellipse(0, 5, 36, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(248, 113, 113, ${pulse.toFixed(3)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, 5, 30, 11.5, 0, 0, Math.PI * 2); ctx.stroke();

    const barkCol = s.hurt ? '#fee2e2' : '#4a1d1f';
    const vineCol = s.hurt ? '#fecaca' : '#7f1d1d';
    const thornCol = '#b91c1c';
    const darkCol = '#1c0a0a';

    // Root legs
    ctx.fillStyle = barkCol;
    ctx.strokeStyle = darkCol;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.lineTo(-18, 11); ctx.lineTo(-6, 11); ctx.lineTo(-4, 0); ctx.closePath();
    ctx.moveTo(4, 0); ctx.lineTo(6, 11); ctx.lineTo(18, 11); ctx.lineTo(14, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Jagged crimson bramble crown behind shoulders
    ctx.fillStyle = thornCol;
    ctx.beginPath();
    ctx.moveTo(-22, -26); ctx.lineTo(-30, -42); ctx.lineTo(-14, -34);
    ctx.lineTo(-8, -48); ctx.lineTo(0, -37);
    ctx.lineTo(9, -49); ctx.lineTo(15, -34);
    ctx.lineTo(29, -42); ctx.lineTo(22, -25);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Towering bark torso
    ctx.fillStyle = barkCol;
    ctx.beginPath();
    ctx.moveTo(-20, -2);
    ctx.lineTo(-26, -21);
    ctx.lineTo(-14, -36);
    ctx.lineTo(0, -39);
    ctx.lineTo(14, -36);
    ctx.lineTo(26, -21);
    ctx.lineTo(20, -1);
    ctx.lineTo(9, 3);
    ctx.lineTo(-9, 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Thorny vine bands wrapping torso
    ctx.strokeStyle = vineCol;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-21, -18); ctx.quadraticCurveTo(0, -10, 21, -20);
    ctx.moveTo(-18, -8); ctx.quadraticCurveTo(0, -2, 18, -9);
    ctx.stroke();

    // Massive thorny bramble arms
    for (const side of [-1, 1]) {
      const slam = (side === 1 && m.aaAnim > 0) ? -9 : 0;
      ctx.fillStyle = barkCol;
      ctx.strokeStyle = darkCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(side * 24, -10 + slam, 8.5, 12.5, side * -0.22, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Crimson shoulder spikes
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(side * 20, -20 + slam);
      ctx.lineTo(side * 33, -27 + slam);
      ctx.lineTo(side * 28, -14 + slam);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Fiery amber-orange glowing maw & heart core
    ctx.fillStyle = '#f97316';
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(0, -13, 8.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(0, -13, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blazing eyes
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-9, -29); ctx.lineTo(-2, -26); ctx.lineTo(-8, -24); ctx.closePath();
    ctx.moveTo(9, -29); ctx.lineTo(2, -26); ctx.lineTo(8, -24); ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // Floating ember sparks
    ctx.fillStyle = 'rgba(253, 186, 116, 0.85)';
    for (let i = 0; i < 3; i++) {
      const ph = s.t * 2.8 + i * 2.1;
      const ex = Math.sin(ph) * 20;
      const ey = -18 - ((ph * 9) % 28);
      ctx.beginPath(); ctx.arc(ex, ey, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  });
})();
