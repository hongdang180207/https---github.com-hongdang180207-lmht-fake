(() => {
  'use strict';
  const reg = window.GameNeutralMonsters && window.GameNeutralMonsters.register;
  if (!reg) return;

  function drawHellbear(ctx, m, s, furCol, chestCol, isSmasher) {
    ctx.save();
    ctx.translate(0, s.bob * 0.5);

    if (isSmasher) {
      const a = 0.24 + 0.14 * Math.sin(s.t * 4.4);
      ctx.strokeStyle = `rgba(251, 146, 60, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 5, 27, 10.5, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Thick legs
    ctx.fillStyle = s.hurt ? '#fee2e2' : furCol;
    ctx.strokeStyle = '#240c0c';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect(-14, -4, 10, 12, 3);
    ctx.roundRect(4, -4, 10, 12, 3);
    ctx.fill(); ctx.stroke();

    // Hulking demonic bear torso
    ctx.beginPath();
    ctx.ellipse(0, -15, isSmasher ? 19 : 16.5, isSmasher ? 17 : 15, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Chest fur ridge
    ctx.fillStyle = s.hurt ? '#fef3c7' : chestCol;
    ctx.beginPath();
    ctx.ellipse(4, -14, isSmasher ? 10 : 8.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Massive spiked gauntlets / claws
    for (const side of [-1, 1]) {
      const swing = (side === 1 && m.aaAnim > 0) ? -9 : 0;
      ctx.fillStyle = s.hurt ? '#fee2e2' : furCol;
      ctx.beginPath();
      ctx.ellipse(side * 19, -9 + swing, isSmasher ? 8.2 : 6.8, isSmasher ? 10 : 8.5, side * -0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Leather bracer wraps
      if (isSmasher) {
        ctx.fillStyle = '#292524';
        ctx.fillRect(side * 19 - 6, -15 + swing, 12, 4.5);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(side * 19 - 1.5, -15 + swing, 3, 4.5);
      }

      // Claws
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(side * 16, 0 + swing); ctx.lineTo(side * 16, 5 + swing);
      ctx.moveTo(side * 20, 1 + swing); ctx.lineTo(side * 21, 6 + swing);
      ctx.stroke();
      ctx.strokeStyle = '#240c0c';
      ctx.lineWidth = 1.9;
    }

    // Bear head
    ctx.fillStyle = s.hurt ? '#fee2e2' : furCol;
    ctx.beginPath(); ctx.ellipse(2, -29, isSmasher ? 11.5 : 9.8, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Curved black demon horns
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = isSmasher ? 3.8 : 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -34); ctx.quadraticCurveTo(-17, -45, -10, -49);
    ctx.moveTo(9, -34); ctx.quadraticCurveTo(20, -45, 13, -49);
    ctx.stroke();

    // Snout & blazing eyes
    ctx.fillStyle = '#291212';
    ctx.beginPath(); ctx.ellipse(5, -25, 5.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isSmasher ? '#fde047' : '#fb923c';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(0, -31, 2.1, 0, Math.PI * 2); ctx.arc(7.5, -31, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  reg('hellbear', {
    name: 'Hellbear', hp: 520, ad: 34, armor: 8, mr: 6, ms: 102, range: 48, as: 0.72,
    r: 20, xp: 58, size: 1.04, shadowRx: 24, shadowRy: 9, barY: 56
  }, (ctx, m, spec, s) => {
    drawHellbear(ctx, m, s, '#9a3412', '#c2410c', false);
  });

  reg('hellbear_smasher', {
    name: 'Hellbear Smasher', hp: 840, ad: 48, armor: 12, mr: 8, ms: 98, range: 54, as: 0.78,
    r: 25, xp: 98, size: 1.24, shadowRx: 29, shadowRy: 11, barY: 68,
    stompCd: 7.0, stompRadius: 140, stompDmg: 65
  }, (ctx, m, spec, s) => {
    drawHellbear(ctx, m, s, '#7f1d1d', '#b91c1c', true);
  });
})();
