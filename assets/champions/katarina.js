(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /**
   * Vẽ đoản kiếm Noxus lưỡi cong đầu móc bằng thép tối đặc trưng của Katarina
   * Gốc (0, 0) là điểm tay cầm; chuôi hướng về -X, mũi dao cong hướng +X.
   */
  function drawNoxianBlade(c, length, scale, glowCol, glowBlur, flash, flipCurve) {
    c.save();
    c.scale(scale, flipCurve ? -scale : scale);

    // Chuôi gỗ quấn da nâu sẫm & núm bịt thép
    c.fillStyle = flash ? '#ffffff' : '#4a3026';
    c.strokeStyle = flash ? '#ffffff' : '#1b1414';
    c.lineWidth = 0.8;
    c.beginPath();
    c.roundRect(-8.5, -2.0, 11.5, 4.0, 1.2);
    c.fill();
    c.stroke();

    if (!flash) {
      c.fillStyle = '#7e8a9a';
      c.beginPath();
      c.roundRect(-10.2, -2.6, 2.8, 5.2, 1.0);
      c.fill();
      c.strokeStyle = '#2d1c16';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-6, -1.8); c.lineTo(-4.2, 1.8);
      c.moveTo(-2.5, -1.8); c.lineTo(-0.8, 1.8);
      c.stroke();
    }

    // Lưỡi dao cong bản rộng vát móc sắc ở mũi
    if (!flash && glowCol && glowBlur > 0) {
      c.shadowColor = glowCol;
      c.shadowBlur = glowBlur;
    }

    const bGrad = c.createLinearGradient(3, -5, length, 4);
    if (flash) {
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(1, '#ffffff');
    } else {
      bGrad.addColorStop(0, '#323842');
      bGrad.addColorStop(0.55, '#596373');
      bGrad.addColorStop(1, '#9aa5b5');
    }
    c.fillStyle = bGrad;
    c.strokeStyle = flash ? '#ffffff' : '#1d222b';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(3.5, -2.2);
    c.lineTo(length * 0.25, -2.4);
    // Rãnh khuyết răng cưa gần đốc kiếm
    c.lineTo(length * 0.30, -1.0);
    c.lineTo(length * 0.36, -2.4);
    c.quadraticCurveTo(length * 0.72, -3.6, length, -8.2);
    c.quadraticCurveTo(length * 0.86, 1.4, length * 0.56, 3.2);
    c.lineTo(length * 0.22, 2.8);
    c.lineTo(3.5, 2.2);
    c.closePath();
    c.fill();
    c.stroke();
    c.shadowBlur = 0;

    // Đường lưỡi thép sáng bạc & rãnh khắc tối
    if (!flash) {
      c.strokeStyle = glowBlur > 10 ? '#fda4af' : '#d6dfe9';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(length * 0.26, 2.0);
      c.quadraticCurveTo(length * 0.62, 2.5, length * 0.96, -7.2);
      c.stroke();

      c.strokeStyle = '#1e232b';
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(6.5, -0.1);
      c.quadraticCurveTo(length * 0.54, 0.2, length * 0.72, -2.2);
      c.stroke();
    }

    // Chữ thập / chắn tay thép góc cạnh có ngạnh ngắn
    c.fillStyle = flash ? '#ffffff' : '#6b7788';
    c.strokeStyle = flash ? '#ffffff' : '#1e242e';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(1.8, -5.2);
    c.lineTo(4.8, -4.0);
    c.lineTo(4.8, 4.0);
    c.lineTo(1.8, 5.2);
    c.lineTo(0.8, 2.5);
    c.lineTo(0.8, -2.5);
    c.closePath();
    c.fill();
    c.stroke();

    c.restore();
  }

  /**
   * Vẽ giáp vai thép lượn vỏ sò góc cạnh kiểu Noxus
   */
  function drawScallopedPauldron(c, x, y, dir, sc, flash) {
    c.save();
    c.translate(x, y);
    c.scale(dir * sc, sc);

    if (flash) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    }

    const pg = c.createLinearGradient(-7, -5, 8, 6);
    pg.addColorStop(0, '#9aa5b5');
    pg.addColorStop(0.45, '#596373');
    pg.addColorStop(1, '#262b33');
    c.fillStyle = pg;
    c.strokeStyle = '#181c24';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(4.5, -4.2);
    c.quadraticCurveTo(-2.5, -6.2, -7.2, -1.2);
    c.quadraticCurveTo(-8.8, 2.8, -11.0, 4.5);
    c.quadraticCurveTo(-4.8, 3.6, -2.2, 5.2);
    c.quadraticCurveTo(2.8, 2.6, 5.6, 3.2);
    c.closePath();
    c.fill();
    c.stroke();

    // Đường gờ nổi & đinh tán sáng trên mặt giáp vai
    c.strokeStyle = '#d8e2ee';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(2.5, -2.8);
    c.quadraticCurveTo(-2.8, -3.5, -6.6, 0.2);
    c.stroke();

    c.fillStyle = '#e2e8f0';
    c.beginPath();
    c.arc(-0.5, -1.2, 0.75, 0, Math.PI * 2);
    c.arc(-3.6, 0.8, 0.65, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  /**
   * Vẽ hình xăm họa tiết xoáy đen bên hông eo trái của Katarina
   */
  function drawMidriffTattoo(c, x, y, sc) {
    c.save();
    c.translate(x, y);
    c.scale(sc, sc);
    c.strokeStyle = 'rgba(42, 24, 24, 0.82)';
    c.lineWidth = 1.05;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -4);
    c.quadraticCurveTo(-4.2, -2.5, -2.4, 0.8);
    c.quadraticCurveTo(-0.4, 3.2, -3.6, 4.6);
    c.moveTo(-2.2, -0.5);
    c.quadraticCurveTo(2.2, -1.2, 1.4, 2.5);
    c.moveTo(-1.8, -3.2);
    c.quadraticCurveTo(2.0, -4.6, 3.0, -1.8);
    c.stroke();
    c.restore();
  }

  /**
   * Vẽ 2 chuôi đoản kiếm dự phòng bắt chéo sau lưng
   */
  function drawBackDaggers(c, bob, flash) {
    const drawHilt = (tx, ty, ang) => {
      c.save();
      c.translate(tx, ty + bob);
      c.rotate(ang);
      c.fillStyle = flash ? '#ffffff' : '#4a3026';
      c.strokeStyle = flash ? '#ffffff' : '#1b1414';
      c.lineWidth = 0.75;
      c.beginPath();
      c.roundRect(-2.0, -11, 4.0, 12, 1.0);
      c.fill();
      c.stroke();
      if (!flash) {
        // Núm thép & thanh chắn ngang
        c.fillStyle = '#7e8a9a';
        c.fillRect(-2.6, -12.2, 5.2, 2.2);
        c.fillStyle = '#64748b';
        c.fillRect(-4.6, -1.4, 9.2, 2.4);
      }
      c.restore();
    };
    drawHilt(-9, -31, -0.64);
    drawHilt(9.5, -31, 0.62);
  }

  /**
   * Vẽ Phi Dao cắm trên đất / đang bay vòng cung (giữ nguyên vòng nhận diện đỏ 56x30)
   */
  function drawKatDaggerGround(c, dg) {
    c.save();
    const isArming = dg.armTime > 0;
    const t = isArming ? (1 - dg.armTime / dg.maxArm) : 1;
    const cx = lerp(dg.sx, dg.x, t), cy = lerp(dg.sy, dg.y, t);
    const zArc = isArming ? Math.sin(t * Math.PI) * 68 : 0;

    c.save();
    c.translate(dg.x, dg.y);
    const alpha = clamp(dg.life / 0.6, 0, 1);
    const rg = c.createRadialGradient(0, 0, 8, 0, 0, 56);
    rg.addColorStop(0, `rgba(244, 63, 94, ${0.26 * alpha})`);
    rg.addColorStop(1, 'rgba(159, 18, 57, 0)');
    c.fillStyle = rg;
    c.beginPath();
    c.ellipse(0, 2, 56, 30, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = isArming ? `rgba(253, 164, 175, ${0.55 * alpha})` : `rgba(244, 63, 94, ${0.9 * alpha})`;
    c.lineWidth = isArming ? 1.5 : 2.3;
    c.beginPath();
    c.ellipse(0, 2, 54, 28, 0, 0, Math.PI * 2);
    c.stroke();

    if (isArming) {
      c.strokeStyle = 'rgba(254, 205, 211, 0.9)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 2, 54 * t, 28 * t, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();

    c.save();
    c.translate(cx, cy - zArc - (isArming ? 14 : 18));
    c.rotate(isArming ? dg.spin * 2.2 : Math.PI * 0.5 + Math.sin(dg.spin * 0.4) * 0.12);
    drawNoxianBlade(c, 26, 0.95, '#f43f5e', 12, false, false);
    c.restore();

    c.restore();
  }

  window.registerChampion({
    id: 'katarina',
    label: 'Katarina',
    info: { role: 'Sát Thủ / Phép Thuật', res: 'KHÔNG TIÊU HAO', hp: 970, ad: 62, arm: 31, as: 0.88, spells: ['flash', 'ignite'] },
    growth: { hpG: 84, adG: 3.7, asG: 0.028, armG: 3.3, mrG: 1.8 },
    skills: {
      P: { name: 'Tham Lam', meta: 'Nội tại | Xoay chém tăng theo cấp & Hồi chiêu E', desc: 'Nhặt Phi Dao xoay chém gây sát thương phép diện rộng (tăng theo cấp + 65% SMCK) lên tất cả lính và tướng xung quanh, giảm 82% hồi chiêu E! Hạ gục tướng giảm 15s mọi hồi chiêu.' },
      Q: { name: 'Phi Dao (Q)', meta: 'Hồi: 6.2s | Nảy tối đa 3 mục tiêu', desc: 'Ném Phi Dao vào tướng hoặc lính địch (tăng theo cấp + 30% SMCK), nảy tiếp sang 2 kẻ địch gần nhất rồi cắm xuống đất sau lưng mục tiêu đầu trong 4s.' },
      W: { name: 'Tung Hứng (W)', meta: 'Hồi: 9.5s | Tăng tốc chạy', desc: 'Tung Phi Dao tại chỗ (rơi sau 1.05s) và nhận +50% Tốc Độ Di Chuyển giảm dần trong 1.25s.' },
      E: { name: 'Ám Sát (E)', meta: 'Hồi: 8.5s | Nhảy lên cả Lính đồng minh, địch & Dao', desc: 'Dịch chuyển tới tướng địch, lính địch, LÍNH ĐỒNG MINH hoặc Phi Dao gần con trỏ trong tầm 390, gây sát thương phép (tăng theo cấp) lên địch gần nhất và tái tạo đánh thường!' },
      R: { name: 'Bông Sen Tử Thần (R)', meta: 'Hồi: 30s | Vận sức 2.4s | Chỉ nhắm tướng địch', desc: 'Xoay bắn 15 loạt phi dao vào tướng địch trong tầm 255 gây sát thương phép lớn (tăng theo cấp) và Vết Thương Sâu (-50% hồi máu).' }
    },
    portraitBg: '#5a5850',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // 1. Nền bầu trời u ám & pháo đài đá Noxus trong sương mù
      const skyG = c.createLinearGradient(0, 0, 0, 96);
      skyG.addColorStop(0, '#5a686e');
      skyG.addColorStop(0.5, '#8a8679');
      skyG.addColorStop(0.85, '#b8a890');
      skyG.addColorStop(1, '#5d5247');
      c.fillStyle = skyG;
      c.fillRect(0, 0, 96, 96);

      // Tháp nhọn đá xa mờ bên trái
      c.fillStyle = 'rgba(84, 88, 86, 0.55)';
      c.beginPath();
      c.moveTo(4, 96); c.lineTo(8, 34); c.lineTo(13, 18); c.lineTo(16, 30); c.lineTo(22, 26); c.lineTo(24, 96);
      c.closePath();
      c.fill();

      // Cột thành đá sa thạch xám vát cạnh bên phải
      const towerG = c.createLinearGradient(68, 0, 96, 96);
      towerG.addColorStop(0, '#9c8e78');
      towerG.addColorStop(0.6, '#756857');
      towerG.addColorStop(1, '#473e34');
      c.fillStyle = towerG;
      c.beginPath();
      c.moveTo(68, 96); c.lineTo(74, 6); c.lineTo(96, 0); c.lineTo(96, 96);
      c.closePath();
      c.fill();
      c.strokeStyle = '#52483c';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(81, 4); c.lineTo(78, 72);
      c.stroke();

      // Lá cờ Noxus đỏ thẫm rách mờ góc dưới trái
      c.fillStyle = 'rgba(102, 28, 30, 0.62)';
      c.beginPath();
      c.moveTo(12, 62); c.lineTo(28, 62); c.lineTo(26, 92); c.lineTo(21, 84); c.lineTo(15, 92);
      c.closePath();
      c.fill();

      // 2. Hai chuôi dao dự phòng bắt chéo sau vai
      const drawPortraitHilt = (tx, ty, ang) => {
        c.save();
        c.translate(tx, ty);
        c.rotate(ang);
        c.fillStyle = '#472f24';
        c.strokeStyle = '#1b1312';
        c.lineWidth = 1.1;
        c.beginPath();
        c.roundRect(-3.5, -20, 7, 22, 1.8);
        c.fill();
        c.stroke();
        c.fillStyle = '#8b97a8';
        c.fillRect(-4.6, -22.5, 9.2, 3.6);
        c.fillStyle = '#6c7787';
        c.fillRect(-8.5, -2, 17, 4.2);
        c.restore();
      };
      drawPortraitHilt(27, 62, -0.68);
      drawPortraitHilt(70, 62, 0.66);

      // 3. Mái tóc dài đỏ thẫm xõa dày sau lưng & hai bên cổ
      const hairBackG = c.createLinearGradient(18, 12, 78, 92);
      hairBackG.addColorStop(0, '#c81e42');
      hairBackG.addColorStop(0.5, '#8f1230');
      hairBackG.addColorStop(1, '#4c0a1b');
      c.fillStyle = hairBackG;
      c.beginPath();
      c.moveTo(26, 94);
      c.quadraticCurveTo(18, 52, 26, 26);
      c.quadraticCurveTo(38, 8, 58, 12);
      c.quadraticCurveTo(75, 22, 74, 62);
      c.lineTo(78, 94);
      c.closePath();
      c.fill();

      // 4. Áo giáp da xám than cổ cao & nẹp dây vai nâu sẫm
      c.fillStyle = '#1f232c';
      c.beginPath();
      c.moveTo(8, 96);
      c.quadraticCurveTo(16, 68, 36, 66);
      c.lineTo(62, 66);
      c.quadraticCurveTo(82, 68, 89, 96);
      c.closePath();
      c.fill();

      // Bầu ngực giáp da thép bo tròn ánh xanh xám
      const bustG = c.createRadialGradient(42, 86, 2, 48, 88, 28);
      bustG.addColorStop(0, '#505a6b');
      bustG.addColorStop(0.6, '#272d38');
      bustG.addColorStop(1, '#14171f');
      c.fillStyle = bustG;
      c.beginPath();
      c.ellipse(38, 90, 14, 11, -0.15, 0, Math.PI * 2);
      c.ellipse(58, 90, 14, 11, 0.15, 0, Math.PI * 2);
      c.fill();

      // Đai da nâu vắt qua cổ & hai bả vai
      c.fillStyle = '#4a3124';
      c.beginPath();
      c.moveTo(16, 76); c.lineTo(38, 66); c.lineTo(44, 77); c.lineTo(20, 88); c.closePath();
      c.moveTo(80, 76); c.lineTo(58, 66); c.lineTo(52, 77); c.lineTo(76, 88); c.closePath();
      c.fill();

      // Cổ áo đứng xám than + dây choker đen ôm cổ
      c.fillStyle = '#f2c8b8';
      c.fillRect(41, 56, 14, 14);
      c.fillStyle = '#20181d';
      c.fillRect(40.5, 62.5, 15, 3.2);
      c.fillStyle = '#313742';
      c.strokeStyle = '#737f91';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(35, 60); c.lineTo(42, 68); c.lineTo(36, 74); c.lineTo(31, 66); c.closePath();
      c.moveTo(61, 60); c.lineTo(54, 68); c.lineTo(60, 74); c.lineTo(65, 66); c.closePath();
      c.fill();
      c.stroke();

      // Hai giáp vai thép lượn vỏ sò đặc trưng hai bên khung ảnh
      drawScallopedPauldron(c, 22, 76, 1, 1.9, false);
      drawScallopedPauldron(c, 74, 76, -1, 1.9, false);

      // 5. Khuôn mặt thanh tú sắc lạnh, da trắng hồng, vết sẹo mắt trái & môi đỏ thẫm
      const faceG = c.createRadialGradient(46, 38, 3, 48, 44, 21);
      faceG.addColorStop(0, '#fae0d4');
      faceG.addColorStop(0.65, '#ecc0b0');
      faceG.addColorStop(1, '#c99382');
      c.fillStyle = faceG;
      c.beginPath();
      c.moveTo(32, 34);
      c.quadraticCurveTo(31, 51, 39, 57);
      c.lineTo(48, 62.5);
      c.lineTo(57, 57);
      c.quadraticCurveTo(65, 51, 64, 34);
      c.quadraticCurveTo(63, 21, 48, 20);
      c.quadraticCurveTo(33, 21, 32, 34);
      c.closePath();
      c.fill();

      // Vết sẹo đỏ sẫm chạy dọc qua mắt trái (bên phải ảnh)
      c.strokeStyle = '#9e1c30';
      c.lineWidth = 1.9;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(57.2, 30.5);
      c.lineTo(54.8, 52.8);
      c.stroke();
      c.strokeStyle = 'rgba(244, 152, 166, 0.55)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(58.4, 31.2);
      c.lineTo(56.0, 52.0);
      c.stroke();

      // Phấn mắt khói đậm sắc sảo & đôi mắt xanh lục sẫm
      c.fillStyle = 'rgba(42, 22, 28, 0.52)';
      c.beginPath();
      c.ellipse(41.2, 41.2, 5.2, 3.0, 0.14, 0, Math.PI * 2);
      c.ellipse(55.0, 41.2, 5.2, 3.0, -0.14, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.ellipse(41.4, 41.2, 3.6, 1.8, 0.12, 0, Math.PI * 2);
      c.ellipse(54.8, 41.2, 3.6, 1.8, -0.12, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#2f5e42';
      c.beginPath();
      c.arc(41.6, 41.2, 1.7, 0, Math.PI * 2);
      c.arc(54.6, 41.2, 1.7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#111827';
      c.beginPath();
      c.arc(41.6, 41.2, 0.9, 0, Math.PI * 2);
      c.arc(54.6, 41.2, 0.9, 0, Math.PI * 2);
      c.fill();

      // Viền mi mắt & hàng mày sắc hơi nhíu
      c.strokeStyle = '#1e1014';
      c.lineWidth = 1.65;
      c.beginPath();
      c.moveTo(35.8, 37.8); c.lineTo(45.2, 38.8);
      c.moveTo(60.4, 37.5); c.lineTo(50.8, 38.8);
      c.stroke();

      // Mũi thanh nhỏ & bờ môi đỏ thẫm quyến rũ
      c.strokeStyle = 'rgba(150, 96, 84, 0.52)';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(48, 40.5); c.lineTo(47.2, 47.6); c.lineTo(49.2, 48.2);
      c.stroke();
      c.fillStyle = '#a31630';
      c.beginPath();
      c.moveTo(43.2, 53.2);
      c.quadraticCurveTo(46.2, 51.5, 48, 52.4);
      c.quadraticCurveTo(49.8, 51.5, 52.8, 53.2);
      c.quadraticCurveTo(48, 56.6, 43.2, 53.2);
      c.closePath();
      c.fill();

      // 6. Mái tóc đỏ thẫm rẽ lệch dày bồng bềnh ôm sát mặt trái
      const hairTopG = c.createLinearGradient(22, 8, 72, 48);
      hairTopG.addColorStop(0, '#f43f5e');
      hairTopG.addColorStop(0.35, '#be123c');
      hairTopG.addColorStop(1, '#6b0f26');
      c.fillStyle = hairTopG;
      c.beginPath();
      c.moveTo(26, 62);
      c.quadraticCurveTo(20, 26, 42, 12);
      c.quadraticCurveTo(66, 8, 74, 34);
      c.quadraticCurveTo(75, 52, 68, 66);
      c.quadraticCurveTo(65, 40, 56, 26);
      c.quadraticCurveTo(46, 23, 39, 34);
      c.quadraticCurveTo(32, 43, 32, 62);
      c.closePath();
      c.fill();

      // Dải highlight bóng mượt trên đỉnh tóc đỏ
      c.strokeStyle = 'rgba(255, 138, 162, 0.58)';
      c.lineWidth = 2.0;
      c.beginPath();
      c.moveTo(31, 30);
      c.quadraticCurveTo(42, 14, 60, 17);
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
        bg.addColorStop(0, '#6e112c');
        bg.addColorStop(1, '#1a0911');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#f43f5e';
        c.shadowBlur = 10;
        c.strokeStyle = '#fb7185';
        c.lineWidth = 3.2;
        c.beginPath();
        c.arc(28, 28, 19, 0.25, Math.PI * 1.65);
        c.stroke();
        c.shadowBlur = 0;

        c.save();
        c.translate(22, 34);
        c.rotate(-0.78);
        drawNoxianBlade(c, 26, 0.85, '#f43f5e', 6, false, false);
        c.restore();
        c.save();
        c.translate(34, 34);
        c.rotate(-2.36);
        drawNoxianBlade(c, 26, 0.85, '#f43f5e', 6, false, true);
        c.restore();
      } else if (slot === 'Q') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#2a121b');
        bg.addColorStop(0.55, '#6b1128');
        bg.addColorStop(1, '#1a080f');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.strokeStyle = '#fb7185';
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 9;
        c.lineWidth = 2.8;
        c.beginPath();
        c.moveTo(8, 44);
        c.quadraticCurveTo(22, 8, 48, 36);
        c.stroke();
        c.shadowBlur = 0;

        c.save();
        c.translate(18, 23);
        c.rotate(-0.28);
        drawNoxianBlade(c, 30, 1.0, '#f43f5e', 8, false, false);
        c.restore();
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(28, 30, 4, 28, 28, 36);
        bg.addColorStop(0, '#5e1129');
        bg.addColorStop(1, '#170810');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.strokeStyle = '#fb7185';
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 8;
        c.lineWidth = 2.6;
        c.beginPath();
        c.ellipse(28, 42, 18, 7.5, 0, 0, Math.PI * 2);
        c.stroke();
        c.shadowBlur = 0;

        c.save();
        c.translate(28, 13);
        c.rotate(Math.PI * 0.5);
        drawNoxianBlade(c, 28, 0.96, '#fda4af', 8, false, false);
        c.restore();
      } else if (slot === 'E') {
        const bg = c.createLinearGradient(0, 56, 56, 0);
        bg.addColorStop(0, '#170810');
        bg.addColorStop(0.55, '#591026');
        bg.addColorStop(1, '#9f1239');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#f43f5e';
        c.shadowBlur = 12;
        c.strokeStyle = '#fda4af';
        c.lineWidth = 4.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(8, 45);
        c.lineTo(27, 27);
        c.lineTo(22, 23);
        c.lineTo(44, 10);
        c.stroke();
        c.fillStyle = '#fff1f2';
        c.beginPath();
        c.arc(43, 11, 5.2, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(28, 28, 2, 28, 28, 36);
        bg.addColorStop(0, '#9f1239');
        bg.addColorStop(0.55, '#3b0716');
        bg.addColorStop(1, '#120308');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.save();
        c.translate(28, 28);
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 10;
        for (let b = 0; b < 6; b++) {
          c.save();
          c.rotate((b * Math.PI) / 3);
          c.fillStyle = b % 2 === 0 ? '#e11d48' : '#cbd5e1';
          c.beginPath();
          c.moveTo(2, -1.5);
          c.quadraticCurveTo(13, -6.5, 22, -2);
          c.quadraticCurveTo(12, 5.5, 2, 1.5);
          c.closePath();
          c.fill();
          c.restore();
        }
        c.fillStyle = '#fff1f2';
        c.beginPath();
        c.arc(0, 0, 4.2, 0, Math.PI * 2);
        c.fill();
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
      c.fillStyle = 'rgba(0,0,0,0.44)';
      c.beginPath();
      c.ellipse(0, 6.5, 20 * shScale, 9.5 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      // Vòng xoay Bông Sen Tử Thần (R) quanh thân
      if (ch.rChannel) {
        const sp = ch.rChannel.spin;
        c.save();
        c.strokeStyle = 'rgba(244, 63, 94, 0.88)';
        c.lineWidth = 4.2;
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 16;
        c.beginPath();
        c.ellipse(0, -14 - ch.airborneZ, 48, 22, 0, sp, sp + Math.PI * 1.45);
        c.stroke();
        c.strokeStyle = 'rgba(253, 164, 175, 0.92)';
        c.lineWidth = 2.6;
        c.beginPath();
        c.ellipse(0, -24 - ch.airborneZ, 38, 16, 0, -sp * 1.35, -sp * 1.35 + Math.PI * 1.35);
        c.stroke();
        c.shadowBlur = 0;
        c.restore();
      }

      c.translate(0, -ch.airborneZ);
      const flip = ch.rChannel
        ? (Math.cos(ch.rChannel.spin * 1.8) < 0 ? -1 : 1)
        : (Math.cos(ch.facing) < 0 ? -1 : 1);
      const bob = Math.sin(ch.walkCycle) * 2.2;
      const stride = Math.sin(ch.walkCycle) * 6.8;
      const wave = Math.sin(now * 0.009) * 5.0;
      const flash = ch.hurtFlash > 0;
      const isSpinning = !!(ch.rChannel || ch.spinAnimTimer > 0);
      const spinExtra = ch.spinAnimTimer > 0 ? (ch.spinAnimTimer / 0.28) * Math.PI * 2 : 0;
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.55 * ch.aaSwingDir : 0;

      c.scale(flip * sc, sc);

      // 1. SUỐI TÓC ĐỎ THẪM DÀI XÕA SAU LƯNG
      const hairBackG = c.createLinearGradient(-34, -44 + bob, -4, -10 + bob);
      if (flash) {
        hairBackG.addColorStop(0, '#ffffff');
        hairBackG.addColorStop(1, '#ffffff');
      } else {
        hairBackG.addColorStop(0, '#6e0d24');
        hairBackG.addColorStop(0.55, '#be123c');
        hairBackG.addColorStop(1, '#e11d48');
      }
      c.fillStyle = hairBackG;
      c.beginPath();
      c.moveTo(-2, -45 + bob);
      c.quadraticCurveTo(-22, -48 + wave * 0.45, -34, -26 + wave * 0.9);
      c.quadraticCurveTo(-24, -18 + wave * 0.65, -20, -10 + wave * 0.55);
      c.quadraticCurveTo(-12, -16 + bob, -8, -28 + bob);
      c.quadraticCurveTo(-10, -35 + bob, -3, -38 + bob);
      c.closePath();
      c.fill();

      // 2. HAI CHUÔI DAO DỰ PHÒNG BẮT CHÉO SAU LƯNG
      drawBackDaggers(c, bob, flash);

      // 3. BAO DAO PHỤ ĐEO XÉO PHÍA SAU HÔNG TRÁI (+X)
      if (!flash) {
        c.save();
        c.translate(10.5, -14 + bob);
        c.rotate(-0.34);
        c.fillStyle = '#33221d';
        c.strokeStyle = '#181110';
        c.lineWidth = 0.8;
        c.beginPath();
        c.roundRect(-2.2, -1.5, 4.4, 19, 1.5);
        c.fill();
        c.stroke();
        // Chuôi dao phụ nhô lên khỏi bao
        c.fillStyle = '#4f3326';
        c.fillRect(-1.8, -8.5, 3.6, 7.2);
        c.fillStyle = '#7e8a9a';
        c.fillRect(-3.6, -1.8, 7.2, 2.0);
        c.restore();
      }

      // 4. ĐÔI CHÂN THON BÓ QUẦN DA XÁM ĐEN & CẶP ỦNG BẤT ĐỐI XỨNG ĐẶC TRƯNG
      // Chân trái màn hình (-X): QUẦN XÁM ĐEN + ĐAI ĐÙI NÂU + ỦNG GIÁP THÉP XÁM CÓ 2 GAI SẮT
      c.fillStyle = flash ? '#ffffff' : '#1e222b';
      c.beginPath();
      c.ellipse(-5.5 - stride * 0.42, -9.5, 4.4, 8.8, 0.14, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        // Dây đai da nâu quấn ngang đùi phải (bên trái hình)
        c.strokeStyle = '#4a3124';
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(-9.6 - stride * 0.42, -11.5);
        c.lineTo(-1.2 - stride * 0.42, -12.5);
        c.stroke();
      }
      // Ủng giáp ống chân thép xám tối có 2 gai sắt nhỏ nhô trước
      const greaveG = c.createLinearGradient(-10, -6, -1, 6);
      greaveG.addColorStop(0, flash ? '#ffffff' : '#737f91');
      greaveG.addColorStop(0.5, flash ? '#ffffff' : '#363d4a');
      greaveG.addColorStop(1, flash ? '#ffffff' : '#1a1e26');
      c.fillStyle = greaveG;
      c.beginPath();
      c.roundRect(-9.2 - stride * 0.42, -6.5, 6.8, 11.2, 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.moveTo(-2.6 - stride * 0.42, -3.4);
        c.lineTo(0.2 - stride * 0.42, -2.5);
        c.lineTo(-2.6 - stride * 0.42, -1.5);
        c.moveTo(-2.6 - stride * 0.42, 0.6);
        c.lineTo(0.2 - stride * 0.42, 1.5);
        c.lineTo(-2.6 - stride * 0.42, 2.5);
        c.closePath();
        c.fill();
      }
      c.fillStyle = flash ? '#ffffff' : '#241c1d';
      c.beginPath();
      c.roundRect(-10.0 - stride * 0.42, 3.2, 8.6, 4.2, 1.8);
      c.fill();

      // Chân phải màn hình (+X): QUẦN XÁM ĐEN + ỦNG DA NÂU CỔ BẺ THẮT DÂY KHÓA
      c.fillStyle = flash ? '#ffffff' : '#232833';
      c.beginPath();
      c.ellipse(5.8 + stride * 0.42, -9.0, 4.5, 9.0, -0.14, 0, Math.PI * 2);
      c.fill();
      // Ủng da nâu sẫm có cổ bẻ rộng trên đầu gối
      c.fillStyle = flash ? '#ffffff' : '#3e2923';
      c.beginPath();
      c.roundRect(2.6 + stride * 0.42, -6.2, 7.2, 11.2, 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#573a30';
        c.beginPath();
        c.roundRect(1.8 + stride * 0.42, -7.2, 8.8, 3.4, 1.2);
        c.fill();
        c.strokeStyle = '#261714';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(2.6 + stride * 0.42, -1.5); c.lineTo(9.8 + stride * 0.42, -1.5);
        c.moveTo(2.6 + stride * 0.42, 1.6); c.lineTo(9.8 + stride * 0.42, 1.6);
        c.stroke();
      }
      c.fillStyle = flash ? '#ffffff' : '#291c18';
      c.beginPath();
      c.roundRect(2.6 + stride * 0.42, 3.4, 9.2, 4.2, 1.8);
      c.fill();

      // 5. HÔNG QUẦN DA, EO TRẦN CÓ HÌNH XĂM XOÁY & ĐAI LƯNG NÂU ĐÔI
      // Phần hông quần da đen
      c.fillStyle = flash ? '#ffffff' : '#1b1f27';
      c.beginPath();
      c.roundRect(-8.8, -19.5 + bob, 17.6, 8.2, 3.5);
      c.fill();

      // Eo trần da trắng hồng lộ rõ giữa áo giáp ngực ngắn và đai lưng
      c.fillStyle = flash ? '#ffffff' : '#ecc0b0';
      c.beginPath();
      c.roundRect(-7.2, -26.5 + bob, 14.4, 8.8, 2.5);
      c.fill();

      // Hình xăm xoáy đen trên hông eo trái (+X)
      if (!flash) {
        drawMidriffTattoo(c, 3.4, -22 + bob, 0.85);
      }

      // Đôi dây đai da nâu sẫm vắt chéo + khóa thép vuông giữa eo
      if (!flash) {
        c.strokeStyle = '#4f3527';
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(-8.8, -16.8 + bob); c.lineTo(9.2, -19.5 + bob);
        c.moveTo(-9.0, -19.4 + bob); c.lineTo(9.0, -16.5 + bob);
        c.stroke();

        // Khóa thép vuông phía trước & chốt tròn kim loại bên hông trái màn hình
        c.fillStyle = '#9aa5b5';
        c.strokeStyle = '#1e242e';
        c.lineWidth = 0.8;
        c.fillRect(-2.6, -20.2 + bob, 4.8, 4.4);
        c.strokeRect(-2.6, -20.2 + bob, 4.8, 4.4);
        c.fillStyle = '#2c333f';
        c.fillRect(-1.4, -19.0 + bob, 2.4, 2.0);

        c.fillStyle = '#8b97a8';
        c.beginPath();
        c.arc(-7.6, -18.2 + bob, 1.9, 0, Math.PI * 2);
        c.fill();
      }

      // 6. ÁO GIÁP NGỰC NGẮN XÁM THAN CỔ CAO & NẸP VAI DA NÂU
      const corsetG = c.createLinearGradient(-8, -36 + bob, 10, -25 + bob);
      if (flash) {
        corsetG.addColorStop(0, '#ffffff');
        corsetG.addColorStop(1, '#ffffff');
      } else {
        corsetG.addColorStop(0, '#4f5a6b');
        corsetG.addColorStop(0.55, '#2b313c');
        corsetG.addColorStop(1, '#181c24');
      }
      c.fillStyle = corsetG;
      c.beginPath();
      c.moveTo(-8.6, -34 + bob);
      c.lineTo(8.8, -34 + bob);
      c.lineTo(7.4, -26.2 + bob);
      c.lineTo(0.2, -24.4 + bob);
      c.lineTo(-7.2, -26.2 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Nẹp da nâu vắt qua ngực trên
        c.strokeStyle = '#4a3124';
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(-9.0, -33 + bob); c.lineTo(0, -30 + bob); c.lineTo(9.0, -33 + bob);
        c.stroke();

        // Choker đen ôm cổ
        c.fillStyle = '#20181c';
        c.fillRect(-3.6, -36.5 + bob, 7.2, 2.0);
        // Cổ áo đứng nhẹ
        c.fillStyle = '#363e4d';
        c.beginPath();
        c.moveTo(-5.5, -35 + bob); c.lineTo(-4.0, -38.2 + bob); c.lineTo(4.0, -38.2 + bob); c.lineTo(5.5, -35 + bob);
        c.closePath();
        c.fill();
      }

      // 7. CÁNH TAY SAU (-X) & ĐOẢN KIẾM PHỤ (vung ngược phía sau)
      c.strokeStyle = flash ? '#ffffff' : '#242933';
      c.lineWidth = 4.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-8.8, -32 + bob);
      c.lineTo(-12.5, -22 + bob);
      c.stroke();
      drawNoxianBlade(c, 27, 0.96, '#f43f5e', isSpinning ? 14 : 5, flash, true);
      c.save();
      c.translate(-12.5, -22 + bob);
      c.rotate(2.68 - swing * 0.78 - spinExtra);
      drawNoxianBlade(c, 26, 0.94, '#f43f5e', isSpinning ? 14 : 5, flash, true);
      c.restore();

      // 8. GIÁP VAI THÉP LƯỢN VỎ SÒ HAI BÊN
      drawScallopedPauldron(c, -9.5, -32.2 + bob, 1, 1.0, flash);
      drawScallopedPauldron(c, 9.2, -31.8 + bob, -1, 1.0, flash);

      // 9. ĐẦU, KHUÔN MẶT SẮC LẠNH, SẸO MẮT TRÁI & TÓC MÁI ĐỎ THẪM
      c.fillStyle = flash ? '#ffffff' : '#f0c7b6';
      c.beginPath();
      c.ellipse(0.8, -41.8 + bob, 7.6, 8.2, 0.05, 0, Math.PI * 2);
      c.fill();

      if (!flash) {
        // Vết sẹo dọc qua mắt trái (+X)
        c.strokeStyle = '#a31630';
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(4.4, -45.5 + bob);
        c.lineTo(3.6, -37.8 + bob);
        c.stroke();

        // Đôi mắt khói sắc sảo & môi đỏ
        c.fillStyle = '#241418';
        c.fillRect(-2.4, -43.0 + bob, 3.6, 1.7);
        c.fillRect(2.6, -43.0 + bob, 3.6, 1.7);
        c.fillStyle = '#4ade80';
        c.fillRect(-1.2, -42.5 + bob, 1.2, 1.0);
        c.fillRect(3.8, -42.5 + bob, 1.2, 1.0);
        c.fillStyle = '#9f1239';
        c.fillRect(-0.8, -37.8 + bob, 3.8, 1.2);
      }

      // Mái tóc đỏ thẫm rẽ lệch dày bóng mượt ôm đỉnh đầu
      const hairFrontG = c.createLinearGradient(-8, -51 + bob, 10, -38 + bob);
      hairFrontG.addColorStop(0, flash ? '#ffffff' : '#f43f5e');
      hairFrontG.addColorStop(0.45, flash ? '#ffffff' : '#be123c');
      hairFrontG.addColorStop(1, flash ? '#ffffff' : '#7f1d2d');
      c.fillStyle = hairFrontG;
      c.beginPath();
      c.arc(0.4, -44.2 + bob, 8.8, Math.PI * 0.85, Math.PI * 2.15);
      c.lineTo(7.4, -39 + bob);
      c.quadraticCurveTo(3.8, -46.8 + bob, -4.6, -44.2 + bob);
      c.quadraticCurveTo(-7.2, -41.5 + bob, -7.8, -38.5 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        c.strokeStyle = 'rgba(255, 165, 184, 0.65)';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-4.8, -47.2 + bob);
        c.quadraticCurveTo(1.2, -52.2 + bob, 6.8, -47.0 + bob);
        c.stroke();
      }

      // 10. CÁNH TAY TRƯỚC (+X) CÓ GIÁP CẲNG TAY GAI SẮT & ĐOẢN KIẾM CHÍNH
      c.strokeStyle = flash ? '#ffffff' : '#2a303c';
      c.lineWidth = 4.6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(8.5, -31.5 + bob);
      c.lineTo(11.8, -22 + bob);
      c.stroke();

      if (!flash) {
        // Vòng đai nâu bắp tay trái & giáp cẳng tay thép có 2 gai nhọn nhỏ
        c.strokeStyle = '#4a3124';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(7.6, -28 + bob); c.lineTo(11.6, -27.2 + bob);
        c.stroke();

        c.fillStyle = '#6c7787';
        c.beginPath();
        c.roundRect(9.2, -25.8 + bob, 4.4, 5.2, 1.2);
        c.fill();
        c.fillStyle = '#d6dfe9';
        c.beginPath();
        c.moveTo(13.2, -25.2 + bob); c.lineTo(16.0, -24.8 + bob); c.lineTo(13.2, -23.6 + bob);
        c.moveTo(13.2, -23.0 + bob); c.lineTo(15.6, -22.2 + bob); c.lineTo(13.2, -21.2 + bob);
        c.closePath();
        c.fill();
      }

      // Bàn tay trước & đoản kiếm Noxus chính vung theo đòn đánh
      if (ch.aaAnim > 0) {
        const sa = clamp(ch.aaAnim / 0.22, 0, 1);
        c.save();
        c.strokeStyle = `rgba(244, 63, 94, ${sa * 0.78})`;
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 12;
        c.lineWidth = 4.5 * sa;
        c.beginPath();
        c.arc(11.8, -22 + bob, 26, -0.75 + swing * 0.35, 0.4 + swing * 0.35);
        c.stroke();
        c.restore();
      }

      c.save();
      c.translate(11.8, -21.8 + bob);
      c.rotate(-0.32 + swing + spinExtra);
      drawNoxianBlade(c, 28, 1.0, '#f43f5e', isSpinning ? 14 : 6, flash, false);
      c.restore();

      c.restore();
    },
    groundFx: [
      {
        order: 100,
        draw(ctx, api) {
          for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
            if (ch && ch.alive && ch.id === 'katarina' && ch.rChannel) {
              ctx.save();
              const rad = 250;
              const lg = ctx.createRadialGradient(ch.x, ch.y, 20, ch.x, ch.y, rad);
              lg.addColorStop(0, 'rgba(244, 63, 94, 0.24)');
              lg.addColorStop(0.8, 'rgba(159, 18, 57, 0.12)');
              lg.addColorStop(1, 'rgba(244, 63, 94, 0.32)');
              ctx.fillStyle = lg;
              ctx.beginPath();
              ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = 'rgba(251, 113, 133, 0.8)';
              ctx.lineWidth = 2.4;
              ctx.setLineDash([10, 6]);
              ctx.beginPath();
              ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.restore();
            }
          }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const dg of api.state.daggers) renderList.push({ y: dg.y - 2, draw: () => drawKatDaggerGround(ctx, dg) });
    },
    projectiles: {
      katDagger(ctx, p, api) {
        ctx.save();
        ctx.rotate(p.spin);
        ctx.translate(-10, 0);
        drawNoxianBlade(ctx, 26, 0.96, '#f43f5e', 12, false, false);
        ctx.restore();
      },
      lotusDagger(ctx, p, api) {
        ctx.save();
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 9;
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(10, 0);
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(4, -2);
        ctx.lineTo(14, -1);
        ctx.lineTo(6, 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    },
    slashFx: {
      katSpin(ctx, s, a, api) {
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`;
        ctx.fillStyle = `rgba(190, 18, 60, ${0.20 * a})`;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 8.5 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 12, s.r * (1.08 - a * 0.18), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = `rgba(226, 232, 240, ${a * 0.85})`;
        ctx.lineWidth = 2.8 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 12, s.r * (0.94 - a * 0.12), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    },
    minimap: [
      {
        stage: 'mid',
        draw(mc, mw, mh, W, H, is1v1, api) {
          for (const dg of api.state.daggers) {
            mc.fillStyle = '#fb7185';
            mc.beginPath();
            mc.arc((dg.x / W) * mw, (dg.y / H) * mh, 2.8, 0, Math.PI * 2);
            mc.fill();
          }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return ch.rChannel ? { priority: 100, text: `BÔNG SEN (${ch.rChannel.timer.toFixed(1)}s)`, color: '#fb7185' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.rChannel ? (ch.rChannel.timer / ch.rChannel.maxTimer) : 1, color: ch.rChannel ? '#fb7185' : '#9f1239' };
    },
    sfx: {
      daggerThrow() { this.whoosh(3600, 1150, 0.16, 0.22, 4.4); this.tone('sine', 1850, 1080, 0.11, 0.13); },
      daggerSpin() { this.whoosh(2900, 480, 0.22, 0.30, 2.6); this.tone('sawtooth', 1320, 360, 0.15, 0.15); },
      shunpo() { this.whoosh(2200, 380, 0.13, 0.25, 3.2); this.tone('sine', 960, 1680, 0.09, 0.16); },
      lotusTick() { this.whoosh(3400, 900, 0.09, 0.16, 4.0); this.tone('triangle', 1600, 740, 0.07, 0.08); }
    }
  });
})();