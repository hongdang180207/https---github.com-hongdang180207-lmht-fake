(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawKoboldBody(ctx, hurt, hoodCol, skinCol, vestCol, scaleY, bob) {
    ctx.save();
    ctx.translate(0, bob * 0.6);
    ctx.scale(1, scaleY);

    // Legs
    ctx.fillStyle = hurt ? '#f8fafc' : '#5e432d';
    ctx.strokeStyle = '#241811';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-9, -4, 6, 10, 2);
    ctx.roundRect(2, -4, 6, 10, 2);
    ctx.fill(); ctx.stroke();

    // Hunched torso & vest
    ctx.fillStyle = hurt ? '#f8fafc' : vestCol;
    ctx.beginPath();
    ctx.ellipse(0, -10, 12, 10, -0.1, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Strap
    ctx.strokeStyle = '#3b2615';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-7, -17); ctx.lineTo(7, -4); ctx.stroke();

    // Tail
    ctx.strokeStyle = hurt ? '#f8fafc' : skinCol;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.quadraticCurveTo(-20, -4, -22, -13);
    ctx.stroke();

    // Head & pointed ears
    ctx.fillStyle = hurt ? '#f8fafc' : skinCol;
    ctx.strokeStyle = '#241811';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -22); ctx.lineTo(-15, -26); ctx.lineTo(-8, -17); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -22); ctx.lineTo(14, -28); ctx.lineTo(10, -17); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(2, -20, 9.5, 8, 0.1, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Hood
    ctx.fillStyle = hurt ? '#fef3c7' : hoodCol;
    ctx.beginPath();
    ctx.arc(0, -23, 9.2, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(-9, -20);
    ctx.quadraticCurveTo(-15, -27, -7, -30);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Glowing yellow miner eyes
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(4, -20, 1.8, 0, Math.PI * 2);
    ctx.arc(8.5, -19.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  reg('kobold', {
    name: 'Kobold', hp: 240, ad: 16, armor: 2, mr: 0, ms: 102, range: 40, as: 0.72,
    r: 14, xp: 24, size: 0.92, shadowRx: 15, shadowRy: 6, barY: 42
  }, (ctx, m, spec, s) => {
    drawKoboldBody(ctx, s.hurt, '#5b4c39', '#8c694a', '#4a3d2d', 1, s.bob);
    // Curved pick-dagger
    ctx.save();
    ctx.translate(10, -10 + s.bob * 0.6);
    ctx.rotate(m.aaAnim > 0 ? 0.65 : -0.2);
    ctx.strokeStyle = '#3b2615'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(2, -10); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(13, -15); ctx.lineTo(8, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  reg('kobold_soldier', {
    name: 'Kobold Soldier', hp: 325, ad: 21, armor: 4, mr: 0, ms: 104, range: 42, as: 0.75,
    r: 16, xp: 34, size: 1.02, shadowRx: 17, shadowRy: 6.5, barY: 46
  }, (ctx, m, spec, s) => {
    drawKoboldBody(ctx, s.hurt, '#525b66', '#8d6b4c', '#5c4b39', 1.03, s.bob);
    // Iron helmet rim
    ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(1, -23 + s.bob * 0.6, 10.5, 3.2, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Wooden buckler
    ctx.fillStyle = '#78502e'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(-10, -10 + s.bob * 0.6, 6.5, 8.5, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(-10, -10 + s.bob * 0.6, 2.2, 0, Math.PI * 2); ctx.fill();
    // Short spear
    ctx.save();
    ctx.translate(10, -10 + s.bob * 0.6);
    ctx.rotate(m.aaAnim > 0 ? 0.5 : -0.32);
    ctx.strokeStyle = '#472d18'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-2, 10); ctx.lineTo(10, -22); ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.moveTo(10, -22); ctx.lineTo(15, -31); ctx.lineTo(6, -24); ctx.closePath(); ctx.fill();
    ctx.restore();
  });

  reg('kobold_foreman', {
    name: 'Kobold Foreman', hp: 410, ad: 25, armor: 5, mr: 2, ms: 112, range: 44, as: 0.80,
    r: 18, xp: 48, size: 1.12, shadowRx: 19, shadowRy: 7.5, barY: 50
  }, (ctx, m, spec, s) => {
    // Speed aura ring
    ctx.save();
    const a = 0.24 + 0.14 * Math.sin(s.t * 4.2);
    ctx.strokeStyle = `rgba(250, 204, 21, ${a.toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 4, 24, 9.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    drawKoboldBody(ctx, s.hurt, '#991b1b', '#966d4a', '#591c1c', 1.06, s.bob);
    // Gold-trimmed collar
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(1, -14 + s.bob * 0.6, 8, 2.8, 0, 0, Math.PI * 2); ctx.stroke();
    // Golden speed goblet / lantern
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(-12, -13 + s.bob * 0.6, 4.5, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Foreman whip-mace
    ctx.save();
    ctx.translate(10, -11 + s.bob * 0.6);
    ctx.rotate(m.aaAnim > 0 ? 0.6 : -0.15);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(10, -18); ctx.stroke();
    ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(11, -19, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  });
})();
