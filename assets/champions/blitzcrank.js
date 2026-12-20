(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawRibbedHose(c, x1, y1, cx, cy, x2, y2, width, isFlash) {
    c.save();
    c.lineCap = 'round';
    c.strokeStyle = isFlash ? '#f1f5f9' : '#1b1e21';
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo(cx, cy, x2, y2);
    c.stroke();

    c.strokeStyle = isFlash ? '#ffffff' : '#4a5056';
    c.lineWidth = width - 1.1;
    c.setLineDash([1.6, 1.9]);
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo(cx, cy, x2, y2);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  function drawGauntlet(c, opts) {
    const {
      isFar = false,
      isFlash = false,
      eLit = false,
      openClaw = false
    } = opts;

    const brassLight = isFlash ? '#ffffff' : (eLit ? '#fef08a' : (isFar ? '#a99549' : '#cdb966'));
    const brassMid = isFlash ? '#ffffff' : (eLit ? '#facc15' : (isFar ? '#7d6c31' : '#9c883d'));
    const brassDark = isFlash ? '#f8fafc' : (isFar ? '#4e421d' : '#5e5023');
    const copperRim = isFlash ? '#ffffff' : (isFar ? '#754639' : '#9c5e4b');
    const studDark = isFlash ? '#fecaca' : '#5d2320';
    const studHi = isFlash ? '#ffffff' : (eLit ? '#fef08a' : '#ad463e');
    const jointDark = isFlash ? '#cbd5e1' : '#2c3035';

    c.save();
    if (eLit) {
      c.shadowColor = '#7ef9ff';
      c.shadowBlur = 12;
    }

    // Thick boxy wrist cuff
    c.fillStyle = brassMid;
    c.strokeStyle = brassDark;
    c.lineWidth = 1.3;
    c.beginPath();
    c.roundRect(-6.5, -2.5, 13, 6.8, 2);
    c.fill();
    c.stroke();

    // Cuff bolt sockets
    c.fillStyle = jointDark;
    c.beginPath();
    c.arc(-3.5, 0.9, 1.0, 0, Math.PI * 2);
    c.arc(3.5, 0.9, 1.0, 0, Math.PI * 2);
    c.fill();

    // Main chunky armored fist plate
    const fg = c.createLinearGradient(-7, 3, 8, 12);
    fg.addColorStop(0, brassLight);
    fg.addColorStop(0.55, brassMid);
    fg.addColorStop(1, brassDark);
    c.fillStyle = fg;
    c.strokeStyle = eLit ? '#7ef9ff' : brassDark;
    c.lineWidth = 1.3;
    c.beginPath();
    c.roundRect(-8, 3.3, 16, 8.6, 2.6);
    c.fill();
    c.stroke();

    // Copper side guard strip
    c.fillStyle = copperRim;
    c.fillRect(-7.6, 4.4, 15.2, 2.1);

    // 3 signature dark-maroon knuckle studs/pistons
    for (let i = -1; i <= 1; i++) {
      const sx = i * 4.4;
      c.fillStyle = studDark;
      c.beginPath();
      c.arc(sx, 8.6, 2.0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = studHi;
      c.beginPath();
      c.arc(sx - 0.5, 8.1, 0.85, 0, Math.PI * 2);
      c.fill();
    }

    // Articulated mechanical claw fingers
    c.shadowBlur = 0;
    const fingerSpecs = openClaw
      ? [
          { x: -5.2, y: 11.4, a: 0.34, len: 6.2 },
          { x: 0.0, y: 11.6, a: 0.02, len: 6.8 },
          { x: 5.2, y: 11.4, a: -0.32, len: 6.2 }
        ]
      : [
          { x: -5.0, y: 11.2, a: 0.14, len: 4.8 },
          { x: 0.0, y: 11.5, a: 0.04, len: 5.4 },
          { x: 5.0, y: 11.2, a: -0.14, len: 4.6 }
        ];

    for (const f of fingerSpecs) {
      c.save();
      c.translate(f.x, f.y);
      c.rotate(f.a);
      c.fillStyle = jointDark;
      c.fillRect(-1.5, -0.8, 3.0, 2.1);
      c.fillStyle = brassLight;
      c.strokeStyle = brassDark;
      c.lineWidth = 0.9;
      c.beginPath();
      c.roundRect(-1.8, 0.6, 3.6, f.len, 1.3);
      c.fill();
      c.stroke();
      c.restore();
    }

    // Side thumb
    c.save();
    c.translate(openClaw ? -8.2 : 7.6, 8.6);
    c.rotate(openClaw ? 0.68 : -0.52);
    c.fillStyle = brassMid;
    c.strokeStyle = brassDark;
    c.lineWidth = 0.9;
    c.beginPath();
    c.roundRect(-1.6, -0.5, 3.2, openClaw ? 5.2 : 4.2, 1.2);
    c.fill();
    c.stroke();
    c.restore();

    if (eLit) {
      c.strokeStyle = '#7ef9ff';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-6, 13); c.lineTo(-2, 10); c.lineTo(2, 14); c.lineTo(7, 10);
      c.stroke();
    }
    c.restore();
  }

  window.registerChampion({
    id: 'blitzcrank',
    label: 'Blitzcrank',
    info: { role: 'Đỡ Đòn / Khống Chế', res: 'NĂNG LƯỢNG', hp: 1090, ad: 64, arm: 41, as: 0.72, spells: ['flash', 'ignite'] },
    growth: { hpG: 98, adG: 3.5, asG: 0.020, armG: 4.7, mrG: 2.0 },
    skills: {
      P: { name: 'Lá Chắn Năng Lượng (Nội tại)', meta: 'Hồi: 35s | Dưới 30% máu tạo Lá Chắn bằng 35% NL tối đa', desc: 'Khi máu tụt xuống dưới 30% (còn sống), Blitzcrank tự động kích hoạt Lá Chắn hấp thụ sát thương bằng 35% Năng lượng tối đa trong 6s.' },
      Q: { name: 'Bàn Tay Hỏa Tiễn (Q)', meta: 'Hồi: 12s | 85 NL | Tầm: 475 px | Bắn tay kéo thẳng địch về trước mặt', desc: 'Phóng bàn tay phải ra phía trước (475 px) gây ST phép, làm choáng thoáng qua và kéo thẳng kẻ địch đầu tiên trúng chiêu về ngay trước mặt Blitzcrank!' },
      W: { name: 'Tăng Tốc (W)', meta: 'Hồi: 11s | 60 NL | +45% TĐĐ & +48% Tốc chạy 4s (sau bị chậm nhẹ)', desc: 'Quá tải động cơ trong 4s tăng +45% Tốc độ đánh và tới +48% Tốc độ di chuyển giảm dần. Khi kết thúc, Blitzcrank bị làm chậm 28% trong 1.5s.' },
      E: { name: 'Đấm Móc (E)', meta: 'Hồi: 5.5s | 25 NL | Tái tạo AA, 1.95x SMCK & Hất Tung 1.0s', desc: 'Tái tạo đòn đánh thường và tích điện nắm đấm (5s): đòn đánh kế tiếp gây 1.95x SMCK sát thương vật lý (1.4x lên Trụ) và Hất Tung mục tiêu lên không 1.0s!' },
      R: { name: 'Trường Điện Từ (R)', meta: 'Hồi: 22s | 85 NL | Phá sạch Lá Chắn, ST phép & Câm Lặng 0.85s', desc: 'Nội tại: Đòn đánh thường đánh dấu kẻ địch bị sét giật ST phép sau 1s khi R sẵn sàng. Kích hoạt (215 px): PHÁ HỦY TOÀN BỘ LÁ CHẮN kẻ địch xung quanh, gây ST phép lớn và Câm Lặng 0.85s!' }
    },
    portraitBg: '#263022',
    drawPortrait(c) {
      // Zaun misty olive-grey foundry background
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#1e271c');
      bg.addColorStop(0.5, '#333e2a');
      bg.addColorStop(1, '#1a2018');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Faint Zaun archway & clockwork ring
      c.strokeStyle = 'rgba(130, 148, 96, 0.25)';
      c.lineWidth = 5;
      c.beginPath(); c.arc(12, 46, 28, -0.8, 1.4); c.stroke();
      c.fillStyle = 'rgba(170, 185, 130, 0.12)';
      c.beginPath(); c.arc(74, 24, 18, 0, Math.PI * 2); c.fill();

      // Rear-right copper exhaust smokestack & steam
      c.fillStyle = '#8b5746';
      c.strokeStyle = '#3b241c';
      c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(68, 14, 13, 28, 2); c.fill(); c.stroke();
      c.fillStyle = '#b47b66';
      c.fillRect(66, 12, 17, 4.5);
      c.fillStyle = 'rgba(220, 226, 218, 0.28)';
      c.beginPath(); c.arc(78, 8, 7, 0, Math.PI * 2); c.arc(86, 4, 5, 0, Math.PI * 2); c.fill();

      // Bulky brass shoulders on left and right edges
      const sg = c.createLinearGradient(4, 52, 24, 90);
      sg.addColorStop(0, '#c8b45d');
      sg.addColorStop(1, '#6d5e28');
      c.fillStyle = sg;
      c.strokeStyle = '#403616';
      c.lineWidth = 2;
      c.beginPath(); c.roundRect(-2, 56, 24, 38, 4); c.fill(); c.stroke();
      c.beginPath(); c.roundRect(74, 56, 24, 38, 4); c.fill(); c.stroke();

      // Huge rounded olive-brass barrel torso
      const tg = c.createRadialGradient(36, 62, 6, 48, 78, 44);
      tg.addColorStop(0, '#dfd087');
      tg.addColorStop(0.55, '#ad9948');
      tg.addColorStop(1, '#4f431d');
      c.fillStyle = tg;
      c.strokeStyle = '#3b3317';
      c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(48, 80, 36, 38, 0, 0, Math.PI * 2); c.fill(); c.stroke();

      // Subtle brass torso rivets
      c.fillStyle = '#463b19';
      for (const [rx, ry] of [[28, 60], [38, 63], [58, 63], [68, 60], [22, 74], [74, 74]]) {
        c.beginPath(); c.arc(rx, ry, 1.7, 0, Math.PI * 2); c.fill();
      }

      // Upper arc of circular front chest hatch (no glowing core!)
      c.fillStyle = '#535b63';
      c.strokeStyle = '#2a2e33';
      c.lineWidth = 2;
      c.beginPath(); c.arc(48, 90, 21, Math.PI, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#b4a151';
      c.beginPath(); c.arc(48, 90, 14.5, Math.PI, Math.PI * 2); c.fill(); c.stroke();
      // Jagged seam crack on hatch plate
      c.strokeStyle = '#3b3519';
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(47, 77); c.lineTo(50, 82); c.lineTo(47, 86); c.lineTo(49, 92); c.stroke();

      // Ribbed black rubber hoses entering both shoulders
      drawRibbedHose(c, 26, 48, 17, 46, 12, 60, 6.2, false);
      drawRibbedHose(c, 24, 56, 15, 55, 8, 66, 5.2, false);
      drawRibbedHose(c, 70, 48, 79, 46, 84, 60, 6.2, false);
      drawRibbedHose(c, 72, 56, 81, 55, 88, 66, 5.2, false);

      // Thick rose-bronze / copper collar ring
      const cg = c.createLinearGradient(25, 36, 71, 56);
      cg.addColorStop(0, '#c88d76');
      cg.addColorStop(0.5, '#8d5848');
      cg.addColorStop(1, '#4c2d24');
      c.fillStyle = cg;
      c.strokeStyle = '#361f18';
      c.lineWidth = 2;
      c.beginPath(); c.ellipse(48, 47, 23, 11.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      // Inner recessed ribbed neck pit
      c.fillStyle = '#1b1d20';
      c.beginPath(); c.ellipse(48, 45.5, 16, 7.2, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#3e4247';
      c.lineWidth = 1.5;
      for (let nx = 36; nx <= 60; nx += 4) {
        c.beginPath(); c.moveTo(nx, 41); c.lineTo(nx, 51); c.stroke();
      }

      // Small compact angular antique brass head
      const hg = c.createRadialGradient(43, 21, 3, 48, 30, 18);
      hg.addColorStop(0, '#e3d58c');
      hg.addColorStop(0.6, '#b09c4c');
      hg.addColorStop(1, '#635524');
      c.fillStyle = hg;
      c.strokeStyle = '#3e3516';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(39, 17);
      c.quadraticCurveTo(48, 12, 57, 17);
      c.lineTo(60, 29);
      c.quadraticCurveTo(58, 41, 48, 42);
      c.quadraticCurveTo(38, 41, 36, 29);
      c.closePath();
      c.fill();
      c.stroke();

      // Subtle central vertical forehead seam
      c.strokeStyle = 'rgba(72, 60, 24, 0.55)';
      c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(48, 15); c.lineTo(48, 25); c.stroke();

      // Two distinct dark round eye sockets
      c.fillStyle = '#20242c';
      c.strokeStyle = '#4a4122';
      c.lineWidth = 1;
      c.beginPath(); c.arc(43, 30, 5.2, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(53, 30, 5.2, 0, Math.PI * 2); c.fill(); c.stroke();

      // Glowing periwinkle / ice-blue-violet eyes
      c.shadowColor = '#6688ff';
      c.shadowBlur = 11;
      c.fillStyle = '#8aa8ff';
      c.beginPath(); c.arc(43, 30, 3.8, 0, Math.PI * 2); c.arc(53, 30, 3.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f2f6ff';
      c.beginPath(); c.arc(43, 30, 2.2, 0, Math.PI * 2); c.arc(53, 30, 2.2, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w / 2;
      const cy = h / 2;
      const s = Math.min(w, h) / 56;
      c.save();
      c.scale(s, s);
      const icx = cx / s;
      const icy = cy / s;

      if (slot === 'P') {
        c.fillStyle = '#232c20';
        c.fillRect(0, 0, 56, 56);
        c.strokeStyle = '#b4a151'; c.lineWidth = 3.5;
        c.beginPath(); c.arc(icx, icy, 17, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#7e9eff'; c.lineWidth = 2.4;
        c.beginPath(); c.arc(icx, icy, 12, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#a5c4ff'; c.shadowColor = '#6688ff'; c.shadowBlur = 10;
        c.beginPath(); c.arc(icx, icy, 5.5, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'Q') {
        c.fillStyle = '#242921';
        c.fillRect(0, 0, 56, 56);
        drawRibbedHose(c, 8, 48, 18, 38, 28, 28, 5, false);
        c.save(); c.translate(31, 25); c.rotate(-Math.PI * 0.75);
        c.scale(0.95, 0.95);
        drawGauntlet(c, { openClaw: true });
        c.restore();
      } else if (slot === 'W') {
        c.fillStyle = '#2c2519';
        c.fillRect(0, 0, 56, 56);
        c.strokeStyle = '#e5cf75'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(33, 8); c.lineTo(18, 29); c.lineTo(31, 29); c.lineTo(22, 49); c.stroke();
        c.strokeStyle = '#9c5e4b'; c.lineWidth = 2.4;
        c.beginPath(); c.arc(icx, icy, 19, 0.15, 2.3); c.stroke();
        c.strokeStyle = '#8aa8ff'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(icx, icy, 19, 3.2, 5.2); c.stroke();
      } else if (slot === 'E') {
        c.fillStyle = '#2d2419';
        c.fillRect(0, 0, 56, 56);
        c.save(); c.translate(icx, 30); c.rotate(Math.PI);
        c.scale(1.15, 1.15);
        drawGauntlet(c, { eLit: true });
        c.restore();
      } else if (slot === 'R') {
        c.fillStyle = '#14223a';
        c.fillRect(0, 0, 56, 56);
        c.strokeStyle = '#86b5ff'; c.lineWidth = 3.2;
        c.beginPath(); c.arc(icx, icy, 18, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#d4e6ff'; c.lineWidth = 2.2;
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 + 0.45;
          c.beginPath(); c.moveTo(icx, icy); c.lineTo(icx + Math.cos(a) * 16, icy + Math.sin(a) * 16); c.stroke();
        }
        c.fillStyle = '#c4ddff';
        c.beginPath(); c.arc(icx, icy, 5.8, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    },
    getScale: () => 1.07,
    draw(c, ch, api) {
      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)';
      c.beginPath();
      c.ellipse(0, 6, 24 * shScale, 10.5 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 1.6;
      const stride = Math.sin(ch.walkCycle) * 5.2;
      const hf = ch.hurtFlash > 0;
      const eLit = ch.blitzEEmpowered > 0;
      const hookOut = api.state.projectiles.some(p => p.type === 'blitzQ' && p.owner === ch);
      const aaSwing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.25 * ch.aaSwingDir : 0;

      c.scale(flip * sc, sc);

      // 1) Rear-back copper smokestack & gentle Zaun steam puffs
      const t = performance.now() * 0.0012;
      c.save();
      c.translate(-13, -38 + bob);
      c.rotate(-0.18);
      c.fillStyle = hf ? '#ffffff' : '#855242';
      c.strokeStyle = hf ? '#e2e8f0' : '#3a221a';
      c.lineWidth = 1.2;
      c.beginPath(); c.roundRect(-3.6, -12, 7.2, 13, 1.5); c.fill(); c.stroke();
      c.fillStyle = hf ? '#ffffff' : '#b27762';
      c.fillRect(-4.6, -13.5, 9.2, 3.0);
      c.restore();
      const steamAlpha = ch.blitzWTimer > 0 ? 0.55 : 0.28;
      for (let i = 0; i < 2; i++) {
        const p = (t + i * 0.5) % 1;
        c.fillStyle = `rgba(218, 224, 218, ${(1 - p) * steamAlpha})`;
        c.beginPath();
        c.arc(-16 - p * 8, -51 - p * 12 + bob, 2.5 + p * 3.8, 0, Math.PI * 2);
        c.fill();
      }

      // 2) Spindly mechanical steel & brass piston legs (contrasts massive upper chassis)
      const drawLeg = (hipX, footX, isFar) => {
        const colSteel = hf ? '#ffffff' : (isFar ? '#363b40' : '#4a5056');
        const colBrass = hf ? '#ffffff' : (isFar ? '#7e6d32' : '#ab9748');
        const colDark = hf ? '#e2e8f0' : '#26292d';

        // Thin steel thigh strut & piston rod
        c.strokeStyle = colSteel; c.lineWidth = 4.2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(hipX, -17 + bob); c.lineTo(hipX * 0.9 + footX * 0.1, -9); c.stroke();
        c.strokeStyle = colBrass; c.lineWidth = 2.0;
        c.beginPath(); c.moveTo(hipX + (isFar ? 2.2 : -2.2), -16 + bob); c.lineTo(footX + (isFar ? 1.5 : -1.5), -9); c.stroke();

        // Lower shin & ankle hinge
        c.strokeStyle = colSteel; c.lineWidth = 3.8;
        c.beginPath(); c.moveTo(hipX * 0.9 + footX * 0.1, -9); c.lineTo(footX, -2.5); c.stroke();

        // Small brass knee joint cap
        c.fillStyle = colBrass; c.strokeStyle = colDark; c.lineWidth = 1.0;
        c.beginPath(); c.arc(hipX * 0.9 + footX * 0.1, -9, 2.9, 0, Math.PI * 2); c.fill(); c.stroke();

        // Compact mechanical foot claws
        c.fillStyle = colBrass;
        c.beginPath();
        c.moveTo(footX - 3.6, -2.6);
        c.lineTo(footX + 5.6, -1.6);
        c.lineTo(footX + 4.4, 1.4);
        c.lineTo(footX - 4.2, 1.2);
        c.closePath();
        c.fill(); c.stroke();
      };
      drawLeg(6, 7 + stride * 0.72, true);
      drawLeg(-5, -6 - stride * 0.72, false);

      // 3) Narrow mechanical pelvis frame & exposed vertical pistons under the belt
      c.fillStyle = hf ? '#ffffff' : '#353a40';
      c.strokeStyle = hf ? '#e2e8f0' : '#1f2326';
      c.lineWidth = 1.2;
      c.beginPath(); c.roundRect(-8.5, -20.5 + bob, 17, 7.2, 1.5); c.fill(); c.stroke();
      c.fillStyle = hf ? '#ffffff' : '#8a7836';
      c.fillRect(-3.0, -19.2 + bob, 6.0, 5.2);
      c.strokeStyle = hf ? '#ffffff' : '#6c737a'; c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-10.5, -20 + bob); c.lineTo(-10.5, -14.5 + bob);
      c.moveTo(10.5, -20 + bob); c.lineTo(10.5, -14.5 + bob);
      c.stroke();

      // 4) Far-side shoulder block, hoses & front-leading fist (fires Blitz Q!)
      drawRibbedHose(c, 11, -36.5 + bob, 16, -37.5 + bob, 18.5, -32.5 + bob, 3.2, hf);
      drawRibbedHose(c, 12.5, -32 + bob, 17, -32.5 + bob, 19.5, -29 + bob, 2.8, hf);

      c.fillStyle = hf ? '#ffffff' : '#95823b';
      c.strokeStyle = hf ? '#e2e8f0' : '#433818';
      c.lineWidth = 1.2;
      c.beginPath(); c.roundRect(14, -34.5 + bob, 9.5, 10.5, 2); c.fill(); c.stroke();
      c.fillStyle = hf ? '#e2e8f0' : '#32363b';
      c.fillRect(16, -31.5 + bob, 5.5, 4.5);

      if (!hookOut) {
        // Steel upper arm
        c.strokeStyle = hf ? '#ffffff' : '#444a50'; c.lineWidth = 5.2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(19, -24 + bob); c.lineTo(20.5, -17.5 + bob); c.stroke();
        // Leading massive gauntlet (swings slightly forward on AA, hides while Q hook is out)
        c.save();
        c.translate(21, -18.5 + bob);
        c.rotate(-0.18 - aaSwing * 0.85);
        c.scale(0.86, 0.86);
        drawGauntlet(c, { isFar: true, isFlash: hf, eLit });
        c.restore();
      } else {
        // Open mechanical cuff while Q rocket grab is flying
        c.fillStyle = '#2d3136';
        c.strokeStyle = '#7e6e31'; c.lineWidth = 1.2;
        c.beginPath(); c.arc(20, -23.5 + bob, 4.0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#7ef9ff';
        c.beginPath(); c.arc(20, -23.5 + bob, 1.5, 0, Math.PI * 2); c.fill();
      }

      // 5) Giant Rounded Olive-Brass Barrel Torso
      const tg = c.createRadialGradient(-4, -36 + bob, 3, 1, -29 + bob, 20);
      tg.addColorStop(0, hf ? '#ffffff' : '#dfd086');
      tg.addColorStop(0.55, hf ? '#ffffff' : '#ae9a49');
      tg.addColorStop(1, hf ? '#f1f5f9' : '#584c20');
      c.fillStyle = tg;
      c.strokeStyle = hf ? '#e2e8f0' : '#3d3417';
      c.lineWidth = 1.8;
      c.beginPath(); c.ellipse(1, -30 + bob, 17.5, 14.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();

      // Subtle rivets along upper brass shell
      if (!hf) {
        c.fillStyle = '#473d1b';
        for (const [rx, ry] of [[-9, -35], [-5, -36.5], [7, -36.5], [11.5, -34], [-10, -25], [13.5, -24.5]]) {
          c.beginPath(); c.arc(rx, ry + bob, 1.0, 0, Math.PI * 2); c.fill();
        }
      }

      // Wide chevron dark gunmetal waist belt rim
      const bg = c.createLinearGradient(-15, -22 + bob, 16, -16 + bob);
      bg.addColorStop(0, hf ? '#f8fafc' : '#555c64');
      bg.addColorStop(0.5, hf ? '#ffffff' : '#3b4147');
      bg.addColorStop(1, hf ? '#e2e8f0' : '#25292d');
      c.fillStyle = bg;
      c.strokeStyle = hf ? '#cbd5e1' : '#1b1e21';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-14.5, -22 + bob);
      c.quadraticCurveTo(2, -20.5 + bob, 16, -22 + bob);
      c.lineTo(14.5, -18.5 + bob);
      c.lineTo(2.5, -16 + bob);
      c.lineTo(-12.5, -18.5 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // Signature circular chest hatch with steel bezel & jagged vertical seam crack (NO glowing core!)
      c.fillStyle = hf ? '#ffffff' : '#525a62';
      c.strokeStyle = hf ? '#cbd5e1' : '#282c31';
      c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(5.5, -28 + bob, 8.6, 8.8, 0, 0, Math.PI * 2); c.fill(); c.stroke();

      const hg = c.createRadialGradient(3.5, -30.5 + bob, 1, 5.5, -28 + bob, 7);
      hg.addColorStop(0, hf ? '#ffffff' : '#cfc070');
      hg.addColorStop(1, hf ? '#f1f5f9' : '#7b6c30');
      c.fillStyle = hg;
      c.strokeStyle = hf ? '#cbd5e1' : '#3a3216';
      c.lineWidth = 1.1;
      c.beginPath(); c.ellipse(5.5, -28 + bob, 6.0, 6.2, 0, 0, Math.PI * 2); c.fill(); c.stroke();

      c.strokeStyle = ch.blitzWTimer > 0 ? '#fde047' : (hf ? '#94a3b8' : '#3b3316');
      c.lineWidth = ch.blitzWTimer > 0 ? 1.5 : 1.1;
      c.beginPath();
      c.moveTo(4.8, -33.2 + bob);
      c.lineTo(6.6, -29.2 + bob);
      c.lineTo(4.6, -26.5 + bob);
      c.lineTo(6.0, -22.8 + bob);
      c.stroke();

      // 6) Thick raised rose-bronze / copper collar ring
      const cg = c.createLinearGradient(-10, -45 + bob, 12, -39 + bob);
      cg.addColorStop(0, hf ? '#ffffff' : '#c78c75');
      cg.addColorStop(0.55, hf ? '#f8fafc' : '#8d5848');
      cg.addColorStop(1, hf ? '#e2e8f0' : '#4f3026');
      c.fillStyle = cg;
      c.strokeStyle = hf ? '#cbd5e1' : '#351e17';
      c.lineWidth = 1.3;
      c.beginPath(); c.ellipse(1.5, -41.5 + bob, 11.2, 4.9, 0, 0, Math.PI * 2); c.fill(); c.stroke();

      // Dark ribbed neck interior inside collar
      c.fillStyle = '#1b1e21';
      c.beginPath(); c.ellipse(1.5, -42.2 + bob, 7.6, 3.1, 0, 0, Math.PI * 2); c.fill();

      // 7) Small compact brass golem head & glowing periwinkle eyes
      const hdg = c.createRadialGradient(0, -51 + bob, 1.5, 2.5, -47 + bob, 9);
      hdg.addColorStop(0, hf ? '#ffffff' : '#e3d58c');
      hdg.addColorStop(0.6, hf ? '#ffffff' : '#b29e4c');
      hdg.addColorStop(1, hf ? '#f1f5f9' : '#655725');
      c.fillStyle = hdg;
      c.strokeStyle = hf ? '#cbd5e1' : '#3e3516';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-2.5, -51.5 + bob);
      c.quadraticCurveTo(2.5, -54.5 + bob, 7.2, -51.5 + bob);
      c.lineTo(8.3, -46.2 + bob);
      c.quadraticCurveTo(7.4, -42 + bob, 2.8, -41.8 + bob);
      c.quadraticCurveTo(-2.2, -42 + bob, -3.1, -46.2 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // Subtle central vertical forehead ridge
      c.strokeStyle = 'rgba(70, 58, 22, 0.5)';
      c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(2.8, -53 + bob); c.lineTo(2.8, -49 + bob); c.stroke();

      // Recessed dark round eye sockets
      c.fillStyle = '#1e222b';
      c.beginPath();
      c.arc(0.8, -47 + bob, 2.3, 0, Math.PI * 2);
      c.arc(5.5, -47 + bob, 2.3, 0, Math.PI * 2);
      c.fill();

      // Glowing ice-blue-violet eyes (splash-art match)
      c.shadowColor = '#6688ff';
      c.shadowBlur = 9;
      c.fillStyle = '#89a7ff';
      c.beginPath();
      c.arc(1.0, -47 + bob, 1.7, 0, Math.PI * 2);
      c.arc(5.7, -47 + bob, 1.7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f2f6ff';
      c.beginPath();
      c.arc(1.0, -47 + bob, 0.95, 0, Math.PI * 2);
      c.arc(5.7, -47 + bob, 0.95, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      // 8) Near-side shoulder block, twin corrugated hoses & giant brass fist
      drawRibbedHose(c, -9.5, -36 + bob, -14.5, -37.5 + bob, -17, -32 + bob, 3.6, hf);
      drawRibbedHose(c, -11, -31.5 + bob, -15.5, -32.2 + bob, -18, -28 + bob, 3.1, hf);

      const nsg = c.createLinearGradient(-22, -35 + bob, -11, -22 + bob);
      nsg.addColorStop(0, hf ? '#ffffff' : '#cbb763');
      nsg.addColorStop(1, hf ? '#f1f5f9' : '#78672e');
      c.fillStyle = nsg;
      c.strokeStyle = hf ? '#cbd5e1' : '#3d3316';
      c.lineWidth = 1.3;
      c.beginPath(); c.roundRect(-21.5, -34 + bob, 11.2, 11.5, 2.2); c.fill(); c.stroke();
      // Shoulder copper trim & dark vent plate
      c.fillStyle = hf ? '#ffffff' : '#965b48';
      c.fillRect(-20.8, -33.2 + bob, 9.8, 2.4);
      c.fillStyle = hf ? '#cbd5e1' : '#2d3236';
      c.beginPath(); c.roundRect(-19.5, -29.2 + bob, 6.2, 4.6, 1); c.fill();

      // Dark steel upper arm piston
      c.strokeStyle = hf ? '#ffffff' : '#43494f'; c.lineWidth = 5.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-16.5, -22.5 + bob); c.lineTo(-14.5, -16.5 + bob); c.stroke();

      // Near giant brass gauntlet (clearly frames left-lower silhouette without covering chest hatch)
      c.save();
      c.translate(-13.5, -17.5 + bob);
      c.rotate(0.18 + aaSwing * 0.65);
      c.scale(0.95, 0.95);
      drawGauntlet(c, { isFar: false, isFlash: hf, eLit });
      c.restore();

      c.restore();
    },
    championRings: [
      {
        order: 240,
        draw(c, ch, opp, api) {
          if (ch.blitzRMark && ch.blitzRMark.timer > 0) {
            const t = performance.now() * 0.015;
            c.strokeStyle = 'rgba(126, 249, 255, 0.92)'; c.lineWidth = 2.4;
            c.beginPath(); c.arc(0, 4, 32, t, t + Math.PI * 1.4); c.stroke();
            c.beginPath(); c.arc(0, 4, 32, t + Math.PI, t + Math.PI * 1.4); c.stroke();
          }
        }
      },
      {
        order: 330,
        draw(c, ch, opp, api) {
          if (ch.id === 'blitzcrank' && ch.blitzWTimer > 0) {
            const t = performance.now() * 0.018;
            c.strokeStyle = 'rgba(253, 224, 71, 0.92)'; c.lineWidth = 2.6;
            c.beginPath(); c.ellipse(0, 5, 33, 15, 0, t, t + Math.PI * 1.5); c.stroke();
          }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.blitzRMark && m.blitzRMark.timer > 0) {
        ctx.strokeStyle = '#7ef9ff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(m.x, m.y - 8, m.r + 4, 0, Math.PI * 2); ctx.stroke();
      }
    },
    projectiles: {
      blitzQ(ctx, p, api) {
        // Thick corrugated rubber-steel tether cable back to Blitzcrank's shoulder cuff
        if (p.owner && p.owner.alive) {
          ctx.save();
          const ox = p.owner.x - p.x;
          const oy = p.owner.y - 23 - p.y;
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#1e2226'; ctx.lineWidth = 5.4;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(0, 0); ctx.stroke();
          ctx.strokeStyle = '#6c757d'; ctx.lineWidth = 3.8; ctx.setLineDash([4.5, 4]);
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(0, 0); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        ctx.rotate(p.spin);
        // Launching giant antique brass gauntlet with open grabbing claw fingers
        ctx.save();
        ctx.shadowColor = '#a5c4ff'; ctx.shadowBlur = 12;
        ctx.rotate(-Math.PI / 2);
        ctx.translate(0, -6);
        ctx.scale(1.08, 1.08);
        drawGauntlet(ctx, { openClaw: true });
        ctx.restore();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      blitzR(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`; ctx.fillStyle = `rgba(56, 189, 248, ${0.22 * a})`;
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 24; ctx.lineWidth = 8 * a;
        const rad = (s.radius || 215) * (1.06 - a * 0.24);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.64, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      },
      blitzZap(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 14; ctx.lineWidth = 4 * a;
        ctx.beginPath(); ctx.moveTo(s.x - 8, s.y - 75); ctx.lineTo(s.x + 8, s.y - 42); ctx.lineTo(s.x - 6, s.y - 20); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.blitzWTimer > 0) return { priority: 320, text: `TĂNG TỐC (${ch.blitzWTimer.toFixed(1)}s)`, color: '#fde047' };
      if (ch.blitzWSlowTimer > 0) return { priority: 330, text: `QUÁ TẢI (${ch.blitzWSlowTimer.toFixed(1)}s)`, color: '#94a3b8' };
      return null;
    },
    sfx: {
      blitzShield() { this.tone('sine', 440, 980, 0.26, 0.20); this.tone('triangle', 660, 1320, 0.22, 0.16); },
      blitzQ() { this.whoosh(1800, 560, 0.22, 0.24, 2.2); this.tone('square', 460, 220, 0.16, 0.14); },
      blitzGrab() { this.tone('sawtooth', 340, 110, 0.22, 0.26); this.tone('square', 580, 180, 0.16, 0.18); },
      blitzW() { this.tone('sawtooth', 280, 680, 0.26, 0.18); this.whoosh(950, 2400, 0.26, 0.20, 2.4); },
      blitzE() { this.tone('sawtooth', 300, 74, 0.26, 0.30); this.tone('square', 520, 140, 0.18, 0.20); this.whoosh(2400, 260, 0.22, 0.28, 1.6); },
      blitzR() { this.whoosh(3200, 280, 0.34, 0.32, 1.8); this.tone('sawtooth', 620, 90, 0.32, 0.28); this.tone('sine', 1680, 420, 0.22, 0.20); },
      blitzZap() { this.tone('sine', 1480, 620, 0.12, 0.14); this.whoosh(2600, 900, 0.10, 0.12, 3.0); }
    }
  });
})();