(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawLeBlanc(c, ch, isClone = false, api) {
    c.save(); c.translate(ch.x, ch.y);
    if (!isClone) api.drawCommonGroundRings(c, ch);
    if (!isClone && ch.lbStealthTimer > 0 && ch === api.getPlayer()) c.globalAlpha = 0.42;

    const sc = isClone ? 1.0 : api.getChampScale(ch);
    const shScale = isClone ? 1.0 : clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
    c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 18 * shScale, 9 * shScale, 0, 0, Math.PI * 2); c.fill();

    if (!isClone && ch.lbStealthTimer > 0) {
      c.strokeStyle = 'rgba(232, 121, 249, 0.85)'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(0, 4, 24, 11, 0, 0, Math.PI * 2); c.stroke();
    }

    c.translate(0, isClone ? 0 : -ch.airborneZ);
    const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
    const bob = Math.sin(ch.walkCycle) * 2.2;
    c.scale(flip * sc, sc);

    // Royal Plum Cape
    const wave = Math.sin(performance.now() * 0.011 + (isClone ? 1.5 : 0)) * 4.5;
    c.fillStyle = '#581c87';
    c.beginPath(); c.moveTo(-4, -36 + bob); c.quadraticCurveTo(-22, -26 + wave * 0.5, -24, 4 + wave);
    c.lineTo(-4, 2 + bob); c.closePath(); c.fill();
    c.strokeStyle = '#facc15'; c.lineWidth = 1.6; c.stroke();

    const stride = Math.sin(ch.walkCycle) * 6.5;
    c.fillStyle = '#1e1b4b';
    c.beginPath(); c.ellipse(-4 - stride * 0.4, -1, 5.2, 10, 0.15, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(5 + stride * 0.4, -1, 5.2, 10, -0.15, 0, Math.PI * 2); c.fill();

    // Fitted Dress / Corset & Collar
    const hurt = !isClone && ch.hurtFlash > 0;
    c.fillStyle = hurt ? '#ffffff' : '#3b0764';
    c.beginPath(); c.moveTo(-8, -32 + bob); c.lineTo(8, -32 + bob); c.lineTo(10, -8 + bob); c.lineTo(-10, -8 + bob); c.closePath(); c.fill();
    c.fillStyle = '#facc15'; c.fillRect(-7, -20 + bob, 14, 3);
    c.fillStyle = '#e879f9'; c.beginPath(); c.moveTo(-9, -34 + bob); c.lineTo(0, -25 + bob); c.lineTo(9, -34 + bob); c.closePath(); c.fill();

    // Head, Dark Violet Hair & Gold-Horned Crown
    c.fillStyle = '#f5d0c5'; c.beginPath(); c.arc(1, -40 + bob, 8.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1e1b2e';
    c.beginPath(); c.arc(0, -42 + bob, 9.2, Math.PI * 0.78, Math.PI * 2.1); c.fill();
    c.beginPath(); c.moveTo(-7, -42 + bob); c.lineTo(-11, -30 + bob); c.lineTo(-4, -33 + bob); c.closePath(); c.fill();
    // Ornate Twin Crown Horns
    c.strokeStyle = '#facc15'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(-4, -46 + bob); c.quadraticCurveTo(-8, -56 + bob, -13, -58 + bob); c.moveTo(4, -46 + bob); c.quadraticCurveTo(9, -56 + bob, 14, -58 + bob); c.stroke();
    c.fillStyle = '#e879f9'; c.beginPath(); c.arc(1, -48 + bob, 2.8, 0, Math.PI * 2); c.fill();

    // Arcane Staff
    const aaAnim = isClone ? 0 : ch.aaAnim;
    const aaSwing = isClone ? 1 : ch.aaSwingDir;
    const swing = aaAnim > 0 ? Math.sin((aaAnim / 0.20) * Math.PI) * 1.25 * aaSwing : 0;
    c.save(); c.translate(10, -22 + bob); c.rotate(0.18 + swing);
    c.strokeStyle = '#eab308'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 18); c.lineTo(4, -22); c.stroke();
    c.strokeStyle = '#facc15'; c.lineWidth = 2;
    c.beginPath(); c.arc(4, -27, 6.5, Math.PI * 0.2, Math.PI * 0.8, true); c.stroke();
    c.fillStyle = '#e879f9'; c.shadowColor = '#c084fc'; c.shadowBlur = 10;
    c.beginPath(); c.arc(4, -27, 4.2, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0; c.restore();
    c.restore();
  }

  window.registerChampion({
    id: 'leblanc',
    label: 'LeBlanc',
    info: { role: 'Sát Thủ / Pháp Sư', res: 'NĂNG LƯỢNG', hp: 900, ad: 57, arm: 25, as: 0.80, spells: ['flash', 'ignite'] },
    growth: { hpG: 78, adG: 2.9, asG: 0.025, armG: 3.1, mrG: 1.5 },
    skills: {
      P: { name: 'Ảo Ảnh (Nội tại)', meta: 'Hồi: 35s | Khi máu <= 40%: Tàng hình 1s + Phân thân 6.5s', desc: 'Khi nhận sát thương khiến máu tụt xuống <= 40% (còn sống), LeBlanc lập tức tàng hình 1s và triệu hồi một Phân thân giả di chuyển đánh lạc hướng kẻ địch trong 6.5s.' },
      Q: { name: 'Ấn Ác Ý (Q)', meta: 'Hồi: 5.5s | 45 NL | Tầm: 350 px | Gắn ấn nổ thêm ST phép', desc: 'Phóng cầu ma thuật đuổi mục tiêu gây ST phép và gắn Ấn Ác Ý (3.5s). Kỹ năng tiếp theo của LeBlanc kích nổ Ấn gây thêm lượng lớn ST phép; hạ gục bằng Q hoặc nổ Ấn hoàn lại 45 NL & giảm 30% hồi chiêu Q.' },
      W: { name: 'Biến Ảnh (W)', meta: 'Hồi: 10s | 55 NL | Tầm: 245 px | Lướt dậm AoE, tái kích hoạt quay lại', desc: 'Để lại bệ ấn (4s) và lướt nhanh (xuyên Địa Chấn) dậm nổ ST phép diện rộng (112 px), kích nổ Ấn Ác Ý. Bấm W lần nữa sau 0.25s để dịch chuyển ngược về vị trí bệ ấn.' },
      E: { name: 'Sợi Xích Siêu Phàm (E)', meta: 'Hồi: 9.5s | 50 NL | Tầm: 375 px | Xích trói chân 1.5s sau 1.5s', desc: 'Bắn dây xích trói mục tiêu đầu tiên gây ST phép. Nếu giữ khoảng cách (<= 385 px) đủ 1.5s, dây xích nổ thêm ST phép (kích nổ Ấn) và Trói chân 1.5s (chặn di chuyển/lướt).' },
      R: { name: 'Mô Phỏng (R)', meta: 'Hồi: 22s | 0 NL | Tung lại phiên bản cường hóa của chiêu Q/W/E vừa dùng', desc: 'Mô phỏng và cường hóa chiêu cơ bản gần nhất vừa dùng: R-Q nổ Ấn cực mạnh; R-W lướt bệ ấn độc lập; R-E bắn xích trói sát thương cao. Bị khóa tới khi tung một chiêu Q/W/E đầu tiên.' }
    },
    portraitBg: '#4c105e',
    drawPortrait(c) {
      c.fillStyle = '#2e0845'; c.beginPath(); c.ellipse(48, 56, 36, 38, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#581c87'; c.beginPath(); c.moveTo(14, 68); c.lineTo(36, 86); c.lineTo(60, 86); c.lineTo(82, 68); c.lineTo(84, 96); c.lineTo(12, 96); c.closePath(); c.fill();
      c.strokeStyle = '#facc15'; c.lineWidth = 2.4; c.stroke();
      c.fillStyle = '#f5d0c5'; c.beginPath(); c.ellipse(48, 50, 15, 19, 0, 0, Math.PI * 2); c.fill();
      // Under-eye Black Rose markings
      c.fillStyle = '#a855f7';
      c.beginPath(); c.moveTo(39, 51); c.lineTo(42, 57); c.lineTo(36, 55); c.closePath();
      c.moveTo(57, 51); c.lineTo(60, 55); c.lineTo(54, 57); c.closePath(); c.fill();
      c.fillStyle = '#e879f9'; c.beginPath(); c.arc(40, 47, 2.5, 0, Math.PI * 2); c.arc(56, 47, 2.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#be185d'; c.beginPath(); c.ellipse(48, 61, 4.5, 1.8, 0, 0, Math.PI * 2); c.fill();
      // Bobbed dark violet hair
      c.fillStyle = '#1e1b2e';
      c.beginPath(); c.moveTo(22, 58); c.quadraticCurveTo(22, 20, 48, 22); c.quadraticCurveTo(74, 20, 74, 58); c.lineTo(64, 42); c.lineTo(48, 36); c.lineTo(32, 42); c.closePath(); c.fill();
      // Twin-horned golden crown headdress
      c.strokeStyle = '#facc15'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(34, 34); c.quadraticCurveTo(24, 18, 16, 12); c.moveTo(62, 34); c.quadraticCurveTo(72, 18, 80, 12); c.stroke();
      c.fillStyle = '#e879f9'; c.shadowColor = '#f0abfc'; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(48, 20); c.lineTo(54, 30); c.lineTo(48, 38); c.lineTo(42, 30); c.closePath(); c.fill();
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#2e0845';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#e879f9'; c.lineWidth = 2.5; c.beginPath(); c.arc(19, 24, 9, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#facc15'; c.beginPath(); c.arc(29, 24, 9, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#f0abfc'; c.beginPath(); c.arc(24, 24, 4, 0, Math.PI * 2); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#2d0a3d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#e879f9'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 13, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(28, 11); c.lineTo(36, 28); c.lineTo(28, 45); c.lineTo(20, 28); c.closePath(); c.fill(); c.fillStyle = '#a855f7'; c.beginPath(); c.arc(28, 28, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#2b0d42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#c084fc'; c.lineWidth = 3; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(12, 42); c.lineTo(38, 18); c.stroke(); c.setLineDash([]); c.strokeStyle = '#e879f9'; c.lineWidth = 2.8; c.beginPath(); c.arc(14, 40, 6, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#f0abfc'; c.beginPath(); c.arc(40, 16, 8, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#240b3b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d8b4fe'; c.lineWidth = 3.5; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(10, 46); c.lineTo(42, 14); c.stroke(); c.setLineDash([]); c.fillStyle = '#e879f9'; c.beginPath(); c.arc(28, 28, 6.5, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#facc15'; c.lineWidth = 2; c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#33083b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f472b6'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#facc15'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(18, 22); c.lineTo(28, 14); c.lineTo(38, 22); c.lineTo(28, 42); c.closePath(); c.stroke(); c.fillStyle = '#f0abfc'; c.beginPath(); c.arc(28, 26, 4.5, 0, Math.PI * 2); c.fill();
      }
    },
    draw(c, ch, api) {
      drawLeBlanc(c, ch, false, api);
    },
    championRings: [
      {
        order: 210,
        draw(c, ch, opp, api) {
        if (ch.lbQMark && ch.lbQMark.timer > 0) {
          const t = performance.now() * 0.008;
          c.save();
          c.translate(0, -56 - ch.airborneZ);
          c.rotate(Math.sin(t) * 0.16);
          c.strokeStyle = ch.lbQMark.isMimic ? '#f472b6' : '#e879f9';
          c.fillStyle = ch.lbQMark.isMimic ? 'rgba(244, 114, 182, 0.36)' : 'rgba(192, 132, 252, 0.36)';
          c.shadowColor = '#e879f9'; c.shadowBlur = 10; c.lineWidth = 2;
          c.beginPath(); c.moveTo(0, -10); c.lineTo(8, 0); c.lineTo(0, 10); c.lineTo(-8, 0); c.closePath(); c.fill(); c.stroke();
          c.shadowBlur = 0;
          c.restore();
        }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.lbQMark && m.lbQMark.timer > 0) {
        ctx.save(); ctx.translate(m.x, m.y - 34);
        ctx.strokeStyle = m.lbQMark.isMimic ? '#f472b6' : '#e879f9';
        ctx.fillStyle = m.lbQMark.isMimic ? 'rgba(244,114,182,0.36)' : 'rgba(192,132,252,0.36)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, 0); ctx.lineTo(0, 6); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    },
    groundFx: [
      {
        order: 70,
        draw(ctx, api) {
        for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
          if (!ch || !ch.alive || ch.id !== 'leblanc') continue;
          for (const padObj of [{ pad: ch.lbWPad, col: '#c084fc', label: 'W' }, { pad: ch.lbRPad, col: '#f472b6', label: 'R' }]) {
            if (!padObj.pad) continue;
            const pd = padObj.pad;
            const frac = clamp(pd.life / pd.maxLife, 0, 1);
            ctx.save(); ctx.translate(pd.x, pd.y);
            ctx.fillStyle = padObj.label === 'R' ? 'rgba(244, 114, 182, 0.18)' : 'rgba(192, 132, 252, 0.18)';
            ctx.beginPath(); ctx.ellipse(0, 2, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = padObj.col; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.ellipse(0, 2, 24, 12, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
            ctx.fillStyle = padObj.col; ctx.globalAlpha = 0.72;
            ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-9, -18); ctx.lineTo(0, -24); ctx.lineTo(9, -18); ctx.lineTo(6, -4); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 1; ctx.font = 'bold 9.5px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
            ctx.fillText(padObj.label, 0, -9);
            ctx.restore();
          }
        }

        for (const tc of api.state.lbChains) {
          if (!tc.owner.alive || !tc.target.alive) continue;
          const pct = clamp(1 - tc.timer / tc.maxTimer, 0, 1);
          ctx.save();
          ctx.strokeStyle = tc.isMimic ? '#f472b6' : '#c084fc';
          ctx.shadowColor = tc.isMimic ? '#ec4899' : '#a855f7';
          ctx.shadowBlur = 10 + pct * 8;
          ctx.lineWidth = 2.5 + pct * 2.5;
          ctx.setLineDash([8, 4]);
          ctx.beginPath();
          ctx.moveTo(tc.owner.x, tc.owner.y - 16);
          ctx.lineTo(tc.target.x, tc.target.y - 14);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.4 + pct * 0.5})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(tc.target.x, tc.target.y - 14, tc.target.r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); ctx.stroke();
          ctx.shadowBlur = 0; ctx.restore();
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const cl of api.state.lbClones) {
        if (!cl.alive) continue;
        renderList.push({ y: cl.y, draw: () => drawLeBlanc(ctx, cl, true, api) });
      }
    },
    projectiles: {
      lbAuto(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#e879f9'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#f0abfc';
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(2, 0, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      lbQ(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isMimic ? '#f472b6' : '#c084fc'; ctx.shadowBlur = 14;
        ctx.fillStyle = p.isMimic ? '#f472b6' : '#e879f9';
        ctx.beginPath(); ctx.arc(0, 0, p.isMimic ? 10 : 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      lbE(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isMimic ? '#f472b6' : '#a855f7'; ctx.shadowBlur = 12;
        ctx.strokeStyle = p.isMimic ? '#f9a8d4' : '#d8b4fe'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(8, 0); ctx.stroke();
        ctx.fillStyle = p.isMimic ? '#f472b6' : '#c084fc';
        ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(2, -5.5); ctx.lineTo(5, 0); ctx.lineTo(2, 5.5); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      lbWSlam(ctx, s, a, api) {
        ctx.strokeStyle = s.isMimic ? `rgba(244, 114, 182, ${a})` : `rgba(192, 132, 252, ${a})`;
        ctx.fillStyle = s.isMimic ? `rgba(219, 39, 119, ${0.22 * a})` : `rgba(147, 51, 234, ${0.22 * a})`;
        ctx.shadowColor = s.isMimic ? '#f472b6' : '#c084fc'; ctx.shadowBlur = 18; ctx.lineWidth = 7 * a;
        const rad = (s.radius || 112) * (1.06 - a * 0.24);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      },
      lbQPop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(232, 121, 249, ${a})`; ctx.shadowColor = '#f0abfc'; ctx.shadowBlur = 18; ctx.lineWidth = 6 * a;
        const rad = 16 + (1 - a) * 34;
        ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.lineWidth = 3 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, rad * 0.62, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    minimap: [
      {
        stage: 'post',
        draw(mc, mw, mh, W, H, is1v1, api) {
        for (const cl of api.state.lbClones) {
          if (!cl.alive) continue;
          const mx = (cl.x / W) * mw, my = (cl.y / H) * mh;
          mc.fillStyle = cl.team === 'blue' ? '#0ea5e9' : '#dc2626';
          mc.strokeStyle = '#ffffff'; mc.lineWidth = is1v1 ? 1.8 : 1.6;
          mc.beginPath(); mc.arc(mx, my, is1v1 ? 5.5 : 5.2, 0, Math.PI * 2); mc.fill(); mc.stroke();
        }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return ch.lbStealthTimer > 0 ? { priority: 150, text: `TÀNG HÌNH (${ch.lbStealthTimer.toFixed(1)}s)`, color: '#e879f9' } : null;
    },
    sfx: {
      lbMirror() { this.tone('sine', 780, 1360, 0.24, 0.18); this.whoosh(1800, 620, 0.22, 0.22, 2.6); },
      lbQ() { this.tone('sine', 620, 1280, 0.16, 0.16); this.whoosh(2200, 920, 0.15, 0.18, 2.8); },
      lbQPop() { this.tone('triangle', 1420, 540, 0.20, 0.24); this.tone('sine', 880, 1640, 0.16, 0.18); this.whoosh(2800, 420, 0.22, 0.24, 2.0); },
      lbW() { this.whoosh(2400, 520, 0.18, 0.26, 2.5); this.tone('sine', 420, 1180, 0.16, 0.18); },
      lbWBack() { this.tone('sine', 1360, 680, 0.14, 0.20); this.whoosh(1900, 740, 0.14, 0.22, 3.0); },
      lbE() { this.whoosh(2100, 460, 0.20, 0.20, 2.4); this.tone('triangle', 920, 380, 0.16, 0.15); },
      lbERoot() { this.tone('sawtooth', 580, 220, 0.24, 0.22); this.tone('sine', 1240, 620, 0.20, 0.18); },
      lbR() { this.tone('sine', 520, 1480, 0.28, 0.20); this.whoosh(1100, 2600, 0.28, 0.24, 2.4); }
    }
  });
})();
