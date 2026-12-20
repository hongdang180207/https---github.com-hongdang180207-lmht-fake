(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawShyRing(ctx, s, a) {
    const isLand = s.type === 'shyRLand';
    const rad = (s.radius || 110) * (1.06 - a * 0.24);
    ctx.save();
    ctx.shadowColor = isLand ? '#f59e0b' : '#dc2626';
    ctx.shadowBlur = isLand ? 24 : 18;
    ctx.fillStyle = isLand ? `rgba(234, 88, 12, ${0.30 * a})` : `rgba(190, 18, 60, ${0.22 * a})`;
    ctx.strokeStyle = isLand ? `rgba(254, 240, 138, ${a})` : `rgba(249, 115, 22, ${a})`;
    ctx.lineWidth = (isLand ? 11 : 7) * a;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (isLand) {
      ctx.strokeStyle = `rgba(220, 38, 38, ${0.85 * a})`;
      ctx.lineWidth = 4.5 * a;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, rad * 0.72, rad * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // Vẽ đuôi rồng phân đốt có gai lưng & đầu lưỡi liềm vàng (dùng cho cả dạng người và rồng)
  function drawDragonTail(c, pts, widthBase, isHurt, bladeScale) {
    const [x0, y0, cx1, cy1, x1, y1, cx2, cy2, x2, y2] = pts;
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';

    // Lưỡi liềm vàng ở chóp đuôi
    c.save();
    c.translate(x2, y2);
    c.rotate(Math.atan2(y2 - cy2, x2 - cx2));
    c.scale(bladeScale, bladeScale);
    c.fillStyle = isHurt ? '#ffffff' : '#cbb26a';
    c.strokeStyle = isHurt ? '#ffffff' : '#5e4f23';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-2, -2);
    c.quadraticCurveTo(10, -8, 13, 6);
    c.quadraticCurveTo(6, 1.5, -2, 3);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();

    // Thân đuôi chính đỏ thẫm
    c.strokeStyle = isHurt ? '#ffffff' : '#7c1831';
    c.lineWidth = widthBase;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(cx1, cy1, x1, y1);
    c.stroke();

    c.strokeStyle = isHurt ? '#ffffff' : '#9e1f3d';
    c.lineWidth = widthBase * 0.65;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo(cx2, cy2, x2, y2);
    c.stroke();

    // Gai sống lưng dọc đuôi
    if (!isHurt) {
      c.fillStyle = '#5c1125';
      const spineCount = bladeScale > 1 ? 6 : 4;
      for (let i = 1; i <= spineCount; i++) {
        const u = i / (spineCount + 1);
        const sx = u < 0.5
          ? (1 - u * 2) * (1 - u * 2) * x0 + 2 * (1 - u * 2) * (u * 2) * cx1 + (u * 2) * (u * 2) * x1
          : (1 - (u - 0.5) * 2) * (1 - (u - 0.5) * 2) * x1 + 2 * (1 - (u - 0.5) * 2) * ((u - 0.5) * 2) * cx2 + ((u - 0.5) * 2) * ((u - 0.5) * 2) * x2;
        const sy = u < 0.5
          ? (1 - u * 2) * (1 - u * 2) * y0 + 2 * (1 - u * 2) * (u * 2) * cy1 + (u * 2) * (u * 2) * y1
          : (1 - (u - 0.5) * 2) * (1 - (u - 0.5) * 2) * y1 + 2 * (1 - (u - 0.5) * 2) * ((u - 0.5) * 2) * cy2 + ((u - 0.5) * 2) * ((u - 0.5) * 2) * y2;
        const h = (1 - u * 0.45) * 5.2 * bladeScale;
        c.beginPath();
        c.moveTo(sx - 2.5, sy - 1);
        c.lineTo(sx - 3.5, sy - h);
        c.lineTo(sx + 2.2, sy - 1);
        c.closePath();
        c.fill();
      }
    }
    c.restore();
  }

  // Vẽ cánh rồng có màng lửa, xương cánh và gân cánh
  function drawDragonWing(c, ax, ay, ex, ey, wx, wy, tips, memDark, memMid, memEdge, isHurt) {
    c.save();
    // Màng cánh rồng chuyển từ đỏ sẫm sang rực lửa cam
    if (isHurt) {
      c.fillStyle = '#ffffff';
    } else {
      const wg = c.createLinearGradient(ax, ay, tips[0][0], tips[0][1]);
      wg.addColorStop(0, memDark);
      wg.addColorStop(0.55, memMid);
      wg.addColorStop(1, memEdge);
      c.fillStyle = wg;
    }
    c.strokeStyle = isHurt ? '#ffffff' : '#3a0b19';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(ex, ey);
    c.lineTo(wx, wy);
    c.lineTo(tips[0][0], tips[0][1]);
    for (let i = 1; i < tips.length; i++) {
      const mx = (tips[i - 1][0] + tips[i][0]) * 0.5 + 3.5;
      const my = (tips[i - 1][1] + tips[i][1]) * 0.5 - 4.5;
      c.quadraticCurveTo(mx, my, tips[i][0], tips[i][1]);
    }
    c.quadraticCurveTo((tips[tips.length - 1][0] + ax) * 0.5 + 2, (tips[tips.length - 1][1] + ay) * 0.5 - 2, ax, ay);
    c.closePath();
    c.fill();
    c.stroke();

    // Gân cánh tỏa ra từ khớp cổ tay cánh
    if (!isHurt) {
      c.strokeStyle = '#4a1020';
      c.lineWidth = 1.5;
      for (let i = 0; i < tips.length; i++) {
        c.beginPath();
        c.moveTo(wx, wy);
        c.lineTo(tips[i][0], tips[i][1]);
        c.stroke();
      }
      // Xương cánh dày viền xám than
      c.strokeStyle = '#73172e';
      c.lineWidth = 4.2;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(ex, ey);
      c.lineTo(wx, wy);
      c.stroke();
      c.strokeStyle = '#c4324c';
      c.lineWidth = 1.6;
      c.stroke();
      // Vuốt vàng - than ở đỉnh khớp cánh
      c.fillStyle = '#c9a646';
      c.strokeStyle = '#27262e';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(wx - 1.5, wy);
      c.lineTo(wx + 5.5, wy - 7.5);
      c.lineTo(wx + 3.5, wy + 1);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.restore();
  }

  // Ngoại hình Dạng Người theo đúng ảnh tham khảo
  function drawHumanForm(c, ch, t, bob, stride, isHurt) {
    const tailWave = Math.sin(t * 0.0055) * 3.5;

    // 1. Đuôi rồng đỏ thẫm có gai lưng & lưỡi liềm vàng sau lưng
    drawDragonTail(
      c,
      [-4, -17 + bob, -18, -14 + bob + tailWave * 0.3, -24, -4 + tailWave * 0.5, -28, 3 + tailWave, -34, -3 + tailWave],
      6.4,
      isHurt,
      0.72
    );

    // 2. Tóc vàng cam dày xõa dài sau gáy
    c.fillStyle = isHurt ? '#ffffff' : '#c96d28';
    c.beginPath();
    c.moveTo(-4, -41 + bob);
    c.quadraticCurveTo(-16, -34 + bob, -13, -22 + bob);
    c.lineTo(-2, -24 + bob);
    c.closePath();
    c.fill();

    // 3. Vai & tay sau (da tím nhạt, gai vai đen, băng cuốn đỏ đô)
    c.fillStyle = isHurt ? '#ffffff' : '#2e2b33';
    c.beginPath();
    c.moveTo(-8, -33 + bob);
    c.lineTo(-17, -40 + bob);
    c.lineTo(-14, -32 + bob);
    c.lineTo(-18, -31 + bob);
    c.lineTo(-9, -27 + bob);
    c.closePath();
    c.fill();

    c.save();
    c.translate(-8.5, -27 + bob);
    c.rotate(0.42 - stride * 0.04);
    c.fillStyle = isHurt ? '#ffffff' : '#b7a6c9';
    c.beginPath();
    c.roundRect(-2.8, -1, 5.6, 8, 2.5);
    c.fill();
    c.fillStyle = isHurt ? '#ffffff' : '#851d3a';
    c.beginPath();
    c.roundRect(-3, 5, 6, 8, 2);
    c.fill();
    if (!isHurt) {
      c.fillStyle = '#c9a646';
      c.fillRect(-2.8, 11.5, 5.6, 2.2);
      c.fillStyle = '#1f1c24';
      c.fillRect(-2.5, 13.5, 5, 2.2);
    }
    c.restore();

    // 4. Đôi chân (quần tím đen + giáp gối xếp vảy bạc vàng + cựa gót + chân vuốt)
    const drawHumanLeg = (lx, tilt, isFront) => {
      c.save();
      c.translate(lx, -1);
      c.rotate(tilt);
      // Ống quần tím đen
      c.fillStyle = isHurt ? '#ffffff' : (isFront ? '#3b1523' : '#290e18');
      c.beginPath();
      c.ellipse(0, -5, 4.7, 8.6, 0, 0, Math.PI * 2);
      c.fill();

      if (!isHurt) {
        // Cựa gót nhọn phía sau cổ chân
        c.fillStyle = '#701831';
        c.strokeStyle = '#64748b';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(-3.4, 2);
        c.lineTo(-8.2, -1.8);
        c.lineTo(-3.2, 4.2);
        c.closePath();
        c.fill();
        c.stroke();

        // Giáp gối vảy bạc - vàng xếp tầng đặc trưng
        c.fillStyle = '#8fa6b2';
        c.beginPath();
        c.moveTo(-4.3, -4.5); c.lineTo(0.8, -8.5); c.lineTo(4.7, -4.5); c.lineTo(0.6, 0.2);
        c.closePath();
        c.fill();
        c.fillStyle = '#d4af4f';
        c.beginPath();
        c.moveTo(-2.5, -5.2); c.lineTo(0.8, -9.8); c.lineTo(3.3, -5.2); c.lineTo(0.7, -2.5);
        c.closePath();
        c.fill();

        // Giáp ống chân bạc & bàn chân vuốt tím tối
        c.fillStyle = '#6b828e';
        c.fillRect(-3.6, 0.2, 7.2, 4.2);
        c.fillStyle = '#c9a646';
        c.fillRect(-1.4, 1.4, 2.8, 3.2);
        c.fillStyle = '#9987ad';
        c.beginPath();
        c.ellipse(1.5, 6.2, 4.4, 2.2, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#1e1c24';
        c.beginPath();
        c.moveTo(4.2, 5.2); c.lineTo(7.4, 6.8); c.lineTo(3.8, 7.2);
        c.closePath();
        c.fill();
      }
      c.restore();
    };
    drawHumanLeg(-4.8 - stride * 0.4, 0.14, false);
    drawHumanLeg(5.2 + stride * 0.4, -0.14, true);

    // 5. Vùng eo hở da tím nhạt có rãnh vảy mờ + đai lưng & giáp hông đỏ-bạc-vàng
    c.fillStyle = isHurt ? '#ffffff' : '#b2a1c4';
    c.beginPath();
    c.roundRect(-7.5, -24 + bob, 15, 11.5, 3);
    c.fill();
    if (!isHurt) {
      c.strokeStyle = 'rgba(110, 74, 130, 0.55)';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(0.5, -23 + bob); c.lineTo(0.5, -14 + bob);
      c.moveTo(-3.5, -19.5 + bob); c.lineTo(4.5, -19.5 + bob);
      c.stroke();
      c.fillStyle = 'rgba(249, 115, 22, 0.58)';
      c.fillRect(-1.5, -18.5 + bob, 1.4, 2.2);
      c.fillRect(2.2, -17.5 + bob, 1.2, 2.0);
    }

    // Đai lưng nâu đậm & khóa vàng
    c.fillStyle = isHurt ? '#ffffff' : '#3a2220';
    c.fillRect(-8.5, -16.5 + bob, 17, 3.8);
    if (!isHurt) {
      c.fillStyle = '#d4af4f';
      c.beginPath();
      c.moveTo(-2, -17 + bob); c.lineTo(4.5, -17 + bob); c.lineTo(3.5, -12 + bob); c.lineTo(-1, -12 + bob);
      c.closePath();
      c.fill();
    }

    // Giáp hông đỏ thẫm xếp vảy viền bạc - vàng
    c.fillStyle = isHurt ? '#ffffff' : '#9e1d3b';
    c.strokeStyle = isHurt ? '#ffffff' : '#94aeb8';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-9, -18 + bob);
    c.lineTo(-13.5, -10 + bob);
    c.lineTo(-5, -6.5 + bob);
    c.lineTo(-2.5, -15 + bob);
    c.closePath();
    c.fill();
    c.stroke();
    if (!isHurt) {
      c.strokeStyle = '#d4af4f';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-8.5, -16.5 + bob);
      c.lineTo(-11.5, -9.5 + bob);
      c.lineTo(-5.5, -7.5 + bob);
      c.stroke();
    }

    // 6. Khăn cổ đỏ đô & áo giáp ngực bạc xanh xám viền vàng
    c.fillStyle = isHurt ? '#ffffff' : '#7d182d';
    c.beginPath();
    c.ellipse(0, -32.5 + bob, 9.2, 4, 0, 0, Math.PI * 2);
    c.fill();

    const plateGrad = c.createLinearGradient(-9, -34 + bob, 10, -21 + bob);
    plateGrad.addColorStop(0, '#4f646e');
    plateGrad.addColorStop(0.55, '#9ab2bc');
    plateGrad.addColorStop(1, '#5d747e');
    c.fillStyle = isHurt ? '#ffffff' : plateGrad;
    c.strokeStyle = isHurt ? '#ffffff' : '#d4af4f';
    c.lineWidth = 1.7;
    c.beginPath();
    c.moveTo(-9.5, -31 + bob);
    c.quadraticCurveTo(0, -35.5 + bob, 10, -30.5 + bob);
    c.lineTo(8.5, -21.5 + bob);
    c.lineTo(0.8, -19.5 + bob);
    c.lineTo(-8, -22 + bob);
    c.closePath();
    c.fill();
    c.stroke();

    if (!isHurt) {
      // Mép V ngực & ngọc vàng giữa ức
      c.strokeStyle = '#9e1d3b';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-3.5, -33 + bob); c.lineTo(1.5, -26 + bob); c.lineTo(6.5, -32 + bob);
      c.stroke();
      c.fillStyle = '#e6c86e';
      c.beginPath();
      c.moveTo(1.5, -26 + bob); c.lineTo(4, -22.5 + bob); c.lineTo(1.5, -20 + bob); c.lineTo(-1, -22.5 + bob);
      c.closePath();
      c.fill();
    }

    // 7. Đầu: da tím nhạt, chỏm tóc vàng cam & cặp sừng kép đỏ thẫm đầu xám than
    c.fillStyle = isHurt ? '#ffffff' : '#c6b6d9';
    c.beginPath();
    c.ellipse(1.5, -40.5 + bob, 7.2, 7.8, 0, 0, Math.PI * 2);
    c.fill();

    if (!isHurt) {
      // Mắt vàng cam rực rỡ
      c.fillStyle = '#ff8c1a';
      c.shadowColor = '#fb923c';
      c.shadowBlur = 5;
      c.fillRect(0.8, -42 + bob, 2.7, 1.8);
      c.fillRect(4.9, -41.9 + bob, 2.5, 1.7);
      c.shadowBlur = 0;
      // Chỏm tóc vàng cam vuốt cao giữa hai sừng
      c.fillStyle = '#eab347';
      c.beginPath();
      c.moveTo(-3.5, -46 + bob);
      c.lineTo(0.8, -56.5 + bob);
      c.lineTo(5.8, -49 + bob);
      c.lineTo(4.2, -45 + bob);
      c.closePath();
      c.fill();
    }

    // Cặp sừng kép đỏ thẫm xòe ngang + chóp xám than
    c.fillStyle = isHurt ? '#ffffff' : '#a8223d';
    c.strokeStyle = isHurt ? '#ffffff' : '#3a0b19';
    c.lineWidth = 1.0;
    // Sừng sau lớn
    c.beginPath();
    c.moveTo(-1, -46 + bob);
    c.quadraticCurveTo(-13, -53 + bob, -18, -43 + bob);
    c.quadraticCurveTo(-12, -45 + bob, -4, -43 + bob);
    c.closePath();
    c.fill();
    c.stroke();
    // Sừng trên cong lên
    c.beginPath();
    c.moveTo(-1, -47 + bob);
    c.quadraticCurveTo(-7, -58 + bob, -13, -54 + bob);
    c.quadraticCurveTo(-6, -52 + bob, 0, -45 + bob);
    c.closePath();
    c.fill();
    // Sừng trước xòe phải & chóp V giữa trán
    c.beginPath();
    c.moveTo(2, -44.5 + bob);
    c.quadraticCurveTo(12, -52 + bob, 18, -45 + bob);
    c.quadraticCurveTo(10, -44 + bob, 4.5, -42.5 + bob);
    c.closePath();
    c.fill();
    c.stroke();
    if (!isHurt) {
      // Mép chữ V trên trán
      c.fillStyle = '#d13651';
      c.beginPath();
      c.moveTo(-3.5, -46.5 + bob); c.lineTo(2.5, -42.2 + bob); c.lineTo(7, -46.2 + bob); c.lineTo(2.5, -47.2 + bob);
      c.closePath();
      c.fill();
      // Chóp sừng xám than
      c.fillStyle = '#2d2e38';
      c.beginPath(); c.arc(-17.5, -43.2 + bob, 2.1, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(17.5, -45.2 + bob, 2.0, 0, Math.PI * 2); c.fill();
    }

    // 8. Cánh tay trước: băng cuốn đỏ đô + lưỡi thép cẳng tay + găng vuốt vàng/đen
    const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.25 * ch.aaSwingDir : 0;
    const qLit = ch.shyQCharges > 0;
    c.save();
    c.translate(8, -22 + bob);
    c.rotate(swing);
    if (qLit) {
      c.shadowColor = '#f59e0b';
      c.shadowBlur = 14;
    }
    // Băng đỏ bọc cẳng tay
    c.fillStyle = isHurt ? '#ffffff' : (qLit ? '#ea580c' : '#8a1b3b');
    c.beginPath();
    c.roundRect(-2, -4.5, 14, 9, 3.5);
    c.fill();
    // Lưỡi vây thép cẳng tay trên
    if (!isHurt) {
      c.fillStyle = qLit ? '#fde047' : '#708a94';
      c.beginPath();
      c.moveTo(-1, -4.5); c.lineTo(5, -9.2); c.lineTo(10, -4.2);
      c.closePath();
      c.fill();
      // Bọc khớp vàng & vuốt đen sắc
      c.fillStyle = qLit ? '#fef08a' : '#d4af4f';
      c.fillRect(10.5, -4.2, 3.6, 8.4);
      c.fillStyle = qLit ? '#fef9c3' : '#1e1c24';
      c.beginPath();
      c.moveTo(13.5, -4); c.lineTo(20.5, -2.5); c.lineTo(13.5, -0.5);
      c.moveTo(13.5, 0.2); c.lineTo(21, 1.5); c.lineTo(13.5, 2.8);
      c.moveTo(13.5, 2.8); c.lineTo(19, 5.2); c.lineTo(13.5, 4.5);
      c.fill();
    }
    c.shadowBlur = 0;
    c.restore();
  }

  // Ngoại hình Dạng Rồng (gần với in-game LoL Shyvana, đồng bộ bảng màu đỏ thẫm - xám than - vàng cổ - lửa cam)
  function drawDragonForm(c, ch, t, bob, stride, isHurt) {
    const flap = Math.sin(t * 0.011) * 7.5;
    const breath = Math.sin(t * 0.006) * 1.4;
    const tailWag = Math.sin(t * 0.0075) * 4.5;
    const qLit = ch.shyQCharges > 0;

    // 1. Cánh sau (giơ cao & tối màu hơn tạo chiều sâu 3D)
    drawDragonWing(
      c,
      -2, -25 + bob,
      -10, -35 - flap * 0.4,
      -16, -47 - flap * 0.5,
      [
        [-38, -36 - flap * 0.35],
        [-30, -24 - flap * 0.25],
        [-20, -21 - flap * 0.15]
      ],
      '#3a0d1b', '#6d162c', '#c2410c',
      isHurt
    );

    // 2. Chân sau xa & chân trước xa (đổ bóng tối)
    c.fillStyle = isHurt ? '#ffffff' : '#4f1224';
    c.beginPath();
    c.moveTo(-10, -15 + bob); c.lineTo(-14, -4 - stride * 0.3); c.lineTo(-5, 2); c.lineTo(-3, -11 + bob);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(6, -18 + bob); c.lineTo(13, -6 + stride * 0.3); c.lineTo(19, 1); c.lineTo(9, -11 + bob);
    c.closePath();
    c.fill();

    // 3. Đuôi rồng lớn phân đốt quét dài ra sau + gai lưng & lưỡi liềm vàng lớn
    drawDragonTail(
      c,
      [-14, -14 + bob, -28, -9 + tailWag * 0.4, -38, -14 + tailWag * 0.7, -46, -21 + tailWag, -52, -16 + tailWag],
      10.5,
      isHurt,
      1.15
    );

    // 4. Thân rồng gù săn mồi (tư thế nghiêng tới trước đầy uy lực)
    const bodyGrad = c.createLinearGradient(-16, -30 + bob, 14, -6 + bob);
    bodyGrad.addColorStop(0, '#5e1328');
    bodyGrad.addColorStop(0.55, '#9e1f3d');
    bodyGrad.addColorStop(1, '#c2410c');
    c.fillStyle = isHurt ? '#ffffff' : bodyGrad;
    c.strokeStyle = isHurt ? '#ffffff' : '#3a0b19';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-17, -14 + bob);
    c.quadraticCurveTo(-8, -32 + bob, 11, -28 + bob);
    c.quadraticCurveTo(18, -20 + bob, 12, -10 + bob);
    c.quadraticCurveTo(-2, -6 + bob, -17, -14 + bob);
    c.closePath();
    c.fill();
    c.stroke();

    if (!isHurt) {
      // Bụng lò lửa nóng sáng ánh cam - vàng dưới lồng ngực
      c.fillStyle = '#ea580c';
      c.shadowColor = '#f97316';
      c.shadowBlur = 9;
      c.beginPath();
      c.moveTo(-7, -10 + bob);
      c.quadraticCurveTo(4, -9 + bob, 12, -17 + bob);
      c.quadraticCurveTo(10, -23 + bob, 2, -19 + bob);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;

      // Vảy bụng xếp nếp vàng rực
      c.strokeStyle = '#fde047';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-2, -11 + bob); c.lineTo(1, -15 + bob);
      c.moveTo(3, -12 + bob); c.lineTo(6, -16.5 + bob);
      c.moveTo(7, -14 + bob); c.lineTo(10, -18.5 + bob);
      c.stroke();

      // Gai sống lưng vàng & đỏ dọc lưng rồng
      c.fillStyle = '#d4af4f';
      for (let i = 0; i < 4; i++) {
        const sx = -12 + i * 6.5;
        const sy = -21 - Math.sin((i / 3) * Math.PI) * 5 + bob;
        c.beginPath();
        c.moveTo(sx - 2.5, sy + 1);
        c.lineTo(sx - 5.5, sy - 6.5);
        c.lineTo(sx + 2, sy + 0.5);
        c.closePath();
        c.fill();
      }

      // Giáp vai/ngực bạc ánh xanh xám viền vàng (giữ nét nhận diện với dạng người!)
      c.fillStyle = '#758e99';
      c.strokeStyle = '#e6c86e';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(2, -28 + bob);
      c.lineTo(13, -27 + bob);
      c.lineTo(12, -19 + bob);
      c.lineTo(3, -21 + bob);
      c.closePath();
      c.fill();
      c.stroke();
    }

    // 5. Chân sau gần (đùi cơ bắp rồng + giáp gối bạc vàng + cựa gót + vuốt đen)
    c.save();
    c.translate(-11 - stride * 0.25, -14 + bob);
    c.fillStyle = isHurt ? '#ffffff' : '#851a36';
    c.beginPath();
    c.ellipse(-1, 3, 7.2, 8.6, 0.35, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = isHurt ? '#ffffff' : '#6b142c';
    c.beginPath();
    c.moveTo(-4, 7); c.lineTo(-9, 14); c.lineTo(-1, 16); c.lineTo(3, 8);
    c.closePath();
    c.fill();
    if (!isHurt) {
      // Giáp gối bạc - vàng
      c.fillStyle = '#92aab5';
      c.beginPath(); c.moveTo(-3, 5); c.lineTo(3, 3); c.lineTo(4, 9); c.lineTo(-2, 10); c.closePath(); c.fill();
      c.fillStyle = '#d4af4f';
      c.fillRect(-1, 3.5, 3, 4);
      // Cựa sau & 3 vuốt than trên bàn chân
      c.fillStyle = '#25242e';
      c.beginPath(); c.moveTo(-8, 12); c.lineTo(-13, 9); c.lineTo(-8, 15); c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(-1, 14); c.lineTo(5.5, 16.5); c.lineTo(-1, 16.8);
      c.moveTo(-3, 14.5); c.lineTo(3, 18); c.lineTo(-4, 17);
      c.fill();
    }
    c.restore();

    // 6. Cổ rồng vươn dài săn mồi có họng rực lửa
    c.fillStyle = isHurt ? '#ffffff' : '#8e1c3a';
    c.beginPath();
    c.moveTo(8, -26 + bob);
    c.quadraticCurveTo(17, -33 + bob + breath * 0.5, 22, -37 + bob + breath);
    c.lineTo(25, -28 + bob + breath);
    c.quadraticCurveTo(18, -21 + bob, 10, -16 + bob);
    c.closePath();
    c.fill();
    if (!isHurt) {
      // Khe cổ phát sáng lửa nóng (rực hơn khi W hoặc Q bật)
      c.strokeStyle = (qLit || ch.shyWTimer > 0) ? '#fef08a' : '#f97316';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(12, -19 + bob);
      c.quadraticCurveTo(18, -24 + bob, 22, -29 + bob + breath);
      c.stroke();
      // Gai cổ nhỏ
      c.fillStyle = '#d4af4f';
      c.beginPath();
      c.moveTo(11, -28 + bob); c.lineTo(9, -35 + bob); c.lineTo(14.5, -30 + bob);
      c.moveTo(15, -31 + bob); c.lineTo(14, -38 + bob); c.lineTo(19, -33 + bob);
      c.fill();
    }

    // 7. Đầu rồng góc cạnh hầm hố, hàm mở gầm rực lửa, răng nanh & sừng xòe đỏ thẫm
    c.save();
    c.translate(22, -34 + bob + breath);

    // Miệng lửa đỏ vàng bên trong hàm
    if (!isHurt) {
      c.fillStyle = '#f97316';
      c.shadowColor = '#ea580c';
      c.shadowBlur = 10;
      c.beginPath();
      c.moveTo(0, 1);
      c.lineTo(14, 3);
      c.lineTo(10, 9);
      c.lineTo(-1, 6);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;
    }

    // Hàm dưới & răng nanh
    c.fillStyle = isHurt ? '#ffffff' : '#6f162e';
    c.beginPath();
    c.moveTo(-2, 4); c.lineTo(12, 8); c.lineTo(10, 11.5); c.lineTo(-3, 7);
    c.closePath();
    c.fill();
    if (!isHurt) {
      c.fillStyle = '#fef3c7';
      c.beginPath();
      c.moveTo(7, 7); c.lineTo(8.5, 4.2); c.lineTo(10, 7.6);
      c.moveTo(3, 5.8); c.lineTo(4.2, 3.5); c.lineTo(5.6, 6.2);
      c.fill();
    }

    // Sọ & mõm trên rồng bọc thép xám than
    c.fillStyle = isHurt ? '#ffffff' : '#a6213c';
    c.strokeStyle = isHurt ? '#ffffff' : '#2e2f38';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-6, -4);
    c.lineTo(3, -6);
    c.lineTo(17, -1);
    c.lineTo(16, 4.2);
    c.lineTo(0, 3);
    c.lineTo(-6, 4);
    c.closePath();
    c.fill();
    c.stroke();

    if (!isHurt) {
      // Sống mũi bạc tối & răng nanh trên
      c.fillStyle = '#475569';
      c.beginPath(); c.moveTo(2, -5.5); c.lineTo(16.5, -1); c.lineTo(14, 1); c.lineTo(2, -2); c.closePath(); c.fill();
      c.fillStyle = '#fef3c7';
      c.beginPath();
      c.moveTo(11, 3.2); c.lineTo(12.2, 6.2); c.lineTo(13.5, 3.5);
      c.moveTo(5.5, 2.8); c.lineTo(6.6, 5.2); c.lineTo(7.8, 2.9);
      c.fill();

      // Mắt rồng rực vàng cam
      c.fillStyle = '#fef08a';
      c.shadowColor = '#f97316';
      c.shadowBlur = 9;
      c.beginPath();
      c.moveTo(0.5, -1.8); c.lineTo(6.2, -0.8); c.lineTo(4.5, 1.4); c.lineTo(0, 0.2);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;

      // Bờm vàng cam ngắn sau gáy rồng
      c.fillStyle = '#eab347';
      c.beginPath();
      c.moveTo(-2, -5); c.lineTo(-9, -12); c.lineTo(-5, -4);
      c.fill();
    }

    // Cặp sừng kép đỏ thẫm đầu xám than vuốt ngược oai vệ (đồng bộ với dạng người!)
    c.fillStyle = isHurt ? '#ffffff' : '#b3243f';
    c.beginPath();
    c.moveTo(-1, -4.5);
    c.quadraticCurveTo(-11, -15, -21, -14);
    c.quadraticCurveTo(-12, -8, -4, -1.5);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(-2, -1);
    c.quadraticCurveTo(-10, -7, -19, -5);
    c.quadraticCurveTo(-10, -2, -4, 3);
    c.closePath();
    c.fill();
    if (!isHurt) {
      c.fillStyle = '#262730';
      c.beginPath(); c.arc(-20.5, -13.6, 2.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(-18.5, -4.8, 1.8, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // 8. Cánh trước rộng uy nghi + màng cánh rực lửa
    drawDragonWing(
      c,
      -5, -22 + bob,
      -16, -32 + flap * 0.35,
      -24, -43 + flap * 0.5,
      [
        [-47, -28 + flap * 0.4],
        [-38, -16 + flap * 0.3],
        [-25, -15 + flap * 0.16],
        [-12, -17 + bob]
      ],
      '#4f1022', '#9e1f3d', '#f97316',
      isHurt
    );

    // 9. Tay/vuốt rồng trước vạm vỡ (bùng lửa vàng chói khi Q sẵn sàng)
    const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.25 * ch.aaSwingDir : 0;
    c.save();
    c.translate(8, -18 + bob);
    c.rotate(0.15 + swing);
    if (qLit) {
      c.shadowColor = '#fde047';
      c.shadowBlur = 16;
    } else {
      c.shadowColor = '#f97316';
      c.shadowBlur = 6;
    }
    c.fillStyle = isHurt ? '#ffffff' : (qLit ? '#ea580c' : '#8e1c3a');
    c.beginPath();
    c.roundRect(-3, -4, 15, 9.5, 4);
    c.fill();
    if (!isHurt) {
      // Giáp vây thép cẳng tay & vuốt dài rực lửa
      c.fillStyle = '#708a94';
      c.beginPath(); c.moveTo(-2, -4); c.lineTo(3, -9.5); c.lineTo(9, -3.5); c.closePath(); c.fill();
      c.fillStyle = qLit ? '#fef08a' : '#d4af4f';
      c.fillRect(10, -4, 4, 8.8);
      c.fillStyle = qLit ? '#fef9c3' : '#25242e';
      c.beginPath();
      c.moveTo(13, -4.5); c.lineTo(22.5, -3); c.lineTo(13, -1);
      c.moveTo(13, -0.5); c.lineTo(23.5, 1.5); c.lineTo(13, 3);
      c.moveTo(13, 2.5); c.lineTo(21, 6); c.lineTo(13, 5);
      c.fill();
    }
    c.shadowBlur = 0;
    c.restore();

    // 10. Hạt tàn lửa bay nhẹ quanh Dạng Rồng
    if (!isHurt) {
      for (let i = 0; i < 3; i++) {
        const phase = (t * 0.002 + i * 0.33) % 1;
        const ex = -16 + i * 16 + Math.sin(t * 0.005 + i) * 5;
        const ey = -4 - phase * 42;
        c.fillStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${1 - phase})` : `rgba(249, 115, 22, ${1 - phase})`;
        c.beginPath();
        c.arc(ex, ey, 2.1 * (1 - phase * 0.5), 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  window.registerChampion({
    id: 'shyvana',
    label: 'Shyvana',
    info: { role: 'Đấu Sĩ / Hóa Rồng', res: 'NỘ LONG', hp: 1050, ad: 64, arm: 37, as: 0.86, spells: ['flash', 'ignite'] },
    growth: { hpG: 94, adG: 3.6, asG: 0.028, armG: 4.0, mrG: 1.9 },
    skills: {
      P: { name: 'Giáp Vảy Rồng (Nội tại)', meta: 'Hạ tướng +3 Vảy, mỗi 3 lính +1 Vảy · Đánh thường +ST phép % máu', desc: 'Hạ gục tướng địch tăng +3 cộng dồn Vảy Rồng (mỗi 3 lính +1 Vảy), tăng vĩnh viễn +1.5 Giáp & +1.5 Kháng phép mỗi cộng dồn. Đòn đánh thường gây thêm ST phép theo máu tối đa mục tiêu.' },
      Q: { name: 'Tàn Hỏa Kích (Q)', meta: 'Hồi: 6.0s | 0 NL | 2 nhịp (3 ở Dạng Rồng) đánh lan & giảm hồi khi AA', desc: 'Mỗi đòn đánh thường giảm 1.25s hồi chiêu Q. Kích hoạt cường hóa 2 đòn đánh kế tiếp đánh lan ST vật lý + ST phép % máu (Dạng Rồng có thêm nhịp Q3 cắn đơn mục tiêu cực mạnh!).' },
      W: { name: 'Khiên Hỏa Ngục (W)', meta: 'Hồi: 11s | 0 NL | +Lá Chắn & +34% Tốc chạy, sau phát nổ AoE', desc: 'Bao bọc hỏa ngục 2.2s nhận Lá Chắn và +34% Tốc chạy trước khi phát nổ ST phép xung quanh (tái kích hoạt sau 0.8s để nổ sớm). Ở Dạng Rồng, vụ nổ trúng tướng địch hồi 8%–14% Máu tối đa!' },
      E: { name: 'Bộc Viêm (E)', meta: 'Hồi: 8.5s | 0 NL | Tầm: 440 px | Cầu lửa nổ AoE (Rồng xuyên thấu & rải lửa)', desc: 'Phóng cầu lửa nổ gây ST phép diện rộng và làm chậm 1.6s. Ở Dạng Rồng, cầu lửa bay xuyên mục tiêu và để lại vệt lửa thiêu đốt mặt đất trong 3.5s.' },
      R: { name: 'Hóa Rồng (R)', meta: 'Cần 100 Nộ Long | Lao xuyên địa hình Hoảng Sợ 1.15s & Cường hóa QWE', desc: 'Khi đủ 100 Nộ Long, bay không thể cản phá tới 360 px hất hoảng sợ kẻ địch 1.15s và hóa thành Long Thần: tăng kích thước, +42 tầm đánh, cộng Máu tối đa và nâng cấp toàn bộ chiêu Q/W/E tới khi cạn Nộ.' }
    },
    portraitBg: '#2c101b',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền tối tím đỏ + hào quang ấm sau lưng làm nổi giáp bạc & sừng đỏ
      const bg = c.createRadialGradient(48, 46, 6, 48, 52, 62);
      bg.addColorStop(0, '#5a1e30');
      bg.addColorStop(0.55, '#2b1322');
      bg.addColorStop(1, '#150b14');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Tóc vàng cam dày xõa sau hai bên mặt và cổ
      c.fillStyle = '#bd6828';
      c.beginPath();
      c.moveTo(27, 42);
      c.quadraticCurveTo(22, 60, 29, 76);
      c.lineTo(68, 74);
      c.quadraticCurveTo(73, 56, 68, 40);
      c.closePath();
      c.fill();
      c.strokeStyle = '#e5a345';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(31, 46); c.quadraticCurveTo(27, 58, 32, 69);
      c.moveTo(65, 45); c.quadraticCurveTo(68, 56, 63, 66);
      c.stroke();

      // Gai giáp vai đen nhọn góc cạnh hai bên
      c.fillStyle = '#2d2a33';
      c.strokeStyle = '#57525e';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(6, 96); c.lineTo(9, 64); c.lineTo(18, 73); c.lineTo(25, 68); c.lineTo(30, 96);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(90, 96); c.lineTo(86, 66); c.lineTo(76, 74); c.lineTo(68, 96);
      c.closePath();
      c.fill();
      c.stroke();

      // Cổ áo / khăn quấn đỏ đô
      c.fillStyle = '#7d182d';
      c.beginPath();
      c.moveTo(28, 74);
      c.quadraticCurveTo(48, 63, 68, 74);
      c.lineTo(74, 96);
      c.lineTo(22, 96);
      c.closePath();
      c.fill();

      // Giáp ngực bạc ánh xanh xám & viền vàng cổ chữ V
      const chest = c.createLinearGradient(28, 70, 68, 96);
      chest.addColorStop(0, '#4f646e');
      chest.addColorStop(0.45, '#a2bac4');
      chest.addColorStop(1, '#435660');
      c.fillStyle = chest;
      c.strokeStyle = '#d4af4f';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(24, 96);
      c.lineTo(31, 74);
      c.lineTo(48, 82);
      c.lineTo(65, 74);
      c.lineTo(72, 96);
      c.closePath();
      c.fill();
      c.stroke();
      // Viền đỏ & huy hiệu vàng giữa ức
      c.strokeStyle = '#9e1f3d';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(35, 72); c.lineTo(48, 85); c.lineTo(61, 72);
      c.stroke();
      c.fillStyle = '#f0d67a';
      c.beginPath();
      c.moveTo(48, 76); c.lineTo(52.5, 84); c.lineTo(48, 90); c.lineTo(43.5, 84);
      c.closePath();
      c.fill();

      // Cổ & hai tai nhọn da tím nhạt
      c.fillStyle = '#a997bd';
      c.fillRect(41, 58, 14, 15);
      c.fillStyle = '#735e8c';
      c.beginPath(); c.ellipse(48, 62, 7.5, 3.8, 0, 0, Math.PI * 2); c.fill();

      c.fillStyle = '#bdaad0';
      c.beginPath(); c.moveTo(34, 44); c.lineTo(24, 38); c.lineTo(35, 52); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(62, 44); c.lineTo(72, 38); c.lineTo(61, 52); c.closePath(); c.fill();

      // Khuôn mặt sắc sảo da tím oải hương nhạt
      const face = c.createRadialGradient(48, 49, 4, 48, 50, 18);
      face.addColorStop(0, '#dbd0ea');
      face.addColorStop(0.65, '#b2a0c7');
      face.addColorStop(1, '#796591');
      c.fillStyle = face;
      c.beginPath();
      c.moveTo(34, 35);
      c.quadraticCurveTo(33, 51, 41, 59);
      c.quadraticCurveTo(48, 64.5, 55, 59);
      c.quadraticCurveTo(63, 51, 62, 35);
      c.quadraticCurveTo(48, 29, 34, 35);
      c.closePath();
      c.fill();

      // Bóng mắt đỏ sẫm & lông mày giận dữ
      c.fillStyle = 'rgba(115, 22, 44, 0.50)';
      c.beginPath();
      c.ellipse(41.5, 48.5, 5.2, 3.2, 0.14, 0, Math.PI * 2);
      c.ellipse(54.5, 48.5, 5.2, 3.2, -0.14, 0, Math.PI * 2);
      c.fill();

      // Đôi mắt rồng phát sáng vàng cam
      c.fillStyle = '#ff8c1a';
      c.shadowColor = '#f97316';
      c.shadowBlur = 7;
      c.beginPath();
      c.ellipse(41.6, 48.6, 3.1, 1.7, 0.18, 0, Math.PI * 2);
      c.ellipse(54.4, 48.6, 3.1, 1.7, -0.18, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = '#fef08a';
      c.fillRect(41.0, 47.9, 1.4, 1.4);
      c.fillRect(53.8, 47.9, 1.4, 1.4);

      // Mũi mảnh & môi mím hồng tím
      c.strokeStyle = 'rgba(98, 76, 122, 0.65)';
      c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(48, 47); c.lineTo(48.8, 53.5); c.lineTo(47, 54.2); c.stroke();
      c.fillStyle = '#803a54';
      c.beginPath();
      c.ellipse(48, 58.2, 3.6, 1.4, 0, 0, Math.PI * 2);
      c.fill();

      // Chỏm tóc vàng cam vuốt cao giữa cặp sừng
      const tuft = c.createLinearGradient(48, 5, 48, 30);
      tuft.addColorStop(0, '#fff1b0');
      tuft.addColorStop(0.5, '#f0bf54');
      tuft.addColorStop(1, '#c96f2a');
      c.fillStyle = tuft;
      c.beginPath();
      c.moveTo(39, 31);
      c.quadraticCurveTo(37, 13, 47, 4);
      c.lineTo(52, 13);
      c.lineTo(57, 9);
      c.quadraticCurveTo(58, 22, 57, 30);
      c.closePath();
      c.fill();

      // Sừng trên cuộn cao đầu xám than
      c.fillStyle = '#8d1934';
      c.strokeStyle = '#3a0b19';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(37, 29);
      c.quadraticCurveTo(22, 14, 34, 7);
      c.quadraticCurveTo(39, 11, 31, 15);
      c.quadraticCurveTo(35, 21, 41, 27);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(59, 29);
      c.quadraticCurveTo(74, 14, 62, 7);
      c.quadraticCurveTo(57, 11, 65, 15);
      c.quadraticCurveTo(61, 21, 55, 27);
      c.closePath();
      c.fill();
      c.stroke();

      // Cặp sừng ngang khổng lồ đỏ thẫm xòe rộng tạo đỉnh V ngay giữa trán
      const hornGrad = c.createLinearGradient(4, 24, 92, 24);
      hornGrad.addColorStop(0, '#2a2b34');
      hornGrad.addColorStop(0.16, '#871832');
      hornGrad.addColorStop(0.5, '#d63e56');
      hornGrad.addColorStop(0.84, '#871832');
      hornGrad.addColorStop(1, '#2a2b34');
      c.fillStyle = hornGrad;
      c.strokeStyle = '#380917';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(48, 41);
      c.quadraticCurveTo(34, 29, 18, 33);
      c.quadraticCurveTo(6, 36, 4, 25);
      c.quadraticCurveTo(10, 21, 16, 26);
      c.quadraticCurveTo(26, 20, 42, 28);
      c.lineTo(48, 33);
      c.lineTo(54, 28);
      c.quadraticCurveTo(70, 20, 80, 26);
      c.quadraticCurveTo(86, 21, 92, 25);
      c.quadraticCurveTo(90, 36, 78, 33);
      c.quadraticCurveTo(62, 29, 48, 41);
      c.closePath();
      c.fill();
      c.stroke();

      // Đường gân nổi trên sừng
      c.strokeStyle = 'rgba(255, 179, 193, 0.35)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(48, 35); c.quadraticCurveTo(30, 25, 14, 28);
      c.moveTo(48, 35); c.quadraticCurveTo(66, 25, 82, 28);
      c.stroke();

      // Chóp sừng tối sắc cạnh hai bên
      c.fillStyle = '#252630';
      c.beginPath(); c.arc(6.5, 24.5, 2.8, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(89.5, 24.5, 2.8, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(34.5, 8.2, 2.3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(61.5, 8.2, 2.3, 0, Math.PI * 2); c.fill();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const s = Math.min(w, h) / 56;
      c.save();
      if (slot === 'P') {
        const bg = c.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#2a101c');
        bg.addColorStop(1, '#1b1d28');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.fillStyle = '#8fa6b2';
        c.strokeStyle = '#d4af4f';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(0, -18); c.lineTo(15, -4); c.lineTo(10, 14); c.lineTo(0, 20); c.lineTo(-10, 14); c.lineTo(-15, -4);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#9e1f3d';
        c.beginPath();
        c.moveTo(0, -11); c.lineTo(7, 2); c.lineTo(0, 12); c.lineTo(-7, 2);
        c.closePath();
        c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#330e19';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.shadowColor = '#f97316';
        c.shadowBlur = 10;
        c.strokeStyle = '#f97316';
        c.lineWidth = 4.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-16, 15); c.quadraticCurveTo(-4, -2, 6, -15);
        c.moveTo(-6, 17); c.quadraticCurveTo(6, -1, 16, -13);
        c.stroke();
        c.strokeStyle = '#fef08a';
        c.lineWidth = 1.8;
        c.stroke();
        c.shadowBlur = 0;
      } else if (slot === 'W') {
        c.fillStyle = '#2d0f18';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.fillStyle = 'rgba(220, 38, 38, 0.30)';
        c.strokeStyle = '#f97316';
        c.lineWidth = 3.5;
        c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.fill(); c.stroke();
        c.strokeStyle = '#fde047';
        c.lineWidth = 2.0;
        c.beginPath(); c.arc(0, 0, 11.5, 0.5, 4.6); c.stroke();
        c.fillStyle = '#fef08a';
        c.beginPath(); c.arc(0, 0, 5.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#2e0d15';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.shadowColor = '#f97316';
        c.shadowBlur = 11;
        c.fillStyle = '#dc2626';
        c.beginPath(); c.ellipse(-2, 0, 18, 11, -0.25, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#f97316';
        c.beginPath(); c.ellipse(2, 0, 13, 8, -0.25, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fef08a';
        c.beginPath(); c.arc(6, -1, 5.5, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.6);
        bg.addColorStop(0, '#7c1831');
        bg.addColorStop(1, '#1b0a12');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.fillStyle = '#d63e56';
        c.strokeStyle = '#fde047';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(0, 16);
        c.lineTo(-10, 4);
        c.lineTo(-20, 10);
        c.quadraticCurveTo(-18, -10, -4, -6);
        c.lineTo(0, -16);
        c.lineTo(4, -6);
        c.quadraticCurveTo(18, -10, 20, 10);
        c.lineTo(10, 4);
        c.closePath();
        c.fill();
        c.stroke();
      }
      c.restore();
    },
    getScale: ch => (ch.shyDragon ? 1.24 : 1.0),
    draw(c, ch, api) {
      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)';
      c.beginPath();
      c.ellipse(0, 6, (ch.shyDragon ? 30 : 19) * shScale, (ch.shyDragon ? 11.5 : 9) * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * (ch.shyDragon ? 1.8 : 2.2);
      const stride = Math.sin(ch.walkCycle) * 6.5;
      const t = performance.now();
      const isHurt = ch.hurtFlash > 0;
      c.scale(flip * sc, sc);

      if (ch.shyDragon) {
        drawDragonForm(c, ch, t, bob, stride, isHurt);
      } else {
        drawHumanForm(c, ch, t, bob, stride, isHurt);
      }
      c.restore();
    },
    championRings: [
      {
        order: 320,
        draw(c, ch, opp, api) {
          if (ch.id === 'shyvana' && ch.shyWTimer > 0) {
            const radW = ch.shyDragon ? 48 : 36;
            const t = performance.now() * 0.012;
            c.strokeStyle = ch.shyDragon ? 'rgba(249, 115, 22, 0.94)' : 'rgba(251, 146, 60, 0.88)';
            c.fillStyle = 'rgba(220, 38, 38, 0.16)';
            c.lineWidth = 3.0;
            c.beginPath();
            c.ellipse(0, 4, radW, radW * 0.52, 0, t, t + Math.PI * 1.75);
            c.fill();
            c.stroke();
            c.strokeStyle = 'rgba(254, 240, 138, 0.65)';
            c.lineWidth = 1.6;
            c.beginPath();
            c.ellipse(0, 4, radW - 5, (radW - 5) * 0.52, 0, -t * 1.2, -t * 1.2 + Math.PI * 1.2);
            c.stroke();
          }
        }
      }
    ],
    groundFx: [
      {
        order: 40,
        draw(ctx, api) {
          for (const sf of api.state.shyvanaFires) {
            const a = clamp(sf.life / 0.6, 0, 1);
            ctx.save();
            const sg = ctx.createRadialGradient(sf.x, sf.y, 10, sf.x, sf.y, sf.r);
            sg.addColorStop(0, `rgba(253, 224, 71, ${0.34 * a})`);
            sg.addColorStop(0.5, `rgba(249, 115, 22, ${0.28 * a})`);
            sg.addColorStop(0.82, `rgba(190, 18, 60, ${0.18 * a})`);
            sg.addColorStop(1, 'rgba(154, 52, 18, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.ellipse(sf.x, sf.y, sf.r, sf.r * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(251, 146, 60, ${0.55 * a})`;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    ],
    projectiles: {
      shyE(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = p.isDragon ? 22 : 15;
        ctx.fillStyle = p.isDragon ? '#e11d48' : '#c2410c';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.isDragon ? 19 : 13.5, p.isDragon ? 12.5 : 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.ellipse(2, 0, p.isDragon ? 13 : 9, p.isDragon ? 8.5 : 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(4, 0, p.isDragon ? 7.5 : 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      shyQ(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 14);
        ctx.strokeStyle = s.isBite ? `rgba(254, 240, 138, ${a})` : (s.isDragon ? `rgba(249, 115, 22, ${a})` : `rgba(244, 63, 94, ${a})`);
        ctx.lineWidth = s.isBite ? 9 * a : 6 * a;
        const rQ = s.isDragon ? 74 : 52;
        ctx.beginPath();
        ctx.arc(0, 0, rQ, s.angle - (s.isBite ? 0.55 : 1.0), s.angle + (s.isBite ? 0.55 : 1.0));
        ctx.stroke();
      },
      shyWBoom(ctx, s, a, api) {
        drawShyRing(ctx, s, a);
      },
      shyEBoom(ctx, s, a, api) {
        drawShyRing(ctx, s, a);
      },
      shyRLand(ctx, s, a, api) {
        drawShyRing(ctx, s, a);
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.shyWTimer > 0 ? { priority: 310, text: `KHIÊN HỎA (${ch.shyWTimer.toFixed(1)}s)`, color: '#fb923c' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: clamp(ch.shyFury / 100, 0, 1), color: ch.shyDragon ? '#f97316' : (ch.shyFury >= 100 ? '#fde047' : '#e11d48') };
    },
    sfx: {
      shyQ() { this.whoosh(2200, 420, 0.18, 0.24, 2.2); this.tone('sawtooth', 620, 180, 0.14, 0.18); },
      shyW() { this.tone('sawtooth', 220, 460, 0.28, 0.18); this.whoosh(800, 2100, 0.28, 0.22, 2.0); },
      shyWBoom() { this.tone('sawtooth', 340, 88, 0.28, 0.28); this.whoosh(2200, 240, 0.26, 0.28, 1.5); },
      shyE() { this.whoosh(2000, 480, 0.22, 0.22, 2.2); this.tone('sawtooth', 520, 210, 0.18, 0.18); },
      shyEHit() { this.tone('sawtooth', 320, 78, 0.28, 0.28); this.whoosh(2400, 220, 0.26, 0.26, 1.5); },
      shyR() { this.tone('sawtooth', 160, 52, 0.52, 0.34); this.tone('triangle', 420, 110, 0.44, 0.24); this.whoosh(650, 2800, 0.48, 0.32, 1.8); }
    }
  });
})();