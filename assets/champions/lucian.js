(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Vẽ khẩu Súng Ánh Sáng (Relic Pistol) đặc trưng của Lucian trong ảnh:
   * Bản đá trắng xám hai nòng có viền năng lượng xanh băng, đai khung đồng chéo,
   * khe tinh thể xanh lam và móc bảo vệ tay cầm cong bằng đồng.
   * Gốc tọa độ (0, 0) tại tay cầm; nòng hướng sang +X.
   */
  function drawRelicPistol(c, mode, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const isLit = mode === 'lit' || mode === 'r';
    const isR = mode === 'r';
    const auraCol = isR ? '#bae6fd' : '#38bdf8';

    // Móc đồng bảo vệ tay cầm cong bên dưới báng súng
    c.fillStyle = '#4a3b27';
    c.strokeStyle = '#1f1811';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(2.5, 1.5);
    c.quadraticCurveTo(2.2, 6.2, -1.8, 7.6);
    c.quadraticCurveTo(-5.2, 8.2, -7.2, 5.2);
    c.quadraticCurveTo(-4.0, 5.8, -1.8, 4.5);
    c.quadraticCurveTo(-0.2, 3.2, 0.2, 1.2);
    c.closePath();
    c.fill();
    c.stroke();

    // Sống báng súng có răng gai nhỏ màu đồng tối
    c.fillStyle = '#5c4931';
    c.beginPath();
    c.moveTo(-2.5, -1.2);
    c.lineTo(-0.5, -1.2);
    c.lineTo(0.8, 4.2);
    c.lineTo(-1.8, 4.2);
    c.lineTo(-2.8, 2.8);
    c.lineTo(-1.9, 1.8);
    c.lineTo(-3.1, 0.6);
    c.closePath();
    c.fill();
    c.stroke();

    // Hào quang xanh băng mảnh quanh bản đá khi cường hóa Nội tại hoặc Thanh Trừng (R)
    if (isLit) {
      c.save();
      c.shadowColor = auraCol;
      c.shadowBlur = isR ? 16 : 10;
      c.fillStyle = isR ? 'rgba(186, 230, 253, 0.45)' : 'rgba(56, 189, 248, 0.34)';
      c.beginPath();
      c.roundRect(-1.5, -6.8, 26.5, 9.8, 2);
      c.fill();
      c.restore();
    }

    // Nòng đá trên (bản trắng xám lớn hơi dài hơn)
    const stoneTop = c.createLinearGradient(0, -6.5, 24, -1.5);
    stoneTop.addColorStop(0, '#7c8b94');
    stoneTop.addColorStop(0.45, '#cfd9de');
    stoneTop.addColorStop(0.85, '#b0c0c9');
    stoneTop.addColorStop(1, '#dcebf2');
    c.fillStyle = stoneTop;
    c.strokeStyle = isLit ? '#bae6fd' : '#5e889c';
    c.lineWidth = isLit ? 1.15 : 0.85;
    c.beginPath();
    c.moveTo(-1.2, -5.8);
    c.lineTo(23.8, -5.4);
    c.lineTo(24.4, -1.5);
    c.lineTo(0.4, -1.7);
    c.closePath();
    c.fill();
    c.stroke();

    // Nòng đá dưới (bậc thấp hơn tạo hình khối hai tầng)
    const stoneBot = c.createLinearGradient(0, -1.4, 21.5, 2.8);
    stoneBot.addColorStop(0, '#5a6870');
    stoneBot.addColorStop(0.55, '#9fb0ba');
    stoneBot.addColorStop(1, '#c8d9e0');
    c.fillStyle = stoneBot;
    c.beginPath();
    c.moveTo(0.6, -1.2);
    c.lineTo(21.4, -0.9);
    c.lineTo(21.8, 2.5);
    c.lineTo(-0.4, 2.3);
    c.closePath();
    c.fill();
    c.stroke();

    // Đường vân rune ánh xanh băng khắc dọc thân nòng đá
    c.strokeStyle = isLit ? 'rgba(224, 242, 254, 0.92)' : 'rgba(125, 211, 252, 0.65)';
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(11.5, -4.0);
    c.lineTo(14.5, -3.1);
    c.lineTo(17.5, -4.3);
    c.lineTo(22.2, -3.4);
    c.stroke();

    // Khung đồng tối ôm chéo giữa thân súng (đặc trưng rõ nhất trong ảnh)
    const bronzeGrad = c.createLinearGradient(-2.5, -7, 13.5, 3.6);
    bronzeGrad.addColorStop(0, '#786242');
    bronzeGrad.addColorStop(0.5, '#473927');
    bronzeGrad.addColorStop(1, '#261e14');
    c.fillStyle = bronzeGrad;
    c.strokeStyle = '#1c150e';
    c.lineWidth = 0.75;

    // Dải đồng chéo chính
    c.beginPath();
    c.moveTo(-2.4, -6.5);
    c.lineTo(2.4, -6.6);
    c.lineTo(11.4, 3.1);
    c.lineTo(6.6, 3.2);
    c.closePath();
    c.fill();
    c.stroke();

    // Dải đồng chéo phụ giao nhau phía trước
    c.beginPath();
    c.moveTo(5.6, -6.5);
    c.lineTo(9.8, -6.3);
    c.lineTo(4.6, 2.8);
    c.lineTo(0.8, 2.6);
    c.closePath();
    c.fill();
    c.stroke();

    // Nẹp đồng bóng sáng nhấn cạnh trên khung
    c.strokeStyle = '#9c8356';
    c.lineWidth = 0.65;
    c.beginPath();
    c.moveTo(-1.2, -5.9);
    c.lineTo(8.2, 2.4);
    c.moveTo(8.6, -5.6);
    c.lineTo(3.4, 2.0);
    c.stroke();

    // Khe tinh thể xanh lam nhỏ gắn bên hông súng
    c.save();
    c.shadowColor = '#38bdf8';
    c.shadowBlur = isLit ? 8 : 4;
    c.fillStyle = isLit ? '#e0f2fe' : '#38bdf8';
    // Tinh thể trước (hình tam giác)
    c.beginPath();
    c.moveTo(8.6, -3.5);
    c.lineTo(11.4, -4.6);
    c.lineTo(10.8, -2.0);
    c.closePath();
    c.fill();
    // Tinh thể sau (hình thoi nhỏ)
    c.beginPath();
    c.moveTo(2.2, -0.4);
    c.lineTo(3.8, -1.6);
    c.lineTo(5.2, -0.3);
    c.lineTo(3.6, 0.9);
    c.closePath();
    c.fill();
    c.restore();

    // Tia sáng tụ ở đầu nòng khi cường hóa Nội tại hoặc Thanh Trừng (R)
    if (isLit) {
      c.save();
      c.shadowColor = '#38bdf8';
      c.shadowBlur = isR ? 16 : 11;
      c.fillStyle = '#e0f2fe';
      c.beginPath();
      c.arc(24.6, -2.6, isR ? 3.9 : 2.8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(24.6, -2.6, isR ? 1.9 : 1.3, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    c.restore();
  }

  window.registerChampion({
    id: 'lucian',
    label: 'Lucian',
    info: { role: 'Xạ Thủ / Cơ Động', res: 'NĂNG LƯỢNG', hp: 920, ad: 64, arm: 28, as: 0.86, spells: ['flash', 'heal'] },
    growth: { hpG: 82, adG: 3.8, asG: 0.032, armG: 3.4, mrG: 1.5 },
    skills: {
      P: { name: 'Xạ Thủ Ánh Sáng (Nội tại)', meta: 'Sau mỗi kỹ năng, đòn đánh kế tiếp bắn 2 phát liên hoàn', desc: 'Mỗi lần dùng Q, W, E hoặc R cường hóa đòn đánh thường tiếp theo bắn 2 viên đạn: viên thứ hai gây 55% SMCK sát thương vật lý và rút hồi chiêu E.' },
      Q: { name: 'Tia Sáng Xuyên Thấu (Q)', meta: 'Hồi: 6.5s | 50 NL | Tầm chọn: 285 px (tia 430 px)', desc: 'Bắn tia sáng xuyên thấu thẳng 430 px qua mục tiêu chỉ định, gây sát thương vật lý mạnh lên mọi kẻ địch trên đường thẳng.' },
      W: { name: 'Tia Sáng Rực Cháy (W)', meta: 'Hồi: 10s | 50 NL | Nổ hình sao, đánh dấu tăng +30% Tốc chạy', desc: 'Bắn đạn ánh sáng nổ hình chữ thập gây ST phép và đánh dấu kẻ địch 4.5s. Gây sát thương lên mục tiêu có dấu giúp Lucian nhận +30% Tốc chạy trong 1.6s!' },
      E: { name: 'Truy Cùng Diệt Tận (E)', meta: 'Hồi: 11.5s | 35 NL | Lướt 175 px giải chậm; Phát 2 Nội tại giảm CD E', desc: 'Giải ngay hiệu ứng Làm Chậm, ngắt R nếu đang bắn và lướt nhanh 175 px (xuyên Địa Chấn), tái tạo AA. Mỗi phát bắn thứ 2 của Nội tại giảm 2.5s hồi chiêu E (1.5s lên lính).' },
      R: { name: 'Thanh Trừng (R)', meta: 'Hồi: 28s | 85 NL | Xả mưa đạn 2.6s theo hướng khóa trong khi di chuyển', desc: 'Vừa di chuyển tự do vừa xả mưa đạn ánh sáng tốc độ cao (tăng số phát theo Tốc đánh!) theo hướng chỉ định trong 2.6s (150% ST lên lính). Bấm lại R sau 0.35s hoặc lướt E để hủy sớm.' }
    },
    portraitBg: '#1c2433',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền sương xanh xám pha tím than làm nổi bật áo trắng và súng đá ánh băng
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#0f1b2b');
      bg.addColorStop(0.55, '#203247');
      bg.addColorStop(1, '#26182c');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      const halo = c.createRadialGradient(28, 30, 4, 34, 38, 48);
      halo.addColorStop(0, 'rgba(186, 230, 253, 0.36)');
      halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.12)');
      halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
      c.fillStyle = halo;
      c.fillRect(0, 0, 96, 96);

      // Lót áo choàng đỏ tía thẫm thấp thoáng sau vai phải
      c.fillStyle = '#47192d';
      c.beginPath();
      c.moveTo(64, 54);
      c.quadraticCurveTo(84, 58, 96, 78);
      c.lineTo(96, 96);
      c.lineTo(66, 96);
      c.closePath();
      c.fill();

      // Áo khoác dài Vệ Binh trắng xám nhạt
      const coatGrad = c.createLinearGradient(22, 46, 90, 96);
      coatGrad.addColorStop(0, '#e8e6f0');
      coatGrad.addColorStop(0.55, '#c2becc');
      coatGrad.addColorStop(1, '#7a7487');
      c.fillStyle = coatGrad;
      c.strokeStyle = '#332e3d';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(18, 96);
      c.quadraticCurveTo(22, 54, 42, 48);
      c.lineTo(74, 48);
      c.quadraticCurveTo(92, 56, 96, 96);
      c.closePath();
      c.fill();
      c.stroke();

      // Giáp ngực xếp vạch tối màu (chevron) dưới khoảng cổ áo V
      c.fillStyle = '#1f1c26';
      c.beginPath();
      c.moveTo(43, 56);
      c.lineTo(72, 56);
      c.lineTo(64, 96);
      c.lineTo(44, 96);
      c.closePath();
      c.fill();
      c.strokeStyle = '#575b66';
      c.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const y = 66 + i * 8;
        c.beginPath();
        c.moveTo(47, y + 3);
        c.lineTo(56, y - 1);
        c.lineTo(65, y + 3);
        c.stroke();
      }

      // Dây đai trắng chéo trước ngực (đúng dáng áo trong ảnh)
      c.fillStyle = '#eae8f2';
      c.strokeStyle = '#5e5a6b';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(35, 52);
      c.lineTo(52, 52);
      c.lineTo(74, 72);
      c.lineTo(68, 79);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(74, 52);
      c.lineTo(59, 52);
      c.lineTo(39, 74);
      c.lineTo(45, 81);
      c.closePath();
      c.fill();
      c.stroke();

      // Cầu vai trắng viền đồng vàng + dải ruy băng đồng rủ xuống bên phải
      c.fillStyle = '#b59043';
      c.beginPath();
      c.moveTo(64, 48);
      c.lineTo(84, 50);
      c.lineTo(89, 58);
      c.lineTo(70, 56);
      c.closePath();
      c.fill();
      c.fillStyle = '#8c6b2d';
      c.strokeStyle = '#2d2111';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(83, 52);
      c.quadraticCurveTo(93, 62, 87, 86);
      c.quadraticCurveTo(84, 68, 78, 56);
      c.closePath();
      c.fill();
      c.stroke();

      // Cổ áo đứng cao góc cạnh màu trắng xám ôm gáy
      c.fillStyle = '#e0dde8';
      c.strokeStyle = '#4a4554';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(33, 54);
      c.lineTo(39, 36);
      c.lineTo(46, 44);
      c.lineTo(68, 44);
      c.lineTo(79, 38);
      c.lineTo(76, 54);
      c.lineTo(57, 60);
      c.closePath();
      c.fill();
      c.stroke();

      // Cổ khỏe & tóc dreadlock dài sau gáy
      c.fillStyle = '#1b1518';
      c.beginPath();
      c.moveTo(68, 28);
      c.quadraticCurveTo(78, 34, 78, 54);
      c.lineTo(66, 52);
      c.closePath();
      c.fill();

      c.fillStyle = '#6b3b28';
      c.fillRect(50, 42, 15, 13);

      // Khuôn mặt góc cạnh da nâu ấm (nhìn hơi cúi xuống sang trái giống ảnh)
      const skinGrad = c.createLinearGradient(42, 16, 70, 50);
      skinGrad.addColorStop(0, '#a66849');
      skinGrad.addColorStop(0.6, '#874f35');
      skinGrad.addColorStop(1, '#522c1d');
      c.fillStyle = skinGrad;
      c.beginPath();
      c.moveTo(43, 27);
      c.quadraticCurveTo(42, 41, 47, 46);
      c.lineTo(55, 51);
      c.lineTo(63, 46);
      c.quadraticCurveTo(69, 40, 69, 27);
      c.quadraticCurveTo(68, 15, 56, 15);
      c.quadraticCurveTo(44, 15, 43, 27);
      c.closePath();
      c.fill();

      // Râu quai nón / râu cằm cắt tỉa sắc nét
      c.fillStyle = 'rgba(34, 21, 18, 0.72)';
      c.beginPath();
      c.moveTo(50, 44);
      c.quadraticCurveTo(55, 43, 60, 44);
      c.lineTo(58, 49);
      c.lineTo(55, 51);
      c.lineTo(52, 49);
      c.closePath();
      c.fill();

      // Tóc dreadlock nâu đen chải ngược + đường cạo tạo hình bên thái dương phải
      c.fillStyle = '#1b1518';
      c.beginPath();
      c.moveTo(42, 26);
      c.quadraticCurveTo(41, 13, 56, 13);
      c.quadraticCurveTo(69, 13, 71, 26);
      c.lineTo(67, 29);
      c.lineTo(62, 20);
      c.quadraticCurveTo(54, 18, 45, 22);
      c.closePath();
      c.fill();
      // Các nếp tết tóc chạy ngược
      c.strokeStyle = '#3a2c31';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(47, 17); c.lineTo(64, 15);
      c.moveTo(45, 20); c.lineTo(66, 19);
      c.stroke();
      // Đường cạo zíc-zắc bên thái dương để lộ da ấm
      c.strokeStyle = '#874f35';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(62, 23);
      c.lineTo(67, 24);
      c.lineTo(64, 28);
      c.lineTo(69, 30);
      c.stroke();

      // Lông mày nhíu sắc lạnh & đôi mắt xanh lá đặc trưng trong ảnh
      c.strokeStyle = '#18110e';
      c.lineWidth = 2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(44.5, 29.5); c.lineTo(52.2, 32);
      c.moveTo(57.2, 32); c.lineTo(64.5, 29.5);
      c.stroke();

      c.fillStyle = '#d9e3d8';
      c.beginPath();
      c.ellipse(49, 33.4, 2.5, 1.3, 0.14, 0, Math.PI * 2);
      c.ellipse(60.5, 33.4, 2.5, 1.3, -0.14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#6ec95f';
      c.beginPath();
      c.arc(48.7, 33.4, 1.35, 0, Math.PI * 2);
      c.arc(60.2, 33.4, 1.35, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#121c10';
      c.beginPath();
      c.arc(48.6, 33.4, 0.65, 0, Math.PI * 2);
      c.arc(60.1, 33.4, 0.65, 0, Math.PI * 2);
      c.fill();

      // Mũi & miệng mím nghiêm nghị
      c.strokeStyle = 'rgba(64, 30, 18, 0.65)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(54.8, 33); c.lineTo(53.4, 39.2); c.lineTo(56.2, 39.8);
      c.stroke();
      c.strokeStyle = '#47211a';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(51, 43.4); c.quadraticCurveTo(55, 42.5, 59, 43.6);
      c.stroke();

      // Găng tay nâu tím sẫm + khẩu Súng Ánh Sáng lớn dựng dọc phía trước bên trái
      c.fillStyle = '#3a222d';
      c.beginPath();
      c.ellipse(27, 82, 10, 8, -0.2, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(22, 74);
      c.rotate(-Math.PI / 2 + 0.08);
      drawRelicPistol(c, 'lit', 2.45);
      c.restore();

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.scale(w / 56, h / 56);

      if (slot === 'P') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#0e4c6b');
        bg.addColorStop(1, '#091626');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Hai vệt đạn ánh sáng bắn song song
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        c.strokeStyle = '#7dd3fc';
        c.lineWidth = 4.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(22, 22); c.lineTo(48, 8);
        c.moveTo(28, 32); c.lineTo(52, 18);
        c.stroke();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(24, 21); c.lineTo(48, 8);
        c.moveTo(30, 31); c.lineTo(52, 18);
        c.stroke();
        c.shadowBlur = 0;

        c.save();
        c.translate(15, 34);
        c.rotate(-0.55);
        drawRelicPistol(c, 'lit', 0.92);
        c.restore();
      } else if (slot === 'Q') {
        const bg = c.createLinearGradient(0, 56, 56, 0);
        bg.addColorStop(0, '#0b1e33');
        bg.addColorStop(0.55, '#193b59');
        bg.addColorStop(1, '#26182c');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Tia sáng xuyên thấu chói lòa xé chéo khung hình
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 14;
        c.strokeStyle = '#38bdf8';
        c.lineWidth = 13;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(6, 50); c.lineTo(50, 6); c.stroke();
        c.strokeStyle = '#bae6fd';
        c.lineWidth = 7;
        c.beginPath(); c.moveTo(6, 50); c.lineTo(50, 6); c.stroke();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3.2;
        c.beginPath(); c.moveTo(6, 50); c.lineTo(50, 6); c.stroke();
        c.shadowBlur = 0;
      } else if (slot === 'W') {
        const bg = c.createRadialGradient(28, 28, 3, 28, 28, 36);
        bg.addColorStop(0, '#785a12');
        bg.addColorStop(0.55, '#2e2208');
        bg.addColorStop(1, '#120f17');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Ngôi sao chữ thập vàng rực cháy
        c.shadowColor = '#facc15';
        c.shadowBlur = 14;
        c.fillStyle = '#fde047';
        c.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          const x1 = 28 + Math.cos(a) * 21;
          const y1 = 28 + Math.sin(a) * 21;
          const x2 = 28 + Math.cos(a + Math.PI / 4) * 6;
          const y2 = 28 + Math.sin(a + Math.PI / 4) * 6;
          if (k === 0) c.moveTo(x1, y1);
          else c.lineTo(x1, y1);
          c.lineTo(x2, y2);
        }
        c.closePath();
        c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(28, 28, 5.5, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'E') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#1e1626');
        bg.addColorStop(0.55, '#0e3c5c');
        bg.addColorStop(1, '#091b2e');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Vệt tàn ảnh lướt nhanh xanh lam - trắng
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        c.strokeStyle = 'rgba(125, 211, 252, 0.72)';
        c.lineWidth = 5.5;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(8, 42); c.quadraticCurveTo(22, 16, 40, 20); c.stroke();
        c.strokeStyle = 'rgba(232, 230, 240, 0.85)';
        c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(10, 44); c.quadraticCurveTo(25, 20, 43, 22); c.stroke();
        c.fillStyle = '#e0f2fe';
        c.beginPath(); c.arc(41, 21, 5.8, 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        const bg = c.createLinearGradient(0, 0, 56, 56);
        bg.addColorStop(0, '#091e33');
        bg.addColorStop(0.6, '#134e6f');
        bg.addColorStop(1, '#26182c');
        c.fillStyle = bg;
        c.fillRect(0, 0, 56, 56);

        // Mưa đạn ánh sáng xả dồn dập
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 10;
        for (let k = 0; k < 4; k++) {
          const yOff = 13 + k * 10;
          const xStart = k % 2 === 0 ? 6 : 12;
          c.strokeStyle = '#7dd3fc';
          c.lineWidth = 4.2;
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(xStart, yOff + 4); c.lineTo(42, yOff - 5); c.stroke();
          c.strokeStyle = '#ffffff';
          c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(xStart + 4, yOff + 3); c.lineTo(42, yOff - 5); c.stroke();
        }
        c.shadowBlur = 0;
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
      c.fillStyle = 'rgba(0,0,0,0.46)';
      c.beginPath();
      c.ellipse(0, 6.5, 19 * shScale, 9 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.1;
      const stride = Math.sin(ch.walkCycle) * 6.8;
      const wave = Math.sin(now * 0.01) * 4.2;
      const flash = ch.hurtFlash > 0;
      const rActive = !!ch.lucianR;
      const lit = ch.lucianPassive > 0 || rActive;
      const gunMode = rActive ? 'r' : (lit ? 'lit' : 'normal');
      const recoil = rActive
        ? -Math.abs(Math.sin(now * 0.048)) * 3.2
        : (ch.aaAnim > 0 ? -Math.sin((ch.aaAnim / 0.20) * Math.PI) * 3.4 : 0);

      c.scale(flip * sc, sc);

      // 1. TÀ ÁO KHOÁC DÀI VỆ BINH (TRẮNG XÁM NGOÀI + LÓT TRONG ĐỎ TÍA THẪM)
      c.save();
      // Lớp lót đỏ tía bên trong thấy rõ khi tà áo tung ra sau
      c.fillStyle = flash ? '#ffffff' : '#4a1b30';
      c.beginPath();
      c.moveTo(-4, -22 + bob);
      c.quadraticCurveTo(-18, -14 + wave * 0.4, -24, 5 + wave * 0.9);
      c.lineTo(-8, 6 + wave * 0.5);
      c.quadraticCurveTo(-2, -6, 0, -14 + bob);
      c.closePath();
      c.fill();

      // Mặt ngoài trắng xám nhạt của tà áo khoác dài
      const tailGrad = c.createLinearGradient(-28, -28 + bob, -2, 4);
      tailGrad.addColorStop(0, '#e5e2ec');
      tailGrad.addColorStop(0.6, '#b8b3c4');
      tailGrad.addColorStop(1, '#847d94');
      c.fillStyle = flash ? '#ffffff' : tailGrad;
      c.beginPath();
      c.moveTo(-5, -31 + bob);
      c.quadraticCurveTo(-22, -22 + wave * 0.4, -30, 0 + wave * 1.05);
      c.quadraticCurveTo(-22, 4 + wave * 0.85, -14, 1 + wave * 0.6);
      c.quadraticCurveTo(-10, -10 + bob, -3, -17 + bob);
      c.closePath();
      c.fill();
      if (!flash) {
        c.strokeStyle = '#c49d4a';
        c.lineWidth = 1.25;
        c.stroke();
      }
      c.restore();

      // 2. DẢI RUY BĂNG ĐỒNG VÀNG BAY TỪ CẦU VAI SAU LƯNG (đặc trưng rõ trong ảnh)
      if (!flash) {
        c.fillStyle = '#9c7934';
        c.strokeStyle = '#2d2111';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(-6, -34 + bob);
        c.quadraticCurveTo(-19, -35 + wave * 0.35, -26, -21 + wave * 0.85);
        c.quadraticCurveTo(-20, -28 + wave * 0.45, -9, -31 + bob);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // 3. TÓC DREADLOCK NÂU ĐEN DÀI SAU GÁY
      c.fillStyle = flash ? '#ffffff' : '#1b1518';
      c.beginPath();
      c.moveTo(-5, -45 + bob);
      c.quadraticCurveTo(-13, -40 + bob, -15, -30 + wave * 0.45);
      c.lineTo(-9, -31 + wave * 0.25);
      c.quadraticCurveTo(-7, -38 + bob, -2, -41 + bob);
      c.closePath();
      c.fill();

      // 4. ĐÔI CHÂN (QUẦN TÍM ĐEN ÔM, GIÁP GỐI XÁM SẮT GÓC CẠNH & BỐT ĐEN)
      // Chân sau
      c.fillStyle = flash ? '#ffffff' : '#161121';
      c.beginPath();
      c.ellipse(-5.5 - stride * 0.45, -3.5, 4.6, 10.2, 0.2, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        c.fillStyle = '#4a4f59';
        c.beginPath();
        c.moveTo(-8.8 - stride * 0.45, -6);
        c.lineTo(-2.5 - stride * 0.45, -5.2);
        c.lineTo(-3.8 - stride * 0.45, -1);
        c.lineTo(-8.6 - stride * 0.45, -1.8);
        c.closePath();
        c.fill();
      }
      c.fillStyle = flash ? '#ffffff' : '#121118';
      c.beginPath();
      c.roundRect(-9.5 - stride * 0.45, 2.5, 8.8, 4.5, 2);
      c.fill();

      // Chân trước
      c.fillStyle = flash ? '#ffffff' : '#1e172e';
      c.beginPath();
      c.ellipse(5.5 + stride * 0.45, -3, 4.8, 10.5, -0.18, 0, Math.PI * 2);
      c.fill();
      if (!flash) {
        // Giáp gối xám sắt hai tầng sắc nhọn
        c.fillStyle = '#5c626e';
        c.strokeStyle = '#23252b';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(2.2 + stride * 0.45, -6.5);
        c.lineTo(9.8 + stride * 0.45, -5.5);
        c.lineTo(8.5 + stride * 0.45, -0.5);
        c.lineTo(2.8 + stride * 0.45, -1.4);
        c.closePath();
        c.fill();
        c.stroke();
        // Mũi vạch chữ V sáng trên giáp gối
        c.strokeStyle = '#9aa3b2';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(3.5 + stride * 0.45, -4.5);
        c.lineTo(6.6 + stride * 0.45, -2.5);
        c.lineTo(9.0 + stride * 0.45, -4.4);
        c.stroke();
      }
      c.fillStyle = flash ? '#ffffff' : '#16151f';
      c.beginPath();
      c.roundRect(2.5 + stride * 0.45, 2.5, 9.6, 4.6, 2);
      c.fill();

      // 5. THÂN ÁO, GIÁP NGỰC XẾP VẠCH, DÂY ĐAI TRẮNG CHÉO & HỒNG NGỌC HÔNG
      const torsoGrad = c.createLinearGradient(-9, -34 + bob, 10, -11 + bob);
      torsoGrad.addColorStop(0, '#eae8f2');
      torsoGrad.addColorStop(0.55, '#c4bfd1');
      torsoGrad.addColorStop(1, '#8c859c');
      c.fillStyle = flash ? '#ffffff' : torsoGrad;
      c.beginPath();
      c.moveTo(-9, -34 + bob);
      c.lineTo(9.5, -33.5 + bob);
      c.lineTo(7.5, -11 + bob);
      c.lineTo(-8.5, -12 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Khe mở giữa ngực lộ giáp sườn tối màu xếp vạch chữ V ngược
        c.fillStyle = '#201e26';
        c.beginPath();
        c.moveTo(-2.5, -32 + bob);
        c.lineTo(6.8, -31.5 + bob);
        c.lineTo(4.2, -16 + bob);
        c.lineTo(-1.2, -16 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = '#626670';
        c.lineWidth = 1.4;
        for (let k = 0; k < 3; k++) {
          const yy = -27 + k * 4 + bob;
          c.beginPath();
          c.moveTo(-0.8, yy + 1.2);
          c.lineTo(2.4, yy - 0.6);
          c.lineTo(5.2, yy + 1.2);
          c.stroke();
        }

        // Dây đai trắng vắt chéo hai bên ngực
        c.strokeStyle = '#f2f0f7';
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(-7.5, -32.5 + bob); c.lineTo(7.2, -21 + bob);
        c.moveTo(8.2, -31.5 + bob); c.lineTo(-6.2, -21 + bob);
        c.stroke();

        // Thắt lưng da đồng vàng & viên hồng ngọc đỏ bên hông
        c.fillStyle = '#382a1a';
        c.fillRect(-8.5, -16 + bob, 16.5, 3.6);
        c.fillStyle = '#c49d4a';
        c.beginPath();
        c.arc(-3.5, -14.2 + bob, 3.1, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(-3.5, -14.2 + bob, 1.8, 0, Math.PI * 2);
        c.fill();

        // Tấm giáp đùi xám sắt cắt góc treo bên hông
        c.fillStyle = '#4c525c';
        c.strokeStyle = '#25282e';
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(-7.5, -12.5 + bob);
        c.lineTo(1.5, -12 + bob);
        c.lineTo(-0.5, -1 + bob);
        c.lineTo(-6.5, -3.5 + bob);
        c.closePath();
        c.fill();
        c.stroke();

        // Viền cầu vai đồng vàng
        c.fillStyle = '#ba9445';
        c.beginPath();
        c.moveTo(-9.5, -33.5 + bob);
        c.lineTo(-2.5, -35 + bob);
        c.lineTo(8.8, -33.8 + bob);
        c.lineTo(8.2, -30.5 + bob);
        c.lineTo(-8.5, -30.2 + bob);
        c.closePath();
        c.fill();

        // Cổ đứng cao trắng xám đặc trưng hai bên gáy
        c.fillStyle = '#e5e2ec';
        c.strokeStyle = '#5e5869';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(-9, -32 + bob);
        c.lineTo(-7.2, -41.5 + bob);
        c.lineTo(7, -40 + bob);
        c.lineTo(8.5, -32 + bob);
        c.closePath();
        c.fill();
        c.stroke();
      }

      // 6. ĐẦU, TÓC DREADLOCK CẠO THÁI DƯƠNG & MẮT XANH LÁ
      c.fillStyle = flash ? '#ffffff' : '#8c5238';
      c.beginPath();
      c.ellipse(1.2, -41 + bob, 6.8, 7.6, 0, 0, Math.PI * 2);
      c.fill();

      // Tóc dreadlock nâu đen vuốt ngược gọn
      c.fillStyle = flash ? '#ffffff' : '#1b1518';
      c.beginPath();
      c.moveTo(-5.8, -42 + bob);
      c.quadraticCurveTo(-5.5, -49.5 + bob, 1.8, -49.2 + bob);
      c.quadraticCurveTo(7.8, -48.5 + bob, 7.2, -42.5 + bob);
      c.lineTo(4.8, -44.8 + bob);
      c.quadraticCurveTo(1.2, -46.5 + bob, -2.5, -43.5 + bob);
      c.closePath();
      c.fill();

      if (!flash) {
        // Đường cạo tạo kiểu bên thái dương
        c.strokeStyle = '#8c5238';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(-3.2, -43.5 + bob);
        c.lineTo(-0.5, -44.5 + bob);
        c.lineTo(-2.2, -41.5 + bob);
        c.stroke();

        // Lông mày sắc, đôi mắt xanh lá sáng & râu cằm nhẹ
        c.fillStyle = '#1f1613';
        c.fillRect(1.8, -43.2 + bob, 4.8, 1.1);
        c.fillStyle = '#7ad668';
        c.beginPath();
        c.arc(4.4, -41.3 + bob, 1.35, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(38, 22, 18, 0.72)';
        c.fillRect(2.2, -36.2 + bob, 4.2, 2.0);
      }

      // 7. CẶP SÚNG ÁNH SÁNG (BẢN ĐÁ TRẮNG XÁM + KHUNG ĐỒNG CHÉO)
      // Tay trái & súng phụ (hạ thấp hơn một chút phía sau)
      c.save();
      c.translate(4.5 + recoil * 0.85, -17.5 + bob);
      c.rotate(rActive ? -0.02 : 0.08);
      if (!flash) {
        drawRelicPistol(c, gunMode, 0.92);
      }
      c.fillStyle = flash ? '#ffffff' : '#3a222d';
      c.beginPath();
      c.roundRect(-3.8, -2.8, 5.8, 5.2, 1.8);
      c.fill();
      c.restore();

      // Cánh tay trước: tay áo trắng xám có cổ tay loe góc cạnh & giáp tay nâu tím
      c.strokeStyle = flash ? '#ffffff' : '#dbd7e3';
      c.lineWidth = 5.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-4, -29 + bob);
      c.lineTo(4.2, -23.5 + bob);
      c.stroke();

      c.save();
      c.translate(7.5 + recoil, -23 + bob);
      c.rotate(rActive ? -0.03 : -0.05);

      // Giáp cẳng tay nâu tím có viền trắng xám
      c.fillStyle = flash ? '#ffffff' : '#3a222d';
      c.strokeStyle = flash ? '#ffffff' : '#d5d1de';
      c.lineWidth = 1.0;
      c.beginPath();
      c.roundRect(-7.5, -2.8, 8.2, 5.6, 2);
      c.fill();
      if (!flash) c.stroke();

      // Khẩu Súng Ánh Sáng chính
      drawRelicPistol(c, gunMode, 0.98);

      // Bàn tay đeo găng nâu tím siết tay cầm
      c.fillStyle = flash ? '#ffffff' : '#422833';
      c.beginPath();
      c.arc(0, 0.4, 2.8, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // Tia giật lửa đầu nòng khi xả mưa đạn Thanh Trừng (R)
      if (rActive) {
        const pulse = Math.sin(now * 0.06) > 0 ? 1 : 0.65;
        c.save();
        c.shadowColor = '#38bdf8';
        c.shadowBlur = 14;
        c.strokeStyle = '#e0f2fe';
        c.lineWidth = 2.6 * pulse;
        c.beginPath();
        c.moveTo(31, -26 + bob); c.lineTo(42, -26 + bob);
        c.moveTo(27, -18 + bob); c.lineTo(37, -17 + bob);
        c.stroke();
        c.restore();
      }

      c.restore();
    },
    championRings: [
      {
        order: 230,
        draw(c, ch, opp, api) {
          if (ch.lucianWMark && ch.lucianWMark.timer > 0) {
            const t = performance.now() * 0.008;
            c.save();
            c.translate(0, -52 - ch.airborneZ);
            c.rotate(t);
            c.strokeStyle = '#fde047';
            c.fillStyle = 'rgba(253, 224, 71, 0.38)';
            c.lineWidth = 1.8;
            c.shadowColor = '#facc15';
            c.shadowBlur = 9;
            c.beginPath();
            for (let k = 0; k < 4; k++) {
              const a = (k * Math.PI) / 2;
              c.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
              c.lineTo(Math.cos(a + Math.PI / 4) * 3.5, Math.sin(a + Math.PI / 4) * 3.5);
            }
            c.closePath();
            c.fill();
            c.stroke();
            c.restore();
          }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.lucianWMark && m.lucianWMark.timer > 0) {
        ctx.save();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(m.x, m.y - 31, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    projectiles: {
      lucianAuto(ctx, p, api) {
        ctx.save();
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 11;
        ctx.strokeStyle = p.isSecond ? '#e0f2fe' : '#7dd3fc';
        ctx.lineWidth = p.isSecond ? 3.2 : 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(10, 0);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(9, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
      lucianW(ctx, p, api) {
        ctx.save();
        ctx.rotate(p.spin + performance.now() * 0.01);
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * 4, Math.sin(a + Math.PI / 4) * 4);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
      lucianRShot(ctx, p, api) {
        ctx.save();
        ctx.rotate(p.spin);
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 13;
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(12, 0);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(10, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    slashFx: {
      lucianQ(ctx, s, a, api) {
        ctx.save();
        ctx.strokeStyle = `rgba(125, 211, 252, ${a})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 20;
        ctx.lineWidth = 16 * a;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 16);
        ctx.lineTo(s.ex, s.ey - 16);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
        ctx.lineWidth = 6 * a;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 16);
        ctx.lineTo(s.ex, s.ey - 16);
        ctx.stroke();
        ctx.restore();
      },
      lucianWBoom(ctx, s, a, api) {
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${a})`;
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 6 * a;
        const rW = 20 + (1 - a) * 95;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const angW = (k * Math.PI) / 2;
          ctx.moveTo(s.x, s.y - 10);
          ctx.lineTo(s.x + Math.cos(angW) * rW, s.y - 10 + Math.sin(angW) * rW * 0.68);
        }
        ctx.stroke();
        ctx.restore();
      }
    },
    getOverheadStatus(ch, opp, api) {
      return ch.lucianR ? { priority: 340, text: `THANH TRỪNG (${ch.lucianR.timer.toFixed(1)}s)`, color: '#bae6fd' } : null;
    },
    sfx: {
      lucianAuto() { this.tone('triangle', 980, 440, 0.08, 0.12); this.whoosh(2400, 920, 0.07, 0.12, 3.0); },
      lucianPassive() { this.tone('triangle', 1240, 560, 0.07, 0.13); this.whoosh(2800, 1100, 0.06, 0.12, 3.2); },
      lucianQ() { this.whoosh(3200, 680, 0.22, 0.26, 2.4); this.tone('sine', 1240, 520, 0.18, 0.20); },
      lucianW() { this.whoosh(2100, 720, 0.16, 0.18, 2.6); this.tone('sine', 840, 1320, 0.14, 0.14); },
      lucianWBoom() { this.tone('sine', 1120, 540, 0.18, 0.20); this.whoosh(2400, 540, 0.18, 0.20, 2.0); },
      lucianE() { this.whoosh(2200, 780, 0.14, 0.20, 2.8); this.tone('sine', 640, 1280, 0.12, 0.14); },
      lucianRShot() { this.tone('triangle', 1060, 480, 0.06, 0.11); this.whoosh(2600, 980, 0.05, 0.10, 3.2); }
    }
  });
})();