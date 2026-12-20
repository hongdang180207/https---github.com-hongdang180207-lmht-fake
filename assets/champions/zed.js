(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Vẽ gai song kiếm cổ tay & găng tay thép có móc răng cưa đặc trưng của Zed
   */
  function drawWristGauntlet(c, ax, ay, rot, scale, isShadow, rimCol, flash) {
    c.save();
    c.translate(ax, ay);
    c.rotate(rot);
    c.scale(scale, scale);

    const steelDark = flash ? '#ffffff' : (isShadow ? '#0f0a14' : '#1e252e');
    const steelMid = flash ? '#ffffff' : (isShadow ? '#1f162b' : '#4f5d6b');
    const steelLight = flash ? '#ffffff' : (isShadow ? rimCol : '#cbd5e1');
    const brassTrim = flash ? '#ffffff' : (isShadow ? rimCol : '#b59457');

    // Song kiếm thép song song nhô dài từ dưới cổ tay
    const bladeGrad = c.createLinearGradient(4, -4, 29, 2);
    bladeGrad.addColorStop(0, steelDark);
    bladeGrad.addColorStop(0.55, steelMid);
    bladeGrad.addColorStop(1, steelLight);

    c.fillStyle = bladeGrad;
    // Lưỡi dài phía trên (mũi nhọn sắc)
    c.beginPath();
    c.moveTo(5, -3.4);
    c.lineTo(29.5, -5.2);
    c.lineTo(20, -1.6);
    c.lineTo(5, -1.2);
    c.closePath();
    c.fill();

    // Lưỡi phụ ngắn hơn song song phía dưới
    c.beginPath();
    c.moveTo(5, 0.2);
    c.lineTo(24.5, 0.6);
    c.lineTo(17, 2.8);
    c.lineTo(5, 2.2);
    c.closePath();
    c.fill();

    // Sống sáng bạc trên lưỡi song kiếm
    if (!flash) {
      c.strokeStyle = isShadow ? rimCol : '#f1f5f9';
      c.lineWidth = isShadow ? 0.9 : 1.05;
      c.beginPath();
      c.moveTo(7, -3.2); c.lineTo(28.5, -5.0);
      c.moveTo(7, 0.5); c.lineTo(23.5, 0.8);
      c.stroke();
    }

    // Găng thép ôm cẳng tay & gai móc lưỡi liềm dọc sống ngoài
    const bracerGrad = c.createLinearGradient(-10, -6, 8, 5);
    bracerGrad.addColorStop(0, steelDark);
    bracerGrad.addColorStop(0.5, steelMid);
    bracerGrad.addColorStop(1, steelDark);
    c.fillStyle = bracerGrad;
    c.beginPath();
    c.moveTo(-10, -4.5);
    c.lineTo(7, -3.8);
    c.lineTo(8, 3.6);
    c.lineTo(-9, 3.8);
    c.closePath();
    c.fill();

    // Các gai móc răng cưa trên cạnh giáp tay
    c.fillStyle = steelMid;
    c.strokeStyle = isShadow ? rimCol : '#111820';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(-8, -4.2); c.lineTo(-11.5, -9.2); c.lineTo(-4.5, -4.2);
    c.moveTo(-3.5, -4.1); c.lineTo(-5.8, -8.5); c.lineTo(-0.2, -4.0);
    c.closePath();
    c.fill();
    c.stroke();

    // Đường viền đồng vàng chạy dọc giáp tay
    if (!flash) {
      c.strokeStyle = brassTrim;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-7, -0.5); c.lineTo(5.5, -0.4);
      c.stroke();
    }

    // Bàn tay / nắm đấm đen bó thép dưới gốc lưỡi dao
    c.fillStyle = flash ? '#ffffff' : (isShadow ? '#09060d' : '#141920');
    c.beginPath();
    c.roundRect(1, 1.2, 6, 4.2, 1.4);
    c.fill();

    c.restore();
  }

  /**
   * Vẽ giáp vai thép uốn sừng lưỡi liềm đặc trưng
   */
  function drawCrescentPauldron(c, x, y, dir, scale, isShadow, rimCol, flash) {
    c.save();
    c.translate(x, y);
    c.scale(dir * scale, scale);

    const pGrad = c.createLinearGradient(-12, -14, 10, 10);
    if (flash) {
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(1, '#ffffff');
    } else if (isShadow) {
      pGrad.addColorStop(0, '#20152b');
      pGrad.addColorStop(1, '#09050e');
    } else {
      pGrad.addColorStop(0, '#94a3b8');
      pGrad.addColorStop(0.45, '#4b5866');
      pGrad.addColorStop(1, '#1e252e');
    }

    // Lớp lưỡi liềm vươn ngược ra sau & lên cao
    c.fillStyle = pGrad;
    c.strokeStyle = flash ? '#ffffff' : (isShadow ? rimCol : '#131920');
    c.lineWidth = isShadow ? 1.1 : 1.0;
    c.beginPath();
    c.moveTo(8, 3);
    c.quadraticCurveTo(3, -10, -14, -15);
    c.quadraticCurveTo(-7, -7, -9, 1);
    c.lineTo(-14, 8);
    c.quadraticCurveTo(-3, 9, 4, 8);
    c.closePath();
    c.fill();
    c.stroke();

    // Đường highlight thép sắc & chấm viền đồng/vàng
    if (!flash) {
      c.strokeStyle = isShadow ? rimCol : '#dce7f3';
      c.lineWidth = 0.95;
      c.beginPath();
      c.moveTo(5, -2);
      c.quadraticCurveTo(-1, -9, -12, -13.5);
      c.stroke();
      if (!isShadow) {
        c.strokeStyle = '#b59457';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(3, 5.5); c.lineTo(-6, 5.5);
        c.stroke();
      }
    }

    c.restore();
  }

  /**
   * Vẽ hình phi tiêu 3 cánh sắc nét (dùng cho đạn Q và biểu tượng)
   */
  function drawShurikenShape(c, radius, isIcon, glowCol) {
    c.save();
    if (glowCol) {
      c.shadowColor = glowCol;
      c.shadowBlur = isIcon ? 12 : 10;
    }

    for (let b = 0; b < 3; b++) {
      c.save();
      c.rotate((b * Math.PI * 2) / 3);

      // Mặt sáng cánh phi tiêu
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.moveTo(0, -radius * 0.22);
      c.quadraticCurveTo(radius * 0.58, -radius * 0.52, radius, -radius * 0.14);
      c.lineTo(radius * 0.42, radius * 0.08);
      c.closePath();
      c.fill();

      // Mặt tối tạo góc cạnh kim loại
      c.fillStyle = '#475569';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(radius * 0.42, radius * 0.08);
      c.lineTo(radius, -radius * 0.14);
      c.quadraticCurveTo(radius * 0.62, radius * 0.36, radius * 0.26, radius * 0.28);
      c.closePath();
      c.fill();

      // Rãnh đỏ thẫm chạy sát tâm
      c.strokeStyle = '#dc2626';
      c.lineWidth = isIcon ? 1.5 : 1.0;
      c.beginPath();
      c.moveTo(radius * 0.22, -radius * 0.08);
      c.lineTo(radius * 0.62, -radius * 0.18);
      c.stroke();

      c.restore();
    }

    // Tâm khóa tròn kim loại + lõi đỏ rực
    c.fillStyle = '#1e252e';
    c.beginPath();
    c.arc(0, 0, radius * 0.31, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#94a3b8';
    c.lineWidth = isIcon ? 1.6 : 1.0;
    c.stroke();

    c.fillStyle = '#ef4444';
    c.beginPath();
    c.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  function drawZedModel(c, x, y, facing, walkCycle, aaAnim, aaSwingDir, airborneZ, hurtFlash, isShadow, shadowKind, scaleMod = 1.0) {
    const now = performance.now();
    const t = now * 0.001;
    const isWShadow = isShadow && shadowKind === 'W';
    const isRShadow = isShadow && shadowKind === 'R';
    const rimCol = isWShadow ? '#c084fc' : (isRShadow ? '#ef4444' : '#ef4444');
    const eyeCol = isWShadow ? '#e879f9' : '#ff243c';
    const eyeCore = isWShadow ? '#fdf4ff' : '#ffe4e6';
    const flash = hurtFlash > 0;

    c.save();
    c.translate(x, y);

    if (isShadow) {
      c.globalAlpha = 0.84;
      // Vòng dấu phân thân dưới chân
      c.strokeStyle = isRShadow ? 'rgba(239, 68, 68, 0.85)' : 'rgba(168, 85, 247, 0.85)';
      c.lineWidth = 2.0;
      c.beginPath();
      c.ellipse(0, 5, 25, 11.5, 0, 0, Math.PI * 2);
      c.stroke();

      // Khói đen bốc mờ quanh phân thân (như bóng đen trên mái nhà trong splash)
      c.save();
      for (let i = 0; i < 5; i++) {
        const ph = (t * 1.4 + i * 0.7) % 1;
        const sx = Math.sin(t * 2.2 + i * 1.9) * 16;
        const sy = -4 - ph * 40;
        const sr = 8 + (1 - ph) * 8;
        c.fillStyle = isRShadow
          ? `rgba(28, 6, 12, ${(1 - ph) * 0.34})`
          : `rgba(18, 9, 28, ${(1 - ph) * 0.38})`;
        c.beginPath();
        c.arc(sx, sy, sr, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    const shScale = clamp(1 - airborneZ / 120, 0.45, 1);
    c.fillStyle = isShadow ? 'rgba(12, 4, 20, 0.65)' : 'rgba(0, 0, 0, 0.48)';
    c.beginPath();
    c.ellipse(0, 6.5, 24 * shScale, 11 * shScale, 0, 0, Math.PI * 2);
    c.fill();

    c.translate(0, -airborneZ);
    const flip = Math.cos(facing) < 0 ? -1 : 1;
    const bob = isShadow ? Math.sin(now * 0.007) * 2.0 : Math.sin(walkCycle) * 2.3;
    const stride = isShadow ? 0 : Math.sin(walkCycle) * 6.8;
    const wave = Math.sin(now * 0.009) * 4.5;
    const swing = aaAnim > 0 ? Math.sin((aaAnim / 0.22) * Math.PI) * 1.45 * aaSwingDir : 0;

    c.scale(flip * scaleMod, scaleMod);

    // 1. TÀ KHĂN CHOÀNG ĐỎ THẪM RÁCH BAY PHÍA SAU
    const capeGrad = c.createLinearGradient(-44, -34 + bob, -4, -10 + bob);
    if (flash) {
      capeGrad.addColorStop(0, '#ffffff');
      capeGrad.addColorStop(1, '#ffffff');
    } else if (isShadow) {
      capeGrad.addColorStop(0, isRShadow ? '#3b0914' : '#231036');
      capeGrad.addColorStop(1, '#09050e');
    } else {
      capeGrad.addColorStop(0, '#591015');
      capeGrad.addColorStop(0.5, '#991b1b');
      capeGrad.addColorStop(1, '#b91c1c');
    }
    c.fillStyle = capeGrad;
    c.beginPath();
    c.moveTo(-4, -34 + bob);
    c.quadraticCurveTo(-22, -32 + wave * 0.5, -42, -24 + wave * 1.1);
    c.lineTo(-34, -19 + wave * 0.9);
    c.lineTo(-39, -12 + wave * 1.25);
    c.lineTo(-27, -14 + wave * 0.7);
    c.lineTo(-22, -9 + wave * 0.6);
    c.quadraticCurveTo(-15, -18, -5, -20 + bob);
    c.closePath();
    c.fill();
    if (isShadow && !flash) {
      c.strokeStyle = rimCol;
      c.globalAlpha = 0.45;
      c.lineWidth = 1.0;
      c.stroke();
      c.globalAlpha = 0.84;
    }

    // Vạt đỏ ngắn rủ bên hông dưới thắt lưng
    if (!isShadow || !flash) {
      c.fillStyle = flash ? '#ffffff' : (isShadow ? '#1c0c24' : '#7f1d1d');
      c.beginPath();
      c.moveTo(-10, -14 + bob);
      c.lineTo(-16, -2 + wave * 0.35);
      c.lineTo(-9, -4 + wave * 0.25);
      c.lineTo(-5, -13 + bob);
      c.closePath();
      c.fill();
    }

    // 2. CÁNH TAY & SONG KIẾM PHÍA SAU (tạo dáng sát thủ săn mồi)
    drawWristGauntlet(c, -11, -20 + bob, 2.38 - swing * 0.55, 0.94, isShadow, rimCol, flash);

    // 3. CHÂN (QUẦN SHINOBI RỘNG TÍM THAN + GIÁP ỐNG CHÂN THÉP XÁM XANH)
    // Chân sau
    c.fillStyle = flash ? '#ffffff' : (isShadow ? '#0c0812' : '#1f1c30');
    c.beginPath();
    c.ellipse(-8 - stride * 0.42, -8, 6.8, 9.2, 0.42, 0, Math.PI * 2);
    c.fill();

    // Ống giáp chân thép sau
    const legGradBack = c.createLinearGradient(-15, -8, -5, 6);
    legGradBack.addColorStop(0, flash ? '#ffffff' : (isShadow ? '#1f162a' : '#586675'));
    legGradBack.addColorStop(1, flash ? '#ffffff' : (isShadow ? '#09060e' : '#202630'));
    c.fillStyle = legGradBack;
    c.beginPath();
    c.moveTo(-12 - stride * 0.42, -8);
    c.lineTo(-5 - stride * 0.42, -6);
    c.lineTo(-7 - stride * 0.42, 5);
    c.lineTo(-14 - stride * 0.42, 4);
    c.closePath();
    c.fill();
    c.fillStyle = flash ? '#ffffff' : (isShadow ? '#08050b' : '#181d24');
    c.beginPath();
    c.roundRect(-15 - stride * 0.42, 2.5, 9.5, 5.2, 2);
    c.fill();

    // Chân trước (tấn thấp, gối hơi co lên rõ dáng splash art)
    c.fillStyle = flash ? '#ffffff' : (isShadow ? '#110b19' : '#28243d');
    c.beginPath();
    c.ellipse(7.5 + stride * 0.42, -8.5, 7.6, 9.5, -0.36, 0, Math.PI * 2);
    c.fill();

    // Ống giáp thép & gai gối trước ánh bạc xanh
    const legGradFront = c.createLinearGradient(3, -10, 15, 6);
    legGradFront.addColorStop(0, flash ? '#ffffff' : (isShadow ? '#271c36' : '#8596a6'));
    legGradFront.addColorStop(0.55, flash ? '#ffffff' : (isShadow ? '#140d1d' : '#3a4654'));
    legGradFront.addColorStop(1, flash ? '#ffffff' : (isShadow ? '#09050e' : '#191f28'));
    c.fillStyle = legGradFront;
    c.strokeStyle = flash ? '#ffffff' : (isShadow ? rimCol : '#13181f');
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(6 + stride * 0.42, -11.5);
    c.lineTo(13.5 + stride * 0.42, -7.5);
    c.lineTo(12 + stride * 0.42, 5);
    c.lineTo(4.5 + stride * 0.42, 4.5);
    c.closePath();
    c.fill();
    c.stroke();

    if (!flash && !isShadow) {
      c.strokeStyle = '#d6e3f0';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(11 + stride * 0.42, -9.5);
      c.lineTo(10.5 + stride * 0.42, 2.5);
      c.stroke();
    }
    c.fillStyle = flash ? '#ffffff' : (isShadow ? '#09060d' : '#1b2029');
    c.beginPath();
    c.roundRect(4.5 + stride * 0.42, 3, 10.5, 5.2, 2);
    c.fill();

    // 4. THÂN TRÊN, ĐAI LƯNG ĐỎ CÓ CHẤM ĐỒNG & GIÁP NGỰC THÉP
    c.fillStyle = flash ? '#ffffff' : (isShadow ? '#120b1a' : '#212730');
    c.beginPath();
    c.moveTo(-12, -33 + bob);
    c.lineTo(12.5, -32 + bob);
    c.lineTo(9.5, -11 + bob);
    c.lineTo(-9.5, -12 + bob);
    c.closePath();
    c.fill();

    // Thắt lưng vải đỏ + răng tam giác đồng vàng quanh eo
    c.fillStyle = flash ? '#ffffff' : (isShadow ? (isRShadow ? '#450a18' : '#2e1245') : '#991b1b');
    c.fillRect(-10.5, -16.5 + bob, 21, 5.2);
    if (!flash && !isShadow) {
      c.fillStyle = '#c49d56';
      for (let gx = -7; gx <= 7; gx += 4.6) {
        c.beginPath();
        c.moveTo(gx - 1.6, -11.4 + bob);
        c.lineTo(gx, -8.8 + bob);
        c.lineTo(gx + 1.6, -11.4 + bob);
        c.closePath();
        c.fill();
      }
    }

    // Giáp ngực thép xếp lớp góc cạnh
    const chestGrad = c.createLinearGradient(-11, -34 + bob, 11, -16 + bob);
    chestGrad.addColorStop(0, flash ? '#ffffff' : (isShadow ? '#241833' : '#94a3b8'));
    chestGrad.addColorStop(0.5, flash ? '#ffffff' : (isShadow ? '#130c1c' : '#475569'));
    chestGrad.addColorStop(1, flash ? '#ffffff' : (isShadow ? '#0a060f' : '#1e2630'));
    c.fillStyle = chestGrad;
    c.beginPath();
    c.moveTo(-10.5, -32.5 + bob);
    c.lineTo(11.5, -31.5 + bob);
    c.lineTo(8, -17.5 + bob);
    c.lineTo(0, -15 + bob);
    c.lineTo(-7.5, -18 + bob);
    c.closePath();
    c.fill();

    if (!flash && !isShadow) {
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-8, -28 + bob); c.lineTo(0, -24 + bob); c.lineTo(8.5, -27.5 + bob);
      c.stroke();
      c.fillStyle = '#b91c1c';
      c.beginPath();
      c.moveTo(-6, -32.5 + bob); c.lineTo(7, -32 + bob); c.lineTo(2, -26.5 + bob); c.lineTo(-2, -26.5 + bob);
      c.closePath();
      c.fill();
    }

    // 5. GIÁP VAI LƯỠI LIỀM NHỌN HAI BÊN
    drawCrescentPauldron(c, -11.5, -31.5 + bob, 1, 1.05, isShadow, rimCol, flash);
    drawCrescentPauldron(c, 11, -30.5 + bob, -1, 0.92, isShadow, rimCol, flash);

    // 6. KHĂN CỔ ĐỎ XẾP NẾP + MŨ GIÁP THÉP + CHÓP TRÁN ĐỒNG VÀNG + MẶT NẠ NAN DỌC
    c.fillStyle = flash ? '#ffffff' : (isShadow ? (isRShadow ? '#3b0b18' : '#251038') : '#991b1b');
    c.beginPath();
    c.ellipse(0.5, -33.8 + bob, 10.5, 5.2, 0, 0, Math.PI * 2);
    c.fill();
    // Phần trùm cổ đỏ ôm sát hai bên má
    c.fillStyle = flash ? '#ffffff' : (isShadow ? (isRShadow ? '#2d0812' : '#1b0c29') : '#b91c1c');
    c.beginPath();
    c.moveTo(-8.5, -33 + bob);
    c.lineTo(-7.5, -44 + bob);
    c.lineTo(8.5, -44 + bob);
    c.lineTo(9.5, -33 + bob);
    c.closePath();
    c.fill();

    // Vòm mũ thép xám xanh
    const helmGrad = c.createLinearGradient(-7, -51 + bob, 10, -34 + bob);
    helmGrad.addColorStop(0, flash ? '#ffffff' : (isShadow ? '#2a1e3b' : '#94a3b8'));
    helmGrad.addColorStop(0.5, flash ? '#ffffff' : (isShadow ? '#150d21' : '#4b5563'));
    helmGrad.addColorStop(1, flash ? '#ffffff' : (isShadow ? '#08050d' : '#1f2937'));
    c.fillStyle = helmGrad;
    c.beginPath();
    c.ellipse(1.5, -42.5 + bob, 8.6, 9.6, 0.06, 0, Math.PI * 2);
    c.fill();

    if (!flash) {
      // Sống mũ giữa trán
      c.strokeStyle = isShadow ? rimCol : '#e2e8f0';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(2, -51.5 + bob);
      c.lineTo(2.4, -44 + bob);
      c.stroke();

      // Hốc tối sau mặt nạ
      c.fillStyle = '#09060c';
      c.beginPath();
      c.moveTo(-3.2, -43 + bob);
      c.lineTo(8.8, -43 + bob);
      c.lineTo(6.8, -33.5 + bob);
      c.lineTo(2.2, -31.8 + bob);
      c.lineTo(-1.8, -34 + bob);
      c.closePath();
      c.fill();

      // Mặt nạ thanh dọc (rãnh khe thép)
      c.strokeStyle = isShadow ? '#2e2142' : '#94a3b8';
      c.lineWidth = 1.15;
      c.beginPath();
      c.moveTo(-0.5, -40.5 + bob); c.lineTo(0.4, -34 + bob);
      c.moveTo(2.2, -40.8 + bob); c.lineTo(2.3, -32.8 + bob);
      c.moveTo(4.9, -40.6 + bob); c.lineTo(4.4, -33.2 + bob);
      c.moveTo(7.1, -40.4 + bob); c.lineTo(6.2, -34.2 + bob);
      c.stroke();

      // Chóp chữ V đồng vàng đặc trưng trên trán
      c.strokeStyle = isShadow ? rimCol : '#d4af37';
      c.lineWidth = 1.65;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(-3.2, -46.2 + bob);
      c.lineTo(2.6, -42.5 + bob);
      c.lineTo(8.6, -46.2 + bob);
      c.stroke();

      // Đôi mắt xếch sắc rực sáng
      c.fillStyle = eyeCol;
      c.shadowColor = eyeCol;
      c.shadowBlur = 9;
      c.beginPath();
      c.moveTo(-2.5, -44.2 + bob);
      c.lineTo(1.8, -41.9 + bob);
      c.lineTo(-1.6, -41.6 + bob);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(8.2, -44.1 + bob);
      c.lineTo(3.6, -41.9 + bob);
      c.lineTo(7.1, -41.6 + bob);
      c.closePath();
      c.fill();

      c.fillStyle = eyeCore;
      c.fillRect(-1.2, -43.2 + bob, 1.5, 0.9);
      c.fillRect(5.2, -43.2 + bob, 1.5, 0.9);
      c.shadowBlur = 0;
    }

    // 7. CÁNH TAY & SONG KIẾM CỔ TAY PHÍA TRƯỚC (vung khi đánh thường)
    if (aaAnim > 0) {
      const sa = clamp(aaAnim / 0.22, 0, 1);
      c.save();
      c.strokeStyle = isShadow ? `rgba(192, 132, 252, ${sa * 0.7})` : `rgba(244, 63, 94, ${sa * 0.8})`;
      c.shadowColor = isShadow ? '#a855f7' : '#ef4444';
      c.shadowBlur = 12;
      c.lineWidth = 5 * sa;
      c.beginPath();
      c.arc(10, -21 + bob, 26, -0.7 + swing * 0.4, 0.45 + swing * 0.4);
      c.stroke();
      c.restore();
    }
    drawWristGauntlet(c, 10, -21.5 + bob, -0.22 + swing, 1.0, isShadow, rimCol, flash);

    c.restore();
  }

  function drawZedMark(ctx, s, a) {
    const isPop = s.type === 'markPop';
    const sz = isPop ? 58 * (1.2 - a * 0.3) : 42;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 30, 66, ${a})`;
    ctx.shadowColor = '#ff1e42';
    ctx.shadowBlur = isPop ? 22 : 16;
    ctx.lineWidth = isPop ? 7 : 4.5;
    ctx.beginPath();
    ctx.moveTo(s.x - sz, s.y - 20 - sz);
    ctx.lineTo(s.x + sz, s.y - 20 + sz);
    ctx.moveTo(s.x + sz, s.y - 20 - sz);
    ctx.lineTo(s.x - sz, s.y - 20 + sz);
    ctx.stroke();

    // Lõi hình thoi chéo sáng trắng đỏ
    ctx.strokeStyle = `rgba(255, 228, 230, ${a * 0.9})`;
    ctx.lineWidth = isPop ? 2.8 : 1.8;
    const d = sz * 0.36;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 20 - d);
    ctx.lineTo(s.x + d, s.y - 20);
    ctx.lineTo(s.x, s.y - 20 + d);
    ctx.lineTo(s.x - d, s.y - 20);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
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
    portraitBg: '#232b24',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền sương mù xanh rêu - ánh nắng vàng ấm kiểu đền cổ Ionia trong splash art
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#4f543b');
      bg.addColorStop(0.32, '#c8bc7c');
      bg.addColorStop(0.65, '#3b4a3d');
      bg.addColorStop(1, '#141a16');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Vầng nắng ấm xuyên qua mây ở phía trên
      const sun = c.createRadialGradient(34, 8, 2, 34, 10, 48);
      sun.addColorStop(0, 'rgba(255, 244, 196, 0.85)');
      sun.addColorStop(0.45, 'rgba(214, 194, 128, 0.35)');
      sun.addColorStop(1, 'rgba(55, 70, 56, 0)');
      c.fillStyle = sun;
      c.fillRect(0, 0, 96, 96);

      // Bóng mái đền cổ cong vút mờ phía sau
      c.fillStyle = 'rgba(34, 44, 36, 0.65)';
      c.beginPath();
      c.moveTo(0, 52);
      c.quadraticCurveTo(32, 42, 54, 24);
      c.lineTo(96, 20);
      c.lineTo(96, 96);
      c.lineTo(0, 96);
      c.closePath();
      c.fill();

      // Cột cờ & lá cờ đỏ rách mờ bên trái
      c.strokeStyle = 'rgba(54, 38, 30, 0.65)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(14, 62); c.lineTo(14, 8);
      c.stroke();
      c.fillStyle = 'rgba(138, 42, 34, 0.58)';
      c.beginPath();
      c.moveTo(14, 12);
      c.lineTo(31, 10);
      c.lineTo(27, 25);
      c.lineTo(22, 22);
      c.lineTo(18, 26);
      c.lineTo(14, 24);
      c.closePath();
      c.fill();

      // Làn khói xanh rêu mờ
      c.fillStyle = 'rgba(92, 114, 96, 0.25)';
      c.beginPath();
      c.ellipse(26, 78, 34, 14, -0.2, 0, Math.PI * 2);
      c.ellipse(76, 68, 28, 12, 0.2, 0, Math.PI * 2);
      c.fill();

      // Giáp vai lưỡi liềm khổng lồ phía sau hai bên
      drawCrescentPauldron(c, 16, 72, 1, 2.35, false, '#ef4444', false);
      drawCrescentPauldron(c, 80, 58, -1, 2.65, false, '#ef4444', false);

      // Ngực áo giáp thép xám xanh góc cạnh
      const chestGrad = c.createLinearGradient(14, 60, 84, 96);
      chestGrad.addColorStop(0, '#94a3b8');
      chestGrad.addColorStop(0.5, '#475569');
      chestGrad.addColorStop(1, '#1e252e');
      c.fillStyle = chestGrad;
      c.beginPath();
      c.moveTo(8, 96);
      c.lineTo(16, 68);
      c.lineTo(80, 66);
      c.lineTo(88, 96);
      c.closePath();
      c.fill();

      c.strokeStyle = '#d6e3f0';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(18, 72); c.lineTo(48, 86); c.lineTo(78, 70);
      c.stroke();

      // Dải khăn choàng đỏ thẫm rách quấn chặt cổ & bồng hai bên
      const scarfGrad = c.createLinearGradient(12, 42, 86, 86);
      scarfGrad.addColorStop(0, '#d62828');
      scarfGrad.addColorStop(0.45, '#991b1b');
      scarfGrad.addColorStop(1, '#450a0a');
      c.fillStyle = scarfGrad;
      c.beginPath();
      c.moveTo(6, 76);
      c.quadraticCurveTo(18, 52, 29, 32);
      c.lineTo(68, 30);
      c.quadraticCurveTo(80, 50, 90, 72);
      c.quadraticCurveTo(68, 84, 48, 86);
      c.quadraticCurveTo(26, 84, 6, 76);
      c.closePath();
      c.fill();

      // Nếp gấp tối trên khăn đỏ
      c.strokeStyle = 'rgba(40, 6, 10, 0.55)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(24, 58); c.quadraticCurveTo(48, 78, 72, 56);
      c.moveTo(28, 66); c.quadraticCurveTo(48, 82, 68, 65);
      c.stroke();

      // Vòm mũ thép xám xanh của Zed
      const helmGrad = c.createLinearGradient(28, 16, 70, 72);
      helmGrad.addColorStop(0, '#9eb0c2');
      helmGrad.addColorStop(0.5, '#4b5563');
      helmGrad.addColorStop(1, '#1a202c');
      c.fillStyle = helmGrad;
      c.strokeStyle = '#111820';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(30, 48);
      c.quadraticCurveTo(29, 20, 48, 17);
      c.quadraticCurveTo(67, 20, 66, 48);
      c.lineTo(59, 69);
      c.lineTo(48, 74);
      c.lineTo(37, 69);
      c.closePath();
      c.fill();
      c.stroke();

      // Sống mũ thép giữa đỉnh đầu & ánh viền nắng trái
      c.strokeStyle = '#f8eab8';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(35, 34); c.quadraticCurveTo(38, 22, 48, 18);
      c.stroke();
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(48, 18); c.lineTo(48, 36);
      c.stroke();

      // Hốc đen sâu phía sau mặt nạ răng thép
      c.fillStyle = '#09060b';
      c.beginPath();
      c.moveTo(34, 42);
      c.lineTo(62, 42);
      c.lineTo(57, 66);
      c.lineTo(48, 70);
      c.lineTo(39, 66);
      c.closePath();
      c.fill();

      // 5 nan thép dọc trên mặt nạ hàm đặc trưng
      c.strokeStyle = '#8b9cad';
      c.lineWidth = 2.1;
      c.lineCap = 'round';
      for (const [tx, bx] of [[38, 41], [43, 44.5], [48, 48], [53, 51.5], [58, 55]]) {
        c.beginPath();
        c.moveTo(tx, 47);
        c.lineTo(bx, 66.5 - Math.abs(bx - 48) * 0.45);
        c.stroke();
      }
      // Highlight sáng nhẹ mép ngoài thanh mặt nạ
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(43, 48); c.lineTo(44.2, 65);
      c.moveTo(48, 48); c.lineTo(48, 66.5);
      c.stroke();

      // Đường chóp chữ V ánh đồng vàng trên trán (hình dạng đặc trưng trên splash)
      c.fillStyle = '#b59457';
      c.strokeStyle = '#fef08a';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(33, 35);
      c.lineTo(48, 43);
      c.lineTo(63, 35);
      c.lineTo(57, 32);
      c.lineTo(48, 38.5);
      c.lineTo(39, 32);
      c.closePath();
      c.fill();
      c.stroke();

      // Đôi mắt xếch đỏ rực xé tối dưới chóp trán
      c.shadowColor = '#ff1e3a';
      c.shadowBlur = 11;
      c.fillStyle = '#ff1e3a';
      c.beginPath();
      c.moveTo(34, 40.5); c.lineTo(46.2, 46.8); c.lineTo(36.5, 45.8); c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(62, 40.5); c.lineTo(49.8, 46.8); c.lineTo(59.5, 45.8); c.closePath();
      c.fill();

      c.fillStyle = '#ffe4e6';
      c.beginPath();
      c.moveTo(36.5, 42.2); c.lineTo(44.5, 45.8); c.lineTo(38, 44.8); c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(59.5, 42.2); c.lineTo(51.5, 45.8); c.lineTo(58, 44.8); c.closePath();
      c.fill();
      c.shadowBlur = 0;

      // Vài đốm sáng vàng rêu trôi nhẹ trong sương
      c.fillStyle = 'rgba(245, 224, 148, 0.72)';
      for (const [dx, dy, dr] of [[18, 44, 1.1], [78, 28, 1.3], [26, 20, 0.9], [72, 76, 1.2]]) {
        c.beginPath(); c.arc(dx, dy, dr, 0, Math.PI * 2); c.fill();
      }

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
        bg.addColorStop(0, '#591026');
        bg.addColorStop(1, '#120814');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vòng mắt bóng tối + tia nứt đỏ
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(8, 28);
        c.quadraticCurveTo(28, 11, 48, 28);
        c.quadraticCurveTo(28, 45, 8, 28);
        c.stroke();

        c.fillStyle = '#09060b';
        c.beginPath();
        c.moveTo(10, 28);
        c.quadraticCurveTo(28, 14, 46, 28);
        c.quadraticCurveTo(28, 42, 10, 28);
        c.fill();

        c.shadowColor = '#ff1e3a';
        c.shadowBlur = 12;
        c.fillStyle = '#ff243c';
        c.beginPath();
        c.moveTo(18, 28);
        c.quadraticCurveTo(28, 20, 38, 28);
        c.quadraticCurveTo(28, 36, 18, 28);
        c.fill();
        c.fillStyle = '#ffe4e6';
        c.beginPath();
        c.arc(28, 28, 3.5, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'Q') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#2a332d');
        bg.addColorStop(0.55, '#3d1018');
        bg.addColorStop(1, '#11070d');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vệt chém xé gió của phi tiêu
        c.strokeStyle = 'rgba(239, 68, 68, 0.55)';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(28, 28, 22, 0.2, 2.5);
        c.stroke();

        c.save();
        c.translate(28, 28);
        c.rotate(-0.35);
        drawShurikenShape(c, 22, true, '#ef4444');
        c.restore();
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(28, 24, 4, 28, 28, 36);
        bg.addColorStop(0, '#3b155e');
        bg.addColorStop(0.65, '#190a29');
        bg.addColorStop(1, '#090410');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Bóng phân thân sắc nét với giáp vai lưỡi liềm và mắt tím
        c.save();
        c.translate(28, 52);
        c.scale(0.95, 0.95);
        drawCrescentPauldron(c, -10, -24, 1, 0.9, true, '#c084fc', false);
        drawCrescentPauldron(c, 10, -24, -1, 0.9, true, '#c084fc', false);
        c.fillStyle = '#0e0717';
        c.strokeStyle = '#c084fc';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-12, -4); c.lineTo(-10, -24); c.lineTo(10, -24); c.lineTo(12, -4);
        c.closePath();
        c.fill();
        c.stroke();
        c.beginPath();
        c.ellipse(0, -32, 7.5, 9, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#e879f9';
        c.shadowColor = '#c084fc';
        c.shadowBlur = 8;
        c.beginPath();
        c.moveTo(-5, -34); c.lineTo(-1, -31.5); c.lineTo(-4.5, -31);
        c.moveTo(5, -34); c.lineTo(1, -31.5); c.lineTo(4.5, -31);
        c.fill();
        c.restore();
      } else if (slot === 'E') {
        const bg = c.createRadialGradient(28, 28, 4, 28, 28, 36);
        bg.addColorStop(0, '#4f121f');
        bg.addColorStop(0.6, '#1f0d2b');
        bg.addColorStop(1, '#09060d');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Đường xoáy song kiếm thép - đỏ - tím
        c.shadowColor = '#ef4444';
        c.shadowBlur = 10;
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 4.2;
        c.beginPath(); c.arc(28, 28, 19, 0.25, Math.PI * 1.48); c.stroke();
        c.strokeStyle = '#ef4444';
        c.lineWidth = 2.8;
        c.beginPath(); c.arc(28, 28, 15, 0.4, Math.PI * 1.65); c.stroke();
        c.shadowColor = '#a855f7';
        c.strokeStyle = '#c084fc';
        c.lineWidth = 3.2;
        c.beginPath(); c.arc(28, 28, 10.5, Math.PI * 0.9, Math.PI * 2.4); c.stroke();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(28, 28, 2, 28, 28, 36);
        bg.addColorStop(0, '#7f1d1d');
        bg.addColorStop(0.55, '#2b060d');
        bg.addColorStop(1, '#0a0305');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#ff1e42';
        c.shadowBlur = 12;
        c.strokeStyle = '#ff2a55';
        c.lineWidth = 4.8;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(11, 11); c.lineTo(45, 45);
        c.moveTo(45, 11); c.lineTo(11, 45);
        c.stroke();

        c.strokeStyle = '#ffe4e6';
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(28, 14); c.lineTo(42, 28); c.lineTo(28, 42); c.lineTo(14, 28);
        c.closePath();
        c.stroke();

        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(28, 28, 3.2, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      }

      c.restore();
    },
    draw(c, ch, api) {
      if (ch.untargetableTimer > 0) {
        const t = performance.now() * 0.015;
        c.save();
        c.translate(ch.x, ch.y - 18);
        c.fillStyle = 'rgba(20, 6, 14, 0.55)';
        c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(255, 30, 66, 0.85)';
        c.shadowColor = '#ff1e42';
        c.shadowBlur = 12;
        c.lineWidth = 3;
        c.rotate(t);
        c.beginPath();
        c.moveTo(-14, -14); c.lineTo(14, 14);
        c.moveTo(14, -14); c.lineTo(-14, 14);
        c.stroke();
        c.restore();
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
        ctx.save();
        ctx.rotate(p.spin);
        drawShurikenShape(ctx, 16.5, false, '#ef4444');
        ctx.restore();
      }
    },
    slashFx: {
      zedClaw(ctx, s, a, api) {
        // Vệt chém song song phản ánh hai lưỡi dao cổ tay của Zed
        api.drawMeleeSlash(ctx, s, `rgba(244,63,94,${a})`, s.crit ? 6.2 : 4.4, 46);
        api.drawMeleeSlash(ctx, s, `rgba(226,232,240,${a * 0.9})`, s.crit ? 2.6 : 1.9, 39);
      },
      shadowSlash(ctx, s, a, api) {
        ctx.save();
        ctx.strokeStyle = s.isShadow ? `rgba(192, 132, 252, ${a})` : `rgba(239, 68, 68, ${a})`;
        ctx.fillStyle = s.isShadow ? `rgba(126, 34, 206, ${a * 0.16})` : `rgba(185, 28, 28, ${a * 0.16})`;
        ctx.lineWidth = 7 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 10, s.r * (1.06 - a * 0.18), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = `rgba(226, 232, 240, ${a * 0.65})`;
        ctx.lineWidth = 2.4 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 10, s.r * (0.94 - a * 0.14), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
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
            drawShurikenShape(c, 13, false, '#ff1e42');
            c.restore();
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