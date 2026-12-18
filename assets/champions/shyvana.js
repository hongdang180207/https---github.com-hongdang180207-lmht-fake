(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawShyRing(ctx, s, a) {
    ctx.strokeStyle = s.type === 'shyRLand' ? `rgba(254, 240, 138, ${a})` : `rgba(249, 115, 22, ${a})`;
    ctx.fillStyle = `rgba(234, 88, 12, ${(s.type === 'shyRLand' ? 0.28 : 0.20) * a})`;
    ctx.shadowColor = '#f97316'; ctx.shadowBlur = 20; ctx.lineWidth = (s.type === 'shyRLand' ? 11 : 7) * a;
    const rad = (s.radius || 110) * (1.06 - a * 0.24);
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;

  }

  window.registerChampion({
    id: 'shyvana',
    label: 'Shyvana',
    info: { role: 'Đấu Sĩ / Hóa Rồng', res: 'NỘ LONG', hp: 1050, ad: 64, arm: 37, as: 0.86, spells: ['flash', 'ignite'] },
    growth: { hpG: 94, adG: 3.6, asG: 0.028, armG: 4.0, mrG: 1.9 },
    skills: {
      P: { name: 'Giáp Vảy Rồng (Nội tại)', meta: 'Hạ tướng +3 Vảy, mỗi 3 lính +1 Vảy · Đánh thường +ST phép % máu', desc: 'Hạ gục tướng địch tăng +3 cộng dồn Vảy Rồng (mỗi 3 lính +1 Vảy), tăng vĩnh viễn +1.5 Giáp & +1.5 Kháng phép mỗi cộng dồn. Đòn đánh thường gây thêm ST phép theo máu tối đa mục tiêu.' },
      Q: { name: 'Tàn Hỏa Kích (Q)', meta: 'Hồi: 6.0s | 0 NL | 2 nhịp (3 ở Dạng Rồng) đánh lan & giảm hồi khi AA', desc: 'Mỗi đòn đánh thường giảm 1.25s hồi chiêu Q. Kích hoạt cường hóa 2 đòn đánh kế tiếp đánh lan ST vật lý + ST phép % máu (Dạng Rồng có thêm nhịp Q3 cắn đơn mục tiêu cực mạnh!).' },
      W: { name: 'Khiên Hỏa Ngục (W)', meta: 'Hồi: 11s | 0 NL | +Lá Chắn & +34% Tốc chạy, sau phát nổ AoE', desc: 'Bao bọc hỏa ngục 2.2s nhận Lá Chắn và +34% Tốc chạy trước khi phát nổ ST phép xung quanh (tái kích hoạt sau 0.8s để nổ sớm). Ở Dạng Rồng, vụ nổ trúng tướng địch hồi 8%–14% Máu tối đa!' },
      E: { name: 'Bộc Viêm (E)', meta: 'Hồi: 8.5s | 0 NL | Tầm: 440 px | Cầu lửa nổ AoE (Rồng xuyên thấu & rải lửa)', desc: 'Phóng cầu lửa nổ gây ST phép diện rộng và làm chậm 1.6s. Ở Dạng Rồng, cầu lửa bay xuyên mục tiêu và để lại vệt lửa thiêu đốt mặt đất trong 3.5s.' },
      R: { name: 'Hóa Rồng (R)', meta: 'Cần 100 Nộ Long | Lao xuyên địa hình Hoảng Sợ 1.15s & Cường hóa QWE', desc: 'Khi đủ 100 Nộ Long, bay không thể cản phá tới 360 px hất hoảng sợ kẻ địch 1.15s và hóa thành Long Thần: tăng kích thước, +42 tầm đánh, cộng Máu tối đa và nâng cấp toàn bộ chiêu Q/W/E tới khi cạn Nộ.' }
    },
    portraitBg: '#6b1d08',
    drawPortrait(c) {
      c.fillStyle = '#451208'; c.beginPath(); c.ellipse(48, 56, 36, 38, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7c2d12'; c.beginPath(); c.arc(48, 90, 34, Math.PI, Math.PI * 2); c.fill();
      c.strokeStyle = '#fb923c'; c.lineWidth = 2.4; c.stroke();
      c.fillStyle = '#fca5a5'; c.beginPath(); c.ellipse(48, 51, 15, 18, 0, 0, Math.PI * 2); c.fill();
      // Draconic armored cheek plates & swept horns
      c.fillStyle = '#9a3412';
      c.beginPath(); c.moveTo(22, 46); c.lineTo(14, 18); c.lineTo(36, 32); c.lineTo(48, 24); c.lineTo(60, 32); c.lineTo(82, 18); c.lineTo(74, 46); c.lineTo(62, 40); c.lineTo(48, 43); c.lineTo(34, 40); c.closePath(); c.fill();
      c.strokeStyle = '#fde047'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#fef08a'; c.shadowColor = '#f97316'; c.shadowBlur = 9;
      c.beginPath(); c.ellipse(40, 49, 4, 2.4, 0.15, 0, Math.PI * 2); c.ellipse(56, 49, 4, 2.4, -0.15, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#421409';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fb923c'; c.beginPath(); c.moveTo(12, 34); c.lineTo(24, 10); c.lineTo(36, 34); c.lineTo(24, 28); c.closePath(); c.fill(); c.strokeStyle = '#fde047'; c.lineWidth = 2; c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#451408';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f97316'; c.lineWidth = 4; c.beginPath(); c.moveTo(14, 42); c.lineTo(26, 14); c.moveTo(26, 44); c.lineTo(42, 16); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(38, 16, 6, 0, Math.PI * 2); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#451a07';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(249,115,22,0.35)'; c.strokeStyle = '#fb923c'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(28, 28, 7, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#4a1707';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#f97316'; c.beginPath(); c.ellipse(28, 28, 16, 11, -0.3, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fef08a'; c.beginPath(); c.arc(32, 26, 7, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#4f1206';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(10, 38); c.quadraticCurveTo(28, 8, 46, 38); c.lineTo(34, 30); c.lineTo(28, 44); c.lineTo(22, 30); c.closePath(); c.fill(); c.strokeStyle = '#fde047'; c.lineWidth = 2; c.stroke();
      }
    },
    getScale: ch => (ch.shyDragon ? 1.24 : 1.0),
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, (ch.shyDragon ? 24 : 18) * shScale, 9 * shScale, 0, 0, Math.PI * 2); c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.2;
      c.scale(flip * sc, sc);

      const stride = Math.sin(ch.walkCycle) * 6.5;
      if (ch.shyDragon) {
        const flap = Math.sin(performance.now() * 0.012) * 8;
        // Spiked dragon tail
        c.strokeStyle = '#9a3412'; c.lineWidth = 6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-8, -10 + bob); c.quadraticCurveTo(-26, -2 + flap * 0.3, -34, -14 + flap * 0.4); c.stroke();
        // Broad wyvern wings
        c.fillStyle = '#7c2d12'; c.strokeStyle = '#fb923c'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(-4, -32 + bob); c.quadraticCurveTo(-28, -56 + flap, -36, -24 + flap * 0.6); c.lineTo(-14, -18 + bob); c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(2, -34 + bob); c.quadraticCurveTo(-18, -58 - flap * 0.6, -26, -32 - flap * 0.4); c.lineTo(-6, -22 + bob); c.closePath(); c.fill(); c.stroke();
      }

      c.fillStyle = ch.shyDragon ? '#7c2d12' : '#3b0764';
      c.beginPath(); c.ellipse(-5 - stride * 0.4, -1, 5.6, 10, 0.14, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(5 + stride * 0.4, -1, 5.6, 10, -0.14, 0, Math.PI * 2); c.fill();

      // Scaled torso + fiery core
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : (ch.shyDragon ? '#c2410c' : '#581c87');
      c.beginPath(); c.roundRect(-11, -35 + bob, 22, 27, 6); c.fill();
      c.strokeStyle = ch.shyDragon ? '#fde047' : '#f97316'; c.lineWidth = 2; c.stroke();
      c.fillStyle = ch.shyDragon ? '#fde047' : '#fb923c';
      c.beginPath(); c.moveTo(0, -31 + bob); c.lineTo(5, -23 + bob); c.lineTo(0, -15 + bob); c.lineTo(-5, -23 + bob); c.closePath(); c.fill();

      // Head & dragon horns
      if (ch.shyDragon) {
        c.fillStyle = '#9a3412';
        c.beginPath(); c.moveTo(-6, -46 + bob); c.lineTo(14, -42 + bob); c.lineTo(16, -36 + bob); c.lineTo(-4, -34 + bob); c.closePath(); c.fill();
        c.strokeStyle = '#fde047'; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(-4, -45 + bob); c.lineTo(-14, -57 + bob); c.moveTo(2, -45 + bob); c.lineTo(-6, -56 + bob); c.stroke();
        c.fillStyle = '#fef08a'; c.shadowColor = '#f97316'; c.shadowBlur = 9;
        c.beginPath(); c.arc(7, -41 + bob, 2.6, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
      } else {
        c.fillStyle = '#fca5a5'; c.beginPath(); c.arc(1, -41 + bob, 8.2, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#c2410c';
        c.beginPath(); c.moveTo(-7, -43 + bob); c.lineTo(-12, -55 + bob); c.lineTo(-1, -48 + bob); c.lineTo(8, -55 + bob); c.lineTo(6, -43 + bob); c.closePath(); c.fill();
        c.fillStyle = '#fde047'; c.fillRect(1, -43 + bob, 3.2, 2.2); c.fillRect(5.5, -43 + bob, 3.2, 2.2);
      }

      // Fiery dragon-claw gauntlets
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.25 * ch.aaSwingDir : 0;
      c.save(); c.translate(10, -21 + bob); c.rotate(swing);
      const qLit = ch.shyQCharges > 0;
      c.fillStyle = qLit ? '#fde047' : '#ea580c';
      c.shadowColor = qLit ? '#fef08a' : '#f97316'; c.shadowBlur = qLit ? 12 : 6;
      c.beginPath(); c.roundRect(-2, -6, 15, 11, 4); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.moveTo(12, -5); c.lineTo(19, -2); c.lineTo(12, 0); c.moveTo(12, 1); c.lineTo(19, 4); c.lineTo(12, 5); c.fill();
      c.shadowBlur = 0; c.restore();
      c.restore();
    },
    championRings: [
      {
        order: 320,
        draw(c, ch, opp, api) {
        if (ch.id === 'shyvana' && ch.shyWTimer > 0) {
          const radW = ch.shyDragon ? 46 : 36;
          const t = performance.now() * 0.012;
          c.strokeStyle = ch.shyDragon ? 'rgba(249, 115, 22, 0.92)' : 'rgba(251, 146, 60, 0.88)';
          c.fillStyle = 'rgba(249, 115, 22, 0.14)'; c.lineWidth = 2.8;
          c.beginPath(); c.ellipse(0, 4, radW, radW * 0.52, 0, t, t + Math.PI * 1.75); c.fill(); c.stroke();
        }
        }
      }
    ],
    groundFx: [
      {
        order: 40,
        draw(ctx, api) {
        for (const sf of api.state.shyvanaFires) {
          const a = clamp(sf.life / 0.6, 0, 1);
          ctx.save();
          const sg = ctx.createRadialGradient(sf.x, sf.y, 10, sf.x, sf.y, sf.r);
          sg.addColorStop(0, `rgba(253, 224, 71, ${0.34 * a})`);
          sg.addColorStop(0.55, `rgba(249, 115, 22, ${0.28 * a})`);
          sg.addColorStop(1, 'rgba(154, 52, 18, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.ellipse(sf.x, sf.y, sf.r, sf.r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(251, 146, 60, ${0.55 * a})`; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
        }
        }
      }
    ],
    projectiles: {
      shyE(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#f97316'; ctx.shadowBlur = p.isDragon ? 20 : 14;
        ctx.fillStyle = p.isDragon ? '#fb923c' : '#ea580c';
        ctx.beginPath(); ctx.ellipse(0, 0, p.isDragon ? 18 : 13, p.isDragon ? 12 : 8.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(4, 0, p.isDragon ? 8 : 5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      shyQ(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 14);
        ctx.strokeStyle = s.isBite ? `rgba(254, 240, 138, ${a})` : (s.isDragon ? `rgba(249, 115, 22, ${a})` : `rgba(251, 146, 60, ${a})`);
        ctx.lineWidth = s.isBite ? 9 * a : 6 * a;
        const rQ = s.isDragon ? 72 : 52;
        ctx.beginPath(); ctx.arc(0, 0, rQ, s.angle - (s.isBite ? 0.55 : 1.0), s.angle + (s.isBite ? 0.55 : 1.0)); ctx.stroke();
      },
      shyWBoom(ctx, s, a, api) {
        drawShyRing(ctx, s, a);
      },
      shyEBoom(ctx, s, a, api) {
        drawShyRing(ctx, s, a);
      },
      shyRLand(ctx, s, a, api) {
        drawShyRing(ctx, s, a);
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.shyWTimer > 0 ? { priority: 310, text: `KHIÊN HỎA (${ch.shyWTimer.toFixed(1)}s)`, color: '#fb923c' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: clamp(ch.shyFury / 100, 0, 1), color: ch.shyDragon ? '#f97316' : (ch.shyFury >= 100 ? '#fde047' : '#fb923c') };
    },
    sfx: {
      shyQ() { this.whoosh(2200, 420, 0.18, 0.24, 2.2); this.tone('sawtooth', 620, 180, 0.14, 0.18); },
      shyW() { this.tone('sawtooth', 220, 460, 0.28, 0.18); this.whoosh(800, 2100, 0.28, 0.22, 2.0); },
      shyWBoom() { this.tone('sawtooth', 340, 88, 0.28, 0.28); this.whoosh(2200, 240, 0.26, 0.28, 1.5); },
      shyE() { this.whoosh(2000, 480, 0.22, 0.22, 2.2); this.tone('sawtooth', 520, 210, 0.18, 0.18); },
      shyEHit() { this.tone('sawtooth', 320, 78, 0.28, 0.28); this.whoosh(2400, 220, 0.26, 0.26, 1.5); },
      shyR() { this.tone('sawtooth', 160, 52, 0.52, 0.34); this.tone('triangle', 420, 110, 0.44, 0.24); this.whoosh(650, 2800, 0.48, 0.32, 1.8); }
    }
  });
})();
