(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  reg('roshan', {
    name: 'Roshan', hp: 4800, ad: 102, armor: 32, mr: 28, ms: 72, range: 68, as: 0.60,
    r: 46, xp: 520, size: 1.85, shadowRx: 54, shadowRy: 21, barY: 122,
    boss: true, bossType: 'roshan', stompCd: 8.0, stompRadius: 175, stompDmg: 85
  }, (ctx, m, spec, s) => {
    ctx.save();
    ctx.translate(0, s.bob * 0.5);

    // Golden Aegis aura pulse on ground
    const a = 0.25 + 0.14 * Math.sin(s.t * 3.0);
    ctx.strokeStyle = `rgba(250, 204, 21, ${a.toFixed(3)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, 6, 36, 13, 0, 0, Math.PI * 2); ctx.stroke();

    const bodyCol = s.hurt ? '#fef3c7' : '#2c2529';
    const rockHi = s.hurt ? '#fffbeb' : '#4a3d42';
    const lavaCol = '#f97316';

    // Thick pillar legs
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#0f0a0c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-17, -4, 12, 16, 3);
    ctx.roundRect(5, -4, 12, 16, 3);
    ctx.fill(); ctx.stroke();

    // Jagged obsidian spine spikes
    ctx.fillStyle = rockHi;
    ctx.beginPath();
    ctx.moveTo(-14, -30); ctx.lineTo(-22, -45); ctx.lineTo(-7, -36);
    ctx.moveTo(-3, -34); ctx.lineTo(0, -52); ctx.lineTo(7, -34);
    ctx.moveTo(9, -30); ctx.lineTo(20, -44); ctx.lineTo(14, -27);
    ctx.fill(); ctx.stroke();

    // Massive hunched demon torso
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-24, -2);
    ctx.lineTo(-29, -22);
    ctx.lineTo(-17, -36);
    ctx.lineTo(0, -40);
    ctx.lineTo(17, -36);
    ctx.lineTo(29, -20);
    ctx.lineTo(24, -2);
    ctx.lineTo(12, 4);
    ctx.lineTo(-12, 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Molten lava fissures across shoulders & chest
    ctx.strokeStyle = lavaCol;
    ctx.lineWidth = 2.1;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-16, -24); ctx.lineTo(-6, -18); ctx.lineTo(0, -8); ctx.lineTo(8, -19); ctx.lineTo(17, -23);
    ctx.moveTo(0, -18); ctx.lineTo(0, -28);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Hulking spiked arms & gauntlets
    for (const side of [-1, 1]) {
      const slam = (side === 1 && m.aaAnim > 0) ? -9 : 0;
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = '#0f0a0c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(side * 25, -10 + slam, 9.5, 13, side * -0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Glowing ember knuckles
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(side * 26, -1 + slam, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head with bull horns
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#0f0a0c';
    ctx.beginPath(); ctx.ellipse(2, -31, 12, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -36); ctx.bezierCurveTo(-22, -45, -24, -29, -15, -27);
    ctx.moveTo(9, -36); ctx.bezierCurveTo(25, -45, 27, -29, 18, -27);
    ctx.stroke();

    // Fiery ember eyes
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(-2, -31, 2.4, 0, Math.PI * 2);
    ctx.arc(7, -31, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  });
})();
