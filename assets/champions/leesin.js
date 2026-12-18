(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'leesin',
    label: 'Lee Sin',
    info: { role: 'Đấu Sĩ / Cơ Động', res: 'NỘI NĂNG', hp: 1050, ad: 68, arm: 36, as: 0.88, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 3.9, asG: 0.030, armG: 3.7, mrG: 1.9 },
    skills: {
      P: { name: 'Loạn Đả', meta: 'Nội tại | +40% Tốc đánh & Hồi Nội Năng', desc: 'Sau khi dùng bất kỳ kỹ năng nào, 2 đòn đánh thường kế tiếp trong 3.5s được tăng +40% Tốc Độ Đánh và hồi lại 20 rồi 10 Nội Năng (tác dụng trên cả lính và trụ).' },
      Q: { name: 'Sóng Âm / Vô Ảnh Cước (Q)', meta: 'Hồi: 7.0s | 50 / 25 Nội Năng | Kết liễu theo máu mất', desc: 'Q1: Chưởng sóng âm gây sát thương vật lý (tăng theo cấp + 75% SMCK) và đánh dấu kẻ địch đầu tiên trúng phải trong 3s. Q2: Tái kích hoạt để lao tới mục tiêu bị đánh dấu, gây tới GẤP ĐÔI sát thương dựa trên máu đã mất!' },
      W: { name: 'Hộ Thể / Kiên Định (W)', meta: 'Hồi: 9.5s | 50 / 25 Nội Năng | Cắm Mắt Nhảy Insec', desc: 'W1: Lướt tới lính đồng minh gần chuột hoặc tự Cắm Mắt tại vị trí chuột rồi lướt tới (tầm 275), tạo Lá Chắn (95 + 10/cấp) trong 2.2s. W2: Tái kích hoạt trong 3s để nhận +22% Hút Máu & Hút Máu Phép trong 4s.' },
      E: { name: 'Địa Chấn / Dư Chấn (E)', meta: 'Hồi: 8.0s | 50 / 25 Nội Năng | Sát thương phép & Làm chậm', desc: 'E1: Dẫm mạnh xuống đất gây sát thương phép (tăng theo cấp + 65% SMCK) lên mọi lính và tướng xung quanh, đánh dấu 3s. E2: Tái kích hoạt để làm chậm 45% tốc chạy các mục tiêu bị đánh dấu trong 2.8s.' },
      R: { name: 'Nộ Long Cước (R)', meta: 'Hồi: 28s | 0 Nội Năng | Đá văng & Hất tung va chạm', desc: 'Tung cú đá cực mạnh gây sát thương lớn (tăng theo cấp + 120% SMCK) đá văng tướng địch lùi xa 255 px và Hất Tung 0.75s! Mọi kẻ địch va phải mục tiêu bị đá đều chịu thêm sát thương và bị Hất Tung 0.85s.' }
    },
    portraitBg: '#7c2d12',
    drawPortrait(c) {
      c.strokeStyle = '#dc2626'; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(28, 42); c.quadraticCurveTo(6, 48, 8, 72); c.stroke();
      c.beginPath(); c.moveTo(68, 42); c.quadraticCurveTo(88, 50, 86, 72); c.stroke();
      c.fillStyle = '#d8a27a'; c.beginPath(); c.arc(48, 88, 32, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#b91c1c'; c.fillRect(28, 76, 40, 12);
      c.fillStyle = '#dfa980'; c.beginPath(); c.ellipse(48, 46, 17, 22, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#dc2626'; c.beginPath(); c.roundRect(27, 36, 42, 13, 4); c.fill();
      c.strokeStyle = '#991b1b'; c.lineWidth = 2; c.beginPath(); c.moveTo(29, 41); c.lineTo(67, 44); c.stroke();
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(48, 42, 2.8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#7c4a2d'; c.lineWidth = 2; c.beginPath(); c.moveTo(42, 57); c.lineTo(54, 57); c.stroke();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#451a03';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fde047'; c.beginPath(); c.arc(17, 26, 7, 0, Math.PI * 2); c.arc(31, 20, 7, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#f97316'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(8, 34); c.lineTo(40, 12); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#0b2c3d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 3.5; c.beginPath(); c.arc(24, 28, 16, -0.9, 0.9); c.stroke(); c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(16, 28, 10, -0.8, 0.8); c.stroke(); c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(38, 28, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#3b2408';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(253,224,71,0.32)'; c.fill(); c.fillStyle = '#fef08a'; c.beginPath(); c.ellipse(28, 28, 9, 5.5, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#065f46'; c.beginPath(); c.arc(28, 28, 3, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#3d1d0c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb923c'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(28, 34, 18, 10, 0, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(28, 34, 10, 5.5, 0, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fed7aa'; c.beginPath(); c.moveTo(28, 10); c.lineTo(22, 28); c.lineTo(34, 28); c.closePath(); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#4c1106';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f97316'; c.lineWidth = 5; c.beginPath(); c.arc(28, 28, 16, -0.7, Math.PI * 1.15); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 38); c.lineTo(44, 14); c.stroke(); c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(46, 12); c.lineTo(32, 14); c.lineTo(40, 24); c.closePath(); c.fill();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 22 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.shield > 0) {
        c.strokeStyle = 'rgba(253, 224, 71, 0.9)'; c.fillStyle = 'rgba(253, 224, 71, 0.14)'; c.lineWidth = 2.4;
        c.beginPath(); c.arc(0, -18 - ch.airborneZ, 34, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      if (ch.ironWillTimer > 0) {
        c.strokeStyle = 'rgba(251, 146, 60, 0.8)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 3, 28, 13, 0, 0, Math.PI * 2); c.stroke();
      }
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 2.5;
      c.scale(flip * sc, sc);
      const wave = Math.sin(performance.now() * 0.01) * 5;
      c.strokeStyle = '#dc2626'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-6, -42 + bob); c.quadraticCurveTo(-22, -46 + wave * 0.6, -34, -34 + wave); c.stroke();
      c.strokeStyle = '#991b1b'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-6, -40 + bob); c.quadraticCurveTo(-20, -34 + wave, -30, -24 + wave * 1.1); c.stroke();
      c.strokeStyle = '#1c1917'; c.lineWidth = 4.5;
      c.beginPath(); c.moveTo(-5, -39 + bob); c.quadraticCurveTo(-14, -26, -12, -14 + wave * 0.4); c.stroke();
      const stride = Math.sin(ch.walkCycle) * 7.5;
      c.fillStyle = '#27272a';
      c.beginPath(); c.ellipse(-6 - stride * 0.4, -2, 8, 12, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(7 + stride * 0.4, -1, 8, 12, -0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e7e5e4'; c.fillRect(-9 - stride * 0.4, 2, 8, 6); c.fillRect(3 + stride * 0.4, 3, 8, 6);
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#d8a27a'; c.beginPath(); c.roundRect(-12, -33 + bob, 24, 23, 6); c.fill();
      if (ch.hurtFlash <= 0) {
        c.strokeStyle = ch.flurryStacks > 0 ? '#f97316' : '#9a3412'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(-6, -28 + bob); c.quadraticCurveTo(0, -24 + bob, 6, -27 + bob); c.stroke();
      }
      c.fillStyle = '#b91c1c'; c.fillRect(-13, -15 + bob, 26, 6);
      c.fillStyle = '#eab308'; c.fillRect(-4, -15 + bob, 8, 6);
      c.fillStyle = '#991b1b'; c.beginPath(); c.moveTo(-6, -10 + bob); c.lineTo(6, -10 + bob); c.lineTo(4, 2 + bob); c.lineTo(-4, 2 + bob); c.closePath(); c.fill();
      c.fillStyle = '#d8a27a'; c.beginPath(); c.arc(1, -41 + bob, 9.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#dc2626'; c.fillRect(-9, -45 + bob, 20, 6);
      c.fillStyle = '#facc15'; c.fillRect(4, -43 + bob, 3, 2.5);
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 14 : 0;
      const flurryGlow = ch.flurryStacks > 0;
      function drawFist(fx, fy, r) {
        c.save();
        if (flurryGlow) { c.shadowColor = '#f59e0b'; c.shadowBlur = 12; }
        c.fillStyle = '#e7e5e4'; c.beginPath(); c.arc(fx, fy, r, 0, Math.PI * 2); c.fill();
        if (flurryGlow) { c.strokeStyle = '#fde047'; c.lineWidth = 2; c.stroke(); }
        c.shadowBlur = 0; c.restore();
      }
      drawFist(14 + swing, -22 + bob - swing * 0.2, 5.2);
      drawFist(-11 + swing * 0.3, -19 + bob, 4.6);
      c.restore();
    },
    championRings: [
      {
        order: 130,
        draw(c, ch, opp, api) {
        if (opp && opp.id === 'leesin' && opp.qMarkTarget === ch && opp.qMarkTimer > 0) {
          const t = performance.now() * 0.01;
          c.strokeStyle = 'rgba(126, 249, 255, 0.92)'; c.lineWidth = 2.8;
          c.beginPath(); c.arc(0, 4, 33, t, t + Math.PI * 1.4); c.stroke();
        }
        if (ch.eMarkedTimer > 0) {
          c.strokeStyle = 'rgba(250, 204, 21, 0.78)'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(0, 5, 29, 14, 0, 0, Math.PI * 2); c.stroke();
        }
        }
      }
    ],
    drawMinionMarks(c, m, api) {
      if (m.eMarkedTimer > 0) {
        c.strokeStyle = 'rgba(250, 204, 21, 0.85)'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(0, 3, 15, 7.5, 0, 0, Math.PI * 2); c.stroke();
      }
      for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
        if (ch && ch.qMarkTarget === m && ch.qMarkTimer > 0) {
          c.strokeStyle = '#7ef9ff'; c.lineWidth = 2.2;
          c.beginPath(); c.ellipse(0, 2, 18, 9, 0, 0, Math.PI * 2); c.stroke();
        }
      }
    },
    groundFx: [
      {
        order: 110,
        draw(ctx, api) {
        for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
          if (ch && ch.alive && ch.id === 'leesin' && ch.qMarkTarget && ch.qMarkTarget.alive && ch.qMarkTimer > 0) {
            ctx.save(); ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(126, 249, 255, 0.55)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(ch.x, ch.y - 16); ctx.lineTo(ch.qMarkTarget.x, ch.qMarkTarget.y - 14); ctx.stroke();
            ctx.restore();
          }
        }
        }
      }
    ],
    projectiles: {
      sonicWave(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(0, 0, 18, -0.95, 0.95); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-7, 0, 13, -0.85, 0.85); ctx.stroke();
        ctx.fillStyle = 'rgba(126, 249, 255, 0.45)';
        ctx.beginPath(); ctx.arc(4, 0, 7, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      tempestSlam(ctx, s, a, api) {
        ctx.strokeStyle = s.isE2 ? `rgba(250, 204, 21, ${a})` : `rgba(251, 146, 60, ${a})`;
        ctx.fillStyle = s.isE2 ? `rgba(250, 204, 21, ${0.14 * a})` : `rgba(249, 115, 22, ${0.18 * a})`;
        ctx.lineWidth = 6 * a;
        const rad = s.r * (1.06 - a * 0.35);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      },
      dragonKick(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 16);
        ctx.strokeStyle = `rgba(249, 115, 22, ${a})`; ctx.shadowColor = '#ea580c'; ctx.shadowBlur = 20;
        ctx.lineWidth = 14 * a;
        ctx.beginPath(); ctx.arc(0, 0, 62, s.angle - 1.2, s.angle + 1.2); ctx.stroke();
        ctx.strokeStyle = `rgba(254, 240, 138, ${a})`; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.arc(0, 0, 52, s.angle - 1.0, s.angle + 1.0); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      leeStrike(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(251,191,36,${a})`, s.crit ? 6.5 : 4.5, 44);
      }
    },
    getOverheadStatus(ch, opp, api) {
      return (opp && opp.id === 'leesin' && opp.qMarkTarget === ch && opp.qMarkTimer > 0) ? { priority: 90, text: `SÓNG ÂM (${opp.qMarkTimer.toFixed(1)}s)`, color: '#7ef9ff' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.energy / ch.maxEnergy, color: '#facc15' };
    },
    sfx: {
      sonicWave() { this.whoosh(2800, 760, 0.22, 0.25, 3.6); this.tone('sine', 1240, 620, 0.18, 0.15); },
      wardHop() { this.tone('sine', 720, 1340, 0.14, 0.16); this.whoosh(1800, 640, 0.16, 0.22, 2.8); },
      tempest() { this.tone('sawtooth', 160, 52, 0.26, 0.24); this.whoosh(1600, 240, 0.24, 0.26, 1.6); },
      leeKick() { this.tone('sawtooth', 260, 48, 0.36, 0.32); this.whoosh(2400, 220, 0.32, 0.34, 1.5); this.tone('triangle', 740, 180, 0.20, 0.18); },
      martialHit() { this.tone('triangle', 220, 72, 0.12, 0.24); this.whoosh(1600, 420, 0.10, 0.18, 2.2); }
    }
  });
})();
