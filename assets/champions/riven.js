(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawRivenRing(ctx, s, a) {
    ctx.strokeStyle = s.type === 'rivenW' ? `rgba(250, 204, 21, ${a})` : `rgba(74, 222, 128, ${a})`;
    ctx.fillStyle = `rgba(34, 197, 94, ${0.18 * a})`; ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 16; ctx.lineWidth = 6 * a;
    const rad = s.r * (1.06 - a * 0.25);
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;

  }

  window.registerChampion({
    id: 'riven',
    label: 'Riven',
    info: { role: 'Đấu Sĩ / Cơ Động', res: 'KHÔNG TIÊU HAO', hp: 1030, ad: 66, arm: 35, as: 0.88, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 4.0, asG: 0.030, armG: 3.7, mrG: 1.8 },
    skills: {
      P: { name: 'Kiếm Cổ Ngữ', meta: 'Nội tại | Tích tối đa 3 điểm cường hóa đánh thường', desc: 'Mỗi lần dùng kỹ năng tích 1 điểm Cổ Ngữ trong 6s (tối đa 3 điểm). Đòn đánh thường tiêu hao 1 điểm gây thêm 26%–50% SMCK thành sát thương vật lý (50% hiệu lực lên Trụ).' },
      Q: { name: 'Tam Bộ Kiếm (Q)', meta: 'Hồi: 10s | Chém 3 nhịp, Q3 nhảy vượt tường & Hất Tung', desc: 'Tái kích hoạt 3 nhịp liên tiếp, mỗi nhịp tái tạo đòn đánh thường & tích 1 điểm Nội tại. Q1 & Q2 lướt chém diện rộng; Q3 nhảy vọt (vượt tường Đại Địa Chấn!) đập kiếm gây ST lớn và Hất Tung 0.75s!' },
      W: { name: 'Kình Lực (W)', meta: 'Hồi: 7.5s | Choáng 0.75s diện rộng xung quanh', desc: 'Phóng thích sóng năng lượng Cổ Ngữ xung quanh (116 px; 142 px khi bật R) gây sát thương vật lý (tăng theo cấp + 85% SMCK) và làm Choáng 0.75s mọi kẻ địch lân cận.' },
      E: { name: 'Anh Dũng (E)', meta: 'Hồi: 7.0s | Lướt nhanh & Tạo Lá Chắn theo SMCK', desc: 'Lướt nhanh 145 px theo hướng con trỏ chuột và dựng Lá Chắn hấp thụ 85 (+9/cấp) + 80% SMCK sát thương trong 1.8s.' },
      R: { name: 'Lưỡi Kiếm Lưu Đày / Chém Gió (R)', meta: 'Hồi: 30s | +20% SMCK & Tầm đánh; R2 Chém Gió kết liễu', desc: 'R1 (12s): Rèn lại đại kiếm nhận +20% SMCK, +28 tầm đánh và mở rộng phạm vi Q/W. R2 (Chém Gió): Tái kích hoạt sau 0.35s phóng 3 luồng gió tầm xa (440 px) gây ST vật lý tăng tới 2.6x theo máu đã mất!' }
    },
    portraitBg: '#0f3d26',
    drawPortrait(c) {
      c.fillStyle = '#15803d'; c.beginPath(); c.moveTo(16, 66); c.quadraticCurveTo(48, 56, 80, 66); c.lineTo(82, 96); c.lineTo(14, 96); c.closePath(); c.fill();
      c.fillStyle = '#475569'; c.beginPath(); c.arc(24, 72, 18, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d97706'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#f2ceb6'; c.beginPath(); c.ellipse(48, 49, 15.5, 19.5, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#64748b'; c.lineWidth = 2; c.beginPath(); c.moveTo(35, 52); c.lineTo(42, 57); c.stroke();
      c.fillStyle = '#22c55e'; c.beginPath(); c.arc(41, 47, 2.4, 0, Math.PI * 2); c.arc(56, 47, 2.4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#334155'; c.lineWidth = 2; c.beginPath(); c.moveTo(36, 43); c.lineTo(44, 44); c.moveTo(60, 43); c.lineTo(52, 44); c.stroke();
      c.fillStyle = '#f1f5f9';
      c.beginPath(); c.moveTo(20, 50); c.quadraticCurveTo(22, 14, 52, 16); c.quadraticCurveTo(78, 18, 76, 52); c.lineTo(66, 38); c.lineTo(52, 32); c.lineTo(36, 38); c.closePath(); c.fill();
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.moveTo(38, 22); c.lineTo(54, 14); c.lineTo(58, 28); c.closePath(); c.fill();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#0c3322';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.beginPath(); c.moveTo(24, 8); c.lineTo(36, 20); c.lineTo(24, 40); c.lineTo(12, 20); c.closePath(); c.stroke(); c.fillStyle = '#bbf7d0'; c.beginPath(); c.arc(24, 22, 4.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#0d3822';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(16 + k * 9, 38 - k * 8, 12, -1.2, 0.6); c.stroke(); }
      } else if (slot === 'W') {
        c.fillStyle = '#1a3610';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; c.fillRect(26 + Math.cos(a) * 9, 26 + Math.sin(a) * 9, 4, 4); } c.beginPath(); c.arc(28, 28, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#0c332b';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(34, 197, 94, 0.35)'; c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.beginPath(); c.moveTo(16, 14); c.lineTo(40, 14); c.lineTo(36, 34); c.lineTo(28, 44); c.lineTo(20, 34); c.closePath(); c.fill(); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#0a2e1c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 4; c.beginPath(); c.moveTo(10, 44); c.lineTo(44, 10); c.stroke(); c.strokeStyle = '#bbf7d0'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 16, -1.2, 0.6); c.stroke(); c.beginPath(); c.arc(28, 28, 22, -1.0, 0.4); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 20 * shScale, 10 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (ch.rivenRTimer > 0) {
        const t = performance.now() * 0.012;
        c.strokeStyle = 'rgba(74, 222, 128, 0.85)'; c.lineWidth = 2.8; c.shadowColor = '#22c55e'; c.shadowBlur = 12;
        c.beginPath(); c.ellipse(0, 2, 33, 14, 0, t, t + Math.PI * 1.35); c.stroke();
        c.shadowBlur = 0;
      }
      if (ch.rivenPStacks > 0) {
        const t = performance.now() * 0.008;
        c.fillStyle = '#4ade80'; c.shadowColor = '#22c55e'; c.shadowBlur = 8;
        for (let i = 0; i < ch.rivenPStacks; i++) {
          const a = t + (i * Math.PI * 2) / ch.rivenPStacks;
          c.beginPath(); c.arc(Math.cos(a) * 24, -18 + Math.sin(a) * 9, 3.2, 0, Math.PI * 2); c.fill();
        }
        c.shadowBlur = 0;
      }

      let qJumpZ = 0;
      if (ch.rivenQDash) {
        const qp = clamp(ch.rivenQDash.t / ch.rivenQDash.dur, 0, 1);
        qJumpZ = Math.sin(qp * Math.PI) * (ch.rivenQDash.step === 3 ? 42 : 16);
      }
      c.translate(0, -ch.airborneZ - qJumpZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.3;
      c.scale(flip * sc, sc);

      const wave = Math.sin(performance.now() * 0.01) * 5;
      c.fillStyle = '#15803d';
      c.beginPath(); c.moveTo(-4, -36 + bob); c.quadraticCurveTo(-22, -32 + wave * 0.6, -32, -14 + wave);
      c.quadraticCurveTo(-18, -12 + wave * 0.4, -9, -20 + bob); c.closePath(); c.fill();

      const stride = Math.sin(ch.walkCycle) * 7.5;
      c.fillStyle = '#334155';
      c.beginPath(); c.ellipse(-5 - stride * 0.4, -2, 6.5, 11.5, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(6 + stride * 0.4, -1, 6.5, 11.5, -0.2, 0, Math.PI * 2); c.fill();

      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#475569';
      c.beginPath(); c.roundRect(-10, -32 + bob, 20, 22, 5); c.fill();
      c.fillStyle = '#64748b'; c.beginPath(); c.arc(-9, -31 + bob, 7.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d97706'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#92400e'; c.fillRect(-10, -15 + bob, 20, 4);

      c.fillStyle = '#f2ceb6'; c.beginPath(); c.arc(1, -40 + bob, 8.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f1f5f9';
      c.beginPath(); c.arc(0, -43 + bob, 9.6, Math.PI * 0.8, Math.PI * 2.1); c.fill();
      c.beginPath(); c.moveTo(-8, -46 + bob); c.lineTo(-15, -36 + bob); c.lineTo(-5, -38 + bob); c.closePath(); c.fill();
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(2, -49 + bob); c.lineTo(11, -42 + bob); c.lineTo(3, -43 + bob); c.closePath(); c.fill();

      // Runic Broadsword
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.55 * ch.aaSwingDir : 0;
      const isUlted = ch.rivenRTimer > 0;
      c.save(); c.translate(9, -22 + bob); c.rotate(-0.45 + swing);
      c.fillStyle = '#78350f'; c.fillRect(-5, -2.5, 8, 5);
      if (isUlted) {
        c.shadowColor = '#22c55e'; c.shadowBlur = 14;
        c.fillStyle = '#bbf7d0';
        c.beginPath(); c.moveTo(3, -5); c.lineTo(44, -8); c.lineTo(52, 0); c.lineTo(44, 8); c.lineTo(3, 5); c.closePath(); c.fill();
        c.strokeStyle = '#22c55e'; c.lineWidth = 2; c.stroke();
      } else {
        c.shadowColor = '#4ade80'; c.shadowBlur = 6;
        c.fillStyle = '#94a3b8';
        c.beginPath(); c.moveTo(3, -4); c.lineTo(26, -6); c.lineTo(30, -2); c.lineTo(24, 2); c.lineTo(29, 5); c.lineTo(3, 4); c.closePath(); c.fill();
        c.fillStyle = '#22c55e'; c.fillRect(6, -1.5, 15, 3);
      }
      c.shadowBlur = 0; c.restore();
      c.restore();
    },
    projectiles: {
      rivenWindSlash(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(74, 222, 128, 0.32)';
        ctx.beginPath(); ctx.arc(-5, 0, 28, -1.25, 1.25); ctx.quadraticCurveTo(8, 0, -5, -26); ctx.fill();
        ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(-6, 0, 27, -1.22, 1.22); ctx.stroke();
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(-13, 0, 20, -1.0, 1.0); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    projectileYOffset: { rivenWindSlash: 60 },
    slashFx: {
      rivenSlash(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(74,222,128,${a})` : `rgba(167,243,208,${a})`, s.crit ? 6.5 : 4.5, 44 * (s.rMult || 1));
      },
      rivenQSlam(ctx, s, a, api) {
        drawRivenRing(ctx, s, a);
      },
      rivenW(ctx, s, a, api) {
        drawRivenRing(ctx, s, a);
      },
      rivenR1(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(74, 222, 128, ${a})`; ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 22; ctx.lineWidth = 10 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y - 12, s.r * (1.1 - a * 0.45), 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.rivenRTimer > 0 ? { priority: 210, text: `LƯỠI KIẾM (${ch.rivenRTimer.toFixed(1)}s)`, color: '#4ade80' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: clamp(ch.rivenPStacks / 3, 0, 1), color: '#4ade80' };
    },
    sfx: {
      rivenQ(step) { this.whoosh(step === 3 ? 1900 : 2400, step === 3 ? 220 : 480, step === 3 ? 0.26 : 0.16, step === 3 ? 0.30 : 0.22, 2.0); this.tone('triangle', step === 3 ? 520 : 960, step === 3 ? 110 : 280, step === 3 ? 0.22 : 0.11, 0.16); },
      rivenW() { this.tone('sawtooth', 480, 110, 0.22, 0.24); this.tone('sine', 1240, 520, 0.18, 0.18); this.whoosh(2200, 320, 0.20, 0.26, 2.2); },
      rivenE() { this.whoosh(1800, 580, 0.16, 0.20, 2.8); this.tone('sine', 460, 920, 0.14, 0.14); },
      rivenR1() { this.tone('sawtooth', 220, 640, 0.42, 0.22); this.tone('sine', 540, 1320, 0.38, 0.18); this.whoosh(800, 2800, 0.44, 0.30, 2.0); },
      rivenR2() { this.whoosh(2800, 320, 0.34, 0.32, 2.4); this.tone('sawtooth', 880, 210, 0.28, 0.20); }
    }
  });
})();
