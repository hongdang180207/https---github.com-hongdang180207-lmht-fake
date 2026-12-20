(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'ezreal',
    label: 'Ezreal',
    info: { role: 'Xạ Thủ / Cấu Rỉa', res: 'NĂNG LƯỢNG', hp: 920, ad: 62, arm: 28, as: 0.82, spells: ['flash', 'heal'] },
    growth: { hpG: 80, adG: 3.5, asG: 0.028, armG: 3.2, mrG: 1.6 },
    skills: {
      P: { name: 'Pháp Lực Gia Tăng', meta: 'Nội tại | +10% Tốc đánh mỗi cộng dồn (tối đa +50%)', desc: 'Mỗi khi Ezreal dùng kỹ năng trúng kẻ địch (hoặc kích nổ W), hắn nhận +10% Tốc Độ Đánh trong 6s, cộng dồn tối đa 5 lần (+50% Tốc Độ Đánh).' },
      Q: { name: 'Phát Bắn Thần Bí (Q)', meta: 'Hồi: 3.6s | 28 NL | Giảm 1.2s hồi MỌI chiêu khi trúng', desc: 'Bắn tia năng lượng tầm xa (485 px) gây sát thương vật lý (tăng theo cấp + 120% SMCK) lên kẻ địch đầu tiên trúng phải (không xuyên lính). Trúng lính hoặc tướng lập tức giảm 1.2s hồi chiêu Q/W/E/R!' },
      W: { name: 'Tinh Hoa Tuôn Chảy (W)', meta: 'Hồi: 8.0s | 45 NL | Xuyên lính, gắn lên Tướng & TRỤ', desc: 'Bắn quả cầu ma thuật xuyên qua lính và bám vào tướng địch hoặc Trụ địch trong 4s. Đánh thường hoặc dùng kỹ năng trúng mục tiêu sẽ kích nổ gây sát thương phép (tăng theo cấp + 60% SMCK); kích nổ bằng kỹ năng hoàn trả +50 Năng Lượng!' },
      E: { name: 'Dịch Chuyển Cổ Học (E)', meta: 'Hồi: 13.5s | 70 NL | Dịch chuyển & Bắn tia ưu tiên W', desc: 'Dịch chuyển tức thời tới vị trí chuột (tầm 215 px, vượt được tường Đại Địa Chấn!) rồi bắn tia năng lượng tự tìm mục tiêu gần nhất (ưu tiên mục tiêu dính W) gây sát thương phép (tăng theo cấp + 50% SMCK).' },
      R: { name: 'Cung Ánh Sáng (R)', meta: 'Hồi: 30s | 80 NL | Xuyên toàn bản đồ', desc: 'Vận sức 0.55s rồi bắn làn sóng năng lượng khổng lồ xuyên toàn bản đồ gây sát thương phép lớn (tăng theo cấp + 100% SMCK) lên tướng địch (70% sát thương lên lính) và tích nhanh Nội tại.' }
    },
    portraitBg: '#2563eb',
    drawPortrait(c) {
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';

      // Nền trời xanh Piltover kèm mây trắng & tháp xa
      const bg = c.createLinearGradient(0, 0, 0, 96);
      bg.addColorStop(0, '#1e6fd9');
      bg.addColorStop(0.55, '#60a5fa');
      bg.addColorStop(1, '#bfdbfe');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      c.fillStyle = 'rgba(255, 255, 255, 0.55)';
      c.beginPath();
      c.arc(16, 22, 11, 0, Math.PI * 2);
      c.arc(28, 25, 8, 0, Math.PI * 2);
      c.arc(78, 20, 13, 0, Math.PI * 2);
      c.arc(66, 26, 9, 0, Math.PI * 2);
      c.arc(88, 30, 10, 0, Math.PI * 2);
      c.fill();

      // Bóng tháp Piltover mờ hai bên
      c.fillStyle = 'rgba(100, 116, 139, 0.35)';
      c.fillRect(4, 52, 14, 44);
      c.fillRect(79, 58, 13, 38);
      c.fillStyle = 'rgba(154, 52, 18, 0.38)';
      c.beginPath();
      c.moveTo(2, 52); c.lineTo(11, 38); c.lineTo(20, 52); c.closePath();
      c.fill();

      // Lớp lông cổ xanh đậm phía sau gáy
      c.fillStyle = '#0369a1';
      c.beginPath();
      c.moveTo(8, 70);
      c.lineTo(18, 60); c.lineTo(13, 56); c.lineTo(24, 55);
      c.lineTo(27, 49); c.lineTo(35, 53); c.lineTo(61, 53);
      c.lineTo(69, 49); c.lineTo(72, 55); c.lineTo(83, 56);
      c.lineTo(78, 60); c.lineTo(88, 70);
      c.lineTo(76, 82); c.lineTo(20, 82);
      c.closePath();
      c.fill();

      // Thân áo khoác da nâu lửng ở vai & ngực ngoài
      c.fillStyle = '#7c3f18';
      c.beginPath();
      c.moveTo(14, 96);
      c.quadraticCurveTo(15, 76, 30, 68);
      c.lineTo(66, 68);
      c.quadraticCurveTo(81, 76, 82, 96);
      c.closePath();
      c.fill();

      // Áo thun ôm màu trắng ngà / xám nhạt ở giữa
      c.fillStyle = '#e5e7eb';
      c.beginPath();
      c.moveTo(35, 68);
      c.lineTo(61, 68);
      c.lineTo(59, 96);
      c.lineTo(37, 96);
      c.closePath();
      c.fill();
      // Đổ bóng nếp áo thun
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.moveTo(37, 68); c.lineTo(42, 68); c.lineTo(41, 96); c.lineTo(37, 96); c.closePath();
      c.fill();

      // Ve áo khoác da nâu mở hai bên & đường chỉ khâu
      c.fillStyle = '#9a5122';
      c.beginPath();
      c.moveTo(30, 68); c.lineTo(39, 68); c.lineTo(37, 96); c.lineTo(22, 96); c.quadraticCurveTo(22, 78, 30, 68); c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(66, 68); c.lineTo(57, 68); c.lineTo(59, 96); c.lineTo(74, 96); c.quadraticCurveTo(74, 78, 66, 68); c.closePath();
      c.fill();
      c.strokeStyle = '#451a03';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(37.5, 72); c.lineTo(35.5, 96);
      c.moveTo(58.5, 72); c.lineTo(60.5, 96);
      c.stroke();

      // Dây chuyền da nâu & 2 mặt dây hình thoi nhỏ trước ngực
      c.strokeStyle = '#6b4226';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(41, 66);
      c.quadraticCurveTo(47, 79, 55, 66);
      c.moveTo(47.2, 74); c.lineTo(47.2, 86);
      c.stroke();
      c.fillStyle = '#5c3a21';
      c.beginPath();
      c.moveTo(47.2, 77); c.lineTo(49.4, 80); c.lineTo(47.2, 83); c.lineTo(45.0, 80); c.closePath();
      c.moveTo(47.2, 84); c.lineTo(49.0, 87); c.lineTo(47.2, 90); c.lineTo(45.4, 87); c.closePath();
      c.fill();

      // Cổ áo lông xù xanh dương / cyan tươi phủ ngang vai
      c.fillStyle = '#0284c7';
      c.beginPath();
      c.moveTo(11, 70);
      c.lineTo(20, 62); c.lineTo(15, 59); c.lineTo(26, 58); c.lineTo(24, 52); c.lineTo(35, 57);
      c.lineTo(37, 65); c.lineTo(29, 73); c.lineTo(21, 69); c.lineTo(18, 76); c.lineTo(11, 70);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(85, 70);
      c.lineTo(76, 62); c.lineTo(81, 59); c.lineTo(70, 58); c.lineTo(72, 52); c.lineTo(61, 57);
      c.lineTo(59, 65); c.lineTo(67, 73); c.lineTo(75, 69); c.lineTo(78, 76); c.lineTo(85, 70);
      c.closePath();
      c.fill();

      // Viền sáng xanh da trời trên ngọn lông
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(14, 67); c.lineTo(24, 62); c.lineTo(28, 56); c.lineTo(34, 63);
      c.moveTo(82, 67); c.lineTo(72, 62); c.lineTo(68, 56); c.lineTo(62, 63);
      c.stroke();

      // Cổ & bóng cằm
      c.fillStyle = '#e5b28f';
      c.beginPath();
      c.roundRect(40, 58, 16, 15, 4);
      c.fill();
      c.fillStyle = 'rgba(154, 91, 60, 0.28)';
      c.beginPath();
      c.ellipse(48, 63, 9, 4.5, 0, 0, Math.PI);
      c.fill();

      // Tóc vàng lớp sau ôm hai bên má
      c.fillStyle = '#b45309';
      c.beginPath();
      c.moveTo(27, 46);
      c.quadraticCurveTo(25, 31, 48, 22);
      c.quadraticCurveTo(71, 31, 69, 46);
      c.lineTo(63, 55);
      c.lineTo(33, 55);
      c.closePath();
      c.fill();

      // Khuôn mặt V-line
      c.fillStyle = '#f3c8a6';
      c.beginPath();
      c.moveTo(33, 41);
      c.quadraticCurveTo(33, 60, 48, 65.5);
      c.quadraticCurveTo(63, 60, 63, 41);
      c.quadraticCurveTo(63, 27, 48, 27);
      c.quadraticCurveTo(33, 27, 33, 41);
      c.closePath();
      c.fill();

      // Má hồng nhẹ & bóng sống mũi
      c.fillStyle = 'rgba(217, 119, 87, 0.22)';
      c.beginPath();
      c.ellipse(39, 53, 4.2, 2.3, 0, 0, Math.PI * 2);
      c.ellipse(57, 53, 4.2, 2.3, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#c68964';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(49, 48); c.lineTo(48, 53.5); c.lineTo(50.5, 54);
      c.stroke();

      // Dấu vẽ tam giác xanh nhạt dưới mắt trái (phía phải ảnh)
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.moveTo(57.2, 50.8); c.lineTo(60.5, 51.8); c.lineTo(58.0, 54.4); c.closePath();
      c.fill();

      // Đôi mắt xanh sắc sảo
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(41.2, 46.8, 3.8, 2.6, 0.08, 0, Math.PI * 2);
      c.ellipse(55.4, 46.8, 3.8, 2.6, -0.08, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#2563eb';
      c.beginPath();
      c.arc(41.6, 46.9, 2.1, 0, Math.PI * 2);
      c.arc(55.2, 46.9, 2.1, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.arc(41.6, 46.9, 1.05, 0, Math.PI * 2);
      c.arc(55.2, 46.9, 1.05, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(42.3, 46.1, 0.7, 0, Math.PI * 2);
      c.arc(55.9, 46.1, 0.7, 0, Math.PI * 2);
      c.fill();
      // Đường mi trên đậm
      c.strokeStyle = '#3b2416';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(37.2, 45.8); c.quadraticCurveTo(41.2, 43.2, 45.2, 45.6);
      c.moveTo(51.4, 45.6); c.quadraticCurveTo(55.4, 43.2, 59.4, 45.8);
      c.stroke();

      // Lông mày nâu vàng nhếch tự tin
      c.strokeStyle = '#92400e';
      c.lineWidth = 2.1;
      c.beginPath();
      c.moveTo(36.8, 41.2); c.quadraticCurveTo(41.2, 40.5, 45.2, 42.4);
      c.moveTo(51.4, 42.0); c.quadraticCurveTo(55.6, 39.2, 60.0, 40.6);
      c.stroke();

      // Nụ cười nhếch mép tự tin
      c.strokeStyle = '#9a5b3c';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(43.2, 58.6);
      c.quadraticCurveTo(49.5, 60.8, 54.4, 57.4);
      c.stroke();

      // Cặp kính goggle đồng ẩn trên đỉnh đầu (giống ảnh)
      c.fillStyle = '#78350f';
      c.strokeStyle = '#451a03';
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(38.5, 22.5, 6.2, 4.4, -0.25, 0, Math.PI * 2);
      c.ellipse(57.5, 22.5, 6.2, 4.4, 0.25, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#334155';
      c.beginPath();
      c.ellipse(38.5, 22.5, 3.8, 2.5, -0.25, 0, Math.PI * 2);
      c.ellipse(57.5, 22.5, 3.8, 2.5, 0.25, 0, Math.PI * 2);
      c.fill();

      // Tóc vàng rẽ mái mềm mượt đúng kiểu trong ảnh
      c.fillStyle = '#eab308';
      c.beginPath();
      c.moveTo(30, 46);
      c.quadraticCurveTo(21, 41, 29, 27);
      c.quadraticCurveTo(37, 17, 50, 19);
      c.quadraticCurveTo(66, 21, 69, 36);
      c.quadraticCurveTo(70, 47, 63, 50);
      c.quadraticCurveTo(64, 38, 55, 32);
      c.quadraticCurveTo(45, 35, 30, 46);
      c.closePath();
      c.fill();

      // Lọn mái vàng tươi rủ chéo qua trán trái
      c.fillStyle = '#facc15';
      c.beginPath();
      c.moveTo(50, 21);
      c.quadraticCurveTo(37, 25, 26, 46);
      c.quadraticCurveTo(35, 45, 41, 38);
      c.quadraticCurveTo(44, 41, 52, 30);
      c.closePath();
      c.fill();

      // Lọn tóc mái rẽ sang phải ôm gọn gò má
      c.beginPath();
      c.moveTo(50, 21);
      c.quadraticCurveTo(61, 27, 65, 48);
      c.quadraticCurveTo(60, 45, 56, 36);
      c.closePath();
      c.fill();

      // Điểm sáng vàng nhạt trên đỉnh tóc & đường gợn sợi tóc
      c.fillStyle = 'rgba(254, 240, 138, 0.72)';
      c.beginPath();
      c.ellipse(46, 24.5, 9.5, 3.2, -0.15, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#ca8a04';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(49, 22); c.quadraticCurveTo(40, 30, 34, 42);
      c.moveTo(52, 23); c.quadraticCurveTo(59, 31, 62, 43);
      c.stroke();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#0e2852';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(24, 24, 15, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(24, 9); c.lineTo(29, 24); c.lineTo(24, 39); c.lineTo(19, 24); c.closePath(); c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#0c2447';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#38bdf8'; c.beginPath(); c.moveTo(48, 8); c.lineTo(24, 24); c.lineTo(8, 48); c.lineTo(32, 32); c.closePath(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 42); c.lineTo(44, 12); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#1f2b12';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(28, 28, 8, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#0b2b4a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 3.5; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(10, 44); c.lineTo(36, 18); c.stroke(); c.setLineDash([]); c.fillStyle = '#fde047'; c.beginPath(); c.arc(38, 16, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(38, 16, 4.5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#332508';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 6; c.beginPath(); c.arc(20, 28, 22, -1.0, 1.0); c.stroke(); c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(12, 28, 16, -0.9, 0.9); c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 20 * shScale, 10 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.ezStacks > 0) {
        const t = performance.now() * 0.006;
        for (let s = 0; s < ch.ezStacks; s++) {
          const a = t + (s * Math.PI * 2) / ch.ezStacks;
          c.fillStyle = s % 2 === 0 ? '#7ef9ff' : '#fde047';
          c.beginPath(); c.arc(Math.cos(a) * 26, -16 + Math.sin(a) * 10, 3.0, 0, Math.PI * 2); c.fill();
        }
      }
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.2;
      const stride = Math.sin(ch.walkCycle) * 6.5;
      const furWave = Math.sin(performance.now() * 0.0085) * 1.3;
      const recoil = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.20) * Math.PI) * 7 : 0;
      const hurt = ch.hurtFlash > 0;

      const skin = hurt ? '#ffffff' : '#f2c7a4';
      const skinShade = hurt ? '#ffffff' : '#d59e78';
      const jacketMain = hurt ? '#ffffff' : '#964e21';
      const jacketDark = hurt ? '#ffffff' : '#633112';
      const shirtMain = hurt ? '#ffffff' : '#e5e7eb';
      const pantsMain = hurt ? '#ffffff' : '#264467';
      const pantsShade = hurt ? '#ffffff' : '#182c45';
      const bootMain = hurt ? '#ffffff' : '#3d2415';
      const bootSole = hurt ? '#ffffff' : '#1f120a';
      const furDeep = hurt ? '#ffffff' : '#0369a1';
      const furMid = hurt ? '#ffffff' : '#0ea5e9';
      const furLight = hurt ? '#ffffff' : '#38bdf8';

      c.scale(flip * sc, sc);
      c.lineCap = 'round';
      c.lineJoin = 'round';

      // Hàm vẽ chân quần ôm xanh đen + đệm gối cứng + bốt da nâu cổ lửng
      function drawLeg(hipX, kneeX, footX, footY, isFront) {
        const hipY = -13 + bob;
        const kneeY = -3.8 + bob * 0.35;
        const legColor = isFront ? pantsMain : pantsShade;

        // Ống quần ôm trên (đùi) & dưới (bắp chân)
        c.strokeStyle = legColor;
        c.lineWidth = isFront ? 7.2 : 6.6;
        c.beginPath();
        c.moveTo(hipX, hipY);
        c.lineTo(kneeX, kneeY);
        c.stroke();
        c.lineWidth = isFront ? 5.6 : 5.2;
        c.beginPath();
        c.moveTo(kneeX, kneeY);
        c.lineTo(footX, footY - 2.5);
        c.stroke();

        // Miếng đệm gối màu nâu than cứng
        if (!hurt) {
          c.fillStyle = '#292524';
          c.strokeStyle = '#57534e';
          c.lineWidth = 0.8;
          c.beginPath();
          c.ellipse(kneeX + 1.0, kneeY, 3.0, 3.6, 0.1, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }

        // Bốt da nâu cổ lửng & đế dày
        c.fillStyle = bootMain;
        c.beginPath();
        c.moveTo(footX - 3.0, footY - 4.8);
        c.lineTo(footX + 3.0, footY - 4.8);
        c.lineTo(footX + 3.2, footY - 0.5);
        c.lineTo(footX + 6.4, footY + 0.6);
        c.lineTo(footX + 6.2, footY + 2.4);
        c.lineTo(footX - 3.6, footY + 2.4);
        c.closePath();
        c.fill();

        if (!hurt) {
          c.fillStyle = bootSole;
          c.fillRect(footX - 3.6, footY + 1.3, 9.8, 1.3);
          c.strokeStyle = '#6b4226';
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(footX + 0.6, footY - 4.2); c.lineTo(footX + 2.6, footY - 1.2);
          c.stroke();
        }
      }

      // 1. Chân sau & Chân trước
      drawLeg(-3.6, -5.8 - stride * 0.45, -7.2 - stride * 0.65, 5.2, false);
      drawLeg(4.2, 6.2 + stride * 0.45, 7.6 + stride * 0.65, 6.0, true);

      // 2. Túi hông da nâu & dây đai quấn đùi sau
      if (!hurt) {
        c.fillStyle = '#4a3222';
        c.strokeStyle = '#291a10';
        c.lineWidth = 0.9;
        c.beginPath();
        c.roundRect(-12.2, -13.5 + bob, 4.6, 6.2, 1.4);
        c.fill();
        c.stroke();
        c.strokeStyle = '#292524';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-8.2, -8.5 + bob); c.lineTo(-1.8, -7.5 + bob);
        c.stroke();
      }

      // 3. Tay sau chống hông (áo khoác xắn tay + găng tay hở ngón tối màu)
      c.strokeStyle = jacketDark;
      c.lineWidth = 5.4;
      c.beginPath();
      c.moveTo(-8.2, -29 + bob);
      c.lineTo(-12.8, -22 + bob);
      c.stroke();
      // Viền xắn tay áo màu nâu sáng
      c.strokeStyle = hurt ? '#ffffff' : '#b86f38';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-14.2, -23.2 + bob); c.lineTo(-10.4, -20.8 + bob);
      c.stroke();
      // Cẳng tay da trần & găng hở ngón
      c.strokeStyle = skinShade;
      c.lineWidth = 3.8;
      c.beginPath();
      c.moveTo(-12.0, -21 + bob);
      c.lineTo(-9.0, -15.5 + bob);
      c.stroke();
      c.fillStyle = hurt ? '#ffffff' : '#27272a';
      c.beginPath();
      c.arc(-8.8, -15.2 + bob, 3.0, 0, Math.PI * 2);
      c.fill();

      // 4. Phần hông quần xanh & hệ thống đai lưng đôi đính đinh tán
      c.fillStyle = pantsMain;
      c.beginPath();
      c.roundRect(-8.4, -16 + bob, 16.8, 6.8, 2.5);
      c.fill();

      if (!hurt) {
        // Đai lưng ngang + khóa bạc
        c.fillStyle = '#292524';
        c.fillRect(-8.8, -15.8 + bob, 17.6, 3.0);
        c.fillStyle = '#94a3b8';
        c.fillRect(0.2, -16.1 + bob, 3.8, 3.6);
        c.fillStyle = '#292524';
        c.fillRect(1.2, -15.1 + bob, 1.8, 1.6);

        // Đai lưng chéo đính đinh tán ngang hông
        c.strokeStyle = '#292524';
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(-8.6, -12.6 + bob);
        c.lineTo(8.8, -9.8 + bob);
        c.stroke();
        c.fillStyle = '#cbd5e1';
        for (const dx of [-5.8, -2.0, 1.8, 5.6]) {
          const dy = -12.2 + (dx + 5.8) * 0.16 + bob;
          c.beginPath();
          c.arc(dx, dy, 0.75, 0, Math.PI * 2);
          c.fill();
        }
      }

      // 5. Thân áo thun trắng ngà + dây chuyền + áo khoác da nâu dáng lửng
      c.fillStyle = shirtMain;
      c.beginPath();
      c.moveTo(-8.0, -31.5 + bob);
      c.lineTo(8.2, -31.5 + bob);
      c.lineTo(7.4, -15.2 + bob);
      c.lineTo(-7.2, -15.2 + bob);
      c.closePath();
      c.fill();

      if (!hurt) {
        // Dây chuyền da nâu mặt hình thoi trước ngực
        c.strokeStyle = '#6b4226';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-2.5, -31 + bob);
        c.lineTo(1.2, -25.5 + bob);
        c.lineTo(4.6, -31 + bob);
        c.moveTo(1.2, -26 + bob); c.lineTo(1.2, -20.8 + bob);
        c.stroke();
        c.fillStyle = '#5c3a21';
        c.beginPath();
        c.arc(1.2, -22.2 + bob, 1.2, 0, Math.PI * 2);
        c.fill();
      }

      // Vạt áo khoác da nâu lửng mở hai bên (lộ phần eo áo thun trắng)
      c.fillStyle = jacketMain;
      c.beginPath();
      c.moveTo(-9.6, -31 + bob);
      c.lineTo(-2.8, -31 + bob);
      c.lineTo(-3.4, -19.2 + bob);
      c.lineTo(-9.0, -19.8 + bob);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(9.8, -31 + bob);
      c.lineTo(4.0, -31 + bob);
      c.lineTo(4.8, -19.2 + bob);
      c.lineTo(9.6, -19.8 + bob);
      c.closePath();
      c.fill();

      if (!hurt) {
        c.strokeStyle = '#451a03';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(-3.0, -30 + bob); c.lineTo(-3.4, -19.4 + bob);
        c.moveTo(4.2, -30 + bob); c.lineTo(4.8, -19.4 + bob);
        c.stroke();
      }

      // 6. Cổ áo lông xù xanh dương / cyan rộng phủ ngang vai
      c.fillStyle = furDeep;
      c.beginPath();
      c.moveTo(-16.5, -28 + bob + furWave * 0.4);
      c.lineTo(-13.0, -34 + bob);
      c.lineTo(-14.5, -36 + bob);
      c.lineTo(-7.5, -36.5 + bob);
      c.lineTo(8.5, -36.5 + bob);
      c.lineTo(14.5, -36 + bob);
      c.lineTo(13.2, -33.5 + bob);
      c.lineTo(17.0, -28.5 + bob - furWave * 0.3);
      c.lineTo(9.5, -27.5 + bob);
      c.lineTo(-9.5, -27.5 + bob);
      c.closePath();
      c.fill();

      c.fillStyle = furMid;
      c.beginPath();
      c.moveTo(-15.5, -27.2 + bob + furWave * 0.4);
      c.lineTo(-11.0, -32.2 + bob);
      c.lineTo(-5.0, -33.0 + bob);
      c.lineTo(-2.5, -28.0 + bob);
      c.lineTo(-8.5, -26.5 + bob);
      c.lineTo(-11.8, -24.5 + bob);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(15.8, -27.2 + bob - furWave * 0.3);
      c.lineTo(11.4, -32.2 + bob);
      c.lineTo(5.8, -33.0 + bob);
      c.lineTo(3.5, -28.0 + bob);
      c.lineTo(9.0, -26.5 + bob);
      c.lineTo(12.2, -24.5 + bob);
      c.closePath();
      c.fill();

      if (!hurt) {
        c.strokeStyle = furLight;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-14.2, -28.8 + bob); c.lineTo(-9.8, -33.0 + bob); c.lineTo(-6.2, -30.5 + bob);
        c.moveTo(14.5, -28.8 + bob); c.lineTo(10.0, -33.0 + bob); c.lineTo(6.6, -30.5 + bob);
        c.stroke();
      }

      // 7. Cổ, khuôn mặt, mắt xanh, dấu vẽ cyan, tóc vàng rẽ mái mềm & kính goggle ẩn
      c.fillStyle = skinShade;
      c.fillRect(-2.4, -36.5 + bob, 6.2, 5.5);

      c.fillStyle = skin;
      c.beginPath();
      c.ellipse(1.5, -42.5 + bob, 8.2, 9.2, 0, 0, Math.PI * 2);
      c.fill();

      if (!hurt) {
        // Mắt xanh & dấu vẽ tam giác xanh dưới mắt trước
        c.fillStyle = '#2563eb';
        c.beginPath();
        c.arc(0.5, -42.6 + bob, 1.45, 0, Math.PI * 2);
        c.arc(5.8, -42.6 + bob, 1.45, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#38bdf8';
        c.beginPath();
        c.moveTo(5.6, -40.6 + bob); c.lineTo(7.4, -40.1 + bob); c.lineTo(6.1, -38.8 + bob); c.closePath();
        c.fill();
        // Nụ cười tự tin
        c.strokeStyle = '#9a5b3c';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(1.8, -37.2 + bob); c.quadraticCurveTo(4.2, -36.3 + bob, 6.4, -37.8 + bob);
        c.stroke();
      }

      // Gọng kính goggle đồng nhô nhẹ trên đỉnh đầu
      c.fillStyle = hurt ? '#ffffff' : '#78350f';
      c.strokeStyle = hurt ? '#ffffff' : '#451a03';
      c.lineWidth = 0.8;
      c.beginPath();
      c.ellipse(-2.0, -52.2 + bob, 3.2, 2.1, -0.25, 0, Math.PI * 2);
      c.ellipse(5.0, -52.2 + bob, 3.2, 2.1, 0.25, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      // Tóc vàng rẽ mái mềm phủ quanh trán
      c.fillStyle = hurt ? '#ffffff' : '#eab308';
      c.beginPath();
      c.moveTo(-7.6, -42.2 + bob);
      c.quadraticCurveTo(-11.4, -48.5 + bob, -4.5, -52.8 + bob);
      c.quadraticCurveTo(2.5, -55.0 + bob, 8.8, -50.8 + bob);
      c.quadraticCurveTo(11.6, -46.8 + bob, 8.8, -41.5 + bob);
      c.quadraticCurveTo(6.8, -46.8 + bob, 2.4, -47.8 + bob);
      c.quadraticCurveTo(-3.2, -45.5 + bob, -7.6, -42.2 + bob);
      c.closePath();
      c.fill();

      if (!hurt) {
        c.fillStyle = '#facc15';
        c.beginPath();
        c.moveTo(1.8, -52.2 + bob);
        c.quadraticCurveTo(-4.8, -50.5 + bob, -8.5, -41.8 + bob);
        c.quadraticCurveTo(-3.2, -42.4 + bob, 1.8, -47.5 + bob);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(254, 240, 138, 0.75)';
        c.beginPath();
        c.ellipse(1.2, -50.2 + bob, 4.2, 1.5, -0.15, 0, Math.PI * 2);
        c.fill();
      }

      // 8. Tay trước (áo khoác da ngắn + Găng Tay Ma Thuật đồng vàng & lõi năng lượng xanh)
      c.strokeStyle = jacketMain;
      c.lineWidth = 5.4;
      c.beginPath();
      c.moveTo(7.4, -29.2 + bob);
      c.lineTo(11.6, -23.0 + bob);
      c.stroke();

      c.save();
      c.translate(12 + recoil * 0.4, -22 + bob);

      // Phần găng tay cổ đại nghiêng lên tự tin
      c.save();
      c.rotate(-0.2 + recoil * 0.015);
      c.shadowColor = ch.rWindup ? '#fde047' : '#38bdf8';
      c.shadowBlur = ch.rWindup ? 20 : (10 + ch.ezStacks * 2);

      // Thân găng đồng-vàng chạm khắc ôm cẳng tay
      c.fillStyle = '#5c4b27';
      c.strokeStyle = '#c8a654';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-4.8, -2.5);
      c.lineTo(5.6, -4.6);
      c.lineTo(7.4, 2.2);
      c.lineTo(-4.2, 4.4);
      c.closePath();
      c.fill();
      c.stroke();

      // Đường khắc năng lượng xanh dọc mặt ngoài găng tay
      c.fillStyle = '#0ea5e9';
      c.beginPath();
      c.roundRect(-2.0, -1.6, 5.4, 2.8, 1.2);
      c.fill();

      // Bàn tay & các ngón đồng xòe nhẹ
      c.fillStyle = '#735e30';
      c.beginPath();
      c.ellipse(7.2, -1.4, 3.0, 3.4, -0.2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#3f341b';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(8.0, -4.0); c.lineTo(10.8, -7.2);
      c.moveTo(9.2, -2.4); c.lineTo(12.8, -4.6);
      c.moveTo(9.6, -0.8); c.lineTo(13.0, -1.6);
      c.moveTo(8.8, 0.8); c.lineTo(11.6, 1.4);
      c.stroke();

      // Ngọc năng lượng xanh dương rực sáng trên mu/cổ găng
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.arc(5.6, -0.8, 3.1, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e0f2fe';
      c.beginPath();
      c.arc(5.6, -0.8, 1.5, 0, Math.PI * 2);
      c.fill();

      c.shadowBlur = 0;
      c.restore();

      // Giữ nguyên hiệu ứng tụ năng lượng Cung Ánh Sáng (R)
      if (ch.rWindup) {
        const prog = clamp(ch.rWindup.t / ch.rWindup.dur, 0, 1);
        c.strokeStyle = '#fde047'; c.shadowColor = '#facc15'; c.shadowBlur = 18; c.lineWidth = 4;
        c.beginPath(); c.arc(8, 0, 22 + prog * 10, -1.25, 1.25); c.stroke();
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(8, -22); c.lineTo(-4 - prog * 8, 0); c.lineTo(8, 22); c.stroke();
        c.shadowBlur = 0;
      }
      c.restore();
      c.restore();
    },
    championRings: [
      {
        order: 120,
        draw(c, ch, opp, api) {
        if (ch.wFluxTimer > 0) {
          const t = performance.now() * 0.009;
          c.save();
          c.strokeStyle = '#fde047'; c.shadowColor = '#facc15'; c.shadowBlur = 12; c.lineWidth = 3;
          c.beginPath(); c.ellipse(0, -18, 28, 13, 0, t, t + Math.PI * 1.45); c.stroke();
          c.strokeStyle = '#38bdf8'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(0, -18, 24, 10, 0, -t * 1.3, -t * 1.3 + Math.PI * 1.3); c.stroke();
          c.shadowBlur = 0; c.restore();
        }
        }
      }
    ],
    drawTurretMarks(c, tur, api) {
      if (tur.wFluxTimer > 0) {
        const rt = performance.now() * 0.008;
        c.save();
        c.strokeStyle = '#fde047'; c.shadowColor = '#facc15'; c.shadowBlur = 14; c.lineWidth = 3.2;
        c.beginPath(); c.ellipse(0, -30, 38, 18, 0, rt, rt + Math.PI * 1.5); c.stroke();
        c.strokeStyle = '#38bdf8'; c.lineWidth = 2.2;
        c.beginPath(); c.ellipse(0, -30, 32, 14, 0, -rt * 1.2, -rt * 1.2 + Math.PI * 1.3); c.stroke();
        c.shadowBlur = 0; c.restore();
      }
    },
    projectiles: {
      ezAuto(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#facc15'; ctx.shadowBlur = 10;
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(8, 0, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezBolt(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14;
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(12, 0); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(10, 0, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezQ(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
        ctx.fillStyle = '#7ef9ff';
        ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-8, -7); ctx.lineTo(-22, 0); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-4, -3.2); ctx.lineTo(-12, 0); ctx.lineTo(-4, 3.2); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezW(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#facc15'; ctx.shadowBlur = 16;
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      },
      ezUlt(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 24;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.beginPath();
        ctx.arc(-10, 0, 46, -1.15, 1.15);
        ctx.quadraticCurveTo(18, 0, -10 + Math.cos(1.15) * 46, Math.sin(-1.15) * 46);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(-6, 0, 44, -1.05, 1.05); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-18, 0, 36, -0.95, 0.95); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    projectileYOffset: { ezUlt: 60 },
    slashFx: {
      ezFluxPop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#facc15'; ctx.shadowBlur = 18;
        ctx.lineWidth = 7 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, 18 + (1 - a) * 38, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(56, 189, 248, ${a})`; ctx.lineWidth = 3.5 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, 10 + (1 - a) * 26, 0, Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.wFluxTimer > 0 ? { priority: 80, text: `TINH HOA (${ch.wFluxTimer.toFixed(1)}s)`, color: '#fde047' } : null;
    },
    sfx: {
      ezAuto() { this.tone('sine', 1550, 760, 0.09, 0.13); this.whoosh(2800, 1100, 0.08, 0.12, 3.6); },
      ezQ() { this.tone('triangle', 1850, 620, 0.15, 0.18); this.whoosh(3200, 820, 0.16, 0.22, 3.8); },
      ezW() { this.tone('sine', 720, 1480, 0.18, 0.16); this.whoosh(1800, 900, 0.15, 0.16, 3.2); },
      ezFluxStick() { this.tone('sine', 1120, 1680, 0.14, 0.17); },
      ezFluxPop() { this.tone('sine', 960, 2100, 0.22, 0.22); this.tone('triangle', 520, 260, 0.18, 0.16); this.whoosh(2600, 600, 0.22, 0.24, 2.4); },
      ezShift() { this.tone('sine', 1200, 2600, 0.14, 0.20); this.whoosh(2400, 800, 0.15, 0.22, 3.2); },
      ezUltCharge() { this.tone('sine', 380, 1240, 0.52, 0.20); this.whoosh(650, 2400, 0.50, 0.22, 2.5); },
      ezUltFire() { this.tone('sawtooth', 420, 120, 0.48, 0.24); this.tone('sine', 1420, 460, 0.42, 0.22); this.whoosh(2600, 320, 0.52, 0.34, 1.6); }
    }
  });
})();