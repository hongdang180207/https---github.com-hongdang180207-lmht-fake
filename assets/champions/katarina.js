(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function drawKatDaggerGround(c, dg) {
    c.save();
    const isArming = dg.armTime > 0;
    const t = isArming ? (1 - dg.armTime / dg.maxArm) : 1;
    const cx = lerp(dg.sx, dg.x, t), cy = lerp(dg.sy, dg.y, t);
    const zArc = isArming ? Math.sin(t * Math.PI) * 68 : 0;
    c.save(); c.translate(dg.x, dg.y);
    const alpha = clamp(dg.life / 0.6, 0, 1);
    const rg = c.createRadialGradient(0, 0, 8, 0, 0, 56);
    rg.addColorStop(0, `rgba(244, 63, 94, ${0.26 * alpha})`); rg.addColorStop(1, 'rgba(159, 18, 57, 0)');
    c.fillStyle = rg; c.beginPath(); c.ellipse(0, 2, 56, 30, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = isArming ? `rgba(253, 164, 175, ${0.55 * alpha})` : `rgba(244, 63, 94, ${0.9 * alpha})`;
    c.lineWidth = isArming ? 1.5 : 2.3;
    c.beginPath(); c.ellipse(0, 2, 54, 28, 0, 0, Math.PI * 2); c.stroke();
    if (isArming) { c.strokeStyle = 'rgba(254, 205, 211, 0.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 2, 54 * t, 28 * t, 0, 0, Math.PI * 2); c.stroke(); }
    c.restore();
    c.save(); c.translate(cx, cy - zArc - (isArming ? 12 : 6));
    c.rotate(isArming ? dg.spin * 2.2 : Math.sin(dg.spin * 0.4) * 0.14);
    c.shadowColor = '#f43f5e'; c.shadowBlur = 12; c.fillStyle = '#e2e8f0';
    c.beginPath(); c.moveTo(0, 10); c.lineTo(-6, -12); c.lineTo(0, -24); c.lineTo(6, -12); c.closePath(); c.fill();
    c.fillStyle = '#f43f5e'; c.fillRect(-7, -14, 14, 3.5); c.shadowBlur = 0;
    c.restore(); c.restore();
  }

  window.registerChampion({
    id: 'katarina',
    label: 'Katarina',
    info: { role: 'Sát Thủ / Phép Thuật', res: 'KHÔNG TIÊU HAO', hp: 970, ad: 62, arm: 31, as: 0.88, spells: ['flash', 'ignite'] },
    growth: { hpG: 84, adG: 3.7, asG: 0.028, armG: 3.3, mrG: 1.8 },
    skills: {
      P: { name: 'Tham Lam', meta: 'Nội tại | Xoay chém tăng theo cấp & Hồi chiêu E', desc: 'Nhặt Phi Dao xoay chém gây sát thương phép diện rộng (tăng theo cấp + 65% SMCK) lên tất cả lính và tướng xung quanh, giảm 82% hồi chiêu E! Hạ gục tướng giảm 15s mọi hồi chiêu.' },
      Q: { name: 'Phi Dao (Q)', meta: 'Hồi: 6.2s | Nảy tối đa 3 mục tiêu', desc: 'Ném Phi Dao vào tướng hoặc lính địch (tăng theo cấp + 30% SMCK), nảy tiếp sang 2 kẻ địch gần nhất rồi cắm xuống đất sau lưng mục tiêu đầu trong 4s.' },
      W: { name: 'Tung Hứng (W)', meta: 'Hồi: 9.5s | Tăng tốc chạy', desc: 'Tung Phi Dao tại chỗ (rơi sau 1.05s) và nhận +50% Tốc Độ Di Chuyển giảm dần trong 1.25s.' },
      E: { name: 'Ám Sát (E)', meta: 'Hồi: 8.5s | Nhảy lên cả Lính đồng minh, địch & Dao', desc: 'Dịch chuyển tới tướng địch, lính địch, LÍNH ĐỒNG MINH hoặc Phi Dao gần con trỏ trong tầm 390, gây sát thương phép (tăng theo cấp) lên địch gần nhất và tái tạo đánh thường!' },
      R: { name: 'Bông Sen Tử Thần (R)', meta: 'Hồi: 30s | Vận sức 2.4s | Chỉ nhắm tướng địch', desc: 'Xoay bắn 15 loạt phi dao vào tướng địch trong tầm 255 gây sát thương phép lớn (tăng theo cấp) và Vết Thương Sâu (-50% hồi máu).' }
    },
    portraitBg: '#6b102c',
    drawPortrait(c) {
      c.fillStyle = '#9f1239'; c.beginPath(); c.ellipse(48, 56, 36, 38, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#292125'; c.beginPath(); c.arc(48, 88, 30, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#f2d0bc'; c.beginPath(); c.ellipse(48, 49, 15.5, 19.5, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#be123c'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(57, 37); c.lineTo(55, 58); c.stroke();
      c.fillStyle = '#22c55e'; c.beginPath(); c.ellipse(41, 47, 3.2, 2, 0.12, 0, Math.PI * 2); c.ellipse(55, 47, 3.2, 2, -0.12, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#111827'; c.lineWidth = 2; c.beginPath(); c.moveTo(36, 44); c.lineTo(45, 45); c.moveTo(60, 44); c.lineTo(51, 45); c.stroke();
      c.fillStyle = '#be123c'; c.beginPath(); c.ellipse(48, 60, 4.5, 1.8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e11d48'; c.beginPath(); c.moveTo(16, 54); c.quadraticCurveTo(20, 14, 52, 16); c.quadraticCurveTo(80, 20, 82, 54); c.quadraticCurveTo(68, 36, 56, 34); c.quadraticCurveTo(42, 32, 32, 46); c.closePath(); c.fill();
      c.fillStyle = '#fb7185'; c.beginPath(); c.moveTo(28, 32); c.quadraticCurveTo(46, 20, 64, 28); c.quadraticCurveTo(46, 28, 32, 38); c.closePath(); c.fill();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#3d0919';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f43f5e'; c.lineWidth = 3; c.beginPath(); c.arc(24, 24, 15, 0.2, Math.PI * 1.7); c.stroke(); c.strokeStyle = '#fda4af'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(14, 14); c.lineTo(34, 34); c.moveTo(34, 14); c.lineTo(14, 34); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#420a1c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f43f5e'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(10, 40); c.quadraticCurveTo(28, 10, 46, 36); c.stroke(); c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(14, 16); c.lineTo(44, 12); c.lineTo(34, 28); c.closePath(); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#3a0b22';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb7185'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(28, 42, 16, 7, 0, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(28, 38); c.lineTo(22, 18); c.lineTo(28, 8); c.lineTo(34, 18); c.closePath(); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#2d0816';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f43f5e'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 44); c.lineTo(28, 26); c.lineTo(22, 24); c.lineTo(44, 10); c.stroke(); c.fillStyle = '#fda4af'; c.beginPath(); c.arc(42, 12, 6, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#3b0714';
        c.fillRect(0, 0, w, h);
        c.save(); c.translate(28, 28); for (let b = 0; b < 6; b++) { c.rotate(Math.PI / 3); c.fillStyle = b % 2 === 0 ? '#f43f5e' : '#fda4af'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -8, 20, -2); c.quadraticCurveTo(10, 6, 0, 0); c.fill(); } c.fillStyle = '#fff1f2'; c.beginPath(); c.arc(0, 0, 4, 0, Math.PI * 2); c.fill(); c.restore();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 20 * shScale, 10 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.rChannel) {
        const sp = ch.rChannel.spin;
        c.save();
        c.strokeStyle = 'rgba(244, 63, 94, 0.85)'; c.lineWidth = 4; c.shadowColor = '#f43f5e'; c.shadowBlur = 16;
        c.beginPath(); c.ellipse(0, -14, 48, 22, 0, sp, sp + Math.PI * 1.4); c.stroke();
        c.strokeStyle = 'rgba(253, 164, 175, 0.9)'; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(0, -24, 38, 16, 0, -sp * 1.3, -sp * 1.3 + Math.PI * 1.3); c.stroke();
        c.shadowBlur = 0; c.restore();
      }
      c.translate(0, -ch.airborneZ);
      const flip = ch.rChannel ? (Math.cos(ch.rChannel.spin * 1.8) < 0 ? -1 : 1) : (Math.cos(ch.facing) < 0 ? -1 : 1);
      const bob = Math.sin(ch.walkCycle) * 2.4;
      c.scale(flip * sc, sc);
      const wave = Math.sin(performance.now() * 0.01) * 6;
      c.fillStyle = '#be123c';
      c.beginPath(); c.moveTo(-3, -44 + bob); c.quadraticCurveTo(-24, -46 + wave * 0.6, -38, -22 + wave); c.quadraticCurveTo(-24, -14 + wave * 0.5, -14, -22 + bob); c.quadraticCurveTo(-18, -30, -4, -36 + bob); c.closePath(); c.fill();
      const stride = Math.sin(ch.walkCycle) * 7.5;
      c.fillStyle = '#1f232b';
      c.beginPath(); c.ellipse(-5 - stride * 0.4, -2, 6.5, 12, 0.22, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(6 + stride * 0.4, -1, 6.5, 12, -0.22, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3f3028'; c.fillRect(-9 - stride * 0.4, 3, 8, 6); c.fillRect(2 + stride * 0.4, 4, 8, 6);
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#2c2528'; c.beginPath(); c.roundRect(-10, -32 + bob, 20, 23, 5); c.fill();
      if (ch.hurtFlash <= 0) { c.fillStyle = '#e7bfa5'; c.fillRect(-7, -21 + bob, 14, 5); }
      c.fillStyle = '#4a3228'; c.fillRect(-10, -16 + bob, 20, 4); c.fillStyle = '#d4af37'; c.fillRect(-3, -16 + bob, 6, 4);
      c.fillStyle = '#f0cbb2'; c.beginPath(); c.arc(1, -40 + bob, 9, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#be123c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, -44 + bob); c.lineTo(5, -36 + bob); c.stroke();
      c.fillStyle = '#e11d48'; c.beginPath(); c.arc(0, -43 + bob, 9.8, Math.PI * 0.85, Math.PI * 2.15); c.fill();
      c.fillStyle = '#fb7185'; c.beginPath(); c.moveTo(-4, -49 + bob); c.quadraticCurveTo(4, -52 + bob, 9, -44 + bob); c.lineTo(1, -46 + bob); c.closePath(); c.fill();
      const spinExtra = ch.spinAnimTimer > 0 ? (ch.spinAnimTimer / 0.28) * Math.PI * 2 : 0;
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.55 * ch.aaSwingDir : 0;
      function drawSinisterBlade(ax, ay, rot) {
        c.save(); c.translate(ax, ay); c.rotate(rot);
        c.fillStyle = '#374151'; c.fillRect(-4, -2.5, 8, 5);
        c.shadowColor = '#f43f5e'; c.shadowBlur = (ch.rChannel || ch.spinAnimTimer > 0) ? 14 : 7;
        c.fillStyle = '#e2e8f0';
        c.beginPath(); c.moveTo(4, -2); c.quadraticCurveTo(18, -7, 30, -10); c.quadraticCurveTo(22, 2, 4, 3); c.closePath(); c.fill();
        c.strokeStyle = '#fb7185'; c.lineWidth = 1.2; c.stroke(); c.shadowBlur = 0;
        c.restore();
      }
      drawSinisterBlade(11, -22 + bob, -0.35 + swing + spinExtra);
      drawSinisterBlade(-10, -20 + bob, 2.75 - swing * 0.8 - spinExtra);
      c.restore();
    },
    groundFx: [
      {
        order: 100,
        draw(ctx, api) {
        for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
          if (ch && ch.alive && ch.id === 'katarina' && ch.rChannel) {
            ctx.save();
            const rad = 250;
            const lg = ctx.createRadialGradient(ch.x, ch.y, 20, ch.x, ch.y, rad);
            lg.addColorStop(0, 'rgba(244, 63, 94, 0.24)'); lg.addColorStop(0.8, 'rgba(159, 18, 57, 0.12)'); lg.addColorStop(1, 'rgba(244, 63, 94, 0.32)');
            ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(251, 113, 133, 0.8)'; ctx.lineWidth = 2.4; ctx.setLineDash([10, 6]);
            ctx.beginPath(); ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]); ctx.restore();
          }
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const dg of api.state.daggers) renderList.push({ y: dg.y - 2, draw: () => drawKatDaggerGround(ctx, dg) });
    },
    projectiles: {
      katDagger(ctx, p, api) {
        ctx.rotate(p.spin); ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 12; ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, -7, 18, -3); ctx.quadraticCurveTo(4, 5, -14, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e11d48'; ctx.fillRect(-10, -4, 4, 8); ctx.shadowBlur = 0;
      },
      lotusDagger(ctx, p, api) {
        ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 8;
        ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(10, 0); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      katSpin(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`; ctx.fillStyle = `rgba(190, 18, 60, ${0.22 * a})`;
        ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 18; ctx.lineWidth = 8 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y - 12, s.r * (1.08 - a * 0.18), 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    minimap: [
      {
        stage: 'mid',
        draw(mc, mw, mh, W, H, is1v1, api) {
        for (const dg of api.state.daggers) { mc.fillStyle = '#fb7185'; mc.beginPath(); mc.arc((dg.x / W) * mw, (dg.y / H) * mh, 2.8, 0, Math.PI * 2); mc.fill(); }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return ch.rChannel ? { priority: 100, text: `BÔNG SEN (${ch.rChannel.timer.toFixed(1)}s)`, color: '#fb7185' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.rChannel ? (ch.rChannel.timer / ch.rChannel.maxTimer) : 1, color: ch.rChannel ? '#fb7185' : '#9f1239' };
    },
    sfx: {
      daggerThrow() { this.whoosh(3600, 1150, 0.16, 0.22, 4.4); this.tone('sine', 1850, 1080, 0.11, 0.13); },
      daggerSpin() { this.whoosh(2900, 480, 0.22, 0.30, 2.6); this.tone('sawtooth', 1320, 360, 0.15, 0.15); },
      shunpo() { this.whoosh(2200, 380, 0.13, 0.25, 3.2); this.tone('sine', 960, 1680, 0.09, 0.16); },
      lotusTick() { this.whoosh(3400, 900, 0.09, 0.16, 4.0); this.tone('triangle', 1600, 740, 0.07, 0.08); }
    }
  });
})();
