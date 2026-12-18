(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'yasuo',
    label: 'Yasuo',
    info: { role: 'Đấu Sĩ / Chí Mạng', res: 'NHỊP GIÓ', hp: 1000, ad: 66, arm: 34, as: 1.02, spells: ['flash', 'ignite'] },
    growth: { hpG: 85, adG: 3.8, asG: 0.032, armG: 3.5, mrG: 1.8 },
    skills: {
      P: { name: 'Đạo Của Lãng Khách', meta: 'Nội tại | Lá chắn Nhịp tăng theo cấp & 45% Chí mạng', desc: 'Di chuyển và lướt tích tụ Nhịp (tối đa 100). Đầy Nhịp tự kích hoạt Lá Chắn (155 + 14/cấp) trong 2.2s khi chịu sát thương. Tăng tỷ lệ Chí Mạng lên 45%.' },
      Q: { name: 'Bão Kiếm (Q)', meta: 'Hồi: 2.2s | Tích cộng dồn trên cả lính & tướng', desc: 'Đâm kiếm theo hướng chuột gây sát thương vật lý (tăng theo cấp + 100% SMCK). Trúng lính hoặc tướng tích 1 điểm Tụ Bão. Ở 2 cộng dồn, tung Lốc Xoáy Hất Tung 1.1s! Dùng khi đang lướt E sẽ chém xoay vòng tròn.' },
      W: { name: 'Tường Gió (W)', meta: 'Hồi: 14s | Không chặn được đạn Trụ', desc: 'Dựng bức tường gió chặn đứng vật thể bay của tướng (kể cả toàn bộ đòn đánh xa & kỹ năng của Ezreal) và lính đánh xa (không chặn đạn Trụ).' },
      E: { name: 'Quét Kiếm (E)', meta: 'Hồi: 0.5s | Lướt được qua cả Lính & Tướng', desc: 'Lướt xuyên qua tướng địch hoặc lính địch gần con trỏ, gây sát thương phép (tăng theo cấp) và hồi ngay +22 Nhịp. Kết hợp ấn Q khi đang lướt để xoay kiếm vòng tròn.' },
      R: { name: 'Trăn Trối (R)', meta: 'Hồi: 28s | Yêu cầu tướng địch bị Hất Tung', desc: 'Dịch chuyển tới tướng địch đang bị Hất Tung, giữ trên không 1.05s, gây sát thương lớn (tăng theo cấp + 75% SMCK), hồi đầy 100 Nhịp và nhận +40% Xuyên Giáp trong 10s.' }
    },
    portraitBg: '#2b3242',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền hoàng hôn Ionia ấm áp bên trái chuyển sang xanh xám tối bên phải
      const sky = c.createLinearGradient(0, 96, 96, 0);
      sky.addColorStop(0, '#41525a');
      sky.addColorStop(0.32, '#eab366');
      sky.addColorStop(0.55, '#d98a4e');
      sky.addColorStop(0.82, '#3d3948');
      sky.addColorStop(1, '#1c202e');
      c.fillStyle = sky;
      c.fillRect(0, 0, 96, 96);

      const sunGlow = c.createRadialGradient(14, 52, 4, 18, 52, 46);
      sunGlow.addColorStop(0, 'rgba(255, 244, 196, 0.85)');
      sunGlow.addColorStop(0.5, 'rgba(245, 166, 78, 0.42)');
      sunGlow.addColorStop(1, 'rgba(245, 166, 78, 0)');
      c.fillStyle = sunGlow;
      c.fillRect(0, 0, 96, 96);

      // Núi xa mờ ánh chiều
      c.fillStyle = 'rgba(138, 92, 68, 0.42)';
      c.beginPath();
      c.moveTo(0, 74);
      c.lineTo(12, 42);
      c.lineTo(22, 58);
      c.lineTo(36, 48);
      c.lineTo(48, 72);
      c.lineTo(0, 96);
      c.closePath();
      c.fill();

      // Mái hiên gỗ Ionia góc trên phải & đèn lồng / bùa giấy đỏ
      c.fillStyle = '#241e1d';
      c.beginPath();
      c.moveTo(32, 0);
      c.lineTo(96, 0);
      c.lineTo(96, 30);
      c.quadraticCurveTo(64, 12, 32, 16);
      c.closePath();
      c.fill();
      // Dải bùa treo
      c.fillStyle = '#e5e7eb';
      c.fillRect(42, 16, 3, 9);
      c.fillRect(50, 17, 2.8, 8);
      c.fillStyle = '#dc2626';
      c.fillRect(42, 19, 3, 2.4);
      c.fillRect(50, 20, 2.8, 2.2);
      // Đèn lồng đỏ nhỏ bên trái mái hiên
      c.fillStyle = '#ef4444';
      c.beginPath();
      c.arc(28, 34, 3.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fca5a5';
      c.beginPath();
      c.arc(27, 33, 1.1, 0, Math.PI * 2);
      c.fill();

      // Tóc đuôi ngựa lớn ánh tím phớt nắng vàng vươn cao sang phải
      const ponyGrad = c.createLinearGradient(56, 32, 92, 6);
      ponyGrad.addColorStop(0, '#181426');
      ponyGrad.addColorStop(0.55, '#462c5e');
      ponyGrad.addColorStop(1, '#261e38');
      c.fillStyle = ponyGrad;
      c.beginPath();
      c.moveTo(54, 30);
      c.quadraticCurveTo(56, 4, 88, 6);
      c.lineTo(96, 14);
      c.quadraticCurveTo(78, 18, 94, 30);
      c.quadraticCurveTo(74, 36, 58, 36);
      c.closePath();
      c.fill();
      // Ánh hoàng hôn vàng cam hắt dọc đỉnh lọn tóc
      c.strokeStyle = 'rgba(251, 191, 36, 0.58)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(56, 26);
      c.quadraticCurveTo(60, 7, 87, 8);
      c.stroke();
      // Dải tóc tím đậm bên trong
      c.strokeStyle = '#6d458a';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(59, 30);
      c.quadraticCurveTo(67, 15, 89, 17);
      c.stroke();
      // Dây buộc tóc gỗ đồng
      c.fillStyle = '#c4a484';
      c.beginPath();
      c.ellipse(55.5, 32, 4.2, 2.3, -0.45, 0, Math.PI * 2);
      c.fill();

      // Giáp vai thép nhiều tầng hình cánh nhọn (vai trái phía sau bên phải ảnh)
      const drawBladePlate = (pts, baseCol, hiCol) => {
        c.fillStyle = baseCol;
        c.beginPath();
        c.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
        c.closePath();
        c.fill();
        c.strokeStyle = hiCol;
        c.lineWidth = 1.1;
        c.stroke();
      };
      drawBladePlate([62, 56, 73, 18, 79, 54], '#334155', '#94a3b8');
      drawBladePlate([68, 66, 86, 30, 88, 66], '#263547', '#64748b');
      drawBladePlate([64, 70, 82, 42, 92, 68, 76, 84], '#1e293b', '#94a3b8');
      drawBladePlate([64, 74, 74, 52, 86, 76, 74, 96], '#3a4b61', '#cbd5e1');

      // Vai & ngực trần rám nắng với dây đai da chéo ngực
      const skinTorso = c.createLinearGradient(28, 62, 64, 96);
      skinTorso.addColorStop(0, '#e0a27e');
      skinTorso.addColorStop(0.55, '#b87255');
      skinTorso.addColorStop(1, '#7a4232');
      c.fillStyle = skinTorso;
      c.beginPath();
      c.moveTo(24, 68);
      c.quadraticCurveTo(44, 58, 68, 66);
      c.lineTo(68, 96);
      c.lineTo(20, 96);
      c.closePath();
      c.fill();

      // Đổ bóng cơ ngực & dây đai da nâu chéo
      c.fillStyle = 'rgba(72, 34, 26, 0.36)';
      c.beginPath();
      c.ellipse(50, 74, 15, 7, -0.1, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#5c3424';
      c.lineWidth = 4.2;
      c.beginPath();
      c.moveTo(64, 72);
      c.lineTo(31, 96);
      c.stroke();
      c.strokeStyle = '#8b543b';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(63, 71);
      c.lineTo(30, 95);
      c.stroke();

      // Thắt lưng dây thừng bện màu nâu vàng ở mép dưới
      c.strokeStyle = '#92552b';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(28, 93);
      c.quadraticCurveTo(48, 89, 68, 96);
      c.stroke();
      c.strokeStyle = '#c9884c';
      c.lineWidth = 1.8;
      c.setLineDash([4, 3]);
      c.stroke();
      c.setLineDash([]);

      // Cánh tay phải (với băng da nâu đan chéo & giáp cẳng tay thép) ở dưới trái
      c.fillStyle = '#4c261c';
      c.beginPath();
      c.moveTo(12, 76);
      c.lineTo(34, 65);
      c.lineTo(39, 76);
      c.lineTo(18, 90);
      c.closePath();
      c.fill();
      c.fillStyle = '#3c4c63';
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(14, 78);
      c.lineTo(33, 66);
      c.lineTo(37, 72);
      c.lineTo(19, 84);
      c.closePath();
      c.fill();
      c.stroke();

      // Đầu hơi cúi góc cạnh brooding
      c.fillStyle = '#d49674';
      c.beginPath();
      c.moveTo(39, 34);
      c.quadraticCurveTo(37, 47, 44, 57);
      c.lineTo(54, 55);
      c.quadraticCurveTo(58, 44, 57, 34);
      c.closePath();
      c.fill();
      // Bóng tối nửa mặt bên trái/cằm
      c.fillStyle = 'rgba(72, 34, 28, 0.34)';
      c.beginPath();
      c.moveTo(41, 41);
      c.lineTo(57, 41);
      c.lineTo(54, 56);
      c.lineTo(44, 56);
      c.closePath();
      c.fill();
      // Tóc mai & chân tóc chữ M đặc trưng ánh tím
      c.fillStyle = '#1e192b';
      c.beginPath();
      c.moveTo(38, 42);
      c.lineTo(37, 30);
      c.quadraticCurveTo(47, 22, 59, 29);
      c.lineTo(59, 43);
      c.lineTo(54, 34);
      c.lineTo(48, 39);
      c.lineTo(42, 34);
      c.closePath();
      c.fill();
      c.strokeStyle = '#6d458a';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(39, 31);
      c.quadraticCurveTo(47, 24, 57, 30);
      c.stroke();

      // Lông mày cau có, mắt sâu sắc lạnh & vết sẹo ngang mũi
      c.strokeStyle = '#111018';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(40.5, 43);
      c.lineTo(47.2, 45.2);
      c.moveTo(55.5, 43.2);
      c.lineTo(49.5, 45.2);
      c.stroke();
      c.fillStyle = '#fef3c7';
      c.fillRect(42.5, 46, 2.5, 1.3);
      c.fillRect(51.5, 46, 2.3, 1.3);
      c.strokeStyle = '#99473a';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(45, 49.5);
      c.lineTo(52, 51);
      c.stroke();

      // Khăn choàng vải xanh xám dày quấn che thấp dưới cằm & phủ vai
      const cowlGrad = c.createLinearGradient(22, 54, 68, 72);
      c.fillStyle = cowlGrad;
      cowlGrad.addColorStop(0, '#7ea2c7');
      cowlGrad.addColorStop(0.38, '#4a6b91');
      cowlGrad.addColorStop(0.75, '#2b405c');
      cowlGrad.addColorStop(1, '#1c293d');
      c.beginPath();
      c.moveTo(20, 62);
      c.quadraticCurveTo(34, 50, 48, 52);
      c.quadraticCurveTo(61, 48, 72, 56);
      c.lineTo(68, 72);
      c.lineTo(58, 74);
      c.lineTo(52, 68);
      c.lineTo(39, 73);
      c.lineTo(28, 66);
      c.lineTo(21, 70);
      c.closePath();
      c.fill();
      // Nếp gấp vải & viền sáng trên khăn
      c.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(22, 61);
      c.quadraticCurveTo(36, 51, 51, 53);
      c.stroke();
      c.strokeStyle = 'rgba(15, 23, 42, 0.48)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(28, 63);
      c.quadraticCurveTo(46, 56, 65, 62);
      c.moveTo(35, 67);
      c.quadraticCurveTo(49, 61, 63, 66);
      c.stroke();

      // Chuôi katana quấn dây đỏ sẫm & lá chắn thép hình cánh gió góc dưới trái
      c.save();
      c.translate(18, 76);
      c.rotate(0.45);
      // Cán kiếm quấn đỏ
      c.fillStyle = '#7c241d';
      c.fillRect(-16, -2.6, 16, 5.2);
      c.strokeStyle = '#d97757';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-14, -2.4); c.lineTo(-11, 2.4);
      c.moveTo(-9, -2.4); c.lineTo(-6, 2.4);
      c.moveTo(-4, -2.4); c.lineTo(-1, 2.4);
      c.stroke();
      // Núm chuôi bạc
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.arc(-17, 0, 2.8, 0, Math.PI * 2);
      c.fill();
      // Lá chắn thép (tsuba) hai cánh sắc
      c.fillStyle = '#94a3b8';
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, -1);
      c.lineTo(5, -7);
      c.lineTo(7, -2);
      c.lineTo(4, 0);
      c.lineTo(7, 3);
      c.lineTo(4, 6);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();

      // Vài chiếc lá phong đỏ rơi tạo không khí splash art
      c.fillStyle = '#b91c1c';
      c.beginPath(); c.ellipse(11, 46, 3.2, 1.3, 0.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#dc2626';
      c.beginPath(); c.ellipse(84, 86, 3.8, 1.5, -0.4, 0, Math.PI * 2); c.fill();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const s = Math.min(w, h) / 56;
      c.save();
      if (slot === 'P') {
        const bg = c.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#10283f');
        bg.addColorStop(1, '#262338');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, 15, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(-11, 2); c.quadraticCurveTo(0, -12, 11, 2); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#122238';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = '#991b1b'; c.lineWidth = 4.2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-18, 18); c.lineTo(-10, 10); c.stroke();
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 3.8;
        c.beginPath(); c.moveTo(-10, 10); c.lineTo(18, -18); c.stroke();
        c.strokeStyle = '#67e8f9'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(6, -6, 12, 0.5, 4.2); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#102c40';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = '#7fa3c7'; c.lineWidth = 4.2;
        for (let i = -1; i <= 1; i++) {
          c.beginPath(); c.moveTo(i * 13, 18); c.quadraticCurveTo(i * 13 + 7, 0, i * 13, -18); c.stroke();
        }
        c.strokeStyle = '#a5f3fc'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(-2, 16); c.quadraticCurveTo(6, 0, -2, -16); c.stroke();
      } else if (slot === 'E') {
        c.fillStyle = '#18243d';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = '#93c5fd'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-18, 10); c.quadraticCurveTo(0, -16, 18, -6); c.stroke();
        c.beginPath(); c.moveTo(8, -14); c.lineTo(18, -6); c.lineTo(7, 2); c.stroke();
      } else if (slot === 'R') {
        const bg = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.6);
        bg.addColorStop(0, '#3d2835');
        bg.addColorStop(1, '#182230');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = '#f59e0b'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(-18, -14); c.lineTo(18, 14); c.moveTo(18, -14); c.lineTo(-18, 14); c.stroke();
        c.strokeStyle = '#7ef9ff'; c.lineWidth = 2.6;
        c.beginPath(); c.arc(0, 0, 15, 0, Math.PI * 2); c.stroke();
      }
      c.restore();
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1);
      c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 6, 22 * shScale, 11 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.qStacks >= 2) {
        const t = performance.now() * 0.006;
        c.strokeStyle = 'rgba(126, 249, 255, 0.78)'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(0, 2, 31, t, t + Math.PI * 1.25); c.stroke();
        c.beginPath(); c.arc(0, 2, 26, -t * 1.3, -t * 1.3 + Math.PI * 0.9); c.stroke();
      }
      if (ch.shield > 0) {
        c.strokeStyle = 'rgba(147, 243, 255, 0.85)'; c.fillStyle = 'rgba(126, 249, 255, 0.14)'; c.lineWidth = 2.2;
        c.beginPath(); c.arc(0, -18 - ch.airborneZ, 34, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.translate(0, -ch.airborneZ);
      const sc = api.getChampScale(ch), flip = Math.cos(ch.facing) < 0 ? -1 : 1, bob = Math.sin(ch.walkCycle) * 2.5;
      c.scale(flip * sc, sc);

      const wave = Math.sin(performance.now() * 0.008) * 5;
      const stride = Math.sin(ch.walkCycle) * 7;
      const isHurt = ch.hurtFlash > 0;

      // 1. Vỏ kiếm (saya) đeo sau hông, quấn dây đỏ
      c.strokeStyle = '#1f242c';
      c.lineWidth = 4.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-29, -3 + bob);
      c.lineTo(6, -15 + bob);
      c.stroke();
      c.strokeStyle = '#8b2e26';
      c.lineWidth = 4.4;
      c.beginPath();
      c.moveTo(-19, -6.5 + bob);
      c.lineTo(-14, -8.2 + bob);
      c.stroke();

      // 2. Dải khăn choàng xanh xám rách viền bay nhẹ phía sau
      const tailGrad = c.createLinearGradient(-40, -16, -6, -24);
      tailGrad.addColorStop(0, 'rgba(74, 107, 145, 0.72)');
      tailGrad.addColorStop(1, 'rgba(126, 162, 199, 0.92)');
      c.fillStyle = isHurt ? '#ffffff' : tailGrad;
      c.beginPath();
      c.moveTo(-8, -28 + bob);
      c.quadraticCurveTo(-24, -24 + wave * 0.85, -39, -15 + wave * 1.1);
      c.lineTo(-33, -12 + wave * 0.9);
      c.quadraticCurveTo(-21, -17 + wave * 0.4, -7, -20 + bob);
      c.closePath();
      c.fill();

      // 3. Đuôi dây thừng thắt lưng buông sau hông
      c.strokeStyle = '#9b592c';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-6, -13 + bob);
      c.quadraticCurveTo(-15, -7 + wave * 0.3, -18, 1 + wave * 0.4);
      c.stroke();
      c.strokeStyle = '#c9884c';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-8, -12 + bob);
      c.quadraticCurveTo(-13, -6 + wave * 0.25, -14, 2 + wave * 0.35);
      c.stroke();

      // 4. Quần hakama xanh đen ống rộng + xà cạp thép hở mũi chân
      const drawLeg = (lx, ly, tilt) => {
        c.save();
        c.translate(lx, ly);
        c.rotate(tilt);
        // Ống quần hakama rộng
        c.fillStyle = isHurt ? '#ffffff' : '#1b2c47';
        c.beginPath();
        c.ellipse(0, -3, 8.2, 10.5, 0, 0, Math.PI * 2);
        c.fill();
        if (!isHurt) {
          c.fillStyle = 'rgba(84, 122, 166, 0.34)';
          c.beginPath();
          c.ellipse(2, -4, 3.6, 7.5, 0, 0, Math.PI * 2);
          c.fill();
        }
        // Xà cạp thép bảo vệ ống chân
        c.fillStyle = isHurt ? '#ffffff' : '#334155';
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 0.9;
        c.beginPath();
        c.roundRect(-4.6, 1, 9.2, 6.2, 2);
        c.fill();
        c.stroke();
        // Bàn chân trần quấn dây
        c.fillStyle = '#cf926e';
        c.beginPath();
        c.ellipse(2, 8.2, 4.5, 2.2, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#475569';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-1, 6.6);
        c.lineTo(2.5, 8.8);
        c.stroke();
        c.restore();
      };
      drawLeg(-6 - stride * 0.4, -2, 0.16);
      drawLeg(6.5 + stride * 0.4, -1, -0.16);

      // 5. Giáp vai thép nhiều tầng hình cánh nhọn (sau vai trái)
      c.fillStyle = isHurt ? '#ffffff' : '#263447';
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 1.1;
      // Cánh thép cao nhất
      c.beginPath();
      c.moveTo(-9, -29 + bob);
      c.lineTo(-17, -46 + bob);
      c.lineTo(-20, -30 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      // Cánh giữa
      c.fillStyle = isHurt ? '#ffffff' : '#334155';
      c.beginPath();
      c.moveTo(-10, -25 + bob);
      c.lineTo(-23, -38 + bob);
      c.lineTo(-22, -23 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      // Tấm giáp dưới ôm vai
      c.fillStyle = isHurt ? '#ffffff' : '#475569';
      c.beginPath();
      c.moveTo(-7, -27 + bob);
      c.lineTo(-20, -26 + bob);
      c.lineTo(-16, -18 + bob);
      c.lineTo(-7, -19 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // Tay trái sau (giáp cẳng tay thép)
      c.fillStyle = isHurt ? '#ffffff' : '#2b394d';
      c.strokeStyle = '#64748b';
      c.lineWidth = 0.9;
      c.beginPath();
      c.roundRect(-16, -19 + bob, 5, 9, 2);
      c.fill();
      c.stroke();

      // 6. Thân trên: ngực trần săn chắc + dây đai da chéo
      const chestGrad = c.createLinearGradient(-9, -28 + bob, 11, -13 + bob);
      chestGrad.addColorStop(0, '#a8694e');
      chestGrad.addColorStop(0.55, '#d69772');
      chestGrad.addColorStop(1, '#e5aa85');
      c.fillStyle = isHurt ? '#ffffff' : chestGrad;
      c.beginPath();
      c.roundRect(-10.5, -29 + bob, 21, 17, 4.5);
      c.fill();
      if (!isHurt) {
        // Đường nét cơ ngực & bụng
        c.strokeStyle = 'rgba(110, 56, 38, 0.45)';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(0, -25 + bob);
        c.lineTo(0, -15 + bob);
        c.moveTo(-5, -20 + bob);
        c.lineTo(5, -20 + bob);
        c.stroke();
        // Dây đai da nâu chéo ngực
        c.strokeStyle = '#5c3322';
        c.lineWidth = 2.8;
        c.beginPath();
        c.moveTo(-8, -28 + bob);
        c.lineTo(8.5, -14.5 + bob);
        c.stroke();
      }

      // 7. Thắt lưng dây thừng bện màu nâu vàng đậm
      c.fillStyle = isHurt ? '#ffffff' : '#8a4c25';
      c.beginPath();
      c.roundRect(-12, -15.5 + bob, 24, 6.2, 3);
      c.fill();
      if (!isHurt) {
        c.strokeStyle = '#d19252';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-10, -13.5 + bob); c.lineTo(-5, -10.5 + bob);
        c.moveTo(-4, -14.2 + bob); c.lineTo(1, -10.2 + bob);
        c.moveTo(2, -14.2 + bob); c.lineTo(7, -10.2 + bob);
        c.stroke();
        // Nút thắt dây thừng phía trước
        c.fillStyle = '#b46f38';
        c.beginPath();
        c.ellipse(5, -11.5 + bob, 3.6, 2.8, 0.25, 0, Math.PI * 2);
        c.fill();
      }

      // 8. Khăn choàng vải xanh xám dày quấn vai và cổ
      const cowlGrad = c.createLinearGradient(-13, -34 + bob, 13, -24 + bob);
      cowlGrad.addColorStop(0, '#364d6d');
      cowlGrad.addColorStop(0.55, '#54789e');
      cowlGrad.addColorStop(1, '#7ea2c7');
      c.fillStyle = isHurt ? '#ffffff' : cowlGrad;
      c.beginPath();
      c.moveTo(-13.5, -31 + bob);
      c.quadraticCurveTo(0, -37 + bob, 13.5, -30 + bob);
      c.lineTo(11, -24 + bob);
      c.lineTo(4, -27 + bob);
      c.lineTo(-4, -21 + bob);
      c.lineTo(-10, -25 + bob);
      c.closePath();
      c.fill();
      if (!isHurt) {
        c.strokeStyle = 'rgba(226, 232, 240, 0.45)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-10, -31.5 + bob);
        c.quadraticCurveTo(1, -35.5 + bob, 11.5, -30 + bob);
        c.stroke();
      }

      // 9. Tóc đuôi ngựa lớn ánh tím vươn cao phía sau + dây buộc gỗ
      const hairGrad = c.createLinearGradient(-8, -46 + bob, -38, -48 + bob);
      hairGrad.addColorStop(0, '#191528');
      hairGrad.addColorStop(0.5, '#4c3269');
      hairGrad.addColorStop(1, '#241c38');
      c.fillStyle = isHurt ? '#ffffff' : hairGrad;
      c.beginPath();
      c.moveTo(-5, -45 + bob);
      c.quadraticCurveTo(-18, -63 + wave * 0.5, -40, -45 + wave);
      c.quadraticCurveTo(-28, -40 + wave * 0.7, -34, -36 + wave * 0.85);
      c.quadraticCurveTo(-19, -39 + wave * 0.3, -6, -40 + bob);
      c.closePath();
      c.fill();
      if (!isHurt) {
        c.strokeStyle = 'rgba(251, 191, 36, 0.48)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-8, -46 + bob);
        c.quadraticCurveTo(-19, -60 + wave * 0.5, -38, -45 + wave);
        c.stroke();
      }
      c.fillStyle = '#c4a484';
      c.beginPath();
      c.ellipse(-5, -43.5 + bob, 2.2, 3.6, 0.4, 0, Math.PI * 2);
      c.fill();

      // 10. Khuôn mặt góc cạnh & chỏm tóc tối ánh tím
      c.fillStyle = '#d79d79';
      c.beginPath();
      c.arc(1.5, -40.5 + bob, 8.6, 0, Math.PI * 2);
      c.fill();
      // Cằm che nhẹ bởi mép khăn cổ
      c.fillStyle = isHurt ? '#ffffff' : '#4a6b91';
      c.beginPath();
      c.ellipse(1.5, -34.2 + bob, 8.2, 3.6, 0, 0, Math.PI * 2);
      c.fill();
      // Mái tóc đen ánh tím ôm đỉnh đầu
      c.fillStyle = '#1b1629';
      c.beginPath();
      c.arc(-0.5, -43.2 + bob, 9.2, Math.PI * 0.84, Math.PI * 2.12);
      c.lineTo(7, -42 + bob);
      c.lineTo(4, -44 + bob);
      c.lineTo(0, -40.5 + bob);
      c.lineTo(-4, -44 + bob);
      c.closePath();
      c.fill();
      // Lông mày & ánh mắt sắc lạnh
      c.strokeStyle = '#111018';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(2.5, -39.5 + bob);
      c.lineTo(7.5, -38.5 + bob);
      c.stroke();
      c.fillStyle = '#fef3c7';
      c.fillRect(4.5, -37.8 + bob, 2.1, 1.1);

      // 11. Cánh tay phải trước (quấn da nâu + giáp cẳng tay thép) & thanh katana
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.6 * ch.aaSwingDir : 0;
      c.save();
      c.translate(10, -21 + bob);
      c.rotate(-0.45 + swing);
      // Cẳng tay quấn da & giáp thép
      c.fillStyle = '#5c2f23';
      c.fillRect(-7, -3, 7, 6);
      c.fillStyle = '#3f5168';
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 0.8;
      c.fillRect(-6, -3.5, 6, 3.2);
      c.strokeRect(-6, -3.5, 6, 3.2);

      // Hào quang gió mờ quanh lưỡi kiếm
      c.strokeStyle = 'rgba(155, 240, 255, 0.45)';
      c.lineWidth = 6;
      c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(26, -5, 50, -12); c.stroke();
      // Lưỡi katana thép sáng cong nhẹ
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 3.8;
      c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(26, -5, 50, -12); c.stroke();
      c.strokeStyle = '#f1f5f9';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(4, -0.6); c.quadraticCurveTo(26, -5.6, 50, -12.4); c.stroke();
      // Lá chắn thép (tsuba) hai cánh sắc đặc trưng
      c.fillStyle = '#94a3b8';
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(1, -1);
      c.lineTo(3, -6.5);
      c.lineTo(5.8, -2);
      c.lineTo(3.5, 0);
      c.lineTo(5.6, 4.5);
      c.lineTo(2, 5.5);
      c.closePath();
      c.fill();
      c.stroke();
      // Cán kiếm dài quấn dây đỏ sẫm & núm chuôi bạc
      c.fillStyle = '#8b261d';
      c.fillRect(-13, -2, 14, 4);
      c.strokeStyle = '#e08b6f';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-11, -2); c.lineTo(-8, 2);
      c.moveTo(-7, -2); c.lineTo(-4, 2);
      c.moveTo(-3, -2); c.lineTo(0, 2);
      c.stroke();
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.arc(-14, 0, 2.2, 0, Math.PI * 2);
      c.fill();

      c.restore();
      c.restore();
    },
    championRings: [
      {
        order: 10,
        draw(c, ch, opp, api) {
        if (opp && opp.id === 'yasuo' && opp.eTargetImmunity > 0) {
          const frac = opp.eTargetImmunity / 4.2;
          c.strokeStyle = 'rgba(148, 163, 184, 0.55)'; c.lineWidth = 2;
          c.beginPath(); c.arc(0, 4, 29, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); c.stroke();
        }
        }
      }
    ],
    drawMinionMarks(c, m, api) {
      if (m.eImmunity > 0 && api.getPlayer() && api.getPlayer().id === 'yasuo') {
        const frac = m.eImmunity / 4.2;
        c.strokeStyle = 'rgba(148, 163, 184, 0.55)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(0, 2, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); c.stroke();
      }
    },
    collectRenderItems(renderList, ctx, api) {
      for (const w of api.state.windWalls) {
        renderList.push({
          y: w.cy,
          draw: () => {
            ctx.save();
            const alpha = clamp(w.life / 0.5, 0, 1);
            ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 * alpha})`; ctx.lineWidth = 10; ctx.lineCap = 'round';
            ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 16;
            ctx.beginPath(); ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); ctx.stroke();
            const grad = ctx.createLinearGradient(w.cx, w.cy - 44, w.cx, w.cy + 6);
            grad.addColorStop(0, `rgba(165, 243, 252, ${0.08 * alpha})`);
            grad.addColorStop(0.6, `rgba(56, 189, 248, ${0.46 * alpha})`);
            grad.addColorStop(1, `rgba(224, 242, 254, ${0.75 * alpha})`);
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); ctx.lineTo(w.x2, w.y2 - 44); ctx.lineTo(w.x1, w.y1 - 44); ctx.closePath(); ctx.fill();
            ctx.shadowBlur = 0; ctx.restore();
          }
        });
      }
    },
    projectiles: {
      tornado(ctx, p, api) {
        for (let r = 0; r < 4; r++) {
          const rad = 16 + r * 8, oy = -r * 13;
          ctx.strokeStyle = `rgba(186, 246, 255, ${0.82 - r * 0.14})`; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(Math.sin(p.spin + r) * 4, oy, rad, rad * 0.45, 0, p.spin + r, p.spin + r + Math.PI * 1.45); ctx.stroke();
        }
      }
    },
    slashFx: {
      katana(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(255,215,90,${a})` : `rgba(126,249,255,${a})`, s.crit ? 6.5 : 4.5, 44);
      },
      thrust(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(165, 243, 252, ${a})`; ctx.lineWidth = 8 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
      },
      eqSpin(ctx, s, a, api) {
        ctx.strokeStyle = s.q3 ? `rgba(126, 249, 255, ${a})` : `rgba(147, 197, 253, ${a})`; ctx.lineWidth = s.q3 ? 9 : 6;
        ctx.beginPath(); ctx.arc(s.x, s.y - 10, s.r * (1.1 - a * 0.2), 0, Math.PI * 2); ctx.stroke();
      },
      ultSlash(ctx, s, a, api) {
        ctx.translate(s.x, s.y); ctx.rotate(s.angle); ctx.strokeStyle = `rgba(254, 240, 138, ${a})`; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-54, 0); ctx.lineTo(54, 0); ctx.stroke();
      }
    },
    getResourceBar(ch, hpPct, api) {
      return { pct: ch.flow / 100, color: ch.flow >= 100 ? '#ffffff' : '#38bdf8' };
    },
    sfx: {
      tornado() { this.whoosh(420, 1450, 0.45, 0.28, 3.8); this.tone('sine', 260, 520, 0.35, 0.11); },
      windWall() { this.whoosh(950, 220, 0.5, 0.3, 1.5); this.tone('sine', 520, 780, 0.22, 0.12); },
      yasuoUlt() {
        this.whoosh(600, 2600, 0.4, 0.32, 2.2);
        for (let i = 0; i < 4; i++) setTimeout(() => this.slash(true), i * 160);
        setTimeout(() => this.tone('sawtooth', 180, 52, 0.38, 0.26), 680);
      }
    }
  });
})();