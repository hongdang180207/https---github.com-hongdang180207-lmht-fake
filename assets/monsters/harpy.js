(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawHarpy(ctx, s, wingCol, wingTipCol, bodyCol, isStorm) {
    const flap = Math.sin(s.t * 8.2 + (isStorm ? 1.0 : 0.0)) * 7;
    const hover = -10 + s.bob * 1.4;

    ctx.save();
    ctx.translate(0, hover);

    // Feathered wings
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.fillStyle = s.hurt ? '#f8fafc' : wingCol;
      ctx.strokeStyle = '#1e162e';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(4, -3);
      ctx.quadraticCurveTo(18, -22 + flap, 33, -10 + flap * 1.15);
      ctx.lineTo(27, -2 + flap * 0.7);
      ctx.lineTo(21, 5 + flap * 0.45);
      ctx.lineTo(14, 1);
      ctx.lineTo(7, 5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Feather tip highlights
      ctx.fillStyle = s.hurt ? '#e0f2fe' : wingTipCol;
      ctx.beginPath();
      ctx.moveTo(18, -10 + flap * 0.6);
      ctx.lineTo(31, -9 + flap * 1.1);
      ctx.lineTo(25, -2 + flap * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Talons
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 9); ctx.lineTo(-6, 17); ctx.moveTo(-6, 17); ctx.lineTo(-9, 19);
    ctx.moveTo(4, 9); ctx.lineTo(6, 17); ctx.moveTo(6, 17); ctx.lineTo(9, 19);
    ctx.stroke();

    // Tail feathers
    ctx.fillStyle = s.hurt ? '#f8fafc' : wingCol;
    ctx.beginPath();
    ctx.moveTo(-6, 8); ctx.lineTo(0, 19); ctx.lineTo(6, 8); ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = s.hurt ? '#f8fafc' : bodyCol;
    ctx.strokeStyle = '#1e162e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -1, 9.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Chest plume
    ctx.fillStyle = isStorm ? '#bae6fd' : '#ddd6fe';
    ctx.beginPath(); ctx.ellipse(1.5, -2, 5.2, 7.2, 0.08, 0, Math.PI * 2); ctx.fill();

    // Head & crest
    ctx.fillStyle = s.hurt ? '#f8fafc' : bodyCol;
    ctx.beginPath(); ctx.arc(1, -14, 7.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isStorm ? '#38bdf8' : '#a78bfa';
    ctx.beginPath();
    ctx.moveTo(-4, -19); ctx.lineTo(-9, -28); ctx.lineTo(0, -21);
    ctx.lineTo(3, -30); ctx.lineTo(6, -19); ctx.closePath();
    ctx.fill();

    // Hooked beak & eyes
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(7, -15); ctx.lineTo(14, -12); ctx.lineTo(7, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = isStorm ? '#7ef9ff' : '#fde047';
    ctx.shadowColor = isStorm ? '#38bdf8' : '#f59e0b';
    ctx.shadowBlur = isStorm ? 8 : 4;
    ctx.beginPath(); ctx.arc(4, -15, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Stormcrafter crackling lightning between wingtips
    if (isStorm) {
      const pulse = Math.sin(s.t * 14);
      if (pulse > -0.35) {
        ctx.strokeStyle = 'rgba(125, 249, 255, 0.92)';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(-29, -9 + flap);
        ctx.lineTo(-14, -18 + Math.sin(s.t * 21) * 4);
        ctx.lineTo(0, -14 + Math.cos(s.t * 18) * 3);
        ctx.lineTo(16, -20 + Math.sin(s.t * 23) * 4);
        ctx.lineTo(29, -9 + flap);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
  }

  reg('harpy_scout', {
    name: 'Harpy Scout', hp: 295, ad: 21, armor: 2, mr: 6, ms: 105, range: 135, as: 0.60,
    r: 15, xp: 32, size: 0.94, shadowRx: 14, shadowRy: 5.5, barY: 54,
    shotColor: '#c4b5fd', shotStyle: 'orb'
  }, (ctx, m, spec, s) => {
    drawHarpy(ctx, s, '#5b4175', '#8b68b3', '#735391', false);
  });

  reg('harpy_stormcrafter', {
    name: 'Harpy Stormcrafter', hp: 440, ad: 30, armor: 4, mr: 12, ms: 105, range: 175, as: 0.64,
    r: 18, xp: 54, size: 1.08, shadowRx: 16, shadowRy: 6.5, barY: 60,
    shotColor: '#38bdf8', shotStyle: 'lightning'
  }, (ctx, m, spec, s) => {
    drawHarpy(ctx, s, '#312e81', '#0ea5e9', '#4338ca', true);
  });
})();
