(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Vẽ đầu chùy đèn lồng gai bằng đồng rực lửa (dùng chung cho tư thế thường, đòn đánh và khi quay E)
   * Gốc tọa độ (0, 0) là cổ đèn nơi nối với cán gỗ; đầu gai hướng sang +X.
   */
  function drawBrazierHead(c, mode, t, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const flick = Math.sin(t * 18) * 1.4 + Math.cos(t * 27) * 0.8;
    const isRProc = mode === 'r';
    const isW = mode === 'w';
    const isRBuff = mode === 'rbuff';

    const coreColor = isRProc ? '#fdf4ff' : (isW ? '#ffffff' : '#fff7d6');
    const midColor = isRProc ? '#e879f9' : (isW ? '#fde047' : '#fbbf24');
    const outerColor = isRProc ? '#9333ea' : (isW ? '#f97316' : '#ea580c');
    const glowColor = isRProc ? '#d946ef' : (isW ? '#fde047' : '#f97316');

    // Luồng lửa kéo ngược ra sau đầu đèn
    const trailGrad = c.createLinearGradient(-16 - flick * 2, -6, 8, 2);
    trailGrad.addColorStop(0, 'rgba(234, 88, 12, 0)');
    trailGrad.addColorStop(0.45, isRProc ? 'rgba(192, 132, 252, 0.55)' : 'rgba(249, 115, 22, 0.62)');
    trailGrad.addColorStop(1, isRProc ? 'rgba(240, 171, 252, 0.85)' : 'rgba(253, 224, 71, 0.88)');
    c.fillStyle = trailGrad;
    c.beginPath();
    c.moveTo(6, -6);
    c.quadraticCurveTo(-5, -13 - flick, -18 - flick * 1.5, -8 - flick * 0.5);
    c.quadraticCurveTo(-9, -4, -14 - flick, -1 + flick * 0.4);
    c.quadraticCurveTo(-4, 2, 6, 4);
    c.closePath();
    c.fill();

    // Hào quang nóng của lò lửa
    c.save();
    c.shadowColor = glowColor;
    c.shadowBlur = isW || isRProc ? 20 : (isRBuff ? 16 : 12);
    const fireR = isW ? 11.5 : (isRProc || isRBuff ? 10 : 8.5);
    const fireGrad = c.createRadialGradient(4, 0, 1.5, 4, 0, fireR);
    fireGrad.addColorStop(0, coreColor);
    fireGrad.addColorStop(0.45, midColor);
    fireGrad.addColorStop(1, outerColor);
    c.fillStyle = fireGrad;
    c.beginPath();
    c.ellipse(4.5, 0, 6.8, 6.2 + flick * 0.25, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Cổ nối đồng ở đuôi đèn
    c.fillStyle = '#473620';
    c.fillRect(-3.5, -5.5, 4.5, 11);
    c.fillStyle = '#9c783f';
    c.fillRect(-2.5, -6.5, 3, 13);

    // Các nan lồng sắt / đồng bao quanh lõi lửa
    c.strokeStyle = '#3b2b18';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, -6.5); c.lineTo(10, -7);
    c.moveTo(0, -2); c.lineTo(10, -2);
    c.moveTo(0, 2); c.lineTo(10, 2);
    c.moveTo(0, 6.5); c.lineTo(10, 7);
    c.stroke();

    // Vòng đồng trước & gai nhọn quanh đầu chùy
    c.fillStyle = '#6e522c';
    c.strokeStyle = '#291d10';
    c.lineWidth = 0.9;

    // Gai trên & dưới (thân giữa)
    c.beginPath();
    c.moveTo(2, -6.5); c.lineTo(4.5, -12.5); c.lineTo(7, -6.5);
    c.moveTo(2, 6.5); c.lineTo(4.5, 12.5); c.lineTo(7, 6.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Đĩa mặt đồng có gai chính phía trước
    const capGrad = c.createLinearGradient(8, -9.5, 13, 9.5);
    capGrad.addColorStop(0, '#c49b56');
    capGrad.addColorStop(0.5, '#806133');
    capGrad.addColorStop(1, '#3d2d18');
    c.fillStyle = capGrad;
    c.beginPath();
    c.roundRect(8.5, -8.5, 5, 17, 2);
    c.fill();
    c.stroke();

    // Hàng gai vương miện quanh đĩa trước
    const spikeFill = '#9e7c44';
    c.fillStyle = spikeFill;
    c.beginPath();
    c.moveTo(9.5, -8); c.lineTo(12, -14.2); c.lineTo(13.2, -7.2);
    c.moveTo(9.5, 8); c.lineTo(12, 14.2); c.lineTo(13.2, 7.2);
    c.moveTo(12.2, -5.8); c.lineTo(17.5, -9.2); c.lineTo(13.5, -2.5);
    c.moveTo(12.2, 5.8); c.lineTo(17.5, 9.2); c.lineTo(13.5, 2.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Gai mũi nhọn lớn chính giữa đầu chùy
    const tipGrad = c.createLinearGradient(13, -3.5, 23, 3.5);
    tipGrad.addColorStop(0, '#d1ab66');
    tipGrad.addColorStop(0.55, '#876738');
    tipGrad.addColorStop(1, '#3a2b17');
    c.fillStyle = tipGrad;
    c.beginPath();
    c.moveTo(13, -3.8);
    c.lineTo(23.5, 0);
    c.lineTo(13, 3.8);
    c.closePath();
    c.fill();
    c.stroke();

    // Tia lửa văng quanh đầu chùy
    c.fillStyle = coreColor;
    for (let i = 0; i < 3; i++) {
      const spPhase = (t * 3.5 + i * 2.1) % 1;
      const sx = 6 - spPhase * 18;
      const sy = Math.sin(i * 4 + t * 8) * (5 + spPhase * 5) - spPhase * 5;
      c.globalAlpha = (1 - spPhase) * 0.9;
      c.beginPath();
      c.arc(sx, sy, 1.3 * (1 - spPhase * 0.5), 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    c.restore();
  }

  /**
   * Vẽ chuôi móc neo đặc trưng ở đuôi cán gỗ
   */
  function drawStaffPommel(c, x, y) {
    c.save();
    c.translate(x, y);
    c.fillStyle = '#5e4b30';
    c.strokeStyle = '#241b11';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(2, -2.5);
    c.lineTo(-4, -3.5);
    c.quadraticCurveTo(-8.5, -8.5, -3.5, -10.5);
    c.quadraticCurveTo(-5, -6, -6, -1.5);
    c.lineTo(-6, 1.5);
    c.quadraticCurveTo(-5, 6, -3.5, 10.5);
    c.quadraticCurveTo(-8.5, 8.5, -4, 3.5);
    c.lineTo(2, 2.5);
    c.closePath();
    c.fill();
    c.stroke();

    // Thanh ngang nhỏ nối móc neo
    c.fillStyle = '#9c7d49';
    c.beginPath();
    c.rect(-2.5, -4, 2.2, 8);
    c.fill();
    c.restore();
  }

  window.registerChampion({
    id: 'jax',
    label: 'Jax',
    info: { role: 'Đấu Sĩ / Tay Đôi', res: 'NĂNG LƯỢNG', hp: 1060, ad: 68, arm: 36, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 94, adG: 4.2, asG: 0.031, armG: 3.8, mrG: 1.9 },
    skills: {
      P: { name: 'Không Khoan Nhượng', meta: 'Nội tại | +7% Tốc đánh mỗi đòn đánh (tối đa +56%)', desc: 'Mỗi đòn đánh thường lên tướng, lính hoặc Trụ tăng +7% Tốc Độ Đánh trong 3.5s, cộng dồn tối đa 8 lần (+56% Tốc Độ Đánh).' },
      Q: { name: 'Nhảy Và Nện (Q)', meta: 'Hồi: 7.5s | 55 NL | Nhảy lên địch, lính đồng minh hoặc Cắm Mắt', desc: 'Nhảy vượt địa hình (kể cả tường Đại Địa Chấn) tới tướng địch, lính địch, LÍNH ĐỒNG MINH hoặc tự Cắm Mắt tại vị trí chuột (tầm 345). Gây sát thương vật lý (tăng theo cấp + 90% SMCK) lên kẻ địch; kích hoạt kèm Vận Sức (W) nếu đang bật!' },
      W: { name: 'Vận Sức (W)', meta: 'Hồi: 4.0s | 30 NL | Tái tạo đòn đánh & +ST Phép', desc: 'Tái tạo đòn đánh thường ngay lập tức và cường hóa đòn đánh kế tiếp (+25 tầm đánh) hoặc cú Nhảy Và Nện (Q) gây thêm sát thương phép (tăng theo cấp + 45% SMCK; 50% hiệu lực lên Trụ).' },
      E: { name: 'Phản Công (E)', meta: 'Hồi: 12s | 55 NL | Né 100% đòn đánh thường & Choáng 1.0s', desc: 'Quay cột đèn trong 2.0s (ấn lại E sau 0.75s để kích hoạt sớm): NÉ HOÀN TOÀN mọi đòn đánh thường (của tướng lẫn lính, trừ Trụ) và giảm 25% sát thương kỹ năng! Khi kết thúc, làm Choáng 1.0s và gây sát thương phép (tăng theo cấp + 4% Máu tối đa mục tiêu), tăng +20% cho mỗi đòn né được (tối đa +100%)!' },
      R: { name: 'Bậc Thầy Vũ Khí (R)', meta: 'Hồi: 30s | 80 NL | Đòn thứ 3 (thứ 2 khi bật) +ST Phép & +Giáp/KP', desc: 'Nội tại: Mỗi đòn đánh thứ 3 liên tiếp gây thêm sát thương phép (tăng theo cấp + 45% SMCK). Kích hoạt: Vung cột đèn gây sát thương phép diện rộng (185 px), nhận thêm Giáp & Kháng Phép lớn trong 7s (tăng thêm nếu trúng tướng địch) và rút ngắn nội tại xuống mỗi đòn đánh thứ 2!' }
    },
    portraitBg: '#1b1a30',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền sương mù xanh xám - tím tối kiểu splash art
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#101424');
      bg.addColorStop(0.55, '#26384a');
      bg.addColorStop(1, '#1a112b');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Luồng sáng mờ phía sau bên phải
      const mist = c.createRadialGradient(74, 24, 4, 72, 26, 48);
      mist.addColorStop(0, 'rgba(186, 230, 253, 0.36)');
      mist.addColorStop(0.55, 'rgba(100, 116, 139, 0.14)');
      mist.addColorStop(1, 'rgba(15, 23, 42, 0)');
      c.fillStyle = mist;
      c.fillRect(0, 0, 96, 96);

      // Đuôi tóc tím đậm uốn cao vút phía sau mũ trùm
      const hairGrad = c.createLinearGradient(10, 6, 62, 36);
      hairGrad.addColorStop(0, '#1c1836');
      hairGrad.addColorStop(0.45, '#433b6e');
      hairGrad.addColorStop(0.8, '#2d2650');
      hairGrad.addColorStop(1, '#151226');
      c.fillStyle = hairGrad;
      c.beginPath();
      c.moveTo(49, 20);
      c.bezierCurveTo(44, 0, 18, 2, 5, 19);
      c.quadraticCurveTo(18, 12, 30, 16);
      c.quadraticCurveTo(16, 17, 10, 27);
      c.quadraticCurveTo(26, 20, 46, 29);
      c.closePath();
      c.fill();

      // Sợi tóc highlight
      c.strokeStyle = 'rgba(148, 163, 210, 0.42)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(47, 18);
      c.bezierCurveTo(40, 6, 22, 6, 10, 17);
      c.moveTo(46, 22);
      c.quadraticCurveTo(30, 13, 15, 22);
      c.stroke();

      // Bắp vai cơ bắp xanh tím thò ra dưới áo choàng
      const armGrad = c.createLinearGradient(4, 62, 34, 96);
      armGrad.addColorStop(0, '#3e3d66');
      armGrad.addColorStop(0.45, '#7274a8');
      armGrad.addColorStop(1, '#302d4f');
      c.fillStyle = armGrad;
      c.beginPath();
      c.ellipse(18, 86, 22, 20, -0.35, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#1f1c33';
      c.lineWidth = 1.5;
      c.stroke();

      // Vai áo choàng tím mận rộng & viền vàng đồng
      const cloakGrad = c.createLinearGradient(12, 56, 86, 94);
      cloakGrad.addColorStop(0, '#822c6d');
      cloakGrad.addColorStop(0.55, '#4b1b47');
      cloakGrad.addColorStop(1, '#290f2b');
      c.fillStyle = cloakGrad;
      c.beginPath();
      c.moveTo(2, 96);
      c.quadraticCurveTo(10, 58, 34, 52);
      c.lineTo(66, 52);
      c.quadraticCurveTo(90, 62, 96, 96);
      c.closePath();
      c.fill();

      c.strokeStyle = '#b99352';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(10, 74);
      c.quadraticCurveTo(22, 56, 38, 55);
      c.lineTo(54, 78);
      c.moveTo(64, 55);
      c.quadraticCurveTo(78, 60, 88, 78);
      c.stroke();

      // Dải vải chéo ngực
      c.strokeStyle = '#a07d44';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(22, 66);
      c.lineTo(48, 96);
      c.stroke();

      // Cổ lông xám đen rậm xù quanh gáy & vai
      c.fillStyle = '#12131f';
      c.beginPath();
      c.moveTo(16, 62);
      c.lineTo(20, 48); c.lineTo(27, 44); c.lineTo(25, 34); c.lineTo(35, 32);
      c.lineTo(40, 26); c.lineTo(60, 26); c.lineTo(66, 33); c.lineTo(74, 38);
      c.lineTo(75, 48); c.lineTo(82, 58); c.lineTo(72, 64); c.lineTo(26, 66);
      c.closePath();
      c.fill();

      //Highlight sợi lông màu xanh xám lạnh
      c.fillStyle = '#2b3048';
      c.beginPath();
      c.moveTo(24, 58); c.lineTo(29, 44); c.lineTo(35, 52);
      c.moveTo(58, 34); c.lineTo(68, 36); c.lineTo(64, 46); c.lineTo(74, 46); c.lineTo(67, 56);
      c.moveTo(36, 31); c.lineTo(42, 24); c.lineTo(49, 31);
      c.fill();
      c.strokeStyle = 'rgba(148, 179, 209, 0.48)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(24, 46); c.lineTo(29, 37);
      c.moveTo(62, 30); c.lineTo(69, 38);
      c.moveTo(69, 42); c.lineTo(76, 51);
      c.stroke();

      // Mũ trùm tím mận đặc trưng có chóp đồng nhọn trên đỉnh
      const hoodGrad = c.createLinearGradient(28, 16, 70, 68);
      hoodGrad.addColorStop(0, '#9a3b7d');
      hoodGrad.addColorStop(0.5, '#66245a');
      hoodGrad.addColorStop(1, '#31112e');
      c.fillStyle = hoodGrad;
      c.beginPath();
      c.moveTo(26, 64);
      c.quadraticCurveTo(26, 28, 49, 17);
      c.quadraticCurveTo(72, 28, 70, 64);
      c.quadraticCurveTo(54, 78, 48, 79);
      c.quadraticCurveTo(38, 76, 26, 64);
      c.closePath();
      c.fill();

      c.strokeStyle = '#c59e58';
      c.lineWidth = 2;
      c.stroke();

      // Nếp gấp vải dọc trên đỉnh mũ
      c.strokeStyle = 'rgba(36, 10, 35, 0.65)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(41, 23); c.quadraticCurveTo(35, 42, 36, 62);
      c.moveTo(57, 23); c.quadraticCurveTo(63, 42, 62, 62);
      c.stroke();

      // Chóp kim loại đồng trên đỉnh mũ trùm
      c.fillStyle = '#a88a56';
      c.strokeStyle = '#2d2114';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(49, 11);
      c.lineTo(54, 24);
      c.lineTo(49, 27);
      c.lineTo(44, 24);
      c.closePath();
      c.fill();
      c.stroke();

      // Hốc tối bên trong mũ
      c.fillStyle = '#0e0a19';
      c.beginPath();
      c.moveTo(33, 59);
      c.quadraticCurveTo(31, 31, 49, 27);
      c.quadraticCurveTo(67, 31, 65, 59);
      c.quadraticCurveTo(55, 72, 49, 73);
      c.quadraticCurveTo(42, 71, 33, 59);
      c.closePath();
      c.fill();

      // Khung mặt nạ đồng góc cạnh & khe thở cằm
      const maskGrad = c.createLinearGradient(35, 32, 63, 68);
      maskGrad.addColorStop(0, '#c8a363');
      maskGrad.addColorStop(0.5, '#8c6939');
      maskGrad.addColorStop(1, '#3f2e18');
      c.fillStyle = maskGrad;
      c.beginPath();
      c.moveTo(36, 48);
      c.quadraticCurveTo(35, 33, 49, 31);
      c.quadraticCurveTo(63, 33, 62, 48);
      c.lineTo(56, 67);
      c.lineTo(49, 71);
      c.lineTo(42, 67);
      c.closePath();
      c.fill();

      c.strokeStyle = '#2e2012';
      c.lineWidth = 1.2;
      c.stroke();

      // Khe rãnh dọc trên phần hàm mặt nạ
      c.strokeStyle = '#2b1c10';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(45, 56); c.lineTo(46, 66);
      c.moveTo(49, 55); c.lineTo(49, 68);
      c.moveTo(53, 56); c.lineTo(52, 66);
      c.stroke();

      // Đĩa thép xám đen chứa 6 mắt xanh cyan
      c.fillStyle = '#1b2030';
      c.strokeStyle = '#9e7c44';
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(49, 44, 11.5, 11.5, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Đường gờ giữa mặt kính mắt
      c.strokeStyle = 'rgba(130, 145, 175, 0.35)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(49, 33); c.lineTo(49, 55);
      c.stroke();

      // 6 con mắt xanh cyan phát sáng đúng cụm của Jax
      const eyes = [
        [42.5, 40.5, 2.3],
        [49.5, 36.8, 2.7],
        [56.2, 40.5, 2.3],
        [43.5, 48.2, 2.1],
        [49.5, 46.8, 2.5],
        [55.5, 48.2, 2.1]
      ];
      c.shadowColor = '#38bdf8';
      c.shadowBlur = 9;
      for (const [ex, ey, er] of eyes) {
        c.fillStyle = '#38bdf8';
        c.beginPath();
        c.arc(ex, ey, er, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#e0faff';
        c.beginPath();
        c.arc(ex, ey, er * 0.52, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;

      // Vài đốm tàn lửa bay lên từ đèn ở góc dưới
      const sparks = [[12, 82, 1.5], [22, 68, 1.1], [80, 76, 1.3], [74, 86, 1.6], [30, 90, 1.2]];
      c.fillStyle = '#fbbf24';
      c.shadowColor = '#f97316';
      c.shadowBlur = 6;
      for (const [sx, sy, sr] of sparks) {
        c.beginPath();
        c.arc(sx, sy, sr, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.scale(w / 56, h / 56);

      if (slot === 'P') {
        const bg = c.createRadialGradient(28, 28, 4, 28, 28, 34);
        bg.addColorStop(0, '#6b21a8');
        bg.addColorStop(1, '#1a0a2e');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vòng cung tốc độ rực lửa
        c.strokeStyle = '#f97316';
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.shadowColor = '#f97316';
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(27, 29, 19, -1.7, 0.9);
        c.stroke();
        c.strokeStyle = '#fde047';
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(27, 29, 15, -1.4, 0.7);
        c.stroke();
        c.shadowBlur = 0;

        // Nắm đấm xanh tím quấn băng nâu đỏ
        c.fillStyle = '#5c1e2e';
        c.beginPath();
        c.roundRect(10, 32, 16, 16, 4);
        c.fill();
        c.fillStyle = '#7376ab';
        c.strokeStyle = '#1e1b33';
        c.lineWidth = 1.5;
        c.beginPath();
        c.roundRect(17, 17, 22, 19, 6);
        c.fill();
        c.stroke();
        c.strokeStyle = '#3b375e';
        c.beginPath();
        c.moveTo(23, 18); c.lineTo(23, 30);
        c.moveTo(29, 18); c.lineTo(29, 30);
        c.moveTo(34, 19); c.lineTo(34, 29);
        c.stroke();
      } else if (slot === 'Q') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#1e1233');
        bg.addColorStop(0.6, '#3f163b');
        bg.addColorStop(1, '#7c2d12');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vệt lửa nhảy vồng qua đầu
        c.strokeStyle = '#f97316';
        c.lineWidth = 5;
        c.lineCap = 'round';
        c.shadowColor = '#f97316';
        c.shadowBlur = 10;
        c.beginPath();
        c.moveTo(8, 44);
        c.quadraticCurveTo(10, 12, 42, 14);
        c.stroke();
        c.strokeStyle = '#fef08a';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(11, 40);
        c.quadraticCurveTo(14, 15, 40, 16);
        c.stroke();
        c.shadowBlur = 0;

        // Bóng Jax nhảy giơ chùy
        c.fillStyle = '#130b20';
        c.beginPath();
        c.arc(28, 22, 5.5, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#130b20';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(28, 27); c.lineTo(26, 39);
        c.moveTo(26, 39); c.lineTo(17, 48);
        c.moveTo(26, 39); c.lineTo(37, 46);
        c.moveTo(28, 29); c.lineTo(38, 19);
        c.moveTo(28, 29); c.lineTo(18, 21);
        c.stroke();

        // Chùy gai giơ cao
        c.save();
        c.translate(39, 17);
        c.rotate(-0.4);
        drawBrazierHead(c, 'w', 0.2, 0.52);
        c.restore();
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(32, 24, 4, 28, 28, 36);
        bg.addColorStop(0, '#9a3412');
        bg.addColorStop(0.55, '#431407');
        bg.addColorStop(1, '#1a0a04');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Cán đèn bốc sáng
        c.strokeStyle = '#785636';
        c.lineWidth = 4.8;
        c.beginPath();
        c.moveTo(8, 49);
        c.lineTo(28, 29);
        c.stroke();

        // Đầu đèn lồng gai rực trắng vàng
        c.save();
        c.translate(29, 28);
        c.rotate(-0.78);
        drawBrazierHead(c, 'w', 0.1, 1.05);
        c.restore();
      } else if (slot === 'E') {
        const bg = c.createRadialGradient(28, 28, 4, 28, 28, 34);
        bg.addColorStop(0, '#4c1d95');
        bg.addColorStop(1, '#160b29');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Hai vòng xoáy năng lượng tím - cam
        c.shadowColor = '#c084fc';
        c.shadowBlur = 10;
        c.strokeStyle = '#c084fc';
        c.lineWidth = 4.2;
        c.beginPath();
        c.ellipse(28, 29, 20, 12, -0.35, 0.15, Math.PI * 1.65);
        c.stroke();
        c.shadowColor = '#f97316';
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 2.8;
        c.beginPath();
        c.ellipse(28, 29, 15, 8.5, -0.35, Math.PI * 0.9, Math.PI * 2.35);
        c.stroke();
        c.shadowBlur = 0;

        // Cây đèn quay ngang
        c.strokeStyle = '#8b6843';
        c.lineWidth = 3.2;
        c.beginPath();
        c.moveTo(11, 35);
        c.lineTo(42, 23);
        c.stroke();
        drawStaffPommel(c, 11, 35);
        c.save();
        c.translate(41, 23);
        c.rotate(-0.36);
        drawBrazierHead(c, 'normal', 0.3, 0.58);
        c.restore();
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 34);
        bg.addColorStop(0, '#fbbf24');
        bg.addColorStop(0.35, '#9a3412');
        bg.addColorStop(0.7, '#3b0764');
        bg.addColorStop(1, '#12051f');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Tia hào quang tỏa đều từ tâm
        c.strokeStyle = 'rgba(253, 224, 71, 0.72)';
        c.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          c.beginPath();
          c.moveTo(28 + Math.cos(ang) * 14, 28 + Math.sin(ang) * 14);
          c.lineTo(28 + Math.cos(ang) * 26, 28 + Math.sin(ang) * 26);
          c.stroke();
        }

        // Đầu chùy gai chiếu thẳng rực rỡ
        c.save();
        c.translate(28, 37);
        c.rotate(-Math.PI / 2);
        drawBrazierHead(c, 'normal', 0.5, 1.15);
        c.restore();
      }

      c.restore();
    },
    getScale: ch => (ch.jaxRBuffTimer > 0 ? 1.10 : 1.0),
    draw(c, ch, api) {
      const now = performance.now();
      const t = now * 0.001;

      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;

      // Bóng dưới đất
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.beginPath();
      c.ellipse(0, 7, 26 * shScale, 12 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      // Hào quang rực lửa vàng - tím khi kích hoạt Bậc Thầy Vũ Khí (R)
      if (ch.jaxRBuffTimer > 0) {
        const pulse = 38 + Math.sin(now * 0.014) * 4;
        const rg = c.createRadialGradient(0, -18 - ch.airborneZ, 6, 0, -18 - ch.airborneZ, pulse + 12);
        rg.addColorStop(0, 'rgba(251, 191, 36, 0.44)');
        rg.addColorStop(0.5, 'rgba(192, 132, 252, 0.28)');
        rg.addColorStop(1, 'rgba(192, 132, 252, 0)');
        c.fillStyle = rg;
        c.beginPath();
        c.arc(0, -18 - ch.airborneZ, pulse + 12, 0, Math.PI * 2);
        c.fill();

        // Đốm lửa xoay quanh thân khi bật R
        c.fillStyle = '#fde047';
        c.shadowColor = '#f97316';
        c.shadowBlur = 8;
        for (let i = 0; i < 4; i++) {
          const ang = t * 3.8 + i * (Math.PI / 2);
          const rx = Math.cos(ang) * 28;
          const ry = -20 - ch.airborneZ + Math.sin(ang) * 12;
          c.beginPath();
          c.arc(rx, ry, 2.2, 0, Math.PI * 2);
          c.fill();
        }
        c.shadowBlur = 0;
      }

      // Vòng tầm Phản Công (E)
      if (ch.jaxETimer > 0) {
        c.save();
        c.strokeStyle = 'rgba(192, 132, 252, 0.78)';
        c.lineWidth = 2.2;
        c.setLineDash([8, 6]);
        c.beginPath();
        c.arc(0, 0, 148, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.restore();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.4;
      const stride = Math.sin(ch.walkCycle) * 6.8;
      const wave = Math.sin(now * 0.0085) * 4.5;
      const flash = ch.hurtFlash > 0;

      c.scale(flip * sc, sc);

      // 1. DẢI KHĂN CHOÀNG TÍM RÁCH ĐUÔI MÓC ĐỒNG BAY PHÍA SAU
      c.save();
      // Dải khăn dài dưới (bay xa nhất)
      c.fillStyle = flash ? '#ffffff' : '#4a1b47';
      c.strokeStyle = '#9c783f';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-6, -33 + bob);
      c.quadraticCurveTo(-28, -26 + wave * 0.7, -46, -15 + wave * 1.1);
      c.quadraticCurveTo(-31, -18 + wave * 0.6, -18, -22 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      // Móc đồng nhỏ ở đuôi dải dưới
      c.fillStyle = '#a07c45';
      c.beginPath();
      c.moveTo(-46, -15 + wave * 1.1);
      c.lineTo(-50, -18 + wave * 1.1);
      c.lineTo(-48, -11 + wave * 1.1);
      c.closePath();
      c.fill();

      // Áo choàng vai rộng cắt khuyết đặc trưng
      const capeGrad = c.createLinearGradient(-44, -36, -6, -10);
      capeGrad.addColorStop(0, '#3a163d');
      capeGrad.addColorStop(0.5, '#7c2b6b');
      capeGrad.addColorStop(1, '#4c1c49');
      c.fillStyle = flash ? '#ffffff' : capeGrad;
      c.beginPath();
      c.moveTo(-4, -38 + bob);
      c.quadraticCurveTo(-20, -40 + bob * 0.5, -42, -26 + wave * 0.85);
      c.quadraticCurveTo(-32, -22 + wave * 0.6, -27, -28 + wave * 0.4);
      c.quadraticCurveTo(-20, -19 + wave * 0.4, -14, -25 + wave * 0.25);
      c.quadraticCurveTo(-10, -14, -6, -17 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#c29a54';
      c.lineWidth = 1.4;
      c.stroke();
      // Móc đồng ở chóp áo choàng trên
      c.fillStyle = '#b08a4c';
      c.beginPath();
      c.moveTo(-42, -26 + wave * 0.85);
      c.lineTo(-46, -29 + wave * 0.85);
      c.lineTo(-45, -23 + wave * 0.85);
      c.closePath();
      c.fill();
      c.restore();

      // 2. ĐUÔI TÓC TÍM ĐẬM DÀI VỒNG LÊN TỪ SAU MŨ TRÙM
      const hairGrad = c.createLinearGradient(-36, -54, -2, -38);
      hairGrad.addColorStop(0, '#1c1836');
      hairGrad.addColorStop(0.55, '#463e73');
      hairGrad.addColorStop(1, '#231c3d');
      c.fillStyle = flash ? '#ffffff' : hairGrad;
      c.beginPath();
      c.moveTo(-2, -46 + bob);
      c.bezierCurveTo(-10, -61 + bob, -28, -58 + wave * 0.7, -40, -45 + wave * 0.9);
      c.quadraticCurveTo(-28, -49 + wave * 0.5, -18, -44 + wave * 0.4);
      c.quadraticCurveTo(-25, -43 + wave * 0.4, -32, -38 + wave * 0.65);
      c.quadraticCurveTo(-16, -40 + bob * 0.5, -4, -41 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = 'rgba(148, 163, 210, 0.4)';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(-6, -48 + bob);
        c.quadraticCurveTo(-20, -56 + wave * 0.5, -34, -47 + wave * 0.7);
        c.stroke();
      }

      // 3. CHÂN (TƯ THẾ TẤN THẤP RỘNG ĐẶC TRƯNG CỦA BẬC THẦY VŨ KHÍ)
      // Chân sau
      c.fillStyle = flash ? '#ffffff' : '#252343';
      c.beginPath();
      c.ellipse(-10 - stride * 0.45, -7, 7, 10, 0.35, 0, Math.PI * 2);
      c.fill();
      // Đệm gối đồng chân sau
      c.fillStyle = '#5e2355';
      c.strokeStyle = '#a88446';
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(-12 - stride * 0.45, -4, 4.5, 4, 0.25, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      // Xà cạp / giày da chân sau
      c.fillStyle = '#2d1c15';
      c.beginPath();
      c.roundRect(-16 - stride * 0.45, 0, 10.5, 6.5, 2.5);
      c.fill();

      // Chân trước
      c.fillStyle = flash ? '#ffffff' : '#312e57';
      c.beginPath();
      c.ellipse(9 + stride * 0.45, -6, 7.2, 10.5, -0.32, 0, Math.PI * 2);
      c.fill();
      // Đệm gối tím viền đồng chân trước
      c.fillStyle = '#752968';
      c.strokeStyle = '#c29a54';
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(12 + stride * 0.45, -3.5, 4.8, 4.2, -0.22, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      // Giày da quấn dây chân trước
      c.fillStyle = '#332018';
      c.beginPath();
      c.roundRect(6 + stride * 0.45, 1, 11.5, 6.5, 2.5);
      c.fill();

      // 4. THÂN TRÊN, ĐAI LƯNG & BẮP TAY CƠ BẮP XANH TÍM
      // Bắp tay sau (gần phía vai phải theo hướng nhìn)
      c.fillStyle = flash ? '#ffffff' : '#535482';
      c.beginPath();
      c.ellipse(-10, -24 + bob, 6.5, 9, 0.35, 0, Math.PI * 2);
      c.fill();

      // Áo giáp vải tím mận chữ V ôm ngực
      const torsoGrad = c.createLinearGradient(-13, -36 + bob, 14, -10 + bob);
      torsoGrad.addColorStop(0, '#852c6e');
      torsoGrad.addColorStop(0.55, '#581f52');
      torsoGrad.addColorStop(1, '#311033');
      c.fillStyle = flash ? '#ffffff' : torsoGrad;
      c.beginPath();
      c.moveTo(-12, -35 + bob);
      c.lineTo(13, -33 + bob);
      c.lineTo(10, -10 + bob);
      c.lineTo(-10, -11 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Nẹp viền vàng đồng chéo trước ngực
        c.strokeStyle = '#c59e58';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-7, -33 + bob); c.lineTo(6, -15 + bob);
        c.moveTo(8, -32 + bob); c.lineTo(-3, -15 + bob);
        c.stroke();

        // Thắt lưng da nâu - khóa đồng
        c.fillStyle = '#3b2416';
        c.fillRect(-11, -15 + bob, 22, 5.2);
        c.fillStyle = '#b58f4d';
        c.fillRect(-3.5, -16 + bob, 7, 6.8);

        // Vạt khố tím trước rủ giữa hai chân
        c.fillStyle = '#6b255f';
        c.strokeStyle = '#9e7c44';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(-5, -10 + bob);
        c.lineTo(5, -10 + bob);
        c.lineTo(3, 1 + bob);
        c.lineTo(-1, -1 + bob);
        c.lineTo(-4, 2 + bob);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // 5. CỔ LÔNG XÁM ĐEN RẬM QUANH VAI
      c.fillStyle = flash ? '#ffffff' : '#141624';
      c.beginPath();
      c.moveTo(-15, -30 + bob);
      c.lineTo(-17, -38 + bob); c.lineTo(-11, -41 + bob); c.lineTo(-8, -46 + bob);
      c.lineTo(4, -46 + bob); c.lineTo(11, -42 + bob); c.lineTo(15, -34 + bob);
      c.lineTo(10, -29 + bob); c.lineTo(-9, -28 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#607391';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(-14, -37 + bob); c.lineTo(-10, -43 + bob);
        c.moveTo(7, -43 + bob); c.lineTo(13, -36 + bob);
        c.stroke();
      }

      // 6. MŨ TRÙM ĐẦU TÍM MẬN + CHÓP ĐỒNG + MẶT NẠ 6 MẮT XANH CYAN
      const hoodGrad = c.createLinearGradient(-10, -52 + bob, 12, -32 + bob);
      hoodGrad.addColorStop(0, '#99377b');
      hoodGrad.addColorStop(0.6, '#5c1f52');
      hoodGrad.addColorStop(1, '#2b0f2a');
      c.fillStyle = flash ? '#ffffff' : hoodGrad;
      c.beginPath();
      c.moveTo(-11, -34 + bob);
      c.quadraticCurveTo(-11, -50 + bob, 2, -53 + bob);
      c.quadraticCurveTo(13, -49 + bob, 12, -34 + bob);
      c.quadraticCurveTo(5, -28 + bob, 0, -29 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#c49d56';
      c.lineWidth = 1.3;
      c.stroke();

      // Chóp nhọn kim loại đồng trên đỉnh mũ
      if (!flash) {
        c.fillStyle = '#b08f54';
        c.beginPath();
        c.moveTo(2, -56.5 + bob);
        c.lineTo(5.5, -50 + bob);
        c.lineTo(2, -48 + bob);
        c.lineTo(-1.5, -50 + bob);
        c.closePath();
        c.fill();

        // Hốc tối bên trong
        c.fillStyle = '#0f0a1a';
        c.beginPath();
        c.ellipse(3.5, -40 + bob, 7.2, 8.2, 0.08, 0, Math.PI * 2);
        c.fill();

        // Mặt nạ đồng thuôn nhọn dưới cằm
        const mGrad = c.createLinearGradient(-2, -46 + bob, 10, -33 + bob);
        mGrad.addColorStop(0, '#caa464');
        mGrad.addColorStop(0.6, '#846336');
        mGrad.addColorStop(1, '#3d2d18');
        c.fillStyle = mGrad;
        c.beginPath();
        c.moveTo(-2.5, -40 + bob);
        c.quadraticCurveTo(-2, -47 + bob, 4.2, -47 + bob);
        c.quadraticCurveTo(10, -46 + bob, 9.8, -39 + bob);
        c.lineTo(6, -32.5 + bob);
        c.lineTo(1.5, -33.5 + bob);
        c.closePath();
        c.fill();

        // Khe thở ở phần hàm mặt nạ
        c.strokeStyle = '#291b0f';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(3, -36 + bob); c.lineTo(3, -33.5 + bob);
        c.moveTo(5.5, -36 + bob); c.lineTo(5.5, -33.5 + bob);
        c.stroke();

        // Đĩa mắt tối màu + 6 mắt xanh cyan sáng rực
        c.fillStyle = '#191e2e';
        c.beginPath();
        c.ellipse(4.4, -41.5 + bob, 5.2, 4.9, 0, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#67e8f9';
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 7;
        const eyePts = [
          [1.6, -43 + bob, 1.25],
          [4.8, -44.6 + bob, 1.4],
          [7.6, -43 + bob, 1.25],
          [2.1, -39.8 + bob, 1.15],
          [4.8, -40.4 + bob, 1.3],
          [7.3, -39.8 + bob, 1.15]
        ];
        c.beginPath();
        for (const [ex, ey, er] of eyePts) {
          c.moveTo(ex + er, ey);
          c.arc(ex, ey, er, 0, Math.PI * 2);
        }
        c.fill();
        c.shadowBlur = 0;
      }

      // 7. VŨ KHÍ & TAY CẦM (PHẢN CÔNG E HOẶC ĐÁNH THƯỜNG)
      const rReady = ch.jaxRCount === (ch.jaxRBuffTimer > 0 ? 1 : 2);
      const brazierMode = rReady ? 'r' : (ch.jaxWEmpowered > 0 ? 'w' : (ch.jaxRBuffTimer > 0 ? 'rbuff' : 'normal'));

      if (ch.jaxETimer > 0) {
        // Hai tay giơ lên chuẩn bị phản đòn
        c.strokeStyle = flash ? '#ffffff' : '#656699';
        c.lineWidth = 6.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(9, -30 + bob);
        c.lineTo(13, -43 + bob);
        c.stroke();

        // Quay cột đèn gai rực lửa trên đầu
        const sp = now * 0.024;
        c.save();
        c.translate(0, -58 + bob);

        // Vòng xoáy năng lượng tím - lửa cam
        c.strokeStyle = 'rgba(192, 132, 252, 0.85)';
        c.shadowColor = '#c084fc';
        c.shadowBlur = 16;
        c.lineWidth = 4.6;
        c.beginPath();
        c.ellipse(0, 0, 42, 13, 0, sp, sp + Math.PI * 1.45);
        c.stroke();

        c.strokeStyle = 'rgba(251, 146, 60, 0.92)';
        c.shadowColor = '#f97316';
        c.lineWidth = 3.2;
        c.beginPath();
        c.ellipse(0, 0, 34, 10, 0, -sp * 1.25, -sp * 1.25 + Math.PI * 1.35);
        c.stroke();
        c.shadowBlur = 0;

        // Cán đèn đang quay + đầu chùy gai + chuôi móc neo
        const hx = Math.cos(sp) * 32;
        const hy = Math.sin(sp) * 10;
        const spinAng = Math.atan2(hy, hx);
        c.strokeStyle = '#6e5236';
        c.lineWidth = 4.2;
        c.beginPath();
        c.moveTo(-hx * 0.85, -hy * 0.85);
        c.lineTo(hx * 0.85, hy * 0.85);
        c.stroke();

        c.save();
        c.translate(-hx * 0.85, -hy * 0.85);
        c.rotate(spinAng);
        drawStaffPommel(c, 0, 0);
        c.restore();

        c.save();
        c.translate(hx * 0.85, hy * 0.85);
        c.rotate(spinAng);
        drawBrazierHead(c, brazierMode, t, 0.72);
        c.restore();

        c.restore();
      } else {
        // Cánh tay trước cơ bắp xanh tím & bàn tay quấn băng cầm cán đèn
        const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.55 * ch.aaSwingDir : 0;
        c.save();
        c.translate(4, -22 + bob);
        c.rotate(-0.34 + swing);

        // Vệt lửa cong khi vung đòn đánh thường
        if (ch.aaAnim > 0) {
          const sa = clamp(ch.aaAnim / 0.22, 0, 1);
          c.save();
          c.strokeStyle = rReady
            ? `rgba(232, 121, 249, ${sa * 0.75})`
            : `rgba(249, 115, 22, ${sa * 0.78})`;
          c.shadowColor = rReady ? '#d946ef' : '#f97316';
          c.shadowBlur = 14;
          c.lineWidth = 7 * sa;
          c.beginPath();
          c.arc(0, 0, 38, -0.75, 0.2);
          c.stroke();
          c.restore();
        }

        // Cán gỗ dài có quấn vải cầm tay ở giữa
        const shaftGrad = c.createLinearGradient(-26, -2.5, 26, 2.5);
        shaftGrad.addColorStop(0, '#5a4636');
        shaftGrad.addColorStop(0.5, '#8f7254');
        shaftGrad.addColorStop(1, '#4f3c2e');
        c.fillStyle = shaftGrad;
        c.strokeStyle = '#241a12';
        c.lineWidth = 0.9;
        c.beginPath();
        c.roundRect(-24, -2.4, 51, 4.8, 1.8);
        c.fill();
        c.stroke();

        // Băng quấn đen ở phần tay cầm
        c.fillStyle = '#261f24';
        c.fillRect(-10, -2.7, 13, 5.4);

        // Chuôi móc neo đồng ở đuôi cán gỗ
        drawStaffPommel(c, -23.5, 0);

        // Đầu chùy đèn lồng gai bằng đồng rực lửa
        drawBrazierHead(c, brazierMode, t, 0.85);

        // Bắp tay xanh tím trước + băng tay nâu đỏ siết lấy cán đèn
        c.fillStyle = flash ? '#ffffff' : '#6c6ea3';
        c.beginPath();
        c.ellipse(-2, -6, 6.2, 4.6, 0.4, 0, Math.PI * 2);
        c.fill();
        // Băng cổ tay nâu đỏ
        c.fillStyle = '#632030';
        c.fillRect(-1, -4.5, 6.5, 4.8);
        // Bàn tay 3 ngón nắm cán gỗ
        c.fillStyle = flash ? '#ffffff' : '#7b7db3';
        c.beginPath();
        c.ellipse(3.5, -0.5, 4, 3.6, 0, 0, Math.PI * 2);
        c.fill();

        // Bàn tay còn lại đỡ phía sau cán
        c.fillStyle = flash ? '#ffffff' : '#585a8c';
        c.beginPath();
        c.ellipse(-11.5, 0.5, 3.6, 3.2, 0, 0, Math.PI * 2);
        c.fill();

        c.restore();
      }

      c.restore();
    },
    slashFx: {
      jaxEStun(ctx, s, a, api) {
        ctx.save();
        ctx.strokeStyle = `rgba(192, 132, 252, ${a})`;
        ctx.fillStyle = `rgba(126, 34, 206, ${0.22 * a})`;
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 22;
        ctx.lineWidth = 10 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 10, s.r * (1.06 - a * 0.24), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Vòng lửa cam hất văng khi kích nổ choáng
        ctx.strokeStyle = `rgba(251, 146, 60, ${a * 0.9})`;
        ctx.shadowColor = '#f97316';
        ctx.lineWidth = 4.5 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 10, s.r * (0.94 - a * 0.2), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      },
      jaxRSweep(ctx, s, a, api) {
        ctx.save();
        ctx.strokeStyle = `rgba(251, 146, 60, ${a})`;
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 26;
        ctx.lineWidth = 14 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 12, s.r * (1.06 - a * 0.22), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`;
        ctx.lineWidth = 6.5 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 12, s.r * (0.86 - a * 0.14), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(192, 132, 252, ${a * 0.85})`;
        ctx.shadowColor = '#a855f7';
        ctx.lineWidth = 5 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 12, s.r * 0.65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      },
      jaxLamp(ctx, s, a, api) {
        api.drawMeleeSlash(
          ctx,
          s,
          s.crit ? `rgba(232,121,249,${a})` : `rgba(251,146,60,${a})`,
          s.crit ? 6.5 : 5,
          46
        );
        api.drawMeleeSlash(
          ctx,
          s,
          s.crit ? `rgba(253,224,71,${a * 0.9})` : `rgba(254,240,138,${a * 0.95})`,
          2.6,
          42
        );
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.jaxETimer > 0 ? { priority: 70, text: `PHẢN CÔNG (${ch.jaxETimer.toFixed(1)}s)`, color: '#d8b4fe' } : null;
    },
    sfx: {
      jaxLamp() { this.tone('triangle', 290, 95, 0.13, 0.22); this.whoosh(1100, 320, 0.12, 0.18, 2.0); },
      jaxW() { this.tone('sine', 640, 1380, 0.15, 0.18); this.whoosh(2100, 580, 0.14, 0.22, 2.6); },
      jaxESpin() { this.whoosh(900, 2100, 0.35, 0.22, 2.8); this.tone('sine', 420, 780, 0.24, 0.12); },
      jaxEStun() { this.tone('sawtooth', 320, 68, 0.28, 0.28); this.tone('triangle', 1180, 260, 0.20, 0.20); this.whoosh(2600, 280, 0.26, 0.30, 1.7); },
      jaxRProc() { this.tone('sawtooth', 520, 130, 0.20, 0.24); this.tone('sine', 1420, 560, 0.18, 0.22); this.whoosh(2400, 420, 0.18, 0.26, 2.2); },
      jaxRActive() { this.tone('sawtooth', 240, 520, 0.42, 0.24); this.tone('sine', 660, 1320, 0.44, 0.20); this.whoosh(1800, 360, 0.44, 0.32, 1.8); }
    }
  });
})();