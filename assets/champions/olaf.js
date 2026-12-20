(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Cụm lông thú trắng xám xù (viền vai, cổ giáp tay, cổ ủng)
  function drawFurTuft(c, x, y, rx, ry, rot, flash, spikes) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    if (flash) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    }

    const n = spikes || 10;
    c.fillStyle = '#738087';
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const aMid = ((i + 0.5) / n) * Math.PI * 2;
      const ox = Math.cos(a0) * (rx * 1.18);
      const oy = Math.sin(a0) * (ry * 1.24);
      const ix = Math.cos(aMid) * (rx * 0.72);
      const iy = Math.sin(aMid) * (ry * 0.74);
      if (i === 0) c.moveTo(ox, oy);
      else c.lineTo(ox, oy);
      c.lineTo(ix, iy);
    }
    c.closePath();
    c.fill();

    c.fillStyle = '#d3dcde';
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const aMid = ((i + 0.5) / n) * Math.PI * 2;
      const ox = Math.cos(a0) * (rx * 0.94);
      const oy = Math.sin(a0) * (ry * 0.95) - ry * 0.1;
      const ix = Math.cos(aMid) * (rx * 0.56);
      const iy = Math.sin(aMid) * (ry * 0.55) - ry * 0.1;
      if (i === 0) c.moveTo(ox, oy);
      else c.lineTo(ox, oy);
      c.lineTo(ix, iy);
    }
    c.closePath();
    c.fill();

    c.fillStyle = '#f1f5f6';
    c.beginPath();
    c.ellipse(-rx * 0.18, -ry * 0.28, rx * 0.48, ry * 0.34, -0.15, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Biểu tượng rìu Viking thép rèn xám đen khắc cổ ngữ ngôi sao (dùng cho tay, ném Q và cắm đất)
  function drawVikingAxe(c, ax, ay, rot, glowMode, flash, sc) {
    c.save();
    c.translate(ax, ay);
    c.rotate(rot);
    const s = sc || 1;
    c.scale(s, s);

    if (!flash) {
      if (glowMode === 'ragnarok') {
        c.shadowColor = '#ef4444';
        c.shadowBlur = 13;
      } else if (glowMode === 'frost') {
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 12;
      }
    }

    // Cán gỗ sẫm quấn dây da nâu + nút gỗ lồi trên đỉnh mắt rìu
    c.strokeStyle = flash ? '#ffffff' : '#3d2e22';
    c.lineWidth = 4.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 12);
    c.lineTo(0, -23.5);
    c.stroke();

    if (!flash) {
      c.strokeStyle = '#684e38';
      c.lineWidth = 1.6;
      for (let i = 1; i <= 9; i += 3.6) {
        c.beginPath();
        c.moveTo(-2.1, i);
        c.lineTo(2.1, i - 1.4);
        c.stroke();
      }
      // Đầu gỗ tròn lộ ra trên sống rìu
      c.fillStyle = '#6e4f34';
      c.beginPath();
      c.ellipse(0, -23.2, 2.3, 1.3, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Khối búa/ngạnh sau (vuông vát góc)
    c.fillStyle = flash ? '#ffffff' : (glowMode === 'ragnarok' ? '#6c241b' : '#38434b');
    c.beginPath();
    c.moveTo(-1, -22.2);
    c.lineTo(-8.8, -20.8);
    c.lineTo(-9.6, -13.0);
    c.lineTo(-1, -13.6);
    c.closePath();
    c.fill();
    if (!flash) {
      c.strokeStyle = glowMode === 'ragnarok' ? '#fb923c' : '#7b8c97';
      c.lineWidth = 0.85;
      c.stroke();
    }

    // Lưỡi rìu thép bản cong lớn kiểu rìu râu Viking
    if (flash) {
      c.fillStyle = '#ffffff';
    } else if (glowMode === 'ragnarok') {
      const bg = c.createLinearGradient(0, -20, 18, -12);
      bg.addColorStop(0, '#5a1e18');
      bg.addColorStop(0.55, '#b91c1c');
      bg.addColorStop(1, '#fdba74');
      c.fillStyle = bg;
    } else if (glowMode === 'frost') {
      const bg = c.createLinearGradient(0, -20, 18, -12);
      bg.addColorStop(0, '#364958');
      bg.addColorStop(0.6, '#5c7c92');
      bg.addColorStop(1, '#bae6fd');
      c.fillStyle = bg;
    } else {
      const bg = c.createLinearGradient(0, -20, 18, -12);
      bg.addColorStop(0, '#2e3840');
      bg.addColorStop(0.55, '#52616c');
      bg.addColorStop(1, '#9fb0bc');
      c.fillStyle = bg;
    }

    c.beginPath();
    c.moveTo(0.8, -22.4);
    c.quadraticCurveTo(9.5, -24.5, 14.2, -31.5);
    c.quadraticCurveTo(18.6, -18.5, 15.8, -5.2);
    c.quadraticCurveTo(8.5, -11.2, 0.8, -13.0);
    c.closePath();
    c.fill();

    if (!flash) {
      // Mép lưỡi vát sáng sắc lẹm
      c.strokeStyle = glowMode === 'ragnarok' ? '#fed7aa' : (glowMode === 'frost' ? '#e0f2fe' : '#c6d4dc');
      c.lineWidth = 1.35;
      c.beginPath();
      c.moveTo(14.2, -31.5);
      c.quadraticCurveTo(18.4, -18.5, 15.8, -5.2);
      c.stroke();

      // Khung cổ ngữ & hoa văn ngôi sao 8 cánh khắc trên mặt rìu
      c.fillStyle = 'rgba(20, 26, 30, 0.52)';
      c.fillRect(4.4, -20.6, 6.2, 6.2);
      c.strokeStyle = glowMode === 'ragnarok' ? '#fde047' : (glowMode === 'frost' ? '#7dd3fc' : '#8ea0ab');
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(7.5, -20.0);
      c.lineTo(7.5, -15.0);
      c.moveTo(5.0, -17.5);
      c.lineTo(10.0, -17.5);
      c.moveTo(5.6, -19.4);
      c.lineTo(9.4, -15.6);
      c.moveTo(9.4, -19.4);
      c.lineTo(5.6, -15.6);
      c.stroke();
      // Đai sắt ôm giữa cán rìu
      c.fillStyle = '#262f36';
      c.fillRect(-2.4, -22.2, 4.8, 9.2);
    }

    c.shadowBlur = 0;
    c.restore();
  }

  // Vẽ mặt khóa thắt lưng sắt bát giác nổi
  function drawOctagonBuckle(c, x, y, r) {
    c.fillStyle = '#232a30';
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();

    c.fillStyle = '#5e6b75';
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = x + Math.cos(a) * (r * 0.82);
      const py = y + Math.sin(a) * (r * 0.82);
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();

    c.fillStyle = '#2f3840';
    c.beginPath();
    c.arc(x, y, r * 0.45, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#9aa8b3';
    c.beginPath();
    c.arc(x - r * 0.1, y - r * 0.1, r * 0.18, 0, Math.PI * 2);
    c.fill();
  }

  // Vẽ bím râu cam tết dày buộc vòng da
  function drawBeardBraid(c, x, y, dx, len, w, flash) {
    c.save();
    if (flash) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(x - w * 0.5, y);
      c.lineTo(x + w * 0.5, y);
      c.lineTo(x + dx, y + len);
      c.closePath();
      c.fill();
      c.restore();
      return;
    }

    const segs = 4;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const cx0 = x + dx * t0;
      const cy0 = y + len * t0;
      const cx1 = x + dx * t1;
      const cy1 = y + len * t1;
      const sw = w * (1 - t0 * 0.35);

      c.fillStyle = i % 2 === 0 ? '#e06e14' : '#f5951d';
      c.beginPath();
      c.ellipse((cx0 + cx1) * 0.5 - sw * 0.18, (cy0 + cy1) * 0.5, sw * 0.52, (len / segs) * 0.62, 0.25, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = i % 2 === 0 ? '#b84b0d' : '#d96b12';
      c.beginPath();
      c.ellipse((cx0 + cx1) * 0.5 + sw * 0.18, (cy0 + cy1) * 0.5, sw * 0.48, (len / segs) * 0.6, -0.25, 0, Math.PI * 2);
      c.fill();
    }

    // Dây da buộc bím & chóp tóc bung
    const bx = x + dx * 0.78;
    const by = y + len * 0.78;
    c.fillStyle = '#2d211b';
    c.fillRect(bx - w * 0.38, by - 1.4, w * 0.76, 2.8);
    c.fillStyle = '#f59e0b';
    c.beginPath();
    c.moveTo(bx - w * 0.28, by + 1.4);
    c.lineTo(bx + w * 0.28, by + 1.4);
    c.lineTo(x + dx + 0.5, y + len + 4);
    c.closePath();
    c.fill();
    c.restore();
  }

  window.registerChampion({
    id: 'olaf',
    label: 'Olaf',
    info: { role: 'Đấu Sĩ / Càn Lướt', res: 'ĐIÊN CUỒNG', hp: 1080, ad: 64, arm: 34, as: 0.78, spells: ['flash', 'barrier'] },
    growth: { hpG: 95, adG: 4.2, asG: 0.028, armG: 3.8, mrG: 2.0 },
    skills: {
      P: { name: 'Điên Cuồng', meta: 'Nội tại | Càng thấp máu càng mạnh', desc: 'Máu càng thấp, Olaf nhận tối đa +58% Tốc Độ Đánh và +14% Hút Máu (đạt đỉnh khi dưới 30% máu).' },
      Q: { name: 'Phóng Rìu (Q)', meta: 'Hồi: 7.0s | Xuyên qua cả lính & tướng', desc: 'Ném rìu băng xuyên qua lính và tướng gây sát thương (tăng theo cấp + 45% SMCK), Làm Chậm 30% và giảm 18% Giáp. Đi tới nhặt rìu giảm ngay 4.5s hồi chiêu!' },
      W: { name: 'Nổi Khùng (W)', meta: 'Hồi: 13s | Đẩy trụ cực nhanh', desc: 'Tăng +38% Tốc Độ Đánh trong 4s, tạo Lá Chắn (tăng theo cấp + 15% Máu đã mất) trong 2.5s và tái tạo đòn đánh thường.' },
      E: { name: 'Bổ Củi (E)', meta: 'Hồi: 8.5s | Hạ gục lính hoàn trả máu tiêu hao', desc: 'Bổ rìu sấm sét gây Sát Thương Chuẩn (tăng theo cấp + 30% SMCK) lên tướng hoặc lính địch. Hạ gục mục tiêu sẽ không bị mất máu bản thân; đánh thường giảm 0.85s hồi chiêu.' },
      R: { name: 'Tận Thế Ragnarok (R)', meta: 'Hồi: 34s | Miễn nhiễm khống chế', desc: 'Nội tại: +8 Giáp & Kháng phép. Kích hoạt: Giải và Miễn Nhiễm Khống Chế 3.2s, nhận SMCK tăng theo cấp và +28% Tốc chạy lao tới tướng địch.' }
    },
    portraitBg: '#162c35',
    drawPortrait(c) {
      c.save();

      // 1. Nền bão biển Freljord xanh xám lạnh + luồng sáng mặt trời sau mây
      const sky = c.createRadialGradient(72, 10, 4, 52, 38, 86);
      sky.addColorStop(0, '#f4efcc');
      sky.addColorStop(0.22, '#7d9da3');
      sky.addColorStop(0.55, '#2b4d58');
      sky.addColorStop(1, '#0e1e24');
      c.fillStyle = sky;
      c.fillRect(0, 0, 96, 96);

      // Bóng mũi thuyền rồng Viking mờ trong sương bên trái
      c.fillStyle = 'rgba(13, 27, 34, 0.72)';
      c.beginPath();
      c.moveTo(0, 96);
      c.lineTo(0, 42);
      c.quadraticCurveTo(10, 26, 6, 12);
      c.lineTo(13, 14);
      c.quadraticCurveTo(21, 18, 17, 29);
      c.quadraticCurveTo(12, 46, 20, 96);
      c.closePath();
      c.fill();

      // Các vệt mưa bão chéo nhẹ
      c.strokeStyle = 'rgba(215, 232, 235, 0.14)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(10, 0); c.lineTo(28, 96);
      c.moveTo(42, 0); c.lineTo(58, 96);
      c.moveTo(78, 0); c.lineTo(94, 96);
      c.stroke();

      // 2. Mái tóc cam rực xù rộng tung bay sau mũ và vai
      const maneGrad = c.createRadialGradient(48, 36, 12, 48, 42, 40);
      maneGrad.addColorStop(0, '#f59e0b');
      maneGrad.addColorStop(0.55, '#c45312');
      maneGrad.addColorStop(1, '#592910');
      c.fillStyle = maneGrad;
      c.beginPath();
      c.moveTo(16, 48);
      c.lineTo(11, 32);
      c.lineTo(22, 34);
      c.lineTo(18, 19);
      c.lineTo(31, 22);
      c.lineTo(48, 11);
      c.lineTo(66, 20);
      c.lineTo(80, 18);
      c.lineTo(75, 34);
      c.lineTo(86, 36);
      c.lineTo(78, 52);
      c.lineTo(84, 66);
      c.lineTo(14, 66);
      c.closePath();
      c.fill();

      // 3. Vai cơ bắp để trần & áo gi-lê da/sắt đen xám cổ V
      const skinGrad = c.createLinearGradient(12, 60, 84, 96);
      skinGrad.addColorStop(0, '#f0be96');
      skinGrad.addColorStop(0.55, '#cf895f');
      skinGrad.addColorStop(1, '#8c4e2e');
      c.fillStyle = skinGrad;
      c.beginPath();
      c.moveTo(2, 96);
      c.quadraticCurveTo(8, 66, 28, 62);
      c.lineTo(68, 62);
      c.quadraticCurveTo(88, 66, 94, 96);
      c.closePath();
      c.fill();

      // Áo gi-lê đen xám hai bên ngực
      c.fillStyle = '#22282d';
      c.beginPath();
      c.moveTo(20, 62);
      c.lineTo(41, 62);
      c.lineTo(48, 96);
      c.lineTo(16, 96);
      c.closePath();
      c.moveTo(55, 62);
      c.lineTo(76, 62);
      c.lineTo(80, 96);
      c.lineTo(48, 96);
      c.closePath();
      c.fill();
      // Viền dây chéo đan ngực
      c.strokeStyle = '#5c4a3a';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(43, 86); c.lineTo(53, 92);
      c.moveTo(53, 86); c.lineTo(43, 92);
      c.stroke();

      // Viền lông thú trắng xám xù trên hai vai
      drawFurTuft(c, 22, 66, 11, 7.5, -0.35, false, 12);
      drawFurTuft(c, 74, 66, 11, 7.5, 0.35, false, 12);

      // 4. Khuôn mặt gào thét dữ dội
      c.fillStyle = '#d99166';
      c.beginPath();
      c.ellipse(48, 44, 15.5, 16.5, 0, 0, Math.PI * 2);
      c.fill();
      // Bóng mắt tối dưới vành mũ
      c.fillStyle = 'rgba(42, 18, 12, 0.72)';
      c.fillRect(34, 36.5, 28, 7);
      // Cặp mắt dữ tợn ánh sáng trắng vàng
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.ellipse(40.5, 40.5, 2.5, 1.3, 0.25, 0, Math.PI * 2);
      c.ellipse(55.5, 40.5, 2.5, 1.3, -0.25, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#18100d';
      c.beginPath();
      c.arc(40.5, 40.5, 0.9, 0, Math.PI * 2);
      c.arc(55.5, 40.5, 0.9, 0, Math.PI * 2);
      c.fill();
      // Sống mũi cơ bắp
      c.fillStyle = '#b97148';
      c.beginPath();
      c.moveTo(45, 40);
      c.lineTo(51, 40);
      c.lineTo(52, 46.5);
      c.lineTo(44, 46.5);
      c.closePath();
      c.fill();

      // 5. Bộ râu cam rực & hai bím râu tết dày rủ xuống ngực
      c.fillStyle = '#c85210';
      c.beginPath();
      c.moveTo(28, 44);
      c.lineTo(68, 44);
      c.lineTo(74, 72);
      c.lineTo(48, 86);
      c.lineTo(22, 72);
      c.closePath();
      c.fill();
      // Lớp sợi râu cam sáng bung ra hai bên má
      c.fillStyle = '#f28718';
      c.beginPath();
      c.moveTo(31, 44); c.lineTo(22, 62); c.lineTo(35, 58); c.closePath();
      c.moveTo(65, 44); c.lineTo(74, 62); c.lineTo(61, 58); c.closePath();
      c.fill();

      // Miệng mở to gào thét lộ hai hàm răng trắng
      c.fillStyle = '#380a09';
      c.beginPath();
      c.roundRect(41.5, 47.8, 13, 10.5, 3);
      c.fill();
      c.fillStyle = '#7f1d1d';
      c.beginPath();
      c.ellipse(48, 55.8, 4.8, 2.2, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f5f0e1';
      c.fillRect(42.5, 48.2, 11, 2.5);
      c.fillRect(43.2, 55.6, 9.6, 2.0);
      c.strokeStyle = '#9e8f7b';
      c.lineWidth = 0.7;
      for (let tx = 44.8; tx <= 51.2; tx += 2.2) {
        c.beginPath();
        c.moveTo(tx, 48.2); c.lineTo(tx, 50.7);
        c.stroke();
      }

      // Ria mép cam cong rậm ôm quanh miệng gào
      c.fillStyle = '#ee8219';
      c.beginPath();
      c.moveTo(48, 45.2);
      c.quadraticCurveTo(36, 44.5, 33, 59);
      c.quadraticCurveTo(38, 55, 42, 48.5);
      c.lineTo(54, 48.5);
      c.quadraticCurveTo(58, 55, 63, 59);
      c.quadraticCurveTo(60, 44.5, 48, 45.2);
      c.closePath();
      c.fill();

      // Hai bím râu cam tết dày rủ xuống ngực
      drawBeardBraid(c, 39, 58, -4, 24, 11, false);
      drawBeardBraid(c, 57, 58, 4, 24, 11, false);

      // 6. Cặp sừng sắt đen than thon dài vểnh lên hai bên
      for (const side of [-1, 1]) {
        const hx = 48 + side * 17;
        const hy = 29;
        const hGrad = c.createLinearGradient(hx, hy - 8, 48 + side * 44, 10);
        hGrad.addColorStop(0, '#14181c');
        hGrad.addColorStop(0.45, '#3b464e');
        hGrad.addColorStop(0.85, '#1d2429');
        hGrad.addColorStop(1, '#090c0f');
        c.fillStyle = hGrad;
        c.beginPath();
        c.moveTo(hx, hy + 5.5);
        c.quadraticCurveTo(48 + side * 32, 30, 48 + side * 45, 11.5);
        c.quadraticCurveTo(48 + side * 32, 21, hx, hy - 5.2);
        c.closePath();
        c.fill();
        // Mép ánh thép trên sống sừng & các rãnh vòng kim loại
        c.strokeStyle = 'rgba(182, 198, 210, 0.72)';
        c.lineWidth = 1.25;
        c.beginPath();
        c.moveTo(hx + side * 1, hy - 4.2);
        c.quadraticCurveTo(48 + side * 31, 21, 48 + side * 44, 12.2);
        c.stroke();
        c.strokeStyle = 'rgba(16, 20, 24, 0.7)';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(48 + side * 24, 22); c.lineTo(48 + side * 25.5, 31);
        c.moveTo(48 + side * 31, 19.5); c.lineTo(48 + side * 32.5, 27);
        c.stroke();
      }

      // 7. Mũ sắt Viking tối màu khắc nổi & đinh tán lớn giữa mày (không che mũi)
      const helmGrad = c.createRadialGradient(48, 21, 4, 48, 30, 24);
      helmGrad.addColorStop(0, '#788995');
      helmGrad.addColorStop(0.55, '#3b464e');
      helmGrad.addColorStop(1, '#1a2024');
      c.fillStyle = helmGrad;
      c.beginPath();
      c.arc(48, 34, 19, Math.PI, Math.PI * 2);
      c.lineTo(67, 46);
      c.lineTo(61, 56);
      c.lineTo(59, 41);
      c.lineTo(48, 37);
      c.lineTo(37, 41);
      c.lineTo(35, 56);
      c.lineTo(29, 46);
      c.closePath();
      c.fill();

      // Vành sống mày, sống dọc giữa mũ & đinh tán tròn lớn
      c.strokeStyle = '#9aaab5';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(48, 15.5); c.lineTo(48, 34);
      c.moveTo(30, 35); c.quadraticCurveTo(48, 29, 66, 35);
      c.stroke();
      c.strokeStyle = '#181e22';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(29.5, 36.5); c.quadraticCurveTo(48, 30.8, 66.5, 36.5);
      c.stroke();

      // Đinh tán lớn giữa trán & vòng sắt gốc sừng
      c.fillStyle = '#252c31';
      c.beginPath();
      c.arc(48, 29.5, 3.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#8b9ba6';
      c.beginPath();
      c.arc(47.2, 28.6, 1.8, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#1d2328';
      c.beginPath();
      c.ellipse(31, 29, 3.2, 5.2, -0.15, 0, Math.PI * 2);
      c.ellipse(65, 29, 3.2, 5.2, 0.15, 0, Math.PI * 2);
      c.fill();

      // Góc lưỡi rìu sắt ló nhẹ ở mép dưới trái & vài hạt tuyết bão bay
      drawVikingAxe(c, 5, 96, 0.25, 'none', false, 0.95);
      c.fillStyle = 'rgba(240, 248, 250, 0.78)';
      c.beginPath();
      c.arc(16, 62, 1.4, 0, Math.PI * 2);
      c.arc(28, 76, 1.2, 0, Math.PI * 2);
      c.arc(82, 56, 1.5, 0, Math.PI * 2);
      c.arc(72, 26, 1.1, 0, Math.PI * 2);
      c.fill();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#421610';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb923c'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 34); c.lineTo(24, 12); c.lineTo(36, 34); c.closePath(); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#102e42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#bae6fd'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 42); c.lineTo(38, 16); c.stroke(); c.fillStyle = '#7dd3fc'; c.beginPath(); c.arc(36, 18, 13, -0.7, 1.5); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#3d1c10';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb923c'; c.lineWidth = 4; c.beginPath(); c.arc(w/2, h/2, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.fillRect(24, 16, 8, 24); c.fillRect(16, 24, 24, 8);
      } else if (slot === 'E') {
        c.fillStyle = '#241e42';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 8); c.lineTo(18, 28); c.lineTo(30, 28); c.lineTo(22, 48); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#4a120c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ff5733'; c.lineWidth = 4; c.beginPath(); c.arc(28, 30, 14, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#fde047'; c.beginPath(); c.moveTo(14, 22); c.lineTo(10, 10); c.moveTo(42, 22); c.lineTo(46, 10); c.stroke();
      }
    },
    getScale: ch => (ch.rBuffTimer > 0 ? 1.12 : 1.0),
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1);
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 7, 25 * shScale, 12 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.rBuffTimer > 0) {
        const pulse = 36 + Math.sin(performance.now() * 0.015) * 4;
        const rg = c.createRadialGradient(0, -18, 6, 0, -18, pulse + 10);
        rg.addColorStop(0, 'rgba(255, 80, 30, 0.5)'); rg.addColorStop(1, 'rgba(255, 40, 10, 0)');
        c.fillStyle = rg; c.beginPath(); c.arc(0, -18 - ch.airborneZ, pulse + 10, 0, Math.PI * 2); c.fill();
      }
      if (ch.shield > 0) {
        c.strokeStyle = 'rgba(253, 224, 71, 0.88)'; c.fillStyle = 'rgba(253, 224, 71, 0.14)'; c.lineWidth = 2.4;
        c.beginPath(); c.arc(0, -18 - ch.airborneZ, 35, 0, Math.PI * 2); c.fill(); c.stroke();
      }

      c.translate(0, -ch.airborneZ);
      const scaleR = api.getChampScale(ch);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.4;
      const stride = Math.sin(ch.walkCycle) * 6.5;
      const wave = Math.sin(performance.now() * 0.011) * 2.8;
      const flash = ch.hurtFlash > 0;
      const isR = ch.rBuffTimer > 0;
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.45 * ch.aaSwingDir : 0;
      const axeGlow = isR ? 'ragnarok' : 'none';
      c.scale(flip * scaleR, scaleR);

      // === LAYER 1: Cánh tay trái (quấn dây da tối) & rìu phụ phía sau ===
      c.strokeStyle = flash ? '#ffffff' : '#c9845b';
      c.lineWidth = 7.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-12, -31 + bob);
      c.lineTo(-20, -25 + bob);
      c.stroke();
      c.strokeStyle = flash ? '#ffffff' : '#2d3337';
      c.lineWidth = 6.2;
      c.beginPath();
      c.moveTo(-20, -25 + bob);
      c.lineTo(-25, -19 + bob);
      c.stroke();
      if (!ch.axeOut) {
        drawVikingAxe(c, -25, -19 + bob, -0.85 - swing * 0.85, axeGlow, flash, 0.96);
      }

      // === LAYER 2: Mái tóc cam rực xù rộng tung bay sau đầu & cổ ===
      if (!flash) {
        c.fillStyle = '#c45312';
        c.beginPath();
        c.moveTo(-10, -34 + bob);
        c.lineTo(-23 + wave * 0.5, -43 + bob);
        c.lineTo(-16, -46 + bob);
        c.lineTo(-21 + wave * 0.4, -55 + bob);
        c.lineTo(-10, -52 + bob);
        c.lineTo(-2, -60 + bob);
        c.lineTo(10, -53 + bob);
        c.lineTo(17, -45 + bob);
        c.lineTo(14, -32 + bob);
        c.closePath();
        c.fill();
        c.fillStyle = '#f28718';
        c.beginPath();
        c.moveTo(-10, -36 + bob);
        c.lineTo(-19 + wave * 0.4, -44 + bob);
        c.lineTo(-12, -52 + bob);
        c.lineTo(-1, -56 + bob);
        c.lineTo(9, -50 + bob);
        c.closePath();
        c.fill();
      }

      // === LAYER 3: Đùi trần cơ bắp, ủng da nâu & cổ lông thú trắng xám ===
      // Chân sau (trái khung hình)
      c.fillStyle = flash ? '#ffffff' : '#c68259';
      c.beginPath();
      c.roundRect(-13 - stride * 0.35, -14, 10, 12, 4);
      c.fill();
      c.fillStyle = flash ? '#ffffff' : '#322620';
      c.beginPath();
      c.roundRect(-14 - stride * 0.45, -2, 11.5, 9.5, 2.5);
      c.fill();
      drawFurTuft(c, -8.5 - stride * 0.4, -2.5, 7.2, 4.0, -0.1, flash, 9);

      // Chân trước (phải khung hình)
      c.fillStyle = flash ? '#ffffff' : '#dea076';
      c.beginPath();
      c.roundRect(4 + stride * 0.35, -14, 10.5, 12, 4);
      c.fill();
      c.fillStyle = flash ? '#ffffff' : '#3f3028';
      c.beginPath();
      c.roundRect(4 + stride * 0.45, -2, 12.0, 9.8, 2.5);
      c.fill();
      drawFurTuft(c, 10 + stride * 0.4, -2.5, 7.4, 4.2, 0.1, flash, 9);

      // Khố da thú rách màu xám đen rủ xuống giữa đùi
      c.fillStyle = flash ? '#ffffff' : '#2a2d2f';
      c.beginPath();
      c.moveTo(-11, -15 + bob);
      c.lineTo(11, -15 + bob);
      c.lineTo(12, -6 + bob);
      c.lineTo(6, -9 + bob);
      c.lineTo(1, -2.5 + bob);
      c.lineTo(-4, -8.5 + bob);
      c.lineTo(-10, -3.5 + bob);
      c.closePath();
      c.fill();

      // === LAYER 4: Thân trên cơ bắp, gi-lê đen xám cổ V viền lông thú & đai sắt ===
      c.fillStyle = flash ? '#ffffff' : '#d8956a';
      c.beginPath();
      c.moveTo(-15, -34 + bob);
      c.lineTo(15, -34 + bob);
      c.lineTo(12, -14 + bob);
      c.lineTo(-12, -14 + bob);
      c.closePath();
      c.fill();

      // Áo gi-lê da/sắt đen xám hai bên ngực (để hở giữa ngực chữ V)
      if (!flash) {
        c.fillStyle = '#22282d';
        c.beginPath();
        c.moveTo(-15, -34 + bob);
        c.lineTo(-3.5, -34 + bob);
        c.lineTo(0, -17 + bob);
        c.lineTo(-12.5, -17 + bob);
        c.closePath();
        c.moveTo(15, -34 + bob);
        c.lineTo(3.5, -34 + bob);
        c.lineTo(0, -17 + bob);
        c.lineTo(12.5, -17 + bob);
        c.closePath();
        c.fill();
        // Dây đan giữa ngực
        c.strokeStyle = '#634d39';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-2.5, -24 + bob); c.lineTo(2.5, -20 + bob);
        c.moveTo(2.5, -24 + bob); c.lineTo(-2.5, -20 + bob);
        c.stroke();
      }

      // Viền lông thú trắng xám xù hai bên vai
      drawFurTuft(c, -13.5, -32 + bob, 6.8, 5.2, -0.35, flash, 9);
      drawFurTuft(c, 13.5, -32 + bob, 6.8, 5.2, 0.35, flash, 9);

      // Đai da nâu nạm đĩa sắt tròn & khóa bát giác nổi ở giữa
      c.fillStyle = flash ? '#ffffff' : '#2a1f19';
      c.beginPath();
      c.roundRect(-13.5, -18.5 + bob, 27, 6.2, 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#6e7c86';
        for (const dx of [-9.5, -5.2, 8.2, 11.4]) {
          c.beginPath();
          c.arc(dx, -15.4 + bob, 1.9, 0, Math.PI * 2);
          c.fill();
        }
        drawOctagonBuckle(c, 1.6, -15.4 + bob, 4.9);
      }

      // === LAYER 5: Đầu, mặt gào thét, bím râu cam, mũ sắt Viking & sừng đen ===
      c.fillStyle = flash ? '#ffffff' : '#da956a';
      c.beginPath();
      c.arc(1, -42.5 + bob, 9.6, 0, Math.PI * 2);
      c.fill();

      if (!flash) {
        // Vùng bóng mắt & mắt sáng dữ tợn
        c.fillStyle = 'rgba(42, 18, 12, 0.72)';
        c.fillRect(-5, -45.2 + bob, 13.5, 4.2);
        c.fillStyle = '#fef08a';
        c.beginPath();
        c.arc(-0.5, -43.2 + bob, 1.25, 0, Math.PI * 2);
        c.arc(5.5, -43.2 + bob, 1.25, 0, Math.PI * 2);
        c.fill();

        // Miệng gào thét mở rộng lộ răng
        c.fillStyle = '#3a0b09';
        c.beginPath();
        c.roundRect(-0.5, -39.8 + bob, 6.8, 5.2, 1.8);
        c.fill();
        c.fillStyle = '#f5f0e1';
        c.fillRect(0.2, -39.5 + bob, 5.4, 1.5);
        c.fillRect(0.6, -35.8 + bob, 4.6, 1.1);
      }

      // Râu quai nón & ria mép cam + hai bím râu tết buộc vòng da
      c.fillStyle = flash ? '#ffffff' : '#e06e14';
      c.beginPath();
      c.moveTo(-8, -41 + bob);
      c.lineTo(10, -41 + bob);
      c.lineTo(8, -32 + bob);
      c.lineTo(1, -29 + bob);
      c.lineTo(-6, -32 + bob);
      c.closePath();
      c.fill();
      drawBeardBraid(c, -2.5, -33.5 + bob, -1.8, 13.5, 5.8, flash);
      drawBeardBraid(c, 5.5, -33.5 + bob, 2.2, 13.5, 5.8, flash);

      // Sừng sắt đen than dài cong rộng & vểnh nhọn lên
      for (const side of [-1, 1]) {
        const bx = 1 + side * 9.5;
        const by = -47.2 + bob;
        c.fillStyle = flash ? '#ffffff' : '#1b2227';
        c.beginPath();
        c.moveTo(bx, by + 3.0);
        c.quadraticCurveTo(bx + side * 10, by + 1.5, bx + side * 17.5, by - 10.5);
        c.quadraticCurveTo(bx + side * 9.5, by - 4.5, bx, by - 3.0);
        c.closePath();
        c.fill();
        if (!flash) {
          c.strokeStyle = '#92a4b0';
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(bx + side * 0.5, by - 2.3);
          c.quadraticCurveTo(bx + side * 9.5, by - 4.2, bx + side * 16.5, by - 9.8);
          c.stroke();
        }
      }

      // Mũ sắt Viking tối màu khắc nổi & đinh tán tròn giữa mày
      c.fillStyle = flash ? '#ffffff' : '#3a464e';
      c.beginPath();
      c.arc(1, -45.5 + bob, 10.6, Math.PI, Math.PI * 2);
      c.lineTo(11.6, -40.5 + bob);
      c.lineTo(9.0, -37.2 + bob);
      c.lineTo(7.4, -42.5 + bob);
      c.lineTo(1, -44.2 + bob);
      c.lineTo(-5.4, -42.5 + bob);
      c.lineTo(-7.0, -37.2 + bob);
      c.lineTo(-9.6, -40.5 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#8fa0ab';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(1, -55.8 + bob); c.lineTo(1, -45.5 + bob);
        c.moveTo(-9, -45.2 + bob); c.quadraticCurveTo(1, -48.5 + bob, 11, -45.2 + bob);
        c.stroke();
        c.fillStyle = '#20262b';
        c.beginPath();
        c.arc(1, -48.0 + bob, 2.0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#a0b0ba';
        c.beginPath();
        c.arc(0.6, -48.4 + bob, 0.9, 0, Math.PI * 2);
        c.fill();
      }

      // === LAYER 6: Tay phải cơ bắp, cổ lông trắng xám, giáp sắt cẳng tay & rìu chính ===
      c.strokeStyle = flash ? '#ffffff' : '#dea076';
      c.lineWidth = 8.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(11.5, -31 + bob);
      c.lineTo(16.8, -23.5 + bob);
      c.stroke();

      // Cổ lông thú trắng xám ngay sau giáp tay
      drawFurTuft(c, 16.5, -23 + bob, 5.4, 3.6, 0.55, flash, 8);

      // Giáp cẳng tay sắt dày có đinh tán
      c.strokeStyle = flash ? '#ffffff' : '#3d4850';
      c.lineWidth = 7.4;
      c.beginPath();
      c.moveTo(16.8, -22 + bob);
      c.lineTo(18.5, -16 + bob);
      c.stroke();
      if (!flash) {
        c.strokeStyle = '#8fa0ab';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(14.5, -20.5 + bob); c.lineTo(19.8, -21.5 + bob);
        c.stroke();
      }

      // Bàn tay nắm chặt rìu chiến Viking chính
      c.fillStyle = flash ? '#ffffff' : '#d8956a';
      c.beginPath();
      c.arc(18.8, -15.5 + bob, 3.4, 0, Math.PI * 2);
      c.fill();
      drawVikingAxe(c, 18.8, -15.5 + bob, 0.58 + swing, axeGlow, flash, 1.0);

      c.restore();
    },
    groundFx: [
      {
        order: 230,
        draw(ctx, api) {
        for (const a of api.state.axesOnGround) {
          ctx.save(); ctx.translate(a.x, a.y);
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 4, 24, 12, 0, 0, Math.PI * 2); ctx.stroke();
          drawVikingAxe(ctx, 0, 2, -0.45, 'frost', false, 0.92);
          ctx.restore();
        }
        }
      }
    ],
    projectiles: {
      axe(ctx, p, api) {
        ctx.rotate(p.spin);
        drawVikingAxe(ctx, 0, 4, 0, 'frost', false, 0.96);
      }
    },
    slashFx: {
      axeSlash(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(186,230,253,${a})`, s.crit ? 6.5 : 4.5, 44);
      },
      thunder(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(s.x - 10, s.y - 150); ctx.lineTo(s.x + 12, s.y - 95); ctx.lineTo(s.x - 8, s.y - 48); ctx.lineTo(s.x, s.y - 10); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.rBuffTimer > 0 ? { priority: 220, text: 'MIỄN NHIỄM KHỐNG CHẾ', color: '#ff6b4a' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: clamp((1 - hpPct) / 0.7, 0, 1), color: '#f97316' };
    },
    sfx: {
      axeThrow() { this.whoosh(750, 380, 0.25, 0.22, 2.8); this.tone('sawtooth', 260, 140, 0.16, 0.1); },
      axeHit() { this.tone('triangle', 170, 55, 0.18, 0.28); this.whoosh(900, 200, 0.12, 0.22, 1.6); },
      axePickup() { this.tone('sine', 640, 1180, 0.12, 0.16); },
      ragnarok() { this.tone('sawtooth', 140, 290, 0.52, 0.24); this.tone('square', 95, 65, 0.55, 0.16); this.whoosh(500, 1800, 0.45, 0.26, 1.8); }
    }
  });
})();