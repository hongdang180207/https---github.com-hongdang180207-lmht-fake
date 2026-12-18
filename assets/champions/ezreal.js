(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'ezreal',
    label: 'Ezreal',
    info: { role: 'Xạ Thủ / Cấu Rỉa', res: 'NĂNG LƯỢNG', hp: 920, ad: 62, arm: 28, as: 0.82, spells: ['flash', 'heal'] },
    growth: { hpG: 80, adG: 3.5, asG: 0.028, armG: 3.2, mrG: 1.6 },
    skills: {
      P: { name: 'Pháp Lực Gia Tăng', meta: 'Nội tại | +10% Tốc đánh mỗi cộng dồn (tối đa +50%)', desc: 'Mỗi khi Ezreal dùng kỹ năng trúng kẻ địch (hoặc kích nổ W), hắn nhận +10% Tốc Độ Đánh trong 6s, cộng dồn tối đa 5 lần (+50% Tốc Độ Đánh).' },
      Q: { name: 'Phát Bắn Thần Bí (Q)', meta: 'Hồi: 3.6s | 28 NL | Giảm 1.2s hồi MỌI chiêu khi trúng', desc: 'Bắn tia năng lượng tầm xa (485 px) gây sát thương vật lý (tăng theo cấp + 120% SMCK) lên kẻ địch đầu tiên trúng phải (không xuyên lính). Trúng lính hoặc tướng lập tức giảm 1.2s hồi chiêu Q/W/E/R!' },
      W: { name: 'Tinh Hoa Tuôn Chảy (W)', meta: 'Hồi: 8.0s | 45 NL | Xuyên lính, gắn lên Tướng & TRỤ', desc: 'Bắn quả cầu ma thuật xuyên qua lính và bám vào tướng địch hoặc Trụ địch trong 4s. Đánh thường hoặc dùng kỹ năng trúng mục tiêu sẽ kích nổ gây sát thương phép (tăng theo cấp + 60% SMCK); kích nổ bằng kỹ năng hoàn trả +50 Năng Lượng!' },
      E: { name: 'Dịch Chuyển Cổ Học (E)', meta: 'Hồi: 13.5s | 70 NL | Dịch chuyển & Bắn tia ưu tiên W', desc: 'Dịch chuyển tức thời tới vị trí chuột (tầm 215 px, vượt được tường Đại Địa Chấn!) rồi bắn tia năng lượng tự tìm mục tiêu gần nhất (ưu tiên mục tiêu dính W) gây sát thương phép (tăng theo cấp + 50% SMCK).' },
      R: { name: 'Cung Ánh Sáng (R)', meta: 'Hồi: 30s | 80 NL | Xuyên toàn bản đồ', desc: 'Vận sức 0.55s rồi bắn làn sóng năng lượng khổng lồ xuyên toàn bản đồ gây sát thương phép lớn (tăng theo cấp + 100% SMCK) lên tướng địch (70% sát thương lên lính) và tích nhanh Nội tại.' }
    },
    portraitBg: '#1d4ed8',
    drawPortrait(c) {
      c.fillStyle = '#1e3a8a'; c.beginPath(); c.arc(48, 90, 34, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#f1f5f9'; c.beginPath(); c.moveTo(26, 70); c.quadraticCurveTo(48, 86, 70, 70); c.lineTo(64, 94); c.lineTo(32, 94); c.closePath(); c.fill();
      c.fillStyle = '#f2c9a8'; c.beginPath(); c.ellipse(48, 50, 16, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#facc15';
      c.beginPath(); c.moveTo(22, 48); c.lineTo(18, 28); c.lineTo(31, 32); c.lineTo(36, 14); c.lineTo(48, 24); c.lineTo(60, 12); c.lineTo(65, 30); c.lineTo(78, 26); c.lineTo(74, 48); c.quadraticCurveTo(48, 34, 22, 48); c.closePath(); c.fill();
      c.fillStyle = '#92400e'; c.fillRect(28, 30, 40, 10);
      c.fillStyle = '#ca8a04'; c.beginPath(); c.arc(39, 35, 7, 0, Math.PI * 2); c.arc(57, 35, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(39, 35, 4.8, 0, Math.PI * 2); c.arc(57, 35, 4.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2563eb'; c.beginPath(); c.arc(41, 49, 2.3, 0, Math.PI * 2); c.arc(55, 49, 2.3, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#9a5b3c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(43, 60); c.quadraticCurveTo(49, 63, 55, 58); c.stroke();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#0e2852';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(24, 24, 15, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(24, 9); c.lineTo(29, 24); c.lineTo(24, 39); c.lineTo(19, 24); c.closePath(); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#0c2447';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#38bdf8'; c.beginPath(); c.moveTo(48, 8); c.lineTo(24, 24); c.lineTo(8, 48); c.lineTo(32, 32); c.closePath(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 42); c.lineTo(44, 12); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#1f2b12';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(28, 28, 8, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#0b2b4a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3.5; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(10, 44); c.lineTo(36, 18); c.stroke(); c.setLineDash([]); c.fillStyle = '#fde047'; c.beginPath(); c.arc(38, 16, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(38, 16, 4.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#332508';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 6; c.beginPath(); c.arc(20, 28, 22, -1.0, 1.0); c.stroke(); c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(12, 28, 16, -0.9, 0.9); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 20 * shScale, 10 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.ezStacks > 0) {
        const t = performance.now() * 0.006;
        for (let s = 0; s < ch.ezStacks; s++) {
          const a = t + (s * Math.PI * 2) / ch.ezStacks;
          c.fillStyle = s % 2 === 0 ? '#7ef9ff' : '#fde047';
          c.beginPath(); c.arc(Math.cos(a) * 26, -16 + Math.sin(a) * 10, 3.0, 0, Math.PI * 2); c.fill();
        }
      }
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 2.2;
      c.scale(flip * sc, sc);
      const wave = Math.sin(performance.now() * 0.0095) * 5;
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(-4, -30 + bob); c.quadraticCurveTo(-20, -28 + wave, -34, -18 + wave * 1.2); c.quadraticCurveTo(-18, -19, -6, -23 + bob); c.closePath(); c.fill();
      const stride = Math.sin(ch.walkCycle) * 7;
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(-5 - stride * 0.4, -2, 6.5, 11.5, 0.18, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(6 + stride * 0.4, -1, 6.5, 11.5, -0.18, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#5c3a21'; c.fillRect(-8 - stride * 0.4, 3, 8, 6); c.fillRect(2 + stride * 0.4, 4, 8, 6);
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#1d4ed8'; c.beginPath(); c.roundRect(-11, -33 + bob, 22, 24, 6); c.fill();
      if (ch.hurtFlash <= 0) {
        c.fillStyle = '#f1f5f9'; c.beginPath(); c.moveTo(-5, -32 + bob); c.lineTo(6, -32 + bob); c.lineTo(4, -14 + bob); c.lineTo(-4, -14 + bob); c.closePath(); c.fill();
        c.fillStyle = '#ca8a04'; c.fillRect(-11, -15 + bob, 22, 4);
        c.fillStyle = '#78350f'; c.fillRect(-3, -16 + bob, 6, 6);
      }
      c.fillStyle = '#f2c9a8'; c.beginPath(); c.arc(1, -41 + bob, 9.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#facc15';
      c.beginPath(); c.moveTo(-9, -42 + bob); c.lineTo(-12, -50 + bob); c.lineTo(-4, -49 + bob); c.lineTo(0, -56 + bob); c.lineTo(5, -50 + bob); c.lineTo(13, -51 + bob); c.lineTo(10, -43 + bob); c.closePath(); c.fill();
      c.fillStyle = '#92400e'; c.fillRect(-7, -47 + bob, 16, 4.5);
      c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(-1, -45 + bob, 2.3, 0, Math.PI * 2); c.arc(5, -45 + bob, 2.3, 0, Math.PI * 2); c.fill();
      const recoil = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.20) * Math.PI) * 7 : 0;
      c.save(); c.translate(12 + recoil * 0.4, -22 + bob);
      c.shadowColor = ch.rWindup ? '#fde047' : '#38bdf8'; c.shadowBlur = ch.rWindup ? 20 : (8 + ch.ezStacks * 2);
      c.fillStyle = '#eab308'; c.beginPath(); c.roundRect(-3, -4.5, 13, 9, 3); c.fill();
      c.fillStyle = '#7ef9ff'; c.beginPath(); c.arc(6, 0, 3.6, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      if (ch.rWindup) {
        const prog = clamp(ch.rWindup.t / ch.rWindup.dur, 0, 1);
        c.strokeStyle = '#fde047'; c.shadowColor = '#facc15'; c.shadowBlur = 18; c.lineWidth = 4;
        c.beginPath(); c.arc(8, 0, 22 + prog * 10, -1.25, 1.25); c.stroke();
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(8, -22); c.lineTo(-4 - prog * 8, 0); c.lineTo(8, 22); c.stroke();
        c.shadowBlur = 0;
      }
      c.restore(); c.restore();
    },
    championRings: [
      {
        order: 120,
        draw(c, ch, opp, api) {
        if (ch.wFluxTimer > 0) {
          const t = performance.now() * 0.009;
          c.save();
          c.strokeStyle = '#fde047'; c.shadowColor = '#facc15'; c.shadowBlur = 12; c.lineWidth = 3;
          c.beginPath(); c.ellipse(0, -18, 28, 13, 0, t, t + Math.PI * 1.45); c.stroke();
          c.strokeStyle = '#38bdf8'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(0, -18, 24, 10, 0, -t * 1.3, -t * 1.3 + Math.PI * 1.3); c.stroke();
          c.shadowBlur = 0; c.restore();
        }
        }
      }
    ],
    drawTurretMarks(c, tur, api) {
      if (tur.wFluxTimer > 0) {
        const rt = performance.now() * 0.008;
        c.save();
        c.strokeStyle = '#fde047'; c.shadowColor = '#facc15'; c.shadowBlur = 14; c.lineWidth = 3.2;
        c.beginPath(); c.ellipse(0, -30, 38, 18, 0, rt, rt + Math.PI * 1.5); c.stroke();
        c.strokeStyle = '#38bdf8'; c.lineWidth = 2.2;
        c.beginPath(); c.ellipse(0, -30, 32, 14, 0, -rt * 1.2, -rt * 1.2 + Math.PI * 1.3); c.stroke();
        c.shadowBlur = 0; c.restore();
      }
    },
    projectiles: {
      ezAuto(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#facc15'; ctx.shadowBlur = 10;
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(8, 0, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezBolt(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14;
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(12, 0); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(10, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezQ(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
        ctx.fillStyle = '#7ef9ff';
        ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-8, -7); ctx.lineTo(-22, 0); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-4, -3.2); ctx.lineTo(-12, 0); ctx.lineTo(-4, 3.2); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezW(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#facc15'; ctx.shadowBlur = 16;
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezUlt(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 24;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.beginPath();
        ctx.arc(-10, 0, 46, -1.15, 1.15);
        ctx.quadraticCurveTo(18, 0, -10 + Math.cos(1.15) * 46, Math.sin(-1.15) * 46);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(-6, 0, 44, -1.05, 1.05); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-18, 0, 36, -0.95, 0.95); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    projectileYOffset: { ezUlt: 60 },
    slashFx: {
      ezFluxPop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#facc15'; ctx.shadowBlur = 18;
        ctx.lineWidth = 7 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, 18 + (1 - a) * 38, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(56, 189, 248, ${a})`; ctx.lineWidth = 3.5 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, 10 + (1 - a) * 26, 0, Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.wFluxTimer > 0 ? { priority: 80, text: `TINH HOA (${ch.wFluxTimer.toFixed(1)}s)`, color: '#fde047' } : null;
    },
    sfx: {
      ezAuto() { this.tone('sine', 1550, 760, 0.09, 0.13); this.whoosh(2800, 1100, 0.08, 0.12, 3.6); },
      ezQ() { this.tone('triangle', 1850, 620, 0.15, 0.18); this.whoosh(3200, 820, 0.16, 0.22, 3.8); },
      ezW() { this.tone('sine', 720, 1480, 0.18, 0.16); this.whoosh(1800, 900, 0.15, 0.16, 3.2); },
      ezFluxStick() { this.tone('sine', 1120, 1680, 0.14, 0.17); },
      ezFluxPop() { this.tone('sine', 960, 2100, 0.22, 0.22); this.tone('triangle', 520, 260, 0.18, 0.16); this.whoosh(2600, 600, 0.22, 0.24, 2.4); },
      ezShift() { this.tone('sine', 1200, 2600, 0.14, 0.20); this.whoosh(2400, 800, 0.15, 0.22, 3.2); },
      ezUltCharge() { this.tone('sine', 380, 1240, 0.52, 0.20); this.whoosh(650, 2400, 0.50, 0.22, 2.5); },
      ezUltFire() { this.tone('sawtooth', 420, 120, 0.48, 0.24); this.tone('sine', 1420, 460, 0.42, 0.22); this.whoosh(2600, 320, 0.52, 0.34, 1.6); }
    }
  });
})();
