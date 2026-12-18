(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawYoneBody(c, yone) {
    const b = yone.yoneBody;
    if (!b) return;
    c.save(); c.translate(b.x, b.y);
    const pct = clamp(b.timer / b.maxTimer, 0, 1);
    c.fillStyle = 'rgba(0,0,0,0.34)'; c.beginPath(); c.ellipse(0, 6, 20, 9, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(192, 132, 252, 0.35)'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(0, 4, 28, 13, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#d8b4fe'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 4, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); c.stroke();

    c.globalAlpha = 0.72;
    const flip = Math.cos(b.facing) < 0 ? -1 : 1;
    c.scale(flip, 1);
    c.fillStyle = '#334155'; c.beginPath(); c.roundRect(-10, -30, 20, 22, 5); c.fill();
    c.fillStyle = '#991b1b'; c.fillRect(-10, -14, 20, 5);
    c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(1, -38, 8.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#be123c'; c.beginPath(); c.arc(4, -39, 6.5, -1.2, 1.3); c.fill();
    c.restore();
  }

  window.registerChampion({
    id: 'yone',
    label: 'Yone',
    info: { role: 'Đấu Sĩ / Sát Thủ', res: 'KHÔNG TIÊU HAO', hp: 1010, ad: 65, arm: 33, as: 0.98, spells: ['flash', 'ignite'] },
    growth: { hpG: 88, adG: 3.8, asG: 0.033, armG: 3.5, mrG: 1.8 },
    skills: {
      P: { name: 'Đạo Của Kẻ Săn', meta: 'Nội tại | Song kiếm ST Hỗn Hợp & 45% Chí mạng', desc: 'Yone dùng Kiếm Thép và Quỷ Kiếm luân phiên: mỗi đòn đánh thứ 2 gây 50% sát thương vật lý + 50% sát thương phép. Tỉ lệ Chí Mạng tăng lên 45% (sát thương chí mạng 1.60x).' },
      Q: { name: 'Tử Kiếm (Q)', meta: 'Hồi: 2.8s (giảm theo TĐĐ) | 2 tích điểm lướt Hất Tung', desc: 'Đâm kiếm (175 px) gây sát thương vật lý (có thể chí mạng) và tích 1 điểm Tụ Bão trong 6s. Ở 2 cộng dồn, Q3 lướt tới 225 px (vượt tường Đại Địa Chấn!) kèm luồng gió Hất Tung 0.85s mọi kẻ địch trúng chiêu.' },
      W: { name: 'Trảm Hồn (W)', meta: 'Hồi: 10.5s (giảm theo TĐĐ) | ST % Máu & Tạo Lá Chắn', desc: 'Chém hình nón rộng (195 px) gây sát thương hỗn hợp vật lý + phép theo 8% Máu tối đa mục tiêu và tạo Lá Chắn trong 1.8s (tăng gấp đôi khi chém trúng tướng địch!).' },
      E: { name: 'Xuất Hồn (E)', meta: 'Hồi: 14s | Để lại Thể Xác & Kích nổ 30% ST thành ST Chuẩn', desc: 'Lướt vào dạng Linh Hồn trong 5s để lại Thể Xác, tăng dần +12% đến +32% Tốc Chạy và tích trữ 30% sát thương gây lên tướng địch. Tái kích hoạt E (sau 0.45s) hoặc hết giờ sẽ giật về Thể Xác và kích nổ Sát Thương Chuẩn!' },
      R: { name: 'Đoạt Mệnh (R)', meta: 'Hồi: 30s | Chém xuyên 420 px, kéo gom & Hất Tung 1.0s', desc: 'Vận sức 0.38s rồi chém chớp nhoáng xuyên đường thẳng 420 px gây sát thương vật lý + phép cực lớn, dịch chuyển ra sau tướng địch trúng chiêu, kéo gom và Hất Tung 1.0s mọi kẻ địch trên đường đi!' }
    },
    portraitBg: '#3d0c1c',
    drawPortrait(c) {
      c.fillStyle = '#334155'; c.beginPath(); c.arc(48, 90, 34, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#991b1b'; c.beginPath(); c.moveTo(22, 68); c.lineTo(74, 86); c.lineTo(74, 96); c.lineTo(20, 96); c.closePath(); c.fill();
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 4; c.beginPath(); c.moveTo(30, 68); c.lineTo(66, 84); c.moveTo(66, 68); c.lineTo(30, 84); c.stroke();
      c.fillStyle = '#cbd5e1'; c.beginPath(); c.moveTo(16, 56); c.quadraticCurveTo(22, 14, 50, 16); c.quadraticCurveTo(78, 18, 80, 56); c.lineTo(66, 54); c.lineTo(30, 54); c.closePath(); c.fill();
      c.fillStyle = '#edd2be'; c.beginPath(); c.ellipse(48, 49, 15.5, 19.5, 0, 0, Math.PI * 2); c.fill();
      // Left half Azakana Oni Mask
      c.fillStyle = '#be123c';
      c.beginPath(); c.moveTo(29, 34); c.quadraticCurveTo(44, 30, 49, 44); c.lineTo(44, 66); c.lineTo(31, 56); c.closePath(); c.fill();
      c.fillStyle = '#ff2a55'; c.shadowColor = '#f43f5e'; c.shadowBlur = 8;
      c.beginPath(); c.arc(40, 47, 3, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(57, 48, 2.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#111827'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(52, 43); c.lineTo(62, 42); c.stroke();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#291022';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 38); c.lineTo(38, 10); c.stroke(); c.strokeStyle = '#ff2a55'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 10); c.lineTo(38, 38); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#0d283d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 3.5; c.beginPath(); c.arc(32, 24, 15, -1.0, 1.0); c.stroke(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 46); c.lineTo(46, 10); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#360d24';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f43f5e'; c.lineWidth = 5; c.beginPath(); c.arc(22, 28, 20, -1.0, 1.0); c.stroke(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.8; c.beginPath(); c.arc(16, 28, 15, -0.9, 0.9); c.stroke();
      } else if (slot === 'E') {
        c.fillStyle = '#260f3d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d8b4fe'; c.lineWidth = 2.5; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(12, 42); c.lineTo(36, 18); c.stroke(); c.setLineDash([]); c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(36, 18, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(36, 18, 4, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#3b0816';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ff2a55'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, 44); c.lineTo(46, 12); c.stroke(); c.strokeStyle = '#e0f2fe'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(12, 14); c.lineTo(44, 42); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 21 * shScale, 10.5 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (ch.yoneBody) {
        const t = performance.now() * 0.012;
        c.strokeStyle = 'rgba(192, 132, 252, 0.85)'; c.lineWidth = 2.5; c.shadowColor = '#a855f7'; c.shadowBlur = 12;
        c.beginPath(); c.ellipse(0, 3, 30, 13, 0, t, t + Math.PI * 1.4); c.stroke();
        c.shadowBlur = 0;
      }
      if (ch.yoneQStacks >= 2) {
        const t = performance.now() * 0.015;
        c.strokeStyle = 'rgba(125, 211, 252, 0.85)'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(0, -10, 32, 14, 0, t, t + Math.PI * 1.45); c.stroke();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.3;
      c.scale(flip * sc, sc);

      const wave = Math.sin(performance.now() * 0.01) * 5;
      c.fillStyle = '#cbd5e1';
      c.beginPath(); c.moveTo(-4, -44 + bob); c.quadraticCurveTo(-22, -46 + wave * 0.5, -34, -22 + wave);
      c.quadraticCurveTo(-20, -18 + wave * 0.4, -9, -28 + bob); c.closePath(); c.fill();
      c.fillStyle = '#991b1b';
      c.beginPath(); c.moveTo(-6, -15 + bob); c.lineTo(-28, -4 + wave * 0.6); c.lineTo(-24, 3 + wave * 0.6); c.lineTo(-4, -10 + bob); c.closePath(); c.fill();

      const stride = Math.sin(ch.walkCycle) * 7.5;
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(-6 - stride * 0.4, -2, 7.5, 12, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(6 + stride * 0.4, -1, 7.5, 12, -0.2, 0, Math.PI * 2); c.fill();

      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#334155';
      c.beginPath(); c.roundRect(-10, -33 + bob, 20, 23, 5); c.fill();
      if (ch.hurtFlash <= 0) {
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(-8, -28 + bob); c.lineTo(8, -20 + bob); c.moveTo(-8, -22 + bob); c.lineTo(8, -28 + bob); c.stroke();
      }
      c.fillStyle = '#991b1b'; c.fillRect(-10, -15 + bob, 20, 4.5);

      c.fillStyle = '#edd2be'; c.beginPath(); c.arc(1, -41 + bob, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#be123c';
      c.beginPath(); c.moveTo(0, -49 + bob); c.quadraticCurveTo(11, -48 + bob, 10, -35 + bob); c.lineTo(1, -36 + bob); c.closePath(); c.fill();
      c.fillStyle = '#ff2a55'; c.beginPath(); c.arc(5.5, -41 + bob, 2.1, 0, Math.PI * 2); c.fill();

      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.45 * ch.aaSwingDir : 0;
      const isAz = ch.yoneAttackCount === 1 || (ch.aaAnim > 0 && ch.aaSwingDir < 0);

      // Steel blade
      c.save(); c.translate(9, -22 + bob); c.rotate(-0.35 + swing);
      c.fillStyle = '#e2e8f0'; c.shadowColor = ch.yoneQStacks >= 2 ? '#38bdf8' : '#94a3b8'; c.shadowBlur = ch.yoneQStacks >= 2 ? 12 : 4;
      c.beginPath(); c.moveTo(0, -2); c.lineTo(36, -6); c.lineTo(40, -2); c.lineTo(0, 2); c.closePath(); c.fill();
      c.shadowBlur = 0; c.restore();

      // Azakana demon blade
      c.save(); c.translate(-9, -20 + bob); c.rotate(2.65 - swing * 1.05);
      c.fillStyle = isAz ? '#ff2a55' : '#be123c'; c.shadowColor = '#f43f5e'; c.shadowBlur = isAz ? 14 : 8;
      c.beginPath(); c.moveTo(0, -2.5); c.lineTo(32, -8); c.lineTo(37, -1); c.lineTo(24, 3); c.lineTo(0, 2.5); c.closePath(); c.fill();
      c.shadowBlur = 0; c.restore();

      c.restore();
    },
    championRings: [
      {
        order: 180,
        draw(c, ch, opp, api) {
        if (opp && opp.id === 'yone' && opp.yoneBody && opp.yoneBody.storedDmg > 0) {
          const t = performance.now() * 0.01;
          const lethal = opp.yoneBody.storedDmg >= ch.hp + ch.shield;
          c.strokeStyle = lethal ? 'rgba(255, 42, 85, 0.95)' : 'rgba(244, 63, 94, 0.85)';
          c.lineWidth = lethal ? 3.0 : 2.2;
          c.beginPath(); c.arc(0, 4, 33, t, t + Math.PI * 1.35); c.stroke();
          c.beginPath(); c.arc(0, 4, 33, t + Math.PI, t + Math.PI * 2.35); c.stroke();
        }
        }
      }
    ],
    groundFx: [
      {
        order: 120,
        draw(ctx, api) {
        for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
          if (ch && ch.alive && ch.id === 'yone' && ch.yoneRWindup) {
            const yr = ch.yoneRWindup;
            const pct = clamp(yr.t / yr.dur, 0, 1);
            ctx.save();
            ctx.translate(yr.sx, yr.sy - 8);
            ctx.rotate(yr.angle);
            ctx.fillStyle = `rgba(225, 29, 72, ${0.14 + 0.16 * pct})`;
            ctx.fillRect(0, -34, 420, 68);
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)'; ctx.lineWidth = 2;
            ctx.strokeRect(0, -34, 420, 68);
            ctx.fillStyle = 'rgba(255, 42, 85, 0.30)';
            ctx.fillRect(0, -34, 420 * pct, 68);
            ctx.restore();
          }
          if (ch && ch.alive && ch.id === 'yone' && ch.yoneBody) {
            ctx.save(); ctx.setLineDash([6, 5]);
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(ch.yoneBody.x, ch.yoneBody.y - 14); ctx.lineTo(ch.x, ch.y - 14); ctx.stroke();
            ctx.restore();
          }
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
        if (ch && ch.alive && ch.yoneBody) {
          renderList.push({ y: ch.yoneBody.y, draw: () => drawYoneBody(ctx, ch) });
        }
      }
    },
    projectiles: {
      yoneQ3Wave(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.beginPath(); ctx.arc(-4, 0, 30, -1.2, 1.2); ctx.quadraticCurveTo(10, 0, -4, -27); ctx.fill();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.arc(-6, 0, 29, -1.18, 1.18); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(-14, 0, 23, -1.0, 1.0); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    projectileYOffset: { yoneQ3Wave: 60 },
    slashFx: {
      yoneAzakana(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(244,63,94,${a})`, s.crit ? 6.5 : 4.5, 44);
      },
      yoneSteel(ctx, s, a, api) {
        if (s.ex === undefined) {
          api.drawMeleeSlash(ctx, s, s.crit ? `rgba(254,240,138,${a})` : `rgba(226,232,240,${a})`, s.crit ? 6.5 : 4.5, 44);
        } else {
          ctx.strokeStyle = `rgba(226, 232, 240, ${a})`; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 14; ctx.lineWidth = 10 * a; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
          ctx.strokeStyle = `rgba(125, 211, 252, ${a})`; ctx.lineWidth = 4 * a; ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke(); ctx.shadowBlur = 0;
        }
      },
      yoneW(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 14);
        ctx.fillStyle = `rgba(244, 63, 94, ${0.22 * a})`; ctx.strokeStyle = `rgba(253, 164, 175, ${0.9 * a})`; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, s.r, s.angle - 0.85, s.angle + 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = `rgba(226, 232, 240, ${0.85 * a})`; ctx.lineWidth = 2.5 * a;
        ctx.beginPath(); ctx.arc(0, 0, s.r * 0.78, s.angle - 0.75, s.angle + 0.75); ctx.stroke();
      },
      yoneEPop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`; ctx.shadowColor = '#ff2a55'; ctx.shadowBlur = 18; ctx.lineWidth = 5.5 * a;
        ctx.beginPath(); ctx.moveTo(s.x - 24, s.y - 24); ctx.lineTo(s.x + 24, s.y + 24); ctx.moveTo(s.x + 24, s.y - 24); ctx.lineTo(s.x - 24, s.y + 24); ctx.stroke();
        ctx.beginPath(); ctx.arc(s.x, s.y, 18 + (1 - a) * 28, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      },
      yoneR(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`; ctx.shadowColor = '#ff2a55'; ctx.shadowBlur = 22; ctx.lineWidth = 26 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 14); ctx.lineTo(s.ex, s.ey - 14); ctx.stroke();
        ctx.strokeStyle = `rgba(224, 242, 254, ${a})`; ctx.lineWidth = 8 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 14); ctx.lineTo(s.ex, s.ey - 14); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (opp && opp.id === 'yone' && opp.yoneBody && opp.yoneBody.storedDmg > 0) {
        const lethalE = opp.yoneBody.storedDmg >= ch.hp + ch.shield;
        return {
          priority: 130,
          text: lethalE ? 'HỒN ẤN: KẾT LIỄU!' : `HỒN ẤN (${Math.round(opp.yoneBody.storedDmg)})`,
          color: lethalE ? '#ff2a55' : '#fda4af',
          drawExtra: lethalE ? (c, x, y) => {
            c.save(); c.translate(x, y - 38); c.rotate(performance.now() * 0.009);
            c.fillStyle = '#ff2a55'; c.shadowColor = '#f43f5e'; c.shadowBlur = 12;
            c.beginPath(); c.moveTo(0, -10); c.lineTo(8, 0); c.lineTo(0, 10); c.lineTo(-8, 0); c.closePath(); c.fill();
            c.shadowBlur = 0; c.restore();
          } : null
        };
      }
      return null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.yoneBody ? clamp(ch.yoneBody.timer / ch.yoneBody.maxTimer, 0, 1) : (ch.yoneQStacks >= 2 ? 1 : ch.yoneQStacks / 2), color: ch.yoneBody ? '#c084fc' : (ch.yoneQStacks >= 2 ? '#7ef9ff' : '#94a3b8') };
    },
    sfx: {
      yoneSteel() { this.whoosh(2600, 620, 0.13, 0.18, 2.8); this.tone('triangle', 1520, 480, 0.09, 0.11); },
      yoneAzakana() { this.whoosh(2100, 380, 0.16, 0.22, 2.2); this.tone('sawtooth', 980, 240, 0.11, 0.13); },
      yoneQ3() { this.whoosh(520, 1950, 0.32, 0.28, 3.2); this.tone('sine', 340, 920, 0.26, 0.14); },
      yoneW() { this.whoosh(2200, 340, 0.24, 0.28, 2.0); this.tone('sawtooth', 640, 190, 0.16, 0.16); },
      yoneECast() { this.whoosh(1800, 420, 0.20, 0.24, 2.6); this.tone('sine', 580, 1240, 0.18, 0.16); },
      yoneESnap() { this.tone('sawtooth', 320, 62, 0.32, 0.28); this.tone('sine', 1380, 280, 0.24, 0.20); this.whoosh(2600, 240, 0.28, 0.30, 1.6); },
      yoneRWindup() { this.tone('sawtooth', 180, 560, 0.36, 0.18); this.whoosh(700, 2400, 0.36, 0.24, 2.4); },
      yoneRStrike() { this.whoosh(3200, 220, 0.36, 0.34, 1.5); this.tone('sawtooth', 420, 65, 0.38, 0.28); this.tone('sine', 1480, 440, 0.22, 0.18); }
    }
  });
})();
