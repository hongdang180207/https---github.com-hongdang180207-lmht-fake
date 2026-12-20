(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawSatyr(ctx, m, s, furCol, skinCol, hornCol, orbCol, tier) {
    ctx.save();
    ctx.translate(0, s.bob * 0.55);

    if (tier === 2) {
      // Unholy regen aura ring on Satyr Tormenter
      const a = 0.24 + 0.14 * Math.sin(s.t * 3.5);
      ctx.strokeStyle = `rgba(232, 121, 249, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 4, 26, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Hooved goat legs
    ctx.fillStyle = s.hurt ? '#f8fafc' : furCol;
    ctx.strokeStyle = '#1b1124';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8, -3); ctx.lineTo(-10, 6); ctx.lineTo(-6, 10); ctx.lineTo(-3, 9); ctx.lineTo(-3, -2); ctx.closePath();
    ctx.moveTo(4, -3); ctx.lineTo(3, 9); ctx.lineTo(7, 10); ctx.lineTo(10, 5); ctx.lineTo(8, -3); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, 8, 6, 3);
    ctx.fillRect(3, 8, 6, 3);

    // Torso
    ctx.fillStyle = s.hurt ? '#f8fafc' : skinCol;
    ctx.beginPath();
    ctx.ellipse(0, -13, tier === 2 ? 12 : 9.5, tier === 2 ? 13 : 11, 0.04, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Loincloth
    ctx.fillStyle = tier === 2 ? '#581c87' : (tier === 1 ? '#3b0764' : '#1e3a8a');
    ctx.beginPath();
    ctx.moveTo(-9, -4); ctx.lineTo(9, -4); ctx.lineTo(6, 4); ctx.lineTo(-6, 4); ctx.closePath();
    ctx.fill();

    // Shoulders
    if (tier >= 1) {
      ctx.fillStyle = s.hurt ? '#f8fafc' : furCol;
      ctx.beginPath(); ctx.ellipse(-10, -21, 5.5, 4, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(10, -21, 5.5, 4, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Head
    ctx.fillStyle = s.hurt ? '#f8fafc' : skinCol;
    ctx.beginPath(); ctx.arc(1, -26, tier === 2 ? 8.2 : 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Ram horns
    ctx.strokeStyle = hornCol;
    ctx.lineWidth = tier === 2 ? 3.4 : 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (tier === 2) {
      ctx.moveTo(-4, -31); ctx.bezierCurveTo(-18, -42, -21, -24, -12, -22);
      ctx.moveTo(6, -31); ctx.bezierCurveTo(20, -42, 23, -24, 14, -22);
    } else {
      ctx.moveTo(-3, -31); ctx.quadraticCurveTo(-12, -41, -11, -30);
      ctx.moveTo(5, -31); ctx.quadraticCurveTo(14, -41, 13, -30);
    }
    ctx.stroke();

    // Glowing arcane eyes
    ctx.fillStyle = orbCol;
    ctx.shadowColor = orbCol;
    ctx.shadowBlur = 7;
    ctx.beginPath(); ctx.arc(3.5, -26, 1.8, 0, Math.PI * 2); ctx.arc(7, -25.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Staff / blades
    ctx.save();
    ctx.translate(12, -16);
    ctx.rotate(m.aaAnim > 0 ? 0.5 : -0.14);
    if (tier === 1) {
      // Mindstealer curved blade
      ctx.fillStyle = '#d8b4fe'; ctx.strokeStyle = '#3b0764'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(14, -8, 12, -21); ctx.quadraticCurveTo(3, -14, -2, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = '#4c1d95'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-2, 16); ctx.lineTo(6, -24); ctx.stroke();
      ctx.fillStyle = orbCol;
      ctx.shadowColor = orbCol;
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(7, -26, tier === 2 ? 5.8 : 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    ctx.restore();
  }

  reg('satyr_banisher', {
    name: 'Satyr Banisher', hp: 340, ad: 21, armor: 3, mr: 10, ms: 96, range: 145, as: 0.62,
    r: 15, xp: 36, size: 0.94, shadowRx: 15, shadowRy: 6, barY: 54,
    shotColor: '#60a5fa', shotStyle: 'orb'
  }, (ctx, m, spec, s) => {
    drawSatyr(ctx, m, s, '#3b82f6', '#7dd3fc', '#1e3a8a', '#bae6fd', 0);
  });

  reg('satyr_mindstealer', {
    name: 'Satyr Mindstealer', hp: 460, ad: 28, armor: 5, mr: 10, ms: 98, range: 155, as: 0.66,
    r: 17, xp: 52, size: 1.04, shadowRx: 17, shadowRy: 6.5, barY: 58,
    shotColor: '#a855f7', shotStyle: 'orb'
  }, (ctx, m, spec, s) => {
    drawSatyr(ctx, m, s, '#6d28d9', '#a78bfa', '#3b0764', '#d8b4fe', 1);
  });

  reg('satyr_tormenter', {
    name: 'Satyr Tormenter', hp: 780, ad: 40, armor: 8, mr: 14, ms: 94, range: 175, as: 0.64,
    r: 23, xp: 92, size: 1.24, shadowRx: 24, shadowRy: 9.5, barY: 68,
    shotColor: '#e879f9', shotStyle: 'orb'
  }, (ctx, m, spec, s) => {
    drawSatyr(ctx, m, s, '#7e22ce', '#c026d3', '#fef3c7', '#f0abfc', 2);
  });
})();
