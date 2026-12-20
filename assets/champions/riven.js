(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawRivenRing(ctx, s, a) {
    ctx.strokeStyle = s.type === 'rivenW' ? `rgba(250, 204, 21, ${a})` : `rgba(74, 222, 128, ${a})`;
    ctx.fillStyle = `rgba(34, 197, 94, ${0.18 * a})`; ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 16; ctx.lineWidth = 6 * a;
    const rad = s.r * (1.06 - a * 0.25);
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  }

  // Biểu tượng cổ ngữ vòng tròn khuyết trên găng tay
  function drawBrokenRune(c, x, y, r, lw, glow) {
    c.save();
    c.translate(x, y);
    if (glow) {
      c.shadowColor = '#22c55e';
      c.shadowBlur = glow;
    }
    c.strokeStyle = glow ? '#4ade80' : '#bbf7d0';
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, 0, r, -Math.PI * 0.35, Math.PI * 1.12);
    c.stroke();
    // Khía nhọn đặc trưng trên cổ ngữ
    c.fillStyle = glow ? '#86efac' : '#bbf7d0';
    c.beginPath();
    c.arc(-r * 0.2, -r * 0.85, lw * 0.55, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(r * 0.45, -r * 0.85);
    c.lineTo(r * 0.95, -r * 0.45);
    c.lineTo(r * 0.62, -r * 0.32);
    c.closePath();
    c.fill();
    c.shadowBlur = 0;
    c.restore();
  }

  // Huy hiệu hình thoi bạc trên cổ ủng
  function drawBootDiamond(c, x, y, rx, ry) {
    c.fillStyle = '#9aa4ad';
    c.beginPath();
    c.moveTo(x, y - ry);
    c.lineTo(x + rx, y);
    c.lineTo(x, y + ry);
    c.lineTo(x - rx, y);
    c.closePath();
    c.fill();
    c.fillStyle = '#2d3338';
    c.beginPath();
    c.moveTo(x, y - ry * 0.55);
    c.lineTo(x + rx * 0.55, y);
    c.lineTo(x, y + ry * 0.55);
    c.lineTo(x - rx * 0.55, y);
    c.closePath();
    c.fill();
  }

  // Vẽ đại kiếm (đặt sau đùi khi nghỉ như ảnh, vung ra trước khi tấn công)
  function drawRunicSword(c, isUlted, pStacks, px, py, rot) {
    c.save();
    c.translate(px, py);
    c.rotate(rot);

    // Đốc sắt vuông dày (pommel)
    c.fillStyle = '#3f464c';
    c.beginPath();
    c.moveTo(-15.5, -3.4);
    c.lineTo(-10.5, -4.1);
    c.lineTo(-9.5, 4.1);
    c.lineTo(-15.5, 3.4);
    c.closePath();
    c.fill();
    c.fillStyle = '#737d86';
    c.beginPath();
    c.moveTo(-15.5, -3.4);
    c.lineTo(-10.5, -4.1);
    c.lineTo(-10.5, -0.5);
    c.lineTo(-15.5, -0.8);
    c.closePath();
    c.fill();
    c.strokeStyle = '#23272b';
    c.lineWidth = 0.7;
    c.strokeRect(-15.5, -3.3, 5.2, 6.6);

    // Cán kiếm quấn dây đỏ mận
    c.fillStyle = '#6d2c37';
    c.fillRect(-10.5, -2.5, 16, 5);
    c.strokeStyle = '#471a22';
    c.lineWidth = 1;
    for (let i = -8; i <= 3; i += 3.2) {
      c.beginPath();
      c.moveTo(i, -2.5);
      c.lineTo(i + 1.6, 2.5);
      c.stroke();
    }

    // Cổ kiếm sắt
    c.fillStyle = '#4d565e';
    c.fillRect(5.2, -4.3, 3.2, 8.6);
    c.fillStyle = '#808b94';
    c.fillRect(5.2, -4.3, 3.2, 2.2);

    if (isUlted) {
      // Lưỡi kiếm R1 được rèn lại phát sáng xanh ngọc
      c.shadowColor = '#22c55e';
      c.shadowBlur = 15;
      c.fillStyle = 'rgba(74, 222, 128, 0.35)';
      c.beginPath();
      c.moveTo(7.5, -7.2);
      c.lineTo(44, -9.8);
      c.lineTo(54, 0);
      c.lineTo(44, 9.8);
      c.lineTo(7.5, 7.2);
      c.closePath();
      c.fill();

      c.fillStyle = '#bbf7d0';
      c.beginPath();
      c.moveTo(8, -5.1);
      c.lineTo(42.5, -7.2);
      c.lineTo(51.5, 0);
      c.lineTo(42.5, 7.2);
      c.lineTo(8, 5.1);
      c.closePath();
      c.fill();
      c.strokeStyle = '#22c55e';
      c.lineWidth = 1.9;
      c.stroke();

      c.strokeStyle = '#ffffff';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(10, 0);
      c.lineTo(46, 0);
      c.stroke();
      c.shadowBlur = 0;
    } else {
      // Đại kiếm đá-thép xám mẻ mũi (giống ảnh)
      c.fillStyle = '#737f89';
      c.beginPath();
      c.moveTo(8, -4.8);
      c.lineTo(35.5, -5.8);
      c.lineTo(30.5, 5.2);
      c.lineTo(8, 4.7);
      c.closePath();
      c.fill();

      // Mặt sáng cạnh trên (sống kiếm phẳng)
      c.fillStyle = '#9aa6b0';
      c.beginPath();
      c.moveTo(8, 0.2);
      c.lineTo(32.5, 0.2);
      c.lineTo(30.5, 5.2);
      c.lineTo(8, 4.7);
      c.closePath();
      c.fill();

      // Lưỡi vát sáng
      c.fillStyle = '#c5cdd4';
      c.beginPath();
      c.moveTo(8, -4.8);
      c.lineTo(35.5, -5.8);
      c.lineTo(33.8, -2.5);
      c.lineTo(8, -2.2);
      c.closePath();
      c.fill();

      // Sống giữa & rãnh thép tối
      c.strokeStyle = '#48525a';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(8, 0.2);
      c.lineTo(32.5, 0.2);
      c.stroke();

      // Viền nhẹ xanh lá khi có cộng dồn Nội tại
      if (pStacks > 0) {
        c.shadowColor = '#22c55e';
        c.shadowBlur = 4 + pStacks * 2.5;
        c.strokeStyle = `rgba(74, 222, 128, ${0.32 + pStacks * 0.22})`;
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(11, -1.2);
        c.lineTo(25, -1.4);
        c.moveTo(15, 1.8);
        c.lineTo(21, 1.8);
        c.stroke();
        c.shadowBlur = 0;
      }
    }
    c.restore();
  }

  window.registerChampion({
    id: 'riven',
    label: 'Riven',
    info: { role: 'Đấu Sĩ / Cơ Động', res: 'KHÔNG TIÊU HAO', hp: 1030, ad: 66, arm: 35, as: 0.88, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 4.0, asG: 0.030, armG: 3.7, mrG: 1.8 },
    skills: {
      P: { name: 'Kiếm Cổ Ngữ', meta: 'Nội tại | Tích tối đa 3 điểm cường hóa đánh thường', desc: 'Mỗi lần dùng kỹ năng tích 1 điểm Cổ Ngữ trong 6s (tối đa 3 điểm). Đòn đánh thường tiêu hao 1 điểm gây thêm 26%–50% SMCK thành sát thương vật lý (50% hiệu lực lên Trụ).' },
      Q: { name: 'Tam Bộ Kiếm (Q)', meta: 'Hồi: 10s | Chém 3 nhịp, Q3 nhảy vượt tường & Hất Tung', desc: 'Tái kích hoạt 3 nhịp liên tiếp, mỗi nhịp tái tạo đòn đánh thường & tích 1 điểm Nội tại. Q1 & Q2 lướt chém diện rộng; Q3 nhảy vọt (vượt tường Đại Địa Chấn!) đập kiếm gây ST lớn và Hất Tung 0.75s!' },
      W: { name: 'Kình Lực (W)', meta: 'Hồi: 7.5s | Choáng 0.75s diện rộng xung quanh', desc: 'Phóng thích sóng năng lượng Cổ Ngữ xung quanh (116 px; 142 px khi bật R) gây sát thương vật lý (tăng theo cấp + 85% SMCK) và làm Choáng 0.75s mọi kẻ địch lân cận.' },
      E: { name: 'Anh Dũng (E)', meta: 'Hồi: 7.0s | Lướt nhanh & Tạo Lá Chắn theo SMCK', desc: 'Lướt nhanh 145 px theo hướng con trỏ chuột và dựng Lá Chắn hấp thụ 85 (+9/cấp) + 80% SMCK sát thương trong 1.8s.' },
      R: { name: 'Lưỡi Kiếm Lưu Đày / Chém Gió (R)', meta: 'Hồi: 30s | +20% SMCK & Tầm đánh; R2 Chém Gió kết liễu', desc: 'R1 (12s): Rèn lại đại kiếm nhận +20% SMCK, +28 tầm đánh và mở rộng phạm vi Q/W. R2 (Chém Gió): Tái kích hoạt sau 0.35s phóng 3 luồng gió tầm xa (440 px) gây ST vật lý tăng tới 2.6x theo máu đã mất!' }
    },
    portraitBg: '#182b24',
    drawPortrait(c) {
      // Nền ánh xanh nhẹ phía sau giúp nổi bật tóc trắng & giáp xám
      const bg = c.createRadialGradient(48, 42, 6, 48, 48, 56);
      bg.addColorStop(0, '#2a463b');
      bg.addColorStop(1, '#12201b');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Chùm đuôi ngựa tóc trắng dựng ngược bên trái sau đầu
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(42, 24);
      c.lineTo(24, 5);
      c.lineTo(34, 17);
      c.lineTo(13, 14);
      c.lineTo(28, 25);
      c.lineTo(17, 32);
      c.lineTo(33, 33);
      c.closePath();
      c.fill();
      c.fillStyle = '#f1f5f9';
      c.beginPath();
      c.moveTo(43, 21);
      c.lineTo(26, 7);
      c.lineTo(36, 19);
      c.lineTo(18, 16);
      c.lineTo(31, 26);
      c.closePath();
      c.fill();

      // Lớp tóc sau gáy
      c.fillStyle = '#94a3b8';
      c.beginPath();
      c.moveTo(27, 46);
      c.quadraticCurveTo(28, 18, 52, 18);
      c.quadraticCurveTo(72, 19, 69, 48);
      c.lineTo(60, 56);
      c.lineTo(34, 55);
      c.closePath();
      c.fill();

      // Vai trần & cánh tay phải
      c.fillStyle = '#dfa080';
      c.beginPath();
      c.moveTo(31, 61);
      c.quadraticCurveTo(18, 66, 13, 82);
      c.lineTo(12, 96);
      c.lineTo(31, 96);
      c.closePath();
      c.fill();
      c.fillStyle = '#f0be9f';
      c.beginPath();
      c.moveTo(30, 62);
      c.quadraticCurveTo(20, 68, 17, 81);
      c.lineTo(28, 86);
      c.lineTo(33, 66);
      c.closePath();
      c.fill();

      // Thân áo đỏ mận phía dưới ngực
      c.fillStyle = '#6f2336';
      c.beginPath();
      c.moveTo(28, 76);
      c.lineTo(66, 73);
      c.lineTo(68, 96);
      c.lineTo(26, 96);
      c.closePath();
      c.fill();
      // Viền xám bạc hình học trên áo đỏ mận
      c.strokeStyle = '#bcc4cc';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(47, 74);
      c.lineTo(47, 96);
      c.moveTo(27, 86);
      c.lineTo(67, 84);
      c.stroke();

      // Dây da nâu chéo giữ giáp vai trái
      c.fillStyle = '#6d3b22';
      c.beginPath();
      c.moveTo(54, 56);
      c.lineTo(63, 55);
      c.lineTo(68, 73);
      c.lineTo(58, 74);
      c.closePath();
      c.fill();

      // Áo vải quấn màu kem vắt chéo ngực
      c.fillStyle = '#dfd7cb';
      c.beginPath();
      c.moveTo(28, 63);
      c.lineTo(37, 58);
      c.quadraticCurveTo(49, 63, 63, 72);
      c.lineTo(64, 78);
      c.quadraticCurveTo(44, 82, 27, 79);
      c.closePath();
      c.fill();
      c.fillStyle = '#f2ede4';
      c.beginPath();
      c.moveTo(31, 61);
      c.quadraticCurveTo(45, 65, 62, 73);
      c.lineTo(58, 77);
      c.quadraticCurveTo(42, 71, 29, 67);
      c.closePath();
      c.fill();
      c.strokeStyle = '#b4a797';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(30, 68);
      c.quadraticCurveTo(46, 70, 60, 77);
      c.moveTo(31, 74);
      c.quadraticCurveTo(44, 76, 56, 79);
      c.stroke();

      // Khóa kim loại bạc trên dây vai phải
      c.fillStyle = '#6f7982';
      c.fillRect(29, 57, 7.5, 6.2);
      c.fillStyle = '#aeb7bf';
      c.fillRect(30.2, 58.1, 5.1, 1.8);
      c.strokeStyle = '#383e44';
      c.lineWidth = 1;
      c.strokeRect(29, 57, 7.5, 6.2);

      // Giáp vai trái (bên phải ảnh) bằng sắt xám đậm góc cạnh
      c.fillStyle = '#485259';
      c.beginPath();
      c.moveTo(62, 47);
      c.lineTo(71, 38);
      c.lineTo(76, 40);
      c.lineTo(77, 45);
      c.lineTo(86, 49);
      c.lineTo(91, 69);
      c.lineTo(87, 78);
      c.lineTo(67, 81);
      c.lineTo(62, 66);
      c.closePath();
      c.fill();
      c.fillStyle = '#707d87';
      c.beginPath();
      c.moveTo(63, 47);
      c.lineTo(71, 39);
      c.lineTo(75, 41);
      c.lineTo(76, 48);
      c.lineTo(83, 52);
      c.lineTo(82, 69);
      c.lineTo(70, 72);
      c.lineTo(64, 58);
      c.closePath();
      c.fill();
      c.strokeStyle = '#252b2f';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(63, 48);
      c.lineTo(71, 38.5);
      c.lineTo(76, 40.5);
      c.lineTo(77, 45.5);
      c.lineTo(86, 49);
      c.lineTo(91, 69);
      c.lineTo(86.5, 78);
      c.lineTo(68, 80.5);
      c.lineTo(63, 66);
      c.closePath();
      c.stroke();
      // Đinh tán giáp vai
      c.fillStyle = '#2f353b';
      c.beginPath();
      c.arc(71.5, 48, 2, 0, Math.PI * 2);
      c.arc(82.5, 58, 1.8, 0, Math.PI * 2);
      c.fill();

      // Một góc găng tay phải có cổ ngữ xanh lá ló lên ở góc dưới trái
      c.fillStyle = '#3f484f';
      c.beginPath();
      c.moveTo(1, 79);
      c.lineTo(24, 75);
      c.lineTo(31, 86);
      c.lineTo(27, 96);
      c.lineTo(2, 96);
      c.closePath();
      c.fill();
      c.strokeStyle = '#6d7882';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(2, 80);
      c.lineTo(23, 76);
      c.lineTo(29.5, 86);
      c.stroke();
      drawBrokenRune(c, 15.5, 86.5, 5.2, 2.2, 8);

      // Cổ
      c.fillStyle = '#d99978';
      c.fillRect(40, 54, 16, 12);
      c.fillStyle = '#b9785a';
      c.beginPath();
      c.moveTo(40, 54);
      c.lineTo(56, 54);
      c.lineTo(48, 61);
      c.closePath();
      c.fill();

      // Khuôn mặt sắc sảo
      c.fillStyle = '#efc0a0';
      c.beginPath();
      c.moveTo(33.5, 38);
      c.quadraticCurveTo(33.5, 25, 48, 25);
      c.quadraticCurveTo(62.5, 25, 62.5, 38);
      c.quadraticCurveTo(62, 51, 53.5, 57.5);
      c.quadraticCurveTo(48, 61, 42.5, 57.5);
      c.quadraticCurveTo(34, 51, 33.5, 38);
      c.closePath();
      c.fill();
      // Bóng má nhẹ
      c.fillStyle = 'rgba(182, 108, 78, 0.25)';
      c.beginPath();
      c.moveTo(34.5, 44);
      c.quadraticCurveTo(38, 53, 44, 57.5);
      c.lineTo(36, 50);
      c.closePath();
      c.moveTo(61.5, 44);
      c.quadraticCurveTo(58, 53, 52, 57.5);
      c.lineTo(60, 50);
      c.closePath();
      c.fill();

      // Vết sẹo trắng xước trên má trái (bên phải khung hình)
      c.strokeStyle = 'rgba(255, 248, 242, 0.88)';
      c.lineWidth = 2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(55.5, 45.2);
      c.lineTo(59.2, 50.8);
      c.stroke();

      // Mắt nâu cam sắc bén (giống ảnh, không phải xanh lá)
      for (const side of [-1, 1]) {
        const ex = 48 + side * 7.2;
        const ey = 41.2;
        // Lòng trắng
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.moveTo(ex - side * 3.8, ey + 0.5);
        c.quadraticCurveTo(ex, ey - 3.2, ex + side * 4.1, ey - 0.8);
        c.quadraticCurveTo(ex, ey + 2.8, ex - side * 3.8, ey + 0.5);
        c.closePath();
        c.fill();
        // Tròng mắt nâu cam rực
        c.fillStyle = '#c2410c';
        c.beginPath();
        c.arc(ex, ey, 2.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f97316';
        c.beginPath();
        c.arc(ex, ey + 0.4, 1.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#18100d';
        c.beginPath();
        c.arc(ex, ey, 1.1, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(ex - 0.8, ey - 0.8, 0.7, 0, Math.PI * 2);
        c.fill();
        // Viền mi trên đậm sắc sảo
        c.strokeStyle = '#241816';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(ex - side * 4.2, ey + 0.6);
        c.quadraticCurveTo(ex, ey - 3.4, ex + side * 4.8, ey - 1.2);
        c.stroke();
      }

      // Chân mày cau dữ dội
      c.strokeStyle = '#3b2b25';
      c.lineWidth = 2.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(35.2, 36.2);
      c.lineTo(44.2, 38.6);
      c.moveTo(60.8, 36.2);
      c.lineTo(51.8, 38.6);
      c.stroke();

      // Sống mũi & môi trầm tự tin
      c.strokeStyle = 'rgba(176, 108, 78, 0.6)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(47.2, 43.2);
      c.lineTo(46.2, 47.6);
      c.lineTo(49.4, 48.2);
      c.stroke();
      c.fillStyle = '#ad5248';
      c.beginPath();
      c.moveTo(43.5, 52.6);
      c.quadraticCurveTo(48, 51.3, 52.5, 52.6);
      c.quadraticCurveTo(48, 55.2, 43.5, 52.6);
      c.closePath();
      c.fill();

      // Tóc mái trắng bạc ôm hai bên khuôn mặt
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.moveTo(26, 47);
      c.quadraticCurveTo(25, 16, 50, 14);
      c.quadraticCurveTo(73, 15, 70, 48);
      c.lineTo(63, 54);
      c.lineTo(61, 37);
      c.lineTo(54, 29);
      c.lineTo(48, 37);
      c.lineTo(43, 28);
      c.lineTo(35, 39);
      c.lineTo(34, 54);
      c.closePath();
      c.fill();

      // Mảng sáng & chỏm mái nhọn
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(31, 43);
      c.quadraticCurveTo(32, 19, 51, 16);
      c.quadraticCurveTo(66, 18, 66, 41);
      c.lineTo(60, 32);
      c.lineTo(52, 26);
      c.lineTo(47, 36);
      c.lineTo(41, 27);
      c.lineTo(34, 37);
      c.closePath();
      c.fill();
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(48, 17);
      c.lineTo(56, 10);
      c.lineTo(58, 22);
      c.closePath();
      c.fill();
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(44, 23);
      c.lineTo(47, 35);
      c.moveTo(54, 21);
      c.lineTo(60, 34);
      c.moveTo(38, 26);
      c.lineTo(32, 42);
      c.stroke();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#0c3322';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.beginPath(); c.moveTo(24, 8); c.lineTo(36, 20); c.lineTo(24, 40); c.lineTo(12, 20); c.closePath(); c.stroke(); c.fillStyle = '#bbf7d0'; c.beginPath(); c.arc(24, 22, 4.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#0d3822';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(16 + k * 9, 38 - k * 8, 12, -1.2, 0.6); c.stroke(); }
      } else if (slot === 'W') {
        c.fillStyle = '#1a3610';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; c.fillRect(26 + Math.cos(a) * 9, 26 + Math.sin(a) * 9, 4, 4); } c.beginPath(); c.arc(28, 28, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#0c332b';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(34, 197, 94, 0.35)'; c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.beginPath(); c.moveTo(16, 14); c.lineTo(40, 14); c.lineTo(36, 34); c.lineTo(28, 44); c.lineTo(20, 34); c.closePath(); c.fill(); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#0a2e1c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 4; c.beginPath(); c.moveTo(10, 44); c.lineTo(44, 10); c.stroke(); c.strokeStyle = '#bbf7d0'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 16, -1.2, 0.6); c.stroke(); c.beginPath(); c.arc(28, 28, 22, -1.0, 0.4); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 20 * shScale, 10 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (ch.rivenRTimer > 0) {
        const t = performance.now() * 0.012;
        c.strokeStyle = 'rgba(74, 222, 128, 0.85)'; c.lineWidth = 2.8; c.shadowColor = '#22c55e'; c.shadowBlur = 12;
        c.beginPath(); c.ellipse(0, 2, 33, 14, 0, t, t + Math.PI * 1.35); c.stroke();
        c.shadowBlur = 0;
      }
      if (ch.rivenPStacks > 0) {
        const t = performance.now() * 0.008;
        c.fillStyle = '#4ade80'; c.shadowColor = '#22c55e'; c.shadowBlur = 8;
        for (let i = 0; i < ch.rivenPStacks; i++) {
          const a = t + (i * Math.PI * 2) / ch.rivenPStacks;
          c.beginPath(); c.arc(Math.cos(a) * 24, -18 + Math.sin(a) * 9, 3.2, 0, Math.PI * 2); c.fill();
        }
        c.shadowBlur = 0;
      }

      let qJumpZ = 0;
      if (ch.rivenQDash) {
        const qp = clamp(ch.rivenQDash.t / ch.rivenQDash.dur, 0, 1);
        qJumpZ = Math.sin(qp * Math.PI) * (ch.rivenQDash.step === 3 ? 42 : 16);
      }
      c.translate(0, -ch.airborneZ - qJumpZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.0;
      const stride = Math.sin(ch.walkCycle) * 5.0;
      const isUlted = ch.rivenRTimer > 0;
      const flash = ch.hurtFlash > 0;
      c.scale(flip * sc, sc);

      // Tính góc & vị trí kiếm (đứng yên: ngang sau đùi giống ảnh; tấn công: vung ra trước)
      const aaP = ch.aaAnim > 0 ? clamp(ch.aaAnim / 0.22, 0, 1) : 0;
      const attackSwing = aaP > 0 ? Math.sin(aaP * Math.PI) : 0;
      const swingTarget = ch.aaSwingDir >= 0 ? 6.45 : -0.25;
      const swRot = 2.94 + (swingTarget - 2.94) * attackSwing;
      const swX = 10.5 + 1.2 * attackSwing;
      const swY = -20.5 + bob - 4.0 * attackSwing;
      const swordInFront = attackSwing >= 0.32;

      // === LAYER 1: Kiếm (lúc đứng nghỉ đặt phía sau đùi) & đuôi ngựa tóc ===
      if (!swordInFront) {
        drawRunicSword(c, isUlted, ch.rivenPStacks, swX, swY, swRot);
      }

      // Đuôi ngựa tóc trắng xòe nhọn sau gáy
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(-2, -49 + bob);
      c.lineTo(-12, -59 + bob);
      c.lineTo(-7, -51 + bob);
      c.lineTo(-16, -53 + bob);
      c.lineTo(-8, -46 + bob);
      c.lineTo(-14, -42 + bob);
      c.lineTo(-6, -42 + bob);
      c.closePath();
      c.fill();
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(-2, -50 + bob);
      c.lineTo(-11, -58 + bob);
      c.lineTo(-6, -49 + bob);
      c.lineTo(-13, -51 + bob);
      c.lineTo(-5, -46 + bob);
      c.closePath();
      c.fill();

      // === LAYER 2: Chân, hình xăm trắng trên đùi phải & ủng da nâu ===
      const rKneeX = -7.8 - stride * 0.42;
      const rFootX = -9.6 - stride * 0.55;
      const lKneeX = 7.8 + stride * 0.42;
      const lFootX = 9.0 + stride * 0.55;

      // Đùi phải (bên trái khung hình)
      c.fillStyle = flash ? '#ffffff' : '#ebc0a2';
      c.beginPath();
      c.moveTo(-10.5, -21 + bob);
      c.lineTo(-1.2, -21 + bob);
      c.lineTo(rKneeX + 3.2, -7.5);
      c.lineTo(rKneeX - 3.6, -7.5);
      c.closePath();
      c.fill();
      // Dấu ấn vòng tròn khuyết màu trắng trên đùi phải
      if (!flash) {
        c.strokeStyle = 'rgba(255, 250, 245, 0.88)';
        c.lineWidth = 2.0;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(-6.0 - stride * 0.16, -14.2 + bob * 0.4, 3.3, -Math.PI * 0.55, Math.PI * 0.82);
        c.stroke();
      }

      // Đùi trái (bên phải khung hình)
      c.fillStyle = flash ? '#ffffff' : '#dfa887';
      c.beginPath();
      c.moveTo(1.2, -21 + bob);
      c.lineTo(10.5, -21 + bob);
      c.lineTo(lKneeX + 3.6, -7.5);
      c.lineTo(lKneeX - 3.2, -7.5);
      c.closePath();
      c.fill();

      // Quần short nâu sẫm
      c.fillStyle = '#3d281e';
      c.beginPath();
      c.moveTo(-9.5, -23 + bob);
      c.lineTo(9.5, -23 + bob);
      c.lineTo(10.2, -16.8 + bob);
      c.lineTo(1.2, -17.2 + bob);
      c.lineTo(0, -19.2 + bob);
      c.lineTo(-1.2, -17.2 + bob);
      c.lineTo(-10.2, -16.8 + bob);
      c.closePath();
      c.fill();

      // Ủng da nâu phải
      c.fillStyle = '#5c3626';
      c.beginPath();
      c.moveTo(rKneeX - 4.3, -8.5);
      c.lineTo(rKneeX + 4.3, -8.5);
      c.lineTo(rKneeX + 4.0, -4.2);
      c.lineTo(rFootX + 3.0, 5.2);
      c.lineTo(rFootX - 3.2, 5.2);
      c.lineTo(rKneeX - 4.0, -4.2);
      c.closePath();
      c.fill();
      c.fillStyle = '#734632'; // cổ ủng lật
      c.beginPath();
      c.roundRect(rKneeX - 4.6, -9.2, 9.2, 5.2, 1.5);
      c.fill();
      c.fillStyle = '#3a2016'; // quai cổ chân
      c.fillRect(rFootX - 3.2, 2.5, 6.4, 2.0);
      c.fillStyle = '#202226'; // mũi & đế giày đen
      c.beginPath();
      c.moveTo(rFootX - 5.2, 8.2);
      c.quadraticCurveTo(rFootX - 5.0, 4.6, rFootX - 1.5, 4.6);
      c.lineTo(rFootX + 3.1, 4.6);
      c.lineTo(rFootX + 3.2, 8.2);
      c.closePath();
      c.fill();
      drawBootDiamond(c, rKneeX - 0.5, -6.2, 1.9, 2.8);

      // Ủng da nâu trái
      c.fillStyle = '#5c3626';
      c.beginPath();
      c.moveTo(lKneeX - 4.3, -8.5);
      c.lineTo(lKneeX + 4.3, -8.5);
      c.lineTo(lKneeX + 4.0, -4.2);
      c.lineTo(lFootX + 3.2, 5.2);
      c.lineTo(lFootX - 3.0, 5.2);
      c.lineTo(lKneeX - 4.0, -4.2);
      c.closePath();
      c.fill();
      c.fillStyle = '#734632';
      c.beginPath();
      c.roundRect(lKneeX - 4.6, -9.2, 9.2, 5.2, 1.5);
      c.fill();
      c.fillStyle = '#3a2016';
      c.fillRect(lFootX - 3.2, 2.5, 6.4, 2.0);
      c.fillStyle = '#202226';
      c.beginPath();
      c.moveTo(lFootX - 3.1, 4.6);
      c.lineTo(lFootX + 1.5, 4.6);
      c.quadraticCurveTo(lFootX + 5.2, 4.6, lFootX + 5.6, 8.2);
      c.lineTo(lFootX - 3.2, 8.2);
      c.closePath();
      c.fill();
      drawBootDiamond(c, lKneeX + 0.5, -6.2, 1.9, 2.8);

      // === LAYER 3: Váy áo đỏ mận viền bạc, áo vải quấn kem & đai da nâu ===
      c.fillStyle = flash ? '#ffffff' : '#6e2336';
      c.beginPath();
      c.moveTo(-8.2, -31 + bob);
      c.lineTo(8.2, -31 + bob);
      c.lineTo(12.2, -10.5 + bob);
      c.lineTo(6.5, -5.5 + bob);
      c.lineTo(2.4, -15.2 + bob);
      c.lineTo(0.8, -19.2 + bob);
      c.lineTo(-3.8, -17.5 + bob);
      c.lineTo(-8.0, -16.8 + bob);
      c.lineTo(-9.3, -18.5 + bob);
      c.lineTo(-12.4, -16.0 + bob);
      c.closePath();
      c.fill();

      // Mảng sáng trên thân váy đỏ mận & viền hình học xám bạc
      if (!flash) {
        c.fillStyle = '#872c43';
        c.beginPath();
        c.moveTo(-3.5, -30 + bob);
        c.lineTo(5.8, -30 + bob);
        c.lineTo(9.8, -11.5 + bob);
        c.lineTo(6.5, -7.2 + bob);
        c.lineTo(2.4, -16 + bob);
        c.closePath();
        c.fill();

        c.strokeStyle = '#b4bec7';
        c.lineWidth = 1.4;
        // Viền gấu & sọc chéo đặc trưng vạt trái dài
        c.beginPath();
        c.moveTo(-12.2, -16.2 + bob);
        c.lineTo(-9.3, -18.5 + bob);
        c.lineTo(-8.0, -16.8 + bob);
        c.lineTo(-3.8, -17.5 + bob);
        c.lineTo(0.8, -19.2 + bob);
        c.lineTo(2.4, -15.2 + bob);
        c.lineTo(6.5, -5.8 + bob);
        c.lineTo(12.0, -10.7 + bob);
        c.stroke();
        // Đường trang trí hình học bên trong vạt áo
        c.lineWidth = 1.05;
        c.beginPath();
        c.moveTo(0.5, -30.5 + bob);
        c.lineTo(0.5, -20 + bob);
        c.moveTo(-6.2, -28 + bob);
        c.lineTo(6.6, -28 + bob);
        c.moveTo(4.0, -21 + bob);
        c.lineTo(6.8, -9.5 + bob);
        c.lineTo(9.4, -12 + bob);
        c.stroke();
      }

      // Áo vải quấn màu kem vắt chéo ngực
      c.fillStyle = flash ? '#ffffff' : '#e5ddd0';
      c.beginPath();
      c.moveTo(-7.8, -37.2 + bob);
      c.lineTo(-2.0, -37.2 + bob);
      c.quadraticCurveTo(4.5, -35.8 + bob, 8.6, -32.2 + bob);
      c.lineTo(8.0, -28.6 + bob);
      c.quadraticCurveTo(0, -27.2 + bob, -7.8, -29.2 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#b4a898';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-7.2, -33.6 + bob);
        c.quadraticCurveTo(0.8, -31.8 + bob, 8.0, -30.4 + bob);
        c.moveTo(-5.8, -36.5 + bob);
        c.quadraticCurveTo(1.5, -33.8 + bob, 7.6, -32.4 + bob);
        c.stroke();
      }
      // Khóa bạc nhỏ trên dây vai phải
      c.fillStyle = '#6c7680';
      c.fillRect(-7.5, -39.0 + bob, 3.6, 2.8);
      c.fillStyle = '#b5bec6';
      c.fillRect(-7.0, -38.4 + bob, 2.6, 0.9);

      // Đai da nâu chéo hông + khóa sắt chữ nhật
      c.fillStyle = '#7c4123';
      c.beginPath();
      c.moveTo(-9.6, -26.8 + bob);
      c.lineTo(9.8, -21.2 + bob);
      c.lineTo(9.2, -17.4 + bob);
      c.lineTo(-9.8, -23.0 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#4a2411';
      c.lineWidth = 0.8;
      c.stroke();
      // Khóa thắt lưng sắt
      c.save();
      c.translate(1.2, -21.8 + bob);
      c.rotate(0.28);
      c.fillStyle = '#5f6972';
      c.fillRect(-3.4, -2.5, 6.8, 5.0);
      c.fillStyle = '#2d3338';
      c.fillRect(-0.8, -1.7, 1.6, 3.4);
      c.strokeStyle = '#9aa4ad';
      c.lineWidth = 0.7;
      c.strokeRect(-3.4, -2.5, 6.8, 5.0);
      c.restore();

      // === LAYER 4: Tay phải + Găng tay cổ ngữ xanh lá, Cổ, Đầu & Mặt ===
      // Cánh tay trần phải
      c.fillStyle = flash ? '#ffffff' : '#efc0a0';
      c.beginPath();
      c.moveTo(-8.2, -37.2 + bob);
      c.lineTo(-14.6, -30.5 + bob);
      c.lineTo(-11.2, -27.5 + bob);
      c.lineTo(-5.8, -33.2 + bob);
      c.closePath();
      c.fill();

      // Găng tay sắt hầm hố + cổ ngữ xanh lá phát sáng
      c.fillStyle = '#454e56';
      c.beginPath();
      c.moveTo(-19.5, -28.0 + bob);
      c.lineTo(-17.0, -32.2 + bob);
      c.lineTo(-10.5, -31.8 + bob);
      c.lineTo(-9.0, -26.2 + bob);
      c.lineTo(-12.2, -22.2 + bob);
      c.lineTo(-17.2, -23.0 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#707b85';
      c.lineWidth = 1.0;
      c.stroke();
      // Răng cưa kim loại quanh cổ găng
      c.fillStyle = '#2c3237';
      c.fillRect(-20.4, -27.2 + bob, 2.0, 2.6);
      c.fillRect(-16.0, -22.8 + bob, 2.4, 1.8);
      // Cổ ngữ xanh lá phát sáng trên găng
      drawBrokenRune(c, -14.2, -27.3 + bob, 2.7, 1.3, 7);
      // Bàn tay thép nắm đấm
      c.fillStyle = '#384047';
      c.beginPath();
      c.arc(-9.6, -32.8 + bob, 3.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#76828c';
      c.beginPath();
      c.arc(-10.2, -33.6 + bob, 1.5, 0, Math.PI * 2);
      c.fill();

      // Cổ
      c.fillStyle = flash ? '#ffffff' : '#dfa180';
      c.fillRect(-2.6, -40.5 + bob, 5.4, 4.5);

      // Khuôn mặt (hướng nhẹ sang phải)
      c.fillStyle = flash ? '#ffffff' : '#efc0a0';
      c.beginPath();
      c.ellipse(0.6, -45.2 + bob, 6.8, 7.8, 0, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        // Mắt nâu cam
        c.fillStyle = '#d9480f';
        c.beginPath();
        c.ellipse(2.2, -45.2 + bob, 1.35, 1.15, 0, 0, Math.PI * 2);
        c.ellipse(5.5, -45.2 + bob, 1.15, 1.1, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#231715';
        c.fillRect(0.6, -46.6 + bob, 3.2, 0.9);
        c.fillRect(4.3, -46.5 + bob, 2.4, 0.9);
        // Sẹo trắng nhỏ má trái
        c.strokeStyle = 'rgba(255, 250, 244, 0.9)';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(4.0, -43.4 + bob);
        c.lineTo(5.2, -41.4 + bob);
        c.stroke();
      }

      // Tóc mái trắng bạch kim ôm mặt
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.moveTo(-6.8, -44.2 + bob);
      c.quadraticCurveTo(-7.0, -54.5 + bob, 1.2, -54.8 + bob);
      c.quadraticCurveTo(8.5, -54.2 + bob, 7.8, -44.5 + bob);
      c.lineTo(5.4, -47.5 + bob);
      c.lineTo(2.4, -49.6 + bob);
      c.lineTo(0.2, -46.8 + bob);
      c.lineTo(-2.8, -49.4 + bob);
      c.lineTo(-5.0, -42.5 + bob);
      c.closePath();
      c.fill();
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(-4.8, -48.5 + bob);
      c.quadraticCurveTo(-2.2, -55.2 + bob, 4.2, -53.8 + bob);
      c.lineTo(6.6, -48.0 + bob);
      c.lineTo(2.4, -50.2 + bob);
      c.lineTo(0.2, -47.5 + bob);
      c.closePath();
      c.fill();

      // === LAYER 5: Giáp vai trái sắt xám góc cạnh + Tay trái quấn băng cầm kiếm ===
      // Dây da nâu giữ giáp vai
      c.fillStyle = '#6d3c22';
      c.beginPath();
      c.moveTo(4.5, -38.5 + bob);
      c.lineTo(9.8, -36.5 + bob);
      c.lineTo(9.2, -31.8 + bob);
      c.lineTo(5.0, -32.8 + bob);
      c.closePath();
      c.fill();

      // Giáp vai trái bản to góc cạnh (nằm cạnh quai hàm không che mặt)
      c.fillStyle = '#485259';
      c.beginPath();
      c.moveTo(6.8, -39.5 + bob);
      c.lineTo(10.5, -42.8 + bob);
      c.lineTo(12.6, -41.5 + bob);
      c.lineTo(13.2, -39.2 + bob);
      c.lineTo(16.6, -37.8 + bob);
      c.lineTo(18.0, -31.0 + bob);
      c.lineTo(15.8, -28.6 + bob);
      c.lineTo(8.5, -28.8 + bob);
      c.lineTo(6.8, -33.8 + bob);
      c.closePath();
      c.fill();
      c.fillStyle = '#73808a';
      c.beginPath();
      c.moveTo(7.4, -39.2 + bob);
      c.lineTo(10.5, -42.2 + bob);
      c.lineTo(12.0, -40.8 + bob);
      c.lineTo(15.2, -37.2 + bob);
      c.lineTo(14.8, -32.2 + bob);
      c.lineTo(9.2, -32.2 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#252b30';
      c.lineWidth = 1.1;
      c.stroke();

      // Khi vung kiếm tấn công thì vẽ kiếm phía trước thân
      if (swordInFront) {
        drawRunicSword(c, isUlted, ch.rivenPStacks, swX, swY, swRot);
      }

      // Cánh tay trái quấn băng kem nối thẳng từ giáp vai tới cán kiếm
      const elbowX = 12.6 + 1.0 * attackSwing;
      const elbowY = -26.2 + bob - 1.5 * attackSwing;
      c.strokeStyle = flash ? '#ffffff' : '#e5ddd0';
      c.lineWidth = 4.6;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(9.8, -31.2 + bob);
      c.lineTo(elbowX, elbowY);
      c.lineTo(swX, swY);
      c.stroke();
      // Nét sọc băng quấn trên cẳng tay
      if (!flash) {
        c.strokeStyle = '#aea191';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(elbowX - 2.0, elbowY + 1.2);
        c.lineTo(elbowX + 2.0, elbowY - 0.5);
        c.moveTo((elbowX + swX) / 2 - 2.0, (elbowY + swY) / 2 + 1.0);
        c.lineTo((elbowX + swX) / 2 + 2.0, (elbowY + swY) / 2 - 0.6);
        c.stroke();
      }
      // Bàn tay quấn băng nắm cán kiếm
      c.fillStyle = flash ? '#ffffff' : '#e5ddd0';
      c.beginPath();
      c.arc(swX, swY, 2.9, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#9c8f7f';
      c.lineWidth = 0.8;
      c.stroke();

      c.restore();
    },
    projectiles: {
      rivenWindSlash(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(74, 222, 128, 0.32)';
        ctx.beginPath(); ctx.arc(-5, 0, 28, -1.25, 1.25); ctx.quadraticCurveTo(8, 0, -5, -26); ctx.fill();
        ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(-6, 0, 27, -1.22, 1.22); ctx.stroke();
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(-13, 0, 20, -1.0, 1.0); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    projectileYOffset: { rivenWindSlash: 60 },
    slashFx: {
      rivenSlash(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(74,222,128,${a})` : `rgba(167,243,208,${a})`, s.crit ? 6.5 : 4.5, 44 * (s.rMult || 1));
      },
      rivenQSlam(ctx, s, a, api) {
        drawRivenRing(ctx, s, a);
      },
      rivenW(ctx, s, a, api) {
        drawRivenRing(ctx, s, a);
      },
      rivenR1(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(74, 222, 128, ${a})`; ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 22; ctx.lineWidth = 10 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y - 12, s.r * (1.1 - a * 0.45), 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.rivenRTimer > 0 ? { priority: 210, text: `LƯỠI KIẾM (${ch.rivenRTimer.toFixed(1)}s)`, color: '#4ade80' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: clamp(ch.rivenPStacks / 3, 0, 1), color: '#4ade80' };
    },
    sfx: {
      rivenQ(step) { this.whoosh(step === 3 ? 1900 : 2400, step === 3 ? 220 : 480, step === 3 ? 0.26 : 0.16, step === 3 ? 0.30 : 0.22, 2.0); this.tone('triangle', step === 3 ? 520 : 960, step === 3 ? 110 : 280, step === 3 ? 0.22 : 0.11, 0.16); },
      rivenW() { this.tone('sawtooth', 480, 110, 0.22, 0.24); this.tone('sine', 1240, 520, 0.18, 0.18); this.whoosh(2200, 320, 0.20, 0.26, 2.2); },
      rivenE() { this.whoosh(1800, 580, 0.16, 0.20, 2.8); this.tone('sine', 460, 920, 0.14, 0.14); },
      rivenR1() { this.tone('sawtooth', 220, 640, 0.42, 0.22); this.tone('sine', 540, 1320, 0.38, 0.18); this.whoosh(800, 2800, 0.44, 0.30, 2.0); },
      rivenR2() { this.whoosh(2800, 320, 0.34, 0.32, 2.4); this.tone('sawtooth', 880, 210, 0.28, 0.20); }
    }
  });
})();