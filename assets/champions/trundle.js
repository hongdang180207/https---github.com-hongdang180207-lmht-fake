(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Vẽ mảng lông thú dày xù màu trắng xám kem (dùng cho cổ vai, ủng chân và giáp cổ tay)
   */
  function drawFurTufts(c, pts, fillCol, shadeCol, lineCol) {
    if (!pts || pts.length < 3) return;
    c.save();
    c.fillStyle = fillCol;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      c.lineTo(pts[i][0], pts[i][1]);
    }
    c.closePath();
    c.fill();

    if (shadeCol) {
      c.strokeStyle = shadeCol;
      c.lineWidth = 1.05;
      c.lineCap = 'round';
      for (let i = 1; i < pts.length - 2; i += 2) {
        const p = pts[i];
        const next = pts[i + 1];
        c.beginPath();
        c.moveTo(p[0], p[1]);
        c.lineTo((p[0] + next[0]) * 0.5, (p[1] + next[1]) * 0.5 + 1.5);
        c.stroke();
      }
    }

    if (lineCol) {
      c.strokeStyle = lineCol;
      c.lineWidth = 0.85;
      c.stroke();
    }
    c.restore();
  }

  /**
   * Vẽ tấm giáp đồng/thép tối khảm tinh thể băng xanh ngọc (dùng trên ngực, thắt lưng, đầu gối và khiên tay)
   */
  function drawCrystalPlate(c, x, y, rx, ry, rot, isDiamond, flash) {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);

    if (flash) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      if (isDiamond) {
        c.moveTo(0, -ry); c.lineTo(rx, 0); c.lineTo(0, ry); c.lineTo(-rx, 0); c.closePath();
      } else {
        c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      }
      c.fill();
      c.restore();
      return;
    }

    // Viền khung đồng sắt tối bên ngoài
    c.fillStyle = '#5c4930';
    c.strokeStyle = '#1e1915';
    c.lineWidth = 1.0;
    c.beginPath();
    if (isDiamond) {
      c.moveTo(0, -ry - 1.4);
      c.lineTo(rx + 1.4, 0);
      c.lineTo(0, ry + 1.4);
      c.lineTo(-rx - 1.4, 0);
      c.closePath();
    } else {
      c.ellipse(0, 0, rx + 1.4, ry + 1.4, 0, 0, Math.PI * 2);
    }
    c.fill();
    c.stroke();

    // Lõi tinh thể băng phát sáng xanh ngọc
    const g = c.createLinearGradient(-rx, -ry, rx, ry);
    g.addColorStop(0, '#7ef9ff');
    g.addColorStop(0.45, '#0891b2');
    g.addColorStop(1, '#083344');
    c.fillStyle = g;
    c.beginPath();
    if (isDiamond) {
      c.moveTo(0, -ry * 0.86);
      c.lineTo(rx * 0.86, 0);
      c.lineTo(0, ry * 0.86);
      c.lineTo(-rx * 0.86, 0);
      c.closePath();
    } else {
      c.ellipse(0, 0, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
    }
    c.fill();

    // Đường phản sáng sắc chéo trên mặt tinh thể
    c.strokeStyle = 'rgba(224, 242, 254, 0.82)';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-rx * 0.42, -ry * 0.1);
    c.lineTo(rx * 0.15, -ry * 0.56);
    c.stroke();

    c.restore();
  }

  /**
   * Vẽ cây chùy Chân Băng (Boneshiver) khổng lồ đa giác sắc cạnh với tay cầm quấn da & bàn tay nắm kèm
   * Gốc tọa độ (0, 0) là điểm tay phải nắm cán gỗ; thân chùy mở rộng về hướng +X.
   */
  function drawIceClub(c, scale, empowered, drawGripHand, flash, t) {
    c.save();
    c.scale(scale, scale);

    // Đuôi chuôi sắt đồng & cán gỗ quấn da sẫm
    c.fillStyle = flash ? '#ffffff' : '#262328';
    c.strokeStyle = '#141114';
    c.lineWidth = 0.9;
    c.beginPath();
    c.roundRect(-13, -3.6, 17, 7.2, 2);
    c.fill();
    c.stroke();

    // Vòng đai đồng bịt chuôi & cổ cán
    if (!flash) {
      c.fillStyle = '#5c4b34';
      c.fillRect(-14.5, -4.6, 3.6, 9.2);
      c.fillStyle = '#756042';
      c.fillRect(1.5, -4.8, 3.2, 9.6);
      // Rãnh quấn da chéo
      c.strokeStyle = '#3b281c';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-9, -3.2); c.lineTo(-6, 3.2);
      c.moveTo(-4, -3.2); c.lineTo(-1, 3.2);
      c.stroke();
    }

    // Khối chùy Chân Băng khổng lồ đa diện (mở rộng mạnh về phía đầu chùy +X)
    const glowCol = empowered ? '#fef08a' : '#38bdf8';
    c.save();
    if (!flash) {
      c.shadowColor = glowCol;
      c.shadowBlur = empowered ? 20 : 12;
    }

    // Lớp nền mặt tối (cạnh dưới & bóng râm)
    const deepGrad = c.createLinearGradient(4, -14, 58, 12);
    if (flash) {
      deepGrad.addColorStop(0, '#ffffff');
      deepGrad.addColorStop(1, '#ffffff');
    } else if (empowered) {
      deepGrad.addColorStop(0, '#0284c7');
      deepGrad.addColorStop(0.55, '#38bdf8');
      deepGrad.addColorStop(1, '#fef9c3');
    } else {
      deepGrad.addColorStop(0, '#074061');
      deepGrad.addColorStop(0.45, '#0b6d96');
      deepGrad.addColorStop(1, '#0c4a6e');
    }
    c.fillStyle = deepGrad;
    c.strokeStyle = flash ? '#ffffff' : (empowered ? '#fef08a' : '#164e63');
    c.lineWidth = 1.0;

    c.beginPath();
    c.moveTo(4, -4.8);
    // Gai băng vát ngược nhọn đặc trưng ở mặt trên gần cán
    c.lineTo(13, -7.8);
    c.lineTo(19, -15.5);
    c.lineTo(24.5, -10.5);
    c.lineTo(29.5, -16.8);
    c.lineTo(34.5, -11.8);
    // Cạnh trên mở rộng tới đầu bằng vát khối
    c.lineTo(57.5, -18.2);
    c.lineTo(61.5, -7.5);
    c.lineTo(57.2, 7.6);
    c.lineTo(22.5, 6.2);
    c.lineTo(4, 4.8);
    c.closePath();
    c.fill();
    c.stroke();
    c.shadowBlur = 0;

    if (!flash) {
      // Mảng diện sáng xanh dương băng trên thân trên
      const topFacet = c.createLinearGradient(8, -16, 56, -2);
      topFacet.addColorStop(0, '#167eab');
      topFacet.addColorStop(0.55, empowered ? '#bae6fd' : '#38bdf8');
      topFacet.addColorStop(1, empowered ? '#fef9c3' : '#bae6fd');
      c.fillStyle = topFacet;
      c.beginPath();
      c.moveTo(6, -3.5);
      c.lineTo(19, -14.8);
      c.lineTo(23.5, -9.8);
      c.lineTo(29.5, -16.0);
      c.lineTo(34, -11.0);
      c.lineTo(56.8, -17.5);
      c.lineTo(54.5, -5.0);
      c.lineTo(18, -1.0);
      c.closePath();
      c.fill();

      // Mặt trước vát sáng ở đỉnh khối chùy
      const tipFacet = c.createLinearGradient(51, -17, 62, 6);
      tipFacet.addColorStop(0, '#f0f9ff');
      tipFacet.addColorStop(0.5, '#7dd3fc');
      tipFacet.addColorStop(1, '#0284c7');
      c.fillStyle = tipFacet;
      c.beginPath();
      c.moveTo(56.8, -17.5);
      c.lineTo(61.2, -7.4);
      c.lineTo(56.8, 6.8);
      c.lineTo(49.5, 2.2);
      c.lineTo(51.5, -7.2);
      c.closePath();
      c.fill();

      // Mảng gờ băng cạnh dưới có bóng sâu
      c.fillStyle = 'rgba(7, 45, 72, 0.72)';
      c.beginPath();
      c.moveTo(6, 0.8);
      c.lineTo(51, 0.5);
      c.lineTo(56.8, 6.8);
      c.lineTo(22.5, 5.8);
      c.lineTo(5, 4.4);
      c.closePath();
      c.fill();

      // Đường gãy nứt đa diện & vệt phản sáng băng trắng
      c.strokeStyle = empowered ? 'rgba(254, 249, 195, 0.92)' : 'rgba(224, 242, 254, 0.86)';
      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(10, -2.5); c.lineTo(29, -5.2); c.lineTo(51.5, -7.2); c.lineTo(56.8, -17.5);
      c.moveTo(19, -14.8); c.lineTo(23.5, -4.5);
      c.moveTo(29.5, -16.0); c.lineTo(35.5, -5.0);
      c.moveTo(49.5, 2.2); c.lineTo(56.8, 6.8);
      c.stroke();

      // Hạt sương băng lấp lánh dọc đầu chùy
      if (t !== undefined) {
        c.fillStyle = empowered ? '#fef9c3' : '#e0f2fe';
        for (let i = 0; i < 3; i++) {
          const ph = (t * 2.1 + i * 0.33) % 1;
          const sx = 32 + i * 10 + Math.sin(t * 4 + i) * 3;
          const sy = -12 - ph * 8;
          c.globalAlpha = (1 - ph) * 0.75;
          c.beginPath();
          c.arc(sx, sy, 1.3, 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = 1;
      }
    }
    c.restore();

    // Bàn tay phải khổng lồ màu xanh tím & móng nâu vàng siết chặt lấy cán chùy
    if (drawGripHand) {
      c.fillStyle = flash ? '#ffffff' : '#3a7a8e';
      c.strokeStyle = flash ? '#ffffff' : '#1b3642';
      c.lineWidth = 0.9;
      c.beginPath();
      c.roundRect(-5.8, -6.2, 9.6, 8.8, 2.8);
      c.fill();
      c.stroke();

      if (!flash) {
        // Kẽ ngón tay & móng nâu vàng đặc trưng
        c.fillStyle = '#2c415e';
        c.fillRect(-5.2, -3.5, 8.5, 3.6);
        c.fillStyle = '#9c7840';
        for (const fx of [-4.2, -1.2, 1.8]) {
          c.beginPath();
          c.moveTo(fx - 1.1, -0.5);
          c.lineTo(fx, 3.4);
          c.lineTo(fx + 1.2, -0.5);
          c.closePath();
          c.fill();
        }
      }
    }

    c.restore();
  }

  /**
   * Vẽ Cột Băng (E) đa giác sắc cạnh đồng bộ phong cách với cây chùy Chân Băng
   */
  function drawIcePillar(c, p) {
    c.save();
    c.translate(p.x, p.y);
    const alpha = clamp(p.life / 0.6, 0, 1);
    c.globalAlpha = alpha;

    // Vùng làm chậm xung quanh cột
    const sg = c.createRadialGradient(0, 0, p.r, 0, 0, p.slowR);
    sg.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    sg.addColorStop(0.75, 'rgba(14, 165, 233, 0.14)');
    sg.addColorStop(1, 'rgba(14, 165, 233, 0)');
    c.fillStyle = sg;
    c.beginPath();
    c.ellipse(0, 4, p.slowR, p.slowR * 0.62, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(125, 211, 252, 0.58)';
    c.lineWidth = 1.6;
    c.setLineDash([6, 5]);
    c.stroke();
    c.setLineDash([]);

    // Đá nứt & bóng đổ chân cột
    c.fillStyle = 'rgba(5, 18, 32, 0.58)';
    c.beginPath();
    c.ellipse(0, 6, p.r + 7, (p.r + 7) * 0.55, 0, 0, Math.PI * 2);
    c.fill();

    // Các mảnh băng phụ đâm xiên hai bên chân cột
    c.fillStyle = '#0c4a6e';
    c.beginPath();
    c.moveTo(-26, 6); c.lineTo(-34, -18); c.lineTo(-16, -24); c.lineTo(-14, 8); c.closePath();
    c.moveTo(26, 6); c.lineTo(35, -14); c.lineTo(15, -26); c.lineTo(14, 8); c.closePath();
    c.fill();
    c.strokeStyle = '#7dd3fc';
    c.lineWidth = 1.0;
    c.stroke();

    // Khối cột băng chính đa diện sắc cạnh
    const pg = c.createLinearGradient(-22, -76, 26, 10);
    pg.addColorStop(0, '#e0f2fe');
    pg.addColorStop(0.38, '#38bdf8');
    pg.addColorStop(0.75, '#0284c7');
    pg.addColorStop(1, '#083344');
    c.fillStyle = pg;
    c.shadowColor = '#38bdf8';
    c.shadowBlur = 14;
    c.beginPath();
    c.moveTo(-26, 6);
    c.lineTo(-22, -32);
    c.lineTo(-11, -54);
    c.lineTo(2, -78);
    c.lineTo(15, -48);
    c.lineTo(25, -34);
    c.lineTo(26, 6);
    c.quadraticCurveTo(0, 16, -26, 6);
    c.closePath();
    c.fill();
    c.shadowBlur = 0;

    // Mặt vát sáng bên trái & mặt bóng sâu bên phải
    c.fillStyle = 'rgba(224, 242, 254, 0.45)';
    c.beginPath();
    c.moveTo(2, -78);
    c.lineTo(-11, -54);
    c.lineTo(-22, -32);
    c.lineTo(-20, 4);
    c.lineTo(-6, 7);
    c.lineTo(-3, -24);
    c.closePath();
    c.fill();

    c.fillStyle = 'rgba(7, 45, 72, 0.48)';
    c.beginPath();
    c.moveTo(2, -78);
    c.lineTo(15, -48);
    c.lineTo(25, -34);
    c.lineTo(24, 6);
    c.lineTo(9, 8);
    c.lineTo(10, -22);
    c.closePath();
    c.fill();

    // Đường sống pha lê rực sáng
    c.strokeStyle = 'rgba(240, 249, 255, 0.88)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(2, -76); c.lineTo(-3, -24); c.lineTo(-6, 8);
    c.moveTo(2, -76); c.lineTo(10, -22); c.lineTo(12, 8);
    c.moveTo(-11, -54); c.lineTo(-3, -24);
    c.moveTo(15, -48); c.lineTo(10, -22);
    c.stroke();

    c.restore();
  }

  window.registerChampion({
    id: 'trundle',
    label: 'Trundle',
    info: { role: 'Đấu Sĩ / Khắc Chế', res: 'NĂNG LƯỢNG', hp: 1140, ad: 70, arm: 38, as: 0.85, spells: ['flash', 'ghost'] },
    growth: { hpG: 98, adG: 4.4, asG: 0.029, armG: 4.0, mrG: 2.0 },
    skills: {
      P: { name: 'Cống Phẩm Đại Vương', meta: 'Nội tại | Hồi máu khi lính địch chết gần!', desc: 'Mỗi khi lính địch chết gần Trundle, hắn hồi 6% máu tối đa của chúng (và 4 máu/s + hút máu khi cắn Q tăng theo cấp). Mọi nguồn hồi máu tăng +25% trong vùng băng W!' },
      Q: { name: 'Nhai Nuốt (Q)', meta: 'Hồi: 3.8s | 20 NL | Cắn được cả Trụ!', desc: 'Cắn tướng, lính hoặc TRỤ (tái tạo đánh thường) gây sát thương tăng theo cấp + 112% SMCK, đồng thời tăng SMCK bản thân và giảm -12 SMCK của tướng địch trong 5s.' },
      W: { name: 'Vương Quốc Băng Hàn (W)', meta: 'Hồi: 13s | 40 NL | Phá trụ thần tốc', desc: 'Phủ băng vùng rộng trong 7s, nhận +52% Tốc Độ Đánh, +30% Tốc Độ Di Chuyển và +25% hồi máu từ mọi nguồn.' },
      E: { name: 'Cột Băng (E)', meta: 'Hồi: 14s | 60 NL | Địa hình chặn đường', desc: 'Dựng cột Chân Băng trong 5.5s chặn đường, Đẩy Lùi kẻ đứng trên tâm và Làm Chậm 38% kẻ địch xung quanh.' },
      R: { name: 'Chinh Phục (R)', meta: 'Hồi: 32s | 80 NL | Hút 40% Giáp & KP', desc: 'Hút sinh lực tướng địch gây 20% Máu tối đa thành sát thương phép, hồi máu tương ứng và đánh cắp 40% Giáp + Kháng Phép trong 6.5s.' }
    },
    portraitBg: '#5e7386',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền xám xanh lạnh mờ sương băng theo phong cách ảnh mẫu
      const bg = c.createRadialGradient(48, 34, 8, 48, 48, 72);
      bg.addColorStop(0, '#c2d1de');
      bg.addColorStop(0.55, '#7e93a6');
      bg.addColorStop(1, '#374857');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Cây chùy Chân Băng khổng lồ nằm vắt chéo phía sau đầu
      c.save();
      c.translate(16, 26);
      c.rotate(-0.26);
      drawIceClub(c, 1.45, false, false, false);
      c.restore();

      // Hai bờ vai cơ bắp xanh ngọc băng có đốm tím than đặc trưng
      const shGrad = c.createLinearGradient(8, 60, 88, 96);
      shGrad.addColorStop(0, '#3a7a8e');
      shGrad.addColorStop(0.55, '#68a4b3');
      shGrad.addColorStop(1, '#224a59');
      c.fillStyle = shGrad;
      c.beginPath();
      c.ellipse(22, 86, 24, 19, -0.32, 0, Math.PI * 2);
      c.ellipse(76, 84, 24, 19, 0.35, 0, Math.PI * 2);
      c.fill();

      // Đốm tím than trên bả vai trái (bên phải ảnh)
      c.fillStyle = 'rgba(31, 41, 61, 0.72)';
      for (const [sx, sy, sr] of [[68, 76, 4.2], [78, 73, 5.2], [84, 82, 4.0], [72, 86, 4.6]]) {
        c.beginPath();
        c.ellipse(sx, sy, sr * 1.1, sr * 0.8, 0.3, 0, Math.PI * 2);
        c.fill();
      }

      // Cổ áo lông thú trắng xám rậm phủ lệch vai trái ảnh (vai phải Trundle)
      drawFurTufts(
        c,
        [
          [8, 84], [4, 72], [10, 67], [6, 56], [15, 53], [12, 44], [22, 43],
          [28, 36], [38, 48], [34, 62], [32, 78], [22, 88]
        ],
        '#dcded2',
        '#8c9487',
        '#4c524b'
      );

      // Ngực trần xám xanh & đai da nâu chéo qua ngực
      c.fillStyle = '#2e6373';
      c.beginPath();
      c.moveTo(22, 70); c.lineTo(74, 70); c.lineTo(78, 96); c.lineTo(18, 96); c.closePath();
      c.fill();

      c.strokeStyle = '#3d281a';
      c.lineWidth = 7.5;
      c.beginPath();
      c.moveTo(16, 62); c.lineTo(54, 96);
      c.moveTo(76, 60); c.lineTo(44, 96);
      c.stroke();

      // Hai mảnh giáp ngực sắt khảm tinh thể băng xanh ở giữa ngực
      drawCrystalPlate(c, 40, 84, 9, 10, -0.25, true, false);
      drawCrystalPlate(c, 58, 84, 9, 10, 0.25, true, false);

      // Tai nhọn xanh ngọc nhô ra hai bên đầu
      c.fillStyle = '#5f9ba8';
      c.strokeStyle = '#25424d';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(25, 42); c.lineTo(11, 36); c.lineTo(23, 49); c.closePath();
      c.moveTo(71, 42); c.lineTo(85, 36); c.lineTo(73, 49); c.closePath();
      c.fill();
      c.stroke();

      // Bờm tóc đỏ tía dày vuốt ngược dựng đứng
      const hairGrad = c.createLinearGradient(22, 14, 74, 58);
      hairGrad.addColorStop(0, '#c2364b');
      hairGrad.addColorStop(0.55, '#8c1d35');
      hairGrad.addColorStop(1, '#4a0f22');
      c.fillStyle = hairGrad;
      c.beginPath();
      c.moveTo(25, 58);
      c.lineTo(18, 46);
      c.lineTo(26, 42);
      c.lineTo(20, 29);
      c.lineTo(32, 31);
      c.lineTo(34, 15);
      c.lineTo(46, 26);
      c.lineTo(53, 12);
      c.lineTo(60, 27);
      c.lineTo(71, 20);
      c.lineTo(68, 33);
      c.lineTo(78, 34);
      c.lineTo(70, 44);
      c.lineTo(76, 54);
      c.lineTo(66, 62);
      c.closePath();
      c.fill();

      // Highlight thớ tóc đỏ sáng
      c.strokeStyle = 'rgba(232, 108, 122, 0.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(35, 22); c.quadraticCurveTo(42, 28, 44, 34);
      c.moveTo(52, 18); c.quadraticCurveTo(55, 27, 52, 35);
      c.moveTo(67, 25); c.lineTo(59, 34);
      c.stroke();

      // Bộ râu quai nón đỏ tía rậm rạp vuốt nhọn xuống ngực
      const beardGrad = c.createLinearGradient(30, 50, 66, 86);
      beardGrad.addColorStop(0, '#9c223c');
      beardGrad.addColorStop(0.6, '#6e162c');
      beardGrad.addColorStop(1, '#3b0b1a');
      c.fillStyle = beardGrad;
      c.beginPath();
      c.moveTo(27, 48);
      c.quadraticCurveTo(25, 68, 38, 76);
      c.lineTo(48, 86);
      c.lineTo(58, 76);
      c.quadraticCurveTo(71, 68, 69, 48);
      c.closePath();
      c.fill();

      // Khuôn mặt xanh ngọc băng, chân mày rậm dữ tợn
      const faceGrad = c.createLinearGradient(32, 34, 64, 64);
      faceGrad.addColorStop(0, '#81bac7');
      faceGrad.addColorStop(0.55, '#4c8e9e');
      faceGrad.addColorStop(1, '#2a5a68');
      c.fillStyle = faceGrad;
      c.beginPath();
      c.ellipse(48, 48, 16.5, 16, 0, 0, Math.PI * 2);
      c.fill();

      // Mí mày dày xếch xuống che mắt
      c.fillStyle = '#244d5c';
      c.beginPath();
      c.moveTo(31, 41);
      c.lineTo(47, 45);
      c.lineTo(47, 49);
      c.lineTo(32, 46);
      c.closePath();
      c.moveTo(65, 41);
      c.lineTo(49, 45);
      c.lineTo(49, 49);
      c.lineTo(64, 46);
      c.closePath();
      c.fill();

      // Đôi mắt xanh băng phát sáng dữ dằn
      c.fillStyle = '#38bdf8';
      c.shadowColor = '#38bdf8';
      c.shadowBlur = 9;
      c.beginPath();
      c.ellipse(40, 46, 3.1, 2.2, 0.22, 0, Math.PI * 2);
      c.ellipse(56, 46, 3.1, 2.2, -0.22, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e0f2fe';
      c.beginPath();
      c.arc(40.5, 45.8, 1.3, 0, Math.PI * 2);
      c.arc(55.5, 45.8, 1.3, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      // Miệng gầm & hàm răng dưới chìa hai chiếc nanh ngà lớn
      c.fillStyle = '#1f0b14';
      c.beginPath();
      c.roundRect(35, 56, 26, 9, 3);
      c.fill();

      c.fillStyle = '#efe5ca';
      c.strokeStyle = '#6e5735';
      c.lineWidth = 0.7;
      // Răng nhỏ giữa
      for (const tx of [43, 46.5, 50]) {
        c.beginPath();
        c.roundRect(tx, 61, 3, 4, 1);
        c.fill();
      }
      // Hai chiếc nanh lớn chìa ngược lên hai bên
      c.beginPath();
      c.moveTo(36, 64); c.lineTo(38.5, 54.5); c.lineTo(42.5, 64); c.closePath();
      c.moveTo(53.5, 64); c.lineTo(57.5, 54.5); c.lineTo(60, 64); c.closePath();
      c.fill();
      c.stroke();

      // Chiếc mũi to tròn đặc trưng màu da hồng nâu của Trundle
      const noseGrad = c.createRadialGradient(46, 51, 1.5, 48, 53, 9);
      noseGrad.addColorStop(0, '#edd0b7');
      noseGrad.addColorStop(0.65, '#c4977e');
      noseGrad.addColorStop(1, '#855f4d');
      c.fillStyle = noseGrad;
      c.beginPath();
      c.ellipse(48, 52.5, 7.6, 5.8, 0, 0, Math.PI * 2);
      c.fill();
      // Lỗ mũi tối nhẹ
      c.fillStyle = '#5c3c31';
      c.beginPath();
      c.ellipse(44.5, 54.5, 1.7, 1.1, -0.3, 0, Math.PI * 2);
      c.ellipse(51.5, 54.5, 1.7, 1.1, 0.3, 0, Math.PI * 2);
      c.fill();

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
        bg.addColorStop(0, '#0e4d5c');
        bg.addColorStop(1, '#081e26');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vương miện Đại Vương Quỷ Băng vàng đồng khảm ngọc băng & dấu hồi máu xanh
        c.fillStyle = '#d4af37';
        c.strokeStyle = '#5c4119';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(11, 39);
        c.lineTo(13, 19); c.lineTo(22, 27); c.lineTo(28, 12);
        c.lineTo(34, 27); c.lineTo(43, 19); c.lineTo(45, 39);
        c.closePath();
        c.fill();
        c.stroke();

        c.fillStyle = '#4ade80';
        c.shadowColor = '#22c55e';
        c.shadowBlur = 8;
        c.fillRect(25.5, 25, 5, 12);
        c.fillRect(22, 28.5, 12, 5);
        c.shadowBlur = 0;
      } else if (slot === 'Q') {
        const bg = c.createRadialGradient(28, 28, 4, 28, 28, 36);
        bg.addColorStop(0, '#0d4766');
        bg.addColorStop(1, '#091826');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        // Hàm răng trên sắc nhọn trắng ngà
        c.fillStyle = '#f5ebd1';
        c.beginPath();
        c.moveTo(8, 12); c.lineTo(15, 28); c.lineTo(22, 13); c.lineTo(28, 24);
        c.lineTo(34, 13); c.lineTo(41, 28); c.lineTo(48, 12);
        c.closePath();
        c.fill();
        // Hàm răng dưới xanh băng & nanh lớn
        c.fillStyle = '#bae6fd';
        c.beginPath();
        c.moveTo(8, 45); c.lineTo(15, 29); c.lineTo(22, 44); c.lineTo(28, 33);
        c.lineTo(34, 44); c.lineTo(41, 29); c.lineTo(48, 45);
        c.closePath();
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#0e7490');
        bg.addColorStop(0.65, '#083344');
        bg.addColorStop(1, '#04141d');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        c.strokeStyle = '#bae6fd';
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(28, 28, 18, 0, Math.PI * 2);
        c.stroke();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3;
          c.beginPath();
          c.moveTo(28 - Math.cos(a) * 19, 28 - Math.sin(a) * 19);
          c.lineTo(28 + Math.cos(a) * 19, 28 + Math.sin(a) * 19);
          c.stroke();
        }
        c.fillStyle = '#e0f2fe';
        c.beginPath();
        c.arc(28, 28, 4.5, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'E') {
        const bg = c.createLinearGradient(0, 0, 0, 56);
        bg.addColorStop(0, '#0c4a6e');
        bg.addColorStop(1, '#051929');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        c.fillStyle = '#0284c7';
        c.beginPath();
        c.moveTo(14, 48); c.lineTo(18, 24); c.lineTo(28, 8); c.lineTo(39, 24); c.lineTo(42, 48);
        c.closePath();
        c.fill();
        c.fillStyle = '#7dd3fc';
        c.beginPath();
        c.moveTo(28, 8); c.lineTo(18, 24); c.lineTo(20, 48); c.lineTo(28, 48); c.closePath();
        c.fill();
        c.strokeStyle = '#e0f2fe';
        c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(28, 9); c.lineTo(28, 47); c.stroke();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#0e4c6b');
        bg.addColorStop(0.55, '#1e1b4b');
        bg.addColorStop(1, '#0b0a1c');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 3.8;
        c.beginPath();
        c.arc(28, 28, 17, 0.2, Math.PI * 1.55);
        c.stroke();
        c.shadowColor = '#4ade80';
        c.strokeStyle = '#4ade80';
        c.lineWidth = 3.2;
        c.beginPath();
        c.arc(28, 28, 10.5, Math.PI * 0.65, Math.PI * 2.1);
        c.stroke();
        c.fillStyle = '#e0f2fe';
        c.beginPath();
        c.arc(28, 28, 4.5, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }

      c.restore();
    },
    getScale: ch => (ch.subjugate ? 1.22 : 1.06),
    getTargetScale: (ch, opp) => (opp && opp.subjugate && opp.subjugate.target === ch ? 0.90 : 1.0),
    draw(c, ch, api) {
      const now = performance.now();
      const t = now * 0.001;

      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;

      // Bóng dưới chân
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.beginPath();
      c.ellipse(0, 7.5, 28 * shScale, 13.5 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      // Hào quang xanh băng rực sáng khi bật Chinh Phục (R)
      if (ch.subjugate) {
        const pulse = 40 + Math.sin(now * 0.012) * 4;
        const rg = c.createRadialGradient(0, -20 - ch.airborneZ, 8, 0, -20 - ch.airborneZ, pulse + 14);
        rg.addColorStop(0, 'rgba(56, 189, 248, 0.44)');
        rg.addColorStop(0.55, 'rgba(14, 165, 233, 0.18)');
        rg.addColorStop(1, 'rgba(14, 165, 233, 0)');
        c.fillStyle = rg;
        c.beginPath();
        c.arc(0, -20 - ch.airborneZ, pulse + 14, 0, Math.PI * 2);
        c.fill();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.8;
      const stride = Math.sin(ch.walkCycle) * 6.8;
      const flash = ch.hurtFlash > 0;
      const empowered = ch.qEmpowered > 0;
      const swinging = ch.aaAnim > 0;
      const sProg = swinging ? Math.sin((ch.aaAnim / 0.22) * Math.PI) : 0;

      // Góc & tâm xoay cây chùy Chân Băng (vác ngang trên vai khi đứng/chạy, đập mạnh ra trước khi đánh)
      const clubPivotX = -21 + sProg * 28;
      const clubPivotY = -38 + bob + sProg * 12;
      const clubAng = -0.22 + sProg * (ch.aaSwingDir >= 0 ? 1.15 : 0.92);

      c.scale(flip * sc, sc);

      // Helper vẽ cánh tay phải nâng cán chùy (luôn nối mượt tới điểm tay nắm)
      const drawRightArm = () => {
        c.strokeStyle = flash ? '#ffffff' : '#356d7f';
        c.lineWidth = 7.4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-16, -30 + bob);
        c.lineTo(-22 + sProg * 12, -25 + bob + sProg * 2);
        c.lineTo(clubPivotX, clubPivotY);
        c.stroke();

        // Giáp tay da nâu đậm & cổ lông trên cẳng tay phải
        if (!flash) {
          c.strokeStyle = '#3d281a';
          c.lineWidth = 8.4;
          c.beginPath();
          c.moveTo(-22 + sProg * 12, -26 + bob + sProg * 2);
          c.lineTo(clubPivotX, clubPivotY + 2);
          c.stroke();
        }
      };

      // 1. KHI IDLE: vẽ chùy Chân Băng phía sau đầu & thân để lộ trọn mặt mũi + giáp ngực
      if (!swinging) {
        drawRightArm();
        c.save();
        c.translate(clubPivotX, clubPivotY);
        c.rotate(clubAng);
        drawIceClub(c, 0.96, empowered, true, flash, t);
        c.restore();
      }

      // 2. HAI CHÂN TẤN RỘNG (da xanh ngọc đốm tím than, giáp gối tinh thể, ủng da bọc lông xám dày)
      // Chân sau
      c.fillStyle = flash ? '#ffffff' : '#2d6375';
      c.beginPath();
      c.ellipse(-11 - stride * 0.42, -10, 7.2, 9.5, 0.36, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#202b40';
        c.beginPath();
        c.arc(-13 - stride * 0.42, -12, 2.3, 0, Math.PI * 2);
        c.fill();
      }
      // Giáp gối chân sau
      drawCrystalPlate(c, -13 - stride * 0.42, -7.5, 4.6, 5.2, 0.25, false, flash);
      // Ống ủng da & cổ lông xám dưới gối
      c.fillStyle = flash ? '#ffffff' : '#3d2417';
      c.fillRect(-19 - stride * 0.42, -4, 12.5, 7.5);
      drawFurTufts(
        c,
        [
          [-20.5 - stride * 0.42, -2], [-18 - stride * 0.42, -7.5], [-14.5 - stride * 0.42, -3.5],
          [-11 - stride * 0.42, -8], [-7.5 - stride * 0.42, -3.5], [-5 - stride * 0.42, -1],
          [-18 - stride * 0.42, 0]
        ],
        flash ? '#ffffff' : '#c6cbc0',
        flash ? null : '#7d8578',
        flash ? null : '#474c45'
      );
      drawFurTufts(
        c,
        [
          [-21 - stride * 0.42, 4.5], [-17 - stride * 0.42, 0.5], [-12.5 - stride * 0.42, 3],
          [-8 - stride * 0.42, 0.8], [-5 - stride * 0.42, 4.8]
        ],
        flash ? '#ffffff' : '#bfc4b9',
        flash ? null : '#737b6f',
        flash ? null : '#40453e'
      );
      // Bàn chân 3 ngón xanh tím & móng nâu vàng chân sau
      c.fillStyle = flash ? '#ffffff' : '#242e47';
      c.beginPath();
      c.ellipse(-12.5 - stride * 0.42, 5.8, 8.8, 3.8, 0, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#9e7a42';
        for (const cx of [-18, -12.5, -7]) {
          c.beginPath();
          c.arc(cx - stride * 0.42, 6.8, 1.5, 0, Math.PI * 2);
          c.fill();
        }
      }

      // Chân trước
      c.fillStyle = flash ? '#ffffff' : '#3a7a8e';
      c.beginPath();
      c.ellipse(10 + stride * 0.42, -9.5, 7.6, 9.8, -0.32, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#202b40';
        c.beginPath();
        c.arc(9 + stride * 0.42, -13, 2.4, 0, Math.PI * 2);
        c.fill();
      }
      // Giáp gối chân trước
      drawCrystalPlate(c, 12.5 + stride * 0.42, -7.2, 5, 5.6, -0.22, false, flash);
      // Ống ủng da & cổ lông xám dưới gối
      c.fillStyle = flash ? '#ffffff' : '#4a2b1c';
      c.fillRect(5.5 + stride * 0.42, -4, 13.5, 8);
      drawFurTufts(
        c,
        [
          [4 + stride * 0.42, -1.5], [7 + stride * 0.42, -7.8], [10.5 + stride * 0.42, -3.5],
          [14.5 + stride * 0.42, -8.2], [18.5 + stride * 0.42, -3.5], [20.5 + stride * 0.42, -0.5],
          [6.5 + stride * 0.42, 0.5]
        ],
        flash ? '#ffffff' : '#d2d6cc',
        flash ? null : '#838b7e',
        flash ? null : '#474c45'
      );
      drawFurTufts(
        c,
        [
          [4.5 + stride * 0.42, 4.8], [8.5 + stride * 0.42, 0.5], [13 + stride * 0.42, 3.2],
          [17.5 + stride * 0.42, 0.8], [21 + stride * 0.42, 5]
        ],
        flash ? '#ffffff' : '#c6cbc0',
        flash ? null : '#767e72',
        flash ? null : '#40453e'
      );
      // Bàn chân 3 ngón xanh tím & móng nâu vàng chân trước
      c.fillStyle = flash ? '#ffffff' : '#2a3552';
      c.beginPath();
      c.ellipse(12.5 + stride * 0.42, 6.2, 9.6, 4.0, 0, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#a88449';
        for (const cx of [7, 13, 18.8]) {
          c.beginPath();
          c.arc(cx + stride * 0.42, 7.2, 1.7, 0, Math.PI * 2);
          c.fill();
        }
      }

      // 3. KHỐ DA ĐUÔI CÁ NÂU SẪM & THẮT LƯNG KHẢM NGỌC BĂNG
      c.fillStyle = flash ? '#ffffff' : '#3a2219';
      c.strokeStyle = flash ? '#ffffff' : '#1e110c';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-5.5, -13 + bob);
      c.lineTo(5.5, -13 + bob);
      c.lineTo(4.2, 1.5 + bob);
      c.lineTo(0, -2.5 + bob);
      c.lineTo(-4.5, 2 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // 4. THÂN TRÊN CƠ BẮP XANH NGỌC BĂNG + ĐAI DA + GIÁP NGỰC TINH THỂ
      const torsoGrad = c.createLinearGradient(-18, -38 + bob, 19, -12 + bob);
      if (flash) {
        torsoGrad.addColorStop(0, '#ffffff');
        torsoGrad.addColorStop(1, '#ffffff');
      } else {
        torsoGrad.addColorStop(0, '#2e6878');
        torsoGrad.addColorStop(0.5, '#599ba9');
        torsoGrad.addColorStop(1, '#255261');
      }
      c.fillStyle = torsoGrad;
      c.beginPath();
      c.moveTo(-18, -35 + bob);
      c.quadraticCurveTo(0, -40 + bob, 19, -33 + bob);
      c.lineTo(13, -11 + bob);
      c.lineTo(-13, -11 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Thắt lưng da nâu đậm bản dày
        c.fillStyle = '#382217';
        c.fillRect(-13.5, -16.5 + bob, 27, 5.2);

        // Dây đai da chéo dày vắt qua vai và ngực
        c.strokeStyle = '#472c1c';
        c.lineWidth = 4.6;
        c.beginPath();
        c.moveTo(-15, -35 + bob); c.lineTo(10, -15 + bob);
        c.moveTo(15, -33 + bob); c.lineTo(-9, -15 + bob);
        c.stroke();

        // Đốm tím than trên sườn & ngực trên
        c.fillStyle = 'rgba(30, 41, 61, 0.72)';
        for (const [bx, by, br] of [[-12, -23 + bob, 2.5], [11, -26 + bob, 2.8], [15, -30 + bob, 2.4]]) {
          c.beginPath();
          c.ellipse(bx, by, br * 1.1, br * 0.85, 0.25, 0, Math.PI * 2);
          c.fill();
        }
      }

      // Khóa thắt lưng & mảng giáp ngực khảm tinh thể xanh
      drawCrystalPlate(c, 0, -13.8 + bob, 5.6, 5.2, 0, true, flash);
      drawCrystalPlate(c, -5.2, -26.5 + bob, 4.6, 5.6, -0.25, true, flash);
      drawCrystalPlate(c, 5.8, -26.5 + bob, 4.6, 5.6, 0.25, true, flash);

      // 5. CỔ ÁO LÔNG THÚ TRẮNG XÁM DÀY PHỦ LỆCH VAI PHẢI (phía sau)
      drawFurTufts(
        c,
        [
          [-21, -28 + bob], [-23, -35 + bob], [-18, -38 + bob], [-19, -44 + bob],
          [-12, -43 + bob], [-6, -45 + bob], [6, -43 + bob], [13, -38 + bob],
          [7, -33 + bob], [-9, -31 + bob], [-15, -26 + bob]
        ],
        flash ? '#ffffff' : '#dcded2',
        flash ? null : '#889082',
        flash ? null : '#454a43'
      );

      // 6. ĐẦU, TAI NHỌN, BỜM TÓC & RÂU ĐỎ TÍA, MŨI TO MÀU DA, NANH NGÀ
      // Hai tai dài nhọn xanh ngọc nhô sang hai bên
      if (!flash) {
        c.fillStyle = '#5c9aa8';
        c.beginPath();
        c.moveTo(-6, -43 + bob); c.lineTo(-17, -47 + bob); c.lineTo(-8, -39 + bob); c.closePath();
        c.moveTo(10, -43 + bob); c.lineTo(19, -46 + bob); c.lineTo(11, -39 + bob); c.closePath();
        c.fill();
      }

      // Bờm tóc đỏ tía dày vuốt ngược dựng đứng
      const hairGrad = c.createLinearGradient(-12, -57 + bob, 14, -36 + bob);
      hairGrad.addColorStop(0, flash ? '#ffffff' : '#c4384e');
      hairGrad.addColorStop(0.55, flash ? '#ffffff' : '#8a1b34');
      hairGrad.addColorStop(1, flash ? '#ffffff' : '#4a0f22');
      c.fillStyle = hairGrad;
      c.beginPath();
      c.moveTo(-10, -37 + bob);
      c.lineTo(-13, -46 + bob);
      c.lineTo(-7, -48 + bob);
      c.lineTo(-9, -56 + bob);
      c.lineTo(-1, -52 + bob);
      c.lineTo(2, -59.5 + bob);
      c.lineTo(8, -51 + bob);
      c.lineTo(15, -55 + bob);
      c.lineTo(12, -46 + bob);
      c.lineTo(15, -40 + bob);
      c.lineTo(7, -36 + bob);
      c.closePath();
      c.fill();

      // Râu quai nón đỏ tía rậm rạp chĩa nhọn xuống ngực
      c.fillStyle = flash ? '#ffffff' : '#781830';
      c.beginPath();
      c.moveTo(-6, -39 + bob);
      c.quadraticCurveTo(-8, -29 + bob, 2, -24 + bob);
      c.lineTo(6.5, -20.5 + bob);
      c.lineTo(11.5, -26 + bob);
      c.quadraticCurveTo(15, -31 + bob, 14, -39 + bob);
      c.closePath();
      c.fill();

      // Khuôn mặt xanh ngọc băng
      c.fillStyle = flash ? '#ffffff' : '#5798a8';
      c.beginPath();
      c.ellipse(5, -41.5 + bob, 8.6, 8.2, 0.08, 0, Math.PI * 2);
      c.fill();

      if (!flash) {
        // Chân mày nặng gầm gừ
        c.fillStyle = '#254e5d';
        c.fillRect(0.5, -45.5 + bob, 11.5, 2.8);

        // Mắt xanh băng rực sáng (ánh vàng trắng nếu đang cường hóa Q)
        c.fillStyle = empowered ? '#fef08a' : '#38bdf8';
        c.shadowColor = empowered ? '#facc15' : '#38bdf8';
        c.shadowBlur = 8;
        c.beginPath();
        c.arc(4.2, -43.2 + bob, 1.7, 0, Math.PI * 2);
        c.arc(10.2, -43.2 + bob, 1.7, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;

        // Miệng tối & hai chiếc nanh trắng ngà nhọn chìa ngược lên
        c.fillStyle = '#1f0b14';
        c.fillRect(1.5, -37.2 + bob, 11, 3.6);
        c.fillStyle = '#f5ebd1';
        c.beginPath();
        c.moveTo(2.2, -33.6 + bob); c.lineTo(3.8, -38.8 + bob); c.lineTo(5.6, -33.6 + bob);
        c.moveTo(8.5, -33.6 + bob); c.lineTo(10.4, -38.8 + bob); c.lineTo(12, -33.6 + bob);
        c.closePath();
        c.fill();

        // Chiếc mũi to tròn màu da ấm đặc trưng
        c.fillStyle = '#d1a488';
        c.beginPath();
        c.ellipse(8.2, -40 + bob, 4.1, 3.0, 0.15, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#825a48';
        c.beginPath();
        c.arc(6.8, -38.8 + bob, 0.9, 0, Math.PI * 2);
        c.arc(9.8, -38.8 + bob, 0.9, 0, Math.PI * 2);
        c.fill();
      }

      // 7. CÁNH TAY TRÁI KHỔNG LỒ PHÍA TRƯỚC (da đốm xanh tím + giáp khiên băng có lông + móng vuốt nâu vàng)
      // Bắp tay trước
      c.fillStyle = flash ? '#ffffff' : '#5897a6';
      c.beginPath();
      c.ellipse(17, -27 + bob, 7.6, 5.8, 0.65, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#202b40';
        c.beginPath();
        c.arc(16.5, -28.5 + bob, 2.2, 0, Math.PI * 2);
        c.arc(20, -25 + bob, 1.8, 0, Math.PI * 2);
        c.fill();
      }

      // Cổ lông trắng xám ở trên giáp cổ tay trái
      drawFurTufts(
        c,
        [
          [16, -24 + bob], [19, -31 + bob], [23, -25 + bob], [26, -30 + bob],
          [28, -22 + bob], [21, -18 + bob]
        ],
        flash ? '#ffffff' : '#dcded2',
        flash ? null : '#838b7e',
        flash ? null : '#474c45'
      );

      // Giáp cẳng tay da/đồng lớn hình khiên cong + tinh thể băng xanh sáng
      c.fillStyle = flash ? '#ffffff' : '#422c1d';
      c.strokeStyle = flash ? '#ffffff' : '#1c130d';
      c.lineWidth = 0.9;
      c.beginPath();
      c.ellipse(23.5, -19.5 + bob, 8.2, 6.2, 0.52, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      drawCrystalPlate(c, 24.5, -19.5 + bob, 4.6, 6.4, 0.52, false, flash);

      // Bàn tay trước to xòe rộng xanh tím & 3 móng nâu vàng sắc
      c.fillStyle = flash ? '#ffffff' : '#3a6285';
      c.beginPath();
      c.ellipse(27.5, -10.5 + bob, 5.2, 4.2, 0.25, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#a88449';
        c.beginPath();
        c.moveTo(23.5, -8.5 + bob); c.lineTo(20.5, -4 + bob); c.lineTo(25.5, -6.5 + bob);
        c.moveTo(28, -6.8 + bob); c.lineTo(28.5, -1.5 + bob); c.lineTo(31, -6.5 + bob);
        c.moveTo(31.5, -9.8 + bob); c.lineTo(35.8, -6.8 + bob); c.lineTo(32.8, -11.5 + bob);
        c.closePath();
        c.fill();
      }

      // 8. KHI VUNG ĐÒN ĐÁNH THƯỜNG: vẽ chùy Chân Băng đập ở lớp trước kèm vệt băng sáng
      if (swinging) {
        drawRightArm();
        c.save();
        c.translate(clubPivotX, clubPivotY);
        c.rotate(clubAng);

        const sa = clamp(sProg, 0, 1);
        c.save();
        c.strokeStyle = empowered
          ? `rgba(254, 240, 138, ${sa * 0.85})`
          : `rgba(125, 211, 252, ${sa * 0.82})`;
        c.shadowColor = empowered ? '#facc15' : '#38bdf8';
        c.shadowBlur = 16;
        c.lineWidth = 8.5 * sa;
        c.beginPath();
        c.arc(0, 0, 56, -0.78, 0.28);
        c.stroke();
        c.restore();

        drawIceClub(c, 0.98, empowered, true, flash, t);
        c.restore();
      }

      c.restore();
    },
    championRings: [
      {
        order: 150,
        draw(c, ch, opp, api) {
          if (opp && opp.subjugate && opp.subjugate.target === ch) {
            const t = performance.now() * 0.006;
            c.strokeStyle = 'rgba(56, 189, 248, 0.85)';
            c.lineWidth = 2.4;
            c.beginPath();
            c.arc(0, 4, 31, -t, -t + Math.PI * 1.4);
            c.stroke();
          }
        }
      }
    ],
    groundFx: [
      {
        order: 20,
        draw(ctx, api) {
          for (const d of api.state.frozenDomains) {
            ctx.save();
            const alpha = clamp(d.life / 0.8, 0, 1);
            const fg = ctx.createRadialGradient(d.x, d.y, 18, d.x, d.y, d.r);
            fg.addColorStop(0, `rgba(186, 230, 253, ${0.34 * alpha})`);
            fg.addColorStop(0.65, `rgba(56, 189, 248, ${0.24 * alpha})`);
            fg.addColorStop(1, `rgba(14, 116, 144, ${0.06 * alpha})`);
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.ellipse(d.x, d.y, d.r, d.r * 0.68, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(186, 230, 253, ${0.65 * alpha})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.restore();
          }
        }
      },
      {
        order: 220,
        draw(ctx, api) {
          for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
            if (ch && ch.alive && ch.subjugate && ch.subjugate.drainT > 0 && ch.subjugate.target.alive) {
              const t = ch.subjugate.target;
              ctx.save();
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.68)';
              ctx.lineWidth = 4;
              ctx.shadowColor = '#38bdf8';
              ctx.shadowBlur = 12;
              ctx.beginPath();
              ctx.moveTo(t.x, t.y - 22);
              ctx.quadraticCurveTo((t.x + ch.x) * 0.5, (t.y + ch.y) * 0.5 - 32 + Math.sin(performance.now() * 0.02) * 8, ch.x, ch.y - 24);
              ctx.stroke();
              ctx.shadowBlur = 0;
              ctx.restore();
            }
          }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const p of api.state.icePillars) renderList.push({ y: p.y + 4, draw: () => drawIcePillar(ctx, p) });
    },
    slashFx: {
      iceClub(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(56,189,248,${a})`, 7.5, 50);
        api.drawMeleeSlash(ctx, s, `rgba(224,242,254,${a * 0.92})`, 2.8, 45);
      },
      chomp(ctx, s, a, api) {
        const gap = 14 * a;
        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = `rgba(245, 235, 209, ${a})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(s.x - 22, s.y - 26 - gap); ctx.lineTo(s.x - 10, s.y - 12 - gap); ctx.lineTo(s.x, s.y - 24 - gap); ctx.lineTo(s.x + 10, s.y - 12 - gap); ctx.lineTo(s.x + 22, s.y - 26 - gap);
        ctx.stroke();
        ctx.strokeStyle = `rgba(56, 189, 248, ${a})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(s.x - 22, s.y - 6 + gap); ctx.lineTo(s.x - 10, s.y - 18 + gap); ctx.lineTo(s.x, s.y - 6 + gap); ctx.lineTo(s.x + 10, s.y - 18 + gap); ctx.lineTo(s.x + 22, s.y - 6 + gap);
        ctx.stroke();
        ctx.restore();
      }
    },
    minimap: [
      {
        stage: 'pre',
        draw(mc, mw, mh, W, H, is1v1, api) {
          for (const d of api.state.frozenDomains) {
            mc.fillStyle = 'rgba(56, 189, 248, 0.25)';
            mc.beginPath();
            mc.arc((d.x / W) * mw, (d.y / H) * mh, (d.r / W) * mw, 0, Math.PI * 2);
            mc.fill();
          }
        }
      },
      {
        stage: 'mid',
        draw(mc, mw, mh, W, H, is1v1, api) {
          for (const p of api.state.icePillars) {
            mc.fillStyle = '#e0f2fe';
            mc.beginPath();
            mc.arc((p.x / W) * mw, (p.y / H) * mh, 3.5, 0, Math.PI * 2);
            mc.fill();
          }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return (opp && opp.subjugate && opp.subjugate.target === ch) ? { priority: 120, text: 'BỊ HÚT GIÁP (-40%)', color: '#38bdf8' } : null;
    },
    sfx: {
      clubHit() { this.tone('triangle', 135, 48, 0.20, 0.28); this.whoosh(700, 160, 0.14, 0.24, 1.4); },
      chomp() { this.tone('sawtooth', 210, 68, 0.22, 0.26); this.whoosh(1400, 280, 0.16, 0.28, 1.9); },
      frozenDomain() { this.whoosh(2200, 750, 0.48, 0.26, 3.2); this.tone('sine', 880, 1320, 0.32, 0.13); },
      icePillar() { this.tone('sawtooth', 150, 50, 0.32, 0.28); this.whoosh(2800, 420, 0.28, 0.30, 2.2); this.tone('triangle', 1500, 620, 0.18, 0.15); },
      subjugate() { this.tone('sawtooth', 320, 110, 0.55, 0.22); this.tone('sine', 640, 280, 0.52, 0.16); this.whoosh(900, 2400, 0.50, 0.26, 2.6); }
    }
  });
})();