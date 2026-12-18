(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Hàm vẽ cọc/đinh quan tài đầu vuông khắc cổ ngữ (dùng lại cho Q, dấu ấn & vũ khí)
  function drawStakePath(c, xBack, xTip, halfHead, halfShaft) {
    c.beginPath();
    c.moveTo(xBack, -halfHead);
    c.lineTo(xBack + 4.5, -halfHead);
    c.lineTo(xBack + 5.5, -halfShaft);
    c.lineTo(xTip - 8, -halfShaft * 0.68);
    c.lineTo(xTip, 0);
    c.lineTo(xTip - 8, halfShaft * 0.68);
    c.lineTo(xBack + 5.5, halfShaft);
    c.lineTo(xBack + 4.5, halfHead);
    c.lineTo(xBack, halfHead);
    c.closePath();
  }

  window.registerChampion({
    id: 'locke',
    label: 'Locke',
    info: { role: 'Sát Thủ / Pháp Sư', res: 'NĂNG LƯỢNG', hp: 970, ad: 61, arm: 30, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 86, adG: 3.3, asG: 0.030, armG: 3.4, mrG: 1.7 },
    skills: {
      P: { name: 'Cọc Bạc Trừ Tà (Nội tại)', meta: 'Đòn đánh cộng thêm ST phép tăng mạnh theo máu đã mất', desc: 'Các đòn đánh thường của Locke gây thêm sát thương phép (tỉ lệ theo cấp và SMCK), tăng tới +120% theo phần trăm máu đã mất của mục tiêu (50% hiệu lực lên Trụ).' },
      Q: { name: 'Đinh Tế (Q)', meta: 'Hồi: 8.0s | 55 NL | Phóng 3 đinh hồn găm dấu ấn, AA kích nổ', desc: 'Phóng tối đa 3 Đinh Hồn xuyên thẳng 430 px (bấm lại tới 3 lần trong 4s), gây ST phép, làm chậm 1.4s và găm dấu ấn (tối đa 3 cộng dồn). Đánh thường kích nổ toàn bộ đinh gây ST phép cực lớn! Mỗi đinh chưa dùng khi hết giờ hoàn 15 NL & giảm 1.2s hồi chiêu Q.' },
      W: { name: 'Thiêu Hồn Huyết Tế (W)', meta: 'Hồi: 14s | 55 NL | Tự đốt máu +45% TĐĐ & Tốc chạy, sau hồi lại', desc: 'Thiêu đốt linh hồn 3.5s: mất 4.5% máu tối đa/giây (ST chuẩn, không tự sát) để nhận +45% Tốc đánh và +32% Tốc chạy giảm dần. Khi hết giờ (hoặc tái kích hoạt sau 0.8s), hồi lại 55% tổng sát thương đã gánh trong thời gian bật chiêu!' },
      E: { name: 'Xuyên Trận (E)', meta: 'Hồi: 9.0s | 45 NL | Lướt 260 px xuyên tường Địa Chấn & găm Đinh', desc: 'Lướt nhanh tới vị trí chỉ định (tối đa 260 px, vượt tường Đại Địa Chấn) gây ST phép lên mọi kẻ địch lướt qua và găm thêm +1 Đinh Tế lên tướng địch.' },
      R: { name: 'Ngục Môn Tỏa Hồn (R)', meta: 'Hồi: 28s | 90 NL | Tầm: 440 px | Vùng phong ấn & Xử quyết cộng dồn', desc: 'Thả ấn Ngục Môn sau 0.55s làm chậm kẻ địch và phát nổ (138 px) gây ST phép lớn. Kẻ địch dưới ngưỡng máu (14% + 3% mỗi linh hồn, tối đa 32%; 25% với lính) bị XỬ QUYẾT tức thì! Phong ấn tướng tăng +3% ngưỡng kết liễu vĩnh viễn.' }
    },
    portraitBg: '#181b2e',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền tối u ám ánh xanh tím + nguồn sáng ngược phía phải
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#141624');
      bg.addColorStop(0.55, '#20263b');
      bg.addColorStop(1, '#122026');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      const rimLight = c.createRadialGradient(84, 18, 4, 80, 26, 48);
      rimLight.addColorStop(0, 'rgba(224, 231, 255, 0.34)');
      rimLight.addColorStop(1, 'rgba(99, 102, 241, 0)');
      c.fillStyle = rimLight;
      c.fillRect(0, 0, 96, 96);

      const mist = c.createRadialGradient(18, 86, 4, 20, 82, 46);
      mist.addColorStop(0, 'rgba(99, 102, 241, 0.40)');
      mist.addColorStop(1, 'rgba(15, 23, 42, 0)');
      c.fillStyle = mist;
      c.fillRect(0, 0, 96, 96);

      // Ống trụ/đinh sắt khổng lồ sau vai phải
      c.save();
      c.translate(82, 54);
      c.rotate(-0.66);
      c.fillStyle = '#2c3a37';
      c.strokeStyle = '#141c1b';
      c.lineWidth = 1.6;
      c.beginPath();
      c.roundRect(-22, -13, 44, 26, 4);
      c.fill();
      c.stroke();
      c.fillStyle = '#475955';
      c.fillRect(-14, -10, 28, 7);
      // Dây vải đỏ đô quấn ống trụ
      c.fillStyle = '#7f2a3c';
      c.fillRect(-18, -13.5, 9, 27);
      c.strokeStyle = '#4c1723';
      c.strokeRect(-18, -13.5, 9, 27);
      // Ánh khói tím rò dưới đáy trụ
      c.fillStyle = 'rgba(79, 70, 229, 0.55)';
      c.shadowColor = '#6366f1';
      c.shadowBlur = 12;
      c.beginPath();
      c.arc(2, 13, 7, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.restore();

      // Vai áo khoác rách xanh rêu + cổ áo dựng cao
      c.fillStyle = '#1f4e4a';
      c.beginPath();
      c.moveTo(8, 96);
      c.lineTo(14, 72);
      c.quadraticCurveTo(26, 62, 48, 66);
      c.quadraticCurveTo(72, 60, 84, 74);
      c.lineTo(90, 96);
      c.closePath();
      c.fill();

      // Ve vai sáng bên phải (theo ánh sáng splash)
      c.fillStyle = '#4a9b92';
      c.beginPath();
      c.moveTo(58, 66);
      c.quadraticCurveTo(73, 56, 84, 70);
      c.lineTo(74, 86);
      c.lineTo(60, 88);
      c.closePath();
      c.fill();
      c.strokeStyle = '#9dd0c9';
      c.lineWidth = 1.4;
      c.stroke();

      // Dây đai đỏ đô & xích bạc trên ngực áo phải
      c.strokeStyle = '#7f2a3c';
      c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(64, 68);
      c.lineTo(71, 96);
      c.stroke();
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(68, 70);
      c.quadraticCurveTo(75, 76, 70, 81);
      c.stroke();

      // Cổ áo bẻ cao sắc cạnh hai bên
      c.fillStyle = '#183635';
      c.beginPath();
      c.moveTo(22, 69);
      c.lineTo(18, 49);
      c.lineTo(36, 60);
      c.closePath();
      c.fill();
      c.fillStyle = '#5bb0a7';
      c.beginPath();
      c.moveTo(62, 60);
      c.lineTo(75, 34);
      c.lineTo(73, 66);
      c.closePath();
      c.fill();
      c.strokeStyle = '#cffafe';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(62, 60);
      c.lineTo(75, 34);
      c.stroke();

      // Áo sơ mi xanh dương mở cổ chữ V
      const shirtGrad = c.createLinearGradient(34, 66, 62, 96);
      shirtGrad.addColorStop(0, '#1e40af');
      shirtGrad.addColorStop(0.55, '#2563eb');
      shirtGrad.addColorStop(1, '#1d4ed8');
      c.fillStyle = shirtGrad;
      c.beginPath();
      c.moveTo(31, 66);
      c.lineTo(48, 96);
      c.lineTo(65, 66);
      c.lineTo(59, 64);
      c.lineTo(48, 86);
      c.lineTo(37, 64);
      c.closePath();
      c.fill();
      // Cánh cổ áo sơ mi xanh dương dựng lên
      c.fillStyle = '#3b82f6';
      c.beginPath();
      c.moveTo(35, 64);
      c.lineTo(42, 58);
      c.lineTo(43, 74);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(60, 64);
      c.lineTo(54, 57);
      c.lineTo(53, 74);
      c.closePath();
      c.fill();

      // Cổ & vùng ngực trần với vệt ấn/sẹo mờ
      c.fillStyle = '#c89278';
      c.beginPath();
      c.moveTo(41, 53);
      c.lineTo(55, 53);
      c.lineTo(59, 67);
      c.lineTo(48, 85);
      c.lineTo(37, 67);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(100, 56, 42, 0.45)';
      c.beginPath();
      c.ellipse(47, 57, 7, 3.5, 0.1, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(65, 42, 36, 0.55)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(44, 66);
      c.lineTo(51, 74);
      c.moveTo(52, 65);
      c.lineTo(45, 76);
      c.stroke();

      // Tóc vàng kim phía sau & gáy
      c.fillStyle = '#e5b93a';
      c.beginPath();
      c.moveTo(35, 36);
      c.lineTo(28, 39);
      c.lineTo(33, 45);
      c.lineTo(31, 54);
      c.lineTo(39, 57);
      c.lineTo(57, 56);
      c.lineTo(66, 48);
      c.lineTo(63, 40);
      c.lineTo(69, 35);
      c.lineTo(62, 26);
      c.lineTo(55, 19);
      c.closePath();
      c.fill();

      // Khuôn mặt (góc hơi ngẩng kiêu ngạo)
      c.fillStyle = '#e0b094';
      c.beginPath();
      c.moveTo(36, 34);
      c.quadraticCurveTo(35, 47, 41, 55);
      c.quadraticCurveTo(48, 61, 55, 55);
      c.quadraticCurveTo(61, 47, 60, 33);
      c.quadraticCurveTo(50, 26, 36, 34);
      c.closePath();
      c.fill();
      // Đổ bóng hàm trái
      c.fillStyle = 'rgba(130, 80, 62, 0.25)';
      c.beginPath();
      c.moveTo(36, 36);
      c.quadraticCurveTo(36, 49, 46, 58);
      c.lineTo(43, 46);
      c.closePath();
      c.fill();
      // Khuyên tai nhỏ
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.arc(35.5, 46, 1.5, 0, Math.PI * 2);
      c.arc(60.5, 45, 1.3, 0, Math.PI * 2);
      c.fill();

      // Mũi & nụ cười nhếch mép đặc trưng
      c.strokeStyle = '#8b5742';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(49, 40);
      c.lineTo(50.5, 45.5);
      c.lineTo(47.5, 46.2);
      c.stroke();
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(43.2, 50.8);
      c.quadraticCurveTo(49.5, 52.8, 54.6, 49.0);
      c.quadraticCurveTo(49.5, 55.2, 43.2, 50.8);
      c.closePath();
      c.fill();
      c.strokeStyle = '#5c3329';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(42.5, 50.6);
      c.quadraticCurveTo(49.5, 53.0, 55.2, 48.6);
      c.stroke();

      // Tóc gai vuốt ngược: gốc tối bên trái -> highlight vàng kim bên phải
      c.fillStyle = '#fde047';
      c.beginPath();
      c.moveTo(38, 34);
      c.lineTo(40, 21);
      c.lineTo(48, 25);
      c.lineTo(52, 13);
      c.lineTo(58, 22);
      c.lineTo(66, 18);
      c.lineTo(62, 31);
      c.lineTo(65, 36);
      c.lineTo(58, 36);
      c.lineTo(47, 30);
      c.closePath();
      c.fill();

      c.fillStyle = '#241e1c';
      c.beginPath();
      c.moveTo(35, 37);
      c.lineTo(28, 30);
      c.lineTo(35, 25);
      c.lineTo(32, 16);
      c.lineTo(41, 19);
      c.lineTo(45, 9);
      c.lineTo(51, 18);
      c.lineTo(49, 27);
      c.lineTo(42, 28);
      c.lineTo(38, 37);
      c.closePath();
      c.fill();

      // Lông mày hơi nhếch
      c.strokeStyle = '#2b221e';
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(38.5, 34.5);
      c.lineTo(46.2, 35.4);
      c.moveTo(51.8, 34.6);
      c.lineTo(58.4, 32.8);
      c.stroke();

      // Kính tròn tròng tím hồng đặc trưng
      const drawLens = (lx, ly, r) => {
        const lg = c.createRadialGradient(lx - 1.5, ly - 1.8, 0.8, lx, ly, r);
        lg.addColorStop(0, '#f5d0fe');
        lg.addColorStop(0.35, '#d946ef');
        lg.addColorStop(0.75, '#9333ea');
        lg.addColorStop(1, '#3b0764');
        c.fillStyle = lg;
        c.shadowColor = '#d946ef';
        c.shadowBlur = 7;
        c.beginPath();
        c.arc(lx, ly, r, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
        c.strokeStyle = '#18181b';
        c.lineWidth = 1.4;
        c.stroke();
        // Điểm phản chiếu trên kính
        c.fillStyle = 'rgba(255, 255, 255, 0.72)';
        c.beginPath();
        c.ellipse(lx - r * 0.34, ly - r * 0.32, r * 0.28, r * 0.14, -0.6, 0, Math.PI * 2);
        c.fill();
      };
      // Cầu kính & gọng
      c.strokeStyle = '#27272a';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(46.8, 40.5);
      c.quadraticCurveTo(48.8, 39.2, 50.6, 40.0);
      c.moveTo(36.5, 41.0);
      c.lineTo(34.5, 40.2);
      c.stroke();
      drawLens(42.2, 41.2, 5.1);
      drawLens(55.4, 39.8, 5.3);

      // Mũi đinh quan tài phát sáng xanh tím ở góc dưới trái
      c.save();
      c.translate(18, 82);
      c.rotate(-0.42);
      c.shadowColor = '#6366f1';
      c.shadowBlur = 10;
      const ng = c.createLinearGradient(-16, 0, 14, 0);
      ng.addColorStop(0, '#475569');
      ng.addColorStop(0.65, '#cbd5e1');
      ng.addColorStop(1, '#f8fafc');
      c.fillStyle = ng;
      drawStakePath(c, -16, 14, 5.5, 2.8);
      c.fill();
      c.strokeStyle = '#818cf8';
      c.lineWidth = 1.2;
      c.stroke();
      c.shadowBlur = 0;
      c.restore();

      // Vệt linh lực tím uốn quanh đinh
      c.strokeStyle = 'rgba(129, 140, 248, 0.78)';
      c.lineWidth = 1.8;
      c.beginPath();
      c.arc(14, 84, 19, -1.7, -0.3);
      c.stroke();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const s = Math.min(w, h) / 56;
      c.save();
      if (slot === 'P') {
        const bg = c.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#16182c');
        bg.addColorStop(1, '#1c3438');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.rotate(-0.78);
        c.strokeStyle = 'rgba(129, 140, 248, 0.65)';
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(0, 0, 16, -2.2, 0.8);
        c.stroke();
        c.shadowColor = '#6366f1';
        c.shadowBlur = 10;
        c.fillStyle = '#e2e8f0';
        drawStakePath(c, -18, 20, 7.5, 3.6);
        c.fill();
        c.strokeStyle = '#818cf8';
        c.lineWidth = 1.8;
        c.stroke();
        c.shadowBlur = 0;
      } else if (slot === 'Q') {
        c.fillStyle = '#14172b';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        for (let k = -1; k <= 1; k++) {
          const y = k * 12;
          c.shadowColor = '#6366f1';
          c.shadowBlur = 8;
          c.strokeStyle = 'rgba(129, 140, 248, 0.5)';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(-22, y);
          c.lineTo(-10, y);
          c.stroke();
          c.fillStyle = '#e2e8f0';
          drawStakePath(c, -14, 18, 4.4, 2.1);
          c.save();
          c.translate(0, y);
          drawStakePath(c, -14, 18, 4.4, 2.1);
          c.fill();
          c.strokeStyle = '#a78bfa';
          c.lineWidth = 1.4;
          c.stroke();
          c.restore();
          c.shadowBlur = 0;
        }
      } else if (slot === 'W') {
        c.fillStyle = '#201326';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = '#a855f7';
        c.lineWidth = 3.5;
        c.beginPath();
        c.arc(0, 0, 17, 0, Math.PI * 2);
        c.stroke();
        c.shadowColor = '#f43f5e';
        c.shadowBlur = 10;
        c.fillStyle = '#f43f5e';
        c.beginPath();
        c.arc(0, 0, 8.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f5d0fe';
        c.beginPath();
        c.arc(-2, -2, 3, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'E') {
        c.fillStyle = '#112229';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = '#818cf8';
        c.lineWidth = 3.5;
        c.setLineDash([4, 3]);
        c.beginPath();
        c.moveTo(-18, 16);
        c.lineTo(10, -10);
        c.stroke();
        c.setLineDash([]);
        c.strokeStyle = '#5eead4';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-12, 18);
        c.lineTo(6, 2);
        c.stroke();
        c.rotate(-0.78);
        c.fillStyle = '#e2e8f0';
        c.strokeStyle = '#c084fc';
        c.lineWidth = 1.6;
        drawStakePath(c, 4, 24, 5.2, 2.4);
        c.fill();
        c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#141226';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.shadowColor = '#6366f1';
        c.shadowBlur = 10;
        c.strokeStyle = '#818cf8';
        c.lineWidth = 3.2;
        c.beginPath();
        c.arc(0, 0, 17, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#d946ef';
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(0, 0, 12, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#e2e8f0';
        c.fillRect(-2.2, -18, 4.4, 36);
        c.fillRect(-16, -2.5, 32, 5);
        c.shadowBlur = 0;
      }
      c.restore();
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 18 * shScale, 9 * shScale, 0, 0, Math.PI * 2); c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      c.scale(flip * sc, sc);

      const t = performance.now();
      const wave = Math.sin(t * 0.01) * 4;
      const stride = Math.sin(ch.walkCycle) * 6.5;

      // 1. Ống trụ/đinh sắt khổng lồ đeo chéo sau lưng
      c.save();
      c.translate(-8, -28 + bob);
      c.rotate(0.62);
      // Luồng khói tím rò rỉ sau đáy trụ
      c.fillStyle = 'rgba(99, 102, 241, 0.45)';
      c.shadowColor = '#6366f1';
      c.shadowBlur = 10;
      c.beginPath();
      c.ellipse(-15, 0, 6 + Math.sin(t * 0.008) * 1.5, 4.5, 0, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      // Thân trụ sắt rỉ xanh rêu
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#354542';
      c.strokeStyle = '#18211f';
      c.lineWidth = 1.4;
      c.beginPath();
      c.roundRect(-14, -6.5, 25, 13, 2.5);
      c.fill();
      c.stroke();
      // Nắp bích sắt vuông ở đầu sau
      c.fillStyle = '#4f635e';
      c.fillRect(-16.5, -7.8, 3.8, 15.6);
      c.fillStyle = '#7f2a3c';
      c.fillRect(-4, -7, 5, 14);
      c.restore();

      // 2. Vạt áo khoác dài xanh rêu tả tơi bay sau lưng
      const coatGrad = c.createLinearGradient(-22, -28, -4, 6);
      coatGrad.addColorStop(0, '#2a6b65');
      coatGrad.addColorStop(0.65, '#193d3b');
      coatGrad.addColorStop(1, '#1e1b4b');
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : coatGrad;
      c.beginPath();
      c.moveTo(-6, -32 + bob);
      c.quadraticCurveTo(-24, -20 + wave * 0.45, -24, 2 + wave);
      c.lineTo(-17, 6 + wave * 0.7);
      c.lineTo(-12, 2 + wave * 0.4);
      c.lineTo(-4, 4 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#7fbab3';
      c.lineWidth = 1.3;
      c.stroke();

      // 3. Chân quần tối màu & dây đai buộc đùi
      c.fillStyle = '#162326';
      c.beginPath(); c.ellipse(-5 - stride * 0.4, -1, 5.2, 10, 0.14, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1d2f32';
      c.beginPath(); c.ellipse(5 + stride * 0.4, -1, 5.2, 10, -0.14, 0, Math.PI * 2); c.fill();
      // Dây đai da + đinh phụ bên đùi trước
      c.strokeStyle = '#4c1d28';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0 + stride * 0.4, -4);
      c.lineTo(10 + stride * 0.4, -3);
      c.stroke();
      c.fillStyle = '#cbd5e1';
      c.fillRect(6 + stride * 0.4, -5, 2, 6);

      // 4. Tay sau chống hông
      c.strokeStyle = ch.hurtFlash > 0 ? '#ffffff' : '#2a6b65';
      c.lineWidth = 5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-8, -28 + bob);
      c.lineTo(-13, -19 + bob);
      c.lineTo(-8, -14 + bob);
      c.stroke();
      c.fillStyle = '#d9a78c';
      c.beginPath();
      c.arc(-7, -14 + bob, 2.7, 0, Math.PI * 2);
      c.fill();

      // 5. Thân: áo khoác xanh rêu ngoài + sơ mi xanh dương mở ngực
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#2d7670';
      c.beginPath(); c.roundRect(-10, -34 + bob, 20, 26, 4.5); c.fill();
      c.strokeStyle = '#92ccc4'; c.lineWidth = 1.4; c.stroke();

      if (ch.hurtFlash <= 0) {
        // Sơ mi xanh dương nổi bật giữa thân
        c.fillStyle = '#1d4ed8';
        c.beginPath();
        c.moveTo(-4, -34 + bob);
        c.lineTo(6, -34 + bob);
        c.lineTo(4.5, -10 + bob);
        c.lineTo(-2.5, -10 + bob);
        c.closePath();
        c.fill();
        c.fillStyle = '#3b82f6';
        c.beginPath();
        c.moveTo(1, -33 + bob);
        c.lineTo(5.5, -33 + bob);
        c.lineTo(3.5, -14 + bob);
        c.closePath();
        c.fill();

        // Khe cổ/ngực trần + nét xăm mờ
        c.fillStyle = '#d9a78c';
        c.beginPath();
        c.moveTo(-2, -34 + bob);
        c.lineTo(4.5, -34 + bob);
        c.lineTo(1.5, -22 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = '#6b4235';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(1.5, -31 + bob);
        c.lineTo(1.5, -25 + bob);
        c.stroke();

        // Dây đai đỏ đô chéo vai áo & đinh tán xích bạc
        c.strokeStyle = '#7f2a3c';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(-8, -33 + bob);
        c.lineTo(-3, -15 + bob);
        c.stroke();
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.arc(-6, -28 + bob, 1.4, 0, Math.PI * 2);
        c.fill();
      }

      // 6. Cổ áo khoác xanh rêu dựng cao nhọn
      c.fillStyle = ch.hurtFlash > 0 ? '#ffffff' : '#3a9088';
      c.strokeStyle = '#a7e0d9';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-10, -33 + bob);
      c.lineTo(-14, -44 + bob);
      c.lineTo(-3, -34 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(7, -33 + bob);
      c.lineTo(11, -40 + bob);
      c.lineTo(3, -32 + bob);
      c.closePath();
      c.fill();

      // 7. Đầu, mặt, tóc gai 2 màu & kính tròn tím hồng
      // Tóc vàng kim phía sau/gáy
      c.fillStyle = '#eab308';
      c.beginPath();
      c.moveTo(-4, -46 + bob);
      c.lineTo(-11, -42 + bob);
      c.lineTo(-6, -38 + bob);
      c.lineTo(-9, -34 + bob);
      c.lineTo(-1, -35 + bob);
      c.closePath();
      c.fill();

      // Khuôn mặt & nụ cười nhếch mép
      c.fillStyle = '#e0b196';
      c.beginPath();
      c.ellipse(2, -41 + bob, 6.8, 7.6, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(2.5, -36.8 + bob);
      c.quadraticCurveTo(5.5, -35.8 + bob, 7.2, -37.5 + bob);
      c.stroke();

      // Chỏm tóc gai trên đỉnh: gốc đen nâu + ngọn vàng kim
      c.fillStyle = '#fde047';
      c.beginPath();
      c.moveTo(-2, -46 + bob);
      c.lineTo(3, -53 + bob);
      c.lineTo(6, -47 + bob);
      c.lineTo(10, -49 + bob);
      c.lineTo(8, -44 + bob);
      c.lineTo(1, -44 + bob);
      c.closePath();
      c.fill();
      c.fillStyle = '#241e1c';
      c.beginPath();
      c.moveTo(-5, -43 + bob);
      c.lineTo(-10, -49 + bob);
      c.lineTo(-3, -49 + bob);
      c.lineTo(-1, -54 + bob);
      c.lineTo(3, -47 + bob);
      c.lineTo(-2, -43 + bob);
      c.closePath();
      c.fill();

      // Kính tròn tròng tím hồng phát sáng nhẹ
      c.shadowColor = '#d946ef';
      c.shadowBlur = 7;
      c.fillStyle = '#d946ef';
      c.strokeStyle = '#18181b';
      c.lineWidth = 1;
      c.beginPath(); c.arc(0.8, -41 + bob, 2.7, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(6.6, -41 + bob, 2.9, 0, Math.PI * 2); c.fill(); c.stroke();
      c.shadowBlur = 0;
      c.fillStyle = 'rgba(255, 255, 255, 0.8)';
      c.beginPath(); c.arc(0.1, -41.9 + bob, 0.8, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(5.8, -41.9 + bob, 0.85, 0, Math.PI * 2); c.fill();

      // 8. Tay trước & cọc/đinh quan tài bạc khắc cổ ngữ xanh tím
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.3 * ch.aaSwingDir : 0;
      c.save();
      c.translate(9, -22 + bob);
      c.rotate(0.22 + swing);
      // Cánh tay
      c.fillStyle = '#2d7670';
      c.fillRect(-5, -3.2, 6, 6.4);
      c.fillStyle = '#d9a78c';
      c.beginPath(); c.arc(2, 0, 2.8, 0, Math.PI * 2); c.fill();
      // Hào quang xoáy quanh đinh
      c.strokeStyle = 'rgba(129, 140, 248, 0.72)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(12, 0, 14, 6.5, -0.15, Math.PI * 0.2, Math.PI * 1.25);
      c.stroke();
      // Thân đinh quan tài đầu vuông
      c.shadowColor = '#6366f1';
      c.shadowBlur = 10;
      const stakeGrad = c.createLinearGradient(-5, -4, -5, 4);
      stakeGrad.addColorStop(0, '#f8fafc');
      stakeGrad.addColorStop(0.55, '#cbd5e1');
      stakeGrad.addColorStop(1, '#475569');
      c.fillStyle = stakeGrad;
      c.strokeStyle = '#818cf8';
      c.lineWidth = 1.4;
      drawStakePath(c, -6, 30, 5.4, 3.0);
      c.fill();
      c.stroke();
      // Rãnh cổ ngữ xanh tím dọc thân đinh
      c.strokeStyle = '#6366f1';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(19, 0);
      c.stroke();
      c.shadowBlur = 0;
      c.restore();

      // 9. Linh hồn phong ấn bay quanh người (nếu có)
      if (ch.lockeSouls > 0) {
        const aSoul = t * 0.005;
        c.fillStyle = '#818cf8';
        c.shadowColor = '#a855f7';
        c.shadowBlur = 11;
        c.beginPath();
        c.arc(-15 + Math.cos(aSoul) * 3.5, -40 + bob + Math.sin(aSoul) * 4, 4.3, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f5d0fe';
        c.beginPath();
        c.arc(-15 + Math.cos(aSoul) * 3.5, -40 + bob + Math.sin(aSoul) * 4, 1.9, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }
      c.restore();
    },
    championRings: [
      {
        order: 220,
        draw(c, ch, opp, api) {
        if (ch.lockeNails && ch.lockeNails.timer > 0) {
          const stCount = ch.lockeNails.stacks;
          c.save();
          c.translate(0, -34 - ch.airborneZ);
          for (let i = 0; i < stCount; i++) {
            const ox = (i - (stCount - 1) * 0.5) * 11;
            c.save();
            c.translate(ox, 0);
            c.rotate(Math.PI / 2); // Mũi đinh hướng xuống cắm vào mục tiêu
            c.fillStyle = '#e2e8f0'; c.strokeStyle = '#818cf8'; c.lineWidth = 1.4;
            c.shadowColor = '#6366f1'; c.shadowBlur = 8;
            drawStakePath(c, -11, 8, 4.2, 2.0);
            c.fill();
            c.stroke();
            c.restore();
          }
          c.shadowBlur = 0;
          c.restore();
        }
        }
      },
      {
        order: 310,
        draw(c, ch, opp, api) {
        if (ch.id === 'locke' && ch.lockeWTimer > 0) {
          const pulse = 35 + Math.sin(performance.now() * 0.016) * 3;
          c.strokeStyle = 'rgba(192, 132, 252, 0.90)';
          c.fillStyle = 'rgba(159, 18, 57, 0.16)';
          c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(0, 4, pulse, pulse * 0.50, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.strokeStyle = 'rgba(244, 63, 94, 0.55)';
          c.lineWidth = 1.4;
          c.beginPath(); c.ellipse(0, 4, pulse - 5, (pulse - 5) * 0.50, 0, 0, Math.PI * 2); c.stroke();
        }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.lockeNails && m.lockeNails.timer > 0) {
        for (let k = 0; k < m.lockeNails.stacks; k++) {
          const nx = m.x + (k - (m.lockeNails.stacks - 1) * 0.5) * 7;
          ctx.fillStyle = '#818cf8';
          ctx.fillRect(nx - 2.5, m.y - 31, 5, 2);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(nx - 1.2, m.y - 29, 2.4, 6);
        }
      }
    },
    groundFx: [
      {
        order: 50,
        draw(ctx, api) {
        for (const z of api.state.lockeZones) {
          const prog = clamp(1 - z.delay / z.maxDelay, 0, 1);
          ctx.save();
          const zg = ctx.createRadialGradient(z.x, z.y, 16, z.x, z.y, z.r);
          zg.addColorStop(0, 'rgba(129, 140, 248, 0.22)');
          zg.addColorStop(0.72, 'rgba(76, 29, 149, 0.30)');
          zg.addColorStop(1, 'rgba(15, 23, 42, 0.55)');
          ctx.fillStyle = zg;
          ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * 0.64, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#818cf8'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * 0.64, 0, 0, Math.PI * 2); ctx.stroke();
          // 4 dấu cọc phong ấn quanh viền
          ctx.fillStyle = '#e0e7ff';
          for (let q = 0; q < 4; q++) {
            const ang = q * Math.PI * 0.5;
            ctx.beginPath();
            ctx.arc(z.x + Math.cos(ang) * z.r, z.y + Math.sin(ang) * z.r * 0.64, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r * prog, z.r * 0.64 * prog, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        }
      }
    ],
    projectiles: {
      lockeQ(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#6366f1'; ctx.shadowBlur = 13;
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.72)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-12, 0); ctx.stroke();
        const pg = ctx.createLinearGradient(-14, -4, -14, 4);
        pg.addColorStop(0, '#f8fafc');
        pg.addColorStop(0.6, '#cbd5e1');
        pg.addColorStop(1, '#475569');
        ctx.fillStyle = pg; ctx.strokeStyle = '#818cf8'; ctx.lineWidth = 1.6;
        drawStakePath(ctx, -14, 18, 5.5, 2.8);
        ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      lockePop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(129, 140, 248, ${a})`; ctx.shadowColor = '#6366f1'; ctx.shadowBlur = 16; ctx.lineWidth = 5 * a;
        const rad = 14 + (1 - a) * (24 + (s.stacks || 1) * 8);
        ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(217, 70, 239, ${a * 0.85})`; ctx.lineWidth = 2.6 * a;
        for (let i = 0; i < 4; i++) {
          const ang = i * (Math.PI * 0.5) + 0.4;
          ctx.beginPath();
          ctx.moveTo(s.x + Math.cos(ang) * rad * 0.65, s.y + Math.sin(ang) * rad * 0.65);
          ctx.lineTo(s.x + Math.cos(ang) * (rad + 10 * a), s.y + Math.sin(ang) * (rad + 10 * a));
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      },
      lockeRBoom(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(129, 140, 248, ${a})`; ctx.fillStyle = `rgba(30, 27, 75, ${0.40 * a})`;
        ctx.shadowColor = '#6366f1'; ctx.shadowBlur = 24; ctx.lineWidth = 9 * a;
        const rad = (s.radius || 138) * (1.08 - a * 0.22);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.64, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = `rgba(232, 121, 249, ${a * 0.78})`; ctx.lineWidth = 4 * a;
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad * 0.72, rad * 0.46, 0, 0, Math.PI * 2); ctx.stroke();
        // Trụ cọc linh lực đánh sầm xuống tâm vùng
        ctx.strokeStyle = `rgba(224, 231, 255, ${a})`; ctx.lineWidth = 10 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y - 125 * a); ctx.stroke();
        ctx.fillStyle = `rgba(192, 132, 252, ${a})`;
        ctx.fillRect(s.x - 18 * a, s.y - 125 * a, 36 * a, 7 * a);
        ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.lockeWTimer > 0 ? { priority: 300, text: `HUYẾT TẾ (${ch.lockeWTimer.toFixed(1)}s)`, color: '#c084fc' } : null;
    },
    sfx: {
      lockeQ() { this.whoosh(2600, 720, 0.14, 0.18, 2.8); this.tone('triangle', 1120, 460, 0.10, 0.14); },
      lockePop() { this.tone('sawtooth', 740, 210, 0.22, 0.24); this.tone('sine', 1480, 620, 0.18, 0.18); this.whoosh(2900, 380, 0.24, 0.26, 1.8); },
      lockeW() { this.tone('sawtooth', 260, 520, 0.30, 0.18); this.whoosh(900, 2200, 0.28, 0.22, 2.2); },
      lockeWHeal() { this.tone('sine', 520, 1060, 0.24, 0.18); this.tone('triangle', 760, 1280, 0.22, 0.14); },
      lockeE() { this.whoosh(2400, 640, 0.16, 0.22, 2.6); this.tone('sine', 680, 1180, 0.14, 0.14); },
      lockeR() { this.tone('sawtooth', 240, 62, 0.42, 0.30); this.tone('sine', 960, 280, 0.34, 0.22); this.whoosh(2200, 180, 0.38, 0.28, 1.5); },
      lockeExec() { this.tone('sawtooth', 320, 48, 0.46, 0.34); this.tone('square', 140, 42, 0.38, 0.24); this.whoosh(3000, 140, 0.42, 0.34, 1.4); }
    }
  });
})();