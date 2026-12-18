(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawJayceRing(ctx, s, a) {
    const rad = (s.radius || s.r || 72) * (1.08 - a * 0.24);
    const col = (s.boosted || s.toHammer) ? `rgba(253, 224, 71, ${a})` : `rgba(56, 189, 248, ${a})`;
    ctx.strokeStyle = col;
    ctx.fillStyle = s.boosted ? `rgba(245, 158, 11, ${0.24 * a})` : `rgba(14, 165, 233, ${0.20 * a})`;
    ctx.shadowColor = s.boosted ? '#facc15' : '#38bdf8'; ctx.shadowBlur = 22; ctx.lineWidth = (s.boosted ? 10 : 7) * a;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.64, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

  }

  window.registerChampion({
    id: 'jayce',
    label: 'Jayce',
    info: { role: 'Đấu Sĩ / Xạ Thủ', res: 'NĂNG LƯỢNG', hp: 990, ad: 64, arm: 31, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 4.1, asG: 0.030, armG: 3.6, mrG: 1.7 },
    skills: {
      P: { name: 'Tụ Điện Hextech (Nội tại)', meta: 'Đổi dạng tăng +32% Tốc chạy & cường hóa đòn đánh kế tiếp', desc: 'Mỗi khi kích hoạt R chuyển đổi giữa [Pháo] và [Búa], Jayce nhận +32% Tốc chạy (1.25s) và cường hóa đòn đánh đầu: dạng Pháo phá 20% Giáp/KP; dạng Búa gây thêm ST phép.' },
      Q: { name: 'Cầu Sấm / Chỉ Thiên! (Q)', meta: 'Hồi: 7s / 7.5s | 50 NL | Nổ AoE tầm xa / Nhảy đập AoE làm chậm', desc: '[Pháo] Cầu Sấm: Bắn cầu điện nổ 95 px (bay qua Cổng E tăng tốc, tầm, bán kính 145 px & +40% ST!). [Búa] Chỉ Thiên!: Nhảy bổ vào mục tiêu đập đất 120 px gây ST vật lý & Làm Chậm 1.5s.' },
      W: { name: 'Tích Tụ / Sấm Chớp (W)', meta: 'Hồi: 8.5s / 9s | 40 NL | 3 đòn max TĐĐ / Vùng sét & hồi NL', desc: '[Pháo] Tích Tụ: Đạt 2.35+ Tốc đánh cho 3 phát bắn kế (105% SMCK). [Búa] Sấm Chớp Rền Vang: Tạo vòng sét 4s giật ST phép xung quanh mỗi 0.5s; đòn đánh Búa tự hồi Năng lượng.' },
      E: { name: 'Cổng Gia Tốc / Lôi Phạt (E)', meta: 'Hồi: 11s / 11.5s | 50 NL | Cổng +Tốc & buff Q / Quật Búa Đẩy Lùi', desc: '[Pháo] Cổng Gia Tốc: Dựng cổng 4s tăng +38% Tốc chạy khi qua và cường hóa Cầu Sấm Q! [Búa] Lôi Phạt: Quật Búa gây ST phép (tăng theo % máu tối đa) và Đẩy Lùi địch ra xa.' },
      R: { name: 'Pháo / Búa Thủy Ngân (R)', meta: 'Hồi: 4s | 0 NL | Đổi dạng Pháo (185 px) ⇄ Búa (74 px, +Giáp/KP)', desc: 'Chuyển đổi giữa Pháo Thủy Ngân (đánh xa 185 px) và Búa Thủy Ngân (cận chiến 74 px, cộng thêm Giáp & Kháng phép, đánh thường hồi NL). Mỗi dạng giữ hồi chiêu Q/W/E riêng biệt!' }
    },
    portraitBg: '#6b102c',
    drawPortrait(c) {
      c.fillStyle = '#0f2744'; c.beginPath(); c.ellipse(48, 56, 36, 38, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#b91c1c';
      c.beginPath(); c.moveTo(14, 72); c.lineTo(34, 84); c.lineTo(62, 84); c.lineTo(82, 72); c.lineTo(84, 96); c.lineTo(12, 96); c.closePath(); c.fill();
      c.strokeStyle = '#eab308'; c.lineWidth = 2.4; c.stroke();
      c.fillStyle = '#38bdf8'; c.shadowColor = '#38bdf8'; c.shadowBlur = 8;
      c.beginPath(); c.arc(48, 86, 5, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#f2c8ad'; c.beginPath(); c.ellipse(48, 50, 15, 19, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#452719';
      c.beginPath(); c.moveTo(31, 46); c.quadraticCurveTo(30, 16, 52, 16); c.quadraticCurveTo(70, 18, 66, 46); c.lineTo(60, 34); c.lineTo(44, 30); c.lineTo(34, 38); c.closePath(); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(41, 47, 2.2, 0, Math.PI * 2); c.arc(55, 47, 2.2, 0, Math.PI * 2); c.fill();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const isHammer = !!(opts && opts.isHammer);
      if (slot === 'P') {
        c.fillStyle = isHammer ? '#36230a' : '#0f2847';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(24, 24, 14, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(27, 10); c.lineTo(17, 25); c.lineTo(25, 25); c.lineTo(21, 38); c.lineTo(32, 22); c.lineTo(24, 22); c.closePath(); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = isHammer ? '#36230a' : '#0f2847';
        c.fillRect(0, 0, w, h);
        if (isHammer) { c.strokeStyle = '#38bdf8'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 40); c.quadraticCurveTo(26, 8, 42, 34); c.stroke(); c.fillStyle = '#fde047'; c.fillRect(34, 30, 14, 10); } else { c.fillStyle = '#0284c7'; c.beginPath(); c.arc(28, 28, 15, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#7ef9ff'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(28, 28, 6, 0, Math.PI * 2); c.fill(); }
      } else if (slot === 'W') {
        c.fillStyle = isHammer ? '#0d3145' : '#362809';
        c.fillRect(0, 0, w, h);
        if (isHammer) { c.strokeStyle = '#7ef9ff'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(31, 12); c.lineTo(20, 28); c.lineTo(29, 28); c.lineTo(24, 44); c.lineTo(36, 26); c.lineTo(27, 26); c.closePath(); c.fill(); } else { c.strokeStyle = '#fde047'; c.lineWidth = 3.5; for (let k = 0; k < 3; k++) { const y = 16 + k * 12; c.beginPath(); c.moveTo(12, y); c.lineTo(38, y); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(43, y, 3.5, 0, Math.PI * 2); c.fill(); } }
      } else if (slot === 'E') {
        c.fillStyle = isHammer ? '#132a4a' : '#0b2e45';
        c.fillRect(0, 0, w, h);
        if (isHammer) { c.strokeStyle = '#7ef9ff'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(10, 38); c.lineTo(36, 16); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 12); c.lineTo(46, 14); c.lineTo(38, 28); c.stroke(); } else { c.strokeStyle = '#38bdf8'; c.lineWidth = 5; c.beginPath(); c.moveTo(14, 44); c.lineTo(14, 12); c.moveTo(42, 44); c.lineTo(42, 12); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 24); c.lineTo(42, 24); c.stroke(); }
      } else if (slot === 'R') {
        c.fillStyle = isHammer ? '#362409' : '#102e4a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = isHammer ? '#fde047' : '#38bdf8'; c.lineWidth = 4; c.beginPath(); c.moveTo(12, 42); c.lineTo(42, 12); c.stroke(); c.fillStyle = isHammer ? '#f59e0b' : '#7ef9ff'; if (isHammer) { c.fillRect(30, 8, 16, 12); } else { c.beginPath(); c.arc(40, 14, 8, 0, Math.PI * 2); c.fill(); } c.strokeStyle = '#e2e8f0'; c.lineWidth = 2; c.beginPath(); c.arc(28, 28, 17, 0.4, 2.3); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 19 * shScale, 9 * shScale, 0, 0, Math.PI * 2); c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      const stride = Math.sin(ch.walkCycle) * 6.5;
      c.scale(flip * sc, sc);

      // Piltover Red Cape
      const wave = Math.sin(performance.now() * 0.011) * 3.5;
      c.fillStyle = '#b91c1c';
      c.beginPath(); c.moveTo(-4, -33 + bob); c.quadraticCurveTo(-22, -20, -19, 2 + wave); c.lineTo(-5, 0 + bob); c.closePath(); c.fill();
      c.strokeStyle = '#eab308'; c.lineWidth = 1.6; c.stroke();

      // Boots
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(-4 - stride * 0.4, -1, 5.2, 10, 0.12, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(5 + stride * 0.4, -1, 5.2, 10, -0.12, 0, Math.PI * 2); c.fill();

      // Defender Hextech Suit & Gold Trim
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#334155';
      c.beginPath(); c.roundRect(-10, -35 + bob, 20, 26, 4); c.fill();
      c.fillStyle = '#b91c1c'; c.fillRect(-10, -35 + bob, 20, 6);
      c.fillStyle = '#eab308'; c.fillRect(-10, -23 + bob, 20, 3);
      c.fillStyle = '#38bdf8'; c.shadowColor = '#38bdf8'; c.shadowBlur = 8;
      c.beginPath(); c.arc(2, -28 + bob, 3.6, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;

      // Head & Swept Hair
      c.fillStyle = '#f2c8ad'; c.beginPath(); c.arc(1, -41 + bob, 8.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#452719';
      c.beginPath(); c.arc(0, -44 + bob, 8.8, Math.PI * 0.85, Math.PI * 2.08); c.lineTo(9, -43 + bob); c.lineTo(5, -47 + bob); c.closePath(); c.fill();
      c.fillStyle = '#0f172a'; c.fillRect(3, -43 + bob, 3.2, 2);

      // Mercury Weapon (Cannon vs Hammer)
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * ch.aaSwingDir : 0;
      const isHammer = ch.jayceForm === 'hammer';
      const charged = ch.jayceFormProc > 0 || ch.jayceWCharges > 0 || ch.jayceWTimer > 0;
      const hexCol = charged ? '#fde047' : '#38bdf8';
      c.save();
      if (isHammer) {
        c.translate(6, -22 + bob);
        c.rotate(-0.4 + swing * 1.15);
        c.strokeStyle = '#94a3b8'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(-4, 10); c.lineTo(14, -18); c.stroke();
        c.fillStyle = '#cbd5e1'; c.strokeStyle = '#eab308'; c.lineWidth = 1.8;
        c.beginPath(); c.roundRect(6, -25, 18, 12, 3); c.fill(); c.stroke();
        c.fillStyle = hexCol; c.shadowColor = hexCol; c.shadowBlur = 10;
        c.beginPath(); c.arc(15, -19, 3.8, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else {
        const recoil = ch.aaAnim > 0 ? -Math.sin((ch.aaAnim / 0.20) * Math.PI) * 3.5 : 0;
        c.translate(8 + recoil, -22 + bob);
        c.fillStyle = '#94a3b8'; c.strokeStyle = '#eab308'; c.lineWidth = 1.6;
        c.beginPath(); c.roundRect(-2, -6, 20, 10, 3); c.fill(); c.stroke();
        c.fillStyle = '#334155'; c.fillRect(14, -5, 8, 3); c.fillRect(14, 0, 8, 3);
        c.fillStyle = hexCol; c.shadowColor = hexCol; c.shadowBlur = 10;
        c.fillRect(4, -2.5, 11, 3);
        c.beginPath(); c.arc(22, -1, 3.2, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      }
      c.restore();

      c.restore();
    },
    championRings: [
      {
        order: 350,
        draw(c, ch, opp, api) {
        if (ch.jayceShredTimer > 0) {
          c.strokeStyle = 'rgba(250, 204, 21, 0.85)'; c.lineWidth = 2.2; c.setLineDash([4, 4]);
          c.beginPath(); c.ellipse(0, 5, 29, 13.5, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        }
        }
      },
      {
        order: 370,
        draw(c, ch, opp, api) {
        if (ch.id === 'jayce' && ch.jayceWTimer > 0) {
          const t = performance.now() * 0.016;
          c.save();
          c.strokeStyle = 'rgba(126, 249, 255, 0.78)'; c.fillStyle = 'rgba(56, 189, 248, 0.09)'; c.lineWidth = 2.2;
          c.setLineDash([8, 5]);
          c.beginPath(); c.ellipse(0, 2, 130, 130 * 0.62, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.setLineDash([]);
          c.strokeStyle = '#fde047'; c.lineWidth = 2.4;
          c.beginPath(); c.ellipse(0, 2, 42, 22, 0, t, t + Math.PI * 1.4); c.stroke();
          c.restore();
        }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.jayceShredTimer > 0) {
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(m.x, m.y - 8, m.r + 3, 0, Math.PI * 2); ctx.stroke();
      }
    },
    collectRenderItems(renderList, ctx, api) {
      for (const g of api.state.jayceGates) {
        renderList.push({
          y: g.cy,
          draw: () => {
            ctx.save();
            const a = clamp(g.life / 0.6, 0, 1);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.88 * a})`; ctx.lineWidth = 9; ctx.lineCap = 'round';
            ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
            ctx.beginPath(); ctx.moveTo(g.x1, g.y1); ctx.lineTo(g.x2, g.y2); ctx.stroke();
            ctx.strokeStyle = `rgba(253, 224, 71, ${0.72 * a})`; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(g.x1, g.y1 - 24); ctx.lineTo(g.x2, g.y2 - 24); ctx.stroke();
            const grad = ctx.createLinearGradient(g.cx, g.cy - 28, g.cx, g.cy + 4);
            grad.addColorStop(0, `rgba(186, 230, 253, ${0.12 * a})`);
            grad.addColorStop(1, `rgba(56, 189, 248, ${0.42 * a})`);
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.moveTo(g.x1, g.y1); ctx.lineTo(g.x2, g.y2); ctx.lineTo(g.x2, g.y2 - 28); ctx.lineTo(g.x1, g.y1 - 28); ctx.closePath(); ctx.fill();
            ctx.shadowBlur = 0;
            for (const [px, py] of [[g.x1, g.y1], [g.x2, g.y2]]) {
              ctx.fillStyle = '#334155'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 1.6;
              ctx.fillRect(px - 4, py - 32, 8, 34); ctx.strokeRect(px - 4, py - 32, 8, 34);
              ctx.fillStyle = '#7ef9ff'; ctx.beginPath(); ctx.arc(px, py - 33, 4.2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }
        });
      }
    },
    projectiles: {
      jayceAuto(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isProc ? '#fde047' : '#38bdf8'; ctx.shadowBlur = p.isProc ? 14 : 10;
        ctx.strokeStyle = p.isProc ? '#fde047' : '#7ef9ff'; ctx.lineWidth = p.isProc ? 4.8 : 3.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(9, 0, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      jayceQ(ctx, p, api) {
        const rOrb = p.boosted ? 17 : 11;
        ctx.shadowColor = p.boosted ? '#fde047' : '#38bdf8'; ctx.shadowBlur = p.boosted ? 22 : 14;
        ctx.fillStyle = p.boosted ? '#fbbf24' : '#0284c7';
        ctx.beginPath(); ctx.arc(0, 0, rOrb, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = p.boosted ? '#fef08a' : '#7ef9ff'; ctx.lineWidth = p.boosted ? 3.5 : 2.5; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, rOrb * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      jayceQBoom(ctx, s, a, api) {
        drawJayceRing(ctx, s, a);
      },
      jayceHammerQ(ctx, s, a, api) {
        drawJayceRing(ctx, s, a);
      },
      jayceSwap(ctx, s, a, api) {
        drawJayceRing(ctx, s, a);
      },
      jayceHammerE(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 12); ctx.rotate(s.angle);
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 18; ctx.lineWidth = 9 * a;
        ctx.beginPath(); ctx.arc(-16, 0, 48, -0.95, 0.95); ctx.stroke();
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.lineWidth = 4 * a;
        ctx.beginPath(); ctx.arc(-8, 0, 56, -0.75, 0.75); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.jayceWTimer > 0) return { priority: 380, text: `SẤM CHỚP (${ch.jayceWTimer.toFixed(1)}s)`, color: '#7ef9ff' };
      if (ch.jayceWCharges > 0) return { priority: 390, text: `TÍCH TỤ x${ch.jayceWCharges}`, color: '#fde047' };
      if (ch.jayceShredTimer > 0) return { priority: 400, text: `PHÁ GIÁP (${ch.jayceShredTimer.toFixed(1)}s)`, color: '#fde047' };
      return null;
    },
    sfx: {
      jayceAuto() { this.tone('triangle', 1020, 420, 0.08, 0.12); this.whoosh(2200, 860, 0.07, 0.11, 3.0); },
      jayceQ() { this.whoosh(2400, 520, 0.20, 0.22, 2.2); this.tone('sine', 780, 280, 0.18, 0.18); },
      jayceQBoost() { this.tone('sine', 920, 1680, 0.16, 0.20); this.whoosh(3000, 1200, 0.18, 0.22, 2.6); },
      jayceQBoom() { this.tone('sawtooth', 340, 76, 0.28, 0.28); this.whoosh(2200, 220, 0.26, 0.26, 1.4); },
      jayceW() { this.tone('sine', 840, 1320, 0.22, 0.18); this.whoosh(1400, 2600, 0.20, 0.18, 2.4); },
      jayceE() { this.tone('sine', 520, 1180, 0.20, 0.18); this.whoosh(1200, 2400, 0.18, 0.16, 2.5); },
      jayceHammerQ() { this.tone('sawtooth', 260, 68, 0.30, 0.30); this.whoosh(2100, 240, 0.26, 0.26, 1.4); },
      jayceHammerE() { this.tone('sawtooth', 380, 92, 0.28, 0.30); this.tone('sine', 1240, 320, 0.22, 0.20); },
      jayceTransform() { this.tone('triangle', 620, 1240, 0.16, 0.18); this.whoosh(1400, 2600, 0.14, 0.16, 2.8); }
    }
  });
})();
