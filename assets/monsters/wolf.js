(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawWolf(ctx, m, s, coatCol, bellyCol, maneCol, eyeCol, isAlpha) {
    ctx.save();
    ctx.translate(0, s.bob * 0.55);

    if (isAlpha) {
      // Packleader crimson-gold aura ring
      const a = 0.25 + 0.14 * Math.sin(s.t * 3.8);
      ctx.strokeStyle = `rgba(248, 113, 113, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 4, 26, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Tufted tail
    ctx.fillStyle = s.hurt ? '#f8fafc' : maneCol;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, -9);
    ctx.quadraticCurveTo(-29, -15 + Math.sin(s.t * 6) * 2.5, -28, -4);
    ctx.quadraticCurveTo(-23, -2, -14, -5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Hind & front legs
    ctx.fillStyle = s.hurt ? '#f8fafc' : coatCol;
    for (const [lx, h] of [[-12, 13], [-5, 13], [7, 14], [14, 14]]) {
      ctx.beginPath();
      ctx.roundRect(lx, -5, 5.2, h, 2);
      ctx.fill(); ctx.stroke();
    }

    // Muscular wolf torso
    ctx.fillStyle = s.hurt ? '#f8fafc' : coatCol;
    ctx.beginPath();
    ctx.ellipse(0, -10, 18, 9.5, -0.05, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Lighter underbelly fur
    ctx.fillStyle = s.hurt ? '#f8fafc' : bellyCol;
    ctx.beginPath();
    ctx.ellipse(2, -5.5, 12.5, 4.2, -0.04, 0, Math.PI * 2);
    ctx.fill();

    // Jagged ruff / mane
    ctx.fillStyle = s.hurt ? '#f8fafc' : maneCol;
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.lineTo(6, -24);
    ctx.lineTo(10, -21);
    ctx.lineTo(15, -24);
    ctx.lineTo(17, -14);
    ctx.lineTo(11, -6);
    ctx.lineTo(4, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Wolf head & snout
    ctx.fillStyle = s.hurt ? '#f8fafc' : coatCol;
    ctx.beginPath();
    ctx.ellipse(17, -16, 9, 6.8, 0.14, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, -16); ctx.lineTo(31, -13); ctx.lineTo(23, -10); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Ears
    ctx.beginPath();
    ctx.moveTo(11, -20); ctx.lineTo(10, -29); ctx.lineTo(16, -22); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(17, -21); ctx.lineTo(19, -30); ctx.lineTo(22, -21); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Fangs & glowing eyes
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(25, -11); ctx.lineTo(26.5, -8.5); ctx.lineTo(28, -11); ctx.fill();
    ctx.fillStyle = eyeCol;
    ctx.shadowColor = eyeCol;
    ctx.shadowBlur = isAlpha ? 8 : 4;
    ctx.beginPath(); ctx.arc(20, -17.5, isAlpha ? 2.2 : 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Alpha dorsal spikes/fur highlight
    if (isAlpha) {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(5, -23); ctx.lineTo(11, -20);
      ctx.moveTo(-4, -19); ctx.lineTo(2, -18);
      ctx.stroke();
    }
    ctx.restore();
  }

  reg('giant_wolf', {
    name: 'Giant Wolf', hp: 360, ad: 24, armor: 4, mr: 2, ms: 118, range: 44, as: 0.78,
    r: 17, xp: 42, size: 0.98, shadowRx: 20, shadowRy: 7, barY: 46
  }, (ctx, m, spec, s) => {
    drawWolf(ctx, m, s, '#64748b', '#94a3b8', '#475569', '#fbbf24', false);
  });

  reg('alpha_wolf', {
    name: 'Alpha Wolf', hp: 560, ad: 36, armor: 7, mr: 4, ms: 122, range: 48, as: 0.86,
    r: 21, xp: 72, size: 1.18, shadowRx: 25, shadowRy: 9, barY: 54
  }, (ctx, m, spec, s) => {
    drawWolf(ctx, m, s, '#334155', '#64748b', '#1e293b', '#f87171', true);
  });
})();
