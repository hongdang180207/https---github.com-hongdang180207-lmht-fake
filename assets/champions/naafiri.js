(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Vẽ lưỡi dao Darkin cong vát cạnh (ánh kim tím than, viền thép bạc, gốc đỏ cam rực lửa)
  function drawDarkinBlade(c, x1, y1, tx, ty, wBase, cBody, cEdge, cGlow, curve) {
    const dx = tx - x1;
    const dy = ty - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const mx = x1 + dx * 0.42 + nx * curve;
    const my = y1 + dy * 0.42 + ny * curve;

    c.fillStyle = cBody;
    c.beginPath();
    c.moveTo(x1 + nx * wBase * 0.52, y1 + ny * wBase * 0.52);
    c.quadraticCurveTo(mx + nx * wBase * 0.68, my + ny * wBase * 0.68, tx, ty);
    c.quadraticCurveTo(mx - nx * wBase * 0.24, my - ny * wBase * 0.24, x1 - nx * wBase * 0.48, y1 - ny * wBase * 0.48);
    c.closePath();
    c.fill();

    if (cGlow) {
      const g = c.createLinearGradient(x1, y1, x1 + dx * 0.68, y1 + dy * 0.68);
      g.addColorStop(0, cGlow);
      g.addColorStop(1, 'rgba(255, 65, 25, 0)');
      c.fillStyle = g;
      c.fill();
    }

    if (cEdge) {
      c.strokeStyle = cEdge;
      c.lineWidth = Math.max(0.75, wBase * 0.14);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x1 + nx * wBase * 0.48, y1 + ny * wBase * 0.48);
      c.quadraticCurveTo(mx + nx * wBase * 0.64, my + ny * wBase * 0.64, tx, ty);
      c.stroke();
    }
  }

  function drawNaafiriHound(c, h) {
    c.save();
    c.translate(h.x, h.y);
    c.fillStyle = 'rgba(0,0,0,0.34)';
    c.beginPath();
    c.ellipse(0, 4, 12.5, 4.8, 0, 0, Math.PI * 2);
    c.fill();

    const flip = Math.cos(h.facing) < 0 ? -1 : 1;
    const stride = Math.sin(h.walkCycle) * 4.5;
    c.scale(flip, 1);

    // Đuôi mảnh đầu dao
    const wave = Math.sin(h.walkCycle * 1.1) * 2.2;
    c.strokeStyle = h.isTemp ? '#7c2d12' : '#2a1216';
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-9, -9);
    c.quadraticCurveTo(-16, -12 + wave * 0.5, -18, -7 + wave);
    c.stroke();

    // Chân sau & chân trước khuất (tối hơn)
    c.strokeStyle = '#1b1418';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-6, -6);
    c.lineTo(-9 - stride * 0.35, 3);
    c.moveTo(4, -6);
    c.lineTo(6 + stride * 0.3, 3);
    c.stroke();

    // Quạt dao găm sau cổ (bản nhỏ)
    const edgeCol = h.isTemp ? '#fdba74' : '#cbd5e1';
    const bodyCol = h.isTemp ? '#7c2d12' : '#351c27';
    const glowCol = h.isTemp ? 'rgba(251, 146, 60, 0.85)' : 'rgba(239, 68, 68, 0.72)';
    drawDarkinBlade(c, 3, -11, -9, -22, 4.8, bodyCol, edgeCol, glowCol, 1.5);
    drawDarkinBlade(c, 4, -10, -4, -18, 3.8, bodyCol, edgeCol, glowCol, 1.0);

    // Thân sói thon săn mồi (lưng xám than, bụng/ngực đỏ rực)
    c.fillStyle = h.isTemp ? '#4c180c' : '#261d24';
    c.beginPath();
    c.ellipse(-1, -8.5, 10.5, 4.8, -0.06, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = h.isTemp ? '#ea580c' : '#991b1f';
    c.beginPath();
    c.ellipse(3.5, -7.8, 5.2, 3.3, 0.12, 0, Math.PI * 2);
    c.fill();

    // Lõi lửa ở khớp vai
    const core = c.createRadialGradient(5, -9, 0.5, 5, -9, 5);
    core.addColorStop(0, h.isTemp ? 'rgba(253, 224, 71, 0.9)' : 'rgba(255, 110, 50, 0.9)');
    core.addColorStop(1, 'rgba(220, 38, 38, 0)');
    c.fillStyle = core;
    c.beginPath();
    c.arc(5, -9, 5, 0, Math.PI * 2);
    c.fill();

    // Chân gần (đùi đỏ thẫm chuyển móng đen)
    c.strokeStyle = h.isTemp ? '#c2410c' : '#7f1d1d';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-4, -6);
    c.lineTo(-5 + stride * 0.4, 3);
    c.moveTo(6, -6);
    c.lineTo(8 - stride * 0.4, 3);
    c.stroke();

    // Đầu sói mõm dài xám tro & mắt vàng rực
    c.fillStyle = '#332b30';
    c.beginPath();
    c.moveTo(5, -12.5);
    c.lineTo(15.5, -9.8);
    c.lineTo(13.2, -5.8);
    c.lineTo(5.2, -6.4);
    c.closePath();
    c.fill();
    c.fillStyle = h.isTemp ? '#d6c5ba' : '#aca4a8';
    c.beginPath();
    c.moveTo(5.8, -11.2);
    c.lineTo(14.8, -9.6);
    c.lineTo(12.2, -7.8);
    c.lineTo(6, -8.5);
    c.closePath();
    c.fill();
    // Vệt nanh trắng
    c.fillStyle = '#f5ebd1';
    c.beginPath();
    c.moveTo(9, -7.8);
    c.lineTo(13.2, -7.8);
    c.lineTo(12.5, -6.7);
    c.lineTo(9.2, -7.0);
    c.closePath();
    c.fill();
    // Mào đỏ & tai cong
    c.fillStyle = h.isTemp ? '#f97316' : '#dc2626';
    c.beginPath();
    c.moveTo(5.5, -11.8);
    c.lineTo(10.5, -11.2);
    c.lineTo(6.5, -14.2);
    c.closePath();
    c.fill();
    c.fillStyle = '#211b20';
    c.beginPath();
    c.moveTo(4.5, -11.6);
    c.lineTo(2.4, -16.2);
    c.lineTo(7.4, -12.4);
    c.closePath();
    c.fill();
    // Mắt vàng
    c.fillStyle = '#fde047';
    c.beginPath();
    c.ellipse(9.5, -10.2, 1.5, 0.9, -0.15, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  function drawNaafiriRing(ctx, s, a) {
    const rad = (s.r || 85) * (1.08 - a * 0.28);
    ctx.strokeStyle = s.type === 'naafiriR' ? `rgba(255, 42, 85, ${a})` : `rgba(239, 68, 68, ${a})`;
    ctx.fillStyle = `rgba(185, 28, 28, ${0.22 * a})`;
    ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 20; ctx.lineWidth = (s.type === 'naafiriR' ? 9 : 7) * a;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
  }

  window.registerChampion({
    id: 'naafiri',
    label: 'Naafiri',
    info: { role: 'Sát Thủ / Bầy Đàn', res: 'NĂNG LƯỢNG', hp: 960, ad: 64, arm: 31, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 86, adG: 3.7, asG: 0.028, armG: 3.5, mrG: 1.7 },
    skills: {
      P: { name: 'Lũ Săn Mồi (Nội tại)', meta: 'Triệu hồi tối đa 2–5 Sói Con (cấp 1/9/12/15) tự cắn mục tiêu', desc: 'Định kỳ sinh Sói Con đồng hành (tối đa 2/3/4/5 ở cấp 1/9/12/15). Sói Con lao theo đòn đánh thường hoặc Q của Naafiri để cắn mục tiêu; hạ gục tướng giảm 3s hồi triệu hồi.' },
      Q: { name: 'Dao Găm Darkin (Q)', meta: 'Hồi: 7.5s | 45 NL | Tầm: 430 px | 2 lần ném, Chảy Máu & Hồi máu', desc: 'Ném dao xuyên thấu gây ST vật lý và Chảy Máu trong 4s. Tái kích hoạt Q2 (trong 4s) rút cạn Chảy Máu gây ST cộng thêm theo % máu đã mất và hồi máu khi trúng tướng đang chảy máu!' },
      W: { name: 'Tiếng Gọi Bầy Đàn (W)', meta: 'Hồi: 16s | 60 NL | 1.0s Không thể chỉ định + 2 Sói Con & +20% SMCK', desc: 'Ẩn mình 1.0s (không thể bị chọn mục tiêu để né trụ/chiêu!), gọi thêm 2 Sói Con trong 5s, tăng +20% SMCK và +25% Tốc chạy giảm dần.' },
      E: { name: 'Mổ Xẻ (E)', meta: 'Hồi: 8.5s | 45 NL | Lướt 245 px + Xoáy 115 px & triệu hồi Sói Con', desc: 'Lướt nhanh qua tường Địa Chấn gây sát thương đường lướt rồi xoáy vòng 115 px khi đáp, đồng thời kéo toàn bộ Sói Con hồi đầy máu về cạnh bên.' },
      R: { name: 'Truy Đuổi (R)', meta: 'Hồi: 28s | 85 NL | Tầm: 490 px | Lao khóa địch & Reset khi hạ gục', desc: 'Tụ lực 0.45s rồi phóng lao tới mục tiêu cùng cả bầy sói gây ST vật lý lớn (tăng theo số Sói Con) + Làm Chậm 1.25s. Hạ gục tướng trong 7s mở khóa R2 miễn phí kèm Lá Chắn 3s!' }
    },
    portraitBg: '#381614',
    drawPortrait(c) {
      c.save();

      // 1. Nền hoàng hôn sa mạc Shurima (vàng bụi bên trái chuyển đỏ sẫm bên phải)
      const sky = c.createRadialGradient(14, 34, 6, 36, 46, 86);
      sky.addColorStop(0, '#f4e3bc');
      sky.addColorStop(0.28, '#d49d68');
      sky.addColorStop(0.58, '#7d3e2b');
      sky.addColorStop(0.84, '#361618');
      sky.addColorStop(1, '#1d0b0e');
      c.fillStyle = sky;
      c.fillRect(0, 0, 96, 96);

      // Bóng đồi cát & hẻm núi mờ phía xa
      c.fillStyle = 'rgba(92, 46, 32, 0.42)';
      c.beginPath();
      c.moveTo(0, 62);
      c.quadraticCurveTo(22, 42, 42, 54);
      c.quadraticCurveTo(56, 30, 82, 0);
      c.lineTo(96, 0);
      c.lineTo(96, 96);
      c.lineTo(0, 96);
      c.closePath();
      c.fill();

      // 2. Quạt đại đao Darkin bung phía sau cổ & trên lưng
      const backBladeGrad = c.createLinearGradient(16, 4, 72, 46);
      backBladeGrad.addColorStop(0, '#3a222b');
      backBladeGrad.addColorStop(0.55, '#5b2232');
      backBladeGrad.addColorStop(1, '#1e1218');
      drawDarkinBlade(c, 64, 42, 16, 3, 21, backBladeGrad, '#c7bfc4', 'rgba(255, 92, 45, 0.72)', 6);
      drawDarkinBlade(c, 62, 45, 19, 25, 15, '#4c1b29', '#b8adb2', 'rgba(255, 80, 36, 0.78)', 3.5);
      // Lưỡi đao ngực hướng chéo xuống bên dưới cổ họng
      drawDarkinBlade(c, 58, 49, 34, 76, 12, '#3d1c27', '#a89ca2', 'rgba(255, 70, 32, 0.65)', -2);
      drawDarkinBlade(c, 62, 50, 44, 82, 9, '#2b151c', '#8c8086', 'rgba(235, 50, 28, 0.6)', -1.5);

      // Hào quang lõi lửa cam đỏ rực ở khớp cổ / vai
      const coreGlow = c.createRadialGradient(63, 47, 3, 62, 49, 28);
      coreGlow.addColorStop(0, 'rgba(255, 175, 85, 0.92)');
      coreGlow.addColorStop(0.32, 'rgba(255, 62, 28, 0.76)');
      coreGlow.addColorStop(0.68, 'rgba(180, 22, 26, 0.35)');
      coreGlow.addColorStop(1, 'rgba(120, 12, 18, 0)');
      c.fillStyle = coreGlow;
      c.beginPath();
      c.arc(62, 48, 28, 0, Math.PI * 2);
      c.fill();

      // 3. Vai giáp thép đen & cơ bắp chân trước đỏ thẫm (phía phải khung hình)
      c.fillStyle = '#1b181d';
      c.beginPath();
      c.moveTo(64, 34);
      c.quadraticCurveTo(79, 28, 96, 36);
      c.lineTo(96, 96);
      c.lineTo(66, 96);
      c.quadraticCurveTo(60, 68, 64, 34);
      c.closePath();
      c.fill();

      // Mảng cơ thép sáng trên khớp vai
      const shGrad = c.createLinearGradient(68, 34, 92, 68);
      shGrad.addColorStop(0, '#5a5661');
      shGrad.addColorStop(0.45, '#2d2a33');
      shGrad.addColorStop(1, '#141217');
      c.fillStyle = shGrad;
      c.beginPath();
      c.ellipse(81, 49, 13, 16, -0.25, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255, 92, 45, 0.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(79, 49, 12, Math.PI * 0.68, Math.PI * 1.42);
      c.stroke();

      // Khe cơ đỏ thẫm ở ngực / mặt trong chân trước
      const legRed = c.createLinearGradient(56, 56, 84, 96);
      legRed.addColorStop(0, '#dc2f2f');
      legRed.addColorStop(0.55, '#8c171b');
      legRed.addColorStop(1, '#3b0b10');
      c.fillStyle = legRed;
      c.beginPath();
      c.moveTo(57, 64);
      c.quadraticCurveTo(68, 60, 79, 96);
      c.lineTo(54, 96);
      c.closePath();
      c.fill();

      // Lưỡi đao đại cản lớn bản chĩa dọc xuống trước khớp vai (đặc trưng nhất trong ảnh)
      const frontBlade = c.createLinearGradient(48, 42, 68, 86);
      frontBlade.addColorStop(0, '#6a2f43');
      frontBlade.addColorStop(0.45, '#3b1c28');
      frontBlade.addColorStop(1, '#140e12');
      drawDarkinBlade(c, 62, 40, 49, 88, 17, frontBlade, '#d2c9ce', 'rgba(255, 88, 38, 0.55)', 2.5);
      // Sống giữa lấp lánh tím than trên đại đao vai
      c.strokeStyle = 'rgba(182, 138, 160, 0.45)';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(60, 46);
      c.lineTo(52, 79);
      c.stroke();

      // 4. Cổ & Đầu sói Naafiri (mõm dài quay sang trái cười nanh sắc)
      // Cổ cơ đỏ sẫm
      const neckGrad = c.createLinearGradient(32, 36, 62, 52);
      neckGrad.addColorStop(0, '#6f171b');
      neckGrad.addColorStop(0.55, '#b82528');
      neckGrad.addColorStop(1, '#ff5130');
      c.fillStyle = neckGrad;
      c.beginPath();
      c.moveTo(36, 36);
      c.quadraticCurveTo(50, 34, 62, 40);
      c.lineTo(59, 54);
      c.quadraticCurveTo(46, 52, 35, 51);
      c.closePath();
      c.fill();

      // Hốc miệng tối & nướu đỏ bên trong hàm
      c.fillStyle = '#24090c';
      c.beginPath();
      c.moveTo(10, 47.5);
      c.quadraticCurveTo(25, 48, 43, 43.2);
      c.quadraticCurveTo(35, 52.8, 13.5, 54.5);
      c.closePath();
      c.fill();

      // Xương hàm dưới tối màu
      c.fillStyle = '#4e464a';
      c.beginPath();
      c.moveTo(12, 54.2);
      c.quadraticCurveTo(29, 53.5, 44.5, 44.2);
      c.lineTo(42.5, 48.2);
      c.quadraticCurveTo(29, 57.2, 13.5, 57.2);
      c.closePath();
      c.fill();
      c.strokeStyle = '#8b8186';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(12.5, 54.2);
      c.quadraticCurveTo(28.5, 53.2, 42.5, 44.2);
      c.stroke();

      // Hàng răng nanh nhọn trên & dưới
      c.fillStyle = '#f2e5c6';
      const upperTeeth = [
        [13.2, 47.8, 15.0, 53.4, 16.5, 48.2],
        [17.0, 48.2, 18.4, 51.4, 19.6, 48.1],
        [20.2, 47.8, 21.6, 52.8, 23.1, 47.6],
        [23.8, 47.4, 25.0, 50.8, 26.2, 47.1],
        [26.8, 46.9, 28.1, 51.8, 29.4, 46.5],
        [30.0, 46.2, 31.2, 50.0, 32.5, 45.8],
        [33.0, 45.5, 34.4, 49.0, 35.8, 44.8]
      ];
      for (const [x1, y1, x2, y2, x3, y3] of upperTeeth) {
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.lineTo(x3, y3);
        c.closePath();
        c.fill();
      }
      c.fillStyle = '#e0cfa8';
      const lowerTeeth = [
        [15.6, 54.0, 17.0, 49.8, 18.2, 53.9],
        [22.2, 53.4, 23.6, 49.1, 24.9, 53.0],
        [27.8, 52.0, 29.3, 48.6, 30.8, 51.3],
        [34.0, 49.5, 35.5, 46.8, 36.8, 48.4]
      ];
      for (const [x1, y1, x2, y2, x3, y3] of lowerTeeth) {
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.lineTo(x3, y3);
        c.closePath();
        c.fill();
      }

      // Mảng giáp mặt & mõm trên xám tro nhạt đặc trưng của Naafiri
      const snoutGrad = c.createLinearGradient(8, 37, 46, 47);
      snoutGrad.addColorStop(0, '#cfc7ca');
      snoutGrad.addColorStop(0.55, '#ada4a8');
      snoutGrad.addColorStop(1, '#7a7074');
      c.fillStyle = snoutGrad;
      c.beginPath();
      c.moveTo(8, 43.2);
      c.quadraticCurveTo(22, 38.2, 34.5, 34.5);
      c.quadraticCurveTo(44, 33.5, 47.5, 40.5);
      c.lineTo(44.5, 44.5);
      c.quadraticCurveTo(28, 48.2, 10, 47.6);
      c.closePath();
      c.fill();
      // Viền sáng sống mõm trên
      c.strokeStyle = '#efe9ec';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(10, 42.6);
      c.quadraticCurveTo(24, 38.4, 33, 36.4);
      c.stroke();

      // Chóp mũi xám đen
      c.fillStyle = '#2d2629';
      c.beginPath();
      c.moveTo(7.2, 43.6);
      c.quadraticCurveTo(9.5, 41.8, 12.2, 43.2);
      c.lineTo(10.2, 46.8);
      c.closePath();
      c.fill();

      // Dải mào đỏ rực chạy dọc sống mũi & bờm gai trên trán
      const crestGrad = c.createLinearGradient(12, 41, 46, 30);
      crestGrad.addColorStop(0, '#8d181b');
      crestGrad.addColorStop(0.5, '#d32929');
      crestGrad.addColorStop(1, '#7d131a');
      c.fillStyle = crestGrad;
      c.beginPath();
      c.moveTo(10.5, 42.2);
      c.quadraticCurveTo(24, 37.5, 30.5, 34.2);
      c.lineTo(31.8, 30.8);
      c.lineTo(34.2, 33.0);
      c.lineTo(36.2, 29.8);
      c.lineTo(38.0, 32.8);
      c.lineTo(41.2, 30.4);
      c.lineTo(42.5, 33.8);
      c.lineTo(47.2, 37.0);
      c.quadraticCurveTo(38, 38.8, 31.5, 38.4);
      c.quadraticCurveTo(23, 39.2, 11.8, 43.0);
      c.closePath();
      c.fill();

      // Hốc mắt sâu tối & đôi mắt vàng hổ phách phát sáng
      c.fillStyle = '#1c0a0c';
      c.beginPath();
      c.moveTo(27.5, 38.8);
      c.quadraticCurveTo(32.5, 35.4, 37.5, 37.4);
      c.quadraticCurveTo(33.2, 41.2, 27.5, 38.8);
      c.closePath();
      c.fill();
      c.shadowColor = '#f59e0b';
      c.shadowBlur = 6;
      c.fillStyle = '#fde047';
      c.beginPath();
      c.ellipse(32.4, 38.2, 3.2, 1.35, -0.22, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      // Sừng/gờ cong tối dưới má
      c.fillStyle = '#262024';
      c.beginPath();
      c.moveTo(35.8, 45.2);
      c.quadraticCurveTo(44, 42.5, 49.6, 36.2);
      c.quadraticCurveTo(47.2, 44.2, 39.2, 46.8);
      c.closePath();
      c.fill();
      c.strokeStyle = '#7c7379';
      c.lineWidth = 0.9;
      c.stroke();

      // Tai cong hình lưỡi liềm tối màu
      c.fillStyle = '#2a2228';
      c.beginPath();
      c.moveTo(45.5, 36.0);
      c.quadraticCurveTo(50.8, 29.0, 48.2, 21.5);
      c.quadraticCurveTo(55.8, 24.5, 53.8, 34.5);
      c.quadraticCurveTo(51.8, 38.5, 47.6, 39.0);
      c.closePath();
      c.fill();
      c.strokeStyle = '#999096';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(48.2, 21.5);
      c.quadraticCurveTo(55.4, 24.5, 53.5, 34.0);
      c.stroke();

      // Khuyên tai dây xích nhỏ & ống vàng đồng đặc trưng của Naafiri
      c.strokeStyle = '#d4a75c';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(49.8, 37.8);
      c.lineTo(52.4, 44.2);
      c.stroke();
      c.save();
      c.translate(52.4, 44.5);
      c.rotate(0.42);
      const goldGrad = c.createLinearGradient(0, -2, 0, 2);
      goldGrad.addColorStop(0, '#fae4a6');
      goldGrad.addColorStop(0.55, '#c48f3e');
      goldGrad.addColorStop(1, '#664218');
      c.fillStyle = goldGrad;
      c.beginPath();
      c.roundRect(-0.5, -1.8, 11.2, 3.6, 1.2);
      c.fill();
      c.strokeStyle = '#472d0e';
      c.lineWidth = 0.7;
      c.stroke();
      c.restore();

      // Vài tia tàn lửa bay trong không khí nóng
      c.fillStyle = 'rgba(255, 190, 100, 0.85)';
      c.beginPath();
      c.arc(22, 66, 1.2, 0, Math.PI * 2);
      c.arc(41, 69, 1.0, 0, Math.PI * 2);
      c.arc(76, 18, 1.3, 0, Math.PI * 2);
      c.arc(69, 78, 1.1, 0, Math.PI * 2);
      c.fill();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#3d0b14';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ef4444'; for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(24 + k * 9, 28 - Math.abs(k) * 4, 4.5, 0, Math.PI * 2); c.fill(); } c.strokeStyle = '#fca5a5'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(12, 16); c.lineTo(24, 10); c.lineTo(36, 16); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#3a0b12';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#ef4444'; c.strokeStyle = '#fca5a5'; c.lineWidth = 2; c.beginPath(); c.moveTo(10, 42); c.lineTo(24, 18); c.lineTo(44, 10); c.lineTo(30, 32); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(22, 46); c.lineTo(32, 28); c.lineTo(48, 22); c.lineTo(36, 40); c.closePath(); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#42120a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ef4444'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 17, 0.3, Math.PI * 1.7); c.stroke(); c.fillStyle = '#fca5a5'; c.beginPath(); c.moveTo(16, 36); c.lineTo(22, 18); c.lineTo(28, 30); c.lineTo(34, 18); c.lineTo(40, 36); c.closePath(); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#330b14';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ef4444'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 40); c.lineTo(38, 16); c.stroke(); c.strokeStyle = '#fca5a5'; c.lineWidth = 3; c.beginPath(); c.arc(38, 16, 10, -1.2, 1.4); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#470812';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ff2a55'; c.lineWidth = 3; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(28, 8); c.lineTo(28, 48); c.moveTo(8, 28); c.lineTo(48, 28); c.stroke(); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(28, 28, 6, 0, Math.PI * 2); c.fill();
      }
    },
    draw(c, ch, api) {
      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)';
      c.beginPath();
      c.ellipse(0, 6, 24 * shScale, 10 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.2;
      const stride = Math.sin(ch.walkCycle) * 7.2;
      const aaP = ch.aaAnim > 0 ? clamp(ch.aaAnim / 0.22, 0, 1) : 0;
      const lunge = aaP > 0 ? Math.sin(aaP * Math.PI) : 0;
      const flash = ch.hurtFlash > 0;
      const powered = ch.naafiriWTimer > 0 || ch.naafiriRDash;
      c.scale(flip * sc, sc);

      if (powered) {
        c.shadowColor = '#ff3b30';
        c.shadowBlur = 16;
      }

      // Đuôi roi đỏ đen kết thúc bằng lưỡi dao Darkin
      const wave = Math.sin(performance.now() * 0.013) * 4.2;
      c.strokeStyle = flash ? '#ffffff' : '#2a161c';
      c.lineWidth = 4.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-14, -18 + bob);
      c.quadraticCurveTo(-26, -24 + wave * 0.7, -33, -14 + wave);
      c.stroke();
      c.strokeStyle = flash ? '#ffffff' : '#dc2626';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-14, -18 + bob);
      c.quadraticCurveTo(-24, -22 + wave * 0.6, -29, -15 + wave);
      c.stroke();
      drawDarkinBlade(
        c, -30, -16 + wave * 0.85, -39, -9 + wave, 3.8,
        flash ? '#ffffff' : '#4a1d2a',
        flash ? null : '#cbd5e1',
        flash ? null : 'rgba(255, 70, 30, 0.75)',
        -1
      );

      // Cặp chân khuất (bên trong, màu tối)
      c.strokeStyle = flash ? '#ffffff' : '#1b151a';
      c.lineWidth = 4.4;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(-12, -14 + bob);
      c.lineTo(-17 - stride * 0.35, -5.5);
      c.lineTo(-14 - stride * 0.52, 2.5);
      c.moveTo(7, -14 + bob);
      c.lineTo(12 + stride * 0.3, -5.5);
      c.lineTo(14 + stride * 0.5, 2.5);
      c.stroke();

      // Quạt đại đao phía xa bung sau cổ & lưng (nổi bật giống splash art)
      const bladeFlare = lunge * 3.5;
      drawDarkinBlade(
        c, 7, -23 + bob, -18 - bladeFlare, -48 - bladeFlare * 0.6 + bob, 9.8,
        flash ? '#ffffff' : '#3a1c28',
        flash ? null : '#c8c0c5',
        flash ? null : 'rgba(255, 86, 38, 0.85)',
        3.2
      );
      drawDarkinBlade(
        c, 7, -21 + bob, -12 - bladeFlare * 0.6, -38 + bob, 7.6,
        flash ? '#ffffff' : '#4f1e2c',
        flash ? null : '#b5abb0',
        flash ? null : 'rgba(255, 72, 32, 0.82)',
        2.2
      );

      // Hào quang lõi lửa cam đỏ tỏa ở khớp vai nơi các lưỡi dao bung ra
      if (!flash) {
        const coreR = powered ? 21 : 15;
        const core = c.createRadialGradient(7, -20 + bob, 1.5, 6, -20 + bob, coreR);
        core.addColorStop(0, 'rgba(255, 190, 95, 0.92)');
        core.addColorStop(0.38, 'rgba(255, 62, 28, 0.72)');
        core.addColorStop(1, 'rgba(180, 20, 24, 0)');
        c.fillStyle = core;
        c.beginPath();
        c.arc(6, -20 + bob, coreR, 0, Math.PI * 2);
        c.fill();
      }

      // Thân sói Darkin: lưng & đùi sau thép xám than, ngực/bụng đỏ lửa
      if (flash) {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.ellipse(-1, -18.5 + bob, 18.5, 9.8, -0.09, 0, Math.PI * 2);
        c.fill();
      } else {
        const bodyGrad = c.createLinearGradient(-18, -26 + bob, 14, -10 + bob);
        bodyGrad.addColorStop(0, '#1f1c22');
        bodyGrad.addColorStop(0.45, '#35313a');
        bodyGrad.addColorStop(0.75, '#4b1c24');
        bodyGrad.addColorStop(1, '#c82825');
        c.fillStyle = bodyGrad;
        c.beginPath();
        c.moveTo(-17.5, -16.5 + bob);
        c.quadraticCurveTo(-12, -26.5 + bob, -1, -24 + bob);
        c.quadraticCurveTo(8, -28 + bob, 13, -21 + bob);
        c.quadraticCurveTo(15, -13 + bob, 8, -11.5 + bob);
        c.quadraticCurveTo(-1, -13.5 + bob, -10, -11.2 + bob);
        c.quadraticCurveTo(-17, -11.5 + bob, -17.5, -16.5 + bob);
        c.closePath();
        c.fill();

        // Highlight cơ thép trên lưng & mông
        c.strokeStyle = 'rgba(155, 148, 162, 0.45)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-15.5, -20 + bob);
        c.quadraticCurveTo(-8, -25.5 + bob, 1, -23.5 + bob);
        c.stroke();
      }

      // Chân sau gần (đùi giáp xám than chuyển cẳng chân đỏ thẫm & vuốt đen)
      c.strokeStyle = flash ? '#ffffff' : '#2a252d';
      c.lineWidth = 5.4;
      c.beginPath();
      c.moveTo(-11, -15 + bob);
      c.lineTo(-14.5 + stride * 0.25, -6.5);
      c.stroke();
      c.strokeStyle = flash ? '#ffffff' : '#7d1b20';
      c.lineWidth = 4.0;
      c.beginPath();
      c.moveTo(-14.5 + stride * 0.25, -6.5);
      c.lineTo(-11 + stride * 0.48, 2.5);
      c.stroke();
      c.fillStyle = flash ? '#ffffff' : '#181317';
      c.beginPath();
      c.ellipse(-9.5 + stride * 0.48, 3.2, 3.8, 2.2, 0, 0, Math.PI * 2);
      c.fill();

      // Chân trước gần (khớp vai cơ bắp đỏ thẫm rực chuyển cẳng chân tối & vuốt nhọn)
      c.strokeStyle = flash ? '#ffffff' : '#a61c22';
      c.lineWidth = 5.2;
      c.beginPath();
      c.moveTo(9, -18 + bob);
      c.lineTo(13.5 - stride * 0.25, -7);
      c.stroke();
      c.strokeStyle = flash ? '#ffffff' : '#3a1419';
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(13.5 - stride * 0.25, -7);
      c.lineTo(16.5 - stride * 0.42, 3.0);
      c.stroke();
      c.fillStyle = flash ? '#ffffff' : '#191418';
      c.beginPath();
      c.ellipse(18 - stride * 0.42, 3.5, 4.2, 2.3, 0, 0, Math.PI * 2);
      c.fill();

      // Cặp lưỡi dao Darkin gần (1 lưỡi vút cao ra sau, 1 đại đao chĩa dọc xuống trước vai như splash art)
      drawDarkinBlade(
        c, 7, -22 + bob, -13 - bladeFlare * 0.8, -42 - bladeFlare * 0.5 + bob, 8.2,
        flash ? '#ffffff' : '#512233',
        flash ? null : '#dfd8dc',
        flash ? null : 'rgba(255, 92, 42, 0.78)',
        2.5
      );
      drawDarkinBlade(
        c, 6, -21 + bob, 2 - bladeFlare * 0.3, -2.5, 7.8,
        flash ? '#ffffff' : '#3d1c29',
        flash ? null : '#cbc2c8',
        flash ? null : 'rgba(255, 78, 34, 0.65)',
        -1.5
      );

      // Cổ & Đầu sói Naafiri (mõm dài xám tro, nanh sắc, mào đỏ, khuyên tai vàng)
      const hx = 10 + lunge * 4.5;
      const hy = -22 + bob - lunge * 1.2;
      const jawDrop = lunge * 2.5;

      // Cổ đỏ rực nối từ vai tới đầu
      c.fillStyle = flash ? '#ffffff' : '#9c1d22';
      c.beginPath();
      c.moveTo(7, -25 + bob);
      c.lineTo(hx + 6, hy - 5.5);
      c.lineTo(hx + 4, hy + 4.5);
      c.lineTo(7, -15.5 + bob);
      c.closePath();
      c.fill();

      // Hàm dưới & nanh trong
      c.fillStyle = flash ? '#ffffff' : '#2a0b0e';
      c.beginPath();
      c.moveTo(hx + 4, hy - 1.5);
      c.lineTo(hx + 21, hy - 1.5 + jawDrop * 0.6);
      c.lineTo(hx + 19, hy + 2.2 + jawDrop);
      c.lineTo(hx + 5, hy + 3.2);
      c.closePath();
      c.fill();
      if (!flash) {
        c.fillStyle = '#4e464a';
        c.beginPath();
        c.moveTo(hx + 5, hy + 2.2);
        c.lineTo(hx + 20, hy + 1.0 + jawDrop);
        c.lineTo(hx + 18.8, hy + 3.2 + jawDrop);
        c.lineTo(hx + 5, hy + 3.8);
        c.closePath();
        c.fill();
        // Hàng răng nanh trắng sắc
        c.fillStyle = '#f5ebd1';
        c.beginPath();
        c.moveTo(hx + 9, hy - 1.6);
        c.lineTo(hx + 10.5, hy + 1.3);
        c.lineTo(hx + 12, hy - 1.5);
        c.lineTo(hx + 13.8, hy + 1.5);
        c.lineTo(hx + 15.6, hy - 1.4);
        c.lineTo(hx + 17.5, hy + 1.6);
        c.lineTo(hx + 19.2, hy - 1.4);
        c.closePath();
        c.fill();
      }

      // Mảng giáp mặt & mõm trên xám tro nhạt
      c.fillStyle = flash ? '#ffffff' : '#b8b0b3';
      c.beginPath();
      c.moveTo(hx + 2, hy - 7.5);
      c.lineTo(hx + 22, hy - 3.6);
      c.lineTo(hx + 21, hy - 1.0);
      c.lineTo(hx + 3, hy - 1.2);
      c.closePath();
      c.fill();
      if (!flash) {
        // Sống mũi sáng & chóp mũi đen
        c.strokeStyle = '#ece6e9';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(hx + 6, hy - 6.0);
        c.lineTo(hx + 20, hy - 3.5);
        c.stroke();
        c.fillStyle = '#262024';
        c.beginPath();
        c.moveTo(hx + 19.6, hy - 4.0);
        c.lineTo(hx + 22.8, hy - 3.0);
        c.lineTo(hx + 20.8, hy - 1.0);
        c.closePath();
        c.fill();

        // Dải mào đỏ rực & gai trán
        c.fillStyle = '#d32929';
        c.beginPath();
        c.moveTo(hx + 2.5, hy - 6.8);
        c.lineTo(hx + 5.0, hy - 10.2);
        c.lineTo(hx + 7.2, hy - 7.6);
        c.lineTo(hx + 9.2, hy - 9.8);
        c.lineTo(hx + 11.4, hy - 6.8);
        c.lineTo(hx + 20.0, hy - 4.2);
        c.lineTo(hx + 5.5, hy - 4.8);
        c.closePath();
        c.fill();

        // Mắt vàng hổ phách hẹp sắc
        c.fillStyle = '#1b090b';
        c.beginPath();
        c.ellipse(hx + 9.5, hy - 4.5, 3.0, 1.3, 0.22, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fde047';
        c.beginPath();
        c.ellipse(hx + 9.8, hy - 4.5, 1.9, 0.9, 0.22, 0, Math.PI * 2);
        c.fill();
      }

      // Tai cong hình lưỡi liềm tối màu
      c.fillStyle = flash ? '#ffffff' : '#2a2228';
      c.beginPath();
      c.moveTo(hx + 1.8, hy - 6.2);
      c.quadraticCurveTo(hx - 1.6, hy - 12.2, hx + 0.2, hy - 16.5);
      c.quadraticCurveTo(hx + 5.4, hy - 13.0, hx + 4.4, hy - 6.2);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#9b9298';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(hx + 0.2, hy - 16.5);
        c.quadraticCurveTo(hx + 5.2, hy - 12.8, hx + 4.2, hy - 6.6);
        c.stroke();

        // Khuyên tai dây xích & ống vàng đồng đặc trưng lắc nhẹ theo bước chạy
        const sway = Math.sin(ch.walkCycle) * 0.22;
        c.strokeStyle = '#d9ac5e';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(hx + 1.4, hy - 4.6);
        c.lineTo(hx + 0.4, hy - 1.0);
        c.stroke();
        c.save();
        c.translate(hx + 0.4, hy - 0.8);
        c.rotate(2.25 + sway);
        c.fillStyle = '#e5bd6c';
        c.fillRect(-0.6, -1.1, 5.8, 2.2);
        c.strokeStyle = '#6c471b';
        c.lineWidth = 0.6;
        c.strokeRect(-0.6, -1.1, 5.8, 2.2);
        c.restore();
      }

      c.shadowBlur = 0;
      c.restore();
    },
    championRings: [
      {
        order: 340,
        draw(c, ch, opp, api) {
        if (ch.naafiriBleed) {
          const t = performance.now() * 0.012;
          c.strokeStyle = 'rgba(239, 68, 68, 0.92)'; c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(0, 5, 30, 14, 0, t, t + Math.PI * 1.45); c.stroke();
          c.beginPath(); c.ellipse(0, 5, 34, 16, 0, t + Math.PI, t + Math.PI * 2.15); c.stroke();
        }
        }
      },
      {
        order: 360,
        draw(c, ch, opp, api) {
        if (ch.id === 'naafiri' && ch.naafiriWTimer > 0) {
          const pulse = 38 + Math.sin(performance.now() * 0.016) * 3;
          c.strokeStyle = 'rgba(239, 68, 68, 0.90)'; c.fillStyle = 'rgba(185, 28, 28, 0.14)'; c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(0, 4, pulse, pulse * 0.52, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.naafiriBleed && m.naafiriBleed.timer > 0) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(m.x, m.y - 31, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    },
    groundFx: [
      {
        order: 60,
        draw(ctx, api) {
        for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
          if (!ch || !ch.alive || !ch.naafiriRWindup) continue;
          const rw = ch.naafiriRWindup;
          if (!rw.target || !rw.target.alive) continue;
          const pct = clamp(rw.t / rw.dur, 0, 1);
          ctx.save();
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + pct * 0.45})`;
          ctx.lineWidth = 2.4 + pct * 2.0;
          ctx.setLineDash([8, 5]);
          ctx.beginPath(); ctx.moveTo(ch.x, ch.y - 16); ctx.lineTo(rw.target.x, rw.target.y - 14); ctx.stroke();
          ctx.setLineDash([]);
          const rLock = rw.target.r + 14 - pct * 6;
          ctx.strokeStyle = '#ff2a55'; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.arc(rw.target.x, rw.target.y - 14, rLock, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const h of api.state.naafiriHounds) renderList.push({ y: h.y, draw: () => drawNaafiriHound(ctx, h) });
    },
    projectiles: {
      naafiriQ(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isQ2 ? '#f87171' : '#ef4444'; ctx.shadowBlur = p.isQ2 ? 16 : 12;
        ctx.fillStyle = p.isQ2 ? '#fca5a5' : '#dc2626';
        ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-14, 0); ctx.lineTo(4, -5.5); ctx.lineTo(18, 0); ctx.lineTo(4, 5.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef2f2'; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(15, 0); ctx.lineTo(6, -2); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      naafiriQPop(ctx, s, a, api) {
        const sz = 20 + (1 - a) * 28;
        ctx.strokeStyle = `rgba(239, 68, 68, ${a})`; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 18; ctx.lineWidth = 6 * a;
        ctx.beginPath();
        ctx.moveTo(s.x - sz, s.y - sz * 0.7); ctx.lineTo(s.x + sz, s.y + sz * 0.7);
        ctx.moveTo(s.x + sz, s.y - sz * 0.7); ctx.lineTo(s.x - sz, s.y + sz * 0.7);
        ctx.stroke(); ctx.shadowBlur = 0;
      },
      naafiriW(ctx, s, a, api) {
        drawNaafiriRing(ctx, s, a);
      },
      naafiriE(ctx, s, a, api) {
        drawNaafiriRing(ctx, s, a);
      },
      naafiriR(ctx, s, a, api) {
        drawNaafiriRing(ctx, s, a);
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.naafiriWTimer > 0) return { priority: 350, text: `BẦY ĐÀN (${ch.naafiriWTimer.toFixed(1)}s)`, color: '#f87171' };
      if (ch.naafiriBleed) return { priority: 360, text: `CHẢY MÁU (${ch.naafiriBleed.timer.toFixed(1)}s)`, color: '#ef4444' };
      if (opp && opp.id === 'naafiri' && opp.naafiriRMarkWindow > 0) return { priority: 370, text: 'BỊ SĂN MỒI!', color: '#ff2a55' };
      return null;
    },
    sfx: {
      naafiriQ() { this.whoosh(2800, 740, 0.14, 0.18, 2.8); this.tone('sawtooth', 780, 320, 0.10, 0.14); },
      naafiriQPop() { this.tone('sawtooth', 520, 140, 0.24, 0.26); this.whoosh(2400, 340, 0.24, 0.24, 1.8); },
      naafiriW() { this.tone('sawtooth', 220, 580, 0.34, 0.24); this.whoosh(800, 2600, 0.30, 0.22, 2.2); },
      naafiriE() { this.whoosh(2500, 520, 0.18, 0.22, 2.4); this.tone('sawtooth', 620, 240, 0.14, 0.16); },
      naafiriR() { this.tone('sawtooth', 180, 620, 0.40, 0.28); this.whoosh(700, 2800, 0.36, 0.26, 2.0); },
      naafiriRHit() { this.tone('sawtooth', 360, 82, 0.32, 0.32); this.whoosh(2600, 260, 0.28, 0.28, 1.4); },
      naafiriBite() { this.tone('sawtooth', 620, 220, 0.07, 0.10); this.whoosh(1800, 720, 0.06, 0.08, 3.0); }
    }
  });
})();