(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawDemacianFlag(c, f) {
    c.save(); c.translate(f.x, f.y);
    const alpha = clamp(f.life / 0.8, 0, 1);
    c.globalAlpha = alpha;
    c.strokeStyle = 'rgba(250, 204, 21, 0.35)'; c.lineWidth = 1.6; c.setLineDash([7, 6]);
    c.beginPath(); c.arc(0, 0, 240, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 4, 15, 7.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fbbf24'; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(0, 3, 20, 10, 0, 0, Math.PI * 2); c.stroke();

    const dropY = f.dropAnim > 0 ? (f.dropAnim / 0.16) * 58 : 0;
    c.translate(0, -dropY);

    c.strokeStyle = '#ca8a04'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -64); c.stroke();
    c.fillStyle = '#fde047';
    c.beginPath(); c.moveTo(0, -76); c.lineTo(6, -62); c.lineTo(0, -56); c.lineTo(-6, -62); c.closePath(); c.fill();

    const wave = Math.sin(performance.now() * 0.011) * 4;
    c.fillStyle = '#1e3a8a';
    c.beginPath();
    c.moveTo(1, -60); c.quadraticCurveTo(18, -58 + wave * 0.5, 30, -55 + wave);
    c.lineTo(25, -36 + wave); c.lineTo(31, -24 + wave);
    c.quadraticCurveTo(15, -28 + wave * 0.4, 1, -28); c.closePath(); c.fill();
    c.strokeStyle = '#facc15'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#fde047';
    c.beginPath(); c.moveTo(10, -47); c.lineTo(18, -42 + wave * 0.4); c.lineTo(10, -37); c.closePath(); c.fill();
    c.restore();
  }

  function drawCataclysmPillar(c, x, y, h, w, alpha) {
    c.save(); c.translate(x, y); c.globalAlpha = alpha;
    c.fillStyle = 'rgba(10, 8, 6, 0.5)';
    c.beginPath(); c.ellipse(0, 5, w * 0.65, w * 0.32, 0, 0, Math.PI * 2); c.fill();
    const rg = c.createLinearGradient(-w / 2, -h, w / 2, 4);
    rg.addColorStop(0, '#92400e');
    rg.addColorStop(0.35, '#78716c');
    rg.addColorStop(0.75, '#44403c');
    rg.addColorStop(1, '#292524');
    c.fillStyle = rg;
    c.beginPath();
    c.moveTo(-w * 0.55, 5);
    c.lineTo(-w * 0.42, -h * 0.72);
    c.lineTo(-w * 0.1, -h);
    c.lineTo(w * 0.36, -h * 0.8);
    c.lineTo(w * 0.55, 5);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(250, 204, 21, 0.72)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-w * 0.1, -h + 2); c.lineTo(w * 0.05, -h * 0.4); c.lineTo(-w * 0.12, 3); c.stroke();
    c.restore();
  }

  window.registerChampion({
    id: 'jarvaniv',
    label: 'Jarvan IV',
    info: { role: 'Đấu Sĩ / Mở Giao Tranh', res: 'NĂNG LƯỢNG', hp: 1070, ad: 67, arm: 37, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 92, adG: 4.0, asG: 0.029, armG: 3.8, mrG: 1.9 },
    skills: {
      P: { name: 'Thương Thuật', meta: 'Nội tại | +8% Máu hiện tại thành ST vật lý', desc: 'Đòn đánh thường đầu tiên lên mỗi mục tiêu (tướng hoặc lính) gây thêm sát thương vật lý bằng 8% Máu hiện tại của mục tiêu (hồi 6s trên tướng địch, 3s trên lính).' },
      Q: { name: 'Giáng Long Kích (Q)', meta: 'Hồi: 6.0s | 45 NL | Phá 22% Giáp & Combo E-Q Hất Tung', desc: 'Đâm thương theo đường thẳng (280 px) gây sát thương vật lý (tăng theo cấp + 110% SMCK) và giảm 22% Giáp địch trong 3.5s. Nếu mũi thương chạm vào Hoàng Kỳ Demacia (E), Jarvan lao tới lá cờ, Hất Tung mọi kẻ địch trên đường đi trong 0.85s!' },
      W: { name: 'Hoàng Kim Giáp (W)', meta: 'Hồi: 10s | 30 NL | Làm chậm 32% & Tạo Lá Chắn', desc: 'Phóng hào quang hoàng kim (185 px) làm chậm kẻ địch xung quanh 32% trong 2s và tạo Lá Chắn (95 + 10/cấp, cộng thêm 45 + 1.5% Máu tối đa khi trúng tướng địch) trong 3.5s.' },
      E: { name: 'Hoàng Kỳ Demacia (E)', meta: 'Hồi: 11s | 55 NL | Nội tại +16% TĐĐ & Hào quang +16% TĐĐ', desc: 'Nội tại: Tăng vĩnh viễn +16% Tốc Độ Đánh. Kích hoạt: Phóng cờ Demacia (tầm 340 px) gây sát thương phép diện rộng. Cờ tồn tại 7.5s, tăng thêm +16% Tốc Độ Đánh (tổng +32%) khi đứng gần và là điểm neo cho combo E-Q!' },
      R: { name: 'Đại Địa Chấn (R)', meta: 'Hồi: 30s | 80 NL | Nhốt kẻ địch trong đấu trường 3.5s', desc: 'Nhảy không thể cản phá tới tướng địch (tầm 340 px) gây sát thương vật lý lớn (tăng theo cấp + 125% SMCK) và dựng vòng địa hình đất đá không thể đi bộ vượt qua trong 3.5s. Ấn R lần hai để phá tường sớm!' }
    },
    portraitBg: '#713f12',
    drawPortrait(c) {
      c.fillStyle = '#1e3a8a'; c.beginPath(); c.arc(48, 92, 38, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#d4af37';
      c.beginPath(); c.moveTo(8, 72); c.lineTo(26, 56); c.lineTo(34, 92); c.lineTo(12, 92); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(88, 72); c.lineTo(70, 56); c.lineTo(62, 92); c.lineTo(84, 92); c.closePath(); c.fill();
      c.fillStyle = '#dfb08c'; c.beginPath(); c.ellipse(48, 52, 16, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#291d14'; c.fillRect(38, 63, 20, 7);
      c.fillStyle = '#ca8a04'; c.beginPath(); c.arc(48, 39, 19, Math.PI * 0.92, Math.PI * 2.08); c.fill();
      c.fillStyle = '#fde047';
      c.beginPath(); c.moveTo(26, 38); c.lineTo(18, 16); c.lineTo(35, 29); c.lineTo(48, 10); c.lineTo(61, 29); c.lineTo(78, 16); c.lineTo(70, 38); c.closePath(); c.fill();
      c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(44, 24); c.lineTo(52, 24); c.lineTo(48, 36); c.closePath(); c.fill();
      c.strokeStyle = '#1f2937'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(37, 46); c.lineTo(45, 48); c.moveTo(59, 46); c.lineTo(51, 48); c.stroke();
      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(41, 51, 2, 0, Math.PI * 2); c.arc(55, 51, 2, 0, Math.PI * 2); c.fill();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#3b2408';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 38); c.lineTo(36, 12); c.stroke(); c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(38, 10); c.lineTo(25, 13); c.lineTo(35, 23); c.closePath(); c.fill(); c.strokeStyle = '#f97316'; c.lineWidth = 2; c.beginPath(); c.arc(32, 16, 10, 0, Math.PI * 2); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#3d2108';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 48); c.lineTo(44, 12); c.stroke(); c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(49, 7); c.lineTo(30, 12); c.lineTo(44, 26); c.closePath(); c.fill(); c.strokeStyle = '#f97316'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 34); c.lineTo(36, 12); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#362609';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.arc(28, 28, 18, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(250, 204, 21, 0.34)'; c.fill(); c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(18, 18); c.lineTo(38, 18); c.lineTo(35, 34); c.lineTo(28, 42); c.lineTo(21, 34); c.closePath(); c.fill(); c.strokeStyle = '#fde047'; c.lineWidth = 2; c.stroke();
      } else if (slot === 'E') {
        c.fillStyle = '#10244a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.moveTo(18, 48); c.lineTo(18, 10); c.stroke(); c.fillStyle = '#2563eb'; c.beginPath(); c.moveTo(20, 12); c.lineTo(44, 17); c.lineTo(39, 27); c.lineTo(44, 36); c.lineTo(20, 34); c.closePath(); c.fill(); c.strokeStyle = '#facc15'; c.lineWidth = 1.6; c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#361909';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d97706'; c.lineWidth = 5; c.beginPath(); c.arc(28, 30, 17, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; c.beginPath(); c.moveTo(28 + Math.cos(a) * 11, 30 + Math.sin(a) * 11); c.lineTo(28 + Math.cos(a) * 20, 30 + Math.sin(a) * 20); c.stroke(); } c.fillStyle = '#fef08a'; c.beginPath(); c.arc(28, 30, 4, 0, Math.PI * 2); c.fill();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)'; c.beginPath(); c.ellipse(0, 7, 25 * shScale, 12 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.shield > 0) {
        c.strokeStyle = 'rgba(253, 224, 71, 0.92)'; c.fillStyle = 'rgba(250, 204, 21, 0.16)'; c.lineWidth = 2.6;
        c.beginPath(); c.arc(0, -18 - ch.airborneZ, 36, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 2.5;
      c.scale(flip * sc, sc);
      const wave = Math.sin(performance.now() * 0.0085) * 6;
      c.fillStyle = '#1e3a8a';
      c.beginPath();
      c.moveTo(-6, -34 + bob); c.quadraticCurveTo(-26, -24 + wave, -42, -6 + wave * 1.2);
      c.lineTo(-22, -2 + wave * 0.8); c.quadraticCurveTo(-12, -12, -8, -20 + bob); c.closePath(); c.fill();
      c.strokeStyle = '#d4af37'; c.lineWidth = 1.6; c.stroke();
      const stride = Math.sin(ch.walkCycle) * 7;
      c.fillStyle = '#334155';
      c.beginPath(); c.ellipse(-7 - stride * 0.4, -2, 8.5, 12.5, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(7 + stride * 0.4, -1, 8.5, 12.5, -0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ca8a04'; c.fillRect(-11 - stride * 0.4, 2, 10, 7); c.fillRect(3 + stride * 0.4, 3, 10, 7);
      c.fillStyle = '#1d4ed8'; c.beginPath(); c.moveTo(-14, -14 + bob); c.lineTo(14, -14 + bob); c.lineTo(10, 2 + bob); c.lineTo(-10, 2 + bob); c.closePath(); c.fill();
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#d4af37'; c.beginPath(); c.roundRect(-15, -36 + bob, 30, 26, 7); c.fill();
      if (ch.hurtFlash <= 0) {
        c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(-7, -33 + bob); c.lineTo(7, -33 + bob); c.lineTo(0, -17 + bob); c.closePath(); c.fill();
        c.fillStyle = '#fde047'; c.fillRect(-15, -16 + bob, 30, 4);
      }
      c.fillStyle = '#eab308'; c.strokeStyle = '#713f12'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-21, -30 + bob); c.lineTo(-16, -42 + bob); c.lineTo(-7, -34 + bob); c.lineTo(-12, -23 + bob); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(21, -30 + bob); c.lineTo(16, -42 + bob); c.lineTo(7, -34 + bob); c.lineTo(12, -23 + bob); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#dfb08c'; c.beginPath(); c.arc(1, -42 + bob, 9.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ca8a04'; c.beginPath(); c.arc(0, -45 + bob, 10.5, Math.PI * 0.9, Math.PI * 2.1); c.fill();
      c.fillStyle = '#fde047';
      c.beginPath();
      c.moveTo(-9, -46 + bob); c.lineTo(-13, -58 + bob); c.lineTo(-4, -50 + bob);
      c.lineTo(1, -60 + bob); c.lineTo(6, -50 + bob); c.lineTo(13, -57 + bob); c.lineTo(9, -46 + bob);
      c.closePath(); c.fill();
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.4 * ch.aaSwingDir : 0;
      const thrustOff = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 14 : 0;
      c.save(); c.translate(10 + thrustOff * 0.45, -22 + bob); c.rotate(-0.24 + swing * 0.4);
      c.strokeStyle = '#78350f'; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, 4); c.lineTo(28, -7); c.stroke();
      c.shadowColor = api.isNearJ4Flag(ch) ? '#fde047' : '#ca8a04'; c.shadowBlur = api.isNearJ4Flag(ch) ? 14 : 7;
      c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(22, -10); c.lineTo(58, -14); c.lineTo(25, -1); c.closePath(); c.fill();
      c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(26, -7); c.lineTo(42, -10); c.lineTo(27, -4); c.closePath(); c.fill();
      c.fillStyle = '#eab308';
      c.beginPath(); c.moveTo(22, -10); c.lineTo(16, -18); c.lineTo(29, -11); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(24, -2); c.lineTo(18, 6); c.lineTo(30, -3); c.closePath(); c.fill();
      c.shadowBlur = 0; c.restore(); c.restore();
    },
    championRings: [
      {
        order: 110,
        draw(c, ch, opp, api) {
        if (ch.j4ShredTimer > 0) {
          c.strokeStyle = 'rgba(251, 191, 36, 0.78)'; c.lineWidth = 2; c.setLineDash([4, 4]);
          c.beginPath(); c.ellipse(0, 5, 28, 13, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        }
        }
      }
    ],
    groundFx: [
      {
        order: 10,
        draw(ctx, api) {
        for (const ct of api.state.cataclysms) {
          const alpha = clamp(ct.life / 0.5, 0, 1);
          ctx.save();
          const cg = ctx.createRadialGradient(ct.x, ct.y, 18, ct.x, ct.y, ct.r);
          cg.addColorStop(0, `rgba(217, 119, 6, ${0.14 * alpha})`);
          cg.addColorStop(0.85, `rgba(120, 53, 15, ${0.26 * alpha})`);
          cg.addColorStop(1, `rgba(250, 204, 21, ${0.38 * alpha})`);
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.arc(ct.x, ct.y, ct.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(250, 204, 21, ${0.65 * alpha})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(ct.x, ct.y, ct.r, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        }
      },
      {
        order: 130,
        draw(ctx, api) {
        const pl = api.getPlayer();
        for (const f of api.state.j4Flags) {
          if (f.owner === pl && pl.alive && pl.cds.Q <= 0 && api.dist(pl.x, pl.y, f.x, f.y) <= 325) {
            ctx.save(); ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.50)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(pl.x, pl.y - 14); ctx.lineTo(f.x, f.y - 14); ctx.stroke();
            ctx.restore();
          }
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const ct of api.state.cataclysms) {
        const alpha = clamp(ct.life / 0.45, 0, 1);
        const count = 20;
        for (let k = 0; k < count; k++) {
          const ang = (k / count) * Math.PI * 2;
          const px = ct.x + Math.cos(ang) * ct.r;
          const py = ct.y + Math.sin(ang) * ct.r;
          const h = 38 + (k % 3) * 10;
          const w = 32 + (k % 2) * 6;
          renderList.push({ y: py, draw: () => drawCataclysmPillar(ctx, px, py, h, w, alpha) });
        }
      }
      for (const f of api.state.j4Flags) renderList.push({ y: f.y, draw: () => drawDemacianFlag(ctx, f) });
    },
    slashFx: {
      j4Lance(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(250, 204, 21, ${a})`; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 18;
        ctx.lineWidth = 14 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      j4Aegis(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.fillStyle = `rgba(250, 204, 21, ${0.14 * a})`;
        ctx.lineWidth = 6 * a;
        const rad = s.r * (1.05 - a * 0.45);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      },
      j4CatImpact(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#d97706'; ctx.shadowBlur = 24;
        ctx.lineWidth = 12 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1.08 - a * 0.25), 0, Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    minimap: [
      {
        stage: 'pre',
        draw(mc, mw, mh, W, H, is1v1, api) {
        for (const ct of api.state.cataclysms) {
          mc.strokeStyle = '#fde047'; mc.lineWidth = is1v1 ? 1.8 : 1.6;
          mc.beginPath(); mc.arc((ct.x / W) * mw, (ct.y / H) * mh, (ct.r / W) * mw, 0, Math.PI * 2); mc.stroke();
        }
        for (const f of api.state.j4Flags) {
          mc.fillStyle = '#facc15';
          mc.fillRect((f.x / W) * mw - 2, (f.y / H) * mh - 4, 4, 8);
        }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return ch.j4ShredTimer > 0 ? { priority: 240, text: 'VỠ GIÁP (-22%)', color: '#fbbf24' } : null;
    },
    sfx: {
      j4Lance() { this.whoosh(2700, 540, 0.22, 0.28, 2.8); this.tone('triangle', 1120, 290, 0.15, 0.17); },
      j4Flag() { this.tone('triangle', 860, 240, 0.18, 0.20); this.tone('sine', 520, 1040, 0.16, 0.14); this.whoosh(1500, 380, 0.18, 0.22, 2.2); },
      j4Aegis() { this.tone('sine', 340, 740, 0.26, 0.18); this.whoosh(1200, 420, 0.22, 0.20, 2.0); },
      j4Cataclysm() {
        this.whoosh(1600, 95, 0.65, 0.38, 1.1);
        this.tone('sawtooth', 145, 42, 0.62, 0.32);
        this.tone('square', 92, 36, 0.54, 0.20);
      }
    }
  });
})();
