(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawRammusRing(ctx, s, a) {
    ctx.strokeStyle = s.type === 'rammusRSlam' ? `rgba(245, 158, 11, ${a})` : `rgba(251, 191, 36, ${a})`;
    ctx.fillStyle = `rgba(217, 119, 6, ${(s.type === 'rammusRSlam' ? 0.24 : 0.16) * a})`;
    ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = s.type === 'rammusRSlam' ? 22 : 14;
    ctx.lineWidth = (s.type === 'rammusRSlam' ? 10 : 6) * a;
    const rad = (s.radius || 125) * (1.06 - a * 0.28);
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

  }

  window.registerChampion({
    id: 'rammus',
    label: 'Rammus',
    info: { role: 'Đỡ Đòn / Phản Đòn', res: 'NĂNG LƯỢNG', hp: 1080, ad: 60, arm: 42, as: 0.78, spells: ['flash', 'ignite'] },
    growth: { hpG: 98, adG: 3.1, asG: 0.024, armG: 5.2, mrG: 2.0 },
    skills: {
      P: { name: 'Vỏ Gai (Nội tại)', meta: 'Đòn đánh cộng thêm ST phép theo Giáp (1.5x khi W)', desc: 'Mỗi đòn đánh thường của Rammus gây thêm sát thương phép tỉ lệ theo tổng Giáp hiện tại (tăng gấp 1.5 lần khi bật Thế Thủ; giảm còn 50% lên Trụ).' },
      Q: { name: 'Quả Cầu Tốc Độ (Q)', meta: 'Hồi: 8.5s | 40 NL | Lăn tăng tốc 4.5s, hất tung & làm chậm', desc: 'Tắt W, cuộn tròn lăn nhanh tới +95% Tốc chạy trong 4.5s (bấm lại sau 0.35s để hủy). Đâm trúng địch dừng lăn, gây ST phép diện rộng (125 px), hất tung 0.45s và làm chậm 2s.' },
      W: { name: 'Thế Thủ (W)', meta: 'Hồi: 7s | 35 NL | +Giáp/+Kháng phép 5s, phản sát thương đòn đánh', desc: 'Tắt Q, thu mình 5s (tối đa 7s khi bị tướng đánh) tăng mạnh Giáp (+32 + 55% Giáp cơ bản) & Kháng phép (+16 + 35% KP cơ bản), giảm 25% tốc chạy. Mọi đòn đánh thường trúng Rammus đều bị phản ST phép! Bấm lại sau 0.45s để tắt.' },
      E: { name: 'Khiêu Khích Điên Cuồng (E)', meta: 'Hồi: 10s | 45 NL | Tầm: 210 px | Khiêu khích 1.65s + +35% TĐĐ', desc: 'Chọn tướng hoặc lính địch gần tầm (210 px) khiến mục tiêu bị khiêu khích trong 1.65s phải tiến tới đánh Rammus, đồng thời tăng +35% Tốc độ đánh cho Rammus trong 3s (kéo dài khi đang Q/W).' },
      R: { name: 'Cú Nhảy Chấn Động (R)', meta: 'Hồi: 26s | 80 NL | Nhảy 240–480 px (xuyên Tường), 4 dư chấn', desc: 'Nhảy không thể cản phá tới vị trí trỏ chuột (tầm tăng theo tốc chạy). Đáp đất gây ST phép (2x lên Trụ) và tạo hố địa chấn 4 nhịp dư chấn gây ST phép + làm chậm. Đang lăn Q nhảy sẽ hất tung tâm điểm 0.85s!' }
    },
    portraitBg: '#6b3b0e',
    drawPortrait(c) {
      c.fillStyle = '#291a08'; c.beginPath(); c.ellipse(48, 56, 38, 38, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#78350f'; c.beginPath(); c.arc(48, 86, 32, Math.PI, Math.PI * 2); c.fill();
      // Spiked carapace halo behind head
      c.fillStyle = '#f59e0b';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * 0.92 + (i / 6) * Math.PI * 1.16;
        c.beginPath();
        c.moveTo(48 + Math.cos(a - 0.14) * 24, 48 + Math.sin(a - 0.14) * 24);
        c.lineTo(48 + Math.cos(a) * 41, 48 + Math.sin(a) * 41);
        c.lineTo(48 + Math.cos(a + 0.14) * 24, 48 + Math.sin(a + 0.14) * 24);
        c.closePath(); c.fill();
      }
      // Armored brow & ochre face
      c.fillStyle = '#b45309'; c.beginPath(); c.ellipse(48, 52, 20, 21, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4d3b1f'; c.beginPath(); c.arc(48, 43, 21, Math.PI * 0.9, Math.PI * 2.1); c.fill();
      c.strokeStyle = '#fbbf24'; c.lineWidth = 2.2; c.stroke();
      c.fillStyle = '#d97706'; c.beginPath(); c.ellipse(48, 60, 14, 11, 0, 0, Math.PI * 2); c.fill();
      // Fierce glowing yellow eyes
      c.fillStyle = '#fef08a'; c.shadowColor = '#fde047'; c.shadowBlur = 8;
      c.beginPath(); c.ellipse(39, 49, 4.5, 2.4, 0.2, 0, Math.PI * 2); c.ellipse(57, 49, 4.5, 2.4, -0.2, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#3b2408';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#92400e'; c.beginPath(); c.arc(24, 24, 12, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fbbf24'; for (let i = 0; i < 6; i++) { const a = (i * Math.PI * 2) / 6; c.beginPath(); c.moveTo(24 + Math.cos(a - 0.2) * 11, 24 + Math.sin(a - 0.2) * 11); c.lineTo(24 + Math.cos(a) * 19, 24 + Math.sin(a) * 19); c.lineTo(24 + Math.cos(a + 0.2) * 11, 24 + Math.sin(a + 0.2) * 11); c.closePath(); c.fill(); }
      } else if (slot === 'Q') {
        c.fillStyle = '#3d2207';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#d97706'; c.beginPath(); c.arc(31, 28, 13, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.arc(31, 28, 15, 0.4, Math.PI * 1.6); c.stroke(); c.beginPath(); c.moveTo(6, 20); c.lineTo(15, 20); c.moveTo(4, 28); c.lineTo(14, 28); c.moveTo(7, 36); c.lineTo(16, 36); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#3b2007';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#78350f'; c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.beginPath(); c.arc(28, 32, 14, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fde047'; for (let k = 0; k < 5; k++) { const a = Math.PI + (k / 4) * Math.PI; c.beginPath(); c.moveTo(28 + Math.cos(a - 0.14) * 13, 32 + Math.sin(a - 0.14) * 13); c.lineTo(28 + Math.cos(a) * 23, 32 + Math.sin(a) * 23); c.lineTo(28 + Math.cos(a + 0.14) * 13, 32 + Math.sin(a + 0.14) * 13); c.closePath(); c.fill(); }
      } else if (slot === 'E') {
        c.fillStyle = '#451a03';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f97316'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fb923c'; c.fillRect(25, 11, 6, 20); c.beginPath(); c.arc(28, 39, 3.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#3b1506';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f59e0b'; c.lineWidth = 3; c.beginPath(); c.ellipse(28, 36, 18, 9, 0, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 24); c.quadraticCurveTo(28, 6, 42, 30); c.stroke(); c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(42, 30, 5.5, 0, Math.PI * 2); c.fill();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)'; c.beginPath(); c.ellipse(0, 6, 22 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (ch.rammusWTimer > 0) {
        const pulse = 31 + Math.sin(performance.now() * 0.012) * 2.5;
        c.strokeStyle = 'rgba(251, 191, 36, 0.85)'; c.lineWidth = 2.6; c.shadowColor = '#f59e0b'; c.shadowBlur = 10;
        c.beginPath(); c.ellipse(0, 3, pulse, pulse * 0.46, 0, 0, Math.PI * 2); c.stroke();
        c.shadowBlur = 0;
      }
      if (ch.rammusETimer > 0) {
        c.strokeStyle = 'rgba(249, 115, 22, 0.72)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 2, 28, 12, 0, 0, Math.PI * 2); c.stroke();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.2;
      c.scale(flip * sc, sc);

      if (ch.rammusQTimer > 0) {
        c.save(); c.translate(0, -18);
        c.strokeStyle = 'rgba(251, 191, 36, 0.65)'; c.lineWidth = 2.5;
        for (let k = -1; k <= 1; k++) {
          c.beginPath(); c.moveTo(-26, k * 8); c.lineTo(-42 - (k === 0 ? 10 : 0), k * 8); c.stroke();
        }
        c.rotate(ch.rammusSpinPhase);
        c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#92400e';
        c.shadowColor = '#f59e0b'; c.shadowBlur = 14;
        c.beginPath(); c.arc(0, 0, 21, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#fde047';
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8;
          c.beginPath();
          c.moveTo(Math.cos(a - 0.16) * 19, Math.sin(a - 0.16) * 19);
          c.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
          c.lineTo(Math.cos(a + 0.16) * 19, Math.sin(a + 0.16) * 19);
          c.closePath(); c.fill();
        }
        c.fillStyle = '#d97706'; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0; c.restore();
        c.restore();
        return;
      }

      if (ch.rammusWTimer > 0) {
        c.save(); c.translate(0, -16);
        c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#78350f';
        c.shadowColor = '#f59e0b'; c.shadowBlur = 12;
        c.beginPath(); c.ellipse(0, 0, 24, 19, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#fde047';
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI + (i / 8) * Math.PI;
          c.beginPath();
          c.moveTo(Math.cos(a - 0.14) * 21, Math.sin(a - 0.14) * 16);
          c.lineTo(Math.cos(a) * 33, Math.sin(a) * 27);
          c.lineTo(Math.cos(a + 0.14) * 21, Math.sin(a + 0.14) * 16);
          c.closePath(); c.fill();
        }
        c.fillStyle = '#d97706'; c.beginPath(); c.ellipse(4, 5, 12, 8, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fef08a'; c.fillRect(6, 1, 5, 2.5);
        c.shadowBlur = 0; c.restore();
        c.restore();
        return;
      }

      const stride = Math.sin(ch.walkCycle) * 6.5;
      c.fillStyle = '#b45309';
      c.beginPath(); c.ellipse(-6 - stride * 0.4, -1, 7, 10, 0.15, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(7 + stride * 0.4, -1, 7, 10, -0.15, 0, Math.PI * 2); c.fill();

      // Armored Spiked Carapace
      c.fillStyle = '#4d3b1f';
      c.beginPath(); c.ellipse(-5, -24 + bob, 20, 21, -0.25, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f59e0b';
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * 0.85 + i * 0.38;
        c.beginPath();
        c.moveTo(-5 + Math.cos(a - 0.16) * 17, -24 + bob + Math.sin(a - 0.16) * 18);
        c.lineTo(-5 + Math.cos(a) * 28, -24 + bob + Math.sin(a) * 29);
        c.lineTo(-5 + Math.cos(a + 0.16) * 17, -24 + bob + Math.sin(a + 0.16) * 18);
        c.closePath(); c.fill();
      }

      // Belly & Head
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#d97706';
      c.beginPath(); c.ellipse(4, -20 + bob, 13, 15, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#92400e'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -20 + bob); c.lineTo(14, -20 + bob); c.stroke();

      c.fillStyle = '#b45309'; c.beginPath(); c.arc(9, -35 + bob, 9.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#78350f'; c.beginPath(); c.arc(7, -38 + bob, 10, Math.PI * 0.9, Math.PI * 2.05); c.fill();
      c.fillStyle = '#fef08a'; c.beginPath(); c.arc(13, -35 + bob, 2.5, 0, Math.PI * 2); c.fill();

      // Claw punch swing
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.45 * ch.aaSwingDir : 0;
      c.save(); c.translate(10, -21 + bob); c.rotate(0.2 + swing);
      c.fillStyle = '#d97706'; c.beginPath(); c.ellipse(7, 0, 7.5, 5.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.moveTo(13, -3); c.lineTo(19, -2); c.lineTo(13, 0); c.lineTo(19, 2); c.lineTo(13, 3); c.closePath(); c.fill();
      c.restore();
      c.restore();
    },
    groundFx: [
      {
        order: 30,
        draw(ctx, api) {
        for (const qk of api.state.rammusQuakes) {
          ctx.save();
          const qg = ctx.createRadialGradient(qk.x, qk.y, 12, qk.x, qk.y, qk.r);
          qg.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
          qg.addColorStop(0.75, 'rgba(180, 83, 9, 0.18)');
          qg.addColorStop(1, 'rgba(120, 53, 15, 0)');
          ctx.fillStyle = qg;
          ctx.beginPath(); ctx.ellipse(qk.x, qk.y, qk.r, qk.r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.stroke(); ctx.setLineDash([]);
          ctx.restore();
        }
        }
      }
    ],
    slashFx: {
      rammusQHit(ctx, s, a, api) {
        drawRammusRing(ctx, s, a);
      },
      rammusRSlam(ctx, s, a, api) {
        drawRammusRing(ctx, s, a);
      },
      rammusTremor(ctx, s, a, api) {
        drawRammusRing(ctx, s, a);
      },
      rammusTaunt(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(249, 115, 22, ${a})`; ctx.lineWidth = 3.5 * a;
        const rx = s.target ? s.target.x : s.x, ry = s.target ? s.target.y - 14 : s.y;
        ctx.beginPath(); ctx.arc(rx, ry, 24 + (1 - a) * 16, 0, Math.PI * 2); ctx.stroke();
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.rammusWTimer > 0) return { priority: 180, text: `THẾ THỦ (${ch.rammusWTimer.toFixed(1)}s)`, color: '#fbbf24' };
      if (ch.rammusQTimer > 0) return { priority: 190, text: `QUẢ CẦU (${ch.rammusQTimer.toFixed(1)}s)`, color: '#fde047' };
      return null;
    },
    sfx: {
      rammusQ() { this.tone('sawtooth', 160, 420, 0.28, 0.20); this.whoosh(620, 1850, 0.30, 0.24, 2.2); },
      rammusQHit() { this.tone('sawtooth', 260, 62, 0.28, 0.32); this.tone('triangle', 540, 140, 0.22, 0.22); this.whoosh(2400, 200, 0.26, 0.30, 1.4); },
      rammusW() { this.tone('triangle', 320, 180, 0.22, 0.22); this.tone('sine', 640, 380, 0.18, 0.16); },
      rammusThorns() { this.tone('triangle', 980, 440, 0.08, 0.11); },
      rammusE() { this.tone('sawtooth', 420, 210, 0.26, 0.24); this.whoosh(1600, 420, 0.22, 0.22, 2.0); },
      rammusR() { this.whoosh(750, 2400, 0.34, 0.28, 2.0); this.tone('sawtooth', 220, 56, 0.42, 0.32); this.tone('sine', 440, 120, 0.34, 0.20); },
      rammusTremor() { this.tone('sawtooth', 140, 55, 0.22, 0.22); this.whoosh(900, 180, 0.20, 0.20, 1.4); }
    }
  });
})();
