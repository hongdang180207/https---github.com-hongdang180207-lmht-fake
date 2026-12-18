(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawIcePillar(c, p) {
    c.save(); c.translate(p.x, p.y);
    const alpha = clamp(p.life / 0.6, 0, 1); c.globalAlpha = alpha;
    const sg = c.createRadialGradient(0, 0, p.r, 0, 0, p.slowR);
    sg.addColorStop(0, 'rgba(56, 189, 248, 0.26)'); sg.addColorStop(0.8, 'rgba(14, 165, 233, 0.14)'); sg.addColorStop(1, 'rgba(14, 165, 233, 0)');
    c.fillStyle = sg; c.beginPath(); c.ellipse(0, 4, p.slowR, p.slowR * 0.62, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(125, 211, 252, 0.55)'; c.lineWidth = 1.5; c.setLineDash([6, 5]); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(5, 18, 32, 0.55)'; c.beginPath(); c.ellipse(0, 6, p.r + 6, (p.r + 6) * 0.55, 0, 0, Math.PI * 2); c.fill();
    const pg = c.createLinearGradient(-22, -72, 24, 10);
    pg.addColorStop(0, '#e0f2fe'); pg.addColorStop(0.45, '#38bdf8'); pg.addColorStop(1, '#0369a1');
    c.fillStyle = pg; c.shadowColor = '#38bdf8'; c.shadowBlur = 12;
    c.beginPath(); c.moveTo(-26, 6); c.lineTo(-22, -32); c.lineTo(-10, -54); c.lineTo(2, -76); c.lineTo(14, -48); c.lineTo(24, -36); c.lineTo(26, 6); c.quadraticCurveTo(0, 16, -26, 6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(240, 249, 255, 0.78)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(2, -74); c.lineTo(-4, -22); c.lineTo(-12, 8); c.moveTo(2, -74); c.lineTo(10, -18); c.lineTo(14, 7); c.stroke();
    c.shadowBlur = 0; c.restore();
  }

  window.registerChampion({
    id: 'trundle',
    label: 'Trundle',
    info: { role: 'Đấu Sĩ / Khắc Chế', res: 'NĂNG LƯỢNG', hp: 1140, ad: 70, arm: 38, as: 0.85, spells: ['flash', 'ghost'] },
    growth: { hpG: 98, adG: 4.4, asG: 0.029, armG: 4.0, mrG: 2.0 },
    skills: {
      P: { name: 'Cống Phẩm Đại Vương', meta: 'Nội tại | Hồi máu khi lính địch chết gần!', desc: 'Mỗi khi lính địch chết gần Trundle, hắn hồi 6% máu tối đa của chúng (và 4 máu/s + hút máu khi cắn Q tăng theo cấp). Mọi nguồn hồi máu tăng +25% trong vùng băng W!' },
      Q: { name: 'Nhai Nuốt (Q)', meta: 'Hồi: 3.8s | 20 NL | Cắn được cả Trụ!', desc: 'Cắn tướng, lính hoặc TRỤ (tái tạo đánh thường) gây sát thương tăng theo cấp + 112% SMCK, đồng thời tăng SMCK bản thân và giảm -12 SMCK của tướng địch trong 5s.' },
      W: { name: 'Vương Quốc Băng Hàn (W)', meta: 'Hồi: 13s | 40 NL | Phá trụ thần tốc', desc: 'Phủ băng vùng rộng trong 7s, nhận +52% Tốc Độ Đánh, +30% Tốc Độ Di Chuyển và +25% hồi máu từ mọi nguồn.' },
      E: { name: 'Cột Băng (E)', meta: 'Hồi: 14s | 60 NL | Địa hình chặn đường', desc: 'Dựng cột Chân Băng trong 5.5s chặn đường, Đẩy Lùi kẻ đứng trên tâm và Làm Chậm 38% kẻ địch xung quanh.' },
      R: { name: 'Chinh Phục (R)', meta: 'Hồi: 32s | 80 NL | Hút 40% Giáp & KP', desc: 'Hút sinh lực tướng địch gây 20% Máu tối đa thành sát thương phép, hồi máu tương ứng và đánh cắp 40% Giáp + Kháng Phép trong 6.5s.' }
    },
    portraitBg: '#134e6f',
    drawPortrait(c) {
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(48, 86, 36, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#be185d'; c.beginPath(); c.moveTo(16, 46); c.lineTo(14, 22); c.lineTo(30, 30); c.lineTo(36, 10); c.lineTo(50, 24); c.lineTo(64, 12); c.lineTo(70, 28); c.lineTo(82, 24); c.lineTo(78, 48); c.closePath(); c.fill();
      c.fillStyle = '#1e6e78'; c.beginPath(); c.ellipse(48, 49, 20, 22, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e11d48'; c.beginPath(); c.moveTo(34, 62); c.lineTo(62, 62); c.lineTo(48, 84); c.closePath(); c.fill();
      c.fillStyle = '#477c87'; c.beginPath(); c.ellipse(48, 52, 8, 5.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1f0b14'; c.beginPath(); c.roundRect(35, 58, 26, 9, 3); c.fill();
      c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(37, 66); c.lineTo(40, 58); c.lineTo(43, 66); c.moveTo(53, 66); c.lineTo(56, 58); c.lineTo(59, 66); c.fill();
      c.fillStyle = '#38bdf8'; c.shadowColor = '#38bdf8'; c.shadowBlur = 10; c.beginPath(); c.arc(38, 43, 3.6, 0, Math.PI * 2); c.arc(58, 43, 3.6, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#0b2d36';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(10, 34); c.lineTo(12, 18); c.lineTo(19, 24); c.lineTo(24, 13); c.lineTo(29, 24); c.lineTo(36, 18); c.lineTo(38, 34); c.closePath(); c.fill(); c.fillStyle = '#4ade80'; c.fillRect(22, 23, 4, 10); c.fillRect(19, 26, 10, 4);
      } else if (slot === 'Q') {
        c.fillStyle = '#0b2b3d';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(10, 14); c.lineTo(18, 28); c.lineTo(24, 14); c.lineTo(28, 24); c.lineTo(32, 14); c.lineTo(38, 28); c.lineTo(46, 14); c.fill(); c.fillStyle = '#7dd3fc'; c.beginPath(); c.moveTo(10, 44); c.lineTo(18, 30); c.lineTo(24, 44); c.lineTo(28, 34); c.lineTo(32, 44); c.lineTo(38, 30); c.lineTo(46, 44); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#082942';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7dd3fc'; c.lineWidth = 2.6; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; c.beginPath(); c.moveTo(28 - Math.cos(a) * 16, 28 - Math.sin(a) * 16); c.lineTo(28 + Math.cos(a) * 16, 28 + Math.sin(a) * 16); c.stroke(); }
      } else if (slot === 'E') {
        c.fillStyle = '#092438';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#38bdf8'; c.beginPath(); c.moveTo(14, 48); c.lineTo(18, 22); c.lineTo(28, 8); c.lineTo(38, 24); c.lineTo(42, 48); c.closePath(); c.fill(); c.strokeStyle = '#e0f2fe'; c.lineWidth = 2; c.beginPath(); c.moveTo(28, 10); c.lineTo(26, 46); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#1b1438';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 1.5); c.stroke(); c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 9, Math.PI * 0.5, Math.PI * 2); c.stroke(); c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(28, 28, 4, 0, Math.PI * 2); c.fill();
      }
    },
    getScale: ch => (ch.subjugate ? 1.22 : 1.06),
    getTargetScale: (ch, opp) => (opp && opp.subjugate && opp.subjugate.target === ch ? 0.90 : 1.0),
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)'; c.beginPath(); c.ellipse(0, 7, 26 * shScale, 13 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.subjugate) {
        const pulse = 38 + Math.sin(performance.now() * 0.012) * 4;
        const rg = c.createRadialGradient(0, -20, 8, 0, -20, pulse + 12);
        rg.addColorStop(0, 'rgba(56, 189, 248, 0.42)'); rg.addColorStop(1, 'rgba(14, 165, 233, 0)');
        c.fillStyle = rg; c.beginPath(); c.arc(0, -20 - ch.airborneZ, pulse + 12, 0, Math.PI * 2); c.fill();
      }
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 3.0;
      c.scale(flip * sc, sc);
      const stride = Math.sin(ch.walkCycle) * 7;
      c.fillStyle = '#144952'; c.fillRect(-13 - stride * 0.4, -12, 11, 16); c.fillRect(3 + stride * 0.4, -12, 11, 16);
      c.fillStyle = '#cbd5e1'; c.fillRect(-14 - stride * 0.4, -1, 13, 5); c.fillRect(2 + stride * 0.4, -1, 13, 5);
      c.fillStyle = '#4a2e1a'; c.fillRect(-13 - stride * 0.4, 3, 12, 7); c.fillRect(2 + stride * 0.4, 3, 12, 7);
      c.fillStyle = '#52321b'; c.beginPath(); c.moveTo(-15, -15 + bob); c.lineTo(15, -15 + bob); c.lineTo(12, 0 + bob); c.lineTo(-10, -2 + bob); c.closePath(); c.fill();
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#1d6873'; c.beginPath(); c.roundRect(-18, -38 + bob, 36, 27, 9); c.fill();
      if (ch.hurtFlash <= 0) {
        c.fillStyle = '#11424a'; c.beginPath(); c.arc(-9, -26 + bob, 3.5, 0, Math.PI * 2); c.arc(7, -23 + bob, 3, 0, Math.PI * 2); c.fill();
      }
      c.strokeStyle = '#5c3317'; c.lineWidth = 5; c.beginPath(); c.moveTo(-15, -35 + bob); c.lineTo(13, -15 + bob); c.stroke();
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.ellipse(-2, -36 + bob, 20, 8, -0.1, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#cbd5e1'; c.beginPath(); c.moveTo(-18, -36 + bob); c.lineTo(-12, -28 + bob); c.lineTo(-4, -33 + bob); c.lineTo(4, -27 + bob); c.lineTo(14, -33 + bob); c.lineTo(17, -37 + bob); c.closePath(); c.fill();
      c.fillStyle = '#185963'; c.beginPath(); c.ellipse(-19, -21 + bob, 7, 11, 0.25, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#cbd5e1'; c.fillRect(-24, -14 + bob, 11, 4);
      c.fillStyle = '#1e6e78'; c.beginPath(); c.arc(4, -42 + bob, 10.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#477c87'; c.beginPath(); c.ellipse(13, -41 + bob, 5, 3.2, 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#be185d'; c.beginPath(); c.moveTo(-10, -40 + bob); c.lineTo(-14, -52 + bob); c.lineTo(-4, -49 + bob); c.lineTo(-2, -59 + bob); c.lineTo(5, -51 + bob); c.lineTo(12, -56 + bob); c.lineTo(11, -46 + bob); c.lineTo(-3, -44 + bob); c.closePath(); c.fill();
      c.fillStyle = '#e11d48'; c.beginPath(); c.moveTo(0, -35 + bob); c.lineTo(12, -35 + bob); c.lineTo(7, -25 + bob); c.lineTo(1, -28 + bob); c.closePath(); c.fill();
      c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(8, -36 + bob); c.lineTo(10, -40 + bob); c.lineTo(12, -36 + bob); c.fill();
      c.fillStyle = ch.qEmpowered > 0 ? '#fef08a' : '#38bdf8'; c.shadowColor = ch.qEmpowered > 0 ? '#fde047' : '#38bdf8'; c.shadowBlur = 8;
      c.beginPath(); c.arc(9, -44 + bob, 2.3, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.65 * ch.aaSwingDir : 0;
      c.save(); c.translate(15, -24 + bob); c.rotate(-0.65 + swing);
      c.strokeStyle = '#4a3220'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-8, 10); c.lineTo(12, -10); c.stroke();
      c.shadowColor = ch.qEmpowered > 0 ? '#fef08a' : '#38bdf8'; c.shadowBlur = ch.qEmpowered > 0 ? 18 : 11;
      const iceG = c.createLinearGradient(8, -8, 36, -38);
      iceG.addColorStop(0, '#0284c7'); iceG.addColorStop(0.55, '#38bdf8'); iceG.addColorStop(1, '#e0f2fe');
      c.fillStyle = iceG;
      c.beginPath(); c.moveTo(6, -6); c.lineTo(18, -28); c.lineTo(32, -38); c.lineTo(42, -30); c.lineTo(36, -16); c.lineTo(24, -4); c.lineTo(14, -2); c.closePath(); c.fill();
      c.strokeStyle = '#bae6fd'; c.lineWidth = 1.6; c.stroke(); c.shadowBlur = 0;
      c.restore(); c.restore();
    },
    championRings: [
      {
        order: 150,
        draw(c, ch, opp, api) {
        if (opp && opp.subjugate && opp.subjugate.target === ch) {
          const t = performance.now() * 0.006;
          c.strokeStyle = 'rgba(56, 189, 248, 0.85)'; c.lineWidth = 2.4;
          c.beginPath(); c.arc(0, 4, 31, -t, -t + Math.PI * 1.4); c.stroke();
        }
        }
      }
    ],
    groundFx: [
      {
        order: 20,
        draw(ctx, api) {
        for (const d of api.state.frozenDomains) {
          ctx.save();
          const alpha = clamp(d.life / 0.8, 0, 1);
          const fg = ctx.createRadialGradient(d.x, d.y, 18, d.x, d.y, d.r);
          fg.addColorStop(0, `rgba(186, 230, 253, ${0.34 * alpha})`);
          fg.addColorStop(0.65, `rgba(56, 189, 248, ${0.24 * alpha})`);
          fg.addColorStop(1, `rgba(14, 116, 144, ${0.06 * alpha})`);
          ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 0.68, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(186, 230, 253, ${0.65 * alpha})`; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.restore();
        }
        }
      },
      {
        order: 220,
        draw(ctx, api) {
        for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
          if (ch && ch.alive && ch.subjugate && ch.subjugate.drainT > 0 && ch.subjugate.target.alive) {
            const t = ch.subjugate.target;
            ctx.save(); ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'; ctx.lineWidth = 4; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 12;
            ctx.beginPath(); ctx.moveTo(t.x, t.y - 22);
            ctx.quadraticCurveTo((t.x + ch.x) * 0.5, (t.y + ch.y) * 0.5 - 32 + Math.sin(performance.now() * 0.02) * 8, ch.x, ch.y - 24);
            ctx.stroke(); ctx.shadowBlur = 0; ctx.restore();
          }
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const p of api.state.icePillars) renderList.push({ y: p.y + 4, draw: () => drawIcePillar(ctx, p) });
    },
    slashFx: {
      iceClub(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(125,211,252,${a})`, 7, 48);
      },
      chomp(ctx, s, a, api) {
        const gap = 14 * a; ctx.strokeStyle = `rgba(56, 189, 248, ${a})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(s.x - 22, s.y - 26 - gap); ctx.lineTo(s.x - 10, s.y - 12 - gap); ctx.lineTo(s.x, s.y - 24 - gap); ctx.lineTo(s.x + 10, s.y - 12 - gap); ctx.lineTo(s.x + 22, s.y - 26 - gap); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.x - 22, s.y - 6 + gap); ctx.lineTo(s.x - 10, s.y - 18 + gap); ctx.lineTo(s.x, s.y - 6 + gap); ctx.lineTo(s.x + 10, s.y - 18 + gap); ctx.lineTo(s.x + 22, s.y - 6 + gap); ctx.stroke();
      }
    },
    minimap: [
      {
        stage: 'pre',
        draw(mc, mw, mh, W, H, is1v1, api) {
        for (const d of api.state.frozenDomains) {
          mc.fillStyle = 'rgba(56, 189, 248, 0.25)';
          mc.beginPath(); mc.arc((d.x / W) * mw, (d.y / H) * mh, (d.r / W) * mw, 0, Math.PI * 2); mc.fill();
        }
        }
      },
      {
        stage: 'mid',
        draw(mc, mw, mh, W, H, is1v1, api) {
        for (const p of api.state.icePillars) { mc.fillStyle = '#e0f2fe'; mc.beginPath(); mc.arc((p.x / W) * mw, (p.y / H) * mh, 3.5, 0, Math.PI * 2); mc.fill(); }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return (opp && opp.subjugate && opp.subjugate.target === ch) ? { priority: 120, text: 'BỊ HÚT GIÁP (-40%)', color: '#38bdf8' } : null;
    },
    sfx: {
      clubHit() { this.tone('triangle', 135, 48, 0.20, 0.28); this.whoosh(700, 160, 0.14, 0.24, 1.4); },
      chomp() { this.tone('sawtooth', 210, 68, 0.22, 0.26); this.whoosh(1400, 280, 0.16, 0.28, 1.9); },
      frozenDomain() { this.whoosh(2200, 750, 0.48, 0.26, 3.2); this.tone('sine', 880, 1320, 0.32, 0.13); },
      icePillar() { this.tone('sawtooth', 150, 50, 0.32, 0.28); this.whoosh(2800, 420, 0.28, 0.30, 2.2); this.tone('triangle', 1500, 620, 0.18, 0.15); },
      subjugate() { this.tone('sawtooth', 320, 110, 0.55, 0.22); this.tone('sine', 640, 280, 0.52, 0.16); this.whoosh(900, 2400, 0.50, 0.26, 2.6); }
    }
  });
})();
