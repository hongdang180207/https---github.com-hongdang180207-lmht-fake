(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'vayne',
    label: 'Vayne',
    info: { role: 'Xạ Thủ / Sát Thủ', res: 'NĂNG LƯỢNG', hp: 910, ad: 63, arm: 27, as: 0.88, spells: ['flash', 'heal'] },
    growth: { hpG: 79, adG: 3.7, asG: 0.034, armG: 3.3, mrG: 1.6 },
    skills: {
      P: { name: 'Thợ Săn Bóng Đêm', meta: 'Nội tại | +14% Tốc chạy khi truy đuổi (+30% khi bật R)', desc: 'Khi di chuyển về phía tướng địch trong tầm 560 px, Vayne nhận +14% Tốc Độ Di Chuyển (tăng lên +30% trong thời gian Giờ Khắc Cuối Cùng).' },
      Q: { name: 'Nhào Lộn (Q)', meta: 'Hồi: 4.2s (2.4s khi R) | 30 NL | Tái tạo AA & Tàng Hình khi R', desc: 'Lộn nhanh 115 px, tái tạo đòn đánh thường và cường hóa phát bắn kế tiếp trong 5s gây thêm +75% SMCK (+50% lên Trụ). Khi bật R, Nhào Lộn giúp Tàng Hình trong 1.0s (tới khi tấn công hoặc dùng E)!' },
      W: { name: 'Mũi Tên Bạc (W)', meta: 'Nội tại kỹ năng | Đòn thứ 3 gây ST Chuẩn theo Máu tối đa', desc: 'Mỗi đòn đánh hoặc Kết Án (E) thứ 3 liên tiếp lên cùng mục tiêu (tướng hoặc lính) kích nổ gây Sát Thương Chuẩn bằng 8.5% Máu tối đa + 50 (tăng theo cấp, tối đa 200 lên lính). Đổi mục tiêu làm mới cộng dồn.' },
      E: { name: 'Kết Án (E)', meta: 'Hồi: 13s | 70 NL | Đẩy lùi & Choáng 1.5s khi đập tường', desc: 'Bắn mũi tên nặng (tầm 255) gây sát thương vật lý (tăng theo cấp + 50% SMCK), tích 1 điểm Mũi Tên Bạc và đẩy lùi mục tiêu 195 px. Nếu va phải tường, chướng ngại vật, Trụ, Cột Băng hay Đại Địa Chấn sẽ chịu thêm ST lớn và bị Choáng 1.5s!' },
      R: { name: 'Giờ Khắc Cuối Cùng (R)', meta: 'Hồi: 32s | 80 NL | +SMCK, Tàng Hình khi Q & +30% Tốc truy đuổi', desc: 'Trong 8s nhận thêm 25 (+2.5/cấp) SMCK, tăng tốc Nội tại lên +30%, giảm hồi chiêu Q còn 2.4s và Nhào Lộn (Q) giúp Tàng Hình 1.0s! Hạ gục tướng địch kéo dài thời gian thêm 4s (tối đa 12s).' }
    },
    portraitBg: '#3b072e',
    drawPortrait(c) {
      c.fillStyle = '#581c3a'; c.beginPath(); c.ellipse(48, 60, 36, 36, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1e1b33'; c.beginPath(); c.arc(48, 88, 30, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#9f1239'; c.beginPath(); c.moveTo(22, 64); c.lineTo(36, 76); c.lineTo(36, 92); c.lineTo(18, 86); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(74, 64); c.lineTo(60, 76); c.lineTo(60, 92); c.lineTo(78, 86); c.closePath(); c.fill();
      c.fillStyle = '#f0cbb4'; c.beginPath(); c.ellipse(48, 49, 15.5, 19.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#111827'; c.beginPath(); c.arc(48, 36, 18, Math.PI * 0.85, Math.PI * 2.15); c.fill();
      c.beginPath(); c.moveTo(28, 34); c.quadraticCurveTo(10, 42, 16, 68); c.lineTo(28, 56); c.closePath(); c.fill();
      c.fillStyle = '#1e293b'; c.fillRect(28, 41, 40, 9);
      c.fillStyle = '#f43f5e'; c.shadowColor = '#f43f5e'; c.shadowBlur = 8;
      c.beginPath(); c.arc(38, 45.5, 5, 0, Math.PI * 2); c.arc(58, 45.5, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff1f2'; c.beginPath(); c.arc(36.5, 44, 1.6, 0, Math.PI * 2); c.arc(56.5, 44, 1.6, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = '#9f1239'; c.lineWidth = 2; c.beginPath(); c.moveTo(43, 60); c.lineTo(54, 59); c.stroke();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#360a24';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(16, 23, 5.5, 0, Math.PI * 2); c.arc(32, 23, 5.5, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(10, 36); c.lineTo(24, 29); c.lineTo(38, 36); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#290e42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#c084fc'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 34, 16, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.strokeStyle = '#f8fafc'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 38); c.lineTo(44, 12); c.stroke(); c.fillStyle = '#f43f5e'; c.beginPath(); c.moveTo(47, 9); c.lineTo(34, 13); c.lineTo(42, 21); c.closePath(); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#1e1b38';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.8; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#f43f5e'; c.beginPath(); c.arc(28, 28, 11, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(28, 28, 4.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#3d0b1a';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#94a3b8'; c.fillRect(36, 10, 9, 36); c.strokeStyle = '#f43f5e'; c.lineWidth = 4; c.beginPath(); c.moveTo(9, 28); c.lineTo(34, 28); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(36, 28); c.lineTo(26, 21); c.lineTo(26, 35); c.closePath(); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#2e071c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#c084fc'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 17, 0.3, Math.PI - 0.3); c.stroke(); c.strokeStyle = '#f43f5e'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(12, 42); c.lineTo(44, 14); c.stroke(); c.fillStyle = '#fff1f2'; c.beginPath(); c.arc(28, 28, 5, 0, Math.PI * 2); c.fill();
      }
    },
    draw(c, ch, api) {
      const isStealthed = ch.vayneStealthTimer > 0;
      if (isStealthed && ch === api.getEnemy()) return;
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 19 * shScale, 9.5 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (isStealthed) c.globalAlpha = 0.42 + Math.sin(performance.now() * 0.015) * 0.08;
      if (ch.vayneRTimer > 0) {
        const t = performance.now() * 0.012;
        c.strokeStyle = 'rgba(192, 132, 252, 0.82)'; c.lineWidth = 2.6; c.shadowColor = '#a855f7'; c.shadowBlur = 12;
        c.beginPath(); c.ellipse(0, 2, 32, 14, 0, t, t + Math.PI * 1.3); c.stroke();
        c.strokeStyle = 'rgba(244, 63, 94, 0.85)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, -14, 27, 11, 0, -t * 1.2, -t * 1.2 + Math.PI * 1.2); c.stroke();
        c.shadowBlur = 0;
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.2;
      c.scale(flip * sc, sc);
      if (ch.vayneQDash) {
        const p = clamp(ch.vayneQDash.t / ch.vayneQDash.dur, 0, 1);
        c.translate(0, -Math.sin(p * Math.PI) * 10);
        c.rotate(p * Math.PI * 2 * 0.35);
      }

      const wave = Math.sin(performance.now() * 0.01) * 5;
      c.fillStyle = '#581c3a';
      c.beginPath(); c.moveTo(-4, -38 + bob); c.quadraticCurveTo(-24, -38 + wave * 0.5, -36, -15 + wave);
      c.quadraticCurveTo(-22, -10 + wave * 0.4, -10, -18 + bob); c.closePath(); c.fill();
      c.strokeStyle = '#9f1239'; c.lineWidth = 1.4; c.stroke();

      const stride = Math.sin(ch.walkCycle) * 7.5;
      c.fillStyle = '#181826';
      c.beginPath(); c.ellipse(-5 - stride * 0.4, -2, 6, 11.5, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(6 + stride * 0.4, -1, 6, 11.5, -0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2e1f33'; c.fillRect(-9 - stride * 0.4, 3, 8, 6); c.fillRect(2 + stride * 0.4, 4, 8, 6);

      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#1e1b33';
      c.beginPath(); c.roundRect(-10, -33 + bob, 20, 24, 5); c.fill();
      c.fillStyle = '#9f1239'; c.fillRect(-10, -19 + bob, 20, 4);
      c.fillStyle = '#cbd5e1'; c.fillRect(-3, -19 + bob, 6, 4);
      c.fillStyle = '#f1cbb5'; c.beginPath(); c.arc(1, -41 + bob, 8.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#111827'; c.beginPath(); c.arc(0, -44 + bob, 9.5, Math.PI * 0.85, Math.PI * 2.15); c.fill();
      c.beginPath(); c.moveTo(-7, -46 + bob); c.quadraticCurveTo(-20, -44 + bob, -23, -30 + wave * 0.4); c.lineTo(-12, -33 + bob); c.closePath(); c.fill();

      // Red night-hunter lenses
      c.fillStyle = '#1e293b'; c.fillRect(-1, -44 + bob, 11, 5);
      c.fillStyle = '#f43f5e'; c.shadowColor = '#f43f5e'; c.shadowBlur = 6;
      c.beginPath(); c.arc(3, -41.5 + bob, 2.3, 0, Math.PI * 2); c.arc(8.5, -41.5 + bob, 2.1, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;

      // Wrist crossbow + Ultimate back great crossbow
      const kick = ch.aaAnim > 0 ? -Math.sin((ch.aaAnim / 0.22) * Math.PI) * 0.28 : 0;
      c.save(); c.translate(10, -23 + bob); c.rotate(kick);
      c.fillStyle = '#475569'; c.fillRect(0, -2.5, 16, 5);
      c.strokeStyle = ch.vayneQEmpowered > 0 ? '#c084fc' : '#e2e8f0'; c.lineWidth = 2.4;
      if (ch.vayneQEmpowered > 0) { c.shadowColor = '#c084fc'; c.shadowBlur = 10; }
      c.beginPath(); c.moveTo(10, -11); c.quadraticCurveTo(18, 0, 10, 11); c.stroke();
      c.fillStyle = ch.vayneRTimer > 0 ? '#f43f5e' : '#e2e8f0';
      c.beginPath(); c.moveTo(20, 0); c.lineTo(13, -3); c.lineTo(13, 3); c.closePath(); c.fill();
      c.shadowBlur = 0; c.restore();

      if (ch.vayneRTimer > 0) {
        c.strokeStyle = '#94a3b8'; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(-12, -34 + bob); c.lineTo(8, -14 + bob); c.stroke();
        c.beginPath(); c.moveTo(-14, -40 + bob); c.quadraticCurveTo(-2, -32 + bob, -10, -20 + bob); c.stroke();
      }
      c.restore();
    },
    championRings: [
      {
        order: 170,
        draw(c, ch, opp, api) {
        if (ch.silverStacks > 0 && ch.silverTimer > 0 && ch.silverOwner) {
          const t = performance.now() * 0.009;
          c.strokeStyle = 'rgba(226, 232, 240, 0.9)'; c.lineWidth = 2.4;
          c.beginPath(); c.ellipse(0, 5, 31, 15, 0, t, t + Math.PI * 1.65); c.stroke();
          if (ch.silverStacks >= 2) {
            c.strokeStyle = 'rgba(244, 63, 94, 0.95)'; c.lineWidth = 2.8;
            c.beginPath(); c.ellipse(0, 5, 35, 17, 0, -t * 1.2, -t * 1.2 + Math.PI * 1.7); c.stroke();
          }
        }
        }
      }
    ],
    drawMinionMarks(c, m, api) {
      if (m.silverStacks > 0 && m.silverTimer > 0 && m.silverOwner) {
        c.strokeStyle = m.silverStacks >= 2 ? 'rgba(244, 63, 94, 0.92)' : 'rgba(226, 232, 240, 0.85)';
        c.lineWidth = m.silverStacks >= 2 ? 2.4 : 1.8;
        c.beginPath(); c.ellipse(0, 3, 17, 8.5, 0, 0, Math.PI * 2); c.stroke();
        if (m.silverStacks >= 2) {
          c.strokeStyle = 'rgba(253, 224, 71, 0.92)'; c.lineWidth = 1.6;
          c.beginPath(); c.ellipse(0, 3, 21, 10.5, 0, 0, Math.PI * 2); c.stroke();
        }
      }
    },
    projectiles: {
      vayneAuto(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.qEmp ? '#c084fc' : '#f43f5e'; ctx.shadowBlur = p.qEmp ? 12 : 7;
        ctx.strokeStyle = p.qEmp ? '#e9d5ff' : '#cbd5e1'; ctx.lineWidth = p.qEmp ? 4 : 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.fillStyle = p.qEmp ? '#c084fc' : '#f43f5e';
        ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(6, -3.5); ctx.lineTo(6, 3.5); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      },
      vayneE(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 14;
        ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(14, 0); ctx.stroke();
        ctx.fillStyle = '#fff1f2';
        ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(7, -5); ctx.lineTo(7, 5); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      vayneSilverPop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`; ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 16; ctx.lineWidth = 6 * a;
        const rad = 14 + (1 - a) * 32;
        ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(248, 250, 252, ${a})`; ctx.lineWidth = 3 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, rad * 0.65, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      },
      vayneWallSlam(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 18; ctx.lineWidth = 8 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, 20 + (1 - a) * 38, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`; ctx.lineWidth = 3.5;
        for (let k = 0; k < 5; k++) {
          const ang = (k * Math.PI * 2) / 5;
          ctx.beginPath(); ctx.moveTo(s.x + Math.cos(ang) * 8, s.y + Math.sin(ang) * 8); ctx.lineTo(s.x + Math.cos(ang) * 36, s.y + Math.sin(ang) * 36); ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.vayneStealthTimer > 0) return { priority: 140, text: `TÀNG HÌNH (${ch.vayneStealthTimer.toFixed(1)}s)`, color: '#c084fc' };
      if (ch.vayneRTimer > 0) return { priority: 200, text: `GIỜ KHẮC (${ch.vayneRTimer.toFixed(1)}s)`, color: '#f43f5e' };
      return null;
    },
    sfx: {
      vayneAuto() { this.whoosh(3000, 1200, 0.08, 0.14, 3.4); this.tone('triangle', 1200, 620, 0.07, 0.11); },
      vayneTumble() { this.whoosh(1600, 520, 0.14, 0.22, 2.8); this.tone('sine', 420, 880, 0.10, 0.12); },
      vayneSilverProc() { this.tone('sine', 1240, 2180, 0.16, 0.22); this.tone('triangle', 680, 320, 0.14, 0.16); this.whoosh(2800, 760, 0.18, 0.24, 3.0); },
      vayneCondemn() { this.tone('sawtooth', 420, 160, 0.16, 0.20); this.whoosh(2400, 640, 0.18, 0.26, 2.4); },
      vayneWallStun() { this.tone('sawtooth', 240, 58, 0.28, 0.30); this.tone('sine', 1320, 420, 0.18, 0.18); this.whoosh(1800, 220, 0.24, 0.28, 1.5); },
      vayneUlt() { this.tone('sawtooth', 180, 460, 0.42, 0.20); this.tone('sine', 520, 1080, 0.38, 0.18); this.whoosh(900, 2400, 0.44, 0.28, 2.2); }
    }
  });
})();
