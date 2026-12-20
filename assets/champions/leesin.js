(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'leesin',
    label: 'Lee Sin',
    info: { role: 'Đấu Sĩ / Cơ Động', res: 'NỘI NĂNG', hp: 1050, ad: 68, arm: 36, as: 0.88, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 3.9, asG: 0.030, armG: 3.7, mrG: 1.9 },
    skills: {
      P: { name: 'Loạn Đả', meta: 'Nội tại | +40% Tốc đánh & Hồi Nội Năng', desc: 'Sau khi dùng bất kỳ kỹ năng nào, 2 đòn đánh thường kế tiếp trong 3.5s được tăng +40% Tốc Độ Đánh và hồi lại 20 rồi 10 Nội Năng (tác dụng trên cả lính và trụ).' },
      Q: { name: 'Sóng Âm / Vô Ảnh Cước (Q)', meta: 'Hồi: 7.0s | 50 / 25 Nội Năng | Kết liễu theo máu mất', desc: 'Q1: Chưởng sóng âm gây sát thương vật lý (tăng theo cấp + 75% SMCK) và đánh dấu kẻ địch đầu tiên trúng phải trong 3s. Q2: Tái kích hoạt để lao tới mục tiêu bị đánh dấu, gây tới GẤP ĐÔI sát thương dựa trên máu đã mất!' },
      W: { name: 'Hộ Thể / Kiên Định (W)', meta: 'Hồi: 9.5s | 50 / 25 Nội Năng | Cắm Mắt Nhảy Insec', desc: 'W1: Lướt tới lính đồng minh gần chuột hoặc tự Cắm Mắt tại vị trí chuột rồi lướt tới (tầm 275), tạo Lá Chắn (95 + 10/cấp) trong 2.2s. W2: Tái kích hoạt trong 3s để nhận +22% Hút Máu & Hút Máu Phép trong 4s.' },
      E: { name: 'Địa Chấn / Dư Chấn (E)', meta: 'Hồi: 8.0s | 50 / 25 Nội Năng | Sát thương phép & Làm chậm', desc: 'E1: Dẫm mạnh xuống đất gây sát thương phép (tăng theo cấp + 65% SMCK) lên mọi lính và tướng xung quanh, đánh dấu 3s. E2: Tái kích hoạt để làm chậm 45% tốc chạy các mục tiêu bị đánh dấu trong 2.8s.' },
      R: { name: 'Nộ Long Cước (R)', meta: 'Hồi: 28s | 0 Nội Năng | Đá văng & Hất tung va chạm', desc: 'Tung cú đá cực mạnh gây sát thương lớn (tăng theo cấp + 120% SMCK) đá văng tướng địch lùi xa 255 px và Hất Tung 0.75s! Mọi kẻ địch va phải mục tiêu bị đá đều chịu thêm sát thương và bị Hất Tung 0.85s.' }
    },
    portraitBg: '#3f2e32',
    drawPortrait(c) {
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';

      // Nền núi sương Ionia dịu nhẹ
      const bg = c.createLinearGradient(0, 0, 0, 96);
      bg.addColorStop(0, '#475569');
      bg.addColorStop(0.55, '#645c5f');
      bg.addColorStop(1, '#3b2626');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);
      c.fillStyle = 'rgba(30, 41, 59, 0.35)';
      c.beginPath();
      c.moveTo(0, 68);
      c.lineTo(20, 44);
      c.lineTo(38, 60);
      c.lineTo(66, 38);
      c.lineTo(96, 62);
      c.lineTo(96, 96);
      c.lineTo(0, 96);
      c.closePath();
      c.fill();

      // Bím tóc tết dài màu đen phía sau vai phải
      const p0x = 70, p0y = 26, p1x = 78, p1y = 52, p2x = 72, p2y = 92;
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const omt = 1 - t;
        const bx = omt * omt * p0x + 2 * omt * t * p1x + t * t * p2x;
        const by = omt * omt * p0y + 2 * omt * t * p1y + t * t * p2y;
        const br = 7.2 - t * 2.0;
        c.fillStyle = i % 2 === 0 ? '#181414' : '#332928';
        c.beginPath();
        c.ellipse(bx, by, br, br * 0.85, i % 2 === 0 ? 0.35 : -0.35, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#0c0a0a';
        c.lineWidth = 1;
        c.stroke();
      }

      // Phần gốc tóc quấn vải đỏ uốn cong từ đỉnh đầu
      c.strokeStyle = '#991b1b';
      c.lineWidth = 11.5;
      c.beginPath();
      c.moveTo(47, 15);
      c.quadraticCurveTo(63, 6, 70, 26);
      c.stroke();
      c.strokeStyle = '#dc2626';
      c.lineWidth = 7.5;
      c.beginPath();
      c.moveTo(47, 14);
      c.quadraticCurveTo(63, 5, 70, 25);
      c.stroke();
      // Đường vân dây quấn
      c.strokeStyle = '#7f1d1d';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(55, 10); c.lineTo(54, 17);
      c.moveTo(62, 11); c.lineTo(59, 19);
      c.moveTo(68, 17); c.lineTo(63, 23);
      c.stroke();

      // Vai, cổ & ngực trần cơ bắp
      c.fillStyle = '#cc8f6b';
      c.beginPath();
      c.roundRect(37, 56, 16, 16, 4);
      c.fill();

      c.fillStyle = '#df9f79';
      c.beginPath();
      c.moveTo(8, 96);
      c.quadraticCurveTo(10, 74, 34, 67);
      c.lineTo(56, 67);
      c.quadraticCurveTo(80, 74, 84, 96);
      c.closePath();
      c.fill();

      // Bóng cơ ngực & xương quai xanh
      c.strokeStyle = '#b47451';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(29, 75); c.quadraticCurveTo(45, 81, 61, 75);
      c.moveTo(45, 80); c.lineTo(45, 95);
      c.stroke();
      c.fillStyle = 'rgba(130, 72, 42, 0.25)';
      c.beginPath();
      c.ellipse(45, 67, 11, 5, 0, 0, Math.PI);
      c.fill();

      // Hình xăm mực nâu sẫm trên vai và ngực phải
      c.strokeStyle = 'rgba(92, 54, 38, 0.72)';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(20, 81);
      c.quadraticCurveTo(28, 72, 34, 82);
      c.quadraticCurveTo(38, 90, 29, 95);
      c.moveTo(25, 76);
      c.quadraticCurveTo(38, 76, 42, 88);
      c.stroke();
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(57, 86);
      c.quadraticCurveTo(64, 84, 66, 94);
      c.stroke();

      // Băng vải đỏ quấn bắp tay ở 2 mép vai
      c.fillStyle = '#b91c1c';
      c.beginPath();
      c.moveTo(11, 86); c.lineTo(24, 82); c.lineTo(22, 92); c.lineTo(9, 95); c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(81, 86); c.lineTo(68, 82); c.lineTo(70, 92); c.lineTo(83, 95); c.closePath();
      c.fill();
      c.strokeStyle = '#7f1d1d';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(11, 90); c.lineTo(23, 86);
      c.moveTo(81, 90); c.lineTo(69, 86);
      c.stroke();

      // Đầu cạo trọc & tai
      c.fillStyle = '#cc8f6b';
      c.beginPath();
      c.ellipse(29, 44, 3.6, 5.8, -0.1, 0, Math.PI * 2);
      c.ellipse(61, 44, 3.6, 5.8, 0.1, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#df9f79';
      c.beginPath();
      c.ellipse(45, 43, 16.5, 20.5, 0, 0, Math.PI * 2);
      c.fill();

      // Ánh sáng nhẹ trên đỉnh đầu
      c.fillStyle = 'rgba(255, 232, 214, 0.35)';
      c.beginPath();
      c.ellipse(42, 29, 7, 4, -0.25, 0, Math.PI * 2);
      c.fill();

      // Kẹp tóc bằng vàng ở đỉnh đầu
      c.save();
      c.translate(45, 19);
      c.rotate(0.45);
      c.fillStyle = '#eab308';
      c.strokeStyle = '#92400e';
      c.lineWidth = 1.4;
      c.beginPath();
      c.roundRect(-5, -4, 10, 7.5, 2.5);
      c.fill();
      c.stroke();
      c.fillStyle = '#fef08a';
      c.fillRect(-3.2, -2.5, 2.5, 4.5);
      c.restore();

      // Râu quai nón / râu cằm mờ & miệng nghiêm nghị
      c.fillStyle = 'rgba(66, 46, 38, 0.42)';
      c.beginPath();
      c.moveTo(31, 49);
      c.quadraticCurveTo(33, 63, 45, 63.5);
      c.quadraticCurveTo(57, 63, 59, 49);
      c.quadraticCurveTo(55, 58, 45, 59);
      c.quadraticCurveTo(35, 58, 31, 49);
      c.closePath();
      c.fill();
      c.strokeStyle = '#6e402a';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(39, 55.5);
      c.quadraticCurveTo(45, 54.5, 51, 55.5);
      c.stroke();
      // Bóng mũi dưới bịt mắt
      c.fillStyle = 'rgba(130, 72, 42, 0.35)';
      c.beginPath();
      c.moveTo(43, 49); c.lineTo(47, 49); c.lineTo(45, 52.5); c.closePath();
      c.fill();

      // Bịt mắt đỏ sẫm quấn lớp chữ V giống ảnh
      c.fillStyle = '#b91c1c';
      c.beginPath();
      c.moveTo(27.5, 34);
      c.quadraticCurveTo(45, 38, 62.5, 34);
      c.lineTo(62.5, 44.5);
      c.quadraticCurveTo(54, 49, 45, 51.5);
      c.quadraticCurveTo(36, 49, 27.5, 44.5);
      c.closePath();
      c.fill();

      // Lớp nếp gấp chéo màu đỏ tươi hơn
      c.fillStyle = '#dc2626';
      c.beginPath();
      c.moveTo(28, 34.5);
      c.lineTo(46, 40);
      c.lineTo(45, 50.5);
      c.quadraticCurveTo(35, 47.5, 28, 43);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(62, 34.5);
      c.lineTo(44, 40);
      c.lineTo(45, 49);
      c.quadraticCurveTo(55, 46.5, 62, 42.5);
      c.closePath();
      c.fill();

      c.strokeStyle = '#7f1d1d';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(28, 39.5); c.lineTo(45, 46);
      c.moveTo(62, 39.5); c.lineTo(45, 45);
      c.moveTo(28.5, 44.5); c.quadraticCurveTo(45, 52.5, 61.5, 44.5);
      c.stroke();

      // Huy hiệu tròn bạc & ngọc bích xanh nhạt giữa bịt mắt
      c.fillStyle = '#cbd5e1';
      c.strokeStyle = '#475569';
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(45, 42, 5.4, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.fillStyle = '#99f6e4';
      c.strokeStyle = '#0f766e';
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(45, 42, 3.7, 0, Math.PI * 2);
      c.fill();
      c.stroke();

      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(43.6, 40.6, 1.2, 0, Math.PI * 2);
      c.fill();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#451a03';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fde047'; c.beginPath(); c.arc(17, 26, 7, 0, Math.PI * 2); c.arc(31, 20, 7, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#f97316'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(8, 34); c.lineTo(40, 12); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#0b2c3d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 3.5; c.beginPath(); c.arc(24, 28, 16, -0.9, 0.9); c.stroke(); c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); c.arc(16, 28, 10, -0.8, 0.8); c.stroke(); c.fillStyle = '#e0f2fe'; c.beginPath(); c.arc(38, 28, 5, 0, Math.PI * 2); c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#3b2408';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3.5; c.beginPath(); c.arc(28, 28, 16, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(253,224,71,0.32)'; c.fill(); c.fillStyle = '#fef08a'; c.beginPath(); c.ellipse(28, 28, 9, 5.5, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#065f46'; c.beginPath(); c.arc(28, 28, 3, 0, Math.PI * 2); c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#3d1d0c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb923c'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(28, 34, 18, 10, 0, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(28, 34, 10, 5.5, 0, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#fed7aa'; c.beginPath(); c.moveTo(28, 10); c.lineTo(22, 28); c.lineTo(34, 28); c.closePath(); c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#4c1106';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f97316'; c.lineWidth = 5; c.beginPath(); c.arc(28, 28, 16, -0.7, Math.PI * 1.15); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 38); c.lineTo(44, 14); c.stroke(); c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(46, 12); c.lineTo(32, 14); c.lineTo(40, 24); c.closePath(); c.fill();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.44)'; c.beginPath(); c.ellipse(0, 6, 23 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.shield > 0) {
        c.strokeStyle = 'rgba(253, 224, 71, 0.9)'; c.fillStyle = 'rgba(253, 224, 71, 0.14)'; c.lineWidth = 2.4;
        c.beginPath(); c.arc(0, -18 - ch.airborneZ, 34, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      if (ch.ironWillTimer > 0) {
        c.strokeStyle = 'rgba(251, 146, 60, 0.8)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 3, 28, 13, 0, 0, Math.PI * 2); c.stroke();
      }

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.5;
      const stride = Math.sin(ch.walkCycle) * 6.5;
      const now = performance.now();
      const wave = Math.sin(now * 0.009) * 4.5;
      const tabardWave = Math.sin(now * 0.007 + 1.2) * 1.8;
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 13 : 0;
      const hurt = ch.hurtFlash > 0;
      const flurryGlow = ch.flurryStacks > 0;
      const skin = hurt ? '#ffffff' : '#e0a37f';
      const skinShade = hurt ? '#ffffff' : '#c4835e';
      const pantsMain = hurt ? '#ffffff' : '#1f232c';
      const wrapLight = hurt ? '#ffffff' : '#e5e1eb';

      c.scale(flip * sc, sc);
      c.lineCap = 'round';
      c.lineJoin = 'round';

      // Hàm vẽ bàn tay võ thuật xòe ngón (phát sáng khi có Nội tại Loạn Đả)
      function drawHand(hx, hy, dir) {
        c.save();
        if (flurryGlow) {
          c.shadowColor = '#f59e0b';
          c.shadowBlur = 12;
        }
        c.translate(hx, hy);
        c.fillStyle = skin;
        c.beginPath();
        c.ellipse(0, 0, 3.6, 3.2, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = skin;
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(dir * 1.5, -1.5); c.lineTo(dir * 5.2, -3.5);
        c.moveTo(dir * 2.2, 0); c.lineTo(dir * 6.0, -0.3);
        c.moveTo(dir * 1.6, 1.5); c.lineTo(dir * 4.8, 2.8);
        c.stroke();
        if (flurryGlow) {
          c.strokeStyle = '#fde047';
          c.lineWidth = 1.4;
          c.beginPath();
          c.arc(dir * 1.5, 0, 5.2, 0, Math.PI * 2);
          c.stroke();
        }
        c.shadowBlur = 0;
        c.restore();
      }

      // Hàm vẽ ống chân quấn băng đỏ - trắng & quần võ rộng sọc đen xám
      function drawLeg(hipX, kneeX, footX, footY, isFront) {
        const legTopY = -12 + bob;
        const kneeY = -4 + bob * 0.4;
        const dir = isFront ? 1 : -1;

        // Ống quần rộng phồng (màu đen xám sọc chéo)
        c.save();
        c.beginPath();
        c.moveTo(hipX - dir * 2, legTopY);
        c.quadraticCurveTo(kneeX + dir * 7.5, legTopY + 2, kneeX + dir * 4.5, kneeY + 1);
        c.lineTo(kneeX - dir * 4.5, kneeY + 1.5);
        c.quadraticCurveTo(hipX - dir * 4.5, legTopY + 7, hipX - dir * 2, legTopY);
        c.closePath();
        c.fillStyle = pantsMain;
        c.fill();

        if (!hurt) {
          c.clip();
          c.strokeStyle = 'rgba(100, 116, 139, 0.36)';
          c.lineWidth = 1.1;
          for (let s = -10; s <= 12; s += 3.6) {
            c.beginPath();
            c.moveTo(hipX + s, legTopY - 2);
            c.lineTo(kneeX + s * 0.6, kneeY + 4);
            c.stroke();
          }
        }
        c.restore();

        // Viền tối định hình nếp quần
        if (!hurt) {
          c.strokeStyle = '#0f1117';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(hipX - dir * 2, legTopY);
          c.quadraticCurveTo(kneeX + dir * 7.5, legTopY + 2, kneeX + dir * 4.5, kneeY + 1);
          c.stroke();
        }

        // Bó gối / viền trên xà cạp màu đỏ thẫm
        c.fillStyle = '#b91c1c';
        c.beginPath();
        c.roundRect(Math.min(kneeX - 4.2, footX - 4.2), kneeY - 1.2, 8.8, 3.6, 1.5);
        c.fill();

        // Xà cạp / băng quấn ống chân (nền đỏ thẫm + băng chéo trắng)
        c.fillStyle = '#881337';
        c.beginPath();
        c.moveTo(kneeX - 3.6, kneeY + 2);
        c.lineTo(kneeX + 3.6, kneeY + 2);
        c.lineTo(footX + 3.4, footY - 1.5);
        c.lineTo(footX - 3.4, footY - 1.5);
        c.closePath();
        c.fill();

        c.strokeStyle = wrapLight;
        c.lineWidth = 1.7;
        c.beginPath();
        c.moveTo(kneeX - 3.2, kneeY + 2.8); c.lineTo(footX + 2.9, footY - 4.2);
        c.moveTo(kneeX + 3.2, kneeY + 2.8); c.lineTo(footX - 2.9, footY - 4.2);
        c.moveTo(footX - 3.2, footY - 2.5); c.lineTo(footX + 3.2, footY - 2.5);
        c.stroke();

        // Bàn chân / giày võ màu đỏ sẫm
        c.fillStyle = '#7f1d1d';
        c.beginPath();
        c.ellipse(footX + dir * 2.2, footY, 5.2, 2.7, 0, 0, Math.PI * 2);
        c.fill();
      }

      // 1. Bím tóc tết dài màu đen & phần dây đỏ phía sau đầu
      const p0x = -15, p0y = -48 + bob;
      const p1x = -25 + wave * 0.35, p1y = -32 + bob;
      const p2x = -18 + wave * 0.9, p2y = -8 + bob;
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const omt = 1 - t;
        const bx = omt * omt * p0x + 2 * omt * t * p1x + t * t * p2x;
        const by = omt * omt * p0y + 2 * omt * t * p1y + t * t * p2y;
        const br = 4.0 - t * 1.6;
        c.fillStyle = i % 2 === 0 ? '#181414' : '#332928';
        c.beginPath();
        c.ellipse(bx, by, br, br * 0.85, i % 2 === 0 ? 0.25 : -0.25, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#991b1b';
      c.beginPath();
      c.ellipse(p2x, p2y + 2, 2.2, 3.0, 0.2, 0, Math.PI * 2);
      c.fill();

      // Phần uốn gốc tóc quấn đỏ
      c.strokeStyle = '#991b1b';
      c.lineWidth = 6.2;
      c.beginPath();
      c.moveTo(-2, -52.5 + bob);
      c.quadraticCurveTo(-10, -59.5 + bob, -15, -48 + bob);
      c.stroke();
      c.strokeStyle = '#dc2626';
      c.lineWidth = 3.8;
      c.beginPath();
      c.moveTo(-2, -52.5 + bob);
      c.quadraticCurveTo(-10, -59.5 + bob, -15, -48 + bob);
      c.stroke();

      // 2. Tay sau (thế thủ mở lòng bàn tay giơ nhẹ về sau)
      c.strokeStyle = skinShade;
      c.lineWidth = 5.4;
      c.beginPath();
      c.moveTo(-9, -30 + bob);
      c.lineTo(-16, -24 + bob);
      c.stroke();
      // Băng bắp tay đỏ
      c.strokeStyle = '#b91c1c';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-14.2, -28 + bob); c.lineTo(-11.2, -24.5 + bob);
      c.stroke();
      // Cẳng tay quấn băng trắng sọc đỏ chéo
      c.strokeStyle = wrapLight;
      c.lineWidth = 4.8;
      c.beginPath();
      c.moveTo(-16, -24 + bob);
      c.lineTo(-22 + swing * 0.25, -28 + bob);
      c.stroke();
      c.strokeStyle = '#b91c1c';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-17, -25.8 + bob); c.lineTo(-20.2 + swing * 0.2, -25.2 + bob);
      c.moveTo(-19.5 + swing * 0.15, -28.2 + bob); c.lineTo(-18.2, -24 + bob);
      c.stroke();
      drawHand(-23 + swing * 0.25, -28.5 + bob, -1);

      // 3. Chân sau & Chân trước (tấn rộng võ thuật)
      drawLeg(-4.5, -14.5 - stride * 0.45, -13 - stride * 0.55, 5.5, false);
      drawLeg(5.0, 15.5 + stride * 0.45, 13.5 + stride * 0.55, 6.2, true);

      // 4. Thân trên cơ bắp (ngực trần hình chữ V)
      c.fillStyle = skin;
      c.beginPath();
      c.moveTo(-11, -32 + bob);
      c.quadraticCurveTo(0, -35 + bob, 11, -32 + bob);
      c.lineTo(9.2, -13 + bob);
      c.lineTo(-9.2, -13 + bob);
      c.closePath();
      c.fill();

      if (!hurt) {
        // Bóng hông nhẹ & đường cơ ngực / bụng
        c.fillStyle = 'rgba(154, 92, 58, 0.2)';
        c.fillRect(-10.5, -31 + bob, 4, 17);
        c.strokeStyle = '#b47451';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-6.5, -26 + bob); c.quadraticCurveTo(0, -23.5 + bob, 6.5, -26 + bob);
        c.moveTo(0, -24 + bob); c.lineTo(0, -15.5 + bob);
        c.stroke();

        // Hình xăm mực nâu sẫm (rực cam khi có Loạn Đả)
        c.strokeStyle = flurryGlow ? '#f97316' : 'rgba(92, 54, 38, 0.78)';
        c.lineWidth = flurryGlow ? 1.9 : 1.5;
        c.beginPath();
        c.moveTo(-8.5, -30 + bob);
        c.quadraticCurveTo(-2, -27 + bob, 4.5, -20 + bob);
        c.moveTo(-7, -23 + bob);
        c.quadraticCurveTo(-3, -18 + bob, -6.5, -15 + bob);
        c.moveTo(5.8, -24 + bob);
        c.quadraticCurveTo(7.5, -20 + bob, 5.2, -16 + bob);
        c.stroke();
      }

      // 5. Đai lưng vải trắng ngà, khóa vàng bán nguyệt & khố đỏ 2 vòng vàng
      c.fillStyle = wrapLight;
      c.beginPath();
      c.roundRect(-10.2, -15.6 + bob, 20.4, 5.2, 2);
      c.fill();
      c.strokeStyle = '#b8b0c4';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-9.5, -13.0 + bob); c.lineTo(9.5, -13.0 + bob);
      c.stroke();

      // Khố đỏ thẫm rủ nhọn giữa hai chân
      c.fillStyle = '#9f1239';
      c.beginPath();
      c.moveTo(-4.6, -11.8 + bob);
      c.lineTo(4.6, -11.8 + bob);
      c.lineTo(5.4 + tabardWave * 0.4, -2.0 + bob);
      c.lineTo(0.2 + tabardWave, 7.6 + bob);
      c.lineTo(-4.8 + tabardWave * 0.4, -1.8 + bob);
      c.closePath();
      c.fill();

      c.fillStyle = '#e11d48';
      c.beginPath();
      c.moveTo(-2.4, -11.2 + bob);
      c.lineTo(2.4, -11.2 + bob);
      c.lineTo(2.8 + tabardWave * 0.4, -2.0 + bob);
      c.lineTo(0.2 + tabardWave, 5.8 + bob);
      c.lineTo(-2.2 + tabardWave * 0.4, -1.8 + bob);
      c.closePath();
      c.fill();

      // Dải dây bện trắng nhạt giữa khố
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(0, -11.5 + bob);
      c.lineTo(0 + tabardWave * 0.35, -1.5 + bob);
      c.stroke();

      // Hai vòng vàng lớn đính dọc trước khố
      c.strokeStyle = '#92400e';
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(0 + tabardWave * 0.25, -6.2 + bob, 3.3, 0, Math.PI * 2);
      c.arc(0 + tabardWave * 0.55, -0.4 + bob, 3.6, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = '#facc15';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(0 + tabardWave * 0.25, -6.2 + bob, 3.3, 0, Math.PI * 2);
      c.arc(0 + tabardWave * 0.55, -0.4 + bob, 3.6, 0, Math.PI * 2);
      c.stroke();

      // Khóa vàng bán nguyệt chính giữa thắt lưng
      c.fillStyle = '#eab308';
      c.strokeStyle = '#92400e';
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(0, -13.6 + bob, 4.4, Math.PI, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.arc(-1.2, -15.4 + bob, 1.2, 0, Math.PI * 2);
      c.fill();

      // 6. Cổ, đầu trọc, râu mờ, kẹp tóc vàng, bịt mắt đỏ chữ V & ngọc bích
      c.fillStyle = skinShade;
      c.fillRect(-3.4, -36 + bob, 6.8, 5);

      c.fillStyle = skin;
      c.beginPath();
      c.ellipse(1, -42.5 + bob, 8.2, 9.6, 0, 0, Math.PI * 2);
      c.fill();

      // Kẹp tóc vàng trên đỉnh đầu
      c.save();
      c.translate(-1, -51.5 + bob);
      c.rotate(-0.45);
      c.fillStyle = '#eab308';
      c.strokeStyle = '#92400e';
      c.lineWidth = 0.9;
      c.beginPath();
      c.roundRect(-2.6, -2.2, 5.2, 4.2, 1.4);
      c.fill();
      c.stroke();
      c.restore();

      if (!hurt) {
        // Râu ngắn quanh cằm & miệng
        c.fillStyle = 'rgba(66, 46, 38, 0.45)';
        c.beginPath();
        c.arc(1.8, -37.2 + bob, 5.4, 0.1, Math.PI - 0.1);
        c.fill();
        c.strokeStyle = '#6e402a';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(2.4, -36.5 + bob); c.lineTo(6.2, -36.5 + bob);
        c.stroke();
      }

      // Bịt mắt đỏ chữ V
      c.fillStyle = '#b91c1c';
      c.beginPath();
      c.moveTo(-7.2, -46.8 + bob);
      c.quadraticCurveTo(1.5, -45.2 + bob, 9.2, -46.4 + bob);
      c.lineTo(9.4, -40.8 + bob);
      c.quadraticCurveTo(5.8, -38.8 + bob, 4.6, -38.4 + bob);
      c.quadraticCurveTo(-1.8, -40.0 + bob, -7.2, -42.0 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#7f1d1d';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-6.8, -44.2 + bob); c.lineTo(5.0, -40.5 + bob);
      c.lineTo(9.0, -42.8 + bob);
      c.stroke();

      // Huy hiệu bạc & ngọc xanh nhạt trước bịt mắt
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.arc(5.1, -42.6 + bob, 2.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#99f6e4';
      c.beginPath();
      c.arc(5.1, -42.6 + bob, 1.7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(4.5, -43.1 + bob, 0.55, 0, Math.PI * 2);
      c.fill();

      // 7. Tay trước (đánh thường vung mạnh theo swing)
      c.strokeStyle = skin;
      c.lineWidth = 5.8;
      c.beginPath();
      c.moveTo(9.2, -30 + bob);
      c.lineTo(13.5, -22.5 + bob);
      c.stroke();
      // Băng bắp tay đỏ
      c.strokeStyle = '#b91c1c';
      c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(9.8, -26.8 + bob); c.lineTo(13.8, -28.0 + bob);
      c.stroke();
      // Cẳng tay quấn băng trắng chéo đỏ
      c.strokeStyle = wrapLight;
      c.lineWidth = 5.0;
      c.beginPath();
      c.moveTo(13.5, -22.5 + bob);
      c.lineTo(20.5 + swing, -25.2 + bob - swing * 0.2);
      c.stroke();
      c.strokeStyle = '#b91c1c';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(14.5, -24.4 + bob); c.lineTo(18.0 + swing * 0.6, -22.2 + bob - swing * 0.1);
      c.moveTo(16.8 + swing * 0.4, -25.4 + bob - swing * 0.1); c.lineTo(18.6 + swing * 0.8, -22.8 + bob - swing * 0.15);
      c.stroke();
      drawHand(21.8 + swing, -25.5 + bob - swing * 0.2, 1);

      c.restore();
    },
    championRings: [
      {
        order: 130,
        draw(c, ch, opp, api) {
          if (opp && opp.id === 'leesin' && opp.qMarkTarget === ch && opp.qMarkTimer > 0) {
            const t = performance.now() * 0.01;
            c.strokeStyle = 'rgba(126, 249, 255, 0.92)'; c.lineWidth = 2.8;
            c.beginPath(); c.arc(0, 4, 33, t, t + Math.PI * 1.4); c.stroke();
          }
          if (ch.eMarkedTimer > 0) {
            c.strokeStyle = 'rgba(250, 204, 21, 0.78)'; c.lineWidth = 2;
            c.beginPath(); c.ellipse(0, 5, 29, 14, 0, 0, Math.PI * 2); c.stroke();
          }
        }
      }
    ],
    drawMinionMarks(c, m, api) {
      if (m.eMarkedTimer > 0) {
        c.strokeStyle = 'rgba(250, 204, 21, 0.85)'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(0, 3, 15, 7.5, 0, 0, Math.PI * 2); c.stroke();
      }
      for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
        if (ch && ch.qMarkTarget === m && ch.qMarkTimer > 0) {
          c.strokeStyle = '#7ef9ff'; c.lineWidth = 2.2;
          c.beginPath(); c.ellipse(0, 2, 18, 9, 0, 0, Math.PI * 2); c.stroke();
        }
      }
    },
    groundFx: [
      {
        order: 110,
        draw(ctx, api) {
          for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
            if (ch && ch.alive && ch.id === 'leesin' && ch.qMarkTarget && ch.qMarkTarget.alive && ch.qMarkTimer > 0) {
              ctx.save(); ctx.setLineDash([6, 6]);
              ctx.strokeStyle = 'rgba(126, 249, 255, 0.55)'; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(ch.x, ch.y - 16); ctx.lineTo(ch.qMarkTarget.x, ch.qMarkTarget.y - 14); ctx.stroke();
              ctx.restore();
            }
          }
        }
      }
    ],
    projectiles: {
      sonicWave(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 16;
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(0, 0, 18, -0.95, 0.95); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-7, 0, 13, -0.85, 0.85); ctx.stroke();
        ctx.fillStyle = 'rgba(126, 249, 255, 0.45)';
        ctx.beginPath(); ctx.arc(4, 0, 7, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      tempestSlam(ctx, s, a, api) {
        ctx.strokeStyle = s.isE2 ? `rgba(250, 204, 21, ${a})` : `rgba(251, 146, 60, ${a})`;
        ctx.fillStyle = s.isE2 ? `rgba(250, 204, 21, ${0.14 * a})` : `rgba(249, 115, 22, ${0.18 * a})`;
        ctx.lineWidth = 6 * a;
        const rad = s.r * (1.06 - a * 0.35);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      },
      dragonKick(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 16);
        ctx.strokeStyle = `rgba(249, 115, 22, ${a})`; ctx.shadowColor = '#ea580c'; ctx.shadowBlur = 20;
        ctx.lineWidth = 14 * a;
        ctx.beginPath(); ctx.arc(0, 0, 62, s.angle - 1.2, s.angle + 1.2); ctx.stroke();
        ctx.strokeStyle = `rgba(254, 240, 138, ${a})`; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.arc(0, 0, 52, s.angle - 1.0, s.angle + 1.0); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      leeStrike(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, `rgba(251,191,36,${a})`, s.crit ? 6.5 : 4.5, 44);
      }
    },
    getOverheadStatus(ch, opp, api) {
      return (opp && opp.id === 'leesin' && opp.qMarkTarget === ch && opp.qMarkTimer > 0) ? { priority: 90, text: `SÓNG ÂM (${opp.qMarkTimer.toFixed(1)}s)`, color: '#7ef9ff' } : null;
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.energy / ch.maxEnergy, color: '#facc15' };
    },
    sfx: {
      sonicWave() { this.whoosh(2800, 760, 0.22, 0.25, 3.6); this.tone('sine', 1240, 620, 0.18, 0.15); },
      wardHop() { this.tone('sine', 720, 1340, 0.14, 0.16); this.whoosh(1800, 640, 0.16, 0.22, 2.8); },
      tempest() { this.tone('sawtooth', 160, 52, 0.26, 0.24); this.whoosh(1600, 240, 0.24, 0.26, 1.6); },
      leeKick() { this.tone('sawtooth', 260, 48, 0.36, 0.32); this.whoosh(2400, 220, 0.32, 0.34, 1.5); this.tone('triangle', 740, 180, 0.20, 0.18); },
      martialHit() { this.tone('triangle', 220, 72, 0.12, 0.24); this.whoosh(1600, 420, 0.10, 0.18, 2.2); }
    }
  });
})();