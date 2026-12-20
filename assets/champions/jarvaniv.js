(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawDemacianFlag(c, f) {
    c.save(); c.translate(f.x, f.y);
    const alpha = clamp(f.life / 0.8, 0, 1);
    c.globalAlpha = alpha;
    c.strokeStyle = 'rgba(250, 204, 21, 0.35)'; c.lineWidth = 1.6; c.setLineDash([7, 6]);
    c.beginPath(); c.arc(0, 0, 240, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 4, 15, 7.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fbbf24'; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(0, 3, 20, 10, 0, 0, Math.PI * 2); c.stroke();

    const dropY = f.dropAnim > 0 ? (f.dropAnim / 0.16) * 58 : 0;
    c.translate(0, -dropY);

    c.strokeStyle = '#ca8a04'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -64); c.stroke();
    c.fillStyle = '#fde047';
    c.beginPath(); c.moveTo(0, -76); c.lineTo(6, -62); c.lineTo(0, -56); c.lineTo(-6, -62); c.closePath(); c.fill();

    const wave = Math.sin(performance.now() * 0.011) * 4;
    c.fillStyle = '#1e3a8a';
    c.beginPath();
    c.moveTo(1, -60); c.quadraticCurveTo(18, -58 + wave * 0.5, 30, -55 + wave);
    c.lineTo(25, -36 + wave); c.lineTo(31, -24 + wave);
    c.quadraticCurveTo(15, -28 + wave * 0.4, 1, -28); c.closePath(); c.fill();
    c.strokeStyle = '#facc15'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#fde047';
    c.beginPath(); c.moveTo(10, -47); c.lineTo(18, -42 + wave * 0.4); c.lineTo(10, -37); c.closePath(); c.fill();
    c.restore();
  }

  function drawCataclysmPillar(c, x, y, h, w, alpha) {
    c.save(); c.translate(x, y); c.globalAlpha = alpha;
    c.fillStyle = 'rgba(10, 8, 6, 0.5)';
    c.beginPath(); c.ellipse(0, 5, w * 0.65, w * 0.32, 0, 0, Math.PI * 2); c.fill();
    const rg = c.createLinearGradient(-w / 2, -h, w / 2, 4);
    rg.addColorStop(0, '#92400e');
    rg.addColorStop(0.35, '#78716c');
    rg.addColorStop(0.75, '#44403c');
    rg.addColorStop(1, '#292524');
    c.fillStyle = rg;
    c.beginPath();
    c.moveTo(-w * 0.55, 5);
    c.lineTo(-w * 0.42, -h * 0.72);
    c.lineTo(-w * 0.1, -h);
    c.lineTo(w * 0.36, -h * 0.8);
    c.lineTo(w * 0.55, 5);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(250, 204, 21, 0.72)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-w * 0.1, -h + 2); c.lineTo(w * 0.05, -h * 0.4); c.lineTo(-w * 0.12, 3); c.stroke();
    c.restore();
  }

  function drawHornSpike(c, bx1, by1, bx2, by2, cx, cy, tx, ty, hurt) {
    const hg = c.createLinearGradient(bx1, by1, tx, ty);
    if (hurt) {
      hg.addColorStop(0, '#ffffff');
      hg.addColorStop(1, '#fef3c7');
    } else {
      hg.addColorStop(0, '#3f3f46');
      hg.addColorStop(0.45, '#18181b');
      hg.addColorStop(1, '#09090b');
    }
    c.fillStyle = hg;
    c.beginPath();
    c.moveTo(bx1, by1);
    c.quadraticCurveTo(cx, cy, tx, ty);
    c.quadraticCurveTo(cx + (bx2 - bx1) * 0.45, cy + (by2 - by1) * 0.45, bx2, by2);
    c.closePath();
    c.fill();
    if (!hurt) {
      c.strokeStyle = '#71717a';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(bx1, by1);
      c.quadraticCurveTo(cx, cy, tx, ty);
      c.stroke();
      // Đế đồng vàng gắn sừng
      c.strokeStyle = '#d97706';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(bx1, by1);
      c.lineTo(bx2, by2);
      c.stroke();
    }
  }

  window.registerChampion({
    id: 'jarvaniv',
    label: 'Jarvan IV',
    info: { role: 'Đấu Sĩ / Mở Giao Tranh', res: 'NĂNG LƯỢNG', hp: 1070, ad: 67, arm: 37, as: 0.84, spells: ['flash', 'ignite'] },
    growth: { hpG: 92, adG: 4.0, asG: 0.029, armG: 3.8, mrG: 1.9 },
    skills: {
      P: { name: 'Thương Thuật', meta: 'Nội tại | +8% Máu hiện tại thành ST vật lý', desc: 'Đòn đánh thường đầu tiên lên mỗi mục tiêu (tướng hoặc lính) gây thêm sát thương vật lý bằng 8% Máu hiện tại của mục tiêu (hồi 6s trên tướng địch, 3s trên lính).' },
      Q: { name: 'Giáng Long Kích (Q)', meta: 'Hồi: 6.0s | 45 NL | Phá 22% Giáp & Combo E-Q Hất Tung', desc: 'Đâm thương theo đường thẳng (280 px) gây sát thương vật lý (tăng theo cấp + 110% SMCK) và giảm 22% Giáp địch trong 3.5s. Nếu mũi thương chạm vào Hoàng Kỳ Demacia (E), Jarvan lao tới lá cờ, Hất Tung mọi kẻ địch trên đường đi trong 0.85s!' },
      W: { name: 'Hoàng Kim Giáp (W)', meta: 'Hồi: 10s | 30 NL | Làm chậm 32% & Tạo Lá Chắn', desc: 'Phóng hào quang hoàng kim (185 px) làm chậm kẻ địch xung quanh 32% trong 2s và tạo Lá Chắn (95 + 10/cấp, cộng thêm 45 + 1.5% Máu tối đa khi trúng tướng địch) trong 3.5s.' },
      E: { name: 'Hoàng Kỳ Demacia (E)', meta: 'Hồi: 11s | 55 NL | Nội tại +16% TĐĐ & Hào quang +16% TĐĐ', desc: 'Nội tại: Tăng vĩnh viễn +16% Tốc Độ Đánh. Kích hoạt: Phóng cờ Demacia (tầm 340 px) gây sát thương phép diện rộng. Cờ tồn tại 7.5s, tăng thêm +16% Tốc Độ Đánh (tổng +32%) khi đứng gần và là điểm neo cho combo E-Q!' },
      R: { name: 'Đại Địa Chấn (R)', meta: 'Hồi: 30s | 80 NL | Nhốt kẻ địch trong đấu trường 3.5s', desc: 'Nhảy không thể cản phá tới tướng địch (tầm 340 px) gây sát thương vật lý lớn (tăng theo cấp + 125% SMCK) và dựng vòng địa hình đất đá không thể đi bộ vượt qua trong 3.5s. Ấn R lần hai để phá tường sớm!' }
    },
    portraitBg: '#3b1f0d',
    drawPortrait(c) {
      c.save();
      c.beginPath(); c.rect(0, 0, 96, 96); c.clip();

      // Nền chiến trường khói lửa cam - nâu sẫm
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#2a2422');
      bg.addColorStop(0.45, '#59331c');
      bg.addColorStop(0.8, '#b45309');
      bg.addColorStop(1, '#f59e0b');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Hào quang lửa phía dưới bên trái
      const glow = c.createRadialGradient(26, 86, 4, 34, 80, 56);
      glow.addColorStop(0, 'rgba(253, 186, 116, 0.85)');
      glow.addColorStop(0.45, 'rgba(234, 88, 12, 0.42)');
      glow.addColorStop(1, 'rgba(28, 25, 23, 0)');
      c.fillStyle = glow;
      c.fillRect(0, 0, 96, 96);

      // Lá cờ xanh lam xám (slate-teal) & sọc trắng xám bay phía sau
      c.fillStyle = '#1f4959';
      c.beginPath();
      c.moveTo(0, 12);
      c.quadraticCurveTo(32, 0, 62, 14);
      c.quadraticCurveTo(82, 22, 96, 16);
      c.lineTo(96, 42);
      c.quadraticCurveTo(72, 46, 42, 34);
      c.quadraticCurveTo(18, 26, 0, 40);
      c.closePath();
      c.fill();

      c.fillStyle = '#c8d6dc';
      c.beginPath();
      c.moveTo(0, 20);
      c.quadraticCurveTo(30, 8, 60, 21);
      c.quadraticCurveTo(80, 29, 96, 24);
      c.lineTo(96, 33);
      c.quadraticCurveTo(74, 37, 45, 26);
      c.quadraticCurveTo(20, 17, 0, 29);
      c.closePath();
      c.fill();

      // Bóng nếp gấp cờ
      c.fillStyle = 'rgba(15, 23, 42, 0.35)';
      c.beginPath();
      c.moveTo(0, 29);
      c.quadraticCurveTo(28, 20, 56, 30);
      c.lineTo(96, 38);
      c.lineTo(96, 44);
      c.quadraticCurveTo(60, 41, 30, 34);
      c.lineTo(0, 42);
      c.closePath();
      c.fill();

      // Cán thương Drakebane chạy chéo phía sau vai/đầu
      c.save();
      c.strokeStyle = '#1c1917'; c.lineWidth = 6.5;
      c.beginPath(); c.moveTo(0, 74); c.lineTo(96, 10); c.stroke();
      c.strokeStyle = '#78716c'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, 72); c.lineTo(96, 8); c.stroke();
      // Vòng đồng trên cán thương phía trên phải
      c.fillStyle = '#44403c';
      c.beginPath(); c.ellipse(81, 20, 4.8, 3, -0.58, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d97706'; c.lineWidth = 1; c.stroke();
      c.restore();

      // Vòng mũ/cổ giáp đồng tối cong phía sau đầu
      const hoodG = c.createLinearGradient(34, 8, 72, 54);
      hoodG.addColorStop(0, '#57534e');
      hoodG.addColorStop(0.5, '#292524');
      hoodG.addColorStop(1, '#1c1917');
      c.fillStyle = hoodG;
      c.beginPath();
      c.moveTo(32, 34);
      c.quadraticCurveTo(44, 10, 65, 18);
      c.quadraticCurveTo(75, 29, 71, 56);
      c.lineTo(48, 56);
      c.closePath();
      c.fill();
      c.strokeStyle = '#92400e'; c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(39, 19); c.quadraticCurveTo(60, 14, 67, 36);
      c.stroke();

      // Hàng gai sắt đen xòe ra sau vương miện
      const finData = [
        [30, 32, 16, 10, 33, 24],
        [33, 27, 23, 5, 39, 21],
        [38, 23, 33, 3, 45, 20],
        [44, 21, 44, 3, 50, 20]
      ];
      for (const [x1, y1, tx, ty, x2, y2] of finData) {
        c.fillStyle = '#18181b';
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(tx, ty); c.lineTo(x2, y2); c.closePath(); c.fill();
        c.strokeStyle = '#71717a'; c.lineWidth = 0.7;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(tx, ty); c.stroke();
      }

      // Thân áo da/xích sẫm & cổ giáp dưới
      c.fillStyle = '#1f1613';
      c.beginPath(); c.moveTo(10, 96); c.lineTo(24, 62); c.lineTo(66, 62); c.lineTo(96, 96); c.closePath(); c.fill();
      const gorgetG = c.createLinearGradient(26, 62, 62, 82);
      gorgetG.addColorStop(0, '#78350f');
      gorgetG.addColorStop(0.5, '#d97706');
      gorgetG.addColorStop(1, '#451a03');
      c.fillStyle = gorgetG;
      c.beginPath(); c.moveTo(28, 66); c.lineTo(44, 78); c.lineTo(60, 64); c.lineTo(54, 82); c.lineTo(34, 82); c.closePath(); c.fill();

      // Gai sừng thép đen lớn từ giáp vai phải (phía bên phải khung)
      drawHornSpike(c, 70, 56, 76, 66, 84, 48, 95, 32, false);
      drawHornSpike(c, 75, 66, 78, 76, 88, 62, 96, 52, false);
      drawHornSpike(c, 74, 78, 75, 87, 86, 78, 96, 72, false);

      // Giáp vai vàng đồng lớn nhiều lớp
      const pauldronG = c.createLinearGradient(52, 48, 86, 94);
      pauldronG.addColorStop(0, '#fef08a');
      pauldronG.addColorStop(0.35, '#f59e0b');
      pauldronG.addColorStop(0.75, '#b45309');
      pauldronG.addColorStop(1, '#451a03');
      c.fillStyle = pauldronG;
      c.beginPath();
      c.moveTo(52, 62);
      c.quadraticCurveTo(64, 46, 80, 54);
      c.quadraticCurveTo(89, 70, 82, 96);
      c.lineTo(49, 96);
      c.quadraticCurveTo(47, 76, 52, 62);
      c.closePath();
      c.fill();
      c.strokeStyle = '#451a03'; c.lineWidth = 1.4; c.stroke();
      // Đường khắc chia lớp giáp vai
      c.strokeStyle = '#78350f'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(54, 67); c.quadraticCurveTo(70, 58, 83, 66); c.stroke();
      c.beginPath(); c.moveTo(53, 81); c.quadraticCurveTo(69, 72, 83, 79); c.stroke();
      // Phản chiếu viền vàng sáng
      c.strokeStyle = 'rgba(254, 240, 138, 0.78)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(58, 56); c.quadraticCurveTo(70, 50, 78, 57); c.stroke();

      // Cổ
      c.fillStyle = '#8b573b';
      c.fillRect(36, 58, 16, 14);
      c.fillStyle = 'rgba(28, 25, 23, 0.45)';
      c.fillRect(36, 58, 16, 5);

      // Khuôn mặt góc cạnh, mày cau, không râu khối
      const faceG = c.createLinearGradient(31, 38, 57, 68);
      faceG.addColorStop(0, '#c88c68');
      faceG.addColorStop(0.55, '#e2ab87');
      faceG.addColorStop(1, '#9d6243');
      c.fillStyle = faceG;
      c.beginPath();
      c.moveTo(32, 41);
      c.lineTo(56, 39);
      c.lineTo(55, 55);
      c.lineTo(48, 66);
      c.lineTo(42, 68);
      c.lineTo(35, 64);
      c.lineTo(32, 54);
      c.closePath();
      c.fill();

      // Bóng dưới chân mày & gò má
      c.fillStyle = 'rgba(69, 26, 3, 0.36)';
      c.beginPath();
      c.moveTo(32, 42); c.lineTo(55, 40); c.lineTo(54, 49); c.lineTo(32, 49); c.closePath();
      c.fill();
      c.fillStyle = 'rgba(249, 115, 22, 0.25)';
      c.beginPath(); c.moveTo(34, 54); c.lineTo(38, 64); c.lineTo(42, 66); c.lineTo(39, 57); c.closePath(); c.fill();

      // Đôi mắt xanh lam sắc lạnh
      c.fillStyle = '#0f172a';
      c.fillRect(35.5, 47.5, 5.5, 2.2);
      c.fillRect(46.5, 47.2, 6.2, 2.2);
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.arc(38.2, 48.6, 1.3, 0, Math.PI * 2); c.arc(49.4, 48.3, 1.35, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e0f2fe';
      c.beginPath(); c.arc(38.5, 48.3, 0.55, 0, Math.PI * 2); c.arc(49.7, 48.0, 0.55, 0, Math.PI * 2); c.fill();

      // Lông mày cau
      c.strokeStyle = '#1c1917'; c.lineWidth = 2.1; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(34.5, 45.2); c.lineTo(41.5, 47.2);
      c.moveTo(53.5, 44.8); c.lineTo(45.5, 47.2);
      c.stroke();

      // Sống mũi & miệng mím nghiêm nghị
      c.strokeStyle = '#8b573b'; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(43.2, 47.5); c.lineTo(42, 55.2); c.lineTo(44.5, 56); c.stroke();
      c.fillStyle = '#f0c2a0';
      c.beginPath(); c.moveTo(43.2, 48); c.lineTo(42.3, 54.5); c.lineTo(43.7, 54.2); c.closePath(); c.fill();
      c.strokeStyle = '#6c3c27'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(38.2, 60.5); c.quadraticCurveTo(43, 59.3, 48.2, 60.6); c.stroke();
      c.strokeStyle = 'rgba(28, 25, 23, 0.45)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(40.5, 62.7); c.lineTo(45.8, 62.6); c.stroke();

      // Vương miện vàng gai nhọn & tấm che má ôm mặt
      const crownG = c.createLinearGradient(25, 14, 62, 58);
      crownG.addColorStop(0, '#fef08a');
      crownG.addColorStop(0.38, '#eab308');
      crownG.addColorStop(0.76, '#b45309');
      crownG.addColorStop(1, '#451a03');
      c.fillStyle = crownG;
      c.beginPath();
      c.moveTo(30, 42);
      c.lineTo(24, 23);
      c.lineTo(35, 32);
      c.lineTo(35, 19);
      c.lineTo(41, 29);
      c.lineTo(43.5, 11);
      c.lineTo(47.5, 28);
      c.lineTo(54, 17);
      c.lineTo(54, 30);
      c.lineTo(64, 19);
      c.lineTo(58, 41);
      // Tấm che má phải (sát mặt)
      c.lineTo(61, 55);
      c.lineTo(53, 66);
      c.lineTo(51, 56);
      c.lineTo(54, 43);
      // Gờ mày chữ V
      c.lineTo(43.5, 45);
      c.lineTo(34, 44);
      // Tấm che má trái
      c.lineTo(35, 57);
      c.lineTo(31, 64);
      c.lineTo(28, 53);
      c.closePath();
      c.fill();
      c.strokeStyle = '#451a03'; c.lineWidth = 1.25; c.stroke();

      // Đường gờ sáng trên vương miện
      c.strokeStyle = 'rgba(254, 249, 195, 0.85)'; c.lineWidth = 1;
      c.beginPath();
      c.moveTo(30, 41); c.lineTo(43.5, 43.2); c.lineTo(57, 40);
      c.moveTo(43.5, 12.5); c.lineTo(43.5, 24);
      c.stroke();

      // Ngọc sapphire xanh lớn giữa trán
      c.fillStyle = '#0c4a6e';
      c.beginPath(); c.moveTo(43.5, 24); c.lineTo(48, 33); c.lineTo(43.5, 41); c.lineTo(39, 33); c.closePath(); c.fill();
      c.fillStyle = '#0ea5e9';
      c.beginPath(); c.moveTo(43.5, 26); c.lineTo(46.8, 33); c.lineTo(43.5, 39.2); c.lineTo(40.2, 33); c.closePath(); c.fill();
      c.fillStyle = '#bae6fd';
      c.beginPath(); c.moveTo(43.5, 26.5); c.lineTo(45.5, 32); c.lineTo(43.5, 33.5); c.lineTo(41.5, 32); c.closePath(); c.fill();

      // Găng tay giáp vàng có vuốt nắm cán thương phía dưới trái khung hình
      c.save();
      c.translate(16, 66);
      c.rotate(-0.56);
      // Cẳng găng vàng
      const vg = c.createLinearGradient(-16, -4, 6, 16);
      vg.addColorStop(0, '#f59e0b');
      vg.addColorStop(0.6, '#b45309');
      vg.addColorStop(1, '#451a03');
      c.fillStyle = vg;
      c.beginPath(); c.moveTo(-18, 2); c.lineTo(4, -5); c.lineTo(6, 7); c.lineTo(-14, 15); c.closePath(); c.fill();
      c.strokeStyle = '#451a03'; c.lineWidth = 1.1; c.stroke();
      // Vuốt sắt đen trên găng tay
      c.fillStyle = '#18181b';
      for (let k = 0; k < 3; k++) {
        const ox = -11 + k * 5;
        c.beginPath(); c.moveTo(ox, 9 - k); c.lineTo(ox - 2, 19 - k); c.lineTo(ox + 3.5, 8 - k); c.closePath(); c.fill();
      }
      // Ngón tay bọc giáp nắm thương
      c.fillStyle = '#52525b';
      c.beginPath(); c.ellipse(2, -1, 5.5, 4.2, 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#facc15';
      c.fillRect(-1, -4, 2, 4); c.fillRect(3, -3.5, 2, 4);
      // Đuôi lưỡi thương thép tối kèm ngọc xanh lấp ló góc trái dưới
      c.fillStyle = '#334155';
      c.beginPath(); c.moveTo(-26, -3); c.lineTo(-3, -6); c.lineTo(-3, 5); c.lineTo(-26, 7); c.closePath(); c.fill();
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(-26, -3); c.lineTo(-3, -6); c.stroke();
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.ellipse(-12, 0, 3.6, 2, 0, 0, Math.PI * 2); c.fill();
      c.restore();

      // Tia lửa bay nhẹ tăng chất splash art
      const sparks = [[11, 22, 1.4], [24, 44, 1.1], [76, 15, 1.2], [86, 42, 1.5], [14, 86, 1.6], [62, 88, 1.2], [88, 86, 1.1]];
      for (const [sx, sy, sr] of sparks) {
        c.fillStyle = 'rgba(253, 224, 71, 0.85)';
        c.beginPath(); c.arc(sx, sy, sr, 0, Math.PI * 2); c.fill();
      }

      // Viền tối vignette nhẹ quanh khung chân dung
      const vig = c.createRadialGradient(48, 46, 30, 48, 48, 68);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(12, 10, 9, 0.55)');
      c.fillStyle = vig;
      c.fillRect(0, 0, 96, 96);

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      if (slot === 'P') {
        c.fillStyle = '#3b2408';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 38); c.lineTo(36, 12); c.stroke(); c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(38, 10); c.lineTo(25, 13); c.lineTo(35, 23); c.closePath(); c.fill(); c.strokeStyle = '#f97316'; c.lineWidth = 2; c.beginPath(); c.arc(32, 16, 10, 0, Math.PI * 2); c.stroke();
      } else if (slot === 'Q') {
        c.fillStyle = '#3d2108';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 48); c.lineTo(44, 12); c.stroke(); c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(49, 7); c.lineTo(30, 12); c.lineTo(44, 26); c.closePath(); c.fill(); c.strokeStyle = '#f97316'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 34); c.lineTo(36, 12); c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#362609';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.arc(28, 28, 18, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(250, 204, 21, 0.34)'; c.fill(); c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(18, 18); c.lineTo(38, 18); c.lineTo(35, 34); c.lineTo(28, 42); c.lineTo(21, 34); c.closePath(); c.fill(); c.strokeStyle = '#fde047'; c.lineWidth = 2; c.stroke();
      } else if (slot === 'E') {
        c.fillStyle = '#10244a';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fde047'; c.lineWidth = 4; c.beginPath(); c.moveTo(18, 48); c.lineTo(18, 10); c.stroke(); c.fillStyle = '#2563eb'; c.beginPath(); c.moveTo(20, 12); c.lineTo(44, 17); c.lineTo(39, 27); c.lineTo(44, 36); c.lineTo(20, 34); c.closePath(); c.fill(); c.strokeStyle = '#facc15'; c.lineWidth = 1.6; c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#361909';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#d97706'; c.lineWidth = 5; c.beginPath(); c.arc(28, 30, 17, 0, Math.PI * 2); c.stroke(); c.strokeStyle = '#fde047'; c.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; c.beginPath(); c.moveTo(28 + Math.cos(a) * 11, 30 + Math.sin(a) * 11); c.lineTo(28 + Math.cos(a) * 20, 30 + Math.sin(a) * 20); c.stroke(); } c.fillStyle = '#fef08a'; c.beginPath(); c.arc(28, 30, 4, 0, Math.PI * 2); c.fill();
      }
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y); api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch), shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.48)'; c.beginPath(); c.ellipse(0, 7, 26 * shScale, 12.5 * shScale, 0, 0, Math.PI * 2); c.fill();
      if (ch.shield > 0) {
        c.strokeStyle = 'rgba(253, 224, 71, 0.92)'; c.fillStyle = 'rgba(250, 204, 21, 0.16)'; c.lineWidth = 2.6;
        c.beginPath(); c.arc(0, -18 - ch.airborneZ, 36, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.4;
      const stride = Math.sin(ch.walkCycle) * 7.2;
      const wave = Math.sin(performance.now() * 0.0085) * 5.8;
      const hurt = ch.hurtFlash > 0;
      const nearFlag = api.isNearJ4Flag(ch);
      c.scale(flip * sc, sc);

      // 1) Áo choàng xanh lam xám (slate-teal) sọc trắng xám bay phía sau
      const capeG = c.createLinearGradient(-44, -12, -6, -34);
      if (hurt) {
        capeG.addColorStop(0, '#ffffff');
        capeG.addColorStop(1, '#fef3c7');
      } else {
        capeG.addColorStop(0, '#183642');
        capeG.addColorStop(0.5, '#2b6679');
        capeG.addColorStop(1, '#1d4554');
      }
      c.fillStyle = capeG;
      c.beginPath();
      c.moveTo(-7, -36 + bob);
      c.quadraticCurveTo(-26, -29 + wave * 0.75, -45, -13 + wave * 1.15);
      c.lineTo(-37, -5 + wave * 1.0);
      c.lineTo(-42, 1 + wave * 0.95);
      c.quadraticCurveTo(-22, -4 + wave * 0.55, -8, -19 + bob);
      c.closePath();
      c.fill();
      if (!hurt) {
        // Dải sọc trắng xám trên áo choàng
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.moveTo(-9, -31 + bob);
        c.quadraticCurveTo(-26, -23 + wave * 0.75, -42, -9 + wave * 1.05);
        c.lineTo(-39, -3.5 + wave * 0.95);
        c.quadraticCurveTo(-24, -15 + wave * 0.65, -9, -25 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = '#ca8a04'; c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-7, -36 + bob);
        c.quadraticCurveTo(-26, -29 + wave * 0.75, -45, -13 + wave * 1.15);
        c.stroke();
      }

      // 2) Chân sau (đổ bóng tối tạo chiều sâu)
      const backLegX = 6 + stride * 0.42;
      c.fillStyle = hurt ? '#ffffff' : '#1f1715';
      c.beginPath(); c.ellipse(backLegX, -6, 6.2, 9.5, -0.18, 0, Math.PI * 2); c.fill();
      // Giáp đùi sau vàng đồng tối
      c.fillStyle = hurt ? '#ffffff' : '#92400e';
      c.beginPath();
      c.moveTo(backLegX - 6, -15 + bob * 0.5); c.lineTo(backLegX + 7, -14 + bob * 0.5);
      c.lineTo(backLegX + 6, -3); c.lineTo(backLegX - 5, -4); c.closePath(); c.fill();
      // Ống chân + gai sắt sau
      c.fillStyle = hurt ? '#ffffff' : '#292524';
      c.fillRect(backLegX - 3, -3, 8, 9);
      c.fillStyle = hurt ? '#ffffff' : '#b45309';
      c.beginPath(); c.moveTo(backLegX - 4, 2); c.lineTo(backLegX + 10, 4); c.lineTo(backLegX + 7, 8); c.lineTo(backLegX - 4, 8); c.closePath(); c.fill();

      // 3) Chân trước + giáp đùi vàng đồng & ống chân có gai vây cá mập đen
      const frontLegX = -5 - stride * 0.42;
      c.fillStyle = hurt ? '#ffffff' : '#261b18';
      c.beginPath(); c.ellipse(frontLegX, -6, 6.8, 10, 0.16, 0, Math.PI * 2); c.fill();
      if (!hurt) {
        // Gai sắt cong sau bắp chân trước
        c.fillStyle = '#18181b';
        c.beginPath(); c.moveTo(frontLegX - 4, -7); c.lineTo(frontLegX - 13, -10); c.lineTo(frontLegX - 4, -3); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(frontLegX - 5, -2); c.lineTo(frontLegX - 14, -2); c.lineTo(frontLegX - 4, 2); c.closePath(); c.fill();
        c.strokeStyle = '#71717a'; c.lineWidth = 0.7;
        c.beginPath(); c.moveTo(frontLegX - 4, -7); c.lineTo(frontLegX - 13, -10); c.stroke();
      }
      const cuisseG = c.createLinearGradient(frontLegX - 7, -17, frontLegX + 8, -2);
      if (hurt) {
        cuisseG.addColorStop(0, '#ffffff');
        cuisseG.addColorStop(1, '#fef3c7');
      } else {
        cuisseG.addColorStop(0, '#fef08a');
        cuisseG.addColorStop(0.42, '#eab308');
        cuisseG.addColorStop(0.85, '#92400e');
        cuisseG.addColorStop(1, '#451a03');
      }
      c.fillStyle = cuisseG;
      c.beginPath();
      c.moveTo(frontLegX - 7, -17 + bob * 0.5);
      c.quadraticCurveTo(frontLegX + 2, -20 + bob * 0.5, frontLegX + 9, -12 + bob * 0.5);
      c.lineTo(frontLegX + 7, -2);
      c.lineTo(frontLegX - 6, -1);
      c.closePath();
      c.fill();
      if (!hurt) { c.strokeStyle = '#451a03'; c.lineWidth = 1.2; c.stroke(); }
      // Ủng thép viền vàng đồng
      c.fillStyle = hurt ? '#ffffff' : '#3f3f46';
      c.beginPath();
      c.moveTo(frontLegX - 5, -2); c.lineTo(frontLegX + 6, -1);
      c.lineTo(frontLegX + 11, 5); c.lineTo(frontLegX + 8, 8);
      c.lineTo(frontLegX - 6, 8); c.closePath(); c.fill();
      if (!hurt) {
        c.strokeStyle = '#d97706'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(frontLegX - 4, 2); c.lineTo(frontLegX + 9, 4); c.stroke();
      }

      // 4) Tấm giáp hông (tassets) tối màu viền vàng đồng
      c.fillStyle = hurt ? '#ffffff' : '#261a16';
      c.beginPath();
      c.moveTo(-13, -17 + bob); c.lineTo(13, -17 + bob);
      c.lineTo(10, -4 + bob); c.lineTo(2, -9 + bob); c.lineTo(-11, -3 + bob);
      c.closePath(); c.fill();
      if (!hurt) {
        c.strokeStyle = '#d97706'; c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-12, -16 + bob); c.lineTo(-10, -4 + bob); c.lineTo(-2, -10 + bob);
        c.lineTo(3, -9 + bob); c.lineTo(9, -5 + bob); c.lineTo(12, -16 + bob);
        c.stroke();
      }

      // 5) Giáp vai xa phía trước (tạo chiều sâu 3/4) + gai sắt nhỏ
      if (!hurt) {
        drawHornSpike(c, 8, -36 + bob, 13, -33 + bob, 6, -45 + bob, -1, -50 + bob, false);
      }
      c.fillStyle = hurt ? '#ffffff' : '#b45309';
      c.beginPath();
      c.moveTo(6, -34 + bob); c.quadraticCurveTo(15, -40 + bob, 18, -28 + bob);
      c.lineTo(10, -23 + bob); c.closePath(); c.fill();
      if (!hurt) { c.strokeStyle = '#451a03'; c.lineWidth = 1.1; c.stroke(); }

      // 6) Giáp thân (cuirass) tối phối chữ V vàng đồng
      const bodyG = c.createLinearGradient(-13, -38 + bob, 13, -14 + bob);
      if (hurt) {
        bodyG.addColorStop(0, '#ffffff');
        bodyG.addColorStop(1, '#fef3c7');
      } else {
        bodyG.addColorStop(0, '#2c1e18');
        bodyG.addColorStop(0.5, '#1f1512');
        bodyG.addColorStop(1, '#3b2416');
      }
      c.fillStyle = bodyG;
      c.beginPath();
      c.moveTo(-13, -35 + bob); c.lineTo(13, -35 + bob);
      c.lineTo(10, -14 + bob); c.lineTo(-10, -14 + bob);
      c.closePath(); c.fill();
      if (!hurt) {
        // Mảnh giáp ngực chữ V vàng đồng
        const chestG = c.createLinearGradient(-10, -35 + bob, 12, -18 + bob);
        chestG.addColorStop(0, '#fef08a');
        chestG.addColorStop(0.45, '#d97706');
        chestG.addColorStop(1, '#78350f');
        c.fillStyle = chestG;
        c.beginPath();
        c.moveTo(-12, -35 + bob); c.lineTo(12, -35 + bob);
        c.lineTo(10, -24 + bob); c.lineTo(1, -17 + bob); c.lineTo(-9, -24 + bob);
        c.closePath(); c.fill();
        c.strokeStyle = '#451a03'; c.lineWidth = 1.1; c.stroke();
        // Đai lưng đồng & khóa giữa
        c.fillStyle = '#573318';
        c.fillRect(-11, -18 + bob, 22, 4.5);
        c.fillStyle = '#facc15';
        c.beginPath(); c.moveTo(-3, -19 + bob); c.lineTo(3, -19 + bob); c.lineTo(0, -12 + bob); c.closePath(); c.fill();
      }

      // 7) Cổ giáp vòm tối + hàng gai sắt đen sau đầu
      if (!hurt) {
        c.fillStyle = '#292524';
        c.beginPath();
        c.moveTo(-12, -36 + bob); c.quadraticCurveTo(-11, -55 + bob, 1, -55 + bob);
        c.lineTo(2, -40 + bob); c.closePath(); c.fill();
        c.strokeStyle = '#92400e'; c.lineWidth = 1.2; c.stroke();
        // Gai vây sắt đen xòe ngược ra sau vương miện
        c.fillStyle = '#18181b';
        c.beginPath(); c.moveTo(-9, -49 + bob); c.lineTo(-19, -59 + bob); c.lineTo(-5, -52 + bob); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-6, -52 + bob); c.lineTo(-12, -64 + bob); c.lineTo(-2, -53 + bob); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-2, -52 + bob); c.lineTo(-5, -63 + bob); c.lineTo(2, -51 + bob); c.closePath(); c.fill();
        c.strokeStyle = '#71717a'; c.lineWidth = 0.7;
        c.beginPath(); c.moveTo(-6, -52 + bob); c.lineTo(-12, -64 + bob); c.stroke();
      }

      // 8) Đầu, mặt nghiêm nghị & vương miện gai vàng gắn sapphire xanh
      c.fillStyle = hurt ? '#ffffff' : '#d7a07b';
      c.beginPath(); c.ellipse(1.5, -44 + bob, 7.6, 8.2, 0, 0, Math.PI * 2); c.fill();
      if (!hurt) {
        // Bóng gò má & mày cau
        c.fillStyle = 'rgba(69, 26, 3, 0.32)';
        c.fillRect(-5, -49 + bob, 14, 4.5);
        c.strokeStyle = '#1c1917'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(2, -46.8 + bob); c.lineTo(7.2, -45.6 + bob); c.stroke();
        // Mắt xanh lam sắc bén
        c.fillStyle = '#38bdf8';
        c.beginPath(); c.arc(5, -44.2 + bob, 1.25, 0, Math.PI * 2); c.fill();
        // Viền hàm tối nhẹ (không râu khối)
        c.strokeStyle = 'rgba(108, 60, 39, 0.55)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(1.5, -39.5 + bob); c.lineTo(6.5, -40 + bob); c.stroke();
      }

      // Vương miện vàng đồng gai nhọn & tấm che má
      const crG = c.createLinearGradient(-8, -60 + bob, 10, -39 + bob);
      if (hurt) {
        crG.addColorStop(0, '#ffffff');
        crG.addColorStop(1, '#fef3c7');
      } else {
        crG.addColorStop(0, '#fef08a');
        crG.addColorStop(0.45, '#eab308');
        crG.addColorStop(1, '#92400e');
      }
      c.fillStyle = crG;
      c.beginPath();
      c.moveTo(-7, -45 + bob);
      c.lineTo(-10, -56 + bob);
      c.lineTo(-3, -51 + bob);
      c.lineTo(0, -61 + bob);
      c.lineTo(4.5, -51 + bob);
      c.lineTo(10, -57 + bob);
      c.lineTo(8.5, -46 + bob);
      // Viền mày & tấm che má ôm quai hàm
      c.lineTo(2, -47 + bob);
      c.lineTo(0.5, -37 + bob);
      c.lineTo(-4.5, -38.5 + bob);
      c.closePath();
      c.fill();
      if (!hurt) {
        c.strokeStyle = '#451a03'; c.lineWidth = 1; c.stroke();
        // Ngọc sapphire xanh trên vương miện
        c.fillStyle = '#0c4a6e';
        c.beginPath(); c.moveTo(4.5, -55 + bob); c.lineTo(7, -50.5 + bob); c.lineTo(4.5, -46.5 + bob); c.lineTo(2, -50.5 + bob); c.closePath(); c.fill();
        c.fillStyle = '#38bdf8';
        c.beginPath(); c.moveTo(4.5, -53.5 + bob); c.lineTo(6.1, -50.5 + bob); c.lineTo(4.5, -47.8 + bob); c.lineTo(2.9, -50.5 + bob); c.closePath(); c.fill();
      }

      // 9) Sừng thép đen lớn của giáp vai chính (vươn mạnh ra sau/lên)
      drawHornSpike(c, -12, -37 + bob, -7, -33 + bob, -19, -46 + bob, -30, -53 + bob, hurt);
      drawHornSpike(c, -15, -32 + bob, -11, -26 + bob, -24, -35 + bob, -35, -39 + bob, hurt);
      drawHornSpike(c, -14, -26 + bob, -10, -21 + bob, -23, -24 + bob, -31, -23 + bob, hurt);

      // Giáp vai chính vàng đồng nhiều lớp nổi bật
      const pG = c.createLinearGradient(-16, -40 + bob, 4, -20 + bob);
      if (hurt) {
        pG.addColorStop(0, '#ffffff');
        pG.addColorStop(1, '#fef3c7');
      } else {
        pG.addColorStop(0, '#fef08a');
        pG.addColorStop(0.35, '#f59e0b');
        pG.addColorStop(0.75, '#b45309');
        pG.addColorStop(1, '#451a03');
      }
      c.fillStyle = pG;
      c.beginPath();
      c.moveTo(-16, -30 + bob);
      c.quadraticCurveTo(-13, -42 + bob, -1, -38 + bob);
      c.quadraticCurveTo(5, -33 + bob, 2, -23 + bob);
      c.lineTo(-12, -21 + bob);
      c.closePath();
      c.fill();
      if (!hurt) {
        c.strokeStyle = '#451a03'; c.lineWidth = 1.25; c.stroke();
        c.strokeStyle = '#78350f'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(-14, -28 + bob); c.quadraticCurveTo(-6, -34 + bob, 2, -28 + bob); c.stroke();
        c.strokeStyle = 'rgba(254, 249, 195, 0.8)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(-12, -35 + bob); c.quadraticCurveTo(-6, -39 + bob, 0, -35 + bob); c.stroke();
        // Ánh cam hắt ngược dưới giáp vai
        c.strokeStyle = 'rgba(249, 115, 22, 0.65)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(-11, -22 + bob); c.lineTo(1, -23.5 + bob); c.stroke();
      }

      // 10) Cánh tay trên nối vai với găng tay & thương Drakebane
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.4 * ch.aaSwingDir : 0;
      const thrustOff = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 14 : 0;
      c.fillStyle = hurt ? '#ffffff' : '#261b18';
      c.beginPath();
      c.moveTo(-7, -26 + bob); c.lineTo(8 + thrustOff * 0.3, -24 + bob);
      c.lineTo(6 + thrustOff * 0.3, -19 + bob); c.lineTo(-9, -20 + bob);
      c.closePath(); c.fill();

      c.save();
      c.translate(8 + thrustOff * 0.45, -23 + bob);
      c.rotate(-0.2 + swing * 0.38);

      // Cán thương Drakebane tối màu + vòng đồng + đuôi đối trọng có ngạnh
      c.strokeStyle = hurt ? '#ffffff' : '#1c1917';
      c.lineWidth = 4.4;
      c.beginPath(); c.moveTo(-36, 0); c.lineTo(27, 0); c.stroke();
      if (!hurt) {
        c.strokeStyle = '#78716c'; c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(-35, -1.2); c.lineTo(25, -1.2); c.stroke();
        // Đuôi thương đối trọng thép tối
        c.fillStyle = '#3f3f46';
        c.beginPath(); c.moveTo(-33, -4); c.lineTo(-42, 0); c.lineTo(-33, 4); c.lineTo(-30, 0); c.closePath(); c.fill();
        c.fillStyle = '#d97706';
        c.fillRect(-16, -2.8, 2.5, 5.6);
        c.fillRect(14, -2.8, 2.5, 5.6);
      }

      // Găng tay cẳng trước vàng đồng + hàng vuốt sắt đen sắc nhọn
      const gG = c.createLinearGradient(-12, -2, 6, 6);
      if (hurt) {
        gG.addColorStop(0, '#ffffff');
        gG.addColorStop(1, '#fef3c7');
      } else {
        gG.addColorStop(0, '#f59e0b');
        gG.addColorStop(0.65, '#b45309');
        gG.addColorStop(1, '#451a03');
      }
      c.fillStyle = gG;
      c.beginPath();
      c.moveTo(-12, 1); c.lineTo(6, -3); c.lineTo(6, 4.5); c.lineTo(-10, 7);
      c.closePath(); c.fill();
      if (!hurt) {
        c.strokeStyle = '#451a03'; c.lineWidth = 0.9; c.stroke();
        // Vuốt sắt đen dưới cẳng tay
        c.fillStyle = '#18181b';
        c.beginPath(); c.moveTo(-9, 6); c.lineTo(-14, 13); c.lineTo(-5, 5.5); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-4, 5.5); c.lineTo(-8, 12); c.lineTo(-0.5, 4.5); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(1, 4.5); c.lineTo(-2, 10.5); c.lineTo(4, 3.5); c.closePath(); c.fill();
        // Bàn tay bọc giáp nắm thương
        c.fillStyle = '#27272a';
        c.beginPath(); c.ellipse(4, 0, 4.4, 3.8, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#facc15';
        c.fillRect(2, -3.5, 1.8, 3); c.fillRect(4.8, -3.5, 1.8, 3);
      }

      // Mũi thương Drakebane: thép xám đen nhiều ngạnh + 2 ngọc sapphire xanh phát sáng
      c.shadowColor = nearFlag ? '#fde047' : '#0ea5e9';
      c.shadowBlur = nearFlag ? 14 : 6;

      const spG = c.createLinearGradient(20, -13, 60, 12);
      if (hurt) {
        spG.addColorStop(0, '#ffffff');
        spG.addColorStop(1, '#fef3c7');
      } else {
        spG.addColorStop(0, '#1e293b');
        spG.addColorStop(0.35, '#475569');
        spG.addColorStop(0.68, '#94a3b8');
        spG.addColorStop(1, '#e2e8f0');
      }
      c.fillStyle = spG;
      // Cánh ngạnh trên
      c.beginPath();
      c.moveTo(21, -3);
      c.lineTo(15, -13);
      c.lineTo(29, -6);
      c.lineTo(37, -11.5);
      c.lineTo(46, -4);
      c.lineTo(52, -6.5);
      c.lineTo(55, -2.5);
      // Đỉnh thương nhọn
      c.lineTo(65, 0);
      // Cánh ngạnh dưới đối xứng
      c.lineTo(55, 2.5);
      c.lineTo(52, 6.5);
      c.lineTo(46, 4);
      c.lineTo(37, 11.5);
      c.lineTo(29, 6);
      c.lineTo(15, 13);
      c.lineTo(21, 3);
      c.closePath();
      c.fill();

      if (!hurt) {
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(15, -13); c.lineTo(29, -6); c.lineTo(37, -11.5); c.lineTo(46, -4); c.lineTo(65, 0);
        c.stroke();

        // Rãnh tối giữa lưỡi thương
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.moveTo(23, -2.4); c.lineTo(47, -1.5); c.lineTo(54, 0); c.lineTo(47, 1.5); c.lineTo(23, 2.4);
        c.closePath(); c.fill();

        // 2 viên ngọc sapphire xanh phát sáng trên sống thương
        c.fillStyle = nearFlag ? '#bae6fd' : '#0284c7';
        c.beginPath(); c.ellipse(30, 0, 3.6, 2.1, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(41, 0, 3.0, 1.7, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = nearFlag ? '#fef08a' : '#7dd3fc';
        c.beginPath(); c.ellipse(30.4, -0.3, 2.0, 1.0, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(41.3, -0.25, 1.6, 0.85, 0, 0, Math.PI * 2); c.fill();
      }

      c.shadowBlur = 0;
      c.restore();
      c.restore();
    },
    championRings: [
      {
        order: 110,
        draw(c, ch, opp, api) {
        if (ch.j4ShredTimer > 0) {
          c.strokeStyle = 'rgba(251, 191, 36, 0.78)'; c.lineWidth = 2; c.setLineDash([4, 4]);
          c.beginPath(); c.ellipse(0, 5, 28, 13, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        }
        }
      }
    ],
    groundFx: [
      {
        order: 10,
        draw(ctx, api) {
        for (const ct of api.state.cataclysms) {
          const alpha = clamp(ct.life / 0.5, 0, 1);
          ctx.save();
          const cg = ctx.createRadialGradient(ct.x, ct.y, 18, ct.x, ct.y, ct.r);
          cg.addColorStop(0, `rgba(217, 119, 6, ${0.14 * alpha})`);
          cg.addColorStop(0.85, `rgba(120, 53, 15, ${0.26 * alpha})`);
          cg.addColorStop(1, `rgba(250, 204, 21, ${0.38 * alpha})`);
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.arc(ct.x, ct.y, ct.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(250, 204, 21, ${0.65 * alpha})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(ct.x, ct.y, ct.r, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        }
      },
      {
        order: 130,
        draw(ctx, api) {
        const pl = api.getPlayer();
        for (const f of api.state.j4Flags) {
          if (f.owner === pl && pl.alive && pl.cds.Q <= 0 && api.dist(pl.x, pl.y, f.x, f.y) <= 325) {
            ctx.save(); ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.50)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(pl.x, pl.y - 14); ctx.lineTo(f.x, f.y - 14); ctx.stroke();
            ctx.restore();
          }
        }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const ct of api.state.cataclysms) {
        const alpha = clamp(ct.life / 0.45, 0, 1);
        const count = 20;
        for (let k = 0; k < count; k++) {
          const ang = (k / count) * Math.PI * 2;
          const px = ct.x + Math.cos(ang) * ct.r;
          const py = ct.y + Math.sin(ang) * ct.r;
          const h = 38 + (k % 3) * 10;
          const w = 32 + (k % 2) * 6;
          renderList.push({ y: py, draw: () => drawCataclysmPillar(ctx, px, py, h, w, alpha) });
        }
      }
      for (const f of api.state.j4Flags) renderList.push({ y: f.y, draw: () => drawDemacianFlag(ctx, f) });
    },
    slashFx: {
      j4Lance(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(250, 204, 21, ${a})`; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 18;
        ctx.lineWidth = 14 * a; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`; ctx.lineWidth = 5 * a;
        ctx.beginPath(); ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.ex, s.ey - 16); ctx.stroke();
        ctx.shadowBlur = 0;
      },
      j4Aegis(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.fillStyle = `rgba(250, 204, 21, ${0.14 * a})`;
        ctx.lineWidth = 6 * a;
        const rad = s.r * (1.05 - a * 0.45);
        ctx.beginPath(); ctx.ellipse(s.x, s.y, rad, rad * 0.58, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      },
      j4CatImpact(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`; ctx.shadowColor = '#d97706'; ctx.shadowBlur = 24;
        ctx.lineWidth = 12 * a;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1.08 - a * 0.25), 0, Math.PI * 2); ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    minimap: [
      {
        stage: 'pre',
        draw(mc, mw, mh, W, H, is1v1, api) {
        for (const ct of api.state.cataclysms) {
          mc.strokeStyle = '#fde047'; mc.lineWidth = is1v1 ? 1.8 : 1.6;
          mc.beginPath(); mc.arc((ct.x / W) * mw, (ct.y / H) * mh, (ct.r / W) * mw, 0, Math.PI * 2); mc.stroke();
        }
        for (const f of api.state.j4Flags) {
          mc.fillStyle = '#facc15';
          mc.fillRect((f.x / W) * mw - 2, (f.y / H) * mh - 4, 4, 8);
        }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return ch.j4ShredTimer > 0 ? { priority: 240, text: 'VỠ GIÁP (-22%)', color: '#fbbf24' } : null;
    },
    sfx: {
      j4Lance() { this.whoosh(2700, 540, 0.22, 0.28, 2.8); this.tone('triangle', 1120, 290, 0.15, 0.17); },
      j4Flag() { this.tone('triangle', 860, 240, 0.18, 0.20); this.tone('sine', 520, 1040, 0.16, 0.14); this.whoosh(1500, 380, 0.18, 0.22, 2.2); },
      j4Aegis() { this.tone('sine', 340, 740, 0.26, 0.18); this.whoosh(1200, 420, 0.22, 0.20, 2.0); },
      j4Cataclysm() {
        this.whoosh(1600, 95, 0.65, 0.38, 1.1);
        this.tone('sawtooth', 145, 42, 0.62, 0.32);
        this.tone('square', 92, 36, 0.54, 0.20);
      }
    }
  });
})();