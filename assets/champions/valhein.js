(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function roundRectPath(c, x, y, w, h, r) {
    if (typeof c.roundRect === 'function') {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      return;
    }
    const rad = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function getCardPalette(card) {
    if (card === 'red') {
      return { main: '#ef4444', light: '#fca5a5', dark: '#7f1d1d', glow: '#dc2626', label: 'ÁM KHÍ ĐỎ' };
    }
    if (card === 'blue') {
      return { main: '#38bdf8', light: '#bae6fd', dark: '#0c4a6e', glow: '#0284c7', label: 'ÁM KHÍ XANH' };
    }
    if (card === 'gold') {
      return { main: '#facc15', light: '#fef08a', dark: '#78350f', glow: '#eab308', label: 'ÁM KHÍ VÀNG' };
    }
    return { main: '#7dd3fc', light: '#e2e8f0', dark: '#334155', glow: '#38bdf8', label: 'ÁM KHÍ' };
  }

  // Biểu tượng hoa bách hợp / thánh giá vàng đặc trưng trên mũ, áo và nòng súng Valhein
  function drawFleur(c, x, y, s, fillCol, strokeCol) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.fillStyle = fillCol;
    // Cánh giữa nhọn
    c.beginPath();
    c.moveTo(0, -10);
    c.quadraticCurveTo(3.6, -4, 1.8, 2);
    c.lineTo(-1.8, 2);
    c.quadraticCurveTo(-3.6, -4, 0, -10);
    c.closePath();
    c.fill();
    // Hai cánh cong bên hông
    for (const dir of [-1, 1]) {
      c.beginPath();
      c.moveTo(dir * 1.2, 2);
      c.quadraticCurveTo(dir * 7.8, -5.5, dir * 8.2, -0.4);
      c.quadraticCurveTo(dir * 8.0, 3.6, dir * 2.2, 3.4);
      c.closePath();
      c.fill();
    }
    // Đai ngang và chân
    c.fillRect(-4.6, 1.4, 9.2, 1.8);
    c.beginPath();
    c.moveTo(-2.4, 3.2);
    c.lineTo(2.4, 3.2);
    c.lineTo(1.2, 6.8);
    c.lineTo(0, 5.2);
    c.lineTo(-1.2, 6.8);
    c.closePath();
    c.fill();
    if (strokeCol) {
      c.strokeStyle = strokeCol;
      c.lineWidth = 0.8;
      c.strokeRect(-4.6, 1.4, 9.2, 1.8);
    }
    c.restore();
  }

  // Phi tiêu lưỡi liềm đôi Ám Khí đặc trưng của Valhein
  function drawGlaive(c, x, y, r, rot, theme) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);

    let bladeFill = '#5b7184';
    let bladeEdge = '#b8e1f5';
    let hubFill = '#d4a647';
    let hubInner = '#16222c';
    let glowCol = null;

    if (theme === 'red') {
      bladeFill = '#b91c1c';
      bladeEdge = '#fecaca';
      hubFill = '#facc15';
      hubInner = '#450a0a';
      glowCol = '#ef4444';
    } else if (theme === 'blue') {
      bladeFill = '#0284c7';
      bladeEdge = '#e0f2fe';
      hubFill = '#e2e8f0';
      hubInner = '#082f49';
      glowCol = '#38bdf8';
    } else if (theme === 'gold') {
      bladeFill = '#ca8a04';
      bladeEdge = '#fef9c3';
      hubFill = '#f8fafc';
      hubInner = '#451a03';
      glowCol = '#facc15';
    }

    if (glowCol) {
      c.shadowColor = glowCol;
      c.shadowBlur = r * 0.9;
    }

    // 3 lưỡi liềm xoay tròn đối xứng
    for (let i = 0; i < 3; i++) {
      c.save();
      c.rotate(i * (Math.PI * 2 / 3));
      c.fillStyle = bladeFill;
      c.beginPath();
      c.moveTo(r * 0.28, -r * 0.14);
      c.quadraticCurveTo(r * 0.62, -r * 0.84, r * 1.04, -r * 0.38);
      c.quadraticCurveTo(r * 0.78, -r * 0.08, r * 0.88, r * 0.34);
      c.quadraticCurveTo(r * 0.56, r * 0.30, r * 0.30, r * 0.16);
      c.closePath();
      c.fill();

      // Viền lưỡi sắc phát sáng
      c.strokeStyle = bladeEdge;
      c.lineWidth = Math.max(0.9, r * 0.075);
      c.beginPath();
      c.moveTo(r * 0.34, -r * 0.18);
      c.quadraticCurveTo(r * 0.65, -r * 0.78, r * 1.03, -r * 0.38);
      c.stroke();

      // Ngạnh phụ bằng đồng
      c.fillStyle = hubFill;
      c.beginPath();
      c.moveTo(r * 0.28, -r * 0.12);
      c.lineTo(r * 0.50, -r * 0.24);
      c.lineTo(r * 0.44, r * 0.06);
      c.closePath();
      c.fill();
      c.restore();
    }

    c.shadowBlur = 0;

    // Trục vàng đồng rỗng giữa
    c.fillStyle = hubFill;
    c.beginPath();
    c.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = hubInner;
    c.beginPath();
    c.arc(0, 0, r * 0.20, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  // Hình ngôi sao 4 cánh lóe sáng / tia sét vàng cho hiệu ứng choáng
  function drawStarBurst(c, x, y, rOuter, rInner, spikes, fillCol) {
    c.fillStyle = fillCol;
    c.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes - Math.PI * 0.5;
      const rad = i % 2 === 0 ? rOuter : rInner;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
  }

  // Bóng con dơi bay nền gothic
  function drawBat(c, x, y, s, flap) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.beginPath();
    c.moveTo(0, 1);
    c.quadraticCurveTo(-4, -5 - flap, -10, -2 - flap * 0.6);
    c.quadraticCurveTo(-6, 1, -4, 3);
    c.quadraticCurveTo(-2, 0.5, 0, 3);
    c.quadraticCurveTo(2, 0.5, 4, 3);
    c.quadraticCurveTo(6, 1, 10, -2 - flap * 0.6);
    c.quadraticCurveTo(4, -5 - flap, 0, 1);
    c.closePath();
    c.fill();
    c.restore();
  }

  window.registerChampion({
    id: 'valhein',
    label: 'Valhein',
    info: { role: 'Xạ Thủ / Pháp Sư', res: 'NĂNG LƯỢNG', hp: 960, ad: 58, arm: 26, as: 0.96, spells: ['flash', 'ignite'] },
    growth: { hpG: 86, adG: 3.4, asG: 0.030, armG: 3.4, mrG: 1.4 },
    skills: {
      P: {
        name: 'Ám Khí (Nội tại)',
        meta: 'Mỗi đòn thứ 3 ném phi tiêu Đỏ / Xanh / Vàng & +tốc chạy',
        desc: 'Đòn đánh thường tích điểm Ám Khí (tối đa 2 điểm cộng dồn tốc độ di chuyển). Ở đòn thứ 3, Valhein ném phi tiêu cường hóa: Đỏ (nổ lan sát thương phép), Xanh (hồi năng lượng & giảm nhẹ hồi chiêu) hoặc Vàng (làm choáng ngắn).'
      },
      Q: {
        name: 'Chuyến Săn Mạo Hiểm (Q)',
        meta: 'Hồi: 6.5s | 50 NL | Phi tiêu nổ lan & +1 Ám Khí',
        desc: 'Ném chiếc phi tiêu đặc biệt về phía trước, phát nổ gây sát thương hỗn hợp diện rộng khi chạm kẻ địch đầu tiên và lập tức cộng thêm 1 tầng tốc chạy của Nội tại Ám Khí.'
      },
      W: {
        name: 'Lời Nguyền Tử Vong (W)',
        meta: 'Hồi: 10s | 60 NL | Phi tiêu vàng làm choáng 1.0s',
        desc: 'Phóng phi tiêu thợ săn mạ vàng theo hướng chuột gây sát thương phép và làm choáng kẻ địch đầu tiên trúng phải trong 1.0s, mở khoảng trống để xả Bão Đạn hoặc rút lui.'
      },
      E: {
        name: 'Bước Nhảy Thợ Săn (E)',
        meta: 'Hồi: 10s | 45 NL | Lướt nhanh, bắn đạn bạc làm chậm & nạp Ám Khí',
        desc: 'Valhein lướt nhanh một đoạn theo hướng con trỏ chuột (kéo theo dải áo choàng xanh đen), đồng thời bắn ngược 1 viên đạn bạc làm chậm kẻ địch gần nhất và nạp sẵn đòn Ám Khí cường hóa cho phát đánh thường kế tiếp.'
      },
      R: {
        name: 'Bão Đạn (R)',
        meta: 'Hồi: 34s | 90 NL | Xả 6 viên đạn bạc hình nón & +tốc đánh',
        desc: 'Khai hỏa khẩu súng đồng cổ bắn ra chùm 6 viên đạn bạc hình nón tầm ngắn. Càng trúng nhiều viên sát thương càng lớn (các viên trùng mục tiêu giảm nhẹ) và tăng mạnh tốc độ đánh cùng tốc chạy trong 3s.'
      }
    },
    portraitBg: '#0d1e24',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // 1. Nền bầu trời đêm gothic xanh xám mù sương
      const sky = c.createLinearGradient(0, 0, 96, 96);
      sky.addColorStop(0, '#0a181e');
      sky.addColorStop(0.45, '#1c373d');
      sky.addColorStop(0.75, '#2b4749');
      sky.addColorStop(1, '#0e1318');
      c.fillStyle = sky;
      c.fillRect(0, 0, 96, 96);

      // Quầng sáng sương ấm giữa nền sau vai
      const mist = c.createRadialGradient(40, 56, 4, 42, 54, 46);
      mist.addColorStop(0, 'rgba(214, 193, 158, 0.34)');
      mist.addColorStop(0.55, 'rgba(110, 148, 146, 0.16)');
      mist.addColorStop(1, 'rgba(12, 24, 30, 0)');
      c.fillStyle = mist;
      c.fillRect(0, 0, 96, 96);

      // Tháp nhà thờ gothic bên trái với ô cửa sáng vàng nhỏ
      c.fillStyle = '#0e171d';
      c.beginPath();
      c.moveTo(0, 96);
      c.lineTo(0, 48);
      c.lineTo(8, 36);
      c.lineTo(13, 12);
      c.lineTo(17, 36);
      c.lineTo(24, 48);
      c.lineTo(24, 96);
      c.closePath();
      c.fill();
      c.fillStyle = '#eab308';
      c.fillRect(10.5, 48, 2.2, 4.5);
      c.fillRect(13.8, 48, 2.2, 4.5);

      // Dơi đen lượn trên trời đêm
      c.fillStyle = '#0b1216';
      drawBat(c, 16, 18, 0.9, 2);
      drawBat(c, 78, 15, 1.4, -1);
      drawBat(c, 67, 8, 0.65, 1);

      // 2. Áo choàng xanh đen bay phấp phới phía sau phải
      const cape = c.createLinearGradient(54, 24, 96, 62);
      cape.addColorStop(0, '#0f172a');
      cape.addColorStop(0.65, '#1e293b');
      cape.addColorStop(1, '#090d16');
      c.fillStyle = cape;
      c.beginPath();
      c.moveTo(50, 32);
      c.quadraticCurveTo(70, 22, 96, 18);
      c.lineTo(96, 56);
      c.quadraticCurveTo(76, 58, 56, 50);
      c.closePath();
      c.fill();
      c.strokeStyle = '#9ca3af';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(54, 33);
      c.quadraticCurveTo(74, 24, 96, 20);
      c.stroke();

      // 3. Phi tiêu lưỡi liềm đôi Ám Khí khổng lồ sau vai trái
      drawGlaive(c, 22, 49, 23, -0.35, 'steel');

      // 4. Thân áo khoác đen lót xanh hoàng gia + ghi lê trắng cài khuy & thánh giá vàng
      // Thân áo khoác phải/trái
      c.fillStyle = '#111827';
      c.beginPath();
      c.moveTo(26, 48);
      c.lineTo(58, 46);
      c.lineTo(62, 96);
      c.lineTo(20, 96);
      c.closePath();
      c.fill();

      // Ve áo cổ đứng xanh dương viền vàng
      c.fillStyle = '#1d4ed8';
      c.strokeStyle = '#d4a647';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(31, 44);
      c.lineTo(18, 39);
      c.lineTo(26, 62);
      c.lineTo(35, 58);
      c.closePath();
      c.fill();
      c.stroke();

      // Ghi lê trắng bên trong với 3 hàng cúc bạc và huy hiệu chữ thập vàng
      c.fillStyle = '#e5e7eb';
      c.beginPath();
      c.moveTo(33, 52);
      c.lineTo(48, 52);
      c.lineTo(49, 92);
      c.lineTo(31, 90);
      c.closePath();
      c.fill();
      c.strokeStyle = '#475569';
      c.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(33, 60 + i * 7);
        c.lineTo(47, 60 + i * 7);
        c.stroke();
      }
      drawFleur(c, 40, 81, 0.85, '#c99732', '#78350f');

      // 5. Khăn quàng cổ tối màu
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.ellipse(39, 46, 10, 5.5, -0.08, 0, Math.PI * 2);
      c.fill();

      // 6. Giáp vai thép chạm đồng vàng cực ngầu
      const pauldron = c.createLinearGradient(44, 34, 73, 68);
      pauldron.addColorStop(0, '#94a3b8');
      pauldron.addColorStop(0.5, '#475569');
      pauldron.addColorStop(1, '#1e293b');
      c.fillStyle = pauldron;
      c.beginPath();
      c.moveTo(46, 40);
      c.quadraticCurveTo(60, 29, 75, 42);
      c.lineTo(72, 62);
      c.lineTo(48, 66);
      c.closePath();
      c.fill();
      // Viền giáp đồng vàng nổi khối
      c.strokeStyle = '#d4a647';
      c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(46, 44);
      c.quadraticCurveTo(54, 60, 68, 56);
      c.quadraticCurveTo(62, 34, 48, 39);
      c.closePath();
      c.stroke();
      c.strokeStyle = '#fef08a';
      c.lineWidth = 0.8;
      c.stroke();
      // Đinh tán bạc trên giáp vai
      c.fillStyle = '#cbd5e1';
      c.fillRect(58, 38, 2, 2);
      c.fillRect(64, 41, 2, 2);

      // 7. Gương mặt góc cạnh thợ săn
      c.fillStyle = '#e7b89c';
      c.beginPath();
      c.moveTo(31, 28);
      c.lineTo(47, 28);
      c.lineTo(46, 40);
      c.quadraticCurveTo(40, 46, 33, 43);
      c.lineTo(30, 36);
      c.closePath();
      c.fill();
      // Bóng vành mũ đổ xuống trán
      c.fillStyle = 'rgba(20, 14, 18, 0.36)';
      c.beginPath();
      c.moveTo(30, 28);
      c.lineTo(47, 28);
      c.lineTo(47, 34);
      c.lineTo(30, 35);
      c.closePath();
      c.fill();
      // Tóc nâu đậm hai bên thái dương
      c.fillStyle = '#3b2419';
      c.fillRect(44, 28, 3.6, 9);
      // Mắt sắc lạnh & nụ cười nhếch mép
      c.fillStyle = '#1f2937';
      c.fillRect(34, 34.4, 3.2, 1.5);
      c.fillRect(40.2, 34.6, 3.0, 1.5);
      c.fillStyle = '#e0f2fe';
      c.fillRect(35.2, 34.6, 1.1, 0.9);
      c.fillRect(41.2, 34.8, 1.1, 0.9);
      c.strokeStyle = '#7c4338';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(36, 40.5);
      c.quadraticCurveTo(39, 41.8, 42.2, 39.8);
      c.stroke();

      // 8. Mũ thợ săn vành rộng đen + lông vũ nâu vàng + huy hiệu hoa bách hợp
      // Lông vũ lớn bên phải mũ
      const feather = c.createLinearGradient(44, 18, 56, 2);
      feather.addColorStop(0, '#78350f');
      feather.addColorStop(0.55, '#b45309');
      feather.addColorStop(1, '#f59e0b');
      c.fillStyle = feather;
      c.beginPath();
      c.moveTo(45, 22);
      c.quadraticCurveTo(47, 6, 56, 1);
      c.quadraticCurveTo(54, 14, 48, 24);
      c.closePath();
      c.fill();
      // Chóp mũ
      c.fillStyle = '#111827';
      c.beginPath();
      c.moveTo(28, 27);
      c.lineTo(31, 14);
      c.lineTo(44, 12);
      c.lineTo(48, 26);
      c.closePath();
      c.fill();
      // Dải băng trắng bạc trên mũ
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(29, 24);
      c.quadraticCurveTo(39, 26, 47, 22);
      c.stroke();
      // Vành mũ đen rộng uốn lượn + lót xanh hoàng gia
      c.fillStyle = '#090d14';
      c.strokeStyle = '#1e3a8a';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(18, 26);
      c.quadraticCurveTo(34, 34, 57, 15);
      c.quadraticCurveTo(46, 30, 32, 33);
      c.quadraticCurveTo(22, 32, 18, 26);
      c.closePath();
      c.fill();
      c.stroke();
      // Huy hiệu hoa bách hợp vàng giữa vành mũ
      drawFleur(c, 37, 23, 0.58, '#facc15', '#78350f');

      // 9. Khẩu súng đồng cổ cỡ lớn chĩa ra tiền cảnh + khói thuốc súng & tia lửa cam
      const gunGrad = c.createLinearGradient(50, 56, 94, 96);
      gunGrad.addColorStop(0, '#64748b');
      gunGrad.addColorStop(0.45, '#334155');
      gunGrad.addColorStop(1, '#0f172a');
      c.fillStyle = gunGrad;
      c.beginPath();
      c.moveTo(52, 62);
      c.lineTo(69, 51);
      c.lineTo(96, 68);
      c.lineTo(96, 96);
      c.lineTo(74, 96);
      c.lineTo(50, 72);
      c.closePath();
      c.fill();
      // Đai đồng bọc thân súng
      c.strokeStyle = '#c99732';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(61, 56);
      c.lineTo(56, 75);
      c.moveTo(76, 56);
      c.lineTo(66, 86);
      c.stroke();
      // Họng súng loa đồng vàng & lõi nóng rực
      c.fillStyle = '#a16207';
      c.beginPath();
      c.ellipse(86, 84, 15, 19, -0.52, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#1c1917';
      c.beginPath();
      c.ellipse(87, 85, 10.5, 13.5, -0.52, 0, Math.PI * 2);
      c.fill();
      const ember = c.createRadialGradient(86, 85, 1, 86, 85, 12);
      ember.addColorStop(0, 'rgba(251, 191, 36, 0.92)');
      ember.addColorStop(0.45, 'rgba(234, 88, 12, 0.55)');
      ember.addColorStop(1, 'rgba(124, 45, 18, 0)');
      c.fillStyle = ember;
      c.beginPath();
      c.arc(86, 85, 12, 0, Math.PI * 2);
      c.fill();
      // Đầu ruồi hoa bách hợp bằng đồng trên miệng súng
      drawFleur(c, 88, 63, 0.85, '#eab308', '#451a03');

      // Làn khói thuốc súng & tàn lửa bay ra khỏi họng súng
      c.fillStyle = 'rgba(226, 232, 240, 0.28)';
      c.beginPath();
      c.ellipse(89, 86, 13, 8, -0.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fbbf24';
      c.fillRect(79, 89, 2.2, 2.2);
      c.fillRect(91, 79, 1.8, 1.8);
      c.fillRect(72, 92, 1.8, 1.8);

      // Viền tối nhẹ góc dưới
      const vig = c.createRadialGradient(48, 44, 28, 48, 48, 68);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.46)');
      c.fillStyle = vig;
      c.fillRect(0, 0, 96, 96);

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const s = Math.min(w, h) / 56;
      c.save();

      if (slot === 'P') {
        const bg = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.65);
        bg.addColorStop(0, '#1e3a5f');
        bg.addColorStop(1, '#09131e');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        // 3 cung màu Đỏ - Xanh - Vàng quanh phi tiêu Ám Khí
        const arcs = [
          { a: -Math.PI * 0.85, col: '#ef4444' },
          { a: -Math.PI * 0.18, col: '#38bdf8' },
          { a: Math.PI * 0.48, col: '#facc15' }
        ];
        c.lineWidth = 3.2;
        c.lineCap = 'round';
        for (const arc of arcs) {
          c.strokeStyle = arc.col;
          c.shadowColor = arc.col;
          c.shadowBlur = 7;
          c.beginPath();
          c.arc(0, 0, 20, arc.a, arc.a + 1.45);
          c.stroke();
        }
        c.shadowBlur = 0;
        drawGlaive(c, 0, 0, 14, -0.25, 'steel');
      } else if (slot === 'Q') {
        const bg = c.createRadialGradient(cx, cy, 3, cx, cy, w * 0.62);
        bg.addColorStop(0, '#7f1d1d');
        bg.addColorStop(1, '#1a0a12');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        // Vòng nổ sóng xung kích
        c.strokeStyle = 'rgba(252, 165, 165, 0.72)';
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(0, 0, 19, 0, Math.PI * 2);
        c.stroke();
        drawGlaive(c, 0, 0, 15.5, 0.45, 'red');
        drawStarBurst(c, 0, 0, 8, 2.5, 4, '#fef08a');
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.64);
        bg.addColorStop(0, '#78350f');
        bg.addColorStop(1, '#1a1106');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        // Vòng sét choáng hoàng kim
        c.strokeStyle = 'rgba(250, 204, 21, 0.78)';
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(0, 0, 20, 0.2, 2.2);
        c.stroke();
        c.beginPath();
        c.arc(0, 0, 20, 3.3, 5.4);
        c.stroke();
        drawGlaive(c, 0, 0, 14.5, -0.5, 'gold');
        drawStarBurst(c, 0, -16, 5.5, 1.8, 4, '#fef9c3');
      } else if (slot === 'E') {
        const bg = c.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0f2738');
        bg.addColorStop(1, '#09111a');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        // Vệt lướt áo choàng xanh vàng
        c.lineCap = 'round';
        c.strokeStyle = '#1d4ed8';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(-20, 13);
        c.quadraticCurveTo(-2, -6, 16, -12);
        c.stroke();
        c.strokeStyle = '#eab308';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(-17, 17);
        c.quadraticCurveTo(0, -1, 18, -7);
        c.stroke();
        // Mũi tên hướng lướt
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.moveTo(22, -13);
        c.lineTo(10, -16);
        c.lineTo(14, -4);
        c.closePath();
        c.fill();
        // Viên đạn bạc bắn ngược làm chậm
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        c.fillStyle = '#e0f2fe';
        c.beginPath();
        c.ellipse(-8, -8, 8, 3.2, 0.55, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(cx * 0.6, cy * 1.1, 4, cx, cy, w * 0.72);
        bg.addColorStop(0, '#b45309');
        bg.addColorStop(0.55, '#451a03');
        bg.addColorStop(1, '#110d0b');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        // Chùm tia lửa nòng súng hình nón với 6 viên đạn bạc
        c.fillStyle = 'rgba(251, 191, 36, 0.34)';
        c.beginPath();
        c.moveTo(-16, 10);
        c.lineTo(22, -20);
        c.lineTo(24, 16);
        c.closePath();
        c.fill();
        const shots = [
          { x: 14, y: -12, r: -0.58 },
          { x: 19, y: -6, r: -0.35 },
          { x: 20, y: 1, r: -0.14 },
          { x: 18, y: 8, r: 0.08 },
          { x: 11, y: -2, r: -0.32 },
          { x: 9, y: 6, r: -0.04 }
        ];
        for (const sh of shots) {
          c.save();
          c.translate(sh.x, sh.y);
          c.rotate(sh.r);
          c.shadowColor = '#f59e0b';
          c.shadowBlur = 6;
          c.fillStyle = '#f8fafc';
          c.beginPath();
          c.ellipse(0, 0, 5.2, 2.2, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        c.shadowBlur = 0;
        // Đầu nòng súng đồng cổ
        c.fillStyle = '#ca8a04';
        c.strokeStyle = '#451a03';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-24, 7);
        c.lineTo(-9, 1);
        c.lineTo(-5, 11);
        c.lineTo(-20, 18);
        c.closePath();
        c.fill();
        c.stroke();
      }

      c.restore();
    },
    draw(c, ch, api) {
      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)';
      c.beginPath();
      c.ellipse(0, 6, 20 * shScale, 10 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      c.scale(flip * sc, sc);

      const t = performance.now();
      const stride = Math.sin(ch.walkCycle) * 5.8;
      const isHurt = ch.hurtFlash > 0;
      const wave = Math.sin(t * 0.0065) * 2.6;
      const card = ch.valheinPassiveColor || 'steel';
      const activeGlaiveTheme = (ch.valheinEmpowered || ch.valheinStacks >= 2) ? card : 'steel';

      // 1. Áo choàng xanh đen thợ săn phấp phới phía sau (-x)
      c.fillStyle = isHurt ? '#ffffff' : '#0f172a';
      c.strokeStyle = isHurt ? '#ffffff' : '#c99732';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-4, -30 + bob);
      c.quadraticCurveTo(-22, -26 + wave * 0.5, -29, -9 + wave);
      c.quadraticCurveTo(-18, -4 + wave * 0.6, -8, -8 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      if (!isHurt) {
        c.fillStyle = '#1e3a8a';
        c.beginPath();
        c.moveTo(-5, -27 + bob);
        c.quadraticCurveTo(-17, -21 + wave * 0.4, -22, -10 + wave * 0.7);
        c.lineTo(-9, -11 + bob);
        c.closePath();
        c.fill();
      }

      // 2. Phi tiêu lưỡi liềm Ám Khí đeo/xoay nhẹ sau vai
      const glaiveSpin = ch.valheinEmpowered ? t * 0.007 : -0.35 + Math.sin(t * 0.003) * 0.08;
      drawGlaive(c, -11, -30 + bob, 11.2, glaiveSpin, isHurt ? 'steel' : activeGlaiveTheme);

      // 3. Tay sau thấp thoáng phía sau áo
      c.save();
      c.translate(-6, -24 + bob);
      c.rotate(0.42 - stride * 0.04);
      c.fillStyle = isHurt ? '#ffffff' : '#1e293b';
      c.fillRect(-3, -2, 6, 10);
      c.fillStyle = '#d4a647';
      c.fillRect(-3.2, 6, 6.4, 2.2);
      c.restore();

      // 4. Chân & giáp gối bạc mũi nhọn
      const drawLeg = (lx, ly, tilt) => {
        c.save();
        c.translate(lx, ly);
        c.rotate(tilt);
        // Quần thợ săn tối màu
        c.fillStyle = isHurt ? '#ffffff' : '#1f2937';
        roundRectPath(c, -4.0, -9.5, 8.0, 12.5, 3);
        c.fill();
        if (!isHurt) {
          // Ống giáp gối thép nhọn
          c.fillStyle = '#94a3b8';
          c.strokeStyle = '#334155';
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(-3.8, -4);
          c.lineTo(0.8, -7.2);
          c.lineTo(4.2, -3);
          c.lineTo(3.2, 5.5);
          c.lineTo(-3.2, 5.5);
          c.closePath();
          c.fill();
          c.stroke();
          // Bốt da viền đồng
          c.fillStyle = '#111827';
          c.beginPath();
          c.ellipse(1.0, 6.8, 4.4, 2.4, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#c99732';
          c.fillRect(-2.6, 4.6, 6.2, 1.3);
        }
        c.restore();
      };
      drawLeg(-4.6 - stride * 0.45, -3, 0.14);
      drawLeg(4.8 + stride * 0.45, -2.5, -0.14);

      // 5. Vạt áo khoác dài & ghi lê trắng thêu chữ thập vàng
      // Vạt áo khoác hai bên hông
      c.fillStyle = isHurt ? '#ffffff' : '#0f172a';
      c.strokeStyle = isHurt ? '#ffffff' : '#c99732';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-9, -18 + bob);
      c.lineTo(-11, -7 + bob);
      c.lineTo(9, -7 + bob);
      c.lineTo(8, -18 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // Thân trên: áo khoác đen + ghi lê trắng phía trước
      c.fillStyle = isHurt ? '#ffffff' : '#111827';
      roundRectPath(c, -8.5, -31 + bob, 17, 16, 4);
      c.fill();
      if (!isHurt) {
        // Ghi lê trắng
        c.fillStyle = '#e5e7eb';
        c.fillRect(-2.5, -29.5 + bob, 9.5, 13.5);
        // Cúc áo ngang bạc
        c.fillStyle = '#475569';
        c.fillRect(-2.2, -26 + bob, 9.0, 1.4);
        c.fillRect(-2.2, -22.5 + bob, 9.0, 1.4);
        // Khóa hoa bách hợp / chữ thập vàng giữa bụng
        drawFleur(c, 2.5, -17.5 + bob, 0.42, '#d4a647', '#78350f');
        // Viền xanh hoàng gia mở ve ngực
        c.strokeStyle = '#2563eb';
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(-2.5, -29.5 + bob);
        c.lineTo(-3.2, -16.5 + bob);
        c.moveTo(7.2, -29.5 + bob);
        c.lineTo(7.2, -16.5 + bob);
        c.stroke();
      }

      // Cổ áo đứng xanh dương viền vàng đặc trưng
      c.fillStyle = isHurt ? '#ffffff' : '#1d4ed8';
      c.strokeStyle = isHurt ? '#ffffff' : '#d4a647';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-7, -29 + bob);
      c.lineTo(-13, -36.5 + bob);
      c.lineTo(-4, -33 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(6, -29 + bob);
      c.lineTo(10.5, -35 + bob);
      c.lineTo(4.5, -32 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // 6. Đầu, khăn quàng tối màu, gương mặt thợ săn & mũ vành rộng có lông vũ
      c.fillStyle = isHurt ? '#ffffff' : '#0f172a';
      c.beginPath();
      c.ellipse(0.5, -32.5 + bob, 6.2, 2.5, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#e7b89c';
      c.beginPath();
      c.ellipse(1.2, -38.5 + bob, 6.2, 6.8, 0, 0, Math.PI * 2);
      c.fill();
      if (!isHurt) {
        // Bóng vành mũ trên trán
        c.fillStyle = 'rgba(15, 23, 42, 0.34)';
        c.fillRect(-4.6, -42.5 + bob, 11.8, 3.6);
        // Tóc nâu đậm sau tai
        c.fillStyle = '#3b2419';
        c.fillRect(-5.2, -41 + bob, 3.5, 6.2);
        // Mắt sắc lạnh & miệng cười nhẹ
        c.fillStyle = '#0f172a';
        c.fillRect(1.2, -39.2 + bob, 2.2, 1.3);
        c.fillRect(4.8, -39.0 + bob, 1.9, 1.3);
        c.strokeStyle = '#7c4338';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(2.4, -35.2 + bob);
        c.lineTo(5.2, -35.8 + bob);
        c.stroke();
      }

      // Lông vũ nâu vàng trên mũ
      c.fillStyle = isHurt ? '#ffffff' : '#b45309';
      c.strokeStyle = isHurt ? '#ffffff' : '#f59e0b';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-2, -45 + bob);
      c.quadraticCurveTo(-8, -54 + bob, -13, -59 + bob);
      c.quadraticCurveTo(-3, -54 + bob, 1, -46 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // Chóp mũ & dải băng trắng bạc
      c.fillStyle = isHurt ? '#ffffff' : '#111827';
      c.beginPath();
      c.moveTo(-6.2, -42.5 + bob);
      c.lineTo(-4.8, -51.5 + bob);
      c.lineTo(5.2, -52.5 + bob);
      c.lineTo(6.8, -42.5 + bob);
      c.closePath();
      c.fill();
      if (!isHurt) {
        c.fillStyle = '#cbd5e1';
        c.fillRect(-6.0, -45.5 + bob, 12.6, 2.1);
      }

      // Vành mũ đen rộng uốn cong lót xanh dương
      c.fillStyle = isHurt ? '#ffffff' : '#090d14';
      c.strokeStyle = isHurt ? '#ffffff' : '#1d4ed8';
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(1.2, -42.6 + bob, 13.5, 3.6, -0.06, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      if (!isHurt) {
        drawFleur(c, 5.2, -45.8 + bob, 0.36, '#facc15');
      }

      // 7. Giáp vai thép chạm vàng & tay trước cầm khẩu súng đồng cổ (có độ giật khi bắn)
      const recoil = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 5.2 : 0;
      const aimTilt = ch.aaAnim > 0 ? -Math.sin((ch.aaAnim / 0.22) * Math.PI) * 0.14 : 0;

      // Giáp vai thép + viền đồng vàng
      c.fillStyle = isHurt ? '#ffffff' : '#64748b';
      c.strokeStyle = isHurt ? '#ffffff' : '#d4a647';
      c.lineWidth = 2.0;
      c.beginPath();
      c.arc(2.8, -26 + bob, 6.2, Math.PI * 0.9, Math.PI * 2.1);
      c.lineTo(8.5, -21 + bob);
      c.lineTo(-3.0, -21 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      c.save();
      c.translate(5 - recoil * 0.45, -23.5 + bob);
      c.rotate(aimTilt);

      // Cánh tay + găng da cầm súng
      c.fillStyle = isHurt ? '#ffffff' : '#475569';
      c.fillRect(-1, -2.5, 8.5, 5.2);
      c.fillStyle = isHurt ? '#ffffff' : '#78350f';
      c.beginPath();
      c.arc(8.2, 0.5, 2.7, 0, Math.PI * 2);
      c.fill();

      // Khẩu súng đồng cổ blunderbuss
      // Báng gỗ + thân cò vàng đồng
      c.fillStyle = isHurt ? '#ffffff' : '#a16207';
      c.fillRect(5.5, -3.5, 9.5, 5.5);
      // Nòng súng thép xám dài
      c.fillStyle = isHurt ? '#ffffff' : '#334155';
      c.strokeStyle = isHurt ? '#ffffff' : '#cbd5e1';
      c.lineWidth = 0.7;
      c.fillRect(10, -4.6, 17, 6.8);
      c.strokeRect(10, -4.6, 17, 6.8);
      // Đai đồng dọc thân súng
      if (!isHurt) {
        c.fillStyle = '#d4a647';
        c.fillRect(13.5, -5.0, 2.5, 7.6);
        c.fillRect(20.5, -5.0, 2.5, 7.6);
      }
      // Loa họng súng đồng rộng
      c.fillStyle = isHurt ? '#ffffff' : '#ca8a04';
      c.beginPath();
      c.moveTo(24.5, -5.0);
      c.lineTo(29.8, -6.6);
      c.lineTo(29.8, 3.8);
      c.lineTo(24.5, 2.4);
      c.closePath();
      c.fill();
      if (!isHurt) {
        // Đầu ruồi hoa bách hợp bằng vàng
        drawFleur(c, 27.6, -8.2, 0.30, '#facc15');
        // Làn khói nhỏ lượn ra từ họng súng
        const smY = -2 + Math.sin(t * 0.005) * 1.4;
        c.fillStyle = 'rgba(203, 213, 225, 0.42)';
        c.beginPath();
        c.arc(32.5, smY, 2.4, 0, Math.PI * 2);
        c.arc(36.0, smY - 2.6, 1.8, 0, Math.PI * 2);
        c.fill();
      }
      // Tia chớp đầu nòng khi đang bắn
      if (ch.aaAnim > 0.12) {
        c.shadowColor = '#f59e0b';
        c.shadowBlur = 14;
        drawStarBurst(c, 34, -1.5, 11, 4.2, 5, '#fef08a');
        c.shadowBlur = 0;
      }

      c.restore();

      // 8. Các dấu cộng dồn Ám Khí quay quanh người (tối đa 2 điểm hoặc 1 phi tiêu cường hóa)
      const stacks = typeof ch.valheinStacks === 'number' ? ch.valheinStacks : 0;
      if (stacks > 0 || ch.valheinEmpowered) {
        const pal = getCardPalette(card);
        const orbCount = ch.valheinEmpowered ? 3 : Math.min(2, stacks);
        for (let i = 0; i < orbCount; i++) {
          const ang = t * 0.006 + (i * Math.PI * 2) / orbCount;
          const ox = Math.cos(ang) * 24;
          const oy = -26 + bob + Math.sin(ang) * 8;
          drawGlaive(c, ox, oy, ch.valheinEmpowered ? 6.2 : 4.8, t * 0.015 + i, ch.valheinEmpowered ? card : 'steel');
          if (ch.valheinEmpowered) {
            c.fillStyle = pal.light;
            c.beginPath();
            c.arc(ox, oy, 1.8, 0, Math.PI * 2);
            c.fill();
          }
        }
      }

      c.restore();
    },
    championRings: [
      {
        order: 205,
        draw(c, ch, opp, api) {
          // Hiệu ứng CHOÁNG (từ W hoặc Ám Khí Vàng)
          if (ch.valheinStunned > 0 || ch.stunTimer > 0) {
            const t = performance.now() * 0.009;
            c.save();
            c.translate(0, -56 - ch.airborneZ);
            c.strokeStyle = 'rgba(250, 204, 21, 0.85)';
            c.lineWidth = 1.8;
            c.beginPath();
            c.ellipse(0, 0, 15, 5.5, 0, 0, Math.PI * 2);
            c.stroke();
            for (let i = 0; i < 3; i++) {
              const a = t + (i * Math.PI * 2) / 3;
              c.shadowColor = '#facc15';
              c.shadowBlur = 7;
              drawStarBurst(c, Math.cos(a) * 15, Math.sin(a) * 5.5, 4.8, 1.8, 4, '#fef08a');
              c.shadowBlur = 0;
            }
            c.restore();
          }
        }
      },
      {
        order: 215,
        draw(c, ch, opp, api) {
          // Hiệu ứng LÀM CHẬM từ đạn bạc chiêu E
          if (ch.valheinSlowed > 0) {
            const t = performance.now() * 0.006;
            c.save();
            c.strokeStyle = 'rgba(125, 211, 252, 0.85)';
            c.lineWidth = 2.0;
            c.beginPath();
            c.ellipse(0, 4, 27, 13, 0, t, t + Math.PI * 1.4);
            c.stroke();
            c.restore();
          }
        }
      },
      {
        order: 305,
        draw(c, ch, opp, api) {
          if (ch.id !== 'valhein') return;
          const t = performance.now() * 0.008;

          // Vòng màu Ám Khí dưới chân khi tích đủ hoặc được nạp bởi E
          if (ch.valheinEmpowered || ch.valheinStacks >= 2) {
            const pal = getCardPalette(ch.valheinPassiveColor || 'gold');
            const pulse = 31 + Math.sin(t * 1.5) * 2.2;
            c.strokeStyle = pal.main;
            c.shadowColor = pal.glow;
            c.shadowBlur = 9;
            c.lineWidth = 2.2;
            c.beginPath();
            c.ellipse(0, 4, pulse, pulse * 0.48, 0, t, t + Math.PI * 1.35);
            c.stroke();
            c.shadowBlur = 0;
          }

          // Vòng tốc đánh rực lửa vàng đồng khi vừa xả Bão Đạn (R)
          if (ch.valheinRBuffTimer > 0) {
            const pulse = 36 + Math.sin(t * 2.2) * 2.6;
            c.strokeStyle = 'rgba(251, 191, 36, 0.88)';
            c.shadowColor = '#f59e0b';
            c.shadowBlur = 10;
            c.lineWidth = 2.6;
            c.beginPath();
            c.ellipse(0, 4, pulse, pulse * 0.46, 0, -t * 1.2, -t * 1.2 + Math.PI * 1.5);
            c.stroke();
            c.shadowBlur = 0;
          }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.valheinStunned > 0 || m.stunTimer > 0) {
        drawStarBurst(ctx, m.x, m.y - 30, 5.5, 2.0, 4, '#facc15');
      } else if (m.valheinSlowed > 0) {
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(m.x, m.y - 28, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    projectiles: {
      valheinAA(ctx, p, api) {
        ctx.rotate(p.angle || 0);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.38)';
        ctx.beginPath();
        ctx.ellipse(-6, 0, 7, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 7;
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.2, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(2.5, 0, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      },
      valheinPassiveRed(ctx, p, api) {
        drawGlaive(ctx, 0, 0, 10.5, performance.now() * 0.022, 'red');
      },
      valheinPassiveBlue(ctx, p, api) {
        drawGlaive(ctx, 0, 0, 10.5, performance.now() * 0.022, 'blue');
      },
      valheinPassiveGold(ctx, p, api) {
        drawGlaive(ctx, 0, 0, 10.5, performance.now() * 0.022, 'gold');
      },
      valheinQ(ctx, p, api) {
        const t = performance.now();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.65)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
        drawGlaive(ctx, 0, 0, 13.5, t * 0.025, 'red');
      },
      valheinW(ctx, p, api) {
        const t = performance.now();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.80)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 15, t * 0.01, t * 0.01 + Math.PI * 1.4);
        ctx.stroke();
        drawGlaive(ctx, 0, 0, 12.8, t * 0.024, 'gold');
      },
      valheinESilver(ctx, p, api) {
        ctx.rotate(p.angle || 0);
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 11;
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-4, -3.6);
        ctx.lineTo(-9, 0);
        ctx.lineTo(-4, 3.6);
        ctx.closePath();
        cStrokeAndFill(ctx, '#f8fafc', '#0ea5e9');
        ctx.shadowBlur = 0;

        function cStrokeAndFill(g, fillCol, strokeCol) {
          g.fillStyle = fillCol;
          g.strokeStyle = strokeCol;
          g.lineWidth = 1.2;
          g.fill();
          g.stroke();
        }
      },
      valheinR(ctx, p, api) {
        ctx.rotate(p.angle || 0);
        ctx.fillStyle = 'rgba(251, 146, 60, 0.45)';
        ctx.beginPath();
        ctx.ellipse(-7, 0, 9, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.ellipse(1, 0, 8.2, 3.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(4, 0, 3.6, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      valheinRedBoom(ctx, s, a, api) {
        const rad = 14 + (1 - a) * 34;
        ctx.strokeStyle = `rgba(239, 68, 68, ${a})`;
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 5 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(254, 202, 202, ${a * 0.45})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      },
      valheinBluePulse(ctx, s, a, api) {
        const rad = 12 + (1 - a) * 28;
        ctx.strokeStyle = `rgba(56, 189, 248, ${a})`;
        ctx.shadowColor = '#0284c7';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4.2 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
      valheinGoldStun(ctx, s, a, api) {
        const rad = 12 + (1 - a) * 26;
        ctx.strokeStyle = `rgba(250, 204, 21, ${a})`;
        ctx.shadowColor = '#eab308';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 4.6 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 6, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.save();
        ctx.globalAlpha = a;
        drawStarBurst(ctx, s.x, s.y - 6, 16 * a + 4, 4.5, 4, '#fef9c3');
        ctx.restore();
        ctx.shadowBlur = 0;
      },
      valheinDash(ctx, s, a, api) {
        ctx.lineCap = 'round';
        // Vệt lướt áo choàng xanh hoàng gia
        ctx.strokeStyle = `rgba(30, 58, 138, ${a * 0.9})`;
        ctx.shadowColor = '#1d4ed8';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 14 * a;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 14);
        ctx.lineTo(s.ex, s.ey - 14);
        ctx.stroke();
        // Dải viền vàng đồng thợ săn
        ctx.strokeStyle = `rgba(250, 204, 21, ${a})`;
        ctx.shadowColor = '#eab308';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 3.5 * a;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 18);
        ctx.lineTo(s.ex, s.ey - 18);
        ctx.stroke();
        // Khói nhẹ điểm xuất phát
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(203, 213, 225, ${a * 0.42})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 10, 8 + (1 - a) * 14, 0, Math.PI * 2);
        ctx.fill();
      },
      valheinMuzzle(ctx, s, a, api) {
        const ang = typeof s.angle === 'number' ? s.angle : 0;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(ang);
        ctx.fillStyle = `rgba(251, 191, 36, ${a * 0.72})`;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(38 + (1 - a) * 28, -22 - (1 - a) * 12);
        ctx.lineTo(38 + (1 - a) * 28, 22 + (1 - a) * 12);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(226, 232, 240, ${a * 0.4})`;
        ctx.beginPath();
        ctx.arc(16 + (1 - a) * 24, 0, 10 + (1 - a) * 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      valheinSlowHit(ctx, s, a, api) {
        const rad = 10 + (1 - a) * 22;
        ctx.strokeStyle = `rgba(125, 211, 252, ${a})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 3.5 * a;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, rad, rad * 0.65, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.valheinStunned > 0 || ch.stunTimer > 0) {
        return { priority: 440, text: 'CHOÁNG', color: '#facc15' };
      }
      if (ch.valheinSlowed > 0) {
        return { priority: 310, text: 'LÀM CHẬM', color: '#7dd3fc' };
      }
      if (ch.id === 'valhein' && ch.valheinRBuffTimer > 0) {
        return { priority: 295, text: 'BÃO ĐẠN (+TỐC ĐÁNH)', color: '#fbbf24' };
      }
      if (ch.id === 'valhein' && ch.valheinEmpowered) {
        const pal = getCardPalette(ch.valheinPassiveColor || 'gold');
        return { priority: 260, text: `${pal.label} SẴN SÀNG`, color: pal.main };
      }
      return null;
    },
    sfx: {
      valheinAA() {
        this.whoosh(1600, 320, 0.10, 0.22, 1.4);
        this.tone('sawtooth', 260, 75, 0.09, 0.15);
      },
      valheinRed() {
        this.whoosh(1400, 260, 0.22, 0.24, 1.2);
        this.tone('sawtooth', 220, 62, 0.22, 0.18);
      },
      valheinBlue() {
        this.whoosh(2000, 780, 0.15, 0.16, 2.4);
        this.tone('triangle', 680, 1240, 0.18, 0.14);
      },
      valheinGold() {
        this.tone('triangle', 840, 1480, 0.16, 0.18);
        this.tone('square', 420, 680, 0.12, 0.08);
      },
      valheinQ() {
        this.whoosh(1900, 420, 0.18, 0.22, 1.8);
        this.tone('sawtooth', 320, 88, 0.18, 0.16);
      },
      valheinW() {
        this.tone('sine', 720, 1380, 0.20, 0.18);
        this.tone('triangle', 1080, 760, 0.22, 0.14);
      },
      valheinE() {
        this.whoosh(2400, 640, 0.18, 0.22, 2.2);
        this.tone('sine', 960, 1620, 0.11, 0.12);
      },
      valheinR() {
        this.whoosh(1200, 160, 0.30, 0.28, 0.9);
        this.tone('sawtooth', 190, 48, 0.28, 0.22);
        this.tone('square', 420, 110, 0.14, 0.10);
      }
    }
  });
})();