(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'xinzhao',
    label: 'Xin Zhao',
    info: { role: 'Đấu Sĩ / Áp Sát', res: 'NĂNG LƯỢNG', hp: 1060, ad: 66, arm: 36, as: 0.86, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 3.9, asG: 0.031, armG: 3.7, mrG: 1.9 },
    skills: {
      P: { name: 'Quyết Đoán', meta: 'Nội tại | Hồi máu tăng theo cấp trên cả lính & trụ', desc: 'Mỗi đòn đánh thứ ba (lên tướng, lính hoặc trụ) hoặc cú đâm W gây thêm sát thương vật lý và hồi 46 + 4/cấp Máu. Đánh dấu tướng địch bị Thách Thức trong 3.5s.' },
      Q: { name: 'Liên Hoàn Tam Kích (Q)', meta: 'Hồi: 6.5s | 30 NL | Tác dụng lên cả Trụ', desc: 'Tái tạo đánh thường và cường hóa 3 đòn kế tiếp (sát thương tăng theo cấp, giảm 1s hồi chiêu W/E/R). Đòn thứ 3 Hất Tung lính hoặc tướng trong 0.75s!' },
      W: { name: 'Phong Lôi Thương (W)', meta: 'Hồi: 8.5s | 50 NL | Dọn lính & Đánh dấu', desc: 'Quét thương hình nón rồi đâm tầm xa (sát thương tăng theo cấp) xuyên lính và tướng, Làm Chậm 45% và đánh dấu Thách Thức.' },
      E: { name: 'Can Trường (E)', meta: 'Hồi: 9.0s | 45 NL | Lao lên lính hoặc tướng', desc: 'Lao tới tướng hoặc lính địch gây sát thương phép diện rộng (tăng theo cấp), Làm Chậm 30% và tăng +45% Tốc Độ Đánh (4.5s). Tầm tăng lên 450 lên tướng bị Thách Thức!' },
      R: { name: 'Bán Nguyệt Thương (R)', meta: 'Hồi: 30s | 80 NL | Miễn nhiễm vòng ngoài', desc: 'Quét trường thương gây sát thương tăng theo cấp + 14% Máu hiện tại, Đẩy Lùi địch không bị Thách Thức và miễn nhiễm sát thương tướng/lính ngoài vòng 178 px trong 4s (không chặn đạn Trụ).' }
    },
    portraitBg: '#1e3a8a',
    drawPortrait(c) {
      c.fillStyle = '#141721'; c.beginPath(); c.moveTo(36, 22); c.quadraticCurveTo(4, 14, 10, 62); c.lineTo(30, 52); c.closePath(); c.fill();
      c.fillStyle = '#1e3a8a'; c.beginPath(); c.arc(48, 88, 34, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#94a3b8'; c.beginPath(); c.moveTo(64, 64); c.lineTo(88, 70); c.lineTo(84, 92); c.lineTo(60, 88); c.closePath(); c.fill();
      c.strokeStyle = '#d4af37'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#1d4ed8'; c.beginPath(); c.moveTo(22, 66); c.lineTo(18, 46); c.lineTo(36, 58); c.closePath(); c.fill();
      c.fillStyle = '#e2b28e'; c.beginPath(); c.ellipse(48, 48, 16, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#141721'; c.beginPath(); c.arc(48, 36, 18, Math.PI * 0.9, Math.PI * 2.1); c.fill();
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(48, 22); c.quadraticCurveTo(60, 22, 62, 34); c.lineTo(52, 34); c.closePath(); c.fill();
      c.strokeStyle = '#111827'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(37, 44); c.lineTo(45, 46); c.moveTo(59, 44); c.lineTo(51, 46); c.stroke();
      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(41, 48, 2, 0, Math.PI * 2); c.arc(55, 48, 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d4af37'; c.fillRect(41, 16, 14, 5);
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#12264d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(13 + i * 11, 34); c.lineTo(13 + i * 11, 14); c.stroke(); } c.fillStyle = '#4ade80'; c.beginPath(); c.arc(24, 24, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#1b2c52';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, 44); c.lineTo(26, 18); c.stroke(); c.beginPath(); c.moveTo(22, 46); c.lineTo(38, 12); c.stroke(); c.beginPath(); c.moveTo(34, 44); c.lineTo(46, 20); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#10294f';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#93c5fd'; c.lineWidth = 3; c.beginPath(); c.arc(20, 36, 16, -1.2, 0.5); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 46); c.lineTo(46, 10); c.stroke(); c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(48, 8); c.lineTo(34, 14); c.lineTo(42, 22); c.closePath(); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#122c5e';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#60a5fa'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 42); c.lineTo(44, 14); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(48, 11); c.lineTo(31, 13); c.lineTo(41, 26); c.closePath(); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#26210c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#93c5fd'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 10, -0.6, Math.PI * 1.1); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 23 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 2.4;
      c.scale(flip * sc, sc);
      const wave = Math.sin(performance.now() * 0.0085) * 6;
      c.fillStyle = 'rgba(217, 155, 67, 0.85)';
      c.beginPath(); c.moveTo(-6, -24 + bob); c.quadraticCurveTo(-24, -20 + wave, -44, -14 + wave * 1.3); c.quadraticCurveTo(-26, -11, -8, -16 + bob); c.fill();
      const stride = Math.sin(ch.walkCycle) * 7;
      c.fillStyle = '#1e2b4d';
      c.beginPath(); c.ellipse(-6 - stride * 0.4, -2, 8, 12, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(7 + stride * 0.4, -1, 8, 12, -0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#94a3b8'; c.fillRect(-10 - stride * 0.4, 2, 9, 7); c.fillRect(3 + stride * 0.4, 3, 9, 7);
      c.fillStyle = '#1d3b8a'; c.beginPath(); c.moveTo(-13, -14 + bob); c.lineTo(13, -14 + bob); c.lineTo(10, 1 + bob); c.lineTo(-11, 0 + bob); c.closePath(); c.fill();
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#64748b'; c.beginPath(); c.roundRect(-14, -35 + bob, 28, 25, 6); c.fill();
      c.fillStyle = '#1e40af'; c.beginPath(); c.moveTo(-13, -34 + bob); c.lineTo(6, -12 + bob); c.lineTo(-9, -11 + bob); c.lineTo(-14, -22 + bob); c.closePath(); c.fill();
      c.fillStyle = '#d4af37'; c.fillRect(-13, -15 + bob, 26, 4);
      c.fillStyle = '#1d3b8a'; c.beginPath(); c.moveTo(-14, -34 + bob); c.lineTo(-18, -44 + bob); c.lineTo(-4, -36 + bob); c.closePath(); c.fill();
      c.fillStyle = '#94a3b8'; c.beginPath(); c.ellipse(11, -30 + bob, 11, 7, 0.25, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d4af37'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#dfb08c'; c.beginPath(); c.arc(1, -42 + bob, 9.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#141721'; c.beginPath(); c.arc(0, -45 + bob, 10, Math.PI * 0.85, Math.PI * 2.1); c.fill();
      c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(2, -52 + bob); c.quadraticCurveTo(9, -54 + bob, 11, -47 + bob); c.lineTo(5, -47 + bob); c.closePath(); c.fill();
      c.strokeStyle = '#141721'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-4, -50 + bob); c.bezierCurveTo(-18, -68 + bob, -40, -54 + wave, -36, -24 + wave * 1.1); c.stroke();
      c.fillStyle = '#d4af37'; c.fillRect(-7, -53 + bob, 5, 4);
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.45 * ch.aaSwingDir : 0;
      const thrustOff = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 12 : 0;
      c.save(); c.translate(8 + thrustOff * 0.4, -21 + bob); c.rotate(-0.22 + swing * 0.45);
      c.strokeStyle = '#475569'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-26, 4); c.lineTo(34, -8); c.stroke();
      c.fillStyle = '#2563eb'; c.beginPath(); c.moveTo(24, -6); c.quadraticCurveTo(18, 8 + wave * 0.5, 10, 6); c.lineTo(20, -4); c.fill();
      c.shadowColor = ch.qCharges > 0 ? '#fde047' : (ch.eAsBuffTimer > 0 ? '#60a5fa' : '#bae6fd'); c.shadowBlur = ch.qCharges > 0 ? 15 : 8;
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.moveTo(30, -7); c.lineTo(56, -13); c.lineTo(34, -2); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(31, -8); c.lineTo(44, -18); c.lineTo(36, -9); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(32, -4); c.lineTo(45, 0); c.lineTo(36, -6); c.closePath(); c.fill();
      c.fillStyle = ch.qCharges > 0 ? '#fde047' : '#38bdf8'; c.beginPath(); c.arc(36, -8, 3, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0; c.restore(); c.restore();
    },
    championRings: [
      {
        order: 160,
        draw(c, ch, opp, api) {
        if (ch.challengedTimer > 0) {
          c.strokeStyle = 'rgba(253, 224, 71, 0.85)'; c.lineWidth = 2.2; c.setLineDash([7, 5]);
          c.beginPath(); c.ellipse(0, 5, 31, 15, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        }
        }
      }
    ],
    groundFx: [
      {
        order: 90,
        draw(ctx, api) {
        for (const ch of [api.state.fighters.blue, api.state.fighters.red]) {
          if (ch && ch.alive && ch.id === 'xinzhao' && ch.rGuardTimer > 0) {
            ctx.save();
            const alpha = clamp(ch.rGuardTimer / 0.5, 0, 1), rad = 178, rot = performance.now() * 0.002;
            const cg = ctx.createRadialGradient(ch.x, ch.y, rad * 0.55, ch.x, ch.y, rad);
            cg.addColorStop(0, 'rgba(253, 224, 71, 0)'); cg.addColorStop(0.85, `rgba(96, 165, 250, ${0.14 * alpha})`); cg.addColorStop(1, `rgba(253, 224, 71, ${0.36 * alpha})`);
            ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = `rgba(253, 224, 71, ${0.88 * alpha})`; ctx.lineWidth = 3; ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 12;
            ctx.beginPath(); ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = `rgba(186, 230, 253, ${0.75 * alpha})`; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(ch.x, ch.y, rad - 5, rot, rot + 0.9); ctx.stroke();
            ctx.beginPath(); ctx.arc(ch.x, ch.y, rad - 5, rot + Math.PI, rot + Math.PI + 0.9); ctx.stroke();
            ctx.shadowBlur = 0; ctx.restore();
          }
        }
        }
      }
    ],
    slashFx: {
      spearHit(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(253,224,71,${a})` : `rgba(147,197,253,${a})`, s.crit ? 6.5 : 4.5, 52);
      },
      xzCone(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 14); ctx.fillStyle = `rgba(96, 165, 250, ${0.22 * a})`; ctx.strokeStyle = `rgba(253, 224, 71, ${0.9 * a})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, s.r, s.angle - 1.0, s.angle + 1.0); ctx.closePath(); ctx.fill(); ctx.stroke();
      },
      xzThrust(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(147, 197, 253, ${a})`; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16; ctx.lineWidth = 14 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
        ctx.strokeStyle = `rgba(254, 240, 138, ${a})`; ctx.lineWidth = 5 * a; ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke(); ctx.shadowBlur = 0;
      },
      crescentSweep(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 22; ctx.lineWidth = 14 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y - 10, s.r * (1.06 - a * 0.16), 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.rGuardTimer > 0) return { priority: 110, text: `BÁN NGUYỆT (${ch.rGuardTimer.toFixed(1)}s)`, color: '#fde047' };
      if (ch.challengedTimer > 0) return { priority: 250, text: 'THÁCH THỨC', color: '#fde047' };
      return null;
    },
    sfx: {
      spearThrust() { this.whoosh(3100, 620, 0.22, 0.28, 3.2); this.tone('triangle', 1480, 420, 0.14, 0.14); },
      spearCharge() { this.whoosh(1200, 2600, 0.22, 0.26, 2.5); this.tone('sine', 420, 960, 0.16, 0.15); },
      crescentGuard() { this.whoosh(2400, 280, 0.48, 0.34, 1.8); this.tone('sawtooth', 520, 180, 0.32, 0.18); this.tone('sine', 1040, 1560, 0.38, 0.18); }
    }
  });
})();
