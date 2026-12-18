(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawZedModel(c, x, y, facing, walkCycle, aaAnim, aaSwingDir, airborneZ, hurtFlash, isShadow, shadowKind, scaleMod = 1.0) {
    c.save(); c.translate(x, y);
    if (isShadow) {
      c.globalAlpha = 0.78;
      c.strokeStyle = shadowKind === 'R' ? 'rgba(239, 68, 68, 0.85)' : 'rgba(168, 85, 247, 0.85)';
      c.lineWidth = 2.2; c.beginPath(); c.ellipse(0, 5, 25, 12, 0, 0, Math.PI * 2); c.stroke();
    }
    const shScale = clamp(1 - airborneZ / 120, 0.45, 1);
    c.fillStyle = isShadow ? 'rgba(18, 6, 24, 0.6)' : 'rgba(0,0,0,0.44)';
    c.beginPath(); c.ellipse(0, 6, 22 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();
    c.translate(0, -airborneZ);
    const flip = Math.cos(facing) < 0 ? -1 : 1;
    const bob = isShadow ? Math.sin(performance.now() * 0.007) * 2.2 : Math.sin(walkCycle) * 2.4;
    c.scale(flip * scaleMod, scaleMod);
    const wave = Math.sin(performance.now() * 0.009) * 5;
    c.fillStyle = isShadow ? '#2b0914' : '#991b1b';
    c.beginPath(); c.moveTo(-6, -32 + bob); c.quadraticCurveTo(-24, -26 + wave, -38, -12 + wave * 1.2); c.quadraticCurveTo(-20, -14, -8, -18 + bob); c.fill();
    const stride = isShadow ? 0 : Math.sin(walkCycle) * 7;
    c.fillStyle = isShadow ? '#0f0b14' : '#1f1b2e';
    c.beginPath(); c.ellipse(-6 - stride * 0.4, -2, 7.5, 12, 0.22, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(7 + stride * 0.4, -1, 7.5, 12, -0.22, 0, Math.PI * 2); c.fill();
    c.fillStyle = isShadow ? '#272033' : '#4b5563'; c.fillRect(-10 - stride * 0.4, 2, 9, 7); c.fillRect(3 + stride * 0.4, 3, 9, 7);
    c.fillStyle = hurtFlash > 0 ? '#ffffff' : (isShadow ? '#120d1a' : '#262b36');
    c.beginPath(); c.roundRect(-13, -34 + bob, 26, 26, 6); c.fill();
    c.fillStyle = isShadow ? '#3b0b18' : '#b91c1c'; c.fillRect(-12, -16 + bob, 24, 5);
    c.fillStyle = isShadow ? '#2d2638' : '#717d8c';
    c.beginPath(); c.moveTo(-11, -33 + bob); c.lineTo(11, -33 + bob); c.lineTo(6, -18 + bob); c.lineTo(-6, -18 + bob); c.closePath(); c.fill();
    c.fillStyle = isShadow ? '#241e30' : '#5b6573';
    c.beginPath(); c.moveTo(-19, -31 + bob); c.quadraticCurveTo(-15, -42 + bob, -6, -34 + bob); c.lineTo(-10, -24 + bob); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(19, -31 + bob); c.quadraticCurveTo(15, -42 + bob, 6, -34 + bob); c.lineTo(10, -24 + bob); c.closePath(); c.fill();
    c.fillStyle = isShadow ? '#450a18' : '#b91c1c'; c.beginPath(); c.ellipse(0, -34 + bob, 11, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = isShadow ? '#1a1524' : '#6b7280'; c.beginPath(); c.arc(0, -43 + bob, 10, 0, Math.PI * 2); c.fill();
    c.fillStyle = isShadow ? '#0c0812' : '#374151'; c.beginPath(); c.arc(2, -41 + bob, 7.5, -0.3, Math.PI * 0.9); c.fill();
    c.fillStyle = shadowKind === 'W' && isShadow ? '#e879f9' : '#ff2a3c';
    c.shadowColor = shadowKind === 'W' && isShadow ? '#c084fc' : '#ef4444'; c.shadowBlur = 7;
    c.beginPath(); c.moveTo(-2, -44 + bob); c.lineTo(2, -43 + bob); c.lineTo(-1, -42 + bob); c.fill();
    c.beginPath(); c.moveTo(8, -44 + bob); c.lineTo(4, -43 + bob); c.lineTo(7, -42 + bob); c.fill();
    c.shadowBlur = 0;
    const swing = aaAnim > 0 ? Math.sin((aaAnim / 0.22) * Math.PI) * 1.45 * aaSwingDir : 0;
    function drawWristBlades(ax, ay, rot) {
      c.save(); c.translate(ax, ay); c.rotate(rot);
      c.fillStyle = isShadow ? '#2c2338' : '#4b5563'; c.fillRect(-3, -4, 10, 8);
      c.strokeStyle = isShadow ? '#9ca3af' : '#e2e8f0'; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(6, -2.5); c.lineTo(24, -6); c.stroke();
      c.beginPath(); c.moveTo(6, 2.5); c.lineTo(21, 1); c.stroke();
      c.restore();
    }
    drawWristBlades(11, -21 + bob, -0.25 + swing);
    drawWristBlades(-11, -18 + bob, 2.5 - swing * 0.6);
    c.restore();
  }

  function drawZedMark(ctx, s, a) {
    const sz = s.type === 'markPop' ? 58 * (1.2 - a * 0.3) : 42;
    ctx.strokeStyle = `rgba(255, 30, 66, ${a})`; ctx.shadowColor = '#ff1e42'; ctx.shadowBlur = 16; ctx.lineWidth = s.type === 'markPop' ? 7 : 4.5;
    ctx.beginPath(); ctx.moveTo(s.x - sz, s.y - 20 - sz); ctx.lineTo(s.x + sz, s.y - 20 + sz); ctx.moveTo(s.x + sz, s.y - 20 - sz); ctx.lineTo(s.x - sz, s.y - 20 + sz); ctx.stroke(); ctx.shadowBlur = 0;

  }

  window.registerChampion({
    id: 'zed',
    label: 'Zed',
    info: { role: 'Sát Thủ / Bóng Tối', res: 'NỘI NĂNG', hp: 980, ad: 67, arm: 32, as: 0.90, spells: ['flash', 'ignite'] },
    growth: { hpG: 82, adG: 4.0, asG: 0.030, armG: 3.4, mrG: 1.8 },
    skills: {
      P: { name: 'Khinh Thường Kẻ Yếu', meta: 'Nội tại | Ăn lính cực dễ & kết liễu thấp máu', desc: 'Đòn đánh thường lên mục tiêu dưới 50% máu gây thêm 9% máu tối đa thành sát thương phép (hồi 8s trên tướng, không hồi chiêu trên lính).' },
      Q: { name: 'Phi Tiêu Sắc Lẻm (Q)', meta: 'Hồi: 4.2s | 55 Nội Năng | Xuyên lính', desc: 'Zed và Phân Thân cùng phóng phi tiêu gây sát thương vật lý (tăng theo cấp + 85% SMCK, giảm còn 65% sau mục tiêu đầu). Trúng tướng kép hồi +35 Nội Năng.' },
      W: { name: 'Phân Thân Bóng Tối (W)', meta: 'Hồi: 11.5s | 35 Nội Năng | Tái kích hoạt: Đổi chỗ', desc: 'Phóng phân thân tồn tại 5s bắt chước Q và E. Ấn W lần hai để đổi vị trí!' },
      E: { name: 'Đường Kiếm Bóng Tối (E)', meta: 'Hồi: 3.8s | 40 Nội Năng | Dọn lính nhanh', desc: 'Zed cùng các Phân Thân xoáy kiếm gây sát thương (tăng theo cấp + 65% SMCK) lên mọi lính và tướng xung quanh. Zed chém trúng tướng giảm 2s hồi W; bóng chém làm chậm 35%.' },
      R: { name: 'Dấu Ấn Tử Thần (R)', meta: 'Hồi: 30s | 0 Nội Năng | Né được cả đạn Trụ!', desc: 'Để lại Phân Thân (6s), trở nên không thể chỉ định 0.55s (xóa mục tiêu Trụ!) rồi khắc Dấu Ấn lên tướng địch. Sau 3s phát nổ 100% SMCK + 38% sát thương đã gây.' }
    },
    portraitBg: '#4a1220',
    drawPortrait(c) {
      c.fillStyle = '#991b1b'; c.beginPath(); c.arc(48, 84, 34, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = '#374151'; c.beginPath(); c.moveTo(14, 72); c.lineTo(34, 62); c.lineTo(32, 92); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(82, 72); c.lineTo(62, 62); c.lineTo(64, 92); c.closePath(); c.fill();
      c.fillStyle = '#6b7280'; c.beginPath(); c.ellipse(48, 46, 19, 23, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1f2937'; c.beginPath(); c.moveTo(32, 46); c.lineTo(64, 46); c.lineTo(57, 68); c.lineTo(48, 72); c.lineTo(39, 68); c.closePath(); c.fill();
      c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.beginPath(); c.moveTo(41, 53); c.lineTo(41, 66); c.moveTo(48, 52); c.lineTo(48, 68); c.moveTo(55, 53); c.lineTo(55, 66); c.stroke();
      c.strokeStyle = '#f87171'; c.lineWidth = 2; c.beginPath(); c.moveTo(42, 34); c.lineTo(48, 40); c.lineTo(54, 34); c.stroke();
      c.fillStyle = '#ff2a3c'; c.shadowColor = '#ef4444'; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(33, 43); c.lineTo(44, 47); c.lineTo(36, 48); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(63, 43); c.lineTo(52, 47); c.lineTo(60, 48); c.closePath(); c.fill(); c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#260b1c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#e879f9'; c.lineWidth = 3; c.beginPath(); c.moveTo(10, 24); c.quadraticCurveTo(24, 10, 38, 24); c.quadraticCurveTo(24, 38, 10, 24); c.stroke(); c.fillStyle = '#ff2a55'; c.beginPath(); c.arc(24, 24, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#2e0b14';
        c.fillRect(0, 0, w, h);
        c.save(); c.translate(28, 28); c.fillStyle = '#e2e8f0'; for (let b = 0; b < 3; b++) { c.rotate((Math.PI * 2) / 3); c.beginPath(); c.moveTo(0, -2); c.lineTo(20, -6); c.lineTo(9, 6); c.closePath(); c.fill(); } c.fillStyle = '#ef4444'; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill(); c.restore();
      } else if (slot === 'W') {
        c.fillStyle = '#1b0d2b';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#0f0718'; c.strokeStyle = '#c084fc'; c.lineWidth = 2.5; c.beginPath(); c.arc(28, 19, 8, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.roundRect(17, 28, 22, 20, 6); c.fill(); c.stroke(); c.fillStyle = '#e879f9'; c.fillRect(23, 17, 3, 2); c.fillRect(30, 17, 3, 2);
      } else if (slot === 'E') {
        c.fillStyle = '#2e0d12';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f87171'; c.lineWidth = 4.5; c.beginPath(); c.arc(28, 28, 16, 0.3, Math.PI * 1.6); c.stroke(); c.strokeStyle = '#c084fc'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 10, Math.PI, Math.PI * 2.5); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#26060b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ff2a55'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(12, 12); c.lineTo(44, 44); c.moveTo(44, 12); c.lineTo(12, 44); c.stroke(); c.strokeStyle = '#fca5a5'; c.lineWidth = 2; c.beginPath(); c.arc(28, 28, 12, 0, Math.PI * 2); c.stroke();
      }
    },
    draw(c, ch, api) {
      if (ch.untargetableTimer > 0) {
        c.save(); c.globalAlpha = 0.45; c.fillStyle = '#dc2626';
        c.beginPath(); c.arc(ch.x, ch.y - 18, 22, 0, Math.PI * 2); c.fill(); c.restore();
        return;
      }
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch); c.restore();
      drawZedModel(c, ch.x, ch.y, ch.facing, ch.walkCycle, ch.aaAnim, ch.aaSwingDir, ch.airborneZ, ch.hurtFlash, false, null, api.getChampScale(ch));
    },
    championRings: [
      {
        order: 140,
        draw(c, ch, opp, api) {
        if (ch.deathMark) {
          const t = performance.now() * 0.008;
          c.strokeStyle = 'rgba(255, 42, 85, 0.9)'; c.lineWidth = 2.6;
          c.beginPath(); c.arc(0, 4, 32, t, t + Math.PI * 1.3); c.stroke();
          c.beginPath(); c.arc(0, 4, 32, t + Math.PI, t + Math.PI * 2.3); c.stroke();
        }
        }
      }
    ],
    groundFx: [
      {
        order: 210,
        draw(ctx, api) {
        for (const s of api.state.shadows) {
          if (!s.swapped && s.owner === api.getPlayer()) {
            ctx.save(); ctx.setLineDash([5, 6]);
            ctx.strokeStyle = s.kind === 'R' ? 'rgba(239, 68, 68, 0.42)' : 'rgba(192, 132, 252, 0.42)';
            ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(s.owner.x, s.owner.y); ctx.lineTo(s.x, s.y); ctx.stroke();
            ctx.restore();
          }
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const s of api.state.shadows) renderList.push({ y: s.y, draw: () => drawZedModel(ctx, s.x, s.y, s.facing, 0, 0, 1, 0, 0, true, s.kind, 1.0) });
    },
    projectiles: {
      shuriken(ctx, p, api) {
        ctx.rotate(p.spin); ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 10; ctx.fillStyle = '#e2e8f0';
        for (let b = 0; b < 3; b++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(17, -5); ctx.lineTo(8, 5); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      zedClaw(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(244,63,94,${a})`, s.crit ? 6.5 : 4.5, 44);
      },
      shadowSlash(ctx, s, a, api) {
        ctx.strokeStyle = s.isShadow ? `rgba(192, 132, 252, ${a})` : `rgba(239, 68, 68, ${a})`;
        ctx.fillStyle = s.isShadow ? `rgba(126, 34, 206, ${a * 0.16})` : `rgba(185, 28, 28, ${a * 0.16})`;
        ctx.lineWidth = 7 * a; ctx.beginPath(); ctx.arc(s.x, s.y - 10, s.r * (1.06 - a * 0.18), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      },
      markApply(ctx, s, a, api) {
        drawZedMark(ctx, s, a);
      },
      markPop(ctx, s, a, api) {
        drawZedMark(ctx, s, a);
      }
    },
    minimap: [
      {
        stage: 'mid',
        draw(mc, mw, mh, W, H, is1v1, api) {
        for (const s of api.state.shadows) { mc.fillStyle = s.kind === 'R' ? '#f87171' : '#c084fc'; mc.beginPath(); mc.arc((s.x / W) * mw, (s.y / H) * mh, 2.8, 0, Math.PI * 2); mc.fill(); }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      if (ch.deathMark) {
        const dm = ch.deathMark;
        const atkStats = api.getEffectiveStats(dm.attacker), tStats = api.getEffectiveStats(ch);
        const estPop = (atkStats.ad + 0.38 * dm.storedDmg) * (100 / (100 + Math.max(0, tStats.armor)));
        const lethal = estPop >= ch.hp + ch.shield;
        return {
          priority: 10,
          text: `DẤU ẤN ${dm.timer.toFixed(1)}s`,
          color: lethal ? '#ff2a55' : '#f87171',
          drawExtra: lethal ? (c, x, y) => {
            c.save(); c.translate(x, y - 38); c.rotate(performance.now() * 0.008);
            c.fillStyle = '#ff1e42'; c.shadowColor = '#ff1e42'; c.shadowBlur = 12;
            for (let b = 0; b < 3; b++) { c.rotate((Math.PI * 2) / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(13, -4); c.lineTo(6, 5); c.closePath(); c.fill(); }
            c.shadowBlur = 0; c.restore();
          } : null
        };
      }
      return null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.energy / ch.maxEnergy, color: '#facc15' };
    },
    sfx: {
      shuriken() { this.whoosh(3400, 950, 0.18, 0.22, 4.2); this.tone('triangle', 1900, 920, 0.1, 0.12); },
      shadowCast() { this.whoosh(720, 180, 0.26, 0.26, 1.8); this.tone('sawtooth', 180, 82, 0.22, 0.14); },
      shadowSwap() { this.tone('sine', 520, 1180, 0.1, 0.18); this.whoosh(1600, 340, 0.14, 0.24, 2.6); },
      shadowSlash() { this.whoosh(2600, 420, 0.18, 0.26, 2.4); this.tone('sawtooth', 840, 240, 0.11, 0.13); },
      deathMarkCast() { this.tone('sawtooth', 130, 58, 0.48, 0.24); this.tone('triangle', 420, 190, 0.36, 0.16); this.whoosh(1100, 240, 0.42, 0.28, 2.0); },
      deathMarkPop() { this.tone('sawtooth', 260, 48, 0.42, 0.30); this.tone('sine', 1200, 220, 0.25, 0.20); this.whoosh(2400, 180, 0.34, 0.34, 1.4); }
    }
  });
})();
