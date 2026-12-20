(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawBlackDragon(ctx, m, s, isElder) {
    const flap = Math.sin(s.t * (isElder ? 3.8 : 5.4) + (isElder ? 0 : 1.4)) * (isElder ? 9 : 6);
    const hover = (isElder ? -11 : -8) + s.bob * (isElder ? 1.4 : 1.1);
    const scaleBody = s.hurt ? '#ffedd5' : (isElder ? '#171321' : '#262033');
    const plateCol = s.hurt ? '#fed7aa' : (isElder ? '#2e263d' : '#3d3350');
    const wingMembrane = isElder ? '#9a3412' : '#c2410c';
    const emberCol = isElder ? '#fb923c' : '#fdba74';

    ctx.save();
    ctx.translate(0, hover);

    if (isElder) {
      // Fiery molten aura beneath Ancient Black Dragon
      const glow = ctx.createRadialGradient(0, 12, 4, 0, 12, 42);
      glow.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
      glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.ellipse(0, 14, 42, 16, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Lashing spiked tail
    ctx.strokeStyle = scaleBody;
    ctx.lineWidth = isElder ? 7 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.quadraticCurveTo(-28, 22 + Math.sin(s.t * 4.5) * 4, -40, 10);
    ctx.stroke();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-38, 10); ctx.lineTo(-47, 5); ctx.lineTo(-42, 15); ctx.closePath();
    ctx.fill();

    // Sweeping dark-obsidian dragon wings with fiery membranes
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.fillStyle = s.hurt ? '#fed7aa' : wingMembrane;
      ctx.strokeStyle = '#0c0814';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(7, -6);
      ctx.lineTo(24, -27 + flap * 0.65);
      ctx.lineTo(48, -32 + flap);
      ctx.lineTo(42, -10 + flap * 0.72);
      ctx.lineTo(46, 4 + flap * 0.5);
      ctx.lineTo(28, 0 + flap * 0.3);
      ctx.lineTo(13, 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Wing bone ribs
      ctx.strokeStyle = scaleBody;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(7, -6); ctx.lineTo(24, -27 + flap * 0.65); ctx.lineTo(48, -32 + flap);
      ctx.moveTo(24, -27 + flap * 0.65); ctx.lineTo(42, -10 + flap * 0.72);
      ctx.moveTo(24, -27 + flap * 0.65); ctx.lineTo(28, 0 + flap * 0.3);
      ctx.stroke();
      ctx.restore();
    }

    // Dragon torso
    ctx.fillStyle = scaleBody;
    ctx.strokeStyle = '#09060e';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(2, 0, 16, 22, 0.14, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Armored dorsal plates & glowing molten chest vents
    ctx.fillStyle = plateCol;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(3 + i * 1.2, -2 + i * 8, 9, 4.2, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = emberCol;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = isElder ? 12 : 6;
    ctx.beginPath();
    ctx.ellipse(8, -1, 5.5, 11, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Claws
    ctx.fillStyle = scaleBody;
    ctx.beginPath();
    ctx.ellipse(-6, 17, 5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(12, 16, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Muscular neck & horned head
    ctx.fillStyle = scaleBody;
    ctx.beginPath();
    ctx.moveTo(-4, -15); ctx.lineTo(2, -33); ctx.lineTo(18, -28); ctx.lineTo(12, -12); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -30); ctx.lineTo(14, -36); ctx.lineTo(28, -28); ctx.lineTo(16, -21); ctx.lineTo(4, -22); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Curled obsidian horns
    ctx.strokeStyle = isElder ? '#fb923c' : '#64748b';
    ctx.lineWidth = isElder ? 3.2 : 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(3, -32); ctx.quadraticCurveTo(-8, -46, -15, -39);
    ctx.moveTo(10, -34); ctx.quadraticCurveTo(3, -49, -6, -46);
    ctx.stroke();

    // Blazing molten dragon eye & jaw fire glint
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(14, -29, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    if (m.aaAnim > 0) {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.beginPath(); ctx.arc(27, -27, isElder ? 7.5 : 5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  reg('ancient_black_drake', {
    name: 'Black Drake', hp: 920, ad: 44, armor: 14, mr: 16, ms: 84, range: 165, as: 0.62,
    r: 22, xp: 110, size: 1.06, shadowRx: 26, shadowRy: 10, barY: 68,
    shotColor: '#fb923c', shotStyle: 'fire'
  }, (ctx, m, spec, s) => {
    drawBlackDragon(ctx, m, s, false);
  });

  reg('ancient_black_dragon', {
    name: 'Rồng Hắc Ám Cổ Đại', hp: 3600, ad: 88, armor: 26, mr: 24, ms: 70, range: 195, as: 0.56,
    r: 44, xp: 450, size: 1.78, shadowRx: 52, shadowRy: 20, barY: 118,
    boss: true, bossType: 'dragon', shotColor: '#f97316', shotStyle: 'fire'
  }, (ctx, m, spec, s) => {
    drawBlackDragon(ctx, m, s, true);
  });
})();
