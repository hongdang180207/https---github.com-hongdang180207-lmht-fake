(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'olaf',
    label: 'Olaf',
    info: { role: 'Đấu Sĩ / Càn Lướt', res: 'ĐIÊN CUỒNG', hp: 1080, ad: 64, arm: 34, as: 0.78, spells: ['flash', 'barrier'] },
    growth: { hpG: 95, adG: 4.2, asG: 0.028, armG: 3.8, mrG: 2.0 },
    skills: {
      P: { name: 'Điên Cuồng', meta: 'Nội tại | Càng thấp máu càng mạnh', desc: 'Máu càng thấp, Olaf nhận tối đa +58% Tốc Độ Đánh và +14% Hút Máu (đạt đỉnh khi dưới 30% máu).' },
      Q: { name: 'Phóng Rìu (Q)', meta: 'Hồi: 7.0s | Xuyên qua cả lính & tướng', desc: 'Ném rìu băng xuyên qua lính và tướng gây sát thương (tăng theo cấp + 45% SMCK), Làm Chậm 30% và giảm 18% Giáp. Đi tới nhặt rìu giảm ngay 4.5s hồi chiêu!' },
      W: { name: 'Nổi Khùng (W)', meta: 'Hồi: 13s | Đẩy trụ cực nhanh', desc: 'Tăng +38% Tốc Độ Đánh trong 4s, tạo Lá Chắn (tăng theo cấp + 15% Máu đã mất) trong 2.5s và tái tạo đòn đánh thường.' },
      E: { name: 'Bổ Củi (E)', meta: 'Hồi: 8.5s | Hạ gục lính hoàn trả máu tiêu hao', desc: 'Bổ rìu sấm sét gây Sát Thương Chuẩn (tăng theo cấp + 30% SMCK) lên tướng hoặc lính địch. Hạ gục mục tiêu sẽ không bị mất máu bản thân; đánh thường giảm 0.85s hồi chiêu.' },
      R: { name: 'Tận Thế Ragnarok (R)', meta: 'Hồi: 34s | Miễn nhiễm khống chế', desc: 'Nội tại: +8 Giáp & Kháng phép. Kích hoạt: Giải và Miễn Nhiễm Khống Chế 3.2s, nhận SMCK tăng theo cấp và +28% Tốc chạy lao tới tướng địch.' }
    },
    portraitBg: '#6e2c1e',
    drawPortrait(c) {
      c.fillStyle = '#7c3c1e'; c.beginPath(); c.arc(48, 88, 32, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#d99e75'; c.beginPath(); c.ellipse(48, 48, 18, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e06c1b'; c.beginPath(); c.moveTo(31, 50); c.lineTo(65, 50); c.lineTo(57, 74); c.lineTo(48, 78); c.lineTo(39, 74); c.closePath(); c.fill();
      c.fillStyle = '#64748b'; c.beginPath(); c.arc(48, 39, 19, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#94a3b8'; c.fillRect(29, 36, 38, 6); c.fillRect(45, 36, 6, 14);
      c.strokeStyle = '#f3e8d2'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(30, 35); c.quadraticCurveTo(16, 28, 22, 12); c.stroke();
      c.beginPath(); c.moveTo(66, 35); c.quadraticCurveTo(80, 28, 74, 12); c.stroke();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#421610';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb923c'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 34); c.lineTo(24, 12); c.lineTo(36, 34); c.closePath(); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#102e42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#bae6fd'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 42); c.lineTo(38, 16); c.stroke(); c.fillStyle = '#7dd3fc'; c.beginPath(); c.arc(36, 18, 13, -0.7, 1.5); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#3d1c10';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb923c'; c.lineWidth = 4; c.beginPath(); c.arc(w/2, h/2, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.fillRect(24, 16, 8, 24); c.fillRect(16, 24, 24, 8);
      } else if (slot === 'E') {
        c.fillStyle = '#241e42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 8); c.lineTo(18, 28); c.lineTo(30, 28); c.lineTo(22, 48); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#4a120c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ff5733'; c.lineWidth = 4; c.beginPath(); c.arc(28, 30, 14, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#fde047'; c.beginPath(); c.moveTo(14, 22); c.lineTo(10, 10); c.moveTo(42, 22); c.lineTo(46, 10); c.stroke();
      }
    },
    getScale: ch => (ch.rBuffTimer > 0 ? 1.12 : 1.0),
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1);
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 7, 25 * shScale, 12 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.rBuffTimer > 0) {
        const pulse = 36 + Math.sin(performance.now() * 0.015) * 4;
        const rg = c.createRadialGradient(0, -18, 6, 0, -18, pulse + 10);
        rg.addColorStop(0, 'rgba(255, 80, 30, 0.5)'); rg.addColorStop(1, 'rgba(255, 40, 10, 0)');
        c.fillStyle = rg; c.beginPath(); c.arc(0, -18 - ch.airborneZ, pulse + 10, 0, Math.PI * 2); c.fill();
      }
      if (ch.shield > 0) {
        c.strokeStyle = 'rgba(253, 224, 71, 0.88)'; c.fillStyle = 'rgba(253, 224, 71, 0.14)'; c.lineWidth = 2.4;
        c.beginPath(); c.arc(0, -18 - ch.airborneZ, 35, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.translate(0, -ch.airborneZ);
      const scaleR = api.getChampScale(ch), flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 2.8;
      c.scale(flip * scaleR, scaleR);
      const stride = Math.sin(ch.walkCycle) * 7;
      c.fillStyle = '#8b451d'; c.fillRect(-11 - stride * 0.4, -10, 10, 14); c.fillRect(2 + stride * 0.4, -10, 10, 14);
      c.fillStyle = '#d4c3a3'; c.fillRect(-12 - stride * 0.4, 0, 12, 5); c.fillRect(1 + stride * 0.4, 0, 12, 5);
      c.fillStyle = '#3d2515'; c.fillRect(-11 - stride * 0.4, 4, 11, 6); c.fillRect(2 + stride * 0.4, 4, 11, 6);
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#d59b73'; c.beginPath(); c.roundRect(-16, -35 + bob, 32, 26, 8); c.fill();
      c.fillStyle = '#5c3a21'; c.fillRect(-15, -16 + bob, 30, 8); c.fillStyle = '#94a3b8'; c.fillRect(-5, -15 + bob, 10, 6);
      c.fillStyle = '#b9a384'; c.beginPath(); c.ellipse(-15, -30 + bob, 8, 6, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(15, -30 + bob, 8, 6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d59b73'; c.beginPath(); c.arc(0, -42 + bob, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d96b1f'; c.beginPath(); c.moveTo(-9, -39 + bob); c.lineTo(9, -39 + bob); c.lineTo(6, -26 + bob); c.lineTo(0, -23 + bob); c.lineTo(-6, -26 + bob); c.closePath(); c.fill();
      c.fillStyle = '#64748b'; c.beginPath(); c.arc(0, -45 + bob, 11, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#94a3b8'; c.fillRect(-11, -46 + bob, 22, 4); c.fillRect(-2, -46 + bob, 4, 9);
      c.strokeStyle = '#efe7d2'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-10, -47 + bob); c.quadraticCurveTo(-18, -52 + bob, -15, -62 + bob); c.stroke();
      c.beginPath(); c.moveTo(10, -47 + bob); c.quadraticCurveTo(18, -52 + bob, 15, -62 + bob); c.stroke();
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.45 * ch.aaSwingDir : 0;
      function drawFrostAxe(ax, ay, rot) {
        c.save(); c.translate(ax, ay); c.rotate(rot);
        c.strokeStyle = '#4a2e19'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -22); c.stroke();
        c.fillStyle = ch.rBuffTimer > 0 ? '#fca5a5' : '#93c5fd';
        c.shadowColor = ch.rBuffTimer > 0 ? '#ef4444' : '#38bdf8'; c.shadowBlur = 8;
        c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(14, -24, 16, -12); c.quadraticCurveTo(13, -4, 0, -9); c.closePath(); c.fill();
        c.shadowBlur = 0; c.restore();
      }
      drawFrostAxe(18, -18 + bob, 0.6 + swing);
      if (!ch.axeOut) drawFrostAxe(-18, -18 + bob, -0.7 - swing * 0.8);
      c.restore();
    },
    groundFx: [
      {
        order: 230,
        draw(ctx, api) {
        for (const a of api.state.axesOnGround) {
          ctx.save(); ctx.translate(a.x, a.y);
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 4, 24, 12, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.rotate(-0.4); ctx.strokeStyle = '#5a3820'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -18); ctx.stroke();
          ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(13, -18); ctx.lineTo(11, -5); ctx.lineTo(0, -7); ctx.fill();
          ctx.restore();
        }
        }
      }
    ],
    projectiles: {
      axe(ctx, p, api) {
        ctx.rotate(p.spin); ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 12;
        ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke();
        ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.arc(10, -4, 11, -0.8, 1.4); ctx.fill(); ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      axeSlash(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(186,230,253,${a})`, s.crit ? 6.5 : 4.5, 44);
      },
      thunder(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(s.x - 10, s.y - 150); ctx.lineTo(s.x + 12, s.y - 95); ctx.lineTo(s.x - 8, s.y - 48); ctx.lineTo(s.x, s.y - 10); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.rBuffTimer > 0 ? { priority: 220, text: 'MIỄN NHIỄM KHỐNG CHẾ', color: '#ff6b4a' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: clamp((1 - hpPct) / 0.7, 0, 1), color: '#f97316' };
    },
    sfx: {
      axeThrow() { this.whoosh(750, 380, 0.25, 0.22, 2.8); this.tone('sawtooth', 260, 140, 0.16, 0.1); },
      axeHit() { this.tone('triangle', 170, 55, 0.18, 0.28); this.whoosh(900, 200, 0.12, 0.22, 1.6); },
      axePickup() { this.tone('sine', 640, 1180, 0.12, 0.16); },
      ragnarok() { this.tone('sawtooth', 140, 290, 0.52, 0.24); this.tone('square', 95, 65, 0.55, 0.16); this.whoosh(500, 1800, 0.45, 0.26, 1.8); }
    }
  });
})();
