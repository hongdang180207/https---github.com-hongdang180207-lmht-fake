(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'masteryi',
    label: 'Master Yi',
    info: { role: 'Đấu Sĩ / Sát Thủ', res: 'NĂNG LƯỢNG', hp: 990, ad: 66, arm: 33, as: 0.96, spells: ['flash', 'ignite'] },
    growth: { hpG: 88, adG: 3.8, asG: 0.032, armG: 3.5, mrG: 1.8 },
    skills: {
      P: { name: 'Chém Đôi', meta: 'Nội tại | Mỗi đòn thứ 4 chém 2 nhát liên tiếp', desc: 'Mỗi đòn đánh thứ 4 của Master Yi chém 2 lần liên tiếp (nhát thứ 2 gây 50% SMCK vật lý, đồng thời kích hoạt sát thương chuẩn của E và giảm thêm 1s hồi chiêu Q).' },
      Q: { name: 'Tuyệt Kỹ Alpha (Q)', meta: 'Hồi: 13s | 50 NL | Không thể chỉ định 0.65s (Né đạn Trụ & CC!)', desc: 'Trở nên không thể bị chỉ định trong 0.65s (xóa mục tiêu Trụ & né khống chế!), lướt chém 4 nhát vào mục tiêu (tầm 355) và tối đa 3 kẻ địch gần. Nếu cô lập, các nhát phụ đánh dồn vào cùng mục tiêu gây 25% ST mỗi nhát (tổng 1.75x ST!). Mỗi đòn đánh thường giảm 1s hồi chiêu Q!' },
      W: { name: 'Thiền (W)', meta: 'Hồi: 10s | 40 NL | Hồi máu, Giảm 60–85% ST & Tái tạo AA', desc: 'Tái tạo đòn đánh thường ngay lập tức và vận sức tới 3s: hồi máu mạnh (tăng đến +100% theo máu đã mất), giảm 85% sát thương trong 0.5s đầu (60% sau đó; 35% với Trụ), tạm dừng đếm ngược E/R và tích 1 điểm Chém Đôi mỗi giây!' },
      E: { name: 'Võ Thuật Wuju (E)', meta: 'Hồi: 12s | 0 NL | Sát thương chuẩn trong 5s', desc: 'Cường hóa thanh kiếm trong 5s: mọi đòn đánh thường (and nhát thứ 2 của Chém Đôi) gây thêm 24 (+3/cấp) + 25% SMCK thành Sát Thương Chuẩn (không áp dụng ST chuẩn lên Trụ).' },
      R: { name: 'Chiến Binh Sơn Cước (R)', meta: 'Hồi: 32s | 80 NL | +32% Tốc Chạy, +38% TĐĐ & Miễn Làm Chậm', desc: 'Nội tại: Hạ gục tướng địch giảm 70% thời gian hồi chiêu còn lại của Q, W, E. Kích hoạt (7s): Giải và miễn nhiễm Làm Chậm, nhận +32% Tốc Chạy và +38% Tốc Đánh; hạ gục tướng kéo dài thêm 4s!' }
    },
    portraitBg: '#09211a',
    drawPortrait(c) {
      c.save();
      c.beginPath(); c.rect(0, 0, 96, 96); c.clip();

      // Nền núi non sương mù xanh ngọc bích - Wuju (Classic Splash Art)
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#0c221b');
      bg.addColorStop(0.35, '#16382c');
      bg.addColorStop(0.7, '#244e3e');
      bg.addColorStop(1, '#0c1a16');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Bóng cổng đền / núi mờ phía xa
      c.fillStyle = 'rgba(10, 26, 21, 0.45)';
      c.beginPath();
      c.moveTo(56, 42); c.lineTo(76, 32); c.lineTo(92, 44); c.lineTo(92, 60); c.lineTo(52, 60);
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(28, 62, 50, 0.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(72, 44, 11, Math.PI, 0); c.stroke();

      // Vệt kiếm quang xanh lục - vàng óng hắt chéo từ trên xuống (Wuju slash aura)
      const bladeGlow = c.createLinearGradient(12, 0, 84, 52);
      bladeGlow.addColorStop(0, 'rgba(134, 239, 172, 0.45)');
      bladeGlow.addColorStop(0.4, 'rgba(253, 224, 71, 0.25)');
      bladeGlow.addColorStop(0.8, 'rgba(34, 197, 94, 0.05)');
      bladeGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = bladeGlow;
      c.beginPath();
      c.moveTo(0, 0); c.quadraticCurveTo(52, 6, 96, 38); c.lineTo(96, 22); c.quadraticCurveTo(46, -4, 0, 0);
      c.closePath(); c.fill();

      // Bím tóc dài đen thắt khuyên vàng bay về bên trái
      c.strokeStyle = '#141210'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(34, 48);
      c.quadraticCurveTo(14, 45, 6, 56);
      c.stroke();
      c.fillStyle = '#facc15';
      c.beginPath(); c.arc(22, 45, 2.5, 0, Math.PI * 2); c.arc(12, 51, 2.2, 0, Math.PI * 2); c.fill();

      // Thân, giáp ngực và vai nghiêng chéo động (leaning forward)
      // Áo choàng / vạt áo vàng viền vàng đậm
      c.fillStyle = '#1e1b4b'; // Lớp lót chàm tối
      c.beginPath(); c.moveTo(10, 96); c.lineTo(24, 76); c.lineTo(56, 84); c.lineTo(44, 96); c.closePath(); c.fill();

      // Vạt áo vàng & đai thắt lưng xanh chàm có huy hiệu vàng
      const tunicG = c.createLinearGradient(16, 70, 72, 96);
      tunicG.addColorStop(0, '#fef08a');
      tunicG.addColorStop(0.5, '#eab308');
      tunicG.addColorStop(1, '#92400e');
      c.fillStyle = tunicG;
      c.beginPath();
      c.moveTo(22, 74); c.lineTo(38, 64); c.lineTo(64, 70); c.lineTo(76, 96); c.lineTo(16, 96);
      c.closePath(); c.fill();

      // Đai thắt lưng chàm + huy hiệu vàng ở bụng
      c.fillStyle = '#1e1b4b';
      c.beginPath(); c.moveTo(32, 82); c.lineTo(62, 84); c.lineTo(58, 92); c.lineTo(30, 90); c.closePath(); c.fill();
      c.fillStyle = '#facc15';
      c.beginPath(); c.moveTo(42, 83); c.lineTo(48, 80); c.lineTo(54, 83); c.lineTo(48, 91); c.closePath(); c.fill();

      // Giáp vai bên phải (phía trước người) - kim loại bạc mạ vàng xếp tầng
      const pauldronG = c.createLinearGradient(54, 52, 92, 84);
      pauldronG.addColorStop(0, '#f8fafc');
      pauldronG.addColorStop(0.4, '#cbd5e1');
      pauldronG.addColorStop(0.7, '#64748b');
      pauldronG.addColorStop(1, '#334155');
      c.fillStyle = pauldronG;
      c.beginPath();
      c.moveTo(56, 62);
      c.lineTo(72, 54);
      c.lineTo(92, 62);
      c.lineTo(88, 82);
      c.lineTo(64, 78);
      c.closePath(); c.fill();
      c.strokeStyle = '#eab308'; c.lineWidth = 1.8; c.stroke();

      // Các lớp viền vàng nhọn trên giáp vai
      c.strokeStyle = '#fde047'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(60, 68); c.lineTo(74, 60); c.lineTo(84, 66); c.stroke();
      c.beginPath(); c.moveTo(64, 74); c.lineTo(74, 67); c.lineTo(82, 72); c.stroke();

      // Cổ áo trắng/kem và giáp cổ vàng
      c.fillStyle = '#f1f5f9';
      c.beginPath(); c.moveTo(42, 58); c.lineTo(54, 56); c.lineTo(52, 66); c.lineTo(38, 64); c.closePath(); c.fill();
      c.fillStyle = '#ca8a04';
      c.beginPath(); c.moveTo(38, 64); c.lineTo(54, 66); c.lineTo(50, 74); c.lineTo(35, 71); c.closePath(); c.fill();

      // Mặt: cằm & râu đen dưới mũ giáp
      c.fillStyle = '#9a6b4d';
      c.beginPath(); c.ellipse(45, 52, 9, 11, -0.15, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1c1917'; // Râu dê nhọn đặc trưng dưới cằm
      c.beginPath();
      c.moveTo(38, 52); c.lineTo(43, 62); c.lineTo(46, 62); c.lineTo(47, 51);
      c.closePath(); c.fill();

      // Mũ giáp kim loại bạc nhọn và sừng/vương miện vàng cong ngược ra sau
      const helmG = c.createLinearGradient(28, 20, 72, 60);
      helmG.addColorStop(0, '#f1f5f9');
      helmG.addColorStop(0.35, '#cbd5e1');
      helmG.addColorStop(0.7, '#475569');
      helmG.addColorStop(1, '#1e293b');
      c.fillStyle = helmG;
      c.beginPath();
      c.moveTo(28, 44);
      c.quadraticCurveTo(36, 18, 56, 16);
      c.lineTo(66, 14);
      c.lineTo(62, 32);
      c.lineTo(58, 48);
      c.lineTo(42, 54);
      c.closePath(); c.fill();
      c.strokeStyle = '#ca8a04'; c.lineWidth = 1.4; c.stroke();

      // Sừng/Crest vàng cong vút ra sau đầu
      const hornG = c.createLinearGradient(44, 10, 84, 38);
      hornG.addColorStop(0, '#fef08a');
      hornG.addColorStop(0.5, '#eab308');
      hornG.addColorStop(1, '#854d0e');
      c.fillStyle = hornG;
      c.beginPath();
      c.moveTo(58, 16);
      c.quadraticCurveTo(72, 8, 86, 16);
      c.lineTo(76, 26);
      c.quadraticCurveTo(68, 22, 60, 24);
      c.lineTo(62, 18);
      c.closePath(); c.fill();
      c.strokeStyle = '#b45309'; c.lineWidth = 1; c.stroke();

      // 7 Thấu kính quang học (Goggles) phát sáng rực rỡ xanh lục - vàng neon
      c.shadowColor = '#22c55e'; c.shadowBlur = 12;
      c.fillStyle = '#4ade80';
      // 7 thấu kính xếp thành cụm đặc trưng (3 trên, 3 giữa, 1 dưới)
      const g7 = [
        [39, 31, 3.2], [46, 29, 3.6], [53, 31, 3.2], // Hàng trên
        [37, 39, 2.9], [46, 38, 3.4], [55, 39, 2.9], // Hàng giữa
        [46, 46, 2.6]                                // Điểm dưới
      ];
      for (const [gx, gy, gr] of g7) {
        c.beginPath(); c.arc(gx, gy, gr, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#fef08a'; c.shadowColor = '#eab308'; c.shadowBlur = 6;
      for (const [gx, gy, gr] of g7) {
        c.beginPath(); c.arc(gx - 0.5, gy - 0.5, gr * 0.45, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#ffffff';
      for (const [gx, gy, gr] of g7) {
        c.beginPath(); c.arc(gx - 0.8, gy - 0.8, 0.7, 0, Math.PI * 2); c.fill();
      }
      c.shadowBlur = 0;

      // Kiếm Wuju vung chéo ở góc trên bên phải
      c.save();
      c.translate(72, 8);
      c.rotate(0.4);
      c.fillStyle = '#fde047';
      c.fillRect(-2, -1, 4, 16);
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.moveTo(-1, -1); c.lineTo(-2, -16); c.lineTo(2, -16); c.lineTo(1, -1); c.closePath(); c.fill();
      c.restore();

      // Viền bóng mờ vignette
      const vig = c.createRadialGradient(48, 48, 32, 48, 48, 66);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(6, 18, 14, 0.55)');
      c.fillStyle = vig;
      c.fillRect(0, 0, 96, 96);

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#143822';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#86efac'; c.lineWidth = 3; c.beginPath(); c.moveTo(9, 34); c.quadraticCurveTo(22, 18, 36, 10); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 40); c.quadraticCurveTo(28, 24, 40, 16); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#0b2c3d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(8, 44); c.lineTo(24, 14); c.lineTo(30, 34); c.lineTo(48, 12); c.stroke(); c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.beginPath(); c.moveTo(8, 44); c.lineTo(24, 14); c.lineTo(30, 34); c.lineTo(48, 12); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#0c361e';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#4ade80'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 17, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(28, 19, 5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#86efac'; c.beginPath(); c.moveTo(14, 38); c.quadraticCurveTo(28, 22, 42, 38); c.closePath(); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#3d2808';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 46); c.lineTo(46, 10); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(14, 42); c.lineTo(44, 12); c.stroke(); c.strokeStyle = '#f59e0b'; c.lineWidth = 2; c.beginPath(); c.arc(28, 28, 16, -0.5, 2.2); c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#362206';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 20); c.lineTo(32, 20); c.moveTo(12, 28); c.lineTo(44, 28); c.moveTo(8, 36); c.lineTo(34, 36); c.stroke(); c.fillStyle = '#4ade80'; c.beginPath(); c.moveTo(48, 28); c.lineTo(34, 16); c.lineTo(34, 40); c.closePath(); c.fill();
      }
    },
    draw(c, ch, api) {
      if (ch.untargetableTimer > 0 && ch.yiAlpha) return;
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 22 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();

      if (ch.yiHighlanderTimer > 0) {
        const t = performance.now() * 0.015;
        c.strokeStyle = 'rgba(253, 224, 71, 0.85)'; c.shadowColor = '#f59e0b'; c.shadowBlur = 14; c.lineWidth = 2.8;
        c.beginPath(); c.ellipse(0, 2, 34, 15, 0, t, t + Math.PI * 1.3); c.stroke();
        c.strokeStyle = 'rgba(134, 239, 172, 0.72)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, -14, 28, 12, 0, -t * 1.2, -t * 1.2 + Math.PI * 1.2); c.stroke();
        c.shadowBlur = 0;
      }

      if (ch.yiMeditate) {
        const pulse = 36 + Math.sin(performance.now() * 0.01) * 3;
        const mg = c.createRadialGradient(0, -18, 6, 0, -18, pulse);
        mg.addColorStop(0, 'rgba(74, 222, 128, 0.36)'); mg.addColorStop(0.7, 'rgba(253, 224, 71, 0.22)'); mg.addColorStop(1, 'rgba(74, 222, 128, 0)');
        c.fillStyle = mg; c.beginPath(); c.arc(0, -18, pulse, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(74, 222, 128, 0.9)'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(0, 3, 32, 14, 0, 0, Math.PI * 2); c.stroke();
      }

      const medFloat = ch.yiMeditate ? 8 + Math.sin(performance.now() * 0.008) * 3 : 0;
      c.translate(0, -ch.airborneZ - medFloat);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = ch.yiMeditate ? 0 : Math.sin(ch.walkCycle) * 2.4;
      const hurt = ch.hurtFlash > 0;
      c.scale(flip * sc, sc);

      const wave = Math.sin(performance.now() * (ch.yiHighlanderTimer > 0 ? 0.02 : 0.0095)) * 6;

      // 1) Áo vạt / Vạt áo choàng vàng bay phấp phới về phía sau
      c.fillStyle = hurt ? '#ffffff' : '#1e1b4b'; // Lớp lót chàm tối bên dưới
      c.beginPath();
      c.moveTo(-7, -32 + bob);
      c.quadraticCurveTo(-26, -26 + wave, -46, -15 + wave * 1.15);
      c.lineTo(-34, -7 + wave * 0.9);
      c.quadraticCurveTo(-20, -18, -6, -21 + bob);
      c.closePath(); c.fill();

      // Vạt áo ngoài vàng nghệ viền vàng đồng sáng
      const capeG = c.createLinearGradient(-36, -26, -6, -16);
      if (hurt) {
        capeG.addColorStop(0, '#ffffff'); capeG.addColorStop(1, '#fef3c7');
      } else {
        capeG.addColorStop(0, '#eab308');
        capeG.addColorStop(0.5, '#fde047');
        capeG.addColorStop(1, '#ca8a04');
      }
      c.fillStyle = capeG;
      c.beginPath();
      c.moveTo(-7, -31 + bob);
      c.quadraticCurveTo(-24, -25 + wave, -42, -12 + wave * 1.1);
      c.lineTo(-32, -6 + wave * 0.85);
      c.quadraticCurveTo(-18, -17, -6, -19 + bob);
      c.closePath(); c.fill();

      // Bím tóc dài đen thắt khuyên vàng đặc trưng bay phía sau
      c.strokeStyle = hurt ? '#ffffff' : '#141210'; c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-10, -42 + bob);
      c.quadraticCurveTo(-28, -38 + wave * 0.5, -36, -30 + wave * 0.8);
      c.stroke();
      if (!hurt) {
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(-22, -37 + wave * 0.4, 1.4, 0, Math.PI * 2);
        c.arc(-30, -33 + wave * 0.6, 1.3, 0, Math.PI * 2); c.fill();
      }

      // 2) Chân & ủng giáp kim loại bạc, bảo hộ gối vàng
      const stride = ch.yiMeditate ? 0 : Math.sin(ch.walkCycle) * 7.5;
      const legRearX = 6 + stride * 0.4;
      const legFrontX = -6 - stride * 0.4;

      // Chân sau
      c.fillStyle = hurt ? '#ffffff' : '#27272a';
      c.beginPath(); c.ellipse(legRearX, -4, 6.2, 10, -0.16, 0, Math.PI * 2); c.fill();
      c.fillStyle = hurt ? '#ffffff' : '#ca8a04';
      c.fillRect(legRearX - 3.5, 1, 7, 5);

      // Chân trước (bọc giáp bạc sắc nhọn, gối vàng)
      c.fillStyle = hurt ? '#ffffff' : '#451a03'; // Quần nâu sẫm
      c.beginPath(); c.ellipse(legFrontX, -4, 6.8, 10.5, 0.18, 0, Math.PI * 2); c.fill();
      // Ủng sắt bạc & bọc gối vàng nhọn
      c.fillStyle = hurt ? '#ffffff' : '#cbd5e1';
      c.beginPath();
      c.moveTo(legFrontX - 4, -4); c.lineTo(legFrontX + 5, -2);
      c.lineTo(legFrontX + 8, 4); c.lineTo(legFrontX + 5, 8);
      c.lineTo(legFrontX - 4, 8); c.closePath(); c.fill();
      c.fillStyle = hurt ? '#ffffff' : '#eab308';
      c.beginPath();
      c.moveTo(legFrontX - 5, -5); c.lineTo(legFrontX + 1, -10); c.lineTo(legFrontX + 4, -5);
      c.closePath(); c.fill();

      // 3) Thân, áo tunic vàng/trắng và thắt lưng chàm
      c.fillStyle = hurt ? '#ffffff' : '#1e1b4b'; // Lớp lót chàm
      c.beginPath(); c.roundRect(-13, -34 + bob, 26, 25, 6); c.fill();

      if (!hurt) {
        // Áo tunic trắng/kem ở giữa & giáp ngực vàng
        c.fillStyle = '#f8fafc';
        c.fillRect(-6, -33 + bob, 12, 12);
        // Vạt chéo vàng
        c.fillStyle = '#eab308';
        c.beginPath();
        c.moveTo(-11, -33 + bob); c.lineTo(11, -33 + bob);
        c.lineTo(7, -15 + bob); c.lineTo(-7, -15 + bob);
        c.closePath(); c.fill();
        c.fillStyle = '#fde047';
        c.beginPath();
        c.moveTo(-6, -33 + bob); c.lineTo(6, -33 + bob); c.lineTo(0, -22 + bob);
        c.closePath(); c.fill();
        // Thắt lưng xanh chàm và khóa vàng
        c.fillStyle = '#1e1b4b';
        c.fillRect(-12, -16 + bob, 24, 4.2);
        c.fillStyle = '#fde047';
        c.fillRect(-2.5, -16 + bob, 5, 4.2);
      }

      // 4) Giáp vai kim loại bạc–vàng xếp tầng (Tiered silver & gold pauldrons)
      const shoulderG = c.createLinearGradient(-16, -34, 4, -20);
      if (hurt) {
        shoulderG.addColorStop(0, '#ffffff'); shoulderG.addColorStop(1, '#fef3c7');
      } else {
        shoulderG.addColorStop(0, '#f8fafc');
        shoulderG.addColorStop(0.5, '#cbd5e1');
        shoulderG.addColorStop(1, '#64748b');
      }
      c.fillStyle = shoulderG;
      c.beginPath();
      c.moveTo(-15, -31 + bob);
      c.lineTo(-2, -35 + bob);
      c.lineTo(3, -24 + bob);
      c.lineTo(-12, -22 + bob);
      c.closePath(); c.fill();
      if (!hurt) {
        c.strokeStyle = '#eab308'; c.lineWidth = 1.3; c.stroke();
        c.beginPath(); c.moveTo(-13, -28 + bob); c.lineTo(-3, -31 + bob); c.stroke();
      }

      // Giáp vai phụ bên xa
      c.fillStyle = hurt ? '#ffffff' : '#b45309';
      c.beginPath(); c.ellipse(11, -29 + bob, 5.5, 4.5, 0.15, 0, Math.PI * 2); c.fill();

      // 5) Đầu & Mũ giáp bạc, sừng vàng cong ngược ra sau, 7 thấu kính quang học phát sáng
      c.fillStyle = hurt ? '#ffffff' : '#cbd5e1';
      c.beginPath(); c.ellipse(0.5, -41 + bob, 8.2, 9.2, 0, 0, Math.PI * 2); c.fill();
      if (!hurt) {
        c.fillStyle = '#334155';
        c.beginPath(); c.ellipse(0.5, -41 + bob, 8.0, 9.0, 0, 0, Math.PI * 2); c.fill();
        // Cằm râu tối dưới hàm
        c.fillStyle = '#141210';
        c.beginPath(); c.moveTo(-3, -35 + bob); c.lineTo(0, -32 + bob); c.lineTo(3, -35 + bob); c.closePath(); c.fill();
        // Sừng vàng cong ngược ra sau đỉnh đầu
        c.fillStyle = '#eab308';
        c.beginPath();
        c.moveTo(-3, -50 + bob); c.quadraticCurveTo(-15, -53 + bob, -18, -43 + bob);
        c.lineTo(-13, -45 + bob); c.quadraticCurveTo(-11, -49 + bob, -1, -47 + bob);
        c.closePath(); c.fill();
        c.strokeStyle = '#b45309'; c.lineWidth = 0.8; c.stroke();
      }

      // 7 Ống kính quang học (Goggles) xanh lục - vàng rực rỡ
      c.fillStyle = '#4ade80'; c.shadowColor = '#22c55e'; c.shadowBlur = 8;
      const lenses = [
        [-1, -44], [3, -44], [7, -42],   // Hàng trên
        [-2, -39], [3, -39], [7, -38],   // Hàng giữa
        [2, -35]                         // Điểm dưới
      ];
      for (const [lx, ly] of lenses) {
        c.beginPath(); c.arc(lx, ly + bob, 1.35, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#fef08a'; c.shadowBlur = 4;
      for (const [lx, ly] of lenses) {
        c.beginPath(); c.arc(lx - 0.4, ly + bob - 0.4, 0.65, 0, Math.PI * 2); c.fill();
      }
      c.shadowBlur = 0;

      // 6) Kiếm Wuju (Wuju Blade): Thép sáng, đốc kiếm vàng có khuyên trang trí, vệt kiếm quang
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.65 * ch.aaSwingDir : 0;
      const wujuOn = ch.yiWujuTimer > 0;
      const dblReady = ch.yiPStacks >= 3;

      c.save();
      c.translate(10, -21 + bob);
      c.rotate(ch.yiMeditate ? -1.45 : (-0.38 + swing));

      // Hiệu ứng phát sáng kiếm
      c.shadowColor = wujuOn ? '#fef08a' : (dblReady ? '#4ade80' : '#86efac');
      c.shadowBlur = wujuOn ? 18 : (dblReady ? 12 : 6);

      // Đốc kiếm & Chuôi kiếm vàng có khuyên rỗng
      c.fillStyle = hurt ? '#ffffff' : '#b45309';
      c.fillRect(-7, -2, 8, 4);
      c.fillStyle = hurt ? '#ffffff' : '#eab308';
      // Chuôi kiếm trang trí khuyên tròn
      c.beginPath(); c.arc(-5, 0, 3.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1e293b';
      c.beginPath(); c.arc(-5, 0, 1.3, 0, Math.PI * 2); c.fill();

      // Đốc kiếm chữ T mạ vàng
      c.fillStyle = hurt ? '#ffffff' : '#eab308';
      c.beginPath();
      c.moveTo(0, -6); c.lineTo(4, -5); c.lineTo(3, 5); c.lineTo(0, 6);
      c.closePath(); c.fill();

      // Lưỡi kiếm dài mảnh, hơi cong, sắc thép sáng
      c.strokeStyle = wujuOn ? '#fef08a' : (hurt ? '#ffffff' : '#cbd5e1');
      c.lineWidth = wujuOn ? 4.2 : 2.8; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(3, -0.2);
      c.quadraticCurveTo(28, -5.5, 54, -11.5);
      c.stroke();

      if (!hurt) {
        c.strokeStyle = '#f8fafc'; c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(4, -0.5);
        c.quadraticCurveTo(28, -5.8, 53, -11.8);
        c.stroke();

        // 2 Khuyên vàng tròn trang trí trên sống kiếm gần đốc
        c.fillStyle = '#fde047';
        c.beginPath(); c.arc(14, -2.6, 1.8, 0, Math.PI * 2); c.arc(24, -4.8, 1.8, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1e293b';
        c.beginPath(); c.arc(14, -2.6, 0.7, 0, Math.PI * 2); c.arc(24, -4.8, 0.7, 0, Math.PI * 2); c.fill();
      }

      c.shadowBlur = 0;
      c.restore();
      c.restore();
    },
    slashFx: {
      yiAlphaZip(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(126, 249, 255, ${a})`; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 18;
        ctx.lineWidth = 10 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
        ctx.strokeStyle = `rgba(254, 240, 138, ${a})`; ctx.lineWidth = 4 * a;
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.x2 - 22, s.y2 - 22); ctx.lineTo(s.x2 + 22, s.y2 + 22);
        ctx.moveTo(s.x2 + 22, s.y2 - 22); ctx.lineTo(s.x2 - 22, s.y2 + 22); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      yiSlash(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(254,240,138,${a})` : `rgba(134,239,172,${a})`, s.crit ? 6.5 : 4.5, 44);
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.yiMeditate) return { priority: 40, text: `THIỀN (${ch.yiMeditate.timer.toFixed(1)}s)`, color: '#4ade80' };
      if (ch.yiHighlanderTimer > 0) return { priority: 50, text: `CHIẾN BINH (${ch.yiHighlanderTimer.toFixed(1)}s)`, color: '#fde047' };
      if (ch.yiWujuTimer > 0) return { priority: 60, text: `VÕ THUẬT WUJU (${ch.yiWujuTimer.toFixed(1)}s)`, color: '#fef08a' };
      return null;
    },
    sfx: {
      yiAlpha() {
        this.whoosh(3600, 720, 0.16, 0.26, 3.6);
        this.tone('sine', 1640, 820, 0.12, 0.16);
        for (let i = 1; i < 4; i++) setTimeout(() => this.whoosh(3200, 900, 0.11, 0.18, 3.4), i * 135);
      },
      yiMeditate() { this.tone('sine', 440, 660, 0.45, 0.15); this.tone('triangle', 880, 880, 0.38, 0.08); },
      yiWuju() { this.tone('triangle', 920, 1980, 0.20, 0.18); this.whoosh(2400, 950, 0.20, 0.22, 3.0); },
      yiHighlander() { this.tone('sawtooth', 260, 720, 0.46, 0.20); this.tone('sine', 620, 1480, 0.42, 0.18); this.whoosh(650, 3100, 0.48, 0.30, 2.0); },
      yiDoubleStrike() { this.slash(false); setTimeout(() => this.slash(true), 85); }
    }
  });
})();