(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Vẽ bóng dơi bay dùng cho nền chân dung, icon và hào quang Giờ Khắc Cuối Cùng (R)
   */
  function drawBat(c, x, y, s, flap, col) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.fillStyle = col;
    const wy = Math.sin(flap) * 3.4;
    c.beginPath();
    c.moveTo(0, -1.5);
    c.quadraticCurveTo(-4, -5.2 + wy, -9.2, -1 + wy * 1.4);
    c.quadraticCurveTo(-6, 1.5 + wy * 0.5, -4, 3);
    c.quadraticCurveTo(-2, 0.9, 0, 2.2);
    c.quadraticCurveTo(2, 0.9, 4, 3);
    c.quadraticCurveTo(6, 1.5 + wy * 0.5, 9.2, -1 + wy * 1.4);
    c.quadraticCurveTo(4, -5.2 + wy, 0, -1.5);
    c.closePath();
    c.fill();
    c.restore();
  }

  /**
   * Vẽ nỏ cổ tay kiểu gothic hai cánh cong có ngạnh (gốc tọa độ tại cổ tay, mũi tên hướng +X)
   */
  function drawWristCrossbow(c, mode, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const isQ = mode === 'q';
    const isR = mode === 'r';
    const glowCol = isQ ? '#c084fc' : (isR ? '#f43f5e' : '#7dd3fc');
    const tipCol = isQ ? '#f3e8ff' : (isR ? '#ffe4e6' : '#e0f2fe');
    const rimCol = isQ ? '#d8b4fe' : (isR ? '#fda4af' : '#cbd5e1');

    // Khung sắt tối gắn trên găng tay
    c.fillStyle = '#2b2436';
    c.strokeStyle = '#94a3b8';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(-4, -2.5);
    c.lineTo(13, -1.4);
    c.lineTo(15, 0);
    c.lineTo(13, 1.4);
    c.lineTo(-4, 2.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Cánh nỏ thép uốn móc nhọn giống cánh dơi
    const limbGrad = c.createLinearGradient(0, -13, 13, 13);
    limbGrad.addColorStop(0, '#645c78');
    limbGrad.addColorStop(0.5, '#2b2538');
    limbGrad.addColorStop(1, '#1a1524');
    c.fillStyle = limbGrad;
    c.strokeStyle = rimCol;
    c.lineWidth = 0.9;

    // Cánh trên
    c.beginPath();
    c.moveTo(6, -1.4);
    c.quadraticCurveTo(10, -8, 12.5, -13);
    c.quadraticCurveTo(6.5, -9, 1.5, -8.5);
    c.lineTo(3.8, -5.5);
    c.quadraticCurveTo(6.5, -6, 7.8, -3);
    c.closePath();
    c.fill();
    c.stroke();

    // Cánh dưới
    c.beginPath();
    c.moveTo(6, 1.4);
    c.quadraticCurveTo(10, 8, 12.5, 13);
    c.quadraticCurveTo(6.5, 9, 1.5, 8.5);
    c.lineTo(3.8, 5.5);
    c.quadraticCurveTo(6.5, 6, 7.8, 3);
    c.closePath();
    c.fill();
    c.stroke();

    // Dây cung căng sáng
    c.strokeStyle = glowCol;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(1.8, -8.2);
    c.lineTo(-1, 0);
    c.lineTo(1.8, 8.2);
    c.stroke();

    // Mũi tên bạc - xanh băng (hoặc tím khi Q / đỏ khi R)
    c.save();
    c.shadowColor = glowCol;
    c.shadowBlur = isQ || isR ? 13 : 8;
    c.strokeStyle = tipCol;
    c.lineWidth = 1.9;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(17.5, 0);
    c.stroke();

    c.fillStyle = glowCol;
    c.beginPath();
    c.moveTo(22.5, 0);
    c.lineTo(13.5, -3.6);
    c.lineTo(15.5, 0);
    c.lineTo(13.5, 3.6);
    c.closePath();
    c.fill();

    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(21, 0);
    c.lineTo(15.5, -1.6);
    c.lineTo(15.5, 1.6);
    c.closePath();
    c.fill();
    c.restore();

    c.restore();
  }

  /**
   * Vẽ đại nỏ bạc gothic đeo chéo sau lưng (tỏa sáng đỏ tím khi bật Giờ Khắc Cuối Cùng R)
   */
  function drawGreatCrossbow(c, rActive, scale = 1) {
    c.save();
    c.scale(scale, scale);

    if (rActive) {
      c.shadowColor = '#f43f5e';
      c.shadowBlur = 14;
    }

    const metalGrad = c.createLinearGradient(-12, -20, 22, 20);
    metalGrad.addColorStop(0, '#475569');
    metalGrad.addColorStop(0.5, rActive ? '#d8b4fe' : '#cbd5e1');
    metalGrad.addColorStop(1, '#1e293b');

    // Cánh nỏ thép lớn hình bán nguyệt khuyết răng nhọn
    c.fillStyle = metalGrad;
    c.strokeStyle = rActive ? '#fda4af' : '#64748b';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(6, 0);
    c.quadraticCurveTo(6, -15, -11, -21);
    c.quadraticCurveTo(-5, -13, -7, -6);
    c.lineTo(-1, -4);
    c.lineTo(-1, 4);
    c.lineTo(-7, 6);
    c.quadraticCurveTo(-5, 13, -11, 21);
    c.quadraticCurveTo(6, 15, 6, 0);
    c.closePath();
    c.fill();
    c.stroke();

    // Rãnh thân đại nỏ
    c.fillStyle = '#252136';
    c.beginPath();
    c.roundRect(-14, -2.8, 30, 5.6, 1.5);
    c.fill();
    c.stroke();

    // Đầu mũi tên đại nỏ khổng lồ sắc nhọn
    c.fillStyle = rActive ? '#f43f5e' : '#94a3b8';
    c.strokeStyle = rActive ? '#ffe4e6' : '#e2e8f0';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(26, 0);
    c.lineTo(13, -6.5);
    c.lineTo(16, 0);
    c.lineTo(13, 6.5);
    c.closePath();
    c.fill();
    c.stroke();

    c.shadowBlur = 0;
    c.restore();
  }

  window.registerChampion({
    id: 'vayne',
    label: 'Vayne',
    info: { role: 'Xạ Thủ / Sát Thủ', res: 'NĂNG LƯỢNG', hp: 910, ad: 63, arm: 27, as: 0.88, spells: ['flash', 'heal'] },
    growth: { hpG: 79, adG: 3.7, asG: 0.034, armG: 3.3, mrG: 1.6 },
    skills: {
      P: { name: 'Thợ Săn Bóng Đêm', meta: 'Nội tại | +14% Tốc chạy khi truy đuổi (+30% khi bật R)', desc: 'Khi di chuyển về phía tướng địch trong tầm 560 px, Vayne nhận +14% Tốc Độ Di Chuyển (tăng lên +30% trong thời gian Giờ Khắc Cuối Cùng).' },
      Q: { name: 'Nhào Lộn (Q)', meta: 'Hồi: 4.2s (2.4s khi R) | 30 NL | Tái tạo AA & Tàng Hình khi R', desc: 'Lộn nhanh 115 px, tái tạo đòn đánh thường và cường hóa phát bắn kế tiếp trong 5s gây thêm +75% SMCK (+50% lên Trụ). Khi bật R, Nhào Lộn giúp Tàng Hình trong 1.0s (tới khi tấn công hoặc dùng E)!' },
      W: { name: 'Mũi Tên Bạc (W)', meta: 'Nội tại kỹ năng | Đòn thứ 3 gây ST Chuẩn theo Máu tối đa', desc: 'Mỗi đòn đánh hoặc Kết Án (E) thứ 3 liên tiếp lên cùng mục tiêu (tướng hoặc lính) kích nổ gây Sát Thương Chuẩn bằng 8.5% Máu tối đa + 50 (tăng theo cấp, tối đa 200 lên lính). Đổi mục tiêu làm mới cộng dồn.' },
      E: { name: 'Kết Án (E)', meta: 'Hồi: 13s | 70 NL | Đẩy lùi & Choáng 1.5s khi đập tường', desc: 'Bắn mũi tên nặng (tầm 255) gây sát thương vật lý (tăng theo cấp + 50% SMCK), tích 1 điểm Mũi Tên Bạc và đẩy lùi mục tiêu 195 px. Nếu va phải tường, chướng ngại vật, Trụ, Cột Băng hay Đại Địa Chấn sẽ chịu thêm ST lớn và bị Choáng 1.5s!' },
      R: { name: 'Giờ Khắc Cuối Cùng (R)', meta: 'Hồi: 32s | 80 NL | +SMCK, Tàng Hình khi Q & +30% Tốc truy đuổi', desc: 'Trong 8s nhận thêm 25 (+2.5/cấp) SMCK, tăng tốc Nội tại lên +30%, giảm hồi chiêu Q còn 2.4s và Nhào Lộn (Q) giúp Tàng Hình 1.0s! Hạ gục tướng địch kéo dài thời gian thêm 4s (tối đa 12s).' }
    },
    portraitBg: '#16233d',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền bầu trời đêm sương xanh lam lạnh kiểu splash art
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#091124');
      bg.addColorStop(0.5, '#1d3459');
      bg.addColorStop(0.85, '#3b5c8a');
      bg.addColorStop(1, '#18243d');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Vầng sương trăng sáng sau vai phải
      const moonHaze = c.createRadialGradient(64, 34, 4, 58, 38, 52);
      moonHaze.addColorStop(0, 'rgba(219, 234, 254, 0.34)');
      moonHaze.addColorStop(0.5, 'rgba(125, 211, 252, 0.14)');
      moonHaze.addColorStop(1, 'rgba(15, 23, 42, 0)');
      c.fillStyle = moonHaze;
      c.fillRect(0, 0, 96, 96);

      // Bóng dơi bay mờ trong sương đêm
      drawBat(c, 16, 20, 0.65, 0.4, 'rgba(10, 14, 28, 0.72)');
      drawBat(c, 81, 18, 0.72, 1.3, 'rgba(10, 14, 28, 0.78)');
      drawBat(c, 86, 36, 0.55, 2.2, 'rgba(10, 14, 28, 0.65)');
      drawBat(c, 22, 34, 0.45, 0.9, 'rgba(15, 23, 42, 0.6)');

      // Luồng gió / vệt tên xanh băng xé ngang góc trên trái
      c.save();
      c.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      c.shadowColor = '#7dd3fc';
      c.shadowBlur = 8;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(-4, 14);
      c.quadraticCurveTo(18, 22, 40, 8);
      c.stroke();
      c.strokeStyle = 'rgba(224, 242, 254, 0.7)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-2, 4);
      c.quadraticCurveTo(12, 28, 24, 46);
      c.stroke();
      c.restore();

      // Đại nỏ bạc đeo chéo sau lưng nhô hai đầu thép qua vai
      c.save();
      c.translate(54, 58);
      c.rotate(0.28);
      drawGreatCrossbow(c, false, 1.15);
      c.restore();

      // Tóc đuôi ngựa cao chia ngấn đặc trưng của Vayne (xanh đen ánh tím than)
      c.save();
      const hairGrad = c.createLinearGradient(8, 2, 58, 32);
      hairGrad.addColorStop(0, '#0a0d1c');
      hairGrad.addColorStop(0.5, '#2b2859');
      hairGrad.addColorStop(1, '#11152c');
      c.fillStyle = hairGrad;
      c.strokeStyle = '#6b7db8';
      c.lineWidth = 0.9;

      // Ngấn đuôi tóc uốn vòng từ đỉnh đầu sang trái
      c.beginPath();
      c.ellipse(46, 17, 9, 7, -0.45, 0, Math.PI * 2);
      c.fill(); c.stroke();
      c.beginPath();
      c.ellipse(34, 13, 10, 7.2, -0.15, 0, Math.PI * 2);
      c.fill(); c.stroke();
      c.beginPath();
      c.ellipse(21, 16, 9, 6.5, 0.28, 0, Math.PI * 2);
      c.fill(); c.stroke();
      // Đuôi tóc nhọn phía sau
      c.beginPath();
      c.moveTo(15, 13);
      c.quadraticCurveTo(4, 18, 2, 30);
      c.quadraticCurveTo(11, 23, 19, 21);
      c.closePath();
      c.fill();

      // Khoen dây buộc tóc màu tím bạc
      c.strokeStyle = '#a18ab5';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(41, 10); c.lineTo(43, 21);
      c.moveTo(27, 8); c.lineTo(29, 20);
      c.restore();

      // Tà áo choàng đỏ thẫm bay cuộn phía sau vai trái
      const capeGrad = c.createLinearGradient(4, 52, 86, 96);
      capeGrad.addColorStop(0, '#be1e3d');
      capeGrad.addColorStop(0.5, '#7f1128');
      capeGrad.addColorStop(1, '#3b0714');
      c.fillStyle = capeGrad;
      c.beginPath();
      c.moveTo(0, 82);
      c.quadraticCurveTo(8, 52, 26, 48);
      c.lineTo(74, 48);
      c.quadraticCurveTo(92, 58, 96, 96);
      c.lineTo(0, 96);
      c.closePath();
      c.fill();

      // Cổ áo đứng cao hai bên mặt nhọn vút đặc trưng, viền kim loại bạc sáng
      const collarGrad = c.createLinearGradient(16, 38, 84, 74);
      collarGrad.addColorStop(0, '#9f1239');
      collarGrad.addColorStop(0.5, '#590d22');
      collarGrad.addColorStop(1, '#881337');
      c.fillStyle = collarGrad;
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(18, 42);
      c.quadraticCurveTo(28, 60, 42, 69);
      c.lineTo(50, 74);
      c.lineTo(58, 69);
      c.quadraticCurveTo(72, 60, 84, 42);
      c.quadraticCurveTo(76, 66, 64, 78);
      c.lineTo(36, 78);
      c.quadraticCurveTo(24, 66, 18, 42);
      c.closePath();
      c.fill();
      c.stroke();

      // Bodysuit xanh sapphire ánh kim ôm ngực
      const suitGrad = c.createLinearGradient(32, 66, 66, 96);
      suitGrad.addColorStop(0, '#0f2554');
      suitGrad.addColorStop(0.45, '#2563eb');
      suitGrad.addColorStop(0.85, '#0b1938');
      c.fillStyle = suitGrad;
      c.beginPath();
      c.moveTo(26, 96);
      c.quadraticCurveTo(31, 68, 50, 66);
      c.quadraticCurveTo(69, 68, 74, 96);
      c.closePath();
      c.fill();

      // Tay áo đỏ rượu ở hai bên vai
      c.fillStyle = '#7c1a32';
      c.beginPath();
      c.ellipse(24, 86, 12, 16, -0.3, 0, Math.PI * 2);
      c.ellipse(76, 86, 12, 16, 0.3, 0, Math.PI * 2);
      c.fill();

      // Hai đinh/chấu bạc sắc nhọn ở ve cổ áo trước ngực
      c.fillStyle = '#cbd5e1';
      c.strokeStyle = '#334155';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(39, 65); c.lineTo(44, 79); c.lineTo(46, 69); c.closePath();
      c.moveTo(61, 65); c.lineTo(56, 79); c.lineTo(54, 69); c.closePath();
      c.moveTo(50, 68); c.lineTo(50, 82); c.lineTo(46.5, 73); c.lineTo(53.5, 73); c.closePath();
      c.fill();
      c.stroke();

      // Cổ thon và khuôn mặt góc cạnh sắc sảo, da trắng lạnh
      c.fillStyle = '#b9afc6';
      c.fillRect(43, 55, 14, 15);

      const faceGrad = c.createLinearGradient(35, 24, 66, 60);
      faceGrad.addColorStop(0, '#cfc3da');
      faceGrad.addColorStop(0.55, '#ece4f2');
      faceGrad.addColorStop(1, '#c3b8d4');
      c.fillStyle = faceGrad;
      c.beginPath();
      c.moveTo(36, 36);
      c.quadraticCurveTo(35, 50, 42, 57);
      c.lineTo(50, 62);
      c.lineTo(58, 57);
      c.quadraticCurveTo(65, 50, 64, 36);
      c.quadraticCurveTo(63, 21, 50, 21);
      c.quadraticCurveTo(37, 21, 36, 36);
      c.closePath();
      c.fill();

      // Mái tóc xanh đen chẻ nhọn chữ M ôm sát thái dương
      c.fillStyle = '#0d1024';
      c.beginPath();
      c.moveTo(34, 42);
      c.quadraticCurveTo(33, 20, 50, 17);
      c.quadraticCurveTo(67, 20, 66, 42);
      c.lineTo(62, 34);
      c.quadraticCurveTo(58, 25, 52, 30);
      c.lineTo(50, 34);
      c.lineTo(48, 30);
      c.quadraticCurveTo(42, 25, 38, 34);
      c.closePath();
      c.fill();

      // Ánh sáng xanh lạnh trên đỉnh mái tóc
      c.strokeStyle = 'rgba(147, 197, 253, 0.45)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(39, 23); c.quadraticCurveTo(50, 18, 61, 24);
      c.stroke();

      // Lông mày sắc & đôi kính mắt đỏ đặc trưng gọng bạc nhọn
      c.strokeStyle = '#0f172a';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(38.5, 37.5); c.lineTo(47, 40);
      c.moveTo(53, 40); c.lineTo(61.5, 37.5);
      c.stroke();

      // Gọng kính bạc sắc cạnh + cầu mũi mảnh
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(47, 43); c.lineTo(53, 43);
      c.stroke();

      // Mắt kính đỏ ruby rực sáng
      c.save();
      c.shadowColor = '#f43f5e';
      c.shadowBlur = 7;
      const lensGradL = c.createLinearGradient(37, 40, 48, 48);
      lensGradL.addColorStop(0, '#fb7185');
      lensGradL.addColorStop(0.55, '#e11d48');
      lensGradL.addColorStop(1, '#7f1d1d');
      c.fillStyle = lensGradL;
      c.beginPath();
      c.moveTo(36.5, 40.5);
      c.lineTo(47.2, 42);
      c.lineTo(45.5, 47.2);
      c.quadraticCurveTo(40, 47.8, 37.8, 44.5);
      c.closePath();
      c.fill();
      c.stroke();

      const lensGradR = c.createLinearGradient(52, 40, 63, 48);
      lensGradR.addColorStop(0, '#fb7185');
      lensGradR.addColorStop(0.55, '#e11d48');
      lensGradR.addColorStop(1, '#7f1d1d');
      c.fillStyle = lensGradR;
      c.beginPath();
      c.moveTo(63.5, 40.5);
      c.lineTo(52.8, 42);
      c.lineTo(54.5, 47.2);
      c.quadraticCurveTo(60, 47.8, 62.2, 44.5);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();

      // Điểm phản quang trắng trên tròng kính
      c.fillStyle = '#fff1f2';
      c.beginPath();
      c.ellipse(40.5, 42.6, 1.8, 0.9, -0.3, 0, Math.PI * 2);
      c.ellipse(57.2, 42.6, 1.8, 0.9, 0.3, 0, Math.PI * 2);
      c.fill();

      // Sống mũi & đôi môi đỏ thẫm lạnh lùng
      c.strokeStyle = 'rgba(100, 90, 120, 0.5)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(50, 44); c.lineTo(49, 49.5); c.lineTo(51, 50);
      c.stroke();

      c.fillStyle = '#9f1239';
      c.beginPath();
      c.moveTo(45, 54.2);
      c.quadraticCurveTo(50, 52.8, 55, 54.2);
      c.quadraticCurveTo(50, 57, 45, 54.2);
      c.closePath();
      c.fill();

      // Chếch nỏ cổ tay góc dưới trái hướng lên kèm tia xanh băng
      c.save();
      c.translate(16, 80);
      c.rotate(-2.45);
      drawWristCrossbow(c, 'normal', 0.95);
      c.restore();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.scale(w / 56, h / 56);

      if (slot === 'P') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#301438');
        bg.addColorStop(0.6, '#13203d');
        bg.addColorStop(1, '#090d1a');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        drawBat(c, 12, 14, 0.72, 0.5, 'rgba(10, 12, 24, 0.78)');
        drawBat(c, 45, 16, 0.65, 1.4, 'rgba(10, 12, 24, 0.78)');

        // Kính đỏ rực sáng đặc trưng của Thợ Săn Bóng Đêm
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(24, 27); c.lineTo(32, 27);
        c.stroke();

        c.shadowColor = '#f43f5e';
        c.shadowBlur = 11;
        c.fillStyle = '#e11d48';
        c.beginPath();
        c.moveTo(8, 22); c.lineTo(25, 25.5); c.lineTo(22, 33.5); c.lineTo(10.5, 30.5); c.closePath();
        c.moveTo(48, 22); c.lineTo(31, 25.5); c.lineTo(34, 33.5); c.lineTo(45.5, 30.5); c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#fff1f2';
        c.beginPath();
        c.ellipse(15, 26, 2.6, 1.1, -0.2, 0, Math.PI * 2);
        c.ellipse(39, 26, 2.6, 1.1, 0.2, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;

        // Nụ cười mờ & đường viền hàm
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(15, 42); c.quadraticCurveTo(28, 37, 41, 42);
        c.stroke();
      } else if (slot === 'Q') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#0d1936');
        bg.addColorStop(0.55, '#30164a');
        bg.addColorStop(1, '#120821');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vệt nhào lộn tím - xanh băng
        c.shadowColor = '#a855f7';
        c.shadowBlur = 10;
        c.strokeStyle = '#c084fc';
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(28, 36, 18, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
        c.strokeStyle = '#7dd3fc';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(28, 38, 13, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();
        c.shadowBlur = 0;

        // Mũi nỏ cường hóa bắn lên
        c.save();
        c.translate(22, 32);
        c.rotate(-0.62);
        drawWristCrossbow(c, 'q', 1.15);
        c.restore();
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#283d66');
        bg.addColorStop(0.65, '#131d36');
        bg.addColorStop(1, '#090c1a');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Ba vòng cộng dồn bạc - xanh băng - đỏ
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 2.8;
        c.beginPath(); c.arc(28, 28, 19, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#7dd3fc';
        c.lineWidth = 2.4;
        c.beginPath(); c.arc(28, 28, 13, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#f43f5e';
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 10;
        c.lineWidth = 2.8;
        c.beginPath(); c.arc(28, 28, 7, 0, Math.PI * 2); c.stroke();

        // Đầu tên bạc chói sáng giữa tâm
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.moveTo(28, 10); c.lineTo(33, 28); c.lineTo(28, 46); c.lineTo(23, 28);
        c.closePath();
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'E') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#1e1024');
        bg.addColorStop(0.65, '#471020');
        bg.addColorStop(1, '#261e2e');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Trụ tường đá gothic phía bên phải
        c.fillStyle = '#475569';
        c.strokeStyle = '#1e293b';
        c.lineWidth = 1.4;
        c.fillRect(38, 8, 12, 40);
        c.strokeRect(38, 8, 12, 40);
        // Tia vỡ va chạm màu vàng - đỏ
        c.strokeStyle = '#fde047';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(38, 28); c.lineTo(30, 17);
        c.moveTo(38, 28); c.lineTo(28, 39);
        c.moveTo(38, 28); c.lineTo(44, 21);
        c.stroke();

        // Mũi tên nặng đỏ bạc ghim thẳng vào tường
        c.save();
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 10;
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 4;
        c.beginPath(); c.moveTo(6, 28); c.lineTo(30, 28); c.stroke();
        c.fillStyle = '#f43f5e';
        c.beginPath(); c.moveTo(39, 28); c.lineTo(25, 19); c.lineTo(28, 28); c.lineTo(25, 37); c.closePath(); c.fill();
        c.restore();
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#881337');
        bg.addColorStop(0.5, '#3b0764');
        bg.addColorStop(1, '#090b1a');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        drawBat(c, 14, 15, 0.72, 0.6, '#0b0e1e');
        drawBat(c, 42, 13, 0.66, 2.0, '#0b0e1e');
        drawBat(c, 12, 42, 0.56, 1.4, '#0b0e1e');

        // Đại nỏ khổng lồ bùng sáng đỏ thẫm
        c.save();
        c.translate(28, 29);
        c.rotate(-0.68);
        drawGreatCrossbow(c, true, 1.05);
        c.restore();
      }

      c.restore();
    },
    draw(c, ch, api) {
      const isStealthed = ch.vayneStealthTimer > 0;
      if (isStealthed && api.getPlayer() && ch.team !== api.getPlayer().team) return;

      const now = performance.now();
      const t = now * 0.001;

      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)';
      c.beginPath();
      c.ellipse(0, 6.5, 19.5 * shScale, 9.5 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      if (isStealthed) c.globalAlpha = 0.42 + Math.sin(now * 0.015) * 0.08;

      // Vòng năng lượng & dơi đêm khi bật Giờ Khắc Cuối Cùng (R)
      if (ch.vayneRTimer > 0) {
        const rt = now * 0.012;
        c.save();
        c.strokeStyle = 'rgba(192, 132, 252, 0.85)';
        c.lineWidth = 2.6;
        c.shadowColor = '#a855f7';
        c.shadowBlur = 12;
        c.beginPath();
        c.ellipse(0, 2, 32, 14, 0, rt, rt + Math.PI * 1.3);
        c.stroke();

        c.strokeStyle = 'rgba(244, 63, 94, 0.88)';
        c.lineWidth = 2.1;
        c.beginPath();
        c.ellipse(0, -14 - ch.airborneZ, 28, 11.5, 0, -rt * 1.2, -rt * 1.2 + Math.PI * 1.2);
        c.stroke();
        c.shadowBlur = 0;

        for (let i = 0; i < 3; i++) {
          const ang = t * 2.8 + i * ((Math.PI * 2) / 3);
          const bx = Math.cos(ang) * 29;
          const by = -22 - ch.airborneZ + Math.sin(ang) * 10;
          drawBat(c, bx, by, 0.52, t * 14 + i * 2, '#1f1030');
        }
        c.restore();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.2;
      const stride = Math.sin(ch.walkCycle) * 7.2;
      const wave = Math.sin(now * 0.0095) * 4.5;
      const flash = ch.hurtFlash > 0;
      const rActive = ch.vayneRTimer > 0;
      const xbowMode = ch.vayneQEmpowered > 0 ? 'q' : (rActive ? 'r' : 'normal');

      c.scale(flip * sc, sc);

      if (ch.vayneQDash) {
        const p = clamp(ch.vayneQDash.t / ch.vayneQDash.dur, 0, 1);
        c.translate(0, -Math.sin(p * Math.PI) * 10);
        c.rotate(p * Math.PI * 2 * 0.35);
      }

      // 1. ÁO CHOÀNG ĐỎ THẪM BAY DÀI CUỘN LƯỢN KIỂU SPLASH ART
      c.save();
      const capeGrad = c.createLinearGradient(-44, -36 + bob, -4, 0);
      capeGrad.addColorStop(0, '#4c0b1b');
      capeGrad.addColorStop(0.55, '#a81c38');
      capeGrad.addColorStop(1, '#5e0e21');
      c.fillStyle = flash ? '#ffffff' : capeGrad;
      c.beginPath();
      c.moveTo(-4, -37 + bob);
      c.bezierCurveTo(-24, -40 + wave * 0.4, -38, -28 + wave * 0.9, -46, -15 + wave * 1.15);
      c.quadraticCurveTo(-34, -20 + wave * 0.7, -30, -13 + wave * 0.85);
      c.quadraticCurveTo(-37, -7 + wave * 0.9, -29, -2 + wave * 0.8);
      c.quadraticCurveTo(-18, -10 + wave * 0.4, -7, -18 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1.15;
        c.beginPath();
        c.moveTo(-5, -36 + bob);
        c.bezierCurveTo(-23, -39 + wave * 0.4, -37, -27 + wave * 0.9, -45, -15 + wave * 1.15);
        c.stroke();
      }
      c.restore();

      // 2. ĐẠI NỎ BẠC GOTHIC ĐEO CHÉO SAU LƯNG (phóng to & bùng sáng đỏ tím khi bật R)
      c.save();
      c.translate(-4, -27 + bob);
      c.rotate(rActive ? -0.62 : -0.78);
      drawGreatCrossbow(c, rActive, rActive ? 1.05 : 0.78);
      c.restore();

      // 3. TÓC ĐUÔI NGỰA CAO CHIA NGẤN ĐẶC TRƯNG
      c.save();
      c.fillStyle = flash ? '#ffffff' : '#12152e';
      c.strokeStyle = flash ? '#ffffff' : '#6b7db8';
      c.lineWidth = 0.85;
      // 3 ngấn phồng uốn ngược sau gáy
      c.beginPath();
      c.ellipse(-4, -49 + bob, 4.8, 3.6, -0.45, 0, Math.PI * 2);
      c.fill(); if (!flash) c.stroke();
      c.beginPath();
      c.ellipse(-11.5, -52 + bob + wave * 0.15, 5.2, 3.6, -0.1, 0, Math.PI * 2);
      c.fill(); if (!flash) c.stroke();
      c.beginPath();
      c.ellipse(-19, -49.5 + bob + wave * 0.35, 4.6, 3.1, 0.35, 0, Math.PI * 2);
      c.fill(); if (!flash) c.stroke();
      // Đuôi tóc nhọn phất theo gió
      c.beginPath();
      c.moveTo(-21, -50.5 + bob + wave * 0.35);
      c.quadraticCurveTo(-28, -46 + wave * 0.5, -29.5, -39 + wave * 0.7);
      c.quadraticCurveTo(-24, -44 + wave * 0.45, -19.5, -47 + bob + wave * 0.35);
      c.closePath();
      c.fill();
      c.restore();

      // 4. ĐÔI CHÂN (BODYSUIT XANH SAPPHIRE + BỐT GIÁP TÍM THAN GÓT NHỌN)
      // Chân sau
      c.fillStyle = flash ? '#ffffff' : '#0f2554';
      c.beginPath();
      c.ellipse(-5.5 - stride * 0.45, -10, 4.8, 7.8, 0.25, 0, Math.PI * 2);
      c.fill();
      // Bốt giáp tím than chân sau
      c.fillStyle = flash ? '#ffffff' : '#251a30';
      c.beginPath();
      c.moveTo(-10 - stride * 0.45, -8);
      c.lineTo(-3 - stride * 0.45, -7);
      c.lineTo(-4.5 - stride * 0.45, 3);
      c.lineTo(-10.5 - stride * 0.45, 4.5);
      c.closePath();
      c.fill();
      if (!flash) {
        // Gót nhọn & viền bạc
        c.fillStyle = '#94a3b8';
        c.fillRect(-10.5 - stride * 0.45, 2.2, 2.2, 4.2);
        c.fillRect(-5.8 - stride * 0.45, 3.2, 5.2, 2.2);
      }

      // Chân trước
      c.fillStyle = flash ? '#ffffff' : '#183d82';
      c.beginPath();
      c.ellipse(5.5 + stride * 0.45, -10, 5, 8, -0.22, 0, Math.PI * 2);
      c.fill();
      // Bốt giáp tím than gót nhọn + ốp gối chạm khắc
      c.fillStyle = flash ? '#ffffff' : '#2e203d';
      c.strokeStyle = flash ? '#ffffff' : '#94a3b8';
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(2 + stride * 0.45, -9);
      c.lineTo(10.5 + stride * 0.45, -7.5);
      c.lineTo(9 + stride * 0.45, 3.5);
      c.lineTo(3 + stride * 0.45, 3.5);
      c.closePath();
      c.fill();
      if (!flash) {
        c.stroke();
        // Ốp gối nhọn kim loại
        c.fillStyle = '#534366';
        c.beginPath();
        c.moveTo(6.5 + stride * 0.45, -11.5);
        c.lineTo(10 + stride * 0.45, -7);
        c.lineTo(6.5 + stride * 0.45, -3.5);
        c.lineTo(3.5 + stride * 0.45, -7);
        c.closePath();
        c.fill();
        // Gót nhọn & mũi giày
        c.fillStyle = '#cbd5e1';
        c.fillRect(3.2 + stride * 0.45, 2.5, 2.2, 4.2);
        c.beginPath();
        c.moveTo(8 + stride * 0.45, 3.2);
        c.lineTo(13.5 + stride * 0.45, 5.2);
        c.lineTo(7 + stride * 0.45, 5.4);
        c.closePath();
        c.fill();
      }

      // 5. THÂN ÁO BODYSUIT XANH SAPPHIRE + CỔ ÁO ĐỎ VIỀN BẠC NHỌN
      // Cánh tay sau vươn ra giữ thăng bằng
      c.strokeStyle = flash ? '#ffffff' : '#7c1a32';
      c.lineWidth = 4.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-7, -30 + bob);
      c.lineTo(-14, -22 + bob);
      c.stroke();
      c.fillStyle = flash ? '#ffffff' : '#352842';
      c.beginPath();
      c.arc(-14.5, -21.5 + bob, 3, 0, Math.PI * 2);
      c.fill();

      // Thân bodysuit xanh sapphire ánh kim
      const torsoGrad = c.createLinearGradient(-8, -34 + bob, 9, -12 + bob);
      torsoGrad.addColorStop(0, '#0f2554');
      torsoGrad.addColorStop(0.5, '#2563eb');
      torsoGrad.addColorStop(1, '#0b1938');
      c.fillStyle = flash ? '#ffffff' : torsoGrad;
      c.beginPath();
      c.moveTo(-8.5, -33 + bob);
      c.lineTo(8.5, -33 + bob);
      c.lineTo(6.5, -14 + bob);
      c.lineTo(-6.5, -14 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Thắt lưng da tím than & bao tên bạc bên hông
        c.fillStyle = '#251a2e';
        c.fillRect(-7.2, -18.5 + bob, 14.4, 3.6);
        c.fillStyle = '#cbd5e1';
        c.fillRect(-2.5, -18.8 + bob, 5, 4.2);

        // Chấu bạc nhỏ treo trước ngực
        c.fillStyle = '#e2e8f0';
        c.beginPath();
        c.moveTo(-1, -30 + bob); c.lineTo(3, -30 + bob); c.lineTo(1, -23.5 + bob);
        c.closePath();
        c.fill();

        // Cổ áo đứng đỏ thẫm nhọn hai bên vai viền bạc
        c.fillStyle = '#9f1239';
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(-11.5, -40 + bob);
        c.lineTo(-4, -32 + bob);
        c.lineTo(4, -32 + bob);
        c.lineTo(10.5, -39 + bob);
        c.lineTo(8.5, -30.5 + bob);
        c.lineTo(-9, -30.5 + bob);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // 6. ĐẦU, TÓC MÁI SẮC & KÍNH ĐỎ THỢ SĂN
      c.fillStyle = flash ? '#ffffff' : '#e6dced';
      c.beginPath();
      c.ellipse(1.5, -41.5 + bob, 6.8, 7.6, 0, 0, Math.PI * 2);
      c.fill();

      // Mái tóc xanh đen ôm trán nhọn
      c.fillStyle = flash ? '#ffffff' : '#0f1329';
      c.beginPath();
      c.moveTo(-5.8, -42 + bob);
      c.quadraticCurveTo(-6, -50.2 + bob, 1.8, -50.2 + bob);
      c.quadraticCurveTo(8.2, -49.5 + bob, 7.8, -42 + bob);
      c.lineTo(5.6, -44.2 + bob);
      c.quadraticCurveTo(2.5, -47 + bob, -3.5, -43.5 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Kính mắt đỏ nhọn gọng bạc sáng rực
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(0.2, -41.5 + bob); c.lineTo(8.8, -42 + bob);
        c.stroke();

        c.fillStyle = '#f43f5e';
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 6;
        c.beginPath();
        c.moveTo(0, -43.2 + bob); c.lineTo(4.2, -42.2 + bob); c.lineTo(3.2, -39.8 + bob); c.lineTo(0.2, -40.5 + bob); c.closePath();
        c.moveTo(5.2, -42.2 + bob); c.lineTo(9.2, -43.2 + bob); c.lineTo(8.8, -40.2 + bob); c.lineTo(5.8, -39.8 + bob); c.closePath();
        c.fill();
        c.shadowBlur = 0;
      }

      // 7. CÁNH TAY TRƯỚC ĐỎ RƯỢU, GIÁP GĂNG TAY GAI & NỎ CỔ TAY
      const kick = ch.aaAnim > 0 ? -Math.sin((ch.aaAnim / 0.22) * Math.PI) * 0.28 : 0;
      c.strokeStyle = flash ? '#ffffff' : '#851b36';
      c.lineWidth = 4.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(5, -29 + bob);
      c.lineTo(10, -23.5 + bob);
      c.stroke();

      c.save();
      c.translate(10.5, -23.5 + bob);
      c.rotate(kick);
      // Găng tay giáp tím xám
      c.fillStyle = flash ? '#ffffff' : '#352842';
      c.beginPath();
      c.roundRect(-2.5, -3.2, 6, 6.4, 2);
      c.fill();
      if (!flash) {
        c.translate(3, 0);
        drawWristCrossbow(c, xbowMode, 0.95);
      }
      c.restore();

      c.restore();
    },
    championRings: [
      {
        order: 170,
        draw(c, ch, opp, api) {
          if (ch.silverStacks > 0 && ch.silverTimer > 0 && ch.silverOwner) {
            const t = performance.now() * 0.009;
            c.strokeStyle = 'rgba(226, 232, 240, 0.9)';
            c.lineWidth = 2.4;
            c.beginPath();
            c.ellipse(0, 5, 31, 15, 0, t, t + Math.PI * 1.65);
            c.stroke();
            if (ch.silverStacks >= 2) {
              c.strokeStyle = 'rgba(244, 63, 94, 0.95)';
              c.lineWidth = 2.8;
              c.beginPath();
              c.ellipse(0, 5, 35, 17, 0, -t * 1.2, -t * 1.2 + Math.PI * 1.7);
              c.stroke();
            }
          }
        }
      }
    ],
    drawMinionMarks(c, m, api) {
      if (m.silverStacks > 0 && m.silverTimer > 0 && m.silverOwner) {
        c.strokeStyle = m.silverStacks >= 2 ? 'rgba(244, 63, 94, 0.92)' : 'rgba(226, 232, 240, 0.85)';
        c.lineWidth = m.silverStacks >= 2 ? 2.4 : 1.8;
        c.beginPath();
        c.ellipse(0, 3, 17, 8.5, 0, 0, Math.PI * 2);
        c.stroke();
        if (m.silverStacks >= 2) {
          c.strokeStyle = 'rgba(253, 224, 71, 0.92)';
          c.lineWidth = 1.6;
          c.beginPath();
          c.ellipse(0, 3, 21, 10.5, 0, 0, Math.PI * 2);
          c.stroke();
        }
      }
    },
    projectiles: {
      vayneAuto(ctx, p, api) {
        ctx.save();
        ctx.rotate(p.spin);
        const col = p.qEmp ? '#c084fc' : '#7dd3fc';
        ctx.shadowColor = col;
        ctx.shadowBlur = p.qEmp ? 14 : 10;
        ctx.strokeStyle = p.qEmp ? '#f3e8ff' : '#e0f2fe';
        ctx.lineWidth = p.qEmp ? 4 : 3.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, 0);
        ctx.lineTo(10, 0);
        ctx.stroke();

        // Đầu mũi tên ngạnh sắc ánh xanh băng (hoặc tím khi Q)
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(5, -4.2);
        ctx.lineTo(7.5, 0);
        ctx.lineTo(5, 4.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
      vayneE(ctx, p, api) {
        ctx.save();
        ctx.rotate(p.spin);
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-19, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();

        // Đầu đại tiễn thép đỏ bạc
        ctx.fillStyle = '#fff1f2';
        ctx.beginPath();
        ctx.moveTo(19, 0);
        ctx.lineTo(6, -6);
        ctx.lineTo(9, 0);
        ctx.lineTo(6, 6);
        ctx.closePath();
        ctx.fill();

        // Vòng xoáy khí xanh băng mỏng quanh mũi tên nặng
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 9, -0.9, 0.9);
        ctx.stroke();
        ctx.restore();
      }
    },
    slashFx: {
      vayneSilverPop(ctx, s, a, api) {
        ctx.save();
        const rad = 14 + (1 - a) * 34;
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 6 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(224, 242, 254, ${a})`;
        ctx.shadowColor = '#7dd3fc';
        ctx.lineWidth = 3 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad * 0.65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      },
      vayneWallSlam(ctx, s, a, api) {
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 8 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 20 + (1 - a) * 38, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`;
        ctx.lineWidth = 3.5;
        for (let k = 0; k < 5; k++) {
          const ang = (k * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.moveTo(s.x + Math.cos(ang) * 8, s.y + Math.sin(ang) * 8);
          ctx.lineTo(s.x + Math.cos(ang) * 36, s.y + Math.sin(ang) * 36);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.vayneStealthTimer > 0) return { priority: 140, text: `TÀNG HÌNH (${ch.vayneStealthTimer.toFixed(1)}s)`, color: '#c084fc' };
      if (ch.vayneRTimer > 0) return { priority: 200, text: `GIỜ KHẮC (${ch.vayneRTimer.toFixed(1)}s)`, color: '#f43f5e' };
      return null;
    },
    sfx: {
      vayneAuto() { this.whoosh(3000, 1200, 0.08, 0.14, 3.4); this.tone('triangle', 1200, 620, 0.07, 0.11); },
      vayneTumble() { this.whoosh(1600, 520, 0.14, 0.22, 2.8); this.tone('sine', 420, 880, 0.10, 0.12); },
      vayneSilverProc() { this.tone('sine', 1240, 2180, 0.16, 0.22); this.tone('triangle', 680, 320, 0.14, 0.16); this.whoosh(2800, 760, 0.18, 0.24, 3.0); },
      vayneCondemn() { this.tone('sawtooth', 420, 160, 0.16, 0.20); this.whoosh(2400, 640, 0.18, 0.26, 2.4); },
      vayneWallStun() { this.tone('sawtooth', 240, 58, 0.28, 0.30); this.tone('sine', 1320, 420, 0.18, 0.18); this.whoosh(1800, 220, 0.24, 0.28, 1.5); },
      vayneUlt() { this.tone('sawtooth', 180, 460, 0.42, 0.20); this.tone('sine', 520, 1080, 0.38, 0.18); this.whoosh(900, 2400, 0.44, 0.28, 2.2); }
    }
  });
})();