(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'lucian',
    label: 'Lucian',
    info: { role: 'Xạ Thủ / Cơ Động', res: 'NĂNG LƯỢNG', hp: 920, ad: 64, arm: 28, as: 0.86, spells: ['flash', 'heal'] },
    growth: { hpG: 82, adG: 3.8, asG: 0.032, armG: 3.4, mrG: 1.5 },
    skills: {
      P: { name: 'Xạ Thủ Ánh Sáng (Nội tại)', meta: 'Sau mỗi kỹ năng, đòn đánh kế tiếp bắn 2 phát liên hoàn', desc: 'Mỗi lần dùng Q, W, E hoặc R cường hóa đòn đánh thường tiếp theo bắn 2 viên đạn: viên thứ hai gây 55% SMCK sát thương vật lý và rút hồi chiêu E.' },
      Q: { name: 'Tia Sáng Xuyên Thấu (Q)', meta: 'Hồi: 6.5s | 50 NL | Tầm chọn: 285 px (tia 430 px)', desc: 'Bắn tia sáng xuyên thấu thẳng 430 px qua mục tiêu chỉ định, gây sát thương vật lý mạnh lên mọi kẻ địch trên đường thẳng.' },
      W: { name: 'Tia Sáng Rực Cháy (W)', meta: 'Hồi: 10s | 50 NL | Nổ hình sao, đánh dấu tăng +30% Tốc chạy', desc: 'Bắn đạn ánh sáng nổ hình chữ thập gây ST phép và đánh dấu kẻ địch 4.5s. Gây sát thương lên mục tiêu có dấu giúp Lucian nhận +30% Tốc chạy trong 1.6s!' },
      E: { name: 'Truy Cùng Diệt Tận (E)', meta: 'Hồi: 11.5s | 35 NL | Lướt 175 px giải chậm; Phát 2 Nội tại giảm CD E', desc: 'Giải ngay hiệu ứng Làm Chậm, ngắt R nếu đang bắn và lướt nhanh 175 px (xuyên Địa Chấn), tái tạo AA. Mỗi phát bắn thứ 2 của Nội tại giảm 2.5s hồi chiêu E (1.5s lên lính).' },
      R: { name: 'Thanh Trừng (R)', meta: 'Hồi: 28s | 85 NL | Xả mưa đạn 2.6s theo hướng khóa trong khi di chuyển', desc: 'Vừa di chuyển tự do vừa xả mưa đạn ánh sáng tốc độ cao (tăng số phát theo Tốc đánh!) theo hướng chỉ định trong 2.6s (150% ST lên lính). Bấm lại R sau 0.35s hoặc lướt E để hủy sớm.' }
    },
    portraitBg: '#113c54',
    drawPortrait(c) {
      c.fillStyle = '#0f2738'; c.beginPath(); c.ellipse(48, 56, 36, 38, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(12, 74); c.lineTo(36, 86); c.lineTo(60, 86); c.lineTo(84, 74); c.lineTo(84, 96); c.lineTo(12, 96); c.closePath(); c.fill();
      c.strokeStyle = '#ca8a04'; c.lineWidth = 2.4; c.stroke();
      c.fillStyle = '#7c4a2d'; c.beginPath(); c.ellipse(48, 49, 15, 19, 0, 0, Math.PI * 2); c.fill();
      // Sentinel locs
      c.fillStyle = '#0f172a';
      c.beginPath(); c.moveTo(24, 56); c.quadraticCurveTo(22, 16, 48, 16); c.quadraticCurveTo(74, 16, 72, 56); c.lineTo(64, 40); c.lineTo(48, 34); c.lineTo(32, 40); c.closePath(); c.fill();
      c.fillStyle = '#f8fafc'; c.beginPath(); c.ellipse(40, 46, 3.6, 2.1, 0.1, 0, Math.PI * 2); c.ellipse(56, 46, 3.6, 2.1, -0.1, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#bae6fd'; c.shadowColor = '#38bdf8'; c.shadowBlur = 8;
      c.beginPath(); c.arc(40, 46, 1.8, 0, Math.PI * 2); c.arc(56, 46, 1.8, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#0c2b40';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#bae6fd'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 34); c.lineTo(34, 10); c.moveTo(14, 38); c.lineTo(38, 14); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(36, 12, 4, 0, Math.PI * 2); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#0c2a42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 44); c.lineTo(46, 10); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#332907';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3.5; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; c.beginPath(); c.moveTo(28, 28); c.lineTo(28 + Math.cos(a) * 18, 28 + Math.sin(a) * 18); c.stroke(); } c.fillStyle = '#ffffff'; c.beginPath(); c.arc(28, 28, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#0c2c42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 38); c.quadraticCurveTo(28, 12, 44, 18); c.stroke(); c.fillStyle = '#bae6fd'; c.beginPath(); c.arc(42, 18, 6, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#0d2e47';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#bae6fd'; c.lineWidth = 3.5; c.lineCap = 'round'; for (let k = 0; k < 4; k++) { const yOff = 14 + k * 9; c.beginPath(); c.moveTo(8, yOff); c.lineTo(40, yOff - 4); c.stroke(); } c.fillStyle = '#ffffff'; c.fillRect(42, 10, 5, 32);
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 18 * shScale, 9 * shScale, 0, 0, Math.PI * 2); c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      c.scale(flip * sc, sc);

      // Sentinel White Coat Tail
      const wave = Math.sin(performance.now() * 0.011) * 4;
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.moveTo(-4, -32 + bob); c.quadraticCurveTo(-22, -20 + wave * 0.4, -20, 4 + wave);
      c.lineTo(-4, 2 + bob); c.closePath(); c.fill();
      c.strokeStyle = '#ca8a04'; c.lineWidth = 1.6; c.stroke();

      const stride = Math.sin(ch.walkCycle) * 6.8;
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(-4 - stride * 0.4, -1, 5, 10, 0.14, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(5 + stride * 0.4, -1, 5, 10, -0.14, 0, Math.PI * 2); c.fill();

      // Sentinel Vest & Gold Trim
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#334155';
      c.beginPath(); c.roundRect(-9, -34 + bob, 18, 25, 4); c.fill();
      c.fillStyle = '#f8fafc'; c.fillRect(-8, -33 + bob, 5, 18); c.fillRect(3, -33 + bob, 5, 18);
      c.fillStyle = '#eab308'; c.fillRect(-9, -22 + bob, 18, 3);

      // Head & Dark Locs
      c.fillStyle = '#7c4a2d'; c.beginPath(); c.arc(1, -40 + bob, 8.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0f172a';
      c.beginPath(); c.arc(0, -43 + bob, 8.8, Math.PI * 0.85, Math.PI * 2.05); c.fill();
      c.beginPath(); c.moveTo(-6, -42 + bob); c.lineTo(-11, -33 + bob); c.lineTo(-5, -34 + bob); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(3, -42 + bob, 3.2, 2);

      // Dual Relic Pistols
      const lit = ch.lucianPassive > 0 || !!ch.lucianR;
      const recoil = ch.aaAnim > 0 ? -Math.sin((ch.aaAnim / 0.20) * Math.PI) * 3 : 0;
      c.save(); c.translate(9 + recoil, -21 + bob);
      c.fillStyle = '#f8fafc'; c.strokeStyle = '#ca8a04'; c.lineWidth = 1.5;
      c.fillRect(0, -5, 16, 4.5); c.strokeRect(0, -5, 16, 4.5);
      c.fillStyle = '#1e293b'; c.fillRect(-3, 1, 16, 4.5); c.strokeRect(-3, 1, 16, 4.5);
      if (lit) {
        c.fillStyle = '#7ef9ff'; c.shadowColor = '#38bdf8'; c.shadowBlur = 10;
        c.beginPath(); c.arc(17, -3, 3.2, 0, Math.PI * 2); c.arc(14, 3, 3.2, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      }
      c.restore();
      c.restore();
    },
    championRings: [
      {
        order: 230,
        draw(c, ch, opp, api) {
        if (ch.lucianWMark && ch.lucianWMark.timer > 0) {
          const t = performance.now() * 0.008;
          c.save();
          c.translate(0, -52 - ch.airborneZ);
          c.rotate(t);
          c.strokeStyle = '#fde047'; c.fillStyle = 'rgba(253, 224, 71, 0.38)'; c.lineWidth = 1.8;
          c.shadowColor = '#facc15'; c.shadowBlur = 9;
          c.beginPath();
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            c.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
            c.lineTo(Math.cos(a + Math.PI / 4) * 3.5, Math.sin(a + Math.PI / 4) * 3.5);
          }
          c.closePath(); c.fill(); c.stroke();
          c.shadowBlur = 0;
          c.restore();
        }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.lucianWMark && m.lucianWMark.timer > 0) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(m.x, m.y - 31, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    },
    projectiles: {
      lucianAuto(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 10;
        ctx.strokeStyle = p.isSecond ? '#e0f2fe' : '#7ef9ff'; ctx.lineWidth = p.isSecond ? 3 : 3.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(8, 0, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      lucianW(ctx, p, api) {
        ctx.rotate(p.spin + performance.now() * 0.01);
        ctx.shadowColor = '#facc15'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * 4, Math.sin(a + Math.PI / 4) * 4);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      lucianRShot(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 12;
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(12, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(10, 0, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      lucianQ(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(186, 230, 253, ${a})`; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 18; ctx.lineWidth = 16 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`; ctx.lineWidth = 6 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke(); ctx.shadowBlur = 0;
      },
      lucianWBoom(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#facc15'; ctx.shadowBlur = 18; ctx.lineWidth = 6 * a;
        const rW = 20 + (1 - a) * 95;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const angW = (k * Math.PI) / 2;
          ctx.moveTo(s.x, s.y - 10);
          ctx.lineTo(s.x + Math.cos(angW) * rW, s.y - 10 + Math.sin(angW) * rW * 0.68);
        }
        ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.lucianR ? { priority: 340, text: `THANH TRỪNG (${ch.lucianR.timer.toFixed(1)}s)`, color: '#bae6fd' } : null;
    },
    sfx: {
      lucianAuto() { this.tone('triangle', 980, 440, 0.08, 0.12); this.whoosh(2400, 920, 0.07, 0.12, 3.0); },
      lucianPassive() { this.tone('triangle', 1240, 560, 0.07, 0.13); this.whoosh(2800, 1100, 0.06, 0.12, 3.2); },
      lucianQ() { this.whoosh(3200, 680, 0.22, 0.26, 2.4); this.tone('sine', 1240, 520, 0.18, 0.20); },
      lucianW() { this.whoosh(2100, 720, 0.16, 0.18, 2.6); this.tone('sine', 840, 1320, 0.14, 0.14); },
      lucianWBoom() { this.tone('sine', 1120, 540, 0.18, 0.20); this.whoosh(2400, 540, 0.18, 0.20, 2.0); },
      lucianE() { this.whoosh(2200, 780, 0.14, 0.20, 2.8); this.tone('sine', 640, 1280, 0.12, 0.14); },
      lucianRShot() { this.tone('triangle', 1060, 480, 0.06, 0.11); this.whoosh(2600, 980, 0.05, 0.10, 3.2); }
    }
  });
})();
