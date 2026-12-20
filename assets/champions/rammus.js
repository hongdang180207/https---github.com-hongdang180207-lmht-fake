(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Vẽ gai nón nhọn có khối sáng - tối & cổ đế gắn vào mai hoặc khóa thắt lưng
   * Gốc (baseX, baseY) là tâm đế gai; mũi gai hướng theo góc `angle`.
   */
  function drawBoneSpike(c, baseX, baseY, angle, len, baseHalfW, isMetal, flash) {
    c.save();
    c.translate(baseX, baseY);
    c.rotate(angle);

    if (flash) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(0, -baseHalfW);
      c.lineTo(len, 0);
      c.lineTo(0, baseHalfW);
      c.closePath();
      c.fill();
      c.restore();
      return;
    }

    // Cổ đế đồng/sắt nơi gai mọc ra
    c.fillStyle = isMetal ? '#2e343d' : '#634a26';
    c.beginPath();
    c.ellipse(0, 0, baseHalfW * 0.45, baseHalfW * 1.15, 0, 0, Math.PI * 2);
    c.fill();

    // Thân gai nón chuyển sắc 3D
    const sg = c.createLinearGradient(0, -baseHalfW, 0, baseHalfW);
    if (isMetal) {
      sg.addColorStop(0, '#eef2f7');
      sg.addColorStop(0.38, '#a7b0bd');
      sg.addColorStop(0.72, '#5a6370');
      sg.addColorStop(1, '#2b313a');
    } else {
      sg.addColorStop(0, '#fcf7e3');
      sg.addColorStop(0.35, '#e3d2a3');
      sg.addColorStop(0.72, '#a38953');
      sg.addColorStop(1, '#5e4c2a');
    }
    c.fillStyle = sg;
    c.strokeStyle = isMetal ? '#1d2229' : '#3d2e17';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(-1, -baseHalfW);
    c.lineTo(len, 0);
    c.lineTo(-1, baseHalfW);
    c.quadraticCurveTo(1.5, 0, -1, -baseHalfW);
    c.closePath();
    c.fill();
    c.stroke();

    // Đường sống phản sáng dọc thân gai
    c.strokeStyle = isMetal ? 'rgba(255,255,255,0.68)' : 'rgba(255,252,235,0.75)';
    c.lineWidth = Math.max(0.8, baseHalfW * 0.18);
    c.beginPath();
    c.moveTo(1, -baseHalfW * 0.32);
    c.lineTo(len * 0.86, -0.4);
    c.stroke();

    c.restore();
  }

  /**
   * Vẽ họa tiết đốm vảy xanh đậm trên cánh tay, vai & chân Rammus
   */
  function drawScaleSpots(c, spots, col) {
    c.save();
    c.fillStyle = col;
    for (const [x, y, rx, ry, rot] of spots) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  /**
   * Vẽ bàn tay xanh mập có đốm vảy và 3 móng vuốt cong dày màu xương ngà
   */
  function drawRammusClawHand(c, x, y, rot, scale, flash, isFront) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(scale, scale);

    // 3 móng vuốt cong màu xương ngà chìa xuống/trước
    const clawFill = flash ? '#ffffff' : '#dfd2a9';
    const clawShade = flash ? '#ffffff' : '#4a4028';
    c.fillStyle = clawFill;
    c.strokeStyle = clawShade;
    c.lineWidth = 0.85;
    const claws = [
      [[-4.5, 5.5], [-6.8, 12.2], [-2.0, 6.2]],
      [[-0.5, 6.2], [0.5, 13.8], [3.2, 6.0]],
      [[3.5, 4.8], [8.5, 10.6], [5.8, 2.2]]
    ];
    for (const [p0, p1, p2] of claws) {
      c.beginPath();
      c.moveTo(p0[0], p0[1]);
      c.quadraticCurveTo(p1[0] - 0.6, p1[1] - 2.4, p1[0], p1[1]);
      c.quadraticCurveTo(p1[0] + 1.4, p1[1] - 3.6, p2[0], p2[1]);
      c.closePath();
      c.fill();
      c.stroke();
    }

    // Khối nắm tay xanh lá mập
    const fg = c.createRadialGradient(-1, -1, 1, 0, 1, 8.5);
    if (flash) {
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(1, '#ffffff');
    } else {
      fg.addColorStop(0, isFront ? '#76e65c' : '#58c447');
      fg.addColorStop(0.65, isFront ? '#44ad3e' : '#338c33');
      fg.addColorStop(1, '#236628');
    }
    c.fillStyle = fg;
    c.strokeStyle = flash ? '#ffffff' : '#1b4f21';
    c.lineWidth = 0.85;
    c.beginPath();
    c.ellipse(0.5, 0.5, 6.8, 6.4, 0.15, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    if (!flash) {
      drawScaleSpots(
        c,
        [[-2.5, -1.5, 1.8, 1.2, 0.3], [1.6, -2.5, 1.5, 1.0, -0.2], [2.4, 0.8, 1.7, 1.1, 0.4]],
        'rgba(28, 102, 34, 0.68)'
      );
    }

    c.restore();
  }

  /**
   * Vẽ mảng mai rùa nâu đất có vân lục giác (scutes)
   */
  function drawShellDome(c, cx, cy, rx, ry, startAng, endAng, flash) {
    c.save();
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, startAng, endAng);
    c.closePath();

    if (flash) {
      c.fillStyle = '#ffffff';
      c.fill();
      c.restore();
      return;
    }

    const sg = c.createRadialGradient(cx - rx * 0.2, cy - ry * 0.45, 2, cx, cy, Math.max(rx, ry) * 1.15);
    sg.addColorStop(0, '#ab793d');
    sg.addColorStop(0.48, '#7a5026');
    sg.addColorStop(1, '#3d2410');
    c.fillStyle = sg;
    c.fill();

    // Vân các mảnh lục giác nâu sẫm trên mai
    c.save();
    c.clip();
    c.strokeStyle = '#331d0c';
    c.lineWidth = 1.6;
    const rows = [-0.48, -0.08, 0.32];
    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const y = cy + rows[rIdx] * ry;
      const offset = (rIdx % 2) * rx * 0.22;
      c.beginPath();
      c.moveTo(cx - rx, y);
      c.quadraticCurveTo(cx, y - ry * 0.14, cx + rx, y);
      c.stroke();
      for (let k = -2; k <= 2; k++) {
        const px = cx + k * rx * 0.4 + offset;
        c.beginPath();
        c.moveTo(px, y);
        c.lineTo(px + rx * 0.08, y + ry * 0.38);
        c.stroke();
      }
    }
    // Ánh sáng ấm chiếu nhẹ lên mặt mai trên
    c.strokeStyle = 'rgba(240, 198, 128, 0.34)';
    c.lineWidth = 2.0;
    c.beginPath();
    c.ellipse(cx - rx * 0.08, cy - ry * 0.16, rx * 0.72, ry * 0.62, 0, Math.PI * 1.08, Math.PI * 1.72);
    c.stroke();
    c.restore();

    c.restore();
  }

  /**
   * Vẽ đai ngực tím mận viền thép có đinh tán, dây đai chữ V sắt tối và khóa thắt lưng 2 gai thép nhọn
   */
  function drawHarness(c, cx, cy, sc, flash, compact) {
    c.save();
    c.translate(cx, cy);
    c.scale(sc, sc);

    if (flash) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.roundRect(-10, -8, 20, compact ? 11 : 18, 4);
      c.fill();
      c.restore();
      return;
    }

    // Dải giáp ngực màu tím mận
    const pg = c.createLinearGradient(-10, -9, 10, 0);
    pg.addColorStop(0, '#6a4d7a');
    pg.addColorStop(0.55, '#4b3657');
    pg.addColorStop(1, '#2d1f36');
    c.fillStyle = pg;
    c.strokeStyle = '#221829';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(-9.5, -8.5);
    c.quadraticCurveTo(0, -10.5, 9.8, -8.2);
    c.lineTo(10.5, -2.0);
    c.quadraticCurveTo(0, 0.6, -10.5, -2.0);
    c.closePath();
    c.fill();
    c.stroke();

    // Nẹp thép sáng ngang phía dưới ngực có đinh tán nhỏ
    const barG = c.createLinearGradient(-11, -3, 11, 1);
    barG.addColorStop(0, '#8d99a8');
    barG.addColorStop(0.5, '#d5dde8');
    barG.addColorStop(1, '#687482');
    c.fillStyle = barG;
    c.beginPath();
    c.moveTo(-10.8, -2.4);
    c.quadraticCurveTo(0, 0.2, 10.8, -2.4);
    c.lineTo(10.6, 0.6);
    c.quadraticCurveTo(0, 3.0, -10.6, 0.6);
    c.closePath();
    c.fill();
    c.strokeStyle = '#2c333d';
    c.lineWidth = 0.7;
    c.stroke();

    // Đinh tán trên thanh thép ngang
    c.fillStyle = '#f8fafc';
    for (const rx of [-6.8, -2.5, 2.5, 6.8]) {
      c.beginPath();
      c.arc(rx, 0.2 - Math.abs(rx) * 0.14, 0.85, 0, Math.PI * 2);
      c.fill();
    }

    if (!compact) {
      // Hai dây đai chéo chữ V dày màu sắt tím đi từ vai xuống khóa bụng
      c.strokeStyle = '#241c29';
      c.lineWidth = 4.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-7.2, -9.2); c.lineTo(-2.2, 7.6);
      c.moveTo(7.4, -9.0); c.lineTo(2.4, 7.6);
      c.stroke();

      c.strokeStyle = '#6c6278';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-7.2, -9.2); c.lineTo(-2.2, 7.6);
      c.moveTo(7.4, -9.0); c.lineTo(2.4, 7.6);
      c.stroke();

      // Đinh tán dọc dây đai chữ V
      c.fillStyle = '#d4dce6';
      for (const [rx, ry] of [[-5.8, -4.4], [-4.1, 1.4], [6.0, -4.2], [4.3, 1.4]]) {
        c.beginPath();
        c.arc(rx, ry, 0.8, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Khóa thắt lưng / giáp bụng dưới bằng sắt tối
    const bY = compact ? 5.2 : 9.4;
    c.fillStyle = '#2d3138';
    c.strokeStyle = '#15181c';
    c.lineWidth = 0.9;
    c.beginPath();
    c.ellipse(0, bY, compact ? 5.6 : 6.4, compact ? 4.4 : 6.2, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Viền sáng thép trên khóa
    c.strokeStyle = '#8b95a3';
    c.lineWidth = 1.0;
    c.beginPath();
    c.arc(0, bY, compact ? 4.2 : 5.0, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();

    // HAI GAI THÉP NHỌN XẾP CHỒNG TRÊN KHÓA BỤNG (đặc trưng trong ảnh)
    drawBoneSpike(c, 0, bY - (compact ? 1.2 : 2.1), Math.PI * 0.5, compact ? 6.2 : 8.5, compact ? 2.6 : 3.1, true, flash);
    drawBoneSpike(c, 0, bY + (compact ? 1.6 : 2.7), Math.PI * 0.5, compact ? 4.8 : 6.6, compact ? 1.9 : 2.2, true, flash);

    c.restore();
  }

  function drawRammusRing(ctx, s, a) {
    const isR = s.type === 'rammusRSlam';
    const rad = (s.radius || 125) * (1.06 - a * 0.28);
    ctx.save();
    ctx.strokeStyle = isR ? `rgba(245, 158, 11, ${a})` : `rgba(251, 191, 36, ${a})`;
    ctx.fillStyle = `rgba(217, 119, 6, ${(isR ? 0.24 : 0.16) * a})`;
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = isR ? 22 : 14;
    ctx.lineWidth = (isR ? 10 : 6) * a;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vết nứt địa chấn Shurima tỏa ra từ tâm cú đập
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(254, 243, 199, ${0.72 * a})`;
    ctx.lineWidth = (isR ? 2.6 : 1.8) * a;
    const rays = isR ? 8 : 6;
    for (let i = 0; i < rays; i++) {
      const ang = (i * Math.PI * 2) / rays + 0.25;
      const r1 = rad * 0.28;
      const r2 = rad * 0.92;
      const midR = (r1 + r2) * 0.52;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(ang) * r1, s.y + Math.sin(ang) * r1 * 0.62);
      ctx.lineTo(s.x + Math.cos(ang + 0.12) * midR, s.y + Math.sin(ang + 0.12) * midR * 0.62);
      ctx.lineTo(s.x + Math.cos(ang - 0.04) * r2, s.y + Math.sin(ang - 0.04) * r2 * 0.62);
      ctx.stroke();
    }
    ctx.restore();
  }

  window.registerChampion({
    id: 'rammus',
    label: 'Rammus',
    info: { role: 'Đỡ Đòn / Phản Đòn', res: 'NĂNG LƯỢNG', hp: 1080, ad: 60, arm: 42, as: 0.78, spells: ['flash', 'ignite'] },
    growth: { hpG: 98, adG: 3.1, asG: 0.024, armG: 5.2, mrG: 2.0 },
    skills: {
      P: { name: 'Vỏ Gai (Nội tại)', meta: 'Đòn đánh cộng thêm ST phép theo Giáp (1.5x khi W)', desc: 'Mỗi đòn đánh thường của Rammus gây thêm sát thương phép tỉ lệ theo tổng Giáp hiện tại (tăng gấp 1.5 lần khi bật Thế Thủ; giảm còn 50% lên Trụ).' },
      Q: { name: 'Quả Cầu Tốc Độ (Q)', meta: 'Hồi: 8.5s | 40 NL | Lăn tăng tốc 4.5s, hất tung & làm chậm', desc: 'Tắt W, cuộn tròn lăn nhanh tới +95% Tốc chạy trong 4.5s (bấm lại sau 0.35s để hủy). Đâm trúng địch dừng lăn, gây ST phép diện rộng (125 px), hất tung 0.45s và làm chậm 2s.' },
      W: { name: 'Thế Thủ (W)', meta: 'Hồi: 7s | 35 NL | +Giáp/+Kháng phép 5s, phản sát thương đòn đánh', desc: 'Tắt Q, thu mình 5s (tối đa 7s khi bị tướng đánh) tăng mạnh Giáp (+32 + 55% Giáp cơ bản) & Kháng phép (+16 + 35% KP cơ bản), giảm 25% tốc chạy. Mọi đòn đánh thường trúng Rammus đều bị phản ST phép! Bấm lại sau 0.45s để tắt.' },
      E: { name: 'Khiêu Khích Điên Cuồng (E)', meta: 'Hồi: 10s | 45 NL | Tầm: 210 px | Khiêu khích 1.65s + +35% TĐĐ', desc: 'Chọn tướng hoặc lính địch gần tầm (210 px) khiến mục tiêu bị khiêu khích trong 1.65s phải tiến tới đánh Rammus, đồng thời tăng +35% Tốc độ đánh cho Rammus trong 3s (kéo dài khi đang Q/W).' },
      R: { name: 'Cú Nhảy Chấn Động (R)', meta: 'Hồi: 26s | 80 NL | Nhảy 240–480 px (xuyên Tường), 4 dư chấn', desc: 'Nhảy không thể cản phá tới vị trí trỏ chuột (tầm tăng theo tốc chạy). Đáp đất gây ST phép (2x lên Trụ) và tạo hố địa chấn 4 nhịp dư chấn gây ST phép + làm chậm. Đang lăn Q nhảy sẽ hất tung tâm điểm 0.85s!' }
    },
    portraitBg: '#8c6b45',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // 1. Nền bầu trời sa mạc Shurima & Đĩa Mặt Trời vàng khổng lồ
      const skyG = c.createLinearGradient(0, 0, 0, 96);
      skyG.addColorStop(0, '#5a809c');
      skyG.addColorStop(0.45, '#b8a898');
      skyG.addColorStop(0.8, '#e3c796');
      skyG.addColorStop(1, '#9c6e44');
      c.fillStyle = skyG;
      c.fillRect(0, 0, 96, 96);

      // Hào quang Đĩa Mặt Trời góc trên trái
      const sunHalo = c.createRadialGradient(23, 25, 4, 23, 25, 36);
      sunHalo.addColorStop(0, 'rgba(255, 248, 204, 0.88)');
      sunHalo.addColorStop(0.5, 'rgba(232, 198, 118, 0.35)');
      sunHalo.addColorStop(1, 'rgba(232, 198, 118, 0)');
      c.fillStyle = sunHalo;
      c.fillRect(0, 0, 72, 72);

      // Tháp đá sa thạch Shurima mờ hai bên
      c.fillStyle = '#9c714d';
      c.beginPath();
      c.moveTo(0, 76); c.lineTo(0, 26); c.lineTo(7, 14); c.lineTo(13, 46); c.lineTo(24, 58); c.lineTo(24, 96); c.lineTo(0, 96);
      c.closePath();
      c.fill();
      c.fillStyle = '#826148';
      c.beginPath();
      c.moveTo(74, 56); c.lineTo(84, 30); c.lineTo(96, 52); c.lineTo(96, 96); c.lineTo(74, 96);
      c.closePath();
      c.fill();

      // Đĩa Mặt Trời (Sun Disc) lơ lửng phía sau bên trái
      const discG = c.createRadialGradient(19, 20, 2, 23, 25, 19);
      discG.addColorStop(0, '#fff3bd');
      discG.addColorStop(0.55, '#c7a454');
      discG.addColorStop(1, '#7a612e');
      c.fillStyle = discG;
      c.beginPath();
      c.arc(23, 25, 16.5, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255, 244, 196, 0.55)';
      c.lineWidth = 1.0;
      c.beginPath();
      c.arc(23, 25, 12.2, 0, Math.PI * 2);
      c.stroke();

      // Làn sương cát mỏng dưới chân tháp
      c.fillStyle = 'rgba(240, 224, 194, 0.42)';
      c.beginPath();
      c.ellipse(30, 80, 38, 12, 0, 0, Math.PI * 2);
      c.fill();

      // 2. Vai xanh tươi có đốm vảy xanh đậm
      const bodyG = c.createLinearGradient(14, 62, 88, 96);
      bodyG.addColorStop(0, '#6ce058');
      bodyG.addColorStop(0.55, '#42a83c');
      bodyG.addColorStop(1, '#266b28');
      c.fillStyle = bodyG;
      c.beginPath();
      c.ellipse(22, 88, 18, 22, 0.2, 0, Math.PI * 2);
      c.ellipse(78, 88, 18, 22, -0.2, 0, Math.PI * 2);
      c.fill();
      drawScaleSpots(
        c,
        [
          [16, 82, 3.2, 2.2, -0.3], [22, 88, 2.8, 1.9, 0.2], [14, 92, 3.0, 2.0, 0.1],
          [80, 80, 3.4, 2.2, 0.3], [86, 86, 3.0, 2.1, -0.2], [78, 91, 2.8, 1.9, 0.1]
        ],
        'rgba(24, 98, 30, 0.58)'
      );

      // Bụng tròn xanh cốm nhạt & đai ngực tím mận viền thép
      c.fillStyle = '#c8e38f';
      c.beginPath();
      c.ellipse(50, 90, 25, 19, 0, 0, Math.PI * 2);
      c.fill();
      drawHarness(c, 50, 82, 1.9, false, false);

      // 3. Gai khổng lồ đỉnh mai & các gai phụ mọc tua tủa sau mái vòm
      drawBoneSpike(c, 50, 33, -Math.PI * 0.5, 29, 7.2, false, false);
      drawBoneSpike(c, 33, 39, -Math.PI * 0.72, 17, 4.4, false, false);
      drawBoneSpike(c, 67, 39, -Math.PI * 0.28, 17, 4.4, false, false);
      drawBoneSpike(c, 22, 52, -Math.PI * 0.88, 14, 3.6, false, false);
      drawBoneSpike(c, 78, 52, -Math.PI * 0.12, 14, 3.6, false, false);

      // 4. Vòm mai rùa nâu đất nhiều mảnh lục giác
      drawShellDome(c, 50, 62, 31, 31, Math.PI, Math.PI * 2, false);

      // Hốc tối dưới mái vòm trước khi vẽ đầu
      c.fillStyle = '#1e3819';
      c.beginPath();
      c.ellipse(50, 58, 22, 20, 0, Math.PI, Math.PI * 2);
      c.fill();

      // 5. Đầu & gương mặt xanh lá tươi lầm lì của Rammus
      const faceG = c.createRadialGradient(47, 52, 3, 50, 56, 22);
      faceG.addColorStop(0, '#8ff076');
      faceG.addColorStop(0.55, '#59cc4b');
      faceG.addColorStop(1, '#318a32');
      c.fillStyle = faceG;
      c.beginPath();
      c.ellipse(50, 58, 20.5, 16.5, 0, 0, Math.PI * 2);
      c.fill();

      // Bóng dưới chân mày & miệng khép cong xuống ("OK.")
      c.fillStyle = 'rgba(26, 94, 30, 0.35)';
      c.beginPath();
      c.ellipse(50, 65.5, 15, 4.2, 0, 0, Math.PI);
      c.fill();

      c.strokeStyle = '#1d5921';
      c.lineWidth = 1.8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(35.5, 62.5);
      c.quadraticCurveTo(49.5, 60.2, 64.5, 63.2);
      c.stroke();

      // Hai lỗ mũi nhỏ giữa mặt
      c.fillStyle = '#1f6124';
      c.beginPath();
      c.ellipse(47.2, 57.6, 1.1, 0.8, 0.35, 0, Math.PI * 2);
      c.ellipse(52.8, 57.6, 1.1, 0.8, -0.35, 0, Math.PI * 2);
      c.fill();

      // Đôi mắt hạnh nhân vàng phát sáng đặc trưng
      c.shadowColor = '#facc15';
      c.shadowBlur = 7;
      for (const [ex, ey, tilt] of [[41.2, 52.8, 0.28], [58.8, 52.8, -0.28]]) {
        c.fillStyle = '#5c4d14';
        c.beginPath();
        c.ellipse(ex, ey, 4.8, 3.0, tilt, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#fde047';
        c.beginPath();
        c.ellipse(ex, ey + 0.2, 3.9, 2.2, tilt, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#fefce8';
        c.beginPath();
        c.arc(ex + (tilt > 0 ? -0.6 : 0.6), ey - 0.1, 1.2, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;

      // 6. Viền mai kim loại vàng đồng dày vát cạnh ôm sát trán & hai bên má
      const rimG = c.createLinearGradient(18, 32, 82, 72);
      rimG.addColorStop(0, '#c4a456');
      rimG.addColorStop(0.5, '#8c6f30');
      rimG.addColorStop(1, '#4f3c16');
      c.strokeStyle = rimG;
      c.lineWidth = 6.2;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(50, 62, 26.2, Math.PI * 1.03, Math.PI * 1.97);
      c.stroke();

      c.strokeStyle = '#ebd48d';
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(50, 62, 28.6, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();

      // Ốp viền má đồng vàng hai bên góc dưới mai
      c.fillStyle = '#755b26';
      c.strokeStyle = '#33260e';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(21, 56); c.lineTo(15, 68); c.lineTo(25, 74); c.lineTo(28, 60); c.closePath();
      c.moveTo(79, 56); c.lineTo(85, 68); c.lineTo(75, 74); c.lineTo(72, 60); c.closePath();
      c.fill();
      c.stroke();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.scale(w / 56, h / 56);

      if (slot === 'P') {
        const bg = c.createRadialGradient(28, 28, 4, 28, 28, 36);
        bg.addColorStop(0, '#784819');
        bg.addColorStop(0.65, '#3b240b');
        bg.addColorStop(1, '#1a1005');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6 - Math.PI * 0.5;
          drawBoneSpike(c, 28 + Math.cos(a) * 11, 28 + Math.sin(a) * 11, a, 14, 4.0, false, false);
        }
        drawShellDome(c, 28, 28, 13.5, 13.5, 0, Math.PI * 2, false);
        c.strokeStyle = '#c4a456';
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(28, 28, 13.5, 0, Math.PI * 2);
        c.stroke();
      } else if (slot === 'Q') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#2e1a0a');
        bg.addColorStop(0.6, '#6e3f14');
        bg.addColorStop(1, '#1f1206');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vệt cát bụi vàng khi lăn tốc độ
        c.strokeStyle = '#fde047';
        c.lineWidth = 2.6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(4, 18); c.lineTo(18, 18);
        c.moveTo(2, 28); c.lineTo(15, 28);
        c.moveTo(6, 38); c.lineTo(19, 38);
        c.stroke();

        c.save();
        c.translate(33, 28);
        for (let i = 0; i < 7; i++) {
          const a = (i * Math.PI * 2) / 7;
          drawBoneSpike(c, Math.cos(a) * 11, Math.sin(a) * 11, a, i % 2 === 0 ? 11.5 : 8.5, 3.3, false, false);
        }
        drawShellDome(c, 0, 0, 12.5, 12.5, 0, Math.PI * 2, false);
        c.strokeStyle = '#d4b262';
        c.lineWidth = 2.8;
        c.beginPath();
        c.arc(0, 0, 13, 0.3, Math.PI * 1.65);
        c.stroke();
        c.restore();
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(28, 30, 4, 28, 28, 36);
        bg.addColorStop(0, '#854d14');
        bg.addColorStop(0.65, '#3d2208');
        bg.addColorStop(1, '#1a0f04');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Gai đỉnh khổng lồ & gai hai bên của Thế Thủ
        drawBoneSpike(c, 28, 22, -Math.PI * 0.5, 16, 4.4, false, false);
        drawBoneSpike(c, 18, 26, -Math.PI * 0.78, 11.5, 3.2, false, false);
        drawBoneSpike(c, 38, 26, -Math.PI * 0.22, 11.5, 3.2, false, false);
        drawBoneSpike(c, 12, 34, Math.PI, 9, 2.8, false, false);
        drawBoneSpike(c, 44, 34, 0, 9, 2.8, false, false);

        drawShellDome(c, 28, 39, 17, 17, Math.PI, Math.PI * 2, false);
        c.strokeStyle = '#c4a456';
        c.lineWidth = 3.2;
        c.beginPath();
        c.arc(28, 39, 17, Math.PI, Math.PI * 2);
        c.stroke();

        // Chấm mắt vàng lấp ló dưới vành mai
        c.fillStyle = '#47ad3e';
        c.beginPath();
        c.ellipse(28, 39, 10, 6.5, 0, Math.PI, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fde047';
        c.beginPath();
        c.ellipse(23.5, 37, 2.4, 1.5, 0.25, 0, Math.PI * 2);
        c.ellipse(32.5, 37, 2.4, 1.5, -0.25, 0, Math.PI * 2);
        c.fill();
      } else if (slot === 'E') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#9a3412');
        bg.addColorStop(0.65, '#431407');
        bg.addColorStop(1, '#1a0703');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#f97316';
        c.shadowBlur = 10;
        c.strokeStyle = '#fb923c';
        c.lineWidth = 3.2;
        c.beginPath();
        c.arc(28, 28, 17, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#fde047';
        c.beginPath();
        c.moveTo(25, 11); c.lineTo(31, 11); c.lineTo(29.5, 32); c.lineTo(26.5, 32); c.closePath();
        c.fill();
        c.beginPath();
        c.arc(28, 40, 3.8, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        const bg = c.createLinearGradient(0, 0, 0, 56);
        bg.addColorStop(0, '#4a2b10');
        bg.addColorStop(0.65, '#2b1608');
        bg.addColorStop(1, '#140903');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.strokeStyle = '#f59e0b';
        c.lineWidth = 2.8;
        c.beginPath();
        c.ellipse(28, 39, 19, 8.5, 0, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#fde047';
        c.lineWidth = 2.8;
        c.beginPath();
        c.moveTo(10, 26);
        c.quadraticCurveTo(26, 4, 41, 31);
        c.stroke();

        // Quả cầu mai rơi xuống tâm địa chấn
        c.save();
        c.translate(40, 32);
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6;
          drawBoneSpike(c, Math.cos(a) * 5, Math.sin(a) * 5, a, 7, 2.2, false, false);
        }
        drawShellDome(c, 0, 0, 6.8, 6.8, 0, Math.PI * 2, false);
        c.restore();
      }

      c.restore();
    },
    draw(c, ch, api) {
      const now = performance.now();
      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)';
      c.beginPath();
      c.ellipse(0, 6, 25 * shScale, 11.5 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      // Vòng hào quang vàng đồng khi bật Thế Thủ (W)
      if (ch.rammusWTimer > 0) {
        const pulse = 33 + Math.sin(now * 0.012) * 2.5;
        c.strokeStyle = 'rgba(251, 191, 36, 0.88)';
        c.lineWidth = 2.8;
        c.shadowColor = '#f59e0b';
        c.shadowBlur = 12;
        c.beginPath();
        c.ellipse(0, 3, pulse, pulse * 0.46, 0, 0, Math.PI * 2);
        c.stroke();
        c.shadowBlur = 0;
      }
      if (ch.rammusETimer > 0) {
        c.strokeStyle = 'rgba(249, 115, 22, 0.76)';
        c.lineWidth = 2.2;
        c.beginPath();
        c.ellipse(0, 2, 29, 12.5, 0, 0, Math.PI * 2);
        c.stroke();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      const stride = Math.sin(ch.walkCycle) * 5.8;
      const flash = ch.hurtFlash > 0;
      c.scale(flip * sc, sc);

      // ===== 1. DẠNG QUẢ CẦU TỐC ĐỘ (Q) =====
      if (ch.rammusQTimer > 0) {
        c.save();
        c.translate(0, -19);

        // Vệt gió bụi vàng sa mạc Shurima phía sau
        c.strokeStyle = 'rgba(253, 224, 71, 0.72)';
        c.lineWidth = 2.6;
        c.lineCap = 'round';
        for (let k = -1; k <= 1; k++) {
          c.beginPath();
          c.moveTo(-25, k * 8.5);
          c.lineTo(-42 - (k === 0 ? 12 : 4), k * 8.5);
          c.stroke();
        }

        // Bụi cát bay cuộn phía sau đuôi quả cầu
        c.fillStyle = 'rgba(227, 199, 150, 0.42)';
        const dust = (now * 0.025) % 1;
        c.beginPath();
        c.arc(-22 - dust * 14, 14 - dust * 4, 6 * (1 - dust * 0.4), 0, Math.PI * 2);
        c.fill();

        c.rotate(ch.rammusSpinPhase);

        // 8 gai kem vàng xen kẽ dài - trung bình bao quanh quả cầu gai
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8;
          const isBig = i % 2 === 0;
          drawBoneSpike(c, Math.cos(a) * 16.5, Math.sin(a) * 16.5, a, isBig ? 16 : 11, isBig ? 4.4 : 3.4, false, flash);
        }

        if (!flash) {
          c.shadowColor = '#f59e0b';
          c.shadowBlur = 14;
        }
        drawShellDome(c, 0, 0, 20.5, 20.5, 0, Math.PI * 2, flash);
        c.shadowBlur = 0;

        // Vành kim loại vàng đồng chạy chéo mặt cầu để tạo cảm giác xoay mạnh
        if (!flash) {
          c.strokeStyle = '#c4a456';
          c.lineWidth = 3.2;
          c.beginPath();
          c.arc(0, 0, 19.2, 0, Math.PI * 2);
          c.stroke();
          c.strokeStyle = '#4f3c16';
          c.lineWidth = 1.6;
          c.beginPath();
          c.ellipse(0, 0, 20, 7.5, 0.4, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = '#5c4119';
          c.beginPath();
          c.arc(0, 0, 7, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#ebd48d';
          c.lineWidth = 1.4;
          c.stroke();
        }
        c.restore();
        c.restore();
        return;
      }

      // ===== 2. DẠNG THẾ THỦ (W) =====
      if (ch.rammusWTimer > 0) {
        c.save();
        c.translate(0, -16);

        // Vòng gai tua tủa (gai đỉnh giữa cao nhất như ảnh mẫu)
        drawBoneSpike(c, 0, -16.5, -Math.PI * 0.5, 24, 6.2, false, flash);
        drawBoneSpike(c, -12, -13, -Math.PI * 0.72, 16, 4.2, false, flash);
        drawBoneSpike(c, 12, -13, -Math.PI * 0.28, 16, 4.2, false, flash);
        drawBoneSpike(c, -20, -6, -Math.PI * 0.88, 13.5, 3.6, false, flash);
        drawBoneSpike(c, 20, -6, -Math.PI * 0.12, 13.5, 3.6, false, flash);
        drawBoneSpike(c, -23, 5, Math.PI * 0.98, 11.5, 3.2, false, flash);
        drawBoneSpike(c, 23, 5, Math.PI * 0.02, 11.5, 3.2, false, flash);

        if (!flash) {
          c.shadowColor = '#f59e0b';
          c.shadowBlur = 12;
        }
        drawShellDome(c, 0, 8, 25.5, 26, Math.PI * 0.95, Math.PI * 2.05, flash);
        c.shadowBlur = 0;

        // Vành kim loại vàng đồng dày vắt trước mai
        if (!flash) {
          c.strokeStyle = '#b59446';
          c.lineWidth = 4.6;
          c.beginPath();
          c.arc(0, 8, 23.5, Math.PI * 1.0, Math.PI * 2.0);
          c.stroke();
          c.strokeStyle = '#f0daa0';
          c.lineWidth = 1.2;
          c.beginPath();
          c.arc(0, 8, 25.2, Math.PI * 1.12, Math.PI * 1.88);
          c.stroke();
        }

        // Bụng xanh cốm & phần đai ngực + gai sắt nhô thấp phòng thủ phía trước
        c.fillStyle = flash ? '#ffffff' : '#c6e08b';
        c.beginPath();
        c.ellipse(3, 12, 14, 10, 0, 0, Math.PI * 2);
        c.fill();
        drawHarness(c, 3, 10, 0.88, flash, true);

        // Đầu xanh lá rụt sát dưới vành mai cùng cặp mắt vàng rực lầm lì
        c.fillStyle = flash ? '#ffffff' : '#58cc4a';
        c.beginPath();
        c.ellipse(4, 3, 11.5, 7.2, 0, 0, Math.PI * 2);
        c.fill();
        if (!flash) {
          c.strokeStyle = '#1f6124';
          c.lineWidth = 1.1;
          c.beginPath();
          c.moveTo(-2, 5.2); c.quadraticCurveTo(4.5, 4.0, 11.5, 5.5);
          c.stroke();
          c.fillStyle = '#fde047';
          c.shadowColor = '#fde047';
          c.shadowBlur = 6;
          c.beginPath();
          c.ellipse(1.5, 1.5, 2.5, 1.5, 0.25, 0, Math.PI * 2);
          c.ellipse(9.5, 1.5, 2.5, 1.5, -0.25, 0, Math.PI * 2);
          c.fill();
          c.shadowBlur = 0;
        }

        // Hai nắm tay móng ngà thu sát hai bên sườn
        drawRammusClawHand(c, -18, 12, 0.3, 0.72, flash, true);
        drawRammusClawHand(c, 18, 12, -0.35, 0.72, flash, false);

        c.restore();
        c.restore();
        return;
      }

      // ===== 3. DẠNG ĐỨNG / DI CHUYỂN / TẤN CÔNG (chuẩn tạo hình ảnh mẫu) =====
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.35 * ch.aaSwingDir : 0;

      // Đuôi xanh nhỏ thập thò phía sau
      c.fillStyle = flash ? '#ffffff' : '#328f34';
      c.beginPath();
      c.moveTo(-10, -8 + bob);
      c.lineTo(-22, -4 + bob * 0.5);
      c.lineTo(-10, -2 + bob);
      c.closePath();
      c.fill();

      // Gai khổng lồ đỉnh mai & các gai phụ tỏa phía sau mai rùa
      drawBoneSpike(c, -2, -42 + bob, -Math.PI * 0.52, 23, 5.6, false, flash);
      drawBoneSpike(c, -15, -38 + bob, -Math.PI * 0.74, 14, 3.6, false, flash);
      drawBoneSpike(c, 11, -39 + bob, -Math.PI * 0.32, 13.5, 3.5, false, flash);
      drawBoneSpike(c, -22, -29 + bob, -Math.PI * 0.90, 12.5, 3.3, false, flash);
      drawBoneSpike(c, -23, -18 + bob, Math.PI * 0.96, 11, 3.0, false, flash);

      // Mai rùa nâu đất vòm lớn phía sau đầu và thân
      drawShellDome(c, -2, -21 + bob, 24.5, 25, Math.PI * 0.88, Math.PI * 2.02, flash);
      if (!flash) {
        c.strokeStyle = '#997a34';
        c.lineWidth = 3.2;
        c.beginPath();
        c.arc(-2, -21 + bob, 24.0, Math.PI * 0.92, Math.PI * 1.98);
        c.stroke();
      }

      // Chân sau (xa, +X) & Chân trước (gần, -X) mập màu xanh lá có đốm & 3 móng xương ngà
      const drawFoot = (fx, fy, isFront) => {
        c.fillStyle = flash ? '#ffffff' : (isFront ? '#47b03e' : '#328f34');
        c.beginPath();
        c.ellipse(fx, fy - 5, 6.2, 7.6, isFront ? 0.14 : -0.14, 0, Math.PI * 2);
        c.fill();
        if (!flash) {
          drawScaleSpots(
            c,
            [[fx - 2, fy - 7, 1.5, 1.1, 0.2], [fx + 2, fy - 4, 1.6, 1.0, -0.2]],
            'rgba(24, 98, 30, 0.55)'
          );
        }
        // Bàn chân dẹt & 3 móng vuốt xương ngà chìa ra trước
        c.fillStyle = flash ? '#ffffff' : (isFront ? '#3b9935' : '#2a7a2c');
        c.beginPath();
        c.ellipse(fx + 1.8, fy + 1.5, 7.2, 3.6, 0, 0, Math.PI * 2);
        c.fill();

        if (!flash) {
          c.fillStyle = '#dfd2a9';
          c.strokeStyle = '#4a4028';
          c.lineWidth = 0.7;
          for (const [cx, cy] of [[fx + 3.2, fy + 2.8], [fx + 7.2, fy + 2.0], [fx - 1.2, fy + 2.8]]) {
            c.beginPath();
            c.moveTo(cx - 1.2, cy - 1.0);
            c.lineTo(cx + 3.8, cy + 1.2);
            c.lineTo(cx - 0.8, cy + 1.6);
            c.closePath();
            c.fill();
            c.stroke();
          }
        }
      };

      drawFoot(7 + stride * 0.42, 2.5, false);
      drawFoot(-7 - stride * 0.42, 3.0, true);

      // Cánh tay xa (+X, vung lên khi đánh thường)
      c.save();
      c.translate(12, -23 + bob);
      c.rotate(-0.18 + swing);
      c.strokeStyle = flash ? '#ffffff' : '#3a9c36';
      c.lineWidth = 8.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(7.5, 7.5);
      c.stroke();
      drawRammusClawHand(c, 8.5, 9.5, -0.45, 0.84, flash, false);
      if (ch.aaAnim > 0) {
        const sa = clamp(ch.aaAnim / 0.22, 0, 1);
        c.strokeStyle = `rgba(253, 224, 71, ${sa * 0.78})`;
        c.lineWidth = 3.2 * sa;
        c.beginPath();
        c.arc(6, 5, 16, -0.9, 0.5);
        c.stroke();
      }
      c.restore();

      // Thân trên xanh lá tươi & cái bụng tròn màu xanh cốm nhạt
      const torsoG = c.createRadialGradient(2, -20 + bob, 3, 2, -19 + bob, 19);
      if (flash) {
        torsoG.addColorStop(0, '#ffffff');
        torsoG.addColorStop(1, '#ffffff');
      } else {
        torsoG.addColorStop(0, '#62d44e');
        torsoG.addColorStop(0.65, '#3da13a');
        torsoG.addColorStop(1, '#266b28');
      }
      c.fillStyle = torsoG;
      c.beginPath();
      c.ellipse(2, -19 + bob, 15.2, 16.5, 0, 0, Math.PI * 2);
      c.fill();

      // Bụng tròn xanh cốm nhạt
      if (!flash) {
        const bellyG = c.createRadialGradient(5, -14 + bob, 2, 4, -14 + bob, 12.5);
        bellyG.addColorStop(0, '#d8f09c');
        bellyG.addColorStop(0.65, '#b6d975');
        bellyG.addColorStop(1, '#7ea84c');
        c.fillStyle = bellyG;
        c.beginPath();
        c.ellipse(4.5, -14.5 + bob, 10.6, 10.2, 0, 0, Math.PI * 2);
        c.fill();
      }

      // Đai ngực tím mận viền thép có đinh tán + dây chữ V + khóa bụng 2 gai thép nhọn
      drawHarness(c, 4.2, -19.5 + bob, 1.04, flash, false);

      // Đầu xanh lá tươi & gương mặt "OK." nép gọn dưới vòm mai
      const headG = c.createRadialGradient(3, -36 + bob, 2, 4, -34 + bob, 12);
      if (flash) {
        headG.addColorStop(0, '#ffffff');
        headG.addColorStop(1, '#ffffff');
      } else {
        headG.addColorStop(0, '#8ff076');
        headG.addColorStop(0.55, '#54c746');
        headG.addColorStop(1, '#2e8730');
      }
      c.fillStyle = headG;
      c.beginPath();
      c.ellipse(4, -33.5 + bob, 11.4, 9.2, 0.04, 0, Math.PI * 2);
      c.fill();

      if (!flash) {
        // Miệng khép cong xuống lầm lì đặc trưng
        c.strokeStyle = '#1b591f';
        c.lineWidth = 1.25;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-2.2, -30.5 + bob);
        c.quadraticCurveTo(5.2, -31.8 + bob, 13.0, -30.0 + bob);
        c.stroke();

        // Lỗ mũi nhỏ
        c.fillStyle = '#1f6124';
        c.beginPath();
        c.arc(4.2, -33.5 + bob, 0.75, 0, Math.PI * 2);
        c.arc(7.6, -33.5 + bob, 0.75, 0, Math.PI * 2);
        c.fill();

        // Đôi mắt hạnh nhân vàng phát sáng dưới gờ trán mai
        c.shadowColor = '#facc15';
        c.shadowBlur = 6;
        for (const [ex, ey, tilt] of [[1.0, -35.8 + bob, 0.28], [10.4, -35.8 + bob, -0.25]]) {
          c.fillStyle = '#5c4c12';
          c.beginPath();
          c.ellipse(ex, ey, 2.8, 1.85, tilt, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#fde047';
          c.beginPath();
          c.ellipse(ex, ey + 0.1, 2.15, 1.25, tilt, 0, Math.PI * 2);
          c.fill();
        }
        c.shadowBlur = 0;
      }

      // Viền trán kim loại vàng đồng & ốp má của mai rùa che sát đỉnh đầu
      if (!flash) {
        c.strokeStyle = '#b59446';
        c.lineWidth = 3.8;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(1.5, -31 + bob, 12.2, Math.PI * 1.05, Math.PI * 1.92);
        c.stroke();

        c.strokeStyle = '#f0daa0';
        c.lineWidth = 1.0;
        c.beginPath();
        c.arc(1.5, -31 + bob, 13.6, Math.PI * 1.12, Math.PI * 1.85);
        c.stroke();

        // Miếng ốp đồng góc bên trái đầu (dưới viền mai)
        c.fillStyle = '#755b26';
        c.strokeStyle = '#33260e';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-10, -31 + bob);
        c.lineTo(-14, -22 + bob);
        c.lineTo(-8, -19 + bob);
        c.lineTo(-6, -29 + bob);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // Cánh tay gần (-X) mập lực lưỡng phủ đầy đốm vảy xanh đậm & 3 móng vuốt cong ngà
      c.save();
      c.translate(-10, -24 + bob);
      c.rotate(0.26 - swing * 0.28);
      c.strokeStyle = flash ? '#ffffff' : '#4ab540';
      c.lineWidth = 9.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-4.5, 9.5);
      c.stroke();

      if (!flash) {
        drawScaleSpots(
          c,
          [
            [-1.2, 2.0, 2.1, 1.4, 0.3],
            [-3.8, 5.2, 1.9, 1.3, -0.2],
            [-2.2, 7.6, 1.7, 1.2, 0.2]
          ],
          'rgba(24, 98, 30, 0.65)'
        );
      }

      drawRammusClawHand(c, -5.0, 12.2, 0.12, 0.92, flash, true);
      c.restore();

      c.restore();
    },
    groundFx: [
      {
        order: 30,
        draw(ctx, api) {
          for (const qk of api.state.rammusQuakes) {
            ctx.save();
            const qg = ctx.createRadialGradient(qk.x, qk.y, 12, qk.x, qk.y, qk.r);
            qg.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
            qg.addColorStop(0.75, 'rgba(180, 83, 9, 0.18)');
            qg.addColorStop(1, 'rgba(120, 53, 15, 0)');
            ctx.fillStyle = qg;
            ctx.beginPath();
            ctx.ellipse(qk.x, qk.y, qk.r, qk.r * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }
        }
      }
    ],
    slashFx: {
      rammusQHit(ctx, s, a, api) {
        drawRammusRing(ctx, s, a);
      },
      rammusRSlam(ctx, s, a, api) {
        drawRammusRing(ctx, s, a);
      },
      rammusTremor(ctx, s, a, api) {
        drawRammusRing(ctx, s, a);
      },
      rammusTaunt(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(249, 115, 22, ${a})`;
        ctx.lineWidth = 3.5 * a;
        const rx = s.target ? s.target.x : s.x, ry = s.target ? s.target.y - 14 : s.y;
        ctx.beginPath();
        ctx.arc(rx, ry, 24 + (1 - a) * 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.rammusWTimer > 0) return { priority: 180, text: `THẾ THỦ (${ch.rammusWTimer.toFixed(1)}s)`, color: '#fbbf24' };
      if (ch.rammusQTimer > 0) return { priority: 190, text: `QUẢ CẦU (${ch.rammusQTimer.toFixed(1)}s)`, color: '#fde047' };
      return null;
    },
    sfx: {
      rammusQ() { this.tone('sawtooth', 160, 420, 0.28, 0.20); this.whoosh(620, 1850, 0.30, 0.24, 2.2); },
      rammusQHit() { this.tone('sawtooth', 260, 62, 0.28, 0.32); this.tone('triangle', 540, 140, 0.22, 0.22); this.whoosh(2400, 200, 0.26, 0.30, 1.4); },
      rammusW() { this.tone('triangle', 320, 180, 0.22, 0.22); this.tone('sine', 640, 380, 0.18, 0.16); },
      rammusThorns() { this.tone('triangle', 980, 440, 0.08, 0.11); },
      rammusE() { this.tone('sawtooth', 420, 210, 0.26, 0.24); this.whoosh(1600, 420, 0.22, 0.22, 2.0); },
      rammusR() { this.whoosh(750, 2400, 0.34, 0.28, 2.0); this.tone('sawtooth', 220, 56, 0.42, 0.32); this.tone('sine', 440, 120, 0.34, 0.20); },
      rammusTremor() { this.tone('sawtooth', 140, 55, 0.22, 0.22); this.whoosh(900, 180, 0.20, 0.20, 1.4); }
    }
  });
})();