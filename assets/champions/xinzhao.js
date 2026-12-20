(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  window.registerChampion({
    id: 'xinzhao',
    label: 'Xin Zhao',
    info: { role: 'Đấu Sĩ / Áp Sát', res: 'NĂNG LƯỢNG', hp: 1060, ad: 66, arm: 36, as: 0.86, spells: ['flash', 'ignite'] },
    growth: { hpG: 90, adG: 3.9, asG: 0.031, armG: 3.7, mrG: 1.9 },
    skills: {
      P: { name: 'Quyết Đoán', meta: 'Nội tại | Hồi máu tăng theo cấp trên cả lính & trụ', desc: 'Mỗi đòn đánh thứ ba (lên tướng, lính hoặc trụ) hoặc cú đâm W gây thêm sát thương vật lý và hồi 46 + 4/cấp Máu. Đánh dấu tướng địch bị Thách Thức trong 3.5s.' },
      Q: { name: 'Liên Hoàn Tam Kích (Q)', meta: 'Hồi: 6.5s | 30 NL | Tác dụng lên cả Trụ', desc: 'Tái tạo đánh thường và cường hóa 3 đòn kế tiếp (sát thương tăng theo cấp, giảm 1s hồi chiêu W/E/R). Đòn thứ 3 Hất Tung lính hoặc tướng trong 0.75s!' },
      W: { name: 'Phong Lôi Thương (W)', meta: 'Hồi: 8.5s | 50 NL | Dọn lính & Đánh dấu', desc: 'Quét thương hình nón rồi đâm tầm xa (sát thương tăng theo cấp) xuyên lính và tướng, Làm Chậm 45% và đánh dấu Thách Thức.' },
      E: { name: 'Can Trường (E)', meta: 'Hồi: 9.0s | 45 NL | Lao lên lính hoặc tướng', desc: 'Lao tới tướng hoặc lính địch gây sát thương phép diện rộng (tăng theo cấp), Làm Chậm 30% và tăng +45% Tốc Độ Đánh (4.5s). Tầm tăng lên 450 lên tướng bị Thách Thức!' },
      R: { name: 'Bán Nguyệt Thương (R)', meta: 'Hồi: 30s | 80 NL | Miễn nhiễm vòng ngoài', desc: 'Quét trường thương gây sát thương tăng theo cấp + 14% Máu hiện tại, Đẩy Lùi địch không bị Thách Thức và miễn nhiễm sát thương tướng/lính ngoài vòng 178 px trong 4s (không chặn đạn Trụ).' }
    },
    portraitBg: '#272c44',
    drawPortrait(c) {
      // Stormy sunset battlefield sky backdrop
      const skyGrad = c.createLinearGradient(0, 0, 12, 96);
      skyGrad.addColorStop(0, '#2a273b');
      skyGrad.addColorStop(0.38, '#5f4b56');
      skyGrad.addColorStop(0.68, '#d4904f');
      skyGrad.addColorStop(0.84, '#f8d288');
      skyGrad.addColorStop(1, '#3b2c2d');
      c.fillStyle = skyGrad;
      c.fillRect(0, 0, 96, 96);

      // Faint low battlefield sun glow
      const sunGrad = c.createRadialGradient(28, 66, 4, 28, 66, 44);
      sunGrad.addColorStop(0, 'rgba(255, 247, 214, 0.85)');
      sunGrad.addColorStop(0.4, 'rgba(245, 168, 86, 0.4)');
      sunGrad.addColorStop(1, 'rgba(245, 168, 86, 0)');
      c.fillStyle = sunGrad;
      c.fillRect(0, 0, 96, 96);

      // Sweeping blazing white-gold crescent arc behind shoulders
      c.save();
      c.strokeStyle = 'rgba(251, 146, 60, 0.55)';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(0, 76);
      c.quadraticCurveTo(56, 82, 96, 54);
      c.stroke();
      c.strokeStyle = 'rgba(255, 247, 224, 0.9)';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(0, 76);
      c.quadraticCurveTo(56, 82, 96, 54);
      c.stroke();

      // Secondary upper sweeping arc
      c.strokeStyle = 'rgba(255, 232, 185, 0.45)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(46, 0);
      c.quadraticCurveTo(78, 12, 96, 2);
      c.stroke();
      c.restore();

      // Distant muted battlefield silhouettes on lower sides
      c.fillStyle = 'rgba(35, 28, 38, 0.55)';
      c.beginPath();
      c.moveTo(0, 96);
      c.lineTo(0, 62);
      c.lineTo(14, 58);
      c.lineTo(22, 96);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(76, 96);
      c.lineTo(84, 56);
      c.lineTo(96, 48);
      c.lineTo(96, 96);
      c.closePath();
      c.fill();

      // Sweeping sunset-copper/amber scarf ribbon trailing behind neck
      const ribbonGrad = c.createLinearGradient(8, 36, 44, 62);
      ribbonGrad.addColorStop(0, '#c2744a');
      ribbonGrad.addColorStop(0.55, '#e8a86f');
      ribbonGrad.addColorStop(1, '#5d342b');
      c.fillStyle = ribbonGrad;
      c.beginPath();
      c.moveTo(36, 54);
      c.quadraticCurveTo(18, 56, 6, 36);
      c.quadraticCurveTo(16, 46, 38, 49);
      c.closePath();
      c.fill();

      // Iconic towering sweeping dark ponytail arcing across the top-left
      c.fillStyle = '#0e111c';
      c.beginPath();
      c.moveTo(46, 17);
      c.bezierCurveTo(22, 0, 2, 16, 10, 48);
      c.quadraticCurveTo(16, 56, 26, 60);
      c.quadraticCurveTo(14, 48, 16, 28);
      c.bezierCurveTo(18, 12, 34, 10, 49, 21);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(130, 148, 196, 0.38)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(45, 16);
      c.bezierCurveTo(24, 3, 7, 16, 11, 41);
      c.stroke();

      // Dark brown fluttering waist tail behind right shoulder
      c.fillStyle = '#2a2222';
      c.beginPath();
      c.moveTo(64, 80);
      c.quadraticCurveTo(82, 74, 96, 66);
      c.lineTo(96, 76);
      c.quadraticCurveTo(80, 82, 66, 87);
      c.closePath();
      c.fill();

      // High Asymmetric Navy-Royal-Blue Collar (viewer's left side)
      const collarGrad = c.createLinearGradient(22, 42, 44, 68);
      collarGrad.addColorStop(0, '#3858b2');
      collarGrad.addColorStop(0.6, '#1f3376');
      collarGrad.addColorStop(1, '#10193c');
      c.fillStyle = collarGrad;
      c.beginPath();
      c.moveTo(22, 44);
      c.quadraticCurveTo(32, 41, 42, 54);
      c.lineTo(39, 72);
      c.lineTo(24, 66);
      c.closePath();
      c.fill();
      c.strokeStyle = '#d4a652';
      c.lineWidth = 1.8;
      c.stroke();

      // Sculpted Steel Torso / Cuirass
      const chestGrad = c.createLinearGradient(22, 56, 74, 96);
      chestGrad.addColorStop(0, '#2a3346');
      chestGrad.addColorStop(0.35, '#8c9cb4');
      chestGrad.addColorStop(0.55, '#d3dce8');
      chestGrad.addColorStop(0.82, '#4b586e');
      chestGrad.addColorStop(1, '#1f2636');
      c.fillStyle = chestGrad;
      c.beginPath();
      c.moveTo(14, 96);
      c.lineTo(22, 64);
      c.quadraticCurveTo(46, 52, 74, 64);
      c.lineTo(84, 96);
      c.closePath();
      c.fill();

      // Diagonal Royal-Blue Chest Sash with Gold Trim
      const sashGrad = c.createLinearGradient(24, 62, 58, 96);
      sashGrad.addColorStop(0, '#3c5ec2');
      sashGrad.addColorStop(0.55, '#223882');
      sashGrad.addColorStop(1, '#121d48');
      c.fillStyle = sashGrad;
      c.beginPath();
      c.moveTo(24, 62);
      c.lineTo(39, 64);
      c.lineTo(54, 96);
      c.lineTo(28, 96);
      c.closePath();
      c.fill();
      c.strokeStyle = '#c99b4a';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(39, 64);
      c.lineTo(54, 96);
      c.stroke();

      // Upper chest blue diamond clasp gem
      c.fillStyle = '#3b82f6';
      c.beginPath();
      c.moveTo(57, 68);
      c.lineTo(61, 72);
      c.lineTo(57, 76);
      c.lineTo(53, 72);
      c.closePath();
      c.fill();
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 0.8;
      c.stroke();

      // Subtle bronze-gold right shoulder trim (bottom-left)
      c.fillStyle = '#754c33';
      c.beginPath();
      c.moveTo(14, 96);
      c.lineTo(18, 68);
      c.lineTo(28, 72);
      c.lineTo(26, 96);
      c.closePath();
      c.fill();
      c.strokeStyle = '#d4a652';
      c.lineWidth = 1.1;
      c.stroke();

      // Massive Layered Silver-Steel Left Shoulder Pauldron (viewer's right)
      const pldGrad1 = c.createLinearGradient(56, 36, 94, 72);
      pldGrad1.addColorStop(0, '#eef3f9');
      pldGrad1.addColorStop(0.32, '#8b9ab2');
      pldGrad1.addColorStop(0.75, '#3b465c');
      pldGrad1.addColorStop(1, '#1b2232');
      c.fillStyle = pldGrad1;
      c.beginPath();
      c.moveTo(54, 52);
      c.quadraticCurveTo(64, 34, 88, 38);
      c.lineTo(94, 62);
      c.quadraticCurveTo(72, 68, 56, 62);
      c.closePath();
      c.fill();
      c.strokeStyle = '#dbe4f0';
      c.lineWidth = 1.2;
      c.stroke();

      // Royal-blue enamel curved inset panel on pauldron
      c.fillStyle = '#254494';
      c.beginPath();
      c.moveTo(62, 46);
      c.quadraticCurveTo(74, 38, 86, 42);
      c.lineTo(80, 52);
      c.quadraticCurveTo(70, 50, 62, 46);
      c.closePath();
      c.fill();
      c.strokeStyle = '#60a5fa';
      c.lineWidth = 0.8;
      c.stroke();

      // Lower tiered pauldron plates
      c.fillStyle = '#475569';
      c.beginPath();
      c.moveTo(58, 60);
      c.quadraticCurveTo(76, 56, 94, 62);
      c.lineTo(92, 74);
      c.quadraticCurveTo(72, 74, 58, 68);
      c.closePath();
      c.fill();
      c.strokeStyle = '#c99b4a';
      c.lineWidth = 1.0;
      c.stroke();

      // Neck & Gold Braided Rope Gorget Necklace
      c.fillStyle = '#be8a6d';
      c.fillRect(42, 49, 13, 12);
      c.strokeStyle = '#d8b062';
      c.lineWidth = 2.6;
      c.setLineDash([2.8, 1.5]);
      c.beginPath();
      c.moveTo(37, 56);
      c.quadraticCurveTo(48, 61, 60, 56);
      c.stroke();
      c.setLineDash([]);

      // Sculpted Back Dark Hair Base
      c.fillStyle = '#111420';
      c.beginPath();
      c.moveTo(34, 42);
      c.lineTo(29, 32);
      c.lineTo(35, 29);
      c.lineTo(37, 20);
      c.lineTo(59, 20);
      c.lineTo(63, 38);
      c.lineTo(56, 48);
      c.lineTo(38, 48);
      c.closePath();
      c.fill();

      // Fierce Masculine Face with warm sunset rim light
      const faceGrad = c.createLinearGradient(37, 36, 59, 44);
      faceGrad.addColorStop(0, '#f0c4a3');
      faceGrad.addColorStop(0.55, '#dfa887');
      faceGrad.addColorStop(1, '#9c6c56');
      c.fillStyle = faceGrad;
      c.beginPath();
      c.moveTo(37, 34);
      c.quadraticCurveTo(37, 24, 49, 24);
      c.quadraticCurveTo(60, 24, 59, 36);
      c.quadraticCurveTo(59, 47, 49, 51);
      c.quadraticCurveTo(39, 48, 37, 34);
      c.closePath();
      c.fill();

      // Hanging small diamond earring on viewer's left ear
      c.strokeStyle = '#c99b4a';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(37, 39);
      c.lineTo(36, 44);
      c.stroke();
      c.fillStyle = '#a7f3d0';
      c.beginPath();
      c.moveTo(36, 43);
      c.lineTo(38, 45.5);
      c.lineTo(36, 48);
      c.lineTo(34, 45.5);
      c.closePath();
      c.fill();

      // Sharp angled dark eyebrows
      c.strokeStyle = '#111420';
      c.lineWidth = 2.1;
      c.beginPath();
      c.moveTo(41, 33.5);
      c.lineTo(47.2, 35.5);
      c.moveTo(57.2, 33.5);
      c.lineTo(50.8, 35.5);
      c.stroke();

      // Stern deep-set eyes
      c.fillStyle = '#1e1b24';
      c.fillRect(42, 36.2, 4.4, 2.2);
      c.fillRect(51.8, 36.2, 4.4, 2.2);
      c.fillStyle = '#e2e8f0';
      c.fillRect(43.2, 36.7, 1.4, 1.1);
      c.fillRect(53.0, 36.7, 1.4, 1.1);

      // Nose bridge shadow & stern firm mouth
      c.strokeStyle = 'rgba(130, 82, 62, 0.65)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(49, 36);
      c.lineTo(50.2, 41.5);
      c.lineTo(48.2, 41.8);
      c.stroke();
      c.strokeStyle = '#6c3f35';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(45.5, 45.2);
      c.lineTo(52.8, 44.8);
      c.stroke();

      // Swept-back Dark Hair Crown + Pointed Spikes
      c.fillStyle = '#131724';
      c.beginPath();
      c.moveTo(35, 34);
      c.lineTo(31, 24);
      c.lineTo(38, 25);
      c.quadraticCurveTo(42, 16, 49, 17);
      c.quadraticCurveTo(56, 17, 61, 24);
      c.lineTo(58, 32);
      c.quadraticCurveTo(56, 25, 49, 27);
      c.quadraticCurveTo(42, 24, 38, 35);
      c.closePath();
      c.fill();

      // Iconic Prominent Swept Silver-White Hair Streak over right brow
      const streakGrad = c.createLinearGradient(46, 18, 63, 25);
      streakGrad.addColorStop(0, '#94a3b8');
      streakGrad.addColorStop(0.55, '#f8fafc');
      streakGrad.addColorStop(1, '#cbd5e1');
      c.fillStyle = streakGrad;
      c.beginPath();
      c.moveTo(48, 26);
      c.quadraticCurveTo(48, 17, 58, 16.5);
      c.quadraticCurveTo(64, 16.5, 65, 22);
      c.quadraticCurveTo(57, 20.5, 51, 27);
      c.closePath();
      c.fill();

      // Brushed Antique-Gold Ponytail Clasp / Crown Ring
      const claspGrad = c.createLinearGradient(43, 12, 54, 19);
      claspGrad.addColorStop(0, '#7c5820');
      claspGrad.addColorStop(0.5, '#f5dfa3');
      claspGrad.addColorStop(1, '#a3752c');
      c.fillStyle = claspGrad;
      c.beginPath();
      c.moveTo(42, 18.5);
      c.lineTo(44, 12.5);
      c.lineTo(53, 12.5);
      c.lineTo(55, 18.5);
      c.closePath();
      c.fill();

      // Subtle foreground spear tip glint & flying ember specks
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.moveTo(0, 92);
      c.lineTo(18, 80);
      c.lineTo(2, 96);
      c.closePath();
      c.fill();
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.arc(9, 88, 1.5, 0, Math.PI * 2);
      c.fill();

      // Dark combat debris specks & warm embers
      c.fillStyle = 'rgba(255, 234, 185, 0.85)';
      c.beginPath();
      c.arc(20, 74, 1.2, 0, Math.PI * 2);
      c.arc(72, 26, 1.1, 0, Math.PI * 2);
      c.arc(82, 82, 1.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(22, 18, 22, 0.72)';
      c.fillRect(6, 56, 2.2, 2.2);
      c.fillRect(87, 34, 2.4, 1.8);
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w / 2;
      const cy = h / 2;
      const u = Math.min(w, h) / 56;

      if (slot === 'P') {
        c.fillStyle = '#101d3b';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f5d08a';
        c.lineWidth = 3 * u;
        c.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          c.beginPath();
          c.moveTo(cx + i * 11 * u, cy + 12 * u);
          c.lineTo(cx + i * 11 * u, cy - 12 * u);
          c.stroke();
        }
        c.fillStyle = '#38bdf8';
        c.beginPath();
        c.arc(cx, cy, 5.5 * u, 0, Math.PI * 2);
        c.fill();
      } else if (slot === 'Q') {
        c.fillStyle = '#142347';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f5d08a';
        c.lineWidth = 3.5 * u;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cx - 16 * u, cy + 16 * u);
        c.lineTo(cx - 2 * u, cy - 10 * u);
        c.moveTo(cx - 6 * u, cy + 18 * u);
        c.lineTo(cx + 10 * u, cy - 16 * u);
        c.moveTo(cx + 6 * u, cy + 16 * u);
        c.lineTo(cx + 18 * u, cy - 8 * u);
        c.stroke();
      } else if (slot === 'W') {
        c.fillStyle = '#102042';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#60a5fa';
        c.lineWidth = 3 * u;
        c.beginPath();
        c.arc(cx - 8 * u, cy + 8 * u, 16 * u, -1.2, 0.5);
        c.stroke();
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 4.2 * u;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cx - 18 * u, cy + 18 * u);
        c.lineTo(cx + 16 * u, cy - 16 * u);
        c.stroke();
        c.fillStyle = '#38bdf8';
        c.beginPath();
        c.moveTo(cx + 20 * u, cy - 20 * u);
        c.lineTo(cx + 6 * u, cy - 14 * u);
        c.lineTo(cx + 14 * u, cy - 6 * u);
        c.closePath();
        c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#12254d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#3b82f6';
        c.lineWidth = 4 * u;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cx - 20 * u, cy + 14 * u);
        c.lineTo(cx + 16 * u, cy - 14 * u);
        c.stroke();
        c.fillStyle = '#f5d08a';
        c.beginPath();
        c.moveTo(cx + 20 * u, cy - 17 * u);
        c.lineTo(cx + 3 * u, cy - 15 * u);
        c.lineTo(cx + 13 * u, cy - 2 * u);
        c.closePath();
        c.fill();
      } else if (slot === 'R') {
        c.fillStyle = '#291c12';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fcd34d';
        c.lineWidth = 4 * u;
        c.beginPath();
        c.arc(cx, cy, 17 * u, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#93c5fd';
        c.lineWidth = 2.8 * u;
        c.beginPath();
        c.arc(cx, cy, 10 * u, -0.6, Math.PI * 1.15);
        c.stroke();
      }
    },
    draw(c, ch, api) {
      c.save();
      c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);

      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      const now = performance.now();
      const hurt = ch.hurtFlash > 0;

      // Ground shadow
      c.fillStyle = 'rgba(0,0,0,0.46)';
      c.beginPath();
      c.ellipse(0, 6, 23 * shScale, 11 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.3;
      const wave = Math.sin(now * 0.0085) * 5.2;
      const stride = Math.sin(ch.walkCycle) * 6.5;
      c.scale(flip * sc, sc);

      // 1. Trailing warm sunset-copper/gold scarf ribbon (from splash silhouette)
      const scarfGrad = c.createLinearGradient(-4, -32 + bob, -42, -16 + wave);
      scarfGrad.addColorStop(0, '#c87d4b');
      scarfGrad.addColorStop(0.55, '#e8a86f');
      scarfGrad.addColorStop(1, 'rgba(92, 48, 36, 0.72)');
      c.fillStyle = scarfGrad;
      c.beginPath();
      c.moveTo(-4, -31 + bob);
      c.quadraticCurveTo(-24, -27 + wave * 0.5, -45, -18 + wave * 1.1);
      c.quadraticCurveTo(-28, -14 + wave * 0.6, -6, -24 + bob);
      c.closePath();
      c.fill();

      // 2. Dark bronze-charcoal fluttering waist sash tail
      c.fillStyle = hurt ? '#ffffff' : '#2f2523';
      c.beginPath();
      c.moveTo(-4, -15 + bob);
      c.quadraticCurveTo(-22, -12 + wave * 0.7, -34, -4 + wave);
      c.quadraticCurveTo(-18, -5 + wave * 0.4, -4, -10 + bob);
      c.closePath();
      c.fill();

      // 3. Towering Iconic Sweeping Dark Ponytail
      c.strokeStyle = hurt ? '#ffffff' : '#101420';
      c.lineWidth = 6.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-3.5, -51 + bob);
      c.bezierCurveTo(-16, -74 + bob, -44, -60 + wave * 0.7, -40, -24 + wave * 1.05);
      c.stroke();

      if (!hurt) {
        // Tapered sharp tail tip & slate-blue rim sheen
        c.fillStyle = '#101420';
        c.beginPath();
        c.moveTo(-42.5, -26 + wave * 1.05);
        c.quadraticCurveTo(-40, -16 + wave * 1.1, -33, -12 + wave * 1.15);
        c.quadraticCurveTo(-37, -18 + wave * 1.05, -37.5, -25 + wave * 1.05);
        c.closePath();
        c.fill();

        c.strokeStyle = 'rgba(130, 152, 204, 0.45)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-5, -53 + bob);
        c.bezierCurveTo(-18, -72 + bob, -41, -59 + wave * 0.7, -40, -32 + wave);
        c.stroke();
      }

      // 4. High Asymmetric Flared Navy-Royal-Blue Collar (behind right shoulder)
      const colGrad = c.createLinearGradient(-19, -46 + bob, -4, -31 + bob);
      colGrad.addColorStop(0, '#3a5bbd');
      colGrad.addColorStop(0.65, '#1d3274');
      colGrad.addColorStop(1, '#0f183b');
      c.fillStyle = hurt ? '#ffffff' : colGrad;
      c.beginPath();
      c.moveTo(-14, -32 + bob);
      c.lineTo(-19, -45.5 + bob);
      c.quadraticCurveTo(-9, -43 + bob, -2, -34 + bob);
      c.closePath();
      c.fill();
      if (!hurt) {
        c.strokeStyle = '#d4a652';
        c.lineWidth = 1.4;
        c.stroke();
      }

      // 5. Legs (Wide athletic Demacian warrior stance with armored steel greaves)
      c.fillStyle = hurt ? '#ffffff' : '#1b2030';
      c.beginPath();
      c.ellipse(-8 - stride * 0.4, -2, 6.8, 12.2, 0.24, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(8.5 + stride * 0.4, -1.5, 6.8, 12.2, -0.22, 0, Math.PI * 2);
      c.fill();

      if (!hurt) {
        // Steel knee plates & lower armored boots
        c.fillStyle = '#64748b';
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(-12.5 - stride * 0.4, 2);
        c.lineTo(-3.2 - stride * 0.4, 1);
        c.lineTo(-2.8 - stride * 0.4, 9);
        c.lineTo(-12.8 - stride * 0.4, 9);
        c.closePath();
        c.fill();
        c.stroke();

        c.beginPath();
        c.moveTo(4.0 + stride * 0.4, 1.5);
        c.lineTo(13.5 + stride * 0.4, 2);
        c.lineTo(13.8 + stride * 0.4, 9.5);
        c.lineTo(3.6 + stride * 0.4, 9.5);
        c.closePath();
        c.fill();
        c.stroke();

        // Subtle gold boot trim
        c.fillStyle = '#c99b4a';
        c.fillRect(-12.5 - stride * 0.4, 1, 9.3, 1.4);
        c.fillRect(4.0 + stride * 0.4, 1.5, 9.5, 1.4);
      }

      // 6. Layered Steel Hip Tassets & Royal-Blue Pointed Front Tabard
      c.fillStyle = hurt ? '#ffffff' : '#3d4a61';
      c.beginPath();
      c.moveTo(-12, -16 + bob);
      c.lineTo(-19.5, -5.5 + bob);
      c.lineTo(-6, -3 + bob);
      c.lineTo(-2, -14 + bob);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(12, -16 + bob);
      c.lineTo(19, -6 + bob);
      c.lineTo(6.5, -3 + bob);
      c.lineTo(2, -14 + bob);
      c.closePath();
      c.fill();
      if (!hurt) {
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 1.0;
        c.stroke();
      }

      // Pointed Royal-Blue front tabard hanging between thighs
      c.fillStyle = hurt ? '#ffffff' : '#243c8c';
      c.beginPath();
      c.moveTo(-5.5, -14 + bob);
      c.lineTo(6.5, -14 + bob);
      c.lineTo(3.8, 3.5 + bob);
      c.lineTo(-0.5, 6 + bob);
      c.lineTo(-4.8, 2 + bob);
      c.closePath();
      c.fill();
      if (!hurt) {
        c.strokeStyle = '#c99b4a';
        c.lineWidth = 1.1;
        c.stroke();
      }

      // 7. Sculpted Silver-Steel Cuirass, Diagonal Royal-Blue Sash & Braided Gold Necklace
      const torsoGrad = c.createLinearGradient(-12, -34 + bob, 13, -12 + bob);
      torsoGrad.addColorStop(0, '#364156');
      torsoGrad.addColorStop(0.45, '#b0bed1');
      torsoGrad.addColorStop(0.75, '#7c8ca3');
      torsoGrad.addColorStop(1, '#262f42');
      c.fillStyle = hurt ? '#ffffff' : torsoGrad;
      c.beginPath();
      c.roundRect(-12.5, -34.5 + bob, 25, 22, 5.5);
      c.fill();

      if (!hurt) {
        // Bold diagonal royal-blue sash crossing chest
        c.fillStyle = '#253f94';
        c.beginPath();
        c.moveTo(-11.5, -33.5 + bob);
        c.lineTo(-3, -33.5 + bob);
        c.lineTo(9.5, -12.5 + bob);
        c.lineTo(-10.5, -12.5 + bob);
        c.lineTo(-12.5, -22 + bob);
        c.closePath();
        c.fill();
        c.strokeStyle = '#c99b4a';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-3, -33.5 + bob);
        c.lineTo(9.5, -12.5 + bob);
        c.stroke();

        // Dark leather waist sash belt with antique bronze buckle trim
        c.fillStyle = '#3b2b26';
        c.fillRect(-12.5, -16 + bob, 25, 4.2);
        c.strokeStyle = '#c99b4a';
        c.lineWidth = 1.0;
        c.strokeRect(-4, -16 + bob, 8, 4.2);

        // Braided gold rope gorget necklace across collar
        c.strokeStyle = '#e6c273';
        c.lineWidth = 2.0;
        c.setLineDash([2.2, 1.4]);
        c.beginPath();
        c.moveTo(-5.5, -34 + bob);
        c.quadraticCurveTo(1.5, -29.5 + bob, 8.5, -33.5 + bob);
        c.stroke();
        c.setLineDash([]);

        // Small glowing blue diamond clasp on chest plate
        c.fillStyle = '#3b82f6';
        c.beginPath();
        c.moveTo(6.5, -29.5 + bob);
        c.lineTo(9.2, -26.5 + bob);
        c.lineTo(6.5, -23.5 + bob);
        c.lineTo(3.8, -26.5 + bob);
        c.closePath();
        c.fill();
      }

      // 8. Outstretched Poised Left Arm / Gauntlet Hand (subtle guard reach)
      if (!hurt) {
        c.strokeStyle = '#2a2e3e';
        c.lineWidth = 4.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-10, -28 + bob);
        c.lineTo(-17, -21 + bob);
        c.stroke();
        c.strokeStyle = '#c99b4a';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-16, -23 + bob);
        c.lineTo(-14.5, -19.5 + bob);
        c.stroke();
      }

      // 9. Massive Layered Steel Shoulder Pauldron (Splash Art Signature)
      const pldGrad = c.createLinearGradient(-13, -38 + bob, 5, -24 + bob);
      pldGrad.addColorStop(0, '#edf2f7');
      pldGrad.addColorStop(0.45, '#8c9cb5');
      pldGrad.addColorStop(1, '#334155');
      c.fillStyle = hurt ? '#ffffff' : pldGrad;
      c.beginPath();
      c.moveTo(-13.5, -33 + bob);
      c.quadraticCurveTo(-5, -40 + bob, 6.5, -32.5 + bob);
      c.lineTo(4.5, -25.5 + bob);
      c.quadraticCurveTo(-6, -24 + bob, -13.5, -27.5 + bob);
      c.closePath();
      c.fill();

      if (!hurt) {
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1.1;
        c.stroke();
        // Curved royal-blue enamel inset plate
        c.fillStyle = '#234294';
        c.beginPath();
        c.moveTo(-10.5, -32.5 + bob);
        c.quadraticCurveTo(-4, -36.5 + bob, 2.5, -32 + bob);
        c.lineTo(0, -29 + bob);
        c.quadraticCurveTo(-5.5, -30 + bob, -10.5, -32.5 + bob);
        c.closePath();
        c.fill();
        // Gold edge trim along lower plate tier
        c.strokeStyle = '#d4a652';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-13, -27.5 + bob);
        c.quadraticCurveTo(-5, -24 + bob, 4.5, -25.5 + bob);
        c.stroke();
      }

      // 10. Head, Fierce Face, Dark Spiked Hair, Silver-White Forehead Streak & Gold Clasp
      c.fillStyle = hurt ? '#ffffff' : '#c69173';
      c.fillRect(-1.5, -38.5 + bob, 5, 5);

      c.fillStyle = hurt ? '#ffffff' : '#e4b79b';
      c.beginPath();
      c.ellipse(1.5, -42.5 + bob, 8.6, 9.2, 0, 0, Math.PI * 2);
      c.fill();

      if (!hurt) {
        // Small hanging diamond earring
        c.fillStyle = '#86efac';
        c.beginPath();
        c.arc(-5.6, -38 + bob, 1.2, 0, Math.PI * 2);
        c.fill();

        // Dark stern eyebrows & determined eyes
        c.strokeStyle = '#111420';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0.5, -44.2 + bob);
        c.lineTo(4.2, -43.2 + bob);
        c.moveTo(8.2, -44.2 + bob);
        c.lineTo(5.6, -43.2 + bob);
        c.stroke();
        c.fillStyle = '#1e293b';
        c.fillRect(2, -42.4 + bob, 1.9, 1.3);
        c.fillRect(6.2, -42.4 + bob, 1.9, 1.3);
      }

      // Dark sleek swept-back hair + sharp points
      c.fillStyle = hurt ? '#ffffff' : '#131724';
      c.beginPath();
      c.arc(0.5, -45.5 + bob, 9.6, Math.PI * 0.85, Math.PI * 2.08);
      c.lineTo(8.5, -46.5 + bob);
      c.lineTo(3, -48.5 + bob);
      c.lineTo(-4.5, -43 + bob);
      c.closePath();
      c.fill();

      if (!hurt) {
        // Signature Swept Silver-White Forehead Hair Streak
        c.fillStyle = '#f1f5f9';
        c.beginPath();
        c.moveTo(1.5, -52.5 + bob);
        c.quadraticCurveTo(9, -54.5 + bob, 11.8, -47.2 + bob);
        c.quadraticCurveTo(7.5, -49.2 + bob, 4.5, -47 + bob);
        c.closePath();
        c.fill();

        // Brushed antique-gold conical ponytail hair clasp
        c.fillStyle = '#d8b062';
        c.beginPath();
        c.moveTo(-6.5, -50.2 + bob);
        c.lineTo(-5, -54.5 + bob);
        c.lineTo(-1, -53.8 + bob);
        c.lineTo(-1.5, -49.5 + bob);
        c.closePath();
        c.fill();
      }

      // 11. Iconic Demacian Three-Talon Spear (with Blue Striped Shaft, Forked Butt & Glowing Cutout)
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.45 * ch.aaSwingDir : 0;
      const thrustOff = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 12 : 0;
      c.save();
      c.translate(8 + thrustOff * 0.4, -21 + bob);
      c.rotate(-0.22 + swing * 0.45);

      // Brushed steel spear shaft
      c.strokeStyle = hurt ? '#ffffff' : '#9aa8be';
      c.lineWidth = 3.4;
      c.beginPath();
      c.moveTo(-29, 5);
      c.lineTo(34, -8);
      c.stroke();

      if (!hurt) {
        // Royal-blue diagonal cloth wrappings along shaft
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 3.5;
        c.setLineDash([3.5, 4.2]);
        c.beginPath();
        c.moveTo(-21, 3.2);
        c.lineTo(-6, 0.2);
        c.moveTo(14, -3.8);
        c.lineTo(28, -6.8);
        c.stroke();
        c.setLineDash([]);

        // Sharp forked silver-steel rear counter-weight finial
        c.fillStyle = '#cbd5e1';
        c.beginPath();
        c.moveTo(-27, 4.5);
        c.lineTo(-37, 2.5);
        c.lineTo(-32, 6.2);
        c.lineTo(-36.5, 10.5);
        c.lineTo(-27, 6.6);
        c.closePath();
        c.fill();

        // Flowing royal-blue silk ribbon tied beneath spearhead
        const ribGrad = c.createLinearGradient(26, -6, 8, 9 + wave * 0.4);
        ribGrad.addColorStop(0, '#3b82f6');
        ribGrad.addColorStop(0.55, '#1e3a8a');
        ribGrad.addColorStop(1, 'rgba(30, 58, 138, 0.2)');
        c.fillStyle = ribGrad;
        c.beginPath();
        c.moveTo(26, -6.2);
        c.quadraticCurveTo(18, 7.5 + wave * 0.5, 6, 8.5 + wave * 0.65);
        c.quadraticCurveTo(14, 1.5 + wave * 0.35, 22, -4.5);
        c.closePath();
        c.fill();
      }

      // Spearhead glow state (Q = Gold, E = Azure, Default = Cool Ice-Silver)
      c.shadowColor = ch.qCharges > 0 ? '#fde047' : (ch.eAsBuffTimer > 0 ? '#60a5fa' : '#bae6fd');
      c.shadowBlur = ch.qCharges > 0 ? 15 : 8;

      // Central gleaming white-silver blade + side backward-swept talons
      c.fillStyle = hurt ? '#ffffff' : '#eef2f7';
      c.beginPath();
      c.moveTo(30, -7.2);
      c.lineTo(60, -13.6);
      c.lineTo(33.5, -1.8);
      c.closePath();
      c.fill();
      // Upper Talon
      c.beginPath();
      c.moveTo(30.5, -8);
      c.lineTo(44.5, -18.5);
      c.lineTo(35.8, -9.2);
      c.closePath();
      c.fill();
      // Lower Talon
      c.beginPath();
      c.moveTo(31.5, -4);
      c.lineTo(45.5, 0.8);
      c.lineTo(35.5, -5.8);
      c.closePath();
      c.fill();

      if (!hurt) {
        // Dark hollow cutout eye inside spearhead glowing bright blue/gold
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.moveTo(35.5, -7.2);
        c.lineTo(41, -10);
        c.lineTo(46, -9.6);
        c.lineTo(40.5, -6.2);
        c.closePath();
        c.fill();

        c.fillStyle = ch.qCharges > 0 ? '#fde047' : '#38bdf8';
        c.beginPath();
        c.moveTo(37.2, -7.6);
        c.lineTo(40.8, -9.2);
        c.lineTo(43.8, -9);
        c.lineTo(40.2, -7);
        c.closePath();
        c.fill();

        // Dark gripping front hand with gold wrist cuff
        c.shadowBlur = 0;
        c.fillStyle = '#1e1f2c';
        c.beginPath();
        c.ellipse(0.5, -1.2, 3.6, 2.8, -0.2, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#c99b4a';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-2.2, 1.2);
        c.lineTo(1.8, -3.5);
        c.stroke();
      }

      c.shadowBlur = 0;
      c.restore();
      c.restore();
    },
    championRings: [
      {
        order: 160,
        draw(c, ch, opp, api) {
          if (ch.challengedTimer > 0) {
            c.strokeStyle = 'rgba(253, 224, 71, 0.85)';
            c.lineWidth = 2.2;
            c.setLineDash([7, 5]);
            c.beginPath();
            c.ellipse(0, 5, 31, 15, 0, 0, Math.PI * 2);
            c.stroke();
            c.setLineDash([]);
          }
        }
      }
    ],
    groundFx: [
      {
        order: 90,
        draw(ctx, api) {
          for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
            if (ch && ch.alive && ch.id === 'xinzhao' && ch.rGuardTimer > 0) {
              ctx.save();
              const alpha = clamp(ch.rGuardTimer / 0.5, 0, 1);
              const rad = 178;
              const rot = performance.now() * 0.002;
              const cg = ctx.createRadialGradient(ch.x, ch.y, rad * 0.55, ch.x, ch.y, rad);
              cg.addColorStop(0, 'rgba(253, 224, 71, 0)');
              cg.addColorStop(0.85, `rgba(96, 165, 250, ${0.14 * alpha})`);
              cg.addColorStop(1, `rgba(253, 224, 71, ${0.36 * alpha})`);
              ctx.fillStyle = cg;
              ctx.beginPath();
              ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = `rgba(253, 224, 71, ${0.88 * alpha})`;
              ctx.lineWidth = 3;
              ctx.shadowColor = '#fbbf24';
              ctx.shadowBlur = 12;
              ctx.beginPath();
              ctx.arc(ch.x, ch.y, rad, 0, Math.PI * 2);
              ctx.stroke();
              ctx.strokeStyle = `rgba(186, 230, 253, ${0.75 * alpha})`;
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(ch.x, ch.y, rad - 5, rot, rot + 0.9);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(ch.x, ch.y, rad - 5, rot + Math.PI, rot + Math.PI + 0.9);
              ctx.stroke();
              ctx.shadowBlur = 0;
              ctx.restore();
            }
          }
        }
      }
    ],
    slashFx: {
      spearHit(ctx, s, a, api) {
        api.drawMeleeSlash(ctx, s, s.crit ? `rgba(253,224,71,${a})` : `rgba(147,197,253,${a})`, s.crit ? 6.5 : 4.5, 52);
      },
      xzCone(ctx, s, a, api) {
        ctx.translate(s.x, s.y - 14);
        ctx.fillStyle = `rgba(96, 165, 250, ${0.22 * a})`;
        ctx.strokeStyle = `rgba(253, 224, 71, ${0.9 * a})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, s.r, s.angle - 1.0, s.angle + 1.0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      },
      xzThrust(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(147, 197, 253, ${a})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 14 * a;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 16);
        ctx.lineTo(s.ex, s.ey - 16);
        ctx.stroke();
        ctx.strokeStyle = `rgba(254, 240, 138, ${a})`;
        ctx.lineWidth = 5 * a;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 16);
        ctx.lineTo(s.ex, s.ey - 16);
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
      crescentSweep(ctx, s, a, api) {
        const rad = s.r * (1.06 - a * 0.16);
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.75 * a})`;
        ctx.shadowColor = '#ea580c';
        ctx.shadowBlur = 24;
        ctx.lineWidth = 16 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 10, rad, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 247, 224, ${a})`;
        ctx.lineWidth = 5.5 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y - 10, rad, 0, Math.PI * 2);
        ctx.stroke();

        // Scattered ember sparks around sweep ring
        ctx.fillStyle = `rgba(254, 240, 138, ${a})`;
        for (let i = 0; i < 8; i++) {
          const ang = i * (Math.PI / 4) + (1 - a) * 1.4;
          const dr = rad + (i % 2 === 0 ? 10 : -8);
          ctx.beginPath();
          ctx.arc(s.x + Math.cos(ang) * dr, s.y - 10 + Math.sin(ang) * dr, 2.5 * a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.rGuardTimer > 0) return { priority: 110, text: `BÁN NGUYỆT (${ch.rGuardTimer.toFixed(1)}s)`, color: '#fde047' };
      if (ch.challengedTimer > 0) return { priority: 250, text: 'THÁCH THỨC', color: '#fde047' };
      return null;
    },
    sfx: {
      spearThrust() { this.whoosh(3100, 620, 0.22, 0.28, 3.2); this.tone('triangle', 1480, 420, 0.14, 0.14); },
      spearCharge() { this.whoosh(1200, 2600, 0.22, 0.26, 2.5); this.tone('sine', 420, 960, 0.16, 0.15); },
      crescentGuard() { this.whoosh(2400, 280, 0.48, 0.34, 1.8); this.tone('sawtooth', 520, 180, 0.32, 0.18); this.tone('sine', 1040, 1560, 0.38, 0.18); }
    }
  });
})();