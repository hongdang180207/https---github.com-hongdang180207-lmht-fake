(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Vẽ Quỷ Kiếm Azakana (gốc tím ma mị có cổ ngữ chuyển sang mũi đỏ rực)
  function drawAzakanaBlade(c, px, py, rot, isAz, wave, flash) {
    c.save();
    c.translate(px, py);
    c.rotate(rot);

    // Tua rua đỏ rủ từ đốc kiếm
    if (!flash) {
      c.strokeStyle = '#dc2626';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-11, 0);
      c.quadraticCurveTo(-17, 3 + wave * 0.4, -20, 6 + wave * 0.6);
      c.stroke();
      c.fillStyle = '#ff2a55';
      c.beginPath();
      c.arc(-20.5, 6.2 + wave * 0.6, 1.4, 0, Math.PI * 2);
      c.fill();
    }

    // Chuôi kiếm tối màu bọc đỏ thẫm
    c.fillStyle = flash ? '#ffffff' : '#2a1a1f';
    c.fillRect(-10.5, -2.0, 11.5, 4.0);
    if (!flash) {
      c.strokeStyle = '#8b1e2c';
      c.lineWidth = 0.9;
      for (let i = -8; i <= -1; i += 3.2) {
        c.beginPath();
        c.moveTo(i, -2.0);
        c.lineTo(i + 1.4, 2.0);
        c.stroke();
      }
      // Đốc nhọn đồng tối
      c.fillStyle = '#6c5a4e';
      c.beginPath();
      c.moveTo(-11.5, -2.8);
      c.lineTo(-9.2, -2.0);
      c.lineTo(-9.2, 2.0);
      c.lineTo(-11.5, 2.8);
      c.closePath();
      c.fill();
    }

    // Ngạnh khuyết đặc trưng quanh chắn tay Quỷ Kiếm
    c.fillStyle = flash ? '#ffffff' : '#3a2d33';
    c.beginPath();
    c.moveTo(-0.5, -3.5);
    c.lineTo(5.8, -6.4);
    c.lineTo(8.5, -3.2);
    c.lineTo(4.2, -1.8);
    c.lineTo(4.2, 1.8);
    c.lineTo(8.5, 3.2);
    c.lineTo(5.8, 5.4);
    c.lineTo(-0.5, 3.5);
    c.closePath();
    c.fill();

    // Thân lưỡi Quỷ Kiếm phát sáng tím -> đỏ rực
    if (flash) {
      c.fillStyle = '#ffffff';
    } else {
      c.shadowColor = isAz ? '#ff2a55' : '#a855f7';
      c.shadowBlur = isAz ? 16 : 11;
      const g = c.createLinearGradient(3, 0, 42, 0);
      g.addColorStop(0, '#581c87');
      g.addColorStop(0.28, '#a855f7');
      g.addColorStop(0.55, '#e11d48');
      g.addColorStop(0.82, '#ff2a55');
      g.addColorStop(1, '#ff758f');
      c.fillStyle = g;
    }

    c.beginPath();
    c.moveTo(4.5, -2.2);
    c.lineTo(13, -4.1);
    c.lineTo(16, -2.8);
    c.lineTo(29, -4.8);
    c.lineTo(43, -1.2);
    c.lineTo(35, 2.6);
    c.lineTo(16, 2.2);
    c.lineTo(4.5, 2.4);
    c.closePath();
    c.fill();

    if (!flash) {
      // Lõi sáng & ký tự cổ ngữ tím trắng giữa lưỡi kiếm
      c.strokeStyle = 'rgba(255, 224, 240, 0.78)';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(8, -0.4);
      c.lineTo(38, -1.0);
      c.stroke();

      c.fillStyle = '#f5d0fe';
      c.beginPath();
      c.moveTo(18, -2.1);
      c.lineTo(20, 0);
      c.lineTo(18, 1.5);
      c.lineTo(16, 0);
      c.closePath();
      c.fill();

      c.strokeStyle = '#ff6b81';
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(29, -4.8);
      c.lineTo(43, -1.2);
      c.stroke();
    }

    c.shadowBlur = 0;
    c.restore();
  }

  // Vẽ Kiếm Thép (chuôi vàng đồng hoa văn, lưỡi thép ánh xanh trăng)
  function drawSteelKatana(c, px, py, rot, qPowered, flash) {
    c.save();
    c.translate(px, py);
    c.rotate(rot);

    // Đốc móc cong vàng đồng
    c.fillStyle = flash ? '#ffffff' : '#c9963e';
    c.beginPath();
    c.moveTo(-12.5, -2.6);
    c.lineTo(-9.5, -4.2);
    c.lineTo(-8.8, -1.4);
    c.lineTo(-9.2, 2.0);
    c.lineTo(-12.2, 2.8);
    c.closePath();
    c.fill();

    // Chuôi kiếm bọc vàng tối đan trám
    c.fillStyle = flash ? '#ffffff' : '#5e431f';
    c.fillRect(-9.5, -1.8, 10.5, 3.6);
    if (!flash) {
      c.strokeStyle = '#dfb055';
      c.lineWidth = 0.9;
      for (let i = -7.5; i <= -0.5; i += 2.8) {
        c.beginPath();
        c.moveTo(i, -1.8);
        c.lineTo(i + 1.4, 1.8);
        c.stroke();
      }
    }

    // Chắn tay (tsuba) vàng cong
    c.fillStyle = flash ? '#ffffff' : '#d4a346';
    c.beginPath();
    c.moveTo(0.2, -4.8);
    c.lineTo(3.2, -3.5);
    c.lineTo(3.0, 3.6);
    c.lineTo(0.2, 4.4);
    c.closePath();
    c.fill();

    // Lưỡi kiếm thép cong sắc bắt ánh trăng xanh
    if (flash) {
      c.fillStyle = '#ffffff';
    } else {
      c.shadowColor = qPowered ? '#38bdf8' : '#7dd3fc';
      c.shadowBlur = qPowered ? 13 : 5;
      const g = c.createLinearGradient(2, 0, 41, -4);
      g.addColorStop(0, '#cbd5e1');
      g.addColorStop(0.5, '#f1f5f9');
      g.addColorStop(1, qPowered ? '#bae6fd' : '#e0f2fe');
      c.fillStyle = g;
    }
    c.beginPath();
    c.moveTo(2.5, -1.8);
    c.quadraticCurveTo(22, -2.8, 40.5, -5.6);
    c.lineTo(36.5, -1.5);
    c.quadraticCurveTo(20, 1.2, 2.5, 1.9);
    c.closePath();
    c.fill();

    if (!flash) {
      c.strokeStyle = qPowered ? '#7dd3fc' : '#ffffff';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(4, -1.2);
      c.quadraticCurveTo(22, -2.0, 39.2, -4.8);
      c.stroke();
    }

    c.shadowBlur = 0;
    c.restore();
  }

  // Vẽ mặt nạ quỷ bằng kim loại xám đồng gắn bên hông
  function drawOniHipGuard(c, x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);

    // Sừng/nanh vàng xương hai bên
    c.fillStyle = '#b48a5b';
    c.beginPath();
    c.moveTo(-4, -3);
    c.lineTo(-9, -6.5);
    c.lineTo(-5.5, -0.5);
    c.closePath();
    c.moveTo(4, -3);
    c.lineTo(8.5, -7);
    c.lineTo(5.8, -0.5);
    c.closePath();
    c.moveTo(-3.5, 3);
    c.lineTo(-6.2, 7.2);
    c.lineTo(-1.8, 4.2);
    c.closePath();
    c.fill();

    // Mặt nạ kim loại xám rêu
    c.fillStyle = '#536069';
    c.strokeStyle = '#1f2937';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(-5.2, -4.2);
    c.lineTo(0, -6.0);
    c.lineTo(5.5, -4.0);
    c.lineTo(4.8, 3.0);
    c.lineTo(0.2, 5.2);
    c.lineTo(-4.8, 2.8);
    c.closePath();
    c.fill();
    c.stroke();

    // Sáng gờ trán & hốc mắt tối dữ tợn
    c.fillStyle = '#8b99a3';
    c.beginPath();
    c.moveTo(-4, -3.4);
    c.lineTo(0, -4.8);
    c.lineTo(4, -3.2);
    c.lineTo(0, -1.6);
    c.closePath();
    c.fill();
    c.fillStyle = '#141a21';
    c.fillRect(-3.1, -1.4, 2.1, 1.4);
    c.fillRect(1.1, -1.4, 2.1, 1.4);
    c.fillRect(-2.4, 1.7, 4.8, 1.1);

    c.restore();
  }

  function drawYoneBody(c, yone) {
    const b = yone.yoneBody;
    if (!b) return;
    c.save(); c.translate(b.x, b.y);
    const pct = clamp(b.timer / b.maxTimer, 0, 1);
    c.fillStyle = 'rgba(0,0,0,0.34)'; c.beginPath(); c.ellipse(0, 6, 20, 9, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(192, 132, 252, 0.35)'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(0, 4, 28, 13, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#d8b4fe'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 4, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); c.stroke();

    c.globalAlpha = 0.74;
    const flip = Math.cos(b.facing) < 0 ? -1 : 1;
    c.scale(flip, 1);

    // Tóc đen dài điểm đỏ
    c.fillStyle = '#131b2c';
    c.beginPath();
    c.moveTo(-1, -46);
    c.quadraticCurveTo(-18, -46, -28, -28);
    c.quadraticCurveTo(-16, -26, -6, -34);
    c.closePath();
    c.fill();
    c.strokeStyle = '#be123c';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-4, -42);
    c.quadraticCurveTo(-16, -40, -23, -29);
    c.stroke();

    // Quần hakama đen đỏ
    c.fillStyle = '#111520';
    c.beginPath();
    c.moveTo(-8, -16);
    c.lineTo(8, -16);
    c.lineTo(11, 2);
    c.lineTo(-14, 2);
    c.closePath();
    c.fill();
    c.strokeStyle = '#dc2626';
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(-4, -15);
    c.lineTo(-9, 1);
    c.moveTo(4, -15);
    c.lineTo(7, 1);
    c.stroke();

    // Thân trên trần quấn băng trắng lạnh
    c.fillStyle = '#a8bdd1';
    c.beginPath(); c.roundRect(-8, -33, 16, 17, 4); c.fill();
    c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-8, -30); c.lineTo(8, -22);
    c.moveTo(-7, -23); c.lineTo(7, -18);
    c.stroke();

    // Đai dây thừng đỏ & giáp quỷ bên hông
    c.fillStyle = '#991b1b'; c.fillRect(-9, -18, 18, 4.2);
    drawOniHipGuard(c, 3, -15.5, 0.72);

    // Đầu nhợt & mặt nạ sừng đỏ Azakana nửa trên
    c.fillStyle = '#c9d6e4'; c.beginPath(); c.arc(1, -40.5, 7.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#be123c';
    c.beginPath();
    c.moveTo(-6.5, -43);
    c.lineTo(-2, -52);
    c.lineTo(2, -45.5);
    c.lineTo(9.5, -50);
    c.lineTo(8.5, -40);
    c.lineTo(3, -38.5);
    c.lineTo(-5.5, -40);
    c.closePath();
    c.fill();
    c.fillStyle = '#a855f7';
    c.beginPath(); c.arc(4.8, -41.2, 1.5, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  window.registerChampion({
    id: 'yone',
    label: 'Yone',
    info: { role: 'Đấu Sĩ / Sát Thủ', res: 'KHÔNG TIÊU HAO', hp: 1010, ad: 65, arm: 33, as: 0.98, spells: ['flash', 'ignite'] },
    growth: { hpG: 88, adG: 3.8, asG: 0.033, armG: 3.5, mrG: 1.8 },
    skills: {
      P: { name: 'Đạo Của Kẻ Săn', meta: 'Nội tại | Song kiếm ST Hỗn Hợp & 45% Chí mạng', desc: 'Yone dùng Kiếm Thép và Quỷ Kiếm luân phiên: mỗi đòn đánh thứ 2 gây 50% sát thương vật lý + 50% sát thương phép. Tỉ lệ Chí Mạng tăng lên 45% (sát thương chí mạng 1.60x).' },
      Q: { name: 'Tử Kiếm (Q)', meta: 'Hồi: 2.8s (giảm theo TĐĐ) | 2 tích điểm lướt Hất Tung', desc: 'Đâm kiếm (175 px) gây sát thương vật lý (có thể chí mạng) và tích 1 điểm Tụ Bão trong 6s. Ở 2 cộng dồn, Q3 lướt tới 225 px (vượt tường Đại Địa Chấn!) kèm luồng gió Hất Tung 0.85s mọi kẻ địch trúng chiêu.' },
      W: { name: 'Trảm Hồn (W)', meta: 'Hồi: 10.5s (giảm theo TĐĐ) | ST % Máu & Tạo Lá Chắn', desc: 'Chém hình nón rộng (195 px) gây sát thương hỗn hợp vật lý + phép theo 8% Máu tối đa mục tiêu và tạo Lá Chắn trong 1.8s (tăng gấp đôi khi chém trúng tướng địch!).' },
      E: { name: 'Xuất Hồn (E)', meta: 'Hồi: 14s | Để lại Thể Xác & Kích nổ 30% ST thành ST Chuẩn', desc: 'Lướt vào dạng Linh Hồn trong 5s để lại Thể Xác, tăng dần +12% đến +32% Tốc Chạy và tích trữ 30% sát thương gây lên tướng địch. Tái kích hoạt E (sau 0.45s) hoặc hết giờ sẽ giật về Thể Xác và kích nổ Sát Thương Chuẩn!' },
      R: { name: 'Đoạt Mệnh (R)', meta: 'Hồi: 30s | Chém xuyên 420 px, kéo gom & Hất Tung 1.0s', desc: 'Vận sức 0.38s rồi chém chớp nhoáng xuyên đường thẳng 420 px gây sát thương vật lý + phép cực lớn, dịch chuyển ra sau tướng địch trúng chiêu, kéo gom và Hất Tung 1.0s mọi kẻ địch trên đường đi!' }
    },
    portraitBg: '#0c2434',
    drawPortrait(c) {
      c.save();

      // 1. Nền đêm trăng xanh ngọc Ionia & mây khói
      const sky = c.createRadialGradient(36, 15, 5, 42, 34, 78);
      sky.addColorStop(0, '#ecfeff');
      sky.addColorStop(0.16, '#56bfd4');
      sky.addColorStop(0.42, '#135773');
      sky.addColorStop(0.75, '#0b2232');
      sky.addColorStop(1, '#07121c');
      c.fillStyle = sky;
      c.fillRect(0, 0, 96, 96);

      // Vầng trăng tròn sáng ngay phía sau đầu
      c.fillStyle = '#f0fdfa';
      c.shadowColor = '#67e8f9';
      c.shadowBlur = 16;
      c.beginPath();
      c.arc(36, 15, 11, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      // Bóng mái chùa Ionia hai bên khung hình
      c.fillStyle = 'rgba(7, 19, 29, 0.85)';
      c.beginPath();
      c.moveTo(0, 48);
      c.quadraticCurveTo(10, 44, 17, 36);
      c.lineTo(14, 52);
      c.lineTo(0, 62);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(64, 38);
      c.quadraticCurveTo(80, 34, 96, 14);
      c.lineTo(96, 96);
      c.lineTo(66, 96);
      c.closePath();
      c.fill();

      // Luồng gió xanh nhạt cuộn phía sau bên trái
      c.strokeStyle = 'rgba(186, 230, 253, 0.28)';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(24, 52, 21, Math.PI * 0.45, Math.PI * 1.48);
      c.stroke();

      // 2. Suối tóc đen xanh rất dài tung bay sang phải + sợi đỏ thẫm
      const hairGrad = c.createLinearGradient(42, 20, 96, 56);
      hairGrad.addColorStop(0, '#0c1220');
      hairGrad.addColorStop(0.55, '#131d30');
      hairGrad.addColorStop(1, '#070a12');
      c.fillStyle = hairGrad;
      c.beginPath();
      c.moveTo(43, 22);
      c.quadraticCurveTo(64, 24, 96, 40);
      c.lineTo(96, 62);
      c.quadraticCurveTo(75, 48, 49, 44);
      c.closePath();
      c.fill();

      // Lọn tóc dưới bay xòe
      c.beginPath();
      c.moveTo(49, 34);
      c.quadraticCurveTo(74, 48, 95, 70);
      c.quadraticCurveTo(68, 60, 48, 46);
      c.closePath();
      c.fill();

      // Ánh sáng xanh trăng trên viền tóc trên
      c.strokeStyle = 'rgba(103, 232, 249, 0.42)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(48, 25);
      c.quadraticCurveTo(68, 28, 92, 42);
      c.stroke();

      // Sợi tóc đỏ thẫm bay lẫn trong suối tóc đen
      c.fillStyle = '#b91c1c';
      c.beginPath();
      c.moveTo(52, 27);
      c.quadraticCurveTo(69, 29, 86, 36);
      c.quadraticCurveTo(70, 32, 54, 31);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(56, 38);
      c.quadraticCurveTo(74, 48, 89, 59);
      c.quadraticCurveTo(72, 50, 56, 41);
      c.closePath();
      c.fill();

      // 3. Quần/váy hakama đen đỏ xòe ở đáy khung hình
      const skirtGrad = c.createLinearGradient(20, 70, 76, 96);
      skirtGrad.addColorStop(0, '#0f131d');
      skirtGrad.addColorStop(0.65, '#0b0c12');
      skirtGrad.addColorStop(1, '#1d0d13');
      c.fillStyle = skirtGrad;
      c.beginPath();
      c.moveTo(25, 70);
      c.lineTo(56, 70);
      c.lineTo(78, 96);
      c.lineTo(14, 96);
      c.closePath();
      c.fill();
      // Nếp gấp & sọc đỏ rực trên hakama
      c.strokeStyle = '#dc2626';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(31, 72);
      c.lineTo(22, 96);
      c.moveTo(42, 74);
      c.lineTo(44, 96);
      c.moveTo(51, 72);
      c.lineTo(66, 96);
      c.stroke();

      // 4. Dải băng vải trắng phấp phới từ vai
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(44, 41);
      c.quadraticCurveTo(60, 37, 79, 34);
      c.quadraticCurveTo(63, 41, 46, 45);
      c.closePath();
      c.fill();
      c.fillStyle = '#94a3b8';
      c.beginPath();
      c.moveTo(45, 45);
      c.quadraticCurveTo(61, 46, 76, 51);
      c.quadraticCurveTo(58, 49, 44, 49);
      c.closePath();
      c.fill();

      // 5. Thân trên trần quấn băng vải trắng dưới ánh trăng
      const skinGrad = c.createLinearGradient(28, 38, 52, 68);
      skinGrad.addColorStop(0, '#d8e4ef');
      skinGrad.addColorStop(0.55, '#9ab1c6');
      skinGrad.addColorStop(1, '#587089');
      c.fillStyle = skinGrad;
      c.beginPath();
      c.moveTo(34, 42);
      c.quadraticCurveTo(43, 37, 50, 44);
      c.lineTo(50, 68);
      c.lineTo(29, 68);
      c.quadraticCurveTo(26, 52, 34, 42);
      c.closePath();
      c.fill();

      // Các lớp băng vải quấn chéo ngực & eo
      c.fillStyle = '#e5edf5';
      c.beginPath();
      c.moveTo(30, 46);
      c.quadraticCurveTo(42, 41, 50, 46);
      c.lineTo(50, 51);
      c.quadraticCurveTo(40, 46, 29, 52);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(28, 54);
      c.quadraticCurveTo(41, 49, 50, 55);
      c.lineTo(50, 60);
      c.quadraticCurveTo(39, 54, 28, 60);
      c.closePath();
      c.fill();
      c.strokeStyle = '#6b8299';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(29, 51);
      c.quadraticCurveTo(40, 46, 50, 51);
      c.moveTo(28, 59);
      c.quadraticCurveTo(39, 54, 50, 60);
      c.stroke();

      // 6. Cánh tay phải quấn băng vắt chéo xuống hông cầm Kiếm Thép
      c.strokeStyle = '#d9e5f0';
      c.lineWidth = 7.5;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(39, 44);
      c.lineTo(27, 55);
      c.lineTo(24, 66);
      c.stroke();
      c.strokeStyle = '#738ca3';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(33, 47);
      c.lineTo(36, 51);
      c.moveTo(28, 53);
      c.lineTo(32, 56);
      c.moveTo(23, 60);
      c.lineTo(28, 62);
      c.stroke();

      // Chuôi Kiếm Thép vàng đồng chéo lên trái
      c.save();
      c.translate(23, 66);
      c.rotate(-2.45);
      c.fillStyle = '#5e431f';
      c.fillRect(0, -2.2, 16, 4.4);
      c.strokeStyle = '#e5b85c';
      c.lineWidth = 1.4;
      for (let i = 3; i <= 14; i += 4) {
        c.beginPath();
        c.moveTo(i, -2.2);
        c.lineTo(i + 2, 2.2);
        c.stroke();
      }
      // Chắn tay & đốc móc vàng cong
      c.fillStyle = '#d4a346';
      c.fillRect(-1.5, -5.2, 3.2, 10.4);
      c.beginPath();
      c.moveTo(16, -3.5);
      c.lineTo(20, -4.8);
      c.lineTo(18.5, 2.8);
      c.lineTo(16, 2.2);
      c.closePath();
      c.fill();
      c.restore();

      // 7. Đai dây thừng đỏ bện (obi) & tua rua
      c.strokeStyle = '#8f1622';
      c.lineWidth = 6.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(22, 68);
      c.quadraticCurveTo(39, 73, 56, 68);
      c.stroke();
      c.strokeStyle = '#e11d48';
      c.lineWidth = 2.0;
      c.setLineDash([4, 3]);
      c.beginPath();
      c.moveTo(23, 68);
      c.quadraticCurveTo(39, 73, 55, 68);
      c.stroke();
      c.setLineDash([]);
      // Nút dây & tua rua đỏ rủ
      c.fillStyle = '#991b1b';
      c.beginPath();
      c.arc(33, 71, 4.2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#dc2626';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(31, 74);
      c.lineTo(27, 86);
      c.moveTo(34, 74);
      c.lineTo(32, 87);
      c.stroke();

      // Mặt nạ quỷ kim loại xám đồng gắn bên hông
      drawOniHipGuard(c, 47, 70, 1.45);

      // 8. Quỷ Kiếm Azakana dựng thẳng đứng phát sáng tím -> đỏ rực bên phải mặt
      // Hào quang kiếm
      const bladeAura = c.createRadialGradient(59, 26, 3, 59, 28, 22);
      bladeAura.addColorStop(0, 'rgba(255, 42, 85, 0.55)');
      bladeAura.addColorStop(0.55, 'rgba(168, 85, 247, 0.28)');
      bladeAura.addColorStop(1, 'rgba(168, 85, 247, 0)');
      c.fillStyle = bladeAura;
      c.beginPath();
      c.arc(59, 28, 22, 0, Math.PI * 2);
      c.fill();

      // Chuôi Quỷ Kiếm & tua rua đỏ ở dưới
      c.fillStyle = '#2d1c24';
      c.fillRect(57.2, 54, 4.2, 22);
      c.strokeStyle = '#dc2626';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(59.3, 76);
      c.quadraticCurveTo(61, 82, 65, 86);
      c.stroke();
      // Ngạnh chắn tối
      c.fillStyle = '#3f3038';
      c.beginPath();
      c.moveTo(56.5, 57);
      c.lineTo(63.2, 46);
      c.lineTo(61.5, 40);
      c.lineTo(59.2, 48);
      c.lineTo(56.5, 46);
      c.closePath();
      c.fill();

      // Lưỡi Quỷ Kiếm chuyển tím -> đỏ rực
      const azGrad = c.createLinearGradient(59, 48, 59, 0);
      azGrad.addColorStop(0, '#6d28d9');
      azGrad.addColorStop(0.32, '#c026d3');
      azGrad.addColorStop(0.65, '#ff2a55');
      azGrad.addColorStop(1, '#ef4444');
      c.fillStyle = azGrad;
      c.beginPath();
      c.moveTo(56.8, 48);
      c.lineTo(56.2, 20);
      c.lineTo(57.4, 0);
      c.lineTo(61.8, 0);
      c.lineTo(62.4, 34);
      c.lineTo(60.8, 48);
      c.closePath();
      c.fill();
      // Lõi sáng & dấu cổ ngữ chữ thập trên lưỡi tím
      c.strokeStyle = 'rgba(255, 228, 240, 0.78)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(59, 2);
      c.lineTo(59, 44);
      c.stroke();
      c.fillStyle = '#fdf4ff';
      c.beginPath();
      c.moveTo(59, 29);
      c.lineTo(61.5, 32.5);
      c.lineTo(59, 36);
      c.lineTo(56.5, 32.5);
      c.closePath();
      c.fill();

      // 9. Cổ, hàm dưới nhợt & Mặt nạ Azakana đỏ sừng nhọn nửa trên mặt
      c.fillStyle = '#92a8be';
      c.beginPath();
      c.moveTo(39, 35);
      c.lineTo(47, 35);
      c.lineTo(46, 44);
      c.lineTo(38, 44);
      c.closePath();
      c.fill();

      // Khuôn hàm dưới nhợt dưới ánh trăng
      c.fillStyle = '#d3e0ec';
      c.beginPath();
      c.moveTo(32, 28);
      c.lineTo(48, 28);
      c.quadraticCurveTo(47, 38, 39, 39.5);
      c.quadraticCurveTo(32, 37, 32, 28);
      c.closePath();
      c.fill();
      // Bóng hàm & vệt dấu đỏ dưới má
      c.fillStyle = 'rgba(130, 30, 48, 0.55)';
      c.beginPath();
      c.moveTo(38, 33);
      c.lineTo(44, 34);
      c.lineTo(43, 36.5);
      c.closePath();
      c.fill();
      c.strokeStyle = '#334155';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(35.5, 36.2);
      c.lineTo(40.5, 36.2);
      c.stroke();

      // Hốc tối dưới mặt nạ & đôi mắt xanh tím rực sáng
      c.fillStyle = '#120a18';
      c.beginPath();
      c.moveTo(32, 27);
      c.lineTo(48.5, 27);
      c.lineTo(47.5, 32);
      c.lineTo(33, 32);
      c.closePath();
      c.fill();
      c.shadowColor = '#818cf8';
      c.shadowBlur = 7;
      c.fillStyle = '#c4b5fd';
      c.beginPath();
      c.ellipse(36.8, 29.8, 2.1, 1.0, 0.25, 0, Math.PI * 2);
      c.ellipse(43.4, 29.6, 2.4, 1.1, -0.22, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      // Mặt nạ quỷ Azakana đỏ thẫm ôm trán & sừng cong sắc
      const maskGrad = c.createLinearGradient(30, 16, 54, 32);
      maskGrad.addColorStop(0, '#9f1239');
      maskGrad.addColorStop(0.5, '#e11d48');
      maskGrad.addColorStop(1, '#7f1d1d');
      c.fillStyle = maskGrad;
      c.beginPath();
      c.moveTo(32, 28);
      c.lineTo(28.5, 16.5);
      c.lineTo(36, 23);
      c.lineTo(40.2, 20.5);
      c.lineTo(44, 23.2);
      c.lineTo(54.5, 15.8);
      c.lineTo(50.5, 25.5);
      c.lineTo(47.8, 28.5);
      c.lineTo(40.2, 31.8);
      c.lineTo(33.2, 28.8);
      c.closePath();
      c.fill();
      // Viền sáng sống trán mặt nạ
      c.strokeStyle = '#fda4af';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(29.5, 18.2);
      c.lineTo(36, 23.2);
      c.lineTo(40.2, 20.8);
      c.lineTo(44, 23.4);
      c.lineTo(53.2, 16.8);
      c.stroke();

      // Vài đốm tàn lửa & lá nhỏ trôi trong không khí
      c.fillStyle = 'rgba(251, 146, 60, 0.85)';
      c.beginPath();
      c.arc(14, 72, 1.1, 0, Math.PI * 2);
      c.arc(82, 74, 1.2, 0, Math.PI * 2);
      c.arc(68, 16, 1.0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#0f2f38';
      c.beginPath();
      c.ellipse(18, 24, 2.8, 1.2, 0.6, 0, Math.PI * 2);
      c.ellipse(76, 82, 3.0, 1.2, -0.4, 0, Math.PI * 2);
      c.fill();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#291022';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 38); c.lineTo(38, 10); c.stroke(); c.strokeStyle = '#ff2a55'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 10); c.lineTo(38, 38); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#0d283d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 3.5; c.beginPath(); c.arc(32, 24, 15, -1.0, 1.0); c.stroke(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 46); c.lineTo(46, 10); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#360d24';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f43f5e'; c.lineWidth = 5; c.beginPath(); c.arc(22, 28, 20, -1.0, 1.0); c.stroke(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.8; c.beginPath(); c.arc(16, 28, 15, -0.9, 0.9); c.stroke();
      } else if (slot === 'E') {
        c.fillStyle = '#260f3d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d8b4fe'; c.lineWidth = 2.5; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(12, 42); c.lineTo(36, 18); c.stroke(); c.setLineDash([]); c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(36, 18, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(36, 18, 4, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#3b0816';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ff2a55'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, 44); c.lineTo(46, 12); c.stroke(); c.strokeStyle = '#e0f2fe'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(12, 14); c.lineTo(44, 42); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 21 * shScale, 10.5 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (ch.yoneBody) {
        const t = performance.now() * 0.012;
        c.strokeStyle = 'rgba(192, 132, 252, 0.85)'; c.lineWidth = 2.5; c.shadowColor = '#a855f7'; c.shadowBlur = 12;
        c.beginPath(); c.ellipse(0, 3, 30, 13, 0, t, t + Math.PI * 1.4); c.stroke();
        c.shadowBlur = 0;
      }
      if (ch.yoneQStacks >= 2) {
        const t = performance.now() * 0.015;
        c.strokeStyle = 'rgba(125, 211, 252, 0.85)'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(0, -10, 32, 14, 0, t, t + Math.PI * 1.45); c.stroke();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      const stride = Math.sin(ch.walkCycle) * 6.0;
      const wave = Math.sin(performance.now() * 0.011) * 4.5;
      const flash = ch.hurtFlash > 0;
      const aaP = ch.aaAnim > 0 ? clamp(ch.aaAnim / 0.22, 0, 1) : 0;
      const swing = aaP > 0 ? Math.sin(aaP * Math.PI) * 1.45 * ch.aaSwingDir : 0;
      const isAz = ch.yoneAttackCount === 1 || (ch.aaAnim > 0 && ch.aaSwingDir < 0);
      c.scale(flip * sc, sc);

      // === LAYER 1: Tóc đen xanh rất dài điểm đỏ + dải băng vải bay sau lưng ===
      if (!flash) {
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(-1, -46 + bob);
        c.quadraticCurveTo(-20, -48 + wave * 0.45, -36, -30 + wave * 0.9);
        c.quadraticCurveTo(-26, -24 + wave * 0.6, -15, -31 + wave * 0.3);
        c.quadraticCurveTo(-24, -18 + wave * 0.7, -33, -16 + wave);
        c.quadraticCurveTo(-18, -19 + wave * 0.5, -8, -32 + bob);
        c.closePath();
        c.fill();

        // Viền ánh xanh trăng lạnh & sợi tóc đỏ thẫm
        c.strokeStyle = 'rgba(103, 232, 249, 0.38)';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-4, -45 + bob);
        c.quadraticCurveTo(-20, -45 + wave * 0.4, -33, -31 + wave * 0.8);
        c.stroke();

        c.strokeStyle = '#dc2626';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-3, -42 + bob);
        c.quadraticCurveTo(-18, -40 + wave * 0.5, -28, -28 + wave * 0.75);
        c.moveTo(-6, -38 + bob);
        c.quadraticCurveTo(-19, -30 + wave * 0.55, -26, -19 + wave * 0.85);
        c.stroke();

        // Dải băng vải trắng phấp phới từ vai
        c.strokeStyle = 'rgba(226, 232, 240, 0.86)';
        c.lineWidth = 1.9;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-5, -34 + bob);
        c.quadraticCurveTo(-17, -35 + wave * 0.5, -26, -28 + wave * 0.85);
        c.stroke();
        c.strokeStyle = 'rgba(148, 163, 184, 0.72)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-4, -31 + bob);
        c.quadraticCurveTo(-15, -28 + wave * 0.45, -22, -21 + wave * 0.75);
        c.stroke();
      }

      // Quỷ Kiếm Azakana đặt phía sau vai khi đứng nghỉ (dựng đứng phát sáng tím -> đỏ)
      const azRot = -1.78 - (swing < 0 ? swing * 1.25 : swing * 0.42);
      const azHandX = -8.5 + (swing < 0 ? -swing * 4.5 : 0);
      const azHandY = -20.5 + bob;
      if (swing >= 0) {
        drawAzakanaBlade(c, azHandX, azHandY, azRot, isAz, wave, flash);
      }

      // === LAYER 2: Hakama đen dài xòe rộng + vạt trong & viền đỏ rực ===
      // Đôi chân quấn vải đen bước nhẹ dưới vạt hakama
      c.fillStyle = flash ? '#ffffff' : '#1b202e';
      c.beginPath();
      c.ellipse(-5 - stride * 0.35, 3.8, 4.4, 3.2, 0.15, 0, Math.PI * 2);
      c.ellipse(5.5 + stride * 0.35, 4.2, 4.5, 3.2, -0.15, 0, Math.PI * 2);
      c.fill();

      // Vạt hakama bay xòe rộng rách đỏ
      c.fillStyle = flash ? '#ffffff' : '#10141f';
      c.beginPath();
      c.moveTo(-8.5, -17 + bob);
      c.lineTo(8.5, -17 + bob);
      c.lineTo(11.8 + stride * 0.25, 2.2);
      c.lineTo(4.0 + stride * 0.1, -0.5);
      c.lineTo(-1.0, 2.5);
      c.lineTo(-12.5 - stride * 0.2 + wave * 0.35, 3.2);
      c.lineTo(-22.5 + wave * 0.65, 1.5);
      c.lineTo(-16.0 + wave * 0.4, -7.5 + bob * 0.5);
      c.closePath();
      c.fill();

      if (!flash) {
        // Mảng gấp & đường viền đỏ thẫm rực cháy trên hakama
        c.fillStyle = '#991b1b';
        c.beginPath();
        c.moveTo(-11, -13 + bob);
        c.lineTo(-18 + wave * 0.5, -1.5);
        c.lineTo(-13 + wave * 0.35, 1.8);
        c.lineTo(-7, -11 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = '#ef4444';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-6, -15.5 + bob);
        c.lineTo(-12 + wave * 0.25, 2.5);
        c.moveTo(2.5, -15.5 + bob);
        c.lineTo(4.0, -0.5);
        c.moveTo(7.5, -15.5 + bob);
        c.lineTo(11.5 + stride * 0.25, 2.2);
        c.stroke();
      }

      // === LAYER 3: Thân trên trần quấn băng vải + đai dây thừng đỏ + mặt nạ quỷ hông ===
      c.fillStyle = flash ? '#ffffff' : '#b7cade';
      c.beginPath();
      c.moveTo(-7.5, -34.5 + bob);
      c.lineTo(7.8, -34.5 + bob);
      c.lineTo(6.8, -17.5 + bob);
      c.lineTo(-6.8, -17.5 + bob);
      c.closePath();
      c.fill();

      // Lớp băng vải trắng quấn chéo ngực & bụng
      if (!flash) {
        c.strokeStyle = '#ecf3fa';
        c.lineWidth = 2.6;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-7.2, -32.2 + bob);
        c.lineTo(7.4, -26.2 + bob);
        c.moveTo(-6.8, -26.4 + bob);
        c.lineTo(7.0, -21.2 + bob);
        c.moveTo(-6.4, -21.0 + bob);
        c.lineTo(6.6, -18.5 + bob);
        c.stroke();
        c.strokeStyle = '#6c8299';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-7.0, -30.0 + bob);
        c.lineTo(7.2, -24.4 + bob);
        c.moveTo(-6.6, -24.4 + bob);
        c.lineTo(6.8, -19.8 + bob);
        c.stroke();
      }

      // Đai dây thừng đỏ bện & tua rua rủ sau
      c.fillStyle = flash ? '#ffffff' : '#8f1622';
      c.beginPath();
      c.roundRect(-8.8, -18.5 + bob, 17.6, 4.4, 2);
      c.fill();
      if (!flash) {
        c.strokeStyle = '#e11d48';
        c.lineWidth = 1.1;
        c.setLineDash([2.8, 2.2]);
        c.beginPath();
        c.moveTo(-8.2, -16.3 + bob);
        c.lineTo(8.2, -16.3 + bob);
        c.stroke();
        c.setLineDash([]);
        // Tua rua dây đỏ tung nhẹ
        c.strokeStyle = '#dc2626';
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(-5.5, -14.8 + bob);
        c.quadraticCurveTo(-15, -9 + wave * 0.4, -22, -4 + wave * 0.6);
        c.stroke();
      }

      // Mặt nạ quỷ bằng kim loại xám đồng gắn bên hông
      if (!flash) {
        drawOniHipGuard(c, 3.8, -15.8 + bob, 0.72);
      }

      // === LAYER 4: Cổ, Đầu nhợt & Mặt nạ Azakana đỏ sừng nhọn nửa trên ===
      c.fillStyle = flash ? '#ffffff' : '#96acc2';
      c.fillRect(-2.4, -37.2 + bob, 5.2, 3.8);

      // Khuôn hàm nhợt hướng nhẹ sang phải
      c.fillStyle = flash ? '#ffffff' : '#d2dfeb';
      c.beginPath();
      c.ellipse(0.8, -41.5 + bob, 6.8, 7.6, 0, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        // Vết dấu đỏ mờ dưới má
        c.fillStyle = 'rgba(190, 18, 60, 0.6)';
        c.fillRect(2.2, -39.0 + bob, 3.0, 1.3);
      }

      // Tóc đen phần đỉnh & mái xõa sau gáy
      c.fillStyle = flash ? '#ffffff' : '#101829';
      c.beginPath();
      c.arc(0, -44.2 + bob, 7.6, Math.PI * 0.78, Math.PI * 2.02);
      c.closePath();
      c.fill();

      // Mặt nạ quỷ Azakana đỏ thẫm ôm nửa trên khuôn mặt & sừng nhọn cong ngược
      c.fillStyle = flash ? '#ffffff' : '#be123c';
      c.beginPath();
      c.moveTo(-6.2, -42.5 + bob);
      c.lineTo(-10.5, -51.8 + bob);
      c.lineTo(-3.2, -46.8 + bob);
      c.lineTo(1.5, -48.5 + bob);
      c.lineTo(5.2, -46.6 + bob);
      c.lineTo(10.8, -53.2 + bob);
      c.lineTo(8.5, -42.5 + bob);
      c.lineTo(3.6, -40.2 + bob);
      c.lineTo(-2.5, -41.8 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#fda4af';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-8.8, -50.2 + bob);
        c.lineTo(-3.2, -46.8 + bob);
        c.lineTo(1.5, -48.5 + bob);
        c.lineTo(5.2, -46.6 + bob);
        c.lineTo(9.8, -51.8 + bob);
        c.stroke();

        // Hốc mắt tối & đôi mắt xanh tím rực sáng
        c.fillStyle = '#120a18';
        c.fillRect(0.2, -43.5 + bob, 7.4, 2.8);
        c.shadowColor = '#818cf8';
        c.shadowBlur = 6;
        c.fillStyle = '#c4b5fd';
        c.beginPath();
        c.ellipse(3.6, -42.2 + bob, 2.0, 0.9, -0.15, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }

      // === LAYER 5: Cánh tay quấn băng cầm song kiếm ===
      // Tay trái (Quỷ Kiếm)
      c.strokeStyle = flash ? '#ffffff' : '#dce6f0';
      c.lineWidth = 3.8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-6.2, -31.8 + bob);
      c.lineTo(azHandX, azHandY);
      c.stroke();
      if (swing < 0) {
        drawAzakanaBlade(c, azHandX, azHandY, azRot, isAz, wave, flash);
      }

      // Tay phải (Kiếm Thép)
      const stHandX = 8.8 + (swing > 0 ? swing * 2.0 : 0);
      const stHandY = -21.2 + bob;
      c.strokeStyle = flash ? '#ffffff' : '#e2ebf4';
      c.lineWidth = 4.0;
      c.beginPath();
      c.moveTo(6.5, -31.8 + bob);
      c.lineTo(10.5, -26.2 + bob);
      c.lineTo(stHandX, stHandY);
      c.stroke();
      drawSteelKatana(c, stHandX, stHandY, -0.35 + swing, ch.yoneQStacks >= 2, flash);

      c.restore();
    },
    championRings: [
      {
        order: 180,
        draw(c, ch, opp, api) {
        if (opp && opp.id === 'yone' && opp.yoneBody && opp.yoneBody.storedDmg > 0) {
          const t = performance.now() * 0.01;
          const lethal = opp.yoneBody.storedDmg >= ch.hp + ch.shield;
          c.strokeStyle = lethal ? 'rgba(255, 42, 85, 0.95)' : 'rgba(244, 63, 94, 0.85)';
          c.lineWidth = lethal ? 3.0 : 2.2;
          c.beginPath(); c.arc(0, 4, 33, t, t + Math.PI * 1.35); c.stroke();
          c.beginPath(); c.arc(0, 4, 33, t + Math.PI, t + Math.PI * 2.35); c.stroke();
        }
        }
      }
    ],
    groundFx: [
      {
        order: 120,
        draw(ctx, api) {
        for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
          if (ch && ch.alive && ch.id === 'yone' && ch.yoneRWindup) {
            const yr = ch.yoneRWindup;
            const pct = clamp(yr.t / yr.dur, 0, 1);
            ctx.save();
            ctx.translate(yr.sx, yr.sy - 8);
            ctx.rotate(yr.angle);
            ctx.fillStyle = `rgba(225, 29, 72, ${0.14 + 0.16 * pct})`;
            ctx.fillRect(0, -34, 420, 68);
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)'; ctx.lineWidth = 2;
            ctx.strokeRect(0, -34, 420, 68);
            ctx.fillStyle = 'rgba(255, 42, 85, 0.30)';
            ctx.fillRect(0, -34, 420 * pct, 68);
            ctx.restore();
          }
          if (ch && ch.alive && ch.id === 'yone' && ch.yoneBody) {
            ctx.save(); ctx.setLineDash([6, 5]);
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(ch.yoneBody.x, ch.yoneBody.y - 14); ctx.lineTo(ch.x, ch.y - 14); ctx.stroke();
            ctx.restore();
          }
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
        if (ch && ch.alive && ch.yoneBody) {
          renderList.push({ y: ch.yoneBody.y, draw: () => drawYoneBody(ctx, ch) });
        }
      }
    },
    projectiles: {
      yoneQ3Wave(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.beginPath(); ctx.arc(-4, 0, 30, -1.2, 1.2); ctx.quadraticCurveTo(10, 0, -4, -27); ctx.fill();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.arc(-6, 0, 29, -1.18, 1.18); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(-14, 0, 23, -1.0, 1.0); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    projectileYOffset: { yoneQ3Wave: 60 },
    slashFx: {
      yoneAzakana(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(244,63,94,${a})`, s.crit ? 6.5 : 4.5, 44);
      },
      yoneSteel(ctx, s, a, api) {
        if (s.ex === undefined) {
          api.drawMeleeSlash(ctx, s, s.crit ? `rgba(254,240,138,${a})` : `rgba(226,232,240,${a})`, s.crit ? 6.5 : 4.5, 44);
        } else {
          ctx.strokeStyle = `rgba(226, 232, 240, ${a})`; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 14; ctx.lineWidth = 10 * a; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
          ctx.strokeStyle = `rgba(125, 211, 252, ${a})`; ctx.lineWidth = 4 * a; ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke(); ctx.shadowBlur = 0;
        }
      },
      yoneW(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 14);
        ctx.fillStyle = `rgba(244, 63, 94, ${0.22 * a})`; ctx.strokeStyle = `rgba(253, 164, 175, ${0.9 * a})`; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, s.r, s.angle - 0.85, s.angle + 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = `rgba(226, 232, 240, ${0.85 * a})`; ctx.lineWidth = 2.5 * a;
        ctx.beginPath(); ctx.arc(0, 0, s.r * 0.78, s.angle - 0.75, s.angle + 0.75); ctx.stroke();
      },
      yoneEPop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`; ctx.shadowColor = '#ff2a55'; ctx.shadowBlur = 18; ctx.lineWidth = 5.5 * a;
        ctx.beginPath(); ctx.moveTo(s.x - 24, s.y - 24); ctx.lineTo(s.x + 24, s.y + 24); ctx.moveTo(s.x + 24, s.y - 24); ctx.lineTo(s.x - 24, s.y + 24); ctx.stroke();
        ctx.beginPath(); ctx.arc(s.x, s.y, 18 + (1 - a) * 28, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      },
      yoneR(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`; ctx.shadowColor = '#ff2a55'; ctx.shadowBlur = 22; ctx.lineWidth = 26 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 14); ctx.lineTo(s.ex, s.ey - 14); ctx.stroke();
        ctx.strokeStyle = `rgba(224, 242, 254, ${a})`; ctx.lineWidth = 8 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 14); ctx.lineTo(s.ex, s.ey - 14); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (opp && opp.id === 'yone' && opp.yoneBody && opp.yoneBody.storedDmg > 0) {
        const lethalE = opp.yoneBody.storedDmg >= ch.hp + ch.shield;
        return {
          priority: 130,
          text: lethalE ? 'HỒN ẤN: KẾT LIỄU!' : `HỒN ẤN (${Math.round(opp.yoneBody.storedDmg)})`,
          color: lethalE ? '#ff2a55' : '#fda4af',
          drawExtra: lethalE ? (c, x, y) => {
            c.save(); c.translate(x, y - 38); c.rotate(performance.now() * 0.009);
            c.fillStyle = '#ff2a55'; c.shadowColor = '#f43f5e'; c.shadowBlur = 12;
            c.beginPath(); c.moveTo(0, -10); c.lineTo(8, 0); c.lineTo(0, 10); c.lineTo(-8, 0); c.closePath(); c.fill();
            c.shadowBlur = 0; c.restore();
          } : null
        };
      }
      return null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.yoneBody ? clamp(ch.yoneBody.timer / ch.yoneBody.maxTimer, 0, 1) : (ch.yoneQStacks >= 2 ? 1 : ch.yoneQStacks / 2), color: ch.yoneBody ? '#c084fc' : (ch.yoneQStacks >= 2 ? '#7ef9ff' : '#94a3b8') };
    },
    sfx: {
      yoneSteel() { this.whoosh(2600, 620, 0.13, 0.18, 2.8); this.tone('triangle', 1520, 480, 0.09, 0.11); },
      yoneAzakana() { this.whoosh(2100, 380, 0.16, 0.22, 2.2); this.tone('sawtooth', 980, 240, 0.11, 0.13); },
      yoneQ3() { this.whoosh(520, 1950, 0.32, 0.28, 3.2); this.tone('sine', 340, 920, 0.26, 0.14); },
      yoneW() { this.whoosh(2200, 340, 0.24, 0.28, 2.0); this.tone('sawtooth', 640, 190, 0.16, 0.16); },
      yoneECast() { this.whoosh(1800, 420, 0.20, 0.24, 2.6); this.tone('sine', 580, 1240, 0.18, 0.16); },
      yoneESnap() { this.tone('sawtooth', 320, 62, 0.32, 0.28); this.tone('sine', 1380, 280, 0.24, 0.20); this.whoosh(2600, 240, 0.28, 0.30, 1.6); },
      yoneRWindup() { this.tone('sawtooth', 180, 560, 0.36, 0.18); this.whoosh(700, 2400, 0.36, 0.24, 2.4); },
      yoneRStrike() { this.whoosh(3200, 220, 0.36, 0.34, 1.5); this.tone('sawtooth', 420, 65, 0.38, 0.28); this.tone('sine', 1480, 440, 0.22, 0.18); }
    }
  });
})();