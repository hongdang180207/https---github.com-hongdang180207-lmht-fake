(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'jax',
    label: 'Jax',
    info: { role: 'Đấu Sĩ / Tay Đôi', res: 'NĂNG LƯỢNG', hp: 1060, ad: 68, arm: 36, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 94, adG: 4.2, asG: 0.031, armG: 3.8, mrG: 1.9 },
    skills: {
      P: { name: 'Không Khoan Nhượng', meta: 'Nội tại | +7% Tốc đánh mỗi đòn đánh (tối đa +56%)', desc: 'Mỗi đòn đánh thường lên tướng, lính hoặc Trụ tăng +7% Tốc Độ Đánh trong 3.5s, cộng dồn tối đa 8 lần (+56% Tốc Độ Đánh).' },
      Q: { name: 'Nhảy Và Nện (Q)', meta: 'Hồi: 7.5s | 55 NL | Nhảy lên địch, lính đồng minh hoặc Cắm Mắt', desc: 'Nhảy vượt địa hình (kể cả tường Đại Địa Chấn) tới tướng địch, lính địch, LÍNH ĐỒNG MINH hoặc tự Cắm Mắt tại vị trí chuột (tầm 345). Gây sát thương vật lý (tăng theo cấp + 90% SMCK) lên kẻ địch; kích hoạt kèm Vận Sức (W) nếu đang bật!' },
      W: { name: 'Vận Sức (W)', meta: 'Hồi: 4.0s | 30 NL | Tái tạo đòn đánh & +ST Phép', desc: 'Tái tạo đòn đánh thường ngay lập tức và cường hóa đòn đánh kế tiếp (+25 tầm đánh) hoặc cú Nhảy Và Nện (Q) gây thêm sát thương phép (tăng theo cấp + 45% SMCK; 50% hiệu lực lên Trụ).' },
      E: { name: 'Phản Công (E)', meta: 'Hồi: 12s | 55 NL | Né 100% đòn đánh thường & Choáng 1.0s', desc: 'Quay cột đèn trong 2.0s (ấn lại E sau 0.75s để kích hoạt sớm): NÉ HOÀN TOÀN mọi đòn đánh thường (của tướng lẫn lính, trừ Trụ) và giảm 25% sát thương kỹ năng! Khi kết thúc, làm Choáng 1.0s và gây sát thương phép (tăng theo cấp + 4% Máu tối đa mục tiêu), tăng +20% cho mỗi đòn né được (tối đa +100%)!' },
      R: { name: 'Bậc Thầy Vũ Khí (R)', meta: 'Hồi: 30s | 80 NL | Đòn thứ 3 (thứ 2 khi bật) +ST Phép & +Giáp/KP', desc: 'Nội tại: Mỗi đòn đánh thứ 3 liên tiếp gây thêm sát thương phép (tăng theo cấp + 45% SMCK). Kích hoạt: Vung cột đèn gây sát thương phép diện rộng (185 px), nhận thêm Giáp & Kháng Phép lớn trong 7s (tăng thêm nếu trúng tướng địch) và rút ngắn nội tại xuống mỗi đòn đánh thứ 2!' }
    },
    portraitBg: '#4c1d95',
    drawPortrait(c) {
      c.fillStyle = '#581c87'; c.beginPath(); c.arc(48, 90, 38, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#ca8a04';
      c.beginPath(); c.ellipse(18, 78, 16, 12, -0.3, 0, Math.PI * 2); c.ellipse(78, 78, 16, 12, 0.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6b21a8';
      c.beginPath(); c.moveTo(16, 68); c.quadraticCurveTo(22, 14, 48, 10); c.quadraticCurveTo(74, 14, 80, 68); c.closePath(); c.fill();
      c.strokeStyle = '#d4af37'; c.lineWidth = 2.2; c.stroke();
      c.fillStyle = '#1e1033'; c.beginPath(); c.ellipse(48, 48, 22, 24, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a16207'; c.beginPath(); c.ellipse(48, 48, 17, 20, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fde047'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#7ef9ff'; c.shadowColor = '#38bdf8'; c.shadowBlur = 10;
      const eyes = [[38, 42, 3.2], [48, 39, 3.6], [58, 42, 3.2], [40, 52, 2.8], [48, 50, 3.2], [56, 52, 2.8]];
      for (const [ex, ey, er] of eyes) { c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.fill(); }
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#2e1065';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(10, 36); c.lineTo(36, 10); c.stroke(); c.fillStyle = '#c084fc'; c.beginPath(); c.arc(34, 14, 7, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.beginPath(); c.arc(24, 24, 16, -0.5, 1.8); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#2e1065';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#c084fc'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 42); c.quadraticCurveTo(26, 6, 44, 38); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(43, 38, 7, 0, Math.PI * 2); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#3b2408';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ca8a04'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(10, 46); c.lineTo(34, 22); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(38, 18, 11, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(38, 18, 5.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#2e1065';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#c084fc'; c.lineWidth = 4; c.beginPath(); c.arc(28, 28, 17, 0.2, Math.PI * 1.65); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 10, Math.PI, Math.PI * 2.5); c.stroke(); c.fillStyle = '#fef08a'; c.beginPath(); c.arc(28, 28, 4, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#3b0764';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.arc(28, 28, 18, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#a855f7'; c.beginPath(); c.moveTo(28, 10); c.lineTo(34, 24); c.lineTo(46, 28); c.lineTo(34, 32); c.lineTo(28, 46); c.lineTo(22, 32); c.lineTo(10, 28); c.lineTo(22, 24); c.closePath(); c.fill(); c.fillStyle = '#fef08a'; c.beginPath(); c.arc(28, 28, 5, 0, Math.PI * 2); c.fill();
      }
    },
    getScale: ch => (ch.jaxRBuffTimer > 0 ? 1.10 : 1.0),
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)'; c.beginPath(); c.ellipse(0, 7, 25 * shScale, 12 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.jaxRBuffTimer > 0) {
        const pulse = 36 + Math.sin(performance.now() * 0.014) * 4;
        const rg = c.createRadialGradient(0, -18, 6, 0, -18, pulse + 10);
        rg.addColorStop(0, 'rgba(192, 132, 252, 0.42)'); rg.addColorStop(0.6, 'rgba(250, 204, 21, 0.22)'); rg.addColorStop(1, 'rgba(192, 132, 252, 0)');
        c.fillStyle = rg; c.beginPath(); c.arc(0, -18 - ch.airborneZ, pulse + 10, 0, Math.PI * 2); c.fill();
      }
      if (ch.jaxETimer > 0) {
        c.save();
        c.strokeStyle = 'rgba(192, 132, 252, 0.72)'; c.lineWidth = 2.2; c.setLineDash([8, 6]);
        c.beginPath(); c.arc(0, 0, 148, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]); c.restore();
      }
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 2.6;
      c.scale(flip * sc, sc);
      const wave = Math.sin(performance.now() * 0.009) * 5;
      c.fillStyle = '#581c87';
      c.beginPath(); c.moveTo(-6, -34 + bob); c.quadraticCurveTo(-24, -24 + wave, -38, -6 + wave * 1.2); c.lineTo(-20, -2 + wave * 0.6); c.quadraticCurveTo(-12, -14, -6, -20 + bob); c.closePath(); c.fill();
      c.strokeStyle = '#ca8a04'; c.lineWidth = 1.5; c.stroke();
      const stride = Math.sin(ch.walkCycle) * 7.2;
      c.fillStyle = '#1e1b4b';
      c.beginPath(); c.ellipse(-6 - stride * 0.4, -2, 8, 12, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(7 + stride * 0.4, -1, 8, 12, -0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#451a03'; c.fillRect(-10 - stride * 0.4, 2, 10, 7); c.fillRect(2 + stride * 0.4, 3, 10, 7);
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#6b21a8'; c.beginPath(); c.roundRect(-14, -35 + bob, 28, 26, 7); c.fill();
      if (ch.hurtFlash <= 0) {
        c.fillStyle = '#3b0764'; c.fillRect(-6, -33 + bob, 12, 20);
        c.fillStyle = '#eab308'; c.fillRect(-14, -15 + bob, 28, 5);
        c.fillStyle = '#78350f'; c.fillRect(-4, -16 + bob, 8, 7);
      }
      c.fillStyle = '#ca8a04';
      c.beginPath(); c.ellipse(-14, -30 + bob, 7.5, 6.5, -0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(14, -30 + bob, 7.5, 6.5, 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#581c87'; c.beginPath(); c.moveTo(-12, -37 + bob); c.quadraticCurveTo(0, -56 + bob, 12, -37 + bob); c.closePath(); c.fill();
      c.fillStyle = '#a16207'; c.beginPath(); c.ellipse(2, -41 + bob, 8.5, 7.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7ef9ff'; c.shadowColor = '#38bdf8'; c.shadowBlur = 6;
      c.beginPath();
      c.arc(-1, -43 + bob, 1.5, 0, Math.PI * 2); c.arc(3, -43 + bob, 1.5, 0, Math.PI * 2); c.arc(7, -43 + bob, 1.5, 0, Math.PI * 2);
      c.arc(0, -39 + bob, 1.4, 0, Math.PI * 2); c.arc(4, -39 + bob, 1.4, 0, Math.PI * 2); c.arc(7.5, -39 + bob, 1.3, 0, Math.PI * 2);
      c.fill(); c.shadowBlur = 0;
      const rReady = ch.jaxRCount === (ch.jaxRBuffTimer > 0 ? 1 : 2);
      const lanternBright = ch.jaxWEmpowered > 0 || rReady || ch.jaxRBuffTimer > 0;
      if (ch.jaxETimer > 0) {
        const sp = performance.now() * 0.025;
        c.save(); c.translate(0, -56 + bob);
        c.strokeStyle = 'rgba(192, 132, 252, 0.85)'; c.shadowColor = '#c084fc'; c.shadowBlur = 16; c.lineWidth = 4.5;
        c.beginPath(); c.ellipse(0, 0, 38, 12, 0, sp, sp + Math.PI * 1.45); c.stroke();
        c.strokeStyle = 'rgba(253, 224, 71, 0.9)'; c.lineWidth = 3;
        c.beginPath(); c.ellipse(0, 0, 30, 9, 0, -sp * 1.3, -sp * 1.3 + Math.PI * 1.35); c.stroke();
        c.strokeStyle = '#ca8a04'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(-Math.cos(sp) * 34, -Math.sin(sp) * 10); c.lineTo(Math.cos(sp) * 34, Math.sin(sp) * 10); c.stroke();
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(Math.cos(sp) * 34, Math.sin(sp) * 10, 6, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0; c.restore();
      } else {
        const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.6 * ch.aaSwingDir : 0;
        c.save(); c.translate(12, -22 + bob); c.rotate(-0.55 + swing);
        c.strokeStyle = '#92400e'; c.lineWidth = 4.2; c.beginPath(); c.moveTo(-16, 10); c.lineTo(30, -18); c.stroke();
        c.translate(32, -20); c.fillStyle = '#ca8a04'; c.fillRect(-5, -6, 10, 12);
        c.shadowColor = rReady ? '#e879f9' : '#f59e0b'; c.shadowBlur = lanternBright ? 18 : 10;
        c.fillStyle = rReady ? '#f0abfc' : (ch.jaxWEmpowered > 0 ? '#ffffff' : '#fde047');
        c.beginPath(); c.arc(0, 0, lanternBright ? 6.5 : 5, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0; c.restore();
      }
      c.restore();
    },
    slashFx: {
      jaxEStun(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(192, 132, 252, ${a})`; ctx.fillStyle = `rgba(147, 51, 234, ${0.20 * a})`;
        ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 20; ctx.lineWidth = 10 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y - 10, s.r * (1.06 - a * 0.25), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      jaxRSweep(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 24;
        ctx.lineWidth = 14 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y - 12, s.r * (1.06 - a * 0.22), 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(216, 180, 254, ${a})`; ctx.lineWidth = 6 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y - 12, s.r * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      jaxLamp(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(232,121,249,${a})` : `rgba(253,224,71,${a})`, s.crit ? 6.5 : 4.5, 44);
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.jaxETimer > 0 ? { priority: 70, text: `PHẢN CÔNG (${ch.jaxETimer.toFixed(1)}s)`, color: '#d8b4fe' } : null;
    },
    sfx: {
      jaxLamp() { this.tone('triangle', 290, 95, 0.13, 0.22); this.whoosh(1100, 320, 0.12, 0.18, 2.0); },
      jaxW() { this.tone('sine', 640, 1380, 0.15, 0.18); this.whoosh(2100, 580, 0.14, 0.22, 2.6); },
      jaxESpin() { this.whoosh(900, 2100, 0.35, 0.22, 2.8); this.tone('sine', 420, 780, 0.24, 0.12); },
      jaxEStun() { this.tone('sawtooth', 320, 68, 0.28, 0.28); this.tone('triangle', 1180, 260, 0.20, 0.20); this.whoosh(2600, 280, 0.26, 0.30, 1.7); },
      jaxRProc() { this.tone('sawtooth', 520, 130, 0.20, 0.24); this.tone('sine', 1420, 560, 0.18, 0.22); this.whoosh(2400, 420, 0.18, 0.26, 2.2); },
      jaxRActive() { this.tone('sawtooth', 240, 520, 0.42, 0.24); this.tone('sine', 660, 1320, 0.44, 0.20); this.whoosh(1800, 360, 0.44, 0.32, 1.8); }
    }
  });
})();
