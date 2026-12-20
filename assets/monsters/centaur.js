(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawCentaur(ctx, m, s, coatCol, torsoCol, capeCol, isConqueror) {
    ctx.save();
    ctx.translate(0, s.bob * 0.55);

    if (isConqueror) {
      // Crimson billowing cape
      ctx.fillStyle = s.hurt ? '#fee2e2' : capeCol;
      ctx.strokeStyle = '#3b0a0a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(4, -22);
      ctx.quadraticCurveTo(-12, -25, -21, -13 + Math.sin(s.t * 4.5) * 2);
      ctx.lineTo(-15, -5);
      ctx.lineTo(3, -10);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Tail
    ctx.strokeStyle = '#291c14';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17, -6); ctx.quadraticCurveTo(-26, -3, -24, 6);
    ctx.stroke();

    // Equine legs
    ctx.fillStyle = s.hurt ? '#f8fafc' : coatCol;
    ctx.strokeStyle = '#261810';
    ctx.lineWidth = 1.7;
    for (const lx of [-15, -8, 4, 11]) {
      ctx.beginPath();
      ctx.roundRect(lx, -3, 5.5, 13, 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1f1612';
      ctx.fillRect(lx - 0.3, 8, 6.1, 3.2);
      ctx.fillStyle = s.hurt ? '#f8fafc' : coatCol;
    }

    // Horse body
    ctx.fillStyle = s.hurt ? '#f8fafc' : coatCol;
    ctx.beginPath();
    ctx.ellipse(-1, -6, 18.5, 9.5, -0.04, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Humanoid torso
    ctx.fillStyle = s.hurt ? '#f8fafc' : torsoCol;
    ctx.beginPath();
    ctx.ellipse(9, -19, 8.5, 11, 0.08, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Bronze belt / harness
    ctx.fillStyle = '#b45309';
    ctx.fillRect(1, -13, 16, 4);

    // Shoulder guard
    if (isConqueror) {
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(4, -24, 7.5, 5.5, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Head & horned helm
    ctx.fillStyle = s.hurt ? '#f8fafc' : torsoCol;
    ctx.beginPath(); ctx.arc(11, -30, 6.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isConqueror ? '#475569' : '#78350f';
    ctx.beginPath(); ctx.arc(10.5, -32.5, 6.8, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Curved horns
    ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = isConqueror ? 2.8 : 1.9;
    ctx.beginPath();
    ctx.moveTo(6, -34); ctx.quadraticCurveTo(-2, -41, 3, -45);
    ctx.moveTo(15, -34); ctx.quadraticCurveTo(23, -41, 18, -45);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = isConqueror ? '#fbbf24' : '#fef08a';
    ctx.beginPath(); ctx.arc(14, -30, 1.6, 0, Math.PI * 2); ctx.fill();

    // War axe
    ctx.save();
    ctx.translate(16, -20);
    ctx.rotate(m.aaAnim > 0 ? 0.72 : -0.18);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-2, 12); ctx.lineTo(10, -24); ctx.stroke();
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4;
    if (isConqueror) {
      ctx.beginPath();
      ctx.moveTo(8, -19); ctx.lineTo(22, -28); ctx.quadraticCurveTo(24, -18, 18, -11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8, -19); ctx.lineTo(-4, -27); ctx.quadraticCurveTo(-6, -18, -1, -12); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(7, -18); ctx.lineTo(19, -24); ctx.quadraticCurveTo(20, -15, 14, -10); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  reg('centaur_courser', {
    name: 'Centaur Courser', hp: 420, ad: 26, armor: 6, mr: 4, ms: 108, range: 46, as: 0.68,
    r: 18, xp: 46, size: 0.98, shadowRx: 21, shadowRy: 7.5, barY: 56
  }, (ctx, m, spec, s) => {
    drawCentaur(ctx, m, s, '#85583a', '#a1704d', '#7f1d1d', false);
  });

  reg('centaur_conqueror', {
    name: 'Centaur Conqueror', hp: 760, ad: 42, armor: 12, mr: 8, ms: 100, range: 54, as: 0.64,
    r: 24, xp: 88, size: 1.22, shadowRx: 27, shadowRy: 10, barY: 66,
    stompCd: 7.5, stompRadius: 135, stompDmg: 55
  }, (ctx, m, spec, s) => {
    drawCentaur(ctx, m, s, '#5c3c28', '#7d5438', '#991b1b', true);
  });
})();
