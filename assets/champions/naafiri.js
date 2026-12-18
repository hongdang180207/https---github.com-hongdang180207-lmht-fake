(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawNaafiriHound(c, h) {
    c.save(); c.translate(h.x, h.y);
    c.fillStyle = 'rgba(0,0,0,0.34)';
    c.beginPath(); c.ellipse(0, 4, 11, 5, 0, 0, Math.PI * 2); c.fill();
    const flip = Math.cos(h.facing) < 0 ? -1 : 1;
    const stride = Math.sin(h.walkCycle) * 4.5;
    c.scale(flip, 1);

    // Quadruped legs
    c.strokeStyle = '#1c1417'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-6, -5); c.lineTo(-8 - stride * 0.4, 3);
    c.moveTo(5, -5); c.lineTo(7 + stride * 0.4, 3);
    c.stroke();

    // Sleek Darkin hound torso
    c.fillStyle = h.isTemp ? '#7c2d12' : '#450a0a';
    c.strokeStyle = h.isTemp ? '#f97316' : '#ef4444';
    c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(-1, -8, 10.5, 5.2, 0, 0, Math.PI * 2); c.fill(); c.stroke();

    // Darkin dorsal dagger fins
    c.fillStyle = h.isTemp ? '#fb923c' : '#dc2626';
    c.beginPath();
    c.moveTo(-7, -12); c.lineTo(-4, -18); c.lineTo(-1, -12);
    c.lineTo(2, -17); c.lineTo(4, -12);
    c.closePath(); c.fill();

    // Snout & glowing eye
    c.fillStyle = '#291518';
    c.beginPath(); c.moveTo(5, -12); c.lineTo(14, -9); c.lineTo(12, -5); c.lineTo(5, -6); c.closePath(); c.fill();
    c.fillStyle = '#fde047';
    c.beginPath(); c.arc(9.5, -9.8, 1.5, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawNaafiriRing(ctx, s, a) {
    const rad = (s.r || 85) * (1.08 - a * 0.28);
    ctx.strokeStyle = s.type === 'naafiriR' ? `rgba(255, 42, 85, ${a})` : `rgba(239, 68, 68, ${a})`;
    ctx.fillStyle = `rgba(185, 28, 28, ${0.22 * a})`;
    ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 20; ctx.lineWidth = (s.type === 'naafiriR' ? 9 : 7) * a;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

  }

  window.registerChampion({
    id: 'naafiri',
    label: 'Naafiri',
    info: { role: 'Sát Thủ / Bầy Đàn', res: 'NĂNG LƯỢNG', hp: 960, ad: 64, arm: 31, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 86, adG: 3.7, asG: 0.028, armG: 3.5, mrG: 1.7 },
    skills: {
      P: { name: 'Lũ Săn Mồi (Nội tại)', meta: 'Triệu hồi tối đa 2–5 Sói Con (cấp 1/9/12/15) tự cắn mục tiêu', desc: 'Định kỳ sinh Sói Con đồng hành (tối đa 2/3/4/5 ở cấp 1/9/12/15). Sói Con lao theo đòn đánh thường hoặc Q của Naafiri để cắn mục tiêu; hạ gục tướng giảm 3s hồi triệu hồi.' },
      Q: { name: 'Dao Găm Darkin (Q)', meta: 'Hồi: 7.5s | 45 NL | Tầm: 430 px | 2 lần ném, Chảy Máu & Hồi máu', desc: 'Ném dao xuyên thấu gây ST vật lý và Chảy Máu trong 4s. Tái kích hoạt Q2 (trong 4s) rút cạn Chảy Máu gây ST cộng thêm theo % máu đã mất và hồi máu khi trúng tướng đang chảy máu!' },
      W: { name: 'Tiếng Gọi Bầy Đàn (W)', meta: 'Hồi: 16s | 60 NL | 1.0s Không thể chỉ định + 2 Sói Con & +20% SMCK', desc: 'Ẩn mình 1.0s (không thể bị chọn mục tiêu để né trụ/chiêu!), gọi thêm 2 Sói Con trong 5s, tăng +20% SMCK và +25% Tốc chạy giảm dần.' },
      E: { name: 'Mổ Xẻ (E)', meta: 'Hồi: 8.5s | 45 NL | Lướt 245 px + Xoáy 115 px & triệu hồi Sói Con', desc: 'Lướt nhanh qua tường Địa Chấn gây sát thương đường lướt rồi xoáy vòng 115 px khi đáp, đồng thời kéo toàn bộ Sói Con hồi đầy máu về cạnh bên.' },
      R: { name: 'Truy Đuổi (R)', meta: 'Hồi: 28s | 85 NL | Tầm: 490 px | Lao khóa địch & Reset khi hạ gục', desc: 'Tụ lực 0.45s rồi phóng lao tới mục tiêu cùng cả bầy sói gây ST vật lý lớn (tăng theo số Sói Con) + Làm Chậm 1.25s. Hạ gục tướng trong 7s mở khóa R2 miễn phí kèm Lá Chắn 3s!' }
    },
    portraitBg: '#6b102c',
    drawPortrait(c) {
      c.fillStyle = '#450a0a'; c.beginPath(); c.ellipse(48, 56, 36, 38, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ef4444'; c.lineWidth = 2.6; c.stroke();
      c.fillStyle = '#334155'; c.beginPath(); c.arc(48, 86, 26, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#7f1d1d';
      c.beginPath(); c.moveTo(22, 34); c.lineTo(14, 14); c.lineTo(36, 26); c.lineTo(48, 12); c.lineTo(60, 26); c.lineTo(82, 14); c.lineTo(74, 34); c.lineTo(68, 66); c.lineTo(48, 76); c.lineTo(28, 66); c.closePath(); c.fill();
      c.fillStyle = '#ef4444';
      c.beginPath(); c.moveTo(48, 14); c.lineTo(54, 42); c.lineTo(48, 48); c.lineTo(42, 42); c.closePath(); c.fill();
      c.fillStyle = '#fde047'; c.shadowColor = '#f59e0b'; c.shadowBlur = 8;
      c.beginPath(); c.ellipse(38, 48, 4.8, 2.4, 0.25, 0, Math.PI * 2); c.ellipse(58, 48, 4.8, 2.4, -0.25, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#3d0b14';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ef4444'; for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(24 + k * 9, 28 - Math.abs(k) * 4, 4.5, 0, Math.PI * 2); c.fill(); } c.strokeStyle = '#fca5a5'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(12, 16); c.lineTo(24, 10); c.lineTo(36, 16); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#3a0b12';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ef4444'; c.strokeStyle = '#fca5a5'; c.lineWidth = 2; c.beginPath(); c.moveTo(10, 42); c.lineTo(24, 18); c.lineTo(44, 10); c.lineTo(30, 32); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(22, 46); c.lineTo(32, 28); c.lineTo(48, 22); c.lineTo(36, 40); c.closePath(); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#42120a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ef4444'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 17, 0.3, Math.PI * 1.7); c.stroke(); c.fillStyle = '#fca5a5'; c.beginPath(); c.moveTo(16, 36); c.lineTo(22, 18); c.lineTo(28, 30); c.lineTo(34, 18); c.lineTo(40, 36); c.closePath(); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#330b14';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ef4444'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 40); c.lineTo(38, 16); c.stroke(); c.strokeStyle = '#fca5a5'; c.lineWidth = 3; c.beginPath(); c.arc(38, 16, 10, -1.2, 1.4); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#470812';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ff2a55'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(28, 8); c.lineTo(28, 48); c.moveTo(8, 28); c.lineTo(48, 28); c.stroke(); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(28, 28, 6, 0, Math.PI * 2); c.fill();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 22 * shScale, 10 * shScale, 0, 0, Math.PI * 2); c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.4;
      const stride = Math.sin(ch.walkCycle) * 7.5;
      c.scale(flip * sc, sc);

      if (ch.naafiriWTimer > 0 || ch.naafiriRDash) {
        c.shadowColor = '#ef4444';
        c.shadowBlur = 14;
      }

      // Crimson Darkin energy tail
      const wave = Math.sin(performance.now() * 0.014) * 5;
      c.strokeStyle = '#ef4444'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-14, -18 + bob); c.quadraticCurveTo(-28, -24 + wave, -32, -12 + wave); c.stroke();

      // Muscular hound legs
      c.strokeStyle = '#1c1417'; c.lineWidth = 4.6;
      c.beginPath();
      c.moveTo(-10, -14 + bob); c.lineTo(-14 - stride * 0.45, 2);
      c.moveTo(-5, -13 + bob); c.lineTo(-6 + stride * 0.35, 3);
      c.moveTo(8, -14 + bob); c.lineTo(13 + stride * 0.45, 2);
      c.moveTo(11, -13 + bob); c.lineTo(9 - stride * 0.35, 3);
      c.stroke();

      // Hound body & Darkin armor plates
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#2a1215';
      c.strokeStyle = '#b91c1c'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, -19 + bob, 19, 10.5, -0.08, 0, Math.PI * 2); c.fill(); c.stroke();

      // Dorsal Darkin daggers
      c.fillStyle = '#dc2626'; c.strokeStyle = '#fca5a5'; c.lineWidth = 1.2;
      for (let b = -1; b <= 1; b++) {
        const bx = b * 7 - 2;
        c.beginPath();
        c.moveTo(bx - 3, -27 + bob); c.lineTo(bx - 2, -41 + bob + b * 1.5); c.lineTo(bx + 4, -27 + bob);
        c.closePath(); c.fill(); c.stroke();
      }

      // Spiked collar ruff
      c.fillStyle = '#475569';
      c.beginPath(); c.ellipse(10, -24 + bob, 5, 11, 0.25, 0, Math.PI * 2); c.fill();

      // Darkin Hound Head & Fangs
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#7f1d1d';
      c.beginPath();
      c.moveTo(9, -32 + bob); c.lineTo(27, -27 + bob); c.lineTo(24, -19 + bob); c.lineTo(10, -19 + bob);
      c.closePath(); c.fill();
      c.fillStyle = '#ef4444';
      c.beginPath(); c.moveTo(11, -31 + bob); c.lineTo(6, -42 + bob); c.lineTo(16, -33 + bob); c.closePath(); c.fill();
      c.fillStyle = '#fde047';
      c.beginPath(); c.arc(19, -26.5 + bob, 2.3, 0, Math.PI * 2); c.fill();

      c.shadowBlur = 0;
      c.restore();
    },
    championRings: [
      {
        order: 340,
        draw(c, ch, opp, api) {
        if (ch.naafiriBleed) {
          const t = performance.now() * 0.012;
          c.strokeStyle = 'rgba(239, 68, 68, 0.92)'; c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(0, 5, 30, 14, 0, t, t + Math.PI * 1.45); c.stroke();
          c.beginPath(); c.ellipse(0, 5, 34, 16, 0, t + Math.PI, t + Math.PI * 2.15); c.stroke();
        }
        }
      },
      {
        order: 360,
        draw(c, ch, opp, api) {
        if (ch.id === 'naafiri' && ch.naafiriWTimer > 0) {
          const pulse = 38 + Math.sin(performance.now() * 0.016) * 3;
          c.strokeStyle = 'rgba(239, 68, 68, 0.90)'; c.fillStyle = 'rgba(185, 28, 28, 0.14)'; c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(0, 4, pulse, pulse * 0.52, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.naafiriBleed && m.naafiriBleed.timer > 0) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(m.x, m.y - 31, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    },
    groundFx: [
      {
        order: 60,
        draw(ctx, api) {
        for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
          if (!ch || !ch.alive || !ch.naafiriRWindup) continue;
          const rw = ch.naafiriRWindup;
          if (!rw.target || !rw.target.alive) continue;
          const pct = clamp(rw.t / rw.dur, 0, 1);
          ctx.save();
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + pct * 0.45})`;
          ctx.lineWidth = 2.4 + pct * 2.0;
          ctx.setLineDash([8, 5]);
          ctx.beginPath(); ctx.moveTo(ch.x, ch.y - 16); ctx.lineTo(rw.target.x, rw.target.y - 14); ctx.stroke();
          ctx.setLineDash([]);
          const rLock = rw.target.r + 14 - pct * 6;
          ctx.strokeStyle = '#ff2a55'; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.arc(rw.target.x, rw.target.y - 14, rLock, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const h of api.state.naafiriHounds) renderList.push({ y: h.y, draw: () => drawNaafiriHound(ctx, h) });
    },
    projectiles: {
      naafiriQ(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isQ2 ? '#f87171' : '#ef4444'; ctx.shadowBlur = p.isQ2 ? 16 : 12;
        ctx.fillStyle = p.isQ2 ? '#fca5a5' : '#dc2626';
        ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-14, 0); ctx.lineTo(4, -5.5); ctx.lineTo(18, 0); ctx.lineTo(4, 5.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef2f2'; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(15, 0); ctx.lineTo(6, -2); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      naafiriQPop(ctx, s, a, api) {
        const sz = 20 + (1 - a) * 28;
        ctx.strokeStyle = `rgba(239, 68, 68, ${a})`; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 18; ctx.lineWidth = 6 * a;
        ctx.beginPath();
        ctx.moveTo(s.x - sz, s.y - sz * 0.7); ctx.lineTo(s.x + sz, s.y + sz * 0.7);
        ctx.moveTo(s.x + sz, s.y - sz * 0.7); ctx.lineTo(s.x - sz, s.y + sz * 0.7);
        ctx.stroke(); ctx.shadowBlur = 0;
      },
      naafiriW(ctx, s, a, api) {
        drawNaafiriRing(ctx, s, a);
      },
      naafiriE(ctx, s, a, api) {
        drawNaafiriRing(ctx, s, a);
      },
      naafiriR(ctx, s, a, api) {
        drawNaafiriRing(ctx, s, a);
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.naafiriWTimer > 0) return { priority: 350, text: `BẦY ĐÀN (${ch.naafiriWTimer.toFixed(1)}s)`, color: '#f87171' };
      if (ch.naafiriBleed) return { priority: 360, text: `CHẢY MÁU (${ch.naafiriBleed.timer.toFixed(1)}s)`, color: '#ef4444' };
      if (opp && opp.id === 'naafiri' && opp.naafiriRMarkWindow > 0) return { priority: 370, text: 'BỊ SĂN MỒI!', color: '#ff2a55' };
      return null;
    },
    sfx: {
      naafiriQ() { this.whoosh(2800, 740, 0.14, 0.18, 2.8); this.tone('sawtooth', 780, 320, 0.10, 0.14); },
      naafiriQPop() { this.tone('sawtooth', 520, 140, 0.24, 0.26); this.whoosh(2400, 340, 0.24, 0.24, 1.8); },
      naafiriW() { this.tone('sawtooth', 220, 580, 0.34, 0.24); this.whoosh(800, 2600, 0.30, 0.22, 2.2); },
      naafiriE() { this.whoosh(2500, 520, 0.18, 0.22, 2.4); this.tone('sawtooth', 620, 240, 0.14, 0.16); },
      naafiriR() { this.tone('sawtooth', 180, 620, 0.40, 0.28); this.whoosh(700, 2800, 0.36, 0.26, 2.0); },
      naafiriRHit() { this.tone('sawtooth', 360, 82, 0.32, 0.32); this.whoosh(2600, 260, 0.28, 0.28, 1.4); },
      naafiriBite() { this.tone('sawtooth', 620, 220, 0.07, 0.10); this.whoosh(1800, 720, 0.06, 0.08, 3.0); }
    }
  });
})();
