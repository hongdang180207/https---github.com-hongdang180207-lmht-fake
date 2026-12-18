(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'blitzcrank',
    label: 'Blitzcrank',
    info: { role: 'Đỡ Đòn / Khống Chế', res: 'NĂNG LƯỢNG', hp: 1090, ad: 64, arm: 41, as: 0.72, spells: ['flash', 'ignite'] },
    growth: { hpG: 98, adG: 3.5, asG: 0.020, armG: 4.7, mrG: 2.0 },
    skills: {
      P: { name: 'Lá Chắn Năng Lượng (Nội tại)', meta: 'Hồi: 35s | Dưới 30% máu tạo Lá Chắn bằng 35% NL tối đa', desc: 'Khi máu tụt xuống dưới 30% (còn sống), Blitzcrank tự động kích hoạt Lá Chắn hấp thụ sát thương bằng 35% Năng lượng tối đa trong 6s.' },
      Q: { name: 'Bàn Tay Hỏa Tiễn (Q)', meta: 'Hồi: 12s | 85 NL | Tầm: 475 px | Bắn tay kéo thẳng địch về trước mặt', desc: 'Phóng bàn tay phải ra phía trước (475 px) gây ST phép, làm choáng thoáng qua và kéo thẳng kẻ địch đầu tiên trúng chiêu về ngay trước mặt Blitzcrank!' },
      W: { name: 'Tăng Tốc (W)', meta: 'Hồi: 11s | 60 NL | +45% TĐĐ & +48% Tốc chạy 4s (sau bị chậm nhẹ)', desc: 'Quá tải động cơ trong 4s tăng +45% Tốc độ đánh và tới +48% Tốc độ di chuyển giảm dần. Khi kết thúc, Blitzcrank bị làm chậm 28% trong 1.5s.' },
      E: { name: 'Đấm Móc (E)', meta: 'Hồi: 5.5s | 25 NL | Tái tạo AA, 1.95x SMCK & Hất Tung 1.0s', desc: 'Tái tạo đòn đánh thường và tích điện nắm đấm (5s): đòn đánh kế tiếp gây 1.95x SMCK sát thương vật lý (1.4x lên Trụ) và Hất Tung mục tiêu lên không 1.0s!' },
      R: { name: 'Trường Điện Từ (R)', meta: 'Hồi: 22s | 85 NL | Phá sạch Lá Chắn, ST phép & Câm Lặng 0.85s', desc: 'Nội tại: Đòn đánh thường đánh dấu kẻ địch bị sét giật ST phép sau 1s khi R sẵn sàng. Kích hoạt (215 px): PHÁ HỦY TOÀN BỘ LÁ CHẮN kẻ địch xung quanh, gây ST phép lớn và Câm Lặng 0.85s!' }
    },
    portraitBg: '#664a0a',
    drawPortrait(c) {
      c.fillStyle = '#452b06'; c.beginPath(); c.ellipse(48, 56, 36, 38, 0, 0, Math.PI * 2); c.fill();
      // Brass chassis & bolts
      c.fillStyle = '#d97706'; c.beginPath(); c.arc(48, 86, 34, Math.PI, Math.PI * 2); c.fill();
      c.strokeStyle = '#fde047'; c.lineWidth = 2.6; c.stroke();
      c.fillStyle = '#eab308'; c.beginPath(); c.roundRect(24, 22, 48, 46, 18); c.fill(); c.stroke();
      // Dark eye visor with glowing cyan optics
      c.fillStyle = '#0f172a'; c.beginPath(); c.roundRect(29, 38, 38, 14, 5); c.fill();
      c.fillStyle = '#7ef9ff'; c.shadowColor = '#38bdf8'; c.shadowBlur = 12;
      c.beginPath(); c.arc(39, 45, 4.5, 0, Math.PI * 2); c.arc(57, 45, 4.5, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      c.fillStyle = '#94a3b8'; c.beginPath(); c.arc(48, 22, 6, 0, Math.PI * 2); c.fill();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#3d2d07';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.arc(24, 24, 14, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#7ef9ff'; c.beginPath(); c.arc(24, 24, 6, 0, Math.PI * 2); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#3d2d07';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#94a3b8'; c.lineWidth = 3; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(10, 44); c.lineTo(32, 22); c.stroke(); c.setLineDash([]); c.fillStyle = '#eab308'; c.beginPath(); c.roundRect(28, 12, 16, 16, 4); c.fill(); c.fillStyle = '#7ef9ff'; c.fillRect(42, 15, 5, 10);
      } else if (slot === 'W') {
        c.fillStyle = '#3d2a06';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 8); c.lineTo(18, 28); c.lineTo(30, 28); c.lineTo(22, 48); c.stroke(); c.strokeStyle = '#7ef9ff'; c.lineWidth = 2; c.beginPath(); c.arc(28, 28, 18, 0.2, 2.5); c.stroke();
      } else if (slot === 'E') {
        c.fillStyle = '#3b2806';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#eab308'; c.beginPath(); c.roundRect(18, 14, 20, 22, 5); c.fill(); c.strokeStyle = '#7ef9ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(28, 12); c.lineTo(28, 4); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#0c2c4a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 18, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#bae6fd'; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + 0.4; c.beginPath(); c.moveTo(28, 28); c.lineTo(28 + Math.cos(a) * 16, 28 + Math.sin(a) * 16); c.stroke(); } c.beginPath(); c.arc(28, 28, 6, 0, Math.PI * 2); c.fill();
      }
    },
    getScale: () => 1.07,
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)'; c.beginPath(); c.ellipse(0, 6, 22 * shScale, 10 * shScale, 0, 0, Math.PI * 2); c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 1.8;
      c.scale(flip * sc, sc);

      // Exhaust pipes
      c.strokeStyle = '#64748b'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-10, -34 + bob); c.lineTo(-16, -46 + bob); c.moveTo(-4, -36 + bob); c.lineTo(-8, -48 + bob); c.stroke();

      // Heavy piston legs
      const stride = Math.sin(ch.walkCycle) * 5.5;
      c.fillStyle = '#78350f';
      c.beginPath(); c.roundRect(-11 - stride * 0.3, -11, 8, 13, 3); c.roundRect(3 + stride * 0.3, -11, 8, 13, 3); c.fill();

      // Round Brass Golem Chassis
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#d97706';
      c.strokeStyle = '#fde047'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(0, -25 + bob, 16, 17, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#334155'; c.beginPath(); c.ellipse(0, -24 + bob, 10, 11, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38bdf8'; c.shadowColor = '#7ef9ff'; c.shadowBlur = 10;
      c.beginPath(); c.arc(0, -24 + bob, 4.5, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;

      // Golem Dome Head & Glowing Cyan Visor Eyes
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#b45309';
      c.beginPath(); c.arc(1, -41 + bob, 9.5, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(10, -36 + bob); c.lineTo(-9, -36 + bob); c.closePath(); c.fill();
      c.fillStyle = '#0f172a'; c.fillRect(-3, -43 + bob, 11, 4.5);
      c.fillStyle = '#7ef9ff'; c.fillRect(-1, -42 + bob, 3, 2.6); c.fillRect(4, -42 + bob, 3, 2.6);

      // Massive Brass Piston Gauntlet (hidden while hook projectile is airborne!)
      const hookOut = api.state.projectiles.some(p => p.type === 'blitzQ' && p.owner === ch);
      if (!hookOut) {
        const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.25 * ch.aaSwingDir : 0;
        c.save(); c.translate(13, -22 + bob); c.rotate(swing);
        const eLit = ch.blitzEEmpowered > 0;
        c.fillStyle = eLit ? '#fef08a' : '#eab308';
        c.strokeStyle = eLit ? '#7ef9ff' : '#78350f'; c.lineWidth = 2;
        c.beginPath(); c.roundRect(-2, -7, 15, 14, 5); c.fill(); c.stroke();
        c.restore();
      } else {
        c.fillStyle = '#334155'; c.beginPath(); c.arc(14, -22 + bob, 4, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    },
    championRings: [
      {
        order: 240,
        draw(c, ch, opp, api) {
        if (ch.blitzRMark && ch.blitzRMark.timer > 0) {
          const t = performance.now() * 0.015;
          c.strokeStyle = 'rgba(126, 249, 255, 0.92)'; c.lineWidth = 2.4;
          c.beginPath(); c.arc(0, 4, 32, t, t + Math.PI * 1.4); c.stroke();
          c.beginPath(); c.arc(0, 4, 32, t + Math.PI, t + Math.PI * 1.4); c.stroke();
        }
        }
      },
      {
        order: 330,
        draw(c, ch, opp, api) {
        if (ch.id === 'blitzcrank' && ch.blitzWTimer > 0) {
          const t = performance.now() * 0.018;
          c.strokeStyle = 'rgba(253, 224, 71, 0.92)'; c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(0, 5, 33, 15, 0, t, t + Math.PI * 1.5); c.stroke();
        }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.blitzRMark && m.blitzRMark.timer > 0) {
        ctx.strokeStyle = '#7ef9ff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(m.x, m.y - 8, m.r + 4, 0, Math.PI * 2); ctx.stroke();
      }
    },
    projectiles: {
      blitzQ(ctx, p, api) {
        if (p.owner && p.owner.alive) {
          ctx.save();
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.setLineDash([7, 4]);
          ctx.beginPath(); ctx.moveTo(p.owner.x - p.x, p.owner.y - 16 - p.y); ctx.lineTo(0, 0); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        ctx.rotate(p.spin);
        ctx.shadowColor = '#fde047'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-8, -8, 16, 16, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7ef9ff';
        ctx.beginPath(); ctx.moveTo(8, -7); ctx.lineTo(18, -3); ctx.lineTo(11, 0); ctx.lineTo(18, 3); ctx.lineTo(8, 7); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      blitzR(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`; ctx.fillStyle = `rgba(56, 189, 248, ${0.22 * a})`;
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 24; ctx.lineWidth = 8 * a;
        const rad = (s.radius || 215) * (1.06 - a * 0.24);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.64, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      },
      blitzZap(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 14; ctx.lineWidth = 4 * a;
        ctx.beginPath(); ctx.moveTo(s.x - 8, s.y - 75); ctx.lineTo(s.x + 8, s.y - 42); ctx.lineTo(s.x - 6, s.y - 20); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.blitzWTimer > 0) return { priority: 320, text: `TĂNG TỐC (${ch.blitzWTimer.toFixed(1)}s)`, color: '#fde047' };
      if (ch.blitzWSlowTimer > 0) return { priority: 330, text: `QUÁ TẢI (${ch.blitzWSlowTimer.toFixed(1)}s)`, color: '#94a3b8' };
      return null;
    },
    sfx: {
      blitzShield() { this.tone('sine', 440, 980, 0.26, 0.20); this.tone('triangle', 660, 1320, 0.22, 0.16); },
      blitzQ() { this.whoosh(1800, 560, 0.22, 0.24, 2.2); this.tone('square', 460, 220, 0.16, 0.14); },
      blitzGrab() { this.tone('sawtooth', 340, 110, 0.22, 0.26); this.tone('square', 580, 180, 0.16, 0.18); },
      blitzW() { this.tone('sawtooth', 280, 680, 0.26, 0.18); this.whoosh(950, 2400, 0.26, 0.20, 2.4); },
      blitzE() { this.tone('sawtooth', 300, 74, 0.26, 0.30); this.tone('square', 520, 140, 0.18, 0.20); this.whoosh(2400, 260, 0.22, 0.28, 1.6); },
      blitzR() { this.whoosh(3200, 280, 0.34, 0.32, 1.8); this.tone('sawtooth', 620, 90, 0.32, 0.28); this.tone('sine', 1680, 420, 0.22, 0.20); },
      blitzZap() { this.tone('sine', 1480, 620, 0.12, 0.14); this.whoosh(2600, 900, 0.10, 0.12, 3.0); }
    }
  });
})();
