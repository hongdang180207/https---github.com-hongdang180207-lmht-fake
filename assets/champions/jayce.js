(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Vẽ tia sét zíc-zắc có dao động mượt theo thời gian t
   */
  function drawElectricArc(c, x1, y1, x2, y2, seed, amp, color, width) {
    const segs = 4;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    c.save();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const jitter = Math.sin(seed * 7.3 + i * 11.7) * Math.cos(seed * 3.1 + i * 5.3) * amp;
      c.lineTo(x1 + dx * f + nx * jitter, y1 + dy * f + ny * jitter);
    }
    c.lineTo(x2, y2);
    c.stroke();
    c.restore();
  }

  /**
   * Vẽ huy hiệu / khớp bánh răng Piltover (dùng trên ngực, chân dung, đầu búa, pháo & icon)
   */
  function drawGearEmblem(c, x, y, r, teeth, ringCol, rimCol, coreCol) {
    c.save();
    c.translate(x, y);

    // Viền kim loại đồng ngoài cùng
    c.fillStyle = rimCol;
    c.beginPath();
    c.arc(0, 0, r * 1.12, 0, Math.PI * 2);
    c.fill();

    // Vành bánh răng trắng bạc / kem vàng
    const innerR = r * 0.72;
    const outerR = r * 1.02;
    const step = (Math.PI * 2) / teeth;
    c.fillStyle = ringCol;
    c.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      const a1 = a - step * 0.24;
      const a2 = a - step * 0.14;
      const a3 = a + step * 0.14;
      const a4 = a + step * 0.24;
      if (i === 0) c.moveTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
      else c.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
      c.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      c.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      c.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
    }
    c.closePath();
    c.fill();

    // Lõi tròn bên trong
    c.fillStyle = '#2d1c19';
    c.beginPath();
    c.arc(0, 0, r * 0.56, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = coreCol;
    c.beginPath();
    c.arc(0, 0, r * 0.43, 0, Math.PI * 2);
    c.fill();

    // Điểm phản sáng kim loại
    c.fillStyle = 'rgba(255, 255, 255, 0.45)';
    c.beginPath();
    c.arc(-r * 0.13, -r * 0.13, r * 0.14, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  /**
   * Vẽ đầu Búa Thủy Ngân hai chấu đặc trưng của Jayce (hướng chấu năng lượng sang +X)
   * Gốc tọa độ (0, 0) tại tâm khớp nối ngay sau bánh răng đầu búa.
   */
  function drawMercuryHammerHead(c, mode, t, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const isW = mode === 'w';
    const isProc = mode === 'proc';
    const arcCol = isW ? '#fde047' : (isProc ? '#fef08a' : '#7dd3fc');
    const glowCol = isW ? '#facc15' : (isProc ? '#fde047' : '#38bdf8');
    const coreFill = isW ? '#fffbeb' : '#e0f2fe';

    // Luồng năng lượng lõi sét ở giữa hai ngàm mở
    c.save();
    c.shadowColor = glowCol;
    c.shadowBlur = isW || isProc ? 20 : 14;
    const orbGrad = c.createRadialGradient(13.5, 0, 1, 13.5, 0, isW ? 11 : 8.5);
    orbGrad.addColorStop(0, '#ffffff');
    orbGrad.addColorStop(0.45, coreFill);
    orbGrad.addColorStop(0.75, glowCol);
    orbGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    c.fillStyle = orbGrad;
    c.beginPath();
    c.ellipse(13.5, 0, isW ? 10 : 8, isW ? 9.5 : 7.5, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Hai điện cực / ngòi phóng sét xanh lam nhô ra giữa ngàm
    c.fillStyle = isW ? '#fbbf24' : '#3b82f6';
    c.strokeStyle = '#1e293b';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(6, -5.5); c.lineTo(17.5, -3.8); c.lineTo(6, -2.5);
    c.moveTo(6, 5.5); c.lineTo(17.5, 3.8); c.lineTo(6, 2.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Ngàm trên vát nhọn kiểu Piltover (màu kem vàng, viền đồng, khe đỏ thẫm)
    const upperGrad = c.createLinearGradient(0, -16, 16, -4);
    upperGrad.addColorStop(0, '#ede0c4');
    upperGrad.addColorStop(0.55, '#b8945e');
    upperGrad.addColorStop(1, '#5e4527');
    c.fillStyle = upperGrad;
    c.strokeStyle = '#291d14';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(-2, -4.5);
    c.lineTo(2, -13.5);
    c.lineTo(11.5, -17);
    c.lineTo(9.5, -11);
    c.lineTo(14.5, -9.5);
    c.lineTo(9.5, -5.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Sọc đỏ thẫm âm bản trên ngàm trên
    c.fillStyle = '#991b22';
    c.beginPath();
    c.moveTo(3, -12.2);
    c.lineTo(9.5, -14.8);
    c.lineTo(8.5, -11.5);
    c.lineTo(2.5, -9.5);
    c.closePath();
    c.fill();

    // Ngàm dưới hai khối bậc vuông chẻ đôi đặc trưng (nhìn rõ trong ảnh)
    const lowerGrad = c.createLinearGradient(-2, 4, 15, 18);
    lowerGrad.addColorStop(0, '#decba3');
    lowerGrad.addColorStop(0.5, '#a88149');
    lowerGrad.addColorStop(1, '#4a351e');
    c.fillStyle = lowerGrad;
    c.strokeStyle = '#291d14';
    c.lineWidth = 0.9;
    // Khối ngoài phía trước
    c.beginPath();
    c.moveTo(2, 5.5);
    c.lineTo(14.5, 8.2);
    c.lineTo(12, 16.5);
    c.lineTo(6.5, 15.8);
    c.lineTo(5.8, 11.2);
    c.lineTo(2, 10.6);
    c.closePath();
    c.fill();
    c.stroke();
    // Khối bậc sau
    c.beginPath();
    c.moveTo(-2.5, 4.8);
    c.lineTo(4.2, 7.2);
    c.lineTo(3.2, 16.2);
    c.lineTo(-2.8, 14.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Khe rãnh đỏ thẫm bên hông ngàm dưới
    c.fillStyle = '#8a1c22';
    c.fillRect(0.2, 8.2, 2.2, 5.4);
    c.fillRect(7.4, 9.6, 2.6, 5.2);

    // Khớp cổ đồng tròn + bánh răng xám trắng lớn ở cạnh đầu búa
    c.fillStyle = '#473624';
    c.beginPath();
    c.roundRect(-5, -6, 11.5, 12, 3);
    c.fill();
    drawGearEmblem(c, 0.2, 0, 5.8, 8, '#dce5f2', '#9b7b48', '#5c4125');

    // Tia sét phóng quanh đầu ngàm
    c.save();
    c.shadowColor = glowCol;
    c.shadowBlur = 8;
    drawElectricArc(c, 12, -8, 17, 7.5, t * 9, 3.2, '#ffffff', 1.4);
    drawElectricArc(c, 9, -6, 19, -2, t * 11 + 1.4, 2.8, arcCol, 1.3);
    drawElectricArc(c, 9, 6, 18.5, 2.5, t * 10 + 3.1, 2.8, arcCol, 1.3);
    c.restore();

    c.restore();
  }

  /**
   * Vẽ Pháo Thủy Ngân cùng bảng màu kem vàng - đồng - đỏ & hồ quang xanh trắng
   * Gốc tọa độ (0, 0) tại tay cầm chính; nòng súng hướng +X.
   */
  function drawMercuryCannonBody(c, mode, t, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const isW = mode === 'w';
    const isProc = mode === 'proc';
    const glowCol = isW ? '#facc15' : (isProc ? '#fde047' : '#38bdf8');
    const arcCol = isW ? '#fef08a' : '#7dd3fc';

    // Báng súng kim loại tối phía sau
    c.fillStyle = '#332826';
    c.strokeStyle = '#1f1614';
    c.lineWidth = 0.9;
    c.beginPath();
    c.roundRect(-16, -3.5, 15, 7, 2);
    c.fill();
    c.stroke();

    // Khung thân pháo bằng kem vàng & đồng
    const bodyGrad = c.createLinearGradient(-4, -8, 22, 8);
    bodyGrad.addColorStop(0, '#eee2c8');
    bodyGrad.addColorStop(0.55, '#b69058');
    bodyGrad.addColorStop(1, '#584125');
    c.fillStyle = bodyGrad;
    c.beginPath();
    c.moveTo(-4, -6.5);
    c.lineTo(14, -7.8);
    c.lineTo(25, -4.5);
    c.lineTo(25, -1.8);
    c.lineTo(12, -1.8);
    c.lineTo(12, 1.8);
    c.lineTo(25, 1.8);
    c.lineTo(25, 4.8);
    c.lineTo(14, 7.6);
    c.lineTo(-4, 6.2);
    c.closePath();
    c.fill();
    c.stroke();

    // Dải đỏ thẫm nhấn ở trên/dưới thân pháo
    c.fillStyle = '#991b22';
    c.fillRect(0, -5.6, 13, 2.2);
    c.fillRect(0, 3.4, 13, 2.2);

    // Bánh răng bạc nhỏ trên thân pháo
    drawGearEmblem(c, 3.5, 0, 4.4, 7, '#dce5f2', '#997744', '#8f1d24');

    // Lõi điện năng chạy dọc khe nòng đôi
    c.save();
    c.shadowColor = glowCol;
    c.shadowBlur = isW || isProc ? 16 : 11;
    c.fillStyle = glowCol;
    c.fillRect(10, -2.1, 14.5, 4.2);
    c.fillStyle = '#ffffff';
    c.fillRect(12, -0.9, 13, 1.8);

    // Đầu tụ năng lượng phát sáng ở mũi pháo
    c.beginPath();
    c.arc(25.5, 0, isW ? 4.2 : 3.2, 0, Math.PI * 2);
    c.fill();
    drawElectricArc(c, 16, -2.8, 27, 2.8, t * 12, 2.2, arcCol, 1.15);
    c.restore();

    c.restore();
  }

  function drawJayceRing(ctx, s, a) {
    const rad = (s.radius || s.r || 72) * (1.08 - a * 0.24);
    const boosted = !!(s.boosted || s.toHammer);
    const col = boosted ? `rgba(253, 224, 71, ${a})` : `rgba(56, 189, 248, ${a})`;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.fillStyle = boosted ? `rgba(245, 158, 11, ${0.22 * a})` : `rgba(14, 165, 233, ${0.20 * a})`;
    ctx.shadowColor = boosted ? '#facc15' : '#38bdf8';
    ctx.shadowBlur = 22;
    ctx.lineWidth = (boosted ? 9.5 : 7) * a;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, rad, rad * 0.64, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vòng sét trắng xanh cắt chéo nhẹ tạo cảm giác Hextech
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.72 * a})`;
    ctx.lineWidth = 2.2 * a;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, rad * 0.84, rad * 0.54, 0, a * 2, a * 2 + Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  window.registerChampion({
    id: 'jayce',
    label: 'Jayce',
    info: { role: 'Đấu Sĩ / Xạ Thủ', res: 'NĂNG LƯỢNG', hp: 990, ad: 64, arm: 31, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 4.1, asG: 0.030, armG: 3.6, mrG: 1.7 },
    skills: {
      P: { name: 'Tụ Điện Hextech (Nội tại)', meta: 'Đổi dạng tăng +32% Tốc chạy & cường hóa đòn đánh kế tiếp', desc: 'Mỗi khi kích hoạt R chuyển đổi giữa [Pháo] và [Búa], Jayce nhận +32% Tốc chạy (1.25s) và cường hóa đòn đánh đầu: dạng Pháo phá 20% Giáp/KP; dạng Búa gây thêm ST phép.' },
      Q: { name: 'Cầu Sấm / Chỉ Thiên! (Q)', meta: 'Hồi: 7s / 7.5s | 50 NL | Nổ AoE tầm xa / Nhảy đập AoE làm chậm', desc: '[Pháo] Cầu Sấm: Bắn cầu điện nổ 95 px (bay qua Cổng E tăng tốc, tầm, bán kính 145 px & +40% ST!). [Búa] Chỉ Thiên!: Nhảy bổ vào mục tiêu đập đất 120 px gây ST vật lý & Làm Chậm 1.5s.' },
      W: { name: 'Tích Tụ / Sấm Chớp (W)', meta: 'Hồi: 8.5s / 9s | 40 NL | 3 đòn max TĐĐ / Vùng sét & hồi NL', desc: '[Pháo] Tích Tụ: Đạt 2.35+ Tốc đánh cho 3 phát bắn kế (105% SMCK). [Búa] Sấm Chớp Rền Vang: Tạo vòng sét 4s giật ST phép xung quanh mỗi 0.5s; đòn đánh Búa tự hồi Năng lượng.' },
      E: { name: 'Cổng Gia Tốc / Lôi Phạt (E)', meta: 'Hồi: 11s / 11.5s | 50 NL | Cổng +Tốc & buff Q / Quật Búa Đẩy Lùi', desc: '[Pháo] Cổng Gia Tốc: Dựng cổng 4s tăng +38% Tốc chạy khi qua và cường hóa Cầu Sấm Q! [Búa] Lôi Phạt: Quật Búa gây ST phép (tăng theo % máu tối đa) và Đẩy Lùi địch ra xa.' },
      R: { name: 'Pháo / Búa Thủy Ngân (R)', meta: 'Hồi: 4s | 0 NL | Đổi dạng Pháo (185 px) ⇄ Búa (74 px, +Giáp/KP)', desc: 'Chuyển đổi giữa Pháo Thủy Ngân (đánh xa 185 px) và Búa Thủy Ngân (cận chiến 74 px, cộng thêm Giáp & Kháng phép, đánh thường hồi NL). Mỗi dạng giữ hồi chiêu Q/W/E riêng biệt!' }
    },
    portraitBg: '#3e2316',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền hoàng hôn vàng cam - nâu công nghiệp Piltover như splash art
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#3a221c');
      bg.addColorStop(0.45, '#9e5d2c');
      bg.addColorStop(0.75, '#f2c16b');
      bg.addColorStop(1, '#5c311b');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Dải mây khói nâu sẫm & tháp mờ phía sau
      c.fillStyle = 'rgba(54, 30, 22, 0.55)';
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(38, 0); c.lineTo(28, 96); c.lineTo(0, 96); c.closePath();
      c.fill();
      c.fillStyle = 'rgba(72, 38, 22, 0.45)';
      c.beginPath();
      c.moveTo(72, 0); c.lineTo(96, 0); c.lineTo(96, 48); c.quadraticCurveTo(80, 24, 72, 0);
      c.fill();

      // Hào quang sét xanh trắng từ góc trên trái (ánh phản từ Búa Thủy Ngân)
      const elec = c.createRadialGradient(8, 12, 2, 12, 16, 46);
      elec.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      elec.addColorStop(0.32, 'rgba(125, 211, 252, 0.55)');
      elec.addColorStop(0.7, 'rgba(56, 189, 248, 0.16)');
      elec.addColorStop(1, 'rgba(56, 189, 248, 0)');
      c.fillStyle = elec;
      c.fillRect(0, 0, 96, 96);

      // Vai áo choàng & giáp ngực tối nâu than
      const coatGrad = c.createLinearGradient(12, 54, 90, 96);
      coatGrad.addColorStop(0, '#443638');
      coatGrad.addColorStop(0.55, '#2b2226');
      coatGrad.addColorStop(1, '#1a1417');
      c.fillStyle = coatGrad;
      c.beginPath();
      c.moveTo(4, 96);
      c.quadraticCurveTo(10, 58, 30, 54);
      c.lineTo(74, 52);
      c.quadraticCurveTo(92, 62, 96, 96);
      c.closePath();
      c.fill();

      // Cổ đứng viền đỏ thẫm & nút đồng phía ngoài lớp lông
      c.fillStyle = '#8a1c22';
      c.strokeStyle = '#c49d56';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(24, 62);
      c.quadraticCurveTo(22, 42, 34, 41);
      c.lineTo(70, 40);
      c.quadraticCurveTo(80, 42, 76, 62);
      c.lineTo(54, 72);
      c.closePath();
      c.fill();
      c.stroke();

      // Lớp cổ lông trắng kem rậm xù quanh gáy & hai bên má
      c.fillStyle = '#e8dfd1';
      c.beginPath();
      c.moveTo(25, 58);
      c.lineTo(24, 49); c.lineTo(31, 46); c.lineTo(32, 41);
      c.lineTo(42, 44); c.lineTo(59, 43); c.lineTo(66, 39);
      c.lineTo(74, 43); c.lineTo(75, 51); c.lineTo(69, 59);
      c.lineTo(56, 64); c.lineTo(36, 63);
      c.closePath();
      c.fill();
      // Đổ bóng xám ấm dưới lớp lông trắng
      c.fillStyle = '#bfb1a0';
      c.beginPath();
      c.moveTo(27, 57); c.lineTo(38, 63); c.lineTo(56, 64); c.lineTo(70, 58);
      c.lineTo(67, 52); c.lineTo(48, 56); c.lineTo(32, 52);
      c.closePath();
      c.fill();

      // Giáp vai cơ khí bên trái ảnh (kem vàng - đồng - khe đỏ)
      const paulGrad = c.createLinearGradient(0, 52, 28, 86);
      paulGrad.addColorStop(0, '#eee2c8');
      paulGrad.addColorStop(0.55, '#b8945e');
      paulGrad.addColorStop(1, '#584125');
      c.fillStyle = paulGrad;
      c.strokeStyle = '#291d14';
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(16, 70, 17, 15, -0.45, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.strokeStyle = '#8f1d24';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(16, 70, 11, -2.5, -0.5);
      c.stroke();

      // Dải áo sọc đỏ - kem phía trước ngực dưới huy hiệu bánh răng
      c.fillStyle = '#dfd4be';
      c.fillRect(38, 66, 22, 30);
      c.fillStyle = '#8c1d24';
      c.fillRect(42, 66, 4.5, 30);
      c.fillRect(51.5, 66, 4.5, 30);
      // Dây nẹp chéo hai bên ngực có đinh tán đồng
      c.strokeStyle = '#991b22';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(29, 60); c.lineTo(40, 86);
      c.moveTo(69, 60); c.lineTo(58, 86);
      c.stroke();
      c.fillStyle = '#d4b272';
      for (const [rx, ry] of [[31, 65], [35, 74], [67, 65], [63, 74]]) {
        c.beginPath(); c.arc(rx, ry, 1.5, 0, Math.PI * 2); c.fill();
      }

      // Huy hiệu bánh răng ngực đặc trưng (vành đồng, răng trắng bạc, lõi đỏ thẫm)
      drawGearEmblem(c, 49, 77, 11.5, 10, '#e5ebf2', '#b08b4f', '#991b22');

      // Cổ khỏe & khuôn mặt góc cạnh, da ấm có ánh vàng bên phải & ánh xanh nhẹ bên trái
      c.fillStyle = '#b97e61';
      c.fillRect(41, 49, 16, 13);

      const faceGrad = c.createLinearGradient(34, 24, 66, 56);
      faceGrad.addColorStop(0, '#c89b8d');
      faceGrad.addColorStop(0.55, '#e8ae8a');
      faceGrad.addColorStop(1, '#f4c694');
      c.fillStyle = faceGrad;
      c.beginPath();
      c.moveTo(35, 31);
      c.quadraticCurveTo(34, 48, 40, 54);
      c.lineTo(49, 59);
      c.lineTo(58, 54);
      c.quadraticCurveTo(64, 48, 63, 31);
      c.quadraticCurveTo(62, 18, 49, 18);
      c.quadraticCurveTo(36, 18, 35, 31);
      c.closePath();
      c.fill();

      // Đổ bóng hàm & rãnh mũi nhẹ
      c.fillStyle = 'rgba(110, 56, 44, 0.28)';
      c.beginPath();
      c.moveTo(36, 46); c.quadraticCurveTo(41, 56, 49, 59);
      c.lineTo(49, 51); c.lineTo(41, 45);
      c.closePath();
      c.fill();

      // Tóc nâu sẫm cắt ngắn gọn hai bên, vuốt ngược tạo góc trán sắc
      const hairGrad = c.createLinearGradient(34, 14, 65, 36);
      hairGrad.addColorStop(0, '#1f1411');
      hairGrad.addColorStop(0.55, '#472c21');
      hairGrad.addColorStop(1, '#261712');
      c.fillStyle = hairGrad;
      c.beginPath();
      c.moveTo(34, 35);
      c.lineTo(33, 24);
      c.quadraticCurveTo(34, 13, 50, 12);
      c.quadraticCurveTo(65, 13, 65, 25);
      c.lineTo(64, 35);
      c.lineTo(61, 28);
      c.quadraticCurveTo(54, 21, 46, 25);
      c.lineTo(38, 22);
      c.lineTo(36, 29);
      c.closePath();
      c.fill();

      // Vệt sáng vàng trên mái tóc
      c.strokeStyle = 'rgba(245, 208, 138, 0.35)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(42, 16); c.quadraticCurveTo(52, 14, 61, 20);
      c.stroke();

      // Chân mày đậm hơi nhíu tự tin & đôi mắt sắc sảo
      c.strokeStyle = '#241612';
      c.lineWidth = 2.1;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(38.5, 35.5); c.lineTo(46.2, 37.5);
      c.moveTo(52.2, 37.5); c.lineTo(59.8, 35.2);
      c.stroke();

      c.fillStyle = '#182230';
      c.beginPath();
      c.ellipse(42.6, 39.2, 2.3, 1.6, 0.08, 0, Math.PI * 2);
      c.ellipse(55.4, 39.2, 2.3, 1.6, -0.08, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e0f2fe';
      c.fillRect(42.2, 38.4, 1.2, 1.1);
      c.fillRect(55, 38.4, 1.2, 1.1);

      // Sống mũi & nụ cười nhếch mép tự tin
      c.strokeStyle = 'rgba(120, 62, 46, 0.5)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(49, 38); c.lineTo(48, 45.5); c.lineTo(50.5, 46.2);
      c.stroke();
      c.strokeStyle = '#73382c';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(44, 50.5); c.quadraticCurveTo(50, 52.5, 55.5, 49);
      c.stroke();

      // Tia sét xanh trắng lóe nhẹ ở góc trên trái chân dung
      c.save();
      c.shadowColor = '#38bdf8';
      c.shadowBlur = 7;
      drawElectricArc(c, 2, 4, 24, 26, 2.3, 4, '#ffffff', 1.4);
      drawElectricArc(c, 4, 22, 22, 40, 5.1, 3.2, '#7dd3fc', 1.1);
      c.restore();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const isHammer = !!(opts && opts.isHammer);
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.scale(w / 56, h / 56);

      if (slot === 'P') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, isHammer ? '#784819' : '#0c4a6e');
        bg.addColorStop(1, '#181016');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);
        drawGearEmblem(c, 28, 28, 17, 10, '#e5ebf2', '#b08b4f', '#8f1d24');
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        c.fillStyle = '#fde047';
        c.beginPath();
        c.moveTo(31, 10); c.lineTo(18, 29); c.lineTo(28, 29); c.lineTo(24, 46); c.lineTo(38, 25); c.lineTo(28, 25);
        c.closePath();
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'Q') {
        if (isHammer) {
          const bg = c.createLinearGradient(0, 0, 56, 56);
          bg.addColorStop(0, '#5c3318');
          bg.addColorStop(0.6, '#9c5b28');
          bg.addColorStop(1, '#291712');
          c.fillStyle = bg;
          c.fillRect(0, 0, 56, 56);
          c.strokeStyle = '#7dd3fc';
          c.lineWidth = 4;
          c.shadowColor = '#38bdf8';
          c.shadowBlur = 9;
          c.beginPath();
          c.moveTo(10, 44); c.quadraticCurveTo(22, 8, 42, 34);
          c.stroke();
          c.shadowBlur = 0;
          c.save();
          c.translate(34, 34);
          c.rotate(0.5);
          drawMercuryHammerHead(c, 'normal', 0.4, 0.9);
          c.restore();
        } else {
          const bg = c.createRadialGradient(28, 28, 4, 28, 28, 36);
          bg.addColorStop(0, '#0284c7');
          bg.addColorStop(0.65, '#172554');
          bg.addColorStop(1, '#090f24');
          c.fillStyle = bg;
          c.fillRect(0, 0, 56, 56);
          c.shadowColor = '#38bdf8';
          c.shadowBlur = 14;
          c.fillStyle = '#0ea5e9';
          c.beginPath();
          c.arc(28, 28, 15, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = '#e0f2fe';
          c.lineWidth = 2.6;
          c.stroke();
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.arc(28, 28, 7.5, 0, Math.PI * 2);
          c.fill();
          drawElectricArc(c, 8, 16, 48, 38, 1.3, 4.5, '#7dd3fc', 1.8);
          c.shadowBlur = 0;
        }
      } else if (slot === 'W') {
        if (isHammer) {
          const bg = c.createRadialGradient(28, 28, 4, 28, 28, 36);
          bg.addColorStop(0, '#0e4c6b');
          bg.addColorStop(1, '#09192b');
          c.fillStyle = bg;
          c.fillRect(0, 0, 56, 56);
          c.strokeStyle = '#7dd3fc';
          c.shadowColor = '#38bdf8';
          c.shadowBlur = 8;
          c.lineWidth = 2.8;
          c.beginPath(); c.arc(28, 28, 19, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = '#fde047';
          c.lineWidth = 2;
          c.beginPath(); c.arc(28, 28, 13, 0.3, Math.PI * 1.65); c.stroke();
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.moveTo(31, 13); c.lineTo(20, 29); c.lineTo(29, 29); c.lineTo(24, 43); c.lineTo(36, 26); c.lineTo(27, 26);
          c.closePath();
          c.fill();
          c.shadowBlur = 0;
        } else {
          const bg = c.createLinearGradient(0, 0, 56, 56);
          bg.addColorStop(0, '#3a2216');
          bg.addColorStop(1, '#121b30');
          c.fillStyle = bg;
          c.fillRect(0, 0, 56, 56);
          c.shadowColor = '#facc15';
          c.shadowBlur = 10;
          for (let k = 0; k < 3; k++) {
            const y = 15 + k * 13;
            c.strokeStyle = '#fde047';
            c.lineWidth = 3.8;
            c.lineCap = 'round';
            c.beginPath(); c.moveTo(10, y); c.lineTo(39, y); c.stroke();
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc(44, y, 3.8, 0, Math.PI * 2); c.fill();
          }
          c.shadowBlur = 0;
        }
      } else if (slot === 'E') {
        if (isHammer) {
          const bg = c.createLinearGradient(0, 56, 56, 0);
          bg.addColorStop(0, '#1e2030');
          bg.addColorStop(0.55, '#4c2c1c');
          bg.addColorStop(1, '#0c4a6e');
          c.fillStyle = bg;
          c.fillRect(0, 0, 56, 56);
          c.strokeStyle = '#7dd3fc';
          c.shadowColor = '#38bdf8';
          c.shadowBlur = 10;
          c.lineWidth = 4.5;
          c.beginPath(); c.arc(20, 32, 24, -1.1, 0.45); c.stroke();
          c.shadowBlur = 0;
          c.save();
          c.translate(29, 25);
          c.rotate(-0.68);
          drawMercuryHammerHead(c, 'proc', 0.2, 0.92);
          c.restore();
        } else {
          const bg = c.createLinearGradient(0, 0, 0, 56);
          bg.addColorStop(0, '#0f2744');
          bg.addColorStop(1, '#261c1d');
          c.fillStyle = bg;
          c.fillRect(0, 0, 56, 56);
          // Màn năng lượng cổng gia tốc
          c.fillStyle = 'rgba(56, 189, 248, 0.34)';
          c.fillRect(14, 16, 28, 28);
          c.strokeStyle = '#fde047';
          c.lineWidth = 2.6;
          c.beginPath(); c.moveTo(14, 24); c.lineTo(42, 24); c.moveTo(14, 34); c.lineTo(42, 34); c.stroke();
          // Hai trụ cổng đồng - kem - đỏ
          for (const px of [10, 40]) {
            c.fillStyle = '#d4be96';
            c.strokeStyle = '#291d14';
            c.lineWidth = 1;
            c.fillRect(px, 12, 6, 34);
            c.strokeRect(px, 12, 6, 34);
            c.fillStyle = '#991b22';
            c.fillRect(px, 27, 6, 6);
            c.fillStyle = '#7dd3fc';
            c.beginPath(); c.arc(px + 3, 11, 4, 0, Math.PI * 2); c.fill();
          }
        }
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, isHammer ? '#8f5424' : '#0369a1');
        bg.addColorStop(1, '#1a1417');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);
        c.strokeStyle = 'rgba(229, 235, 242, 0.55)';
        c.lineWidth = 2;
        c.beginPath(); c.arc(28, 28, 20, 0.25, Math.PI * 1.45); c.stroke();
        c.save();
        if (isHammer) {
          c.translate(22, 32);
          c.rotate(-0.68);
          c.strokeStyle = '#47362e';
          c.lineWidth = 4;
          c.beginPath(); c.moveTo(-14, 0); c.lineTo(8, 0); c.stroke();
          drawMercuryHammerHead(c, 'normal', 0.2, 0.92);
        } else {
          c.translate(24, 29);
          c.rotate(-0.55);
          drawMercuryCannonBody(c, 'normal', 0.2, 0.98);
        }
        c.restore();
      }

      c.restore();
    },
    draw(c, ch, api) {
      const now = performance.now();
      const t = now * 0.001;

      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.46)';
      c.beginPath();
      c.ellipse(0, 6.5, 21 * shScale, 9.5 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      const stride = Math.sin(ch.walkCycle) * 6.5;
      const wave = Math.sin(now * 0.009) * 3.8;
      const flash = ch.hurtFlash > 0;

      const isHammer = ch.jayceForm === 'hammer';
      const wMode = (ch.jayceWCharges > 0 || ch.jayceWTimer > 0) ? 'w' : (ch.jayceFormProc > 0 ? 'proc' : 'normal');
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * ch.aaSwingDir : 0;
      const recoil = (!isHammer && ch.aaAnim > 0) ? -Math.sin((ch.aaAnim / 0.20) * Math.PI) * 3.2 : 0;

      c.scale(flip * sc, sc);

      // 1. TÀ ÁO KHOÁC DÀI XẺ ĐÔI NÂU THAN VIỀN MŨI ĐỒNG VÀNG (đúng dáng áo trong splash art)
      c.save();
      const coatTailGrad = c.createLinearGradient(-34, -22, -4, 4);
      coatTailGrad.addColorStop(0, '#2b2226');
      coatTailGrad.addColorStop(0.65, '#3b2e33');
      coatTailGrad.addColorStop(1, '#231b1f');
      c.fillStyle = flash ? '#ffffff' : coatTailGrad;

      // Vạt dưới (ngắn hơn, bay thấp)
      c.beginPath();
      c.moveTo(-5, -18 + bob);
      c.quadraticCurveTo(-18, -10 + wave * 0.5, -26, 2 + wave * 0.9);
      c.lineTo(-15, 2.5 + wave * 0.6);
      c.quadraticCurveTo(-10, -7, -3, -11 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#9c7d49';
        c.lineWidth = 1.4;
        c.stroke();
      }

      // Vạt chính (bay cao và dài về sau có mũi nẹp đồng nhọn)
      c.beginPath();
      c.moveTo(-5, -26 + bob);
      c.quadraticCurveTo(-22, -22 + wave * 0.4, -36, -12 + wave * 1.1);
      c.lineTo(-27, -7 + wave * 0.8);
      c.quadraticCurveTo(-18, -12 + wave * 0.3, -6, -15 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#c4a05e';
        c.lineWidth = 1.6;
        c.stroke();
        // Mũi đồng bịt ở chóp đuôi áo
        c.fillStyle = '#b59254';
        c.beginPath();
        c.moveTo(-31, -14.2 + wave * 1.0);
        c.lineTo(-37.5, -12.2 + wave * 1.15);
        c.lineTo(-31.5, -9.2 + wave * 0.95);
        c.closePath();
        c.fill();
      }
      c.restore();

      // 2. CHÂN (QUẦN NÂU XANH THAN ÔM & GIÀY ĐẾ ĐỒNG)
      // Chân sau
      c.fillStyle = flash ? '#ffffff' : '#1f2330';
      c.beginPath();
      c.ellipse(-6 - stride * 0.45, -3, 5.4, 10.5, 0.24, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = flash ? '#ffffff' : '#2f2422';
      c.beginPath();
      c.roundRect(-11.5 - stride * 0.45, 2, 9, 5.2, 2);
      c.fill();

      // Chân trước
      c.fillStyle = flash ? '#ffffff' : '#272c3d';
      c.beginPath();
      c.ellipse(7 + stride * 0.45, -2.5, 5.5, 10.5, -0.22, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        // Ốp gối màu đồng nhỏ
        c.fillStyle = '#8f7042';
        c.beginPath();
        c.ellipse(9 + stride * 0.45, -2, 3, 2.4, -0.2, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = flash ? '#ffffff' : '#332724';
      c.beginPath();
      c.roundRect(3.5 + stride * 0.45, 2.5, 9.6, 5.2, 2);
      c.fill();

      // 3. THÂN ÁO GIÁP PILTOVER NÂU THAN, DẢI ĐỎ - KEM & THẮT LƯNG BÁNH RĂNG
      const torsoGrad = c.createLinearGradient(-10, -35 + bob, 12, -10 + bob);
      torsoGrad.addColorStop(0, '#443638');
      torsoGrad.addColorStop(0.55, '#2b2226');
      torsoGrad.addColorStop(1, '#1a1417');
      c.fillStyle = flash ? '#ffffff' : torsoGrad;
      c.beginPath();
      c.moveTo(-10, -34 + bob);
      c.lineTo(10.5, -33 + bob);
      c.lineTo(8.5, -10 + bob);
      c.lineTo(-9, -11 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Dải áo gile kem - đỏ thẫm bên dưới áo giáp ngực
        c.fillStyle = '#e6dac3';
        c.fillRect(-3.8, -23 + bob, 8.6, 9);
        c.fillStyle = '#991b22';
        c.fillRect(-1.2, -23 + bob, 3.4, 9);
        // Nẹp đỏ thẫm chạy viền vai - ngực
        c.strokeStyle = '#991b22';
        c.lineWidth = 2.1;
        c.beginPath();
        c.moveTo(-8, -32 + bob); c.lineTo(-3.5, -22 + bob);
        c.moveTo(8, -31 + bob); c.lineTo(4.5, -22 + bob);
        c.stroke();

        // Thắt lưng da nâu & khóa chữ T hình bánh răng bằng đồng
        c.fillStyle = '#2e1f18';
        c.fillRect(-9.5, -15 + bob, 19, 4.4);
        c.fillStyle = '#c8a363';
        c.beginPath();
        c.roundRect(-4.2, -16 + bob, 8.4, 6.2, 1.5);
        c.fill();
        c.fillStyle = '#473624';
        c.fillRect(-2, -14.2 + bob, 4, 2.6);

        // Huy hiệu bánh răng trắng bạc - lõi đỏ ngay giữa ngực
        drawGearEmblem(c, 1.2, -27.2 + bob, 5.2, 8, '#e5ebf2', '#b08b4f', '#991b22');

        // Ve áo đỏ thẫm + cổ lông trắng xù quanh gáy
        c.fillStyle = '#8c1d24';
        c.beginPath();
        c.moveTo(-9.5, -31 + bob);
        c.lineTo(-8, -38.5 + bob);
        c.lineTo(8.5, -38.5 + bob);
        c.lineTo(9.5, -31 + bob);
        c.closePath();
        c.fill();

        c.fillStyle = '#f0e8da';
        c.beginPath();
        c.moveTo(-9, -33 + bob);
        c.lineTo(-10.5, -36.5 + bob);
        c.lineTo(-6, -38.5 + bob);
        c.lineTo(6.5, -38.2 + bob);
        c.lineTo(10.5, -35.8 + bob);
        c.lineTo(8, -32.2 + bob);
        c.lineTo(1, -34 + bob);
        c.closePath();
        c.fill();
      }

      // 4. ĐẦU & TÓC NÂU SẪM VUỐT NGƯỢC
      c.fillStyle = flash ? '#ffffff' : '#e6ab86';
      c.beginPath();
      c.ellipse(1, -41.5 + bob, 6.8, 7.6, 0, 0, Math.PI * 2);
      c.fill();

      if (!flash) {
        // Mái tóc nâu sẫm cắt gọn hai bên, vuốt ngược mượt
        c.fillStyle = '#362119';
        c.beginPath();
        c.moveTo(-5.8, -42 + bob);
        c.quadraticCurveTo(-6.2, -49.5 + bob, 1.8, -49.8 + bob);
        c.quadraticCurveTo(8.2, -49 + bob, 7.8, -42 + bob);
        c.lineTo(5.8, -44.2 + bob);
        c.quadraticCurveTo(2.2, -46.5 + bob, -3.6, -44.5 + bob);
        c.closePath();
        c.fill();

        // Chân mày & mắt nhìn sắc
        c.fillStyle = '#1f1512';
        c.fillRect(1.5, -43.5 + bob, 4.8, 1.3);
        c.fillStyle = '#0f172a';
        c.fillRect(2.8, -41.8 + bob, 2.4, 1.7);
      }

      // 5. VŨ KHÍ (BÚA THỦY NGÂN / PHÁO THỦY NGÂN) & HAI TAY NẮM
      c.save();
      if (isHammer) {
        const px = 11;
        const py = -22 + bob;
        const ang = -0.68 + swing * 1.15;

        // Tính vị trí tay trái bám cán búa dưới (giữ nguyên ngực mở rộng rõ huy hiệu)
        const lhx = px + (-9) * Math.cos(ang);
        const lhy = py + (-9) * Math.sin(ang);

        // Cánh tay sau (từ vai trước bên phải hướng tới tay cầm trên)
        c.strokeStyle = flash ? '#ffffff' : '#31262a';
        c.lineWidth = 5.4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(8, -30 + bob);
        c.lineTo(px, py);
        c.stroke();

        // Cánh tay trước có giáp vai cơ khí lớn bên trái màn hình (bám cán dưới)
        c.strokeStyle = flash ? '#ffffff' : '#3d2f34';
        c.lineWidth = 5.6;
        c.beginPath();
        c.moveTo(-9, -29 + bob);
        c.lineTo(-10, -21 + bob);
        c.lineTo(lhx, lhy);
        c.stroke();

        // Giáp vai cơ khí Piltover (kem vàng - đồng - khe đỏ)
        if (!flash) {
          c.fillStyle = '#d9c39b';
          c.strokeStyle = '#332418';
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(-10, -29.5 + bob, 6.2, 5.2, -0.35, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.strokeStyle = '#991b22';
          c.lineWidth = 1.6;
          c.beginPath();
          c.arc(-10, -29.5 + bob, 4, -2.5, -0.4);
          c.stroke();
        }

        // Vẽ cây Búa Thủy Ngân xoay quanh tay cầm chính
        c.save();
        c.translate(px, py);
        c.rotate(ang);

        // Vệt chém điện quang khi đánh thường
        if (ch.aaAnim > 0) {
          const sa = clamp(ch.aaAnim / 0.22, 0, 1);
          c.save();
          c.strokeStyle = wMode === 'normal'
            ? `rgba(56, 189, 248, ${sa * 0.78})`
            : `rgba(253, 224, 71, ${sa * 0.85})`;
          c.shadowColor = wMode === 'normal' ? '#38bdf8' : '#facc15';
          c.shadowBlur = 14;
          c.lineWidth = 7 * sa;
          c.beginPath();
          c.arc(0, 0, 32, -0.75, 0.28);
          c.stroke();
          c.restore();
        }

        // Cán thép tối có dải tay cầm quấn đỏ thẫm & khớp đồng
        c.fillStyle = '#362d2e';
        c.strokeStyle = '#1c1514';
        c.lineWidth = 0.8;
        c.beginPath();
        c.roundRect(-16, -2.2, 30, 4.4, 1.5);
        c.fill();
        c.stroke();

        // Nút bịt đồng đuôi cán
        c.fillStyle = '#b59254';
        c.fillRect(-17, -2.8, 3, 5.6);

        // Dải bọc đỏ ngay tay nắm trên
        c.fillStyle = '#991b22';
        c.fillRect(-2.5, -2.6, 8, 5.2);

        // Khớp đồng nhỏ ngay trước cán
        c.fillStyle = '#c49d56';
        c.fillRect(6, -3.2, 3.2, 6.4);

        // Đầu Búa Thủy Ngân hai chấu rực tia sét
        c.translate(15, 0);
        drawMercuryHammerHead(c, wMode, t, 0.88);
        c.restore();

        // Găng tay tím nâu than + vòng cổ tay đồng nắm hai điểm trên cán
        c.fillStyle = flash ? '#ffffff' : '#3a2b36';
        c.strokeStyle = '#c4a05e';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(lhx, lhy, 3.4, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.beginPath();
        c.arc(px, py, 3.8, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      } else {
        // Dạng PHÁO THỦY NGÂN
        const px = 9 + recoil;
        const py = -21.5 + bob;

        // Giáp vai cơ khí Piltover bên trái màn hình
        if (!flash) {
          c.fillStyle = '#d9c39b';
          c.strokeStyle = '#332418';
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(-10, -29.5 + bob, 6.2, 5.2, -0.35, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.strokeStyle = '#991b22';
          c.lineWidth = 1.6;
          c.beginPath();
          c.arc(-10, -29.5 + bob, 4, -2.5, -0.4);
          c.stroke();
        }

        // Tay trái nâng báng pháo
        c.strokeStyle = flash ? '#ffffff' : '#3d2f34';
        c.lineWidth = 5.4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-9, -28 + bob);
        c.lineTo(px - 6, py + 2);
        c.stroke();

        // Vẽ thân Pháo Thủy Ngân
        c.save();
        c.translate(px, py);
        c.rotate(-0.06);
        drawMercuryCannonBody(c, wMode, t, 1.0);

        // Chớp lửa nòng súng khi bắn đòn đánh thường
        if (ch.aaAnim > 0.08) {
          const fa = clamp((ch.aaAnim - 0.08) / 0.14, 0, 1);
          c.fillStyle = wMode === 'normal' ? `rgba(125, 211, 252, ${fa})` : `rgba(253, 224, 71, ${fa})`;
          c.beginPath();
          c.arc(27, 0, 6.5 * fa, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        // Tay nắm cổ tay đồng phía dưới thân pháo
        c.fillStyle = flash ? '#ffffff' : '#3a2b36';
        c.strokeStyle = '#c4a05e';
        c.lineWidth = 1;
        c.beginPath();
        c.arc(px - 5, py + 2.5, 3.4, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.beginPath();
        c.arc(px + 9, py + 2.5, 3.4, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      c.restore();

      c.restore();
    },
    championRings: [
      {
        order: 350,
        draw(c, ch, opp, api) {
          if (ch.jayceShredTimer > 0) {
            c.strokeStyle = 'rgba(250, 204, 21, 0.85)';
            c.lineWidth = 2.2;
            c.setLineDash([4, 4]);
            c.beginPath();
            c.ellipse(0, 5, 29, 13.5, 0, 0, Math.PI * 2);
            c.stroke();
            c.setLineDash([]);
          }
        }
      },
      {
        order: 370,
        draw(c, ch, opp, api) {
          if (ch.id === 'jayce' && ch.jayceWTimer > 0) {
            const t = performance.now() * 0.016;
            c.save();
            c.strokeStyle = 'rgba(126, 249, 255, 0.78)';
            c.fillStyle = 'rgba(56, 189, 248, 0.09)';
            c.lineWidth = 2.2;
            c.setLineDash([8, 5]);
            c.beginPath();
            c.ellipse(0, 2, 130, 130 * 0.62, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.setLineDash([]);
            c.strokeStyle = '#fde047';
            c.lineWidth = 2.4;
            c.beginPath();
            c.ellipse(0, 2, 42, 22, 0, t, t + Math.PI * 1.4);
            c.stroke();
            c.restore();
          }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.jayceShredTimer > 0) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(m.x, m.y - 8, m.r + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    collectRenderItems(renderList, ctx, api) {
      const t = performance.now() * 0.001;
      for (const g of api.state.jayceGates) {
        renderList.push({
          y: g.cy,
          draw: () => {
            ctx.save();
            const a = clamp(g.life / 0.6, 0, 1);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.88 * a})`;
            ctx.lineWidth = 9;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(g.x1, g.y1);
            ctx.lineTo(g.x2, g.y2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(253, 224, 71, ${0.76 * a})`;
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(g.x1, g.y1 - 24);
            ctx.lineTo(g.x2, g.y2 - 24);
            ctx.stroke();

            const grad = ctx.createLinearGradient(g.cx, g.cy - 28, g.cx, g.cy + 4);
            grad.addColorStop(0, `rgba(186, 230, 253, ${0.14 * a})`);
            grad.addColorStop(1, `rgba(56, 189, 248, ${0.44 * a})`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(g.x1, g.y1);
            ctx.lineTo(g.x2, g.y2);
            ctx.lineTo(g.x2, g.y2 - 28);
            ctx.lineTo(g.x1, g.y1 - 28);
            ctx.closePath();
            ctx.fill();

            drawElectricArc(ctx, g.x1, g.y1 - 15, g.x2, g.y2 - 15, t * 8, 3.2, `rgba(224, 242, 254, ${0.8 * a})`, 1.4);
            ctx.shadowBlur = 0;

            for (const [px, py] of [[g.x1, g.y1], [g.x2, g.y2]]) {
              ctx.fillStyle = '#d4be96';
              ctx.strokeStyle = '#3b2b1d';
              ctx.lineWidth = 1.4;
              ctx.fillRect(px - 4, py - 32, 8, 34);
              ctx.strokeRect(px - 4, py - 32, 8, 34);
              ctx.fillStyle = '#991b22';
              ctx.fillRect(px - 3.2, py - 18, 6.4, 6);
              ctx.fillStyle = '#7dd3fc';
              ctx.beginPath();
              ctx.arc(px, py - 33, 4.2, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        });
      }
    },
    projectiles: {
      jayceAuto(ctx, p, api) {
        ctx.save();
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isProc ? '#fde047' : '#38bdf8';
        ctx.shadowBlur = p.isProc ? 14 : 10;
        ctx.strokeStyle = p.isProc ? '#fde047' : '#7dd3fc';
        ctx.lineWidth = p.isProc ? 4.8 : 3.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(11, 0);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(9, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      jayceQ(ctx, p, api) {
        const rOrb = p.boosted ? 17 : 11;
        const t = performance.now() * 0.012;
        ctx.save();
        ctx.shadowColor = p.boosted ? '#fde047' : '#38bdf8';
        ctx.shadowBlur = p.boosted ? 22 : 15;
        ctx.fillStyle = p.boosted ? '#fbbf24' : '#0284c7';
        ctx.beginPath();
        ctx.arc(0, 0, rOrb, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.boosted ? '#fef08a' : '#bae6fd';
        ctx.lineWidth = p.boosted ? 3.5 : 2.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, rOrb * 0.45, 0, Math.PI * 2);
        ctx.fill();
        drawElectricArc(ctx, -rOrb, -2, rOrb, 2, t, rOrb * 0.35, '#e0f2fe', 1.6);
        ctx.restore();
      }
    },
    slashFx: {
      jayceQBoom(ctx, s, a, api) {
        drawJayceRing(ctx, s, a);
      },
      jayceHammerQ(ctx, s, a, api) {
        drawJayceRing(ctx, s, a);
      },
      jayceSwap(ctx, s, a, api) {
        drawJayceRing(ctx, s, a);
      },
      jayceHammerE(ctx, s, a, api) {
        ctx.save();
        ctx.translate(s.x, s.y - 12);
        ctx.rotate(s.angle);
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 9 * a;
        ctx.beginPath();
        ctx.arc(-16, 0, 48, -0.95, 0.95);
        ctx.stroke();
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`;
        ctx.lineWidth = 4 * a;
        ctx.beginPath();
        ctx.arc(-8, 0, 56, -0.75, 0.75);
        ctx.stroke();
        drawElectricArc(ctx, 18, -32, 34, 30, a * 10, 5, `rgba(255,255,255,${a})`, 2);
        ctx.restore();
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.jayceWTimer > 0) return { priority: 380, text: `SẤM CHỚP (${ch.jayceWTimer.toFixed(1)}s)`, color: '#7ef9ff' };
      if (ch.jayceWCharges > 0) return { priority: 390, text: `TÍCH TỤ x${ch.jayceWCharges}`, color: '#fde047' };
      if (ch.jayceShredTimer > 0) return { priority: 400, text: `PHÁ GIÁP (${ch.jayceShredTimer.toFixed(1)}s)`, color: '#fde047' };
      return null;
    },
    sfx: {
      jayceAuto() { this.tone('triangle', 1020, 420, 0.08, 0.12); this.whoosh(2200, 860, 0.07, 0.11, 3.0); },
      jayceQ() { this.whoosh(2400, 520, 0.20, 0.22, 2.2); this.tone('sine', 780, 280, 0.18, 0.18); },
      jayceQBoost() { this.tone('sine', 920, 1680, 0.16, 0.20); this.whoosh(3000, 1200, 0.18, 0.22, 2.6); },
      jayceQBoom() { this.tone('sawtooth', 340, 76, 0.28, 0.28); this.whoosh(2200, 220, 0.26, 0.26, 1.4); },
      jayceW() { this.tone('sine', 840, 1320, 0.22, 0.18); this.whoosh(1400, 2600, 0.20, 0.18, 2.4); },
      jayceE() { this.tone('sine', 520, 1180, 0.20, 0.18); this.whoosh(1200, 2400, 0.18, 0.16, 2.5); },
      jayceHammerQ() { this.tone('sawtooth', 260, 68, 0.30, 0.30); this.whoosh(2100, 240, 0.26, 0.26, 1.4); },
      jayceHammerE() { this.tone('sawtooth', 380, 92, 0.28, 0.30); this.tone('sine', 1240, 320, 0.22, 0.20); },
      jayceTransform() { this.tone('triangle', 620, 1240, 0.16, 0.18); this.whoosh(1400, 2600, 0.14, 0.16, 2.8); }
    }
  });
})();