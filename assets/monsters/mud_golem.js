(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawMudGolem(ctx, s, bodyCol, hiCol, crackedCol, isShard) {
    ctx.save();
    ctx.translate(0, s.bob * 0.45);

    // Blocky clay legs
    ctx.fillStyle = s.hurt ? '#fef3c7' : '#6b4f35';
    ctx.strokeStyle = '#291c11';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-12, -3, 9, 10, 2);
    ctx.roundRect(3, -3, 9, 10, 2);
    ctx.fill(); ctx.stroke();

    // Heavy boulder torso
    ctx.fillStyle = s.hurt ? '#fef3c7' : bodyCol;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-20, -16);
    ctx.lineTo(-11, -27);
    ctx.lineTo(3, -29);
    ctx.lineTo(17, -21);
    ctx.lineTo(19, -5);
    ctx.lineTo(10, 1);
    ctx.lineTo(-9, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Highlight slab
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.moveTo(-11, -26); ctx.lineTo(2, -28); ctx.lineTo(11, -18); ctx.lineTo(-4, -15); ctx.closePath();
    ctx.fill();

    // Mossy shoulder patch on full Mud Golem
    if (!isShard) {
      ctx.fillStyle = '#4d7c3f';
      ctx.beginPath();
      ctx.ellipse(-10, -21, 7, 3.8, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick boulder fists
    ctx.fillStyle = s.hurt ? '#fef3c7' : '#785a3d';
    ctx.beginPath(); ctx.ellipse(-19, -6, 6.5, 8, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(19, -6, 6.5, 8, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Glowing amber fissures & eyes
    ctx.strokeStyle = crackedCol;
    ctx.lineWidth = isShard ? 1.2 : 1.8;
    ctx.beginPath();
    ctx.moveTo(-8, -9); ctx.lineTo(0, -14); ctx.lineTo(6, -8);
    ctx.moveTo(0, -14); ctx.lineTo(-2, -22);
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(-4, -17, isShard ? 1.8 : 2.3, 0, Math.PI * 2);
    ctx.arc(6.5, -17, isShard ? 1.8 : 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  reg('mud_golem', {
    name: 'Mud Golem', hp: 580, ad: 29, armor: 9, mr: 15, ms: 78, range: 48, as: 0.56,
    r: 21, xp: 56, size: 1.12, shadowRx: 24, shadowRy: 9, barY: 54,
    splitsInto: 'shard_golem'
  }, (ctx, m, spec, s) => {
    drawMudGolem(ctx, s, '#8c6b48', '#b08b62', '#fbbf24', false);
  });

  reg('shard_golem', {
    name: 'Shard Golem', hp: 220, ad: 15, armor: 4, mr: 10, ms: 90, range: 40, as: 0.68,
    r: 13, xp: 22, size: 0.78, shadowRx: 14, shadowRy: 5.5, barY: 38
  }, (ctx, m, spec, s) => {
    drawMudGolem(ctx, s, '#9c7853', '#c29b70', '#fde047', true);
  });
})();
