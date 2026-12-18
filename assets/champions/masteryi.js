(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'masteryi',
    label: 'Master Yi',
    info: { role: 'Đấu Sĩ / Sát Thủ', res: 'NĂNG LƯỢNG', hp: 990, ad: 66, arm: 33, as: 0.96, spells: ['flash', 'ignite'] },
    growth: { hpG: 88, adG: 3.8, asG: 0.032, armG: 3.5, mrG: 1.8 },
    skills: {
      P: { name: 'Chém Đôi', meta: 'Nội tại | Mỗi đòn thứ 4 chém 2 nhát liên tiếp', desc: 'Mỗi đòn đánh thứ 4 của Master Yi chém 2 lần liên tiếp (nhát thứ 2 gây 50% SMCK vật lý, đồng thời kích hoạt sát thương chuẩn của E và giảm thêm 1s hồi chiêu Q).' },
      Q: { name: 'Tuyệt Kỹ Alpha (Q)', meta: 'Hồi: 13s | 50 NL | Không thể chỉ định 0.65s (Né đạn Trụ & CC!)', desc: 'Trở nên không thể bị chỉ định trong 0.65s (xóa mục tiêu Trụ & né khống chế!), lướt chém 4 nhát vào mục tiêu (tầm 355) và tối đa 3 kẻ địch gần. Nếu cô lập, các nhát phụ đánh dồn vào cùng mục tiêu gây 25% ST mỗi nhát (tổng 1.75x ST!). Mỗi đòn đánh thường giảm 1s hồi chiêu Q!' },
      W: { name: 'Thiền (W)', meta: 'Hồi: 10s | 40 NL | Hồi máu, Giảm 60–85% ST & Tái tạo AA', desc: 'Tái tạo đòn đánh thường ngay lập tức và vận sức tới 3s: hồi máu mạnh (tăng đến +100% theo máu đã mất), giảm 85% sát thương trong 0.5s đầu (60% sau đó; 35% với Trụ), tạm dừng đếm ngược E/R và tích 1 điểm Chém Đôi mỗi giây!' },
      E: { name: 'Võ Thuật Wuju (E)', meta: 'Hồi: 12s | 0 NL | Sát thương chuẩn trong 5s', desc: 'Cường hóa thanh kiếm trong 5s: mọi đòn đánh thường (và nhát thứ 2 của Chém Đôi) gây thêm 24 (+3/cấp) + 25% SMCK thành Sát Thương Chuẩn (không áp dụng ST chuẩn lên Trụ).' },
      R: { name: 'Chiến Binh Sơn Cước (R)', meta: 'Hồi: 32s | 80 NL | +32% Tốc Chạy, +38% TĐĐ & Miễn Làm Chậm', desc: 'Nội tại: Hạ gục tướng địch giảm 70% thời gian hồi chiêu còn lại của Q, W, E. Kích hoạt (7s): Giải và miễn nhiễm Làm Chậm, nhận +32% Tốc Chạy và +38% Tốc Đánh; hạ gục tướng kéo dài thêm 4s!' }
    },
    portraitBg: '#14532d',
    drawPortrait(c) {
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(10, 72); c.quadraticCurveTo(48, 60, 86, 72); c.lineTo(86, 96); c.lineTo(10, 96); c.closePath(); c.fill();
      c.fillStyle = '#365314'; c.beginPath(); c.arc(48, 92, 34, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#ca8a04'; c.fillRect(28, 72, 40, 8);
      c.fillStyle = '#1e293b'; c.beginPath(); c.ellipse(48, 46, 22, 26, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4d7c0f'; c.beginPath(); c.arc(48, 34, 22, Math.PI * 0.95, Math.PI * 2.05); c.fill();
      c.strokeStyle = '#ca8a04'; c.lineWidth = 2; c.beginPath(); c.arc(48, 46, 22, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#4ade80'; c.shadowColor = '#22c55e'; c.shadowBlur = 10;
      const g7 = [[34, 38, 3.8], [48, 35, 4.4], [62, 38, 3.8], [32, 49, 3.4], [48, 47, 4.0], [64, 49, 3.4], [48, 58, 3.2]];
      for (const [gx, gy, gr] of g7) { c.beginPath(); c.arc(gx, gy, gr, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#dcfce7';
      for (const [gx, gy, gr] of g7) { c.beginPath(); c.arc(gx - 0.8, gy - 0.8, gr * 0.42, 0, Math.PI * 2); c.fill(); }
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#143822';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#86efac'; c.lineWidth = 3; c.beginPath(); c.moveTo(9, 34); c.quadraticCurveTo(22, 18, 36, 10); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 40); c.quadraticCurveTo(28, 24, 40, 16); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#0b2c3d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(8, 44); c.lineTo(24, 14); c.lineTo(30, 34); c.lineTo(48, 12); c.stroke(); c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.beginPath(); c.moveTo(8, 44); c.lineTo(24, 14); c.lineTo(30, 34); c.lineTo(48, 12); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#0c361e';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(28, 19, 5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#86efac'; c.beginPath(); c.moveTo(14, 38); c.quadraticCurveTo(28, 22, 42, 38); c.closePath(); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#3d2808';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 46); c.lineTo(46, 10); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(14, 42); c.lineTo(44, 12); c.stroke(); c.strokeStyle = '#f59e0b'; c.lineWidth = 2; c.beginPath(); c.arc(28, 28, 16, -0.5, 2.2); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#362206';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 20); c.lineTo(32, 20); c.moveTo(12, 28); c.lineTo(44, 28); c.moveTo(8, 36); c.lineTo(34, 36); c.stroke(); c.fillStyle = '#4ade80'; c.beginPath(); c.moveTo(48, 28); c.lineTo(34, 16); c.lineTo(34, 40); c.closePath(); c.fill();
      }
    },
    draw(c, ch, api) {
      if (ch.untargetableTimer > 0 && ch.yiAlpha) return;
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 22 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (ch.yiHighlanderTimer > 0) {
        const t = performance.now() * 0.015;
        c.strokeStyle = 'rgba(253, 224, 71, 0.85)'; c.shadowColor = '#f59e0b'; c.shadowBlur = 14; c.lineWidth = 2.8;
        c.beginPath(); c.ellipse(0, 2, 34, 15, 0, t, t + Math.PI * 1.3); c.stroke();
        c.strokeStyle = 'rgba(134, 239, 172, 0.72)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, -14, 28, 12, 0, -t * 1.2, -t * 1.2 + Math.PI * 1.2); c.stroke();
        c.shadowBlur = 0;
      }

      if (ch.yiMeditate) {
        const pulse = 36 + Math.sin(performance.now() * 0.01) * 3;
        const mg = c.createRadialGradient(0, -18, 6, 0, -18, pulse);
        mg.addColorStop(0, 'rgba(74, 222, 128, 0.36)'); mg.addColorStop(0.7, 'rgba(253, 224, 71, 0.22)'); mg.addColorStop(1, 'rgba(74, 222, 128, 0)');
        c.fillStyle = mg; c.beginPath(); c.arc(0, -18, pulse, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(74, 222, 128, 0.9)'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(0, 3, 32, 14, 0, 0, Math.PI * 2); c.stroke();
      }

      const medFloat = ch.yiMeditate ? 8 + Math.sin(performance.now() * 0.008) * 3 : 0;
      c.translate(0, -ch.airborneZ - medFloat);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = ch.yiMeditate ? 0 : Math.sin(ch.walkCycle) * 2.4;
      c.scale(flip * sc, sc);

      const wave = Math.sin(performance.now() * (ch.yiHighlanderTimer > 0 ? 0.02 : 0.0095)) * 6;
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.moveTo(-5, -34 + bob); c.quadraticCurveTo(-24, -30 + wave, -44, -18 + wave * 1.2);
      c.lineTo(-30, -12 + wave * 0.8); c.quadraticCurveTo(-16, -22, -6, -24 + bob); c.closePath(); c.fill();

      const stride = ch.yiMeditate ? 0 : Math.sin(ch.walkCycle) * 7.5;
      c.fillStyle = '#1f2937';
      c.beginPath(); c.ellipse(-6 - stride * 0.4, -2, 7.5, 12, 0.22, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(7 + stride * 0.4, -1, 7.5, 12, -0.22, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ca8a04';
      c.fillRect(-10 - stride * 0.4, 2, 9, 7);
      c.fillRect(3 + stride * 0.4, 3, 9, 7);

      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#365314';
      c.beginPath(); c.roundRect(-13, -34 + bob, 26, 25, 6); c.fill();
      if (ch.hurtFlash <= 0) {
        c.fillStyle = '#4d7c0f'; c.fillRect(-9, -32 + bob, 18, 17);
        c.fillStyle = '#d4af37'; c.fillRect(-13, -15 + bob, 26, 4.5);
        c.fillStyle = '#f8fafc'; c.fillRect(-10, -34 + bob, 20, 4);
      }

      c.fillStyle = '#ca8a04';
      c.beginPath(); c.ellipse(-13, -29 + bob, 6.5, 5.5, -0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(13, -29 + bob, 6.5, 5.5, 0.2, 0, Math.PI * 2); c.fill();

      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(1, -41 + bob, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4d7c0f'; c.beginPath(); c.arc(0, -44 + bob, 10, Math.PI * 0.9, Math.PI * 2.1); c.fill();
      c.fillStyle = '#4ade80'; c.shadowColor = '#22c55e'; c.shadowBlur = 9;
      const lenses = [[0, -45], [5, -46], [9, -44], [-1, -40], [4, -41], [9, -40], [4, -37]];
      for (const [lx, ly] of lenses) { c.beginPath(); c.arc(lx, ly + bob, 1.55, 0, Math.PI * 2); c.fill(); }
      c.shadowBlur = 0;

      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.65 * ch.aaSwingDir : 0;
      const wujuOn = ch.yiWujuTimer > 0;
      const dblReady = ch.yiPStacks >= 3;
      c.save();
      c.translate(10, -21 + bob);
      c.rotate(ch.yiMeditate ? -1.45 : (-0.38 + swing));
      c.shadowColor = wujuOn ? '#fde047' : (dblReady ? '#4ade80' : '#7ef9ff');
      c.shadowBlur = wujuOn ? 18 : (dblReady ? 12 : 6);
      c.strokeStyle = wujuOn ? '#fef08a' : '#e2e8f0';
      c.lineWidth = wujuOn ? 4.4 : 3.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(28, -5, 52, -12); c.stroke();
      c.fillStyle = '#ca8a04'; c.fillRect(1, -5, 4, 10);
      c.fillStyle = '#1e293b'; c.fillRect(-7, -2, 8, 4);
      c.strokeStyle = '#fde047'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(16, -2.5, 2.3, 0, Math.PI * 2); c.arc(28, -5.5, 2.3, 0, Math.PI * 2); c.stroke();
      c.shadowBlur = 0;
      c.restore();
      c.restore();
    },
    slashFx: {
      yiAlphaZip(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 18;
        ctx.lineWidth = 10 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
        ctx.strokeStyle = `rgba(254, 240, 138, ${a})`; ctx.lineWidth = 4 * a;
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.x2 - 22, s.y2 - 22); ctx.lineTo(s.x2 + 22, s.y2 + 22);
        ctx.moveTo(s.x2 + 22, s.y2 - 22); ctx.lineTo(s.x2 - 22, s.y2 + 22); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      yiSlash(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(254,240,138,${a})` : `rgba(134,239,172,${a})`, s.crit ? 6.5 : 4.5, 44);
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.yiMeditate) return { priority: 40, text: `THIỀN (${ch.yiMeditate.timer.toFixed(1)}s)`, color: '#4ade80' };
      if (ch.yiHighlanderTimer > 0) return { priority: 50, text: `CHIẾN BINH (${ch.yiHighlanderTimer.toFixed(1)}s)`, color: '#fde047' };
      if (ch.yiWujuTimer > 0) return { priority: 60, text: `VÕ THUẬT WUJU (${ch.yiWujuTimer.toFixed(1)}s)`, color: '#fef08a' };
      return null;
    },
    sfx: {
      yiAlpha() {
        this.whoosh(3600, 720, 0.16, 0.26, 3.6);
        this.tone('sine', 1640, 820, 0.12, 0.16);
        for (let i = 1; i < 4; i++) setTimeout(() => this.whoosh(3200, 900, 0.11, 0.18, 3.4), i * 135);
      },
      yiMeditate() { this.tone('sine', 440, 660, 0.45, 0.15); this.tone('triangle', 880, 880, 0.38, 0.08); },
      yiWuju() { this.tone('triangle', 920, 1980, 0.20, 0.18); this.whoosh(2400, 950, 0.20, 0.22, 3.0); },
      yiHighlander() { this.tone('sawtooth', 260, 720, 0.46, 0.20); this.tone('sine', 620, 1480, 0.42, 0.18); this.whoosh(650, 3100, 0.48, 0.30, 2.0); },
      yiDoubleStrike() { this.slash(false); setTimeout(() => this.slash(true), 85); }
    }
  });
})();
