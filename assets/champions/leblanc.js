(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function drawStarburst(c, x, y, rOuter, rInner, color, coreColor) {
    c.save();
    c.translate(x, y);
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    if (coreColor) {
      c.fillStyle = coreColor;
      c.beginPath();
      c.arc(0, 0, rInner * 0.9, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  function drawLeBlanc(c, ch, isClone = false, api) {
    c.save();
    c.translate(ch.x, ch.y);
    if (!isClone) api.drawCommonGroundRings(c, ch);
    if (!isClone && ch.lbStealthTimer > 0 && ch === api.getPlayer()) c.globalAlpha = 0.42;

    const sc = isClone ? 1.0 : api.getChampScale(ch);
    const shScale = isClone ? 1.0 : clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
    const now = performance.now();

    // Ground shadow
    c.fillStyle = 'rgba(0,0,0,0.48)';
    c.beginPath();
    c.ellipse(0, 6, 18 * shScale, 9 * shScale, 0, 0, Math.PI * 2);
    c.fill();

    // Stealth ring (crimson-gold mirror aura)
    if (!isClone && ch.lbStealthTimer > 0) {
      c.strokeStyle = 'rgba(225, 29, 72, 0.85)';
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(0, 4, 24, 11, 0, 0, Math.PI * 2);
      c.stroke();

      c.strokeStyle = 'rgba(245, 214, 138, 0.65)';
      c.lineWidth = 1.2;
      c.setLineDash([5, 4]);
      c.beginPath();
      c.ellipse(0, 4, 28, 13, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }

    c.translate(0, isClone ? 0 : -ch.airborneZ);
    const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
    const bob = Math.sin(ch.walkCycle) * 2.1;
    const wave = Math.sin(now * 0.009 + (isClone ? 1.6 : 0)) * 4.2;
    const stride = Math.sin(ch.walkCycle) * 6.2;
    const hurt = !isClone && ch.hurtFlash > 0;
    c.scale(flip * sc, sc);

    // 1. Back flowing crimson-lined obsidian cloak & translucent golden mirror veil
    const capeGrad = c.createLinearGradient(-4, -32 + bob, -28, 6 + wave);
    capeGrad.addColorStop(0, '#4c0b16');
    capeGrad.addColorStop(0.55, '#1e080d');
    capeGrad.addColorStop(1, '#0c0508');
    c.fillStyle = capeGrad;
    c.beginPath();
    c.moveTo(-4, -32 + bob);
    c.quadraticCurveTo(-20, -24 + wave * 0.4, -27, 2 + wave);
    c.lineTo(-14, 5 + wave * 0.65);
    c.lineTo(-3, -1 + bob);
    c.closePath();
    c.fill();

    // Outer translucent golden glass-mirror veil
    const veilGrad = c.createLinearGradient(-6, -30 + bob, -29, 8 + wave);
    veilGrad.addColorStop(0, 'rgba(235, 198, 118, 0.58)');
    veilGrad.addColorStop(0.55, 'rgba(186, 134, 62, 0.28)');
    veilGrad.addColorStop(1, 'rgba(120, 62, 34, 0.08)');
    c.fillStyle = veilGrad;
    c.beginPath();
    c.moveTo(-2, -31 + bob);
    c.lineTo(-23, -18 + wave * 0.45);
    c.lineTo(-29, 7 + wave);
    c.lineTo(-12, 9 + wave * 0.55);
    c.lineTo(-2, 1 + bob);
    c.closePath();
    c.fill();

    // Mirror facet reflection streaks along the veil
    c.strokeStyle = 'rgba(255, 232, 173, 0.52)';
    c.lineWidth = 1.05;
    c.beginPath();
    c.moveTo(-7, -26 + bob);
    c.lineTo(-22, 5 + wave * 0.85);
    c.moveTo(-4, -20 + bob);
    c.lineTo(-14, 7 + wave * 0.6);
    c.moveTo(-18, -21 + wave * 0.3);
    c.lineTo(-28, 6 + wave);
    c.stroke();

    // Subtle floating gold mirror shards trailing behind cloak
    const shardShift = Math.sin(now * 0.0055 + (isClone ? 2.1 : 0)) * 2.2;
    c.fillStyle = 'rgba(247, 222, 152, 0.82)';
    c.strokeStyle = 'rgba(255, 250, 225, 0.9)';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(-27, -11 + shardShift);
    c.lineTo(-22, -13 + shardShift);
    c.lineTo(-24, -7 + shardShift);
    c.closePath();
    c.fill();
    c.stroke();

    c.beginPath();
    c.moveTo(-21, 0 - shardShift * 0.7);
    c.lineTo(-16, -2 - shardShift * 0.7);
    c.lineTo(-18, 3 - shardShift * 0.7);
    c.closePath();
    c.fill();

    // 2. Massive Sweeping Gilded High Collar (Mirror-Wing Silhouette)
    const collarGrad = c.createLinearGradient(-22, -57 + bob, 22, -30 + bob);
    collarGrad.addColorStop(0, '#784f1a');
    collarGrad.addColorStop(0.28, '#f0d38c');
    collarGrad.addColorStop(0.5, '#b88535');
    collarGrad.addColorStop(0.75, '#f6e1a6');
    collarGrad.addColorStop(1, '#6b4516');

    c.fillStyle = hurt ? '#ffffff' : collarGrad;
    c.beginPath();
    // Left sweeping wing blade
    c.moveTo(-3, -33 + bob);
    c.quadraticCurveTo(-18, -36 + bob, -23, -53 + bob);
    c.quadraticCurveTo(-16, -50 + bob, -10, -49 + bob);
    c.quadraticCurveTo(-7, -42 + bob, -1, -39 + bob);
    // Right sweeping wing blade
    c.quadraticCurveTo(8, -42 + bob, 11, -49 + bob);
    c.quadraticCurveTo(17, -50 + bob, 23, -55 + bob);
    c.quadraticCurveTo(18, -36 + bob, 4, -33 + bob);
    c.closePath();
    c.fill();

    // Dark obsidian-crimson inner rim & reflective sheen lines on the collar
    if (!hurt) {
      c.strokeStyle = '#380a12';
      c.lineWidth = 1.5;
      c.stroke();

      c.fillStyle = 'rgba(42, 8, 14, 0.72)';
      c.beginPath();
      c.moveTo(-5, -35 + bob);
      c.quadraticCurveTo(-14, -38 + bob, -19, -49 + bob);
      c.quadraticCurveTo(-13, -45 + bob, -8, -42 + bob);
      c.closePath();
      c.fill();

      c.beginPath();
      c.moveTo(6, -35 + bob);
      c.quadraticCurveTo(14, -38 + bob, 19, -50 + bob);
      c.quadraticCurveTo(13, -45 + bob, 8, -42 + bob);
      c.closePath();
      c.fill();

      // Mirrored specular slashes
      c.strokeStyle = 'rgba(255, 245, 205, 0.65)';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-16, -47 + bob);
      c.lineTo(-10, -37 + bob);
      c.moveTo(16, -48 + bob);
      c.lineTo(10, -37 + bob);
      c.stroke();
    }

    // 3. Long Swept-Back Dark Navy-Black Hair (back layer)
    c.fillStyle = hurt ? '#ffffff' : '#121521';
    c.beginPath();
    c.moveTo(-6, -43 + bob);
    c.quadraticCurveTo(-11, -34 + bob, -10, -23 + bob);
    c.lineTo(-4, -27 + bob);
    c.lineTo(5, -27 + bob);
    c.lineTo(9, -24 + bob);
    c.quadraticCurveTo(9, -35 + bob, 6, -43 + bob);
    c.closePath();
    c.fill();

    // 4. Legs (Obsidian stockings + thigh skin slit with gold lacing)
    c.fillStyle = hurt ? '#ffffff' : '#101017';
    c.beginPath();
    c.ellipse(-4 - stride * 0.4, -1, 4.4, 9.8, 0.14, 0, Math.PI * 2);
    c.fill();

    // Front leg
    c.fillStyle = hurt ? '#ffffff' : '#14141e';
    c.beginPath();
    c.ellipse(4.5 + stride * 0.4, -1, 4.5, 9.8, -0.14, 0, Math.PI * 2);
    c.fill();

    if (!hurt) {
      // Subtle thigh skin highlight + thin golden thigh straps
      c.fillStyle = 'rgba(218, 190, 182, 0.68)';
      c.beginPath();
      c.ellipse(4.5 + stride * 0.3, -6, 3.0, 3.6, -0.14, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#d4a259';
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(1.8 + stride * 0.3, -7.5);
      c.lineTo(7.2 + stride * 0.3, -4.5);
      c.moveTo(1.8 + stride * 0.3, -4.5);
      c.lineTo(7.2 + stride * 0.3, -7.2);
      c.stroke();
    }

    // 5. Outstretched Casting Arm (Left hand with claws, gold bangle, golden starburst & glass shard)
    c.save();
    const handFloat = Math.sin(now * 0.007 + (isClone ? 1.2 : 0)) * 1.4;
    c.strokeStyle = hurt ? '#ffffff' : '#14151f';
    c.lineWidth = 3.9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-6, -29 + bob);
    c.lineTo(-14, -27 + bob);
    c.lineTo(-19, -31 + bob + handFloat);
    c.stroke();

    if (!hurt) {
      // Gold wrist bangle
      c.strokeStyle = '#e3b868';
      c.lineWidth = 1.9;
      c.beginPath();
      c.moveTo(-16.5, -28 + bob + handFloat * 0.5);
      c.lineTo(-15.5, -30.5 + bob + handFloat * 0.5);
      c.stroke();

      // Clawed fingertips
      c.strokeStyle = '#09090d';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-19, -31 + bob + handFloat);
      c.lineTo(-22, -33.5 + bob + handFloat);
      c.moveTo(-19, -31 + bob + handFloat);
      c.lineTo(-22.5, -30.5 + bob + handFloat);
      c.stroke();

      // Golden casting spark
      c.shadowColor = '#f59e0b';
      c.shadowBlur = 10;
      drawStarburst(c, -23.5, -35 + bob + handFloat, 5.8 + handFloat * 0.4, 1.3, '#f5d07a', '#ffffff');
      c.shadowBlur = 0;
    }
    c.restore();

    // 6. Fitted Obsidian Bodysuit, Crimson Sash & Sculpted Gold Chestplate
    const torsoGrad = c.createLinearGradient(-8, -32 + bob, 9, -8 + bob);
    torsoGrad.addColorStop(0, '#1e2030');
    torsoGrad.addColorStop(0.45, '#0f1018');
    torsoGrad.addColorStop(1, '#261420');
    c.fillStyle = hurt ? '#ffffff' : torsoGrad;
    c.beginPath();
    c.moveTo(-7.2, -31.5 + bob);
    c.lineTo(7.5, -31.5 + bob);
    c.lineTo(5.6, -19.5 + bob);
    c.lineTo(8.5, -8.5 + bob);
    c.lineTo(-7.8, -8.5 + bob);
    c.lineTo(-5.2, -19.5 + bob);
    c.closePath();
    c.fill();

    if (!hurt) {
      // Deep translucent center cutout on chest/torso
      c.fillStyle = 'rgba(130, 102, 102, 0.52)';
      c.beginPath();
      c.moveTo(-2.1, -28 + bob);
      c.lineTo(2.4, -28 + bob);
      c.lineTo(1.2, -19 + bob);
      c.lineTo(-0.8, -19 + bob);
      c.closePath();
      c.fill();

      // Crimson shoulder trim / mantle
      c.fillStyle = '#881322';
      c.beginPath();
      c.moveTo(-9, -32.5 + bob);
      c.quadraticCurveTo(-4, -29.5 + bob, -1, -28 + bob);
      c.lineTo(-7.5, -26.5 + bob);
      c.closePath();
      c.fill();

      c.beginPath();
      c.moveTo(9, -32.5 + bob);
      c.quadraticCurveTo(4, -29.5 + bob, 1.5, -28 + bob);
      c.lineTo(7.5, -26.5 + bob);
      c.closePath();
      c.fill();

      // Crimson hip sash drape
      c.fillStyle = '#991b22';
      c.beginPath();
      c.moveTo(-7.5, -13.5 + bob);
      c.quadraticCurveTo(0, -10.5 + bob, 8.6, -9.5 + bob);
      c.lineTo(8.2, -6 + bob);
      c.quadraticCurveTo(0, -7.8 + bob, -7.8, -10.5 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#450a12';
      c.lineWidth = 0.8;
      c.stroke();

      // Ornate layered gold breastplate / gorget
      const goldPlate = c.createLinearGradient(-7, -33 + bob, 7, -21 + bob);
      goldPlate.addColorStop(0, '#784e19');
      goldPlate.addColorStop(0.42, '#f5d98e');
      goldPlate.addColorStop(0.68, '#b88532');
      goldPlate.addColorStop(1, '#5e3c12');
      c.fillStyle = goldPlate;
      c.beginPath();
      c.moveTo(-7.6, -32.5 + bob);
      c.quadraticCurveTo(0, -29 + bob, 7.6, -32.5 + bob);
      c.lineTo(5.6, -24 + bob);
      c.lineTo(0.2, -20.5 + bob);
      c.lineTo(-5.2, -24 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#5c3810';
      c.lineWidth = 0.9;
      c.stroke();
    }

    // 7. Neck, Head, Gold Eyes & Tear Markings, Sleek Hair & Gold Crown Diadem
    c.fillStyle = hurt ? '#ffffff' : '#c9aba5';
    c.fillRect(-2.2, -35 + bob, 4.6, 5);

    c.fillStyle = hurt ? '#ffffff' : '#ebd4ce';
    c.beginPath();
    c.ellipse(0.5, -40.2 + bob, 7.5, 8.2, 0, 0, Math.PI * 2);
    c.fill();

    if (!hurt) {
      // Crimson hanging drop earring
      c.strokeStyle = '#d4a259';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-5.8, -38.5 + bob);
      c.lineTo(-6.2, -34.2 + bob);
      c.stroke();
      c.fillStyle = '#dc2626';
      c.beginPath();
      c.arc(-6.2, -33.6 + bob, 1.3, 0, Math.PI * 2);
      c.fill();

      // Vertical gold ritual tear lines beneath eyes
      c.strokeStyle = '#eab308';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-1.4, -39.2 + bob);
      c.lineTo(-1.6, -35.8 + bob);
      c.moveTo(4.0, -39.2 + bob);
      c.lineTo(4.2, -35.8 + bob);
      c.stroke();

      // Dark dramatic eye makeup + glowing gold irises
      c.fillStyle = '#190f18';
      c.beginPath();
      c.ellipse(-1.4, -40.3 + bob, 2.0, 1.2, 0, 0, Math.PI * 2);
      c.ellipse(4.0, -40.3 + bob, 2.0, 1.2, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#fde047';
      c.beginPath();
      c.arc(-1.1, -40.3 + bob, 0.9, 0, Math.PI * 2);
      c.arc(4.2, -40.3 + bob, 0.9, 0, Math.PI * 2);
      c.fill();

      // Dark plum-black lips
      c.fillStyle = '#25101b';
      c.beginPath();
      c.ellipse(1.5, -35.6 + bob, 2.3, 0.9, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Swept-back dark navy-indigo hair
    c.fillStyle = hurt ? '#ffffff' : '#141726';
    c.beginPath();
    c.moveTo(-7.2, -40 + bob);
    c.quadraticCurveTo(-7.5, -49.5 + bob, 0.5, -49.8 + bob);
    c.quadraticCurveTo(8.2, -49.2 + bob, 8.2, -40 + bob);
    c.lineTo(6.2, -43.5 + bob);
    c.quadraticCurveTo(1.2, -46.8 + bob, -4.4, -43 + bob);
    c.lineTo(-6.2, -36 + bob);
    c.closePath();
    c.fill();

    if (!hurt) {
      // Hair slate sheen highlight
      c.strokeStyle = 'rgba(116, 128, 176, 0.45)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-4.8, -45.5 + bob);
      c.quadraticCurveTo(0.2, -48.5 + bob, 5.2, -45.2 + bob);
      c.stroke();

      // Sharp central pointed gold forehead diadem / tiara
      const tiaraGrad = c.createLinearGradient(-3, -53 + bob, 4, -45 + bob);
      tiaraGrad.addColorStop(0, '#784e18');
      tiaraGrad.addColorStop(0.5, '#fae4a5');
      tiaraGrad.addColorStop(1, '#9c6e26');
      c.fillStyle = tiaraGrad;
      c.beginPath();
      c.moveTo(0.5, -53.2 + bob);
      c.lineTo(4.2, -46 + bob);
      c.lineTo(0.5, -44.8 + bob);
      c.lineTo(-3.2, -46 + bob);
      c.closePath();
      c.fill();
      c.strokeStyle = '#5c390f';
      c.lineWidth = 0.7;
      c.stroke();
    }

    // 8. Noxian Dark-Iron & Crimson Staff (Front hand, animated swing)
    const aaAnim = isClone ? 0 : ch.aaAnim;
    const aaSwing = isClone ? 1 : ch.aaSwingDir;
    const swing = aaAnim > 0 ? Math.sin((aaAnim / 0.20) * Math.PI) * 1.25 * aaSwing : 0;
    const pulse = 0.92 + Math.sin(now * 0.0085 + (isClone ? 0.9 : 0)) * 0.12;

    c.save();
    c.translate(10.5, -21.5 + bob);
    c.rotate(0.16 + swing);

    // Shaft base (crimson crisscross wrapped grip)
    c.strokeStyle = hurt ? '#ffffff' : '#261e24';
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(0, 19);
    c.lineTo(3.2, -16);
    c.stroke();

    if (!hurt) {
      c.strokeStyle = '#991b22';
      c.lineWidth = 1.6;
      c.setLineDash([2.8, 2.2]);
      c.beginPath();
      c.moveTo(0.2, 16);
      c.lineTo(2.4, -7);
      c.stroke();
      c.setLineDash([]);

      // Spiked dark iron guard collar below prongs
      c.fillStyle = '#3f3f46';
      c.strokeStyle = '#18181b';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-2.6, -10.5);
      c.lineTo(7.4, -10.5);
      c.lineTo(3.6, -14.2);
      c.lineTo(1.2, -14.2);
      c.closePath();
      c.fill();
      c.stroke();

      // Jagged forked dark-obsidian trident/chalice prongs
      c.fillStyle = '#27272a';
      c.strokeStyle = '#9ca3af';
      c.lineWidth = 0.7;
      // Left jagged blade
      c.beginPath();
      c.moveTo(1.2, -14.5);
      c.lineTo(-4.8, -23.5);
      c.lineTo(-1.2, -26.5);
      c.lineTo(-0.4, -20.5);
      c.lineTo(2.2, -16.5);
      c.closePath();
      c.fill();
      c.stroke();
      // Right jagged blade
      c.beginPath();
      c.moveTo(3.4, -14.5);
      c.lineTo(9.8, -22.8);
      c.lineTo(7.0, -27.2);
      c.lineTo(5.6, -20.2);
      c.lineTo(2.8, -16.5);
      c.closePath();
      c.fill();
      c.stroke();

      // Crimson energy reflection along inner prongs
      c.strokeStyle = '#ef4444';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-1.2, -25.2);
      c.lineTo(1.8, -16.8);
      c.moveTo(6.8, -25.8);
      c.lineTo(3.2, -16.8);
      c.stroke();

      // Floating glowing crimson swirling sigil / shattered rose shard
      c.save();
      c.translate(3.0, -29.8);
      c.scale(pulse, pulse);
      c.shadowColor = '#ef4444';
      c.shadowBlur = 14;
      const sigilGrad = c.createRadialGradient(0, -1, 0.8, 0, 0, 7.5);
      sigilGrad.addColorStop(0, '#ffe4e6');
      sigilGrad.addColorStop(0.35, '#fb3b5f');
      sigilGrad.addColorStop(0.75, '#b91c1c');
      sigilGrad.addColorStop(1, 'rgba(69, 10, 18, 0.4)');
      c.fillStyle = sigilGrad;
      c.beginPath();
      c.moveTo(0, -7.8);
      c.lineTo(5.6, -1.2);
      c.lineTo(2.4, 5.8);
      c.lineTo(0, 7.8);
      c.lineTo(-2.6, 5.0);
      c.lineTo(-5.8, -2.0);
      c.closePath();
      c.fill();

      // Inner dark swirling eye
      c.fillStyle = '#450a14';
      c.beginPath();
      c.arc(0, -0.2, 1.9, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#fda4af';
      c.lineWidth = 0.85;
      c.beginPath();
      c.arc(0, -0.2, 3.1, 0.2, Math.PI * 1.35);
      c.stroke();
      c.shadowBlur = 0;
      c.restore();

      // Clawed gloved hand gripping the staff + gold wrist bangle
      c.fillStyle = '#111118';
      c.beginPath();
      c.ellipse(0.6, -2.4, 3.3, 2.5, -0.2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#e3b868';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-2.2, -0.6);
      c.lineTo(2.8, -1.6);
      c.stroke();
    }

    c.restore();
    c.restore();
  }

  window.registerChampion({
    id: 'leblanc',
    label: 'LeBlanc',
    info: { role: 'Sát Thủ / Pháp Sư', res: 'NĂNG LƯỢNG', hp: 900, ad: 57, arm: 25, as: 0.80, spells: ['flash', 'ignite'] },
    growth: { hpG: 78, adG: 2.9, asG: 0.025, armG: 3.1, mrG: 1.5 },
    skills: {
      P: { name: 'Ảo Ảnh (Nội tại)', meta: 'Hồi: 35s | Khi máu <= 40%: Tàng hình 1s + Phân thân 6.5s', desc: 'Khi nhận sát thương khiến máu tụt xuống <= 40% (còn sống), LeBlanc lập tức tàng hình 1s và triệu hồi một Phân thân giả di chuyển đánh lạc hướng kẻ địch trong 6.5s.' },
      Q: { name: 'Ấn Ác Ý (Q)', meta: 'Hồi: 5.5s | 45 NL | Tầm: 350 px | Gắn ấn nổ thêm ST phép', desc: 'Phóng cầu ma thuật đuổi mục tiêu gây ST phép và gắn Ấn Ác Ý (3.5s). Kỹ năng tiếp theo của LeBlanc kích nổ Ấn gây thêm lượng lớn ST phép; hạ gục bằng Q hoặc nổ Ấn hoàn lại 45 NL & giảm 30% hồi chiêu Q.' },
      W: { name: 'Biến Ảnh (W)', meta: 'Hồi: 10s | 55 NL | Tầm: 245 px | Lướt dậm AoE, tái kích hoạt quay lại', desc: 'Để lại bệ ấn (4s) và lướt nhanh (xuyên Địa Chấn) dậm nổ ST phép diện rộng (112 px), kích nổ Ấn Ác Ý. Bấm W lần nữa sau 0.25s để dịch chuyển ngược về vị trí bệ ấn.' },
      E: { name: 'Sợi Xích Siêu Phàm (E)', meta: 'Hồi: 9.5s | 50 NL | Tầm: 375 px | Xích trói chân 1.5s sau 1.5s', desc: 'Bắn dây xích trói mục tiêu đầu tiên gây ST phép. Nếu giữ khoảng cách (<= 385 px) đủ 1.5s, dây xích nổ thêm ST phép (kích nổ Ấn) và Trói chân 1.5s (chặn di chuyển/lướt).' },
      R: { name: 'Mô Phỏng (R)', meta: 'Hồi: 22s | 0 NL | Tung lại phiên bản cường hóa của chiêu Q/W/E vừa dùng', desc: 'Mô phỏng và cường hóa chiêu cơ bản gần nhất vừa dùng: R-Q nổ Ấn cực mạnh; R-W lướt bệ ấn độc lập; R-E bắn xích trói sát thương cao. Bị khóa tới khi tung một chiêu Q/W/E đầu tiên.' }
    },
    portraitBg: '#3b0712',
    drawPortrait(c) {
      // Deep Noxian crimson backdrop
      const bgGrad = c.createRadialGradient(48, 36, 8, 48, 48, 66);
      bgGrad.addColorStop(0, '#8f1d2c');
      bgGrad.addColorStop(0.55, '#470a14');
      bgGrad.addColorStop(1, '#120307');
      c.fillStyle = bgGrad;
      c.fillRect(0, 0, 96, 96);

      // Subtle background chain silhouettes
      c.strokeStyle = 'rgba(18, 4, 8, 0.42)';
      c.lineWidth = 4.2;
      c.setLineDash([7, 4]);
      c.beginPath();
      c.moveTo(-4, 24);
      c.lineTo(98, 72);
      c.moveTo(-2, 74);
      c.lineTo(96, 20);
      c.stroke();
      c.setLineDash([]);

      // Translucent diagonal shattered-mirror light beams
      c.fillStyle = 'rgba(245, 212, 138, 0.14)';
      c.beginPath();
      c.moveTo(64, 0);
      c.lineTo(96, 0);
      c.lineTo(96, 48);
      c.lineTo(54, 42);
      c.closePath();
      c.fill();

      c.strokeStyle = 'rgba(255, 236, 186, 0.35)';
      c.lineWidth = 1.05;
      c.beginPath();
      c.moveTo(62, 0);
      c.lineTo(84, 46);
      c.lineTo(96, 36);
      c.moveTo(14, 0);
      c.lineTo(30, 56);
      c.moveTo(68, 96);
      c.lineTo(96, 62);
      c.stroke();

      // Massive Gilded Wing Collar (Mirror Plates)
      const colGradL = c.createLinearGradient(6, 4, 44, 58);
      colGradL.addColorStop(0, '#704917');
      colGradL.addColorStop(0.35, '#fae3a3');
      colGradL.addColorStop(0.7, '#c28e3c');
      colGradL.addColorStop(1, '#5c3810');
      c.fillStyle = colGradL;
      c.beginPath();
      c.moveTo(42, 60);
      c.quadraticCurveTo(18, 56, 8, 22);
      c.quadraticCurveTo(22, 22, 34, 14);
      c.quadraticCurveTo(36, 38, 44, 54);
      c.closePath();
      c.fill();

      const colGradR = c.createLinearGradient(90, 4, 52, 58);
      colGradR.addColorStop(0, '#704917');
      colGradR.addColorStop(0.35, '#fae3a3');
      colGradR.addColorStop(0.7, '#c28e3c');
      colGradR.addColorStop(1, '#5c3810');
      c.fillStyle = colGradR;
      c.beginPath();
      c.moveTo(54, 60);
      c.quadraticCurveTo(78, 56, 88, 20);
      c.quadraticCurveTo(74, 21, 62, 12);
      c.quadraticCurveTo(60, 38, 52, 54);
      c.closePath();
      c.fill();

      // Subtle dark rims & faint mirrored reflection curves inside the collar plates
      c.strokeStyle = '#3b0a12';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(11, 24);
      c.quadraticCurveTo(20, 52, 41, 58);
      c.moveTo(85, 22);
      c.quadraticCurveTo(76, 52, 55, 58);
      c.stroke();

      c.fillStyle = 'rgba(115, 68, 30, 0.28)';
      c.beginPath();
      c.ellipse(26, 36, 5.5, 9.5, -0.25, 0, Math.PI * 2);
      c.ellipse(70, 35, 5.5, 9.5, 0.25, 0, Math.PI * 2);
      c.fill();

      // Back swept-dark navy hair
      const hairGrad = c.createLinearGradient(48, 12, 48, 72);
      hairGrad.addColorStop(0, '#2a304d');
      hairGrad.addColorStop(0.5, '#131624');
      hairGrad.addColorStop(1, '#090a10');
      c.fillStyle = hairGrad;
      c.beginPath();
      c.moveTo(28, 74);
      c.quadraticCurveTo(26, 20, 48, 18);
      c.quadraticCurveTo(70, 20, 68, 74);
      c.closePath();
      c.fill();

      // Shoulders / Crimson capelet & Obsidian bodysuit
      c.fillStyle = '#0e0f18';
      c.beginPath();
      c.moveTo(12, 96);
      c.lineTo(18, 72);
      c.quadraticCurveTo(32, 63, 48, 63);
      c.quadraticCurveTo(64, 63, 78, 72);
      c.lineTo(84, 96);
      c.closePath();
      c.fill();

      // Crimson shoulder trim
      c.fillStyle = '#8f1624';
      c.beginPath();
      c.moveTo(18, 73);
      c.quadraticCurveTo(28, 65, 36, 65);
      c.lineTo(27, 74);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(78, 73);
      c.quadraticCurveTo(68, 65, 60, 65);
      c.lineTo(69, 74);
      c.closePath();
      c.fill();

      // Neck & Deep center sternum cutout
      c.fillStyle = '#cbb0aa';
      c.fillRect(42, 56, 12, 16);
      c.fillStyle = '#735857';
      c.beginPath();
      c.moveTo(43, 72);
      c.lineTo(53, 72);
      c.lineTo(50, 96);
      c.lineTo(46, 96);
      c.closePath();
      c.fill();

      // Ornate Sculpted Antique-Gold Chestplate / Gorget
      const armorGrad = c.createLinearGradient(28, 63, 68, 92);
      armorGrad.addColorStop(0, '#6e4716');
      armorGrad.addColorStop(0.38, '#f5d78c');
      armorGrad.addColorStop(0.65, '#ba8735');
      armorGrad.addColorStop(1, '#5e3b12');
      c.fillStyle = armorGrad;
      c.beginPath();
      c.moveTo(27, 68);
      c.quadraticCurveTo(38, 63, 48, 71);
      c.quadraticCurveTo(58, 63, 69, 68);
      c.lineTo(62, 85);
      c.lineTo(52, 89);
      c.lineTo(48, 78);
      c.lineTo(44, 89);
      c.lineTo(34, 85);
      c.closePath();
      c.fill();
      c.strokeStyle = '#4f300d';
      c.lineWidth = 1.2;
      c.stroke();

      // Sculpted pale porcelain face
      const faceGrad = c.createRadialGradient(48, 41, 3, 48, 44, 18);
      faceGrad.addColorStop(0, '#f4e3de');
      faceGrad.addColorStop(0.75, '#dfcac4');
      faceGrad.addColorStop(1, '#b59996');
      c.fillStyle = faceGrad;
      c.beginPath();
      c.moveTo(35, 39);
      c.quadraticCurveTo(35, 25, 48, 25);
      c.quadraticCurveTo(61, 25, 61, 39);
      c.quadraticCurveTo(60, 56, 48, 61);
      c.quadraticCurveTo(36, 56, 35, 39);
      c.closePath();
      c.fill();

      // Hanging red-gold earrings
      c.strokeStyle = '#d4a259';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(34.5, 47);
      c.lineTo(33.5, 56);
      c.moveTo(61.5, 47);
      c.lineTo(62.5, 56);
      c.stroke();
      c.fillStyle = '#dc2626';
      c.beginPath();
      c.arc(33.5, 57, 1.9, 0, Math.PI * 2);
      c.arc(62.5, 57, 1.9, 0, Math.PI * 2);
      c.fill();

      // Arched dark eyebrows
      c.strokeStyle = '#141521';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(37.5, 39.2);
      c.quadraticCurveTo(41.5, 36.5, 45.5, 39.0);
      c.moveTo(58.5, 39.2);
      c.quadraticCurveTo(54.5, 36.5, 50.5, 39.0);
      c.stroke();

      // Smoky dark eyes with glowing golden irises
      c.fillStyle = '#1f101a';
      c.beginPath();
      c.ellipse(41.6, 42.5, 3.6, 2.2, 0.12, 0, Math.PI * 2);
      c.ellipse(54.4, 42.5, 3.6, 2.2, -0.12, 0, Math.PI * 2);
      c.fill();

      c.shadowColor = '#facc15';
      c.shadowBlur = 5;
      c.fillStyle = '#facc15';
      c.beginPath();
      c.arc(41.8, 42.5, 1.6, 0, Math.PI * 2);
      c.arc(54.2, 42.5, 1.6, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      c.fillStyle = '#fef9c3';
      c.beginPath();
      c.arc(42.3, 42.0, 0.65, 0, Math.PI * 2);
      c.arc(54.7, 42.0, 0.65, 0, Math.PI * 2);
      c.fill();

      // Iconic golden vertical tear markings under both eyes
      const tearGrad = c.createLinearGradient(0, 44, 0, 53);
      tearGrad.addColorStop(0, '#fef08a');
      tearGrad.addColorStop(0.65, '#d9a132');
      tearGrad.addColorStop(1, 'rgba(180, 118, 22, 0.15)');
      c.strokeStyle = tearGrad;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(41.4, 44.5);
      c.lineTo(40.7, 52.8);
      c.moveTo(54.6, 44.5);
      c.lineTo(55.3, 52.8);
      c.stroke();

      c.fillStyle = '#fde047';
      c.beginPath();
      c.arc(41.0, 46.8, 1.1, 0, Math.PI * 2);
      c.arc(55.0, 46.8, 1.1, 0, Math.PI * 2);
      c.fill();

      // Subtle nose shadow
      c.strokeStyle = 'rgba(130, 96, 94, 0.45)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(48, 43);
      c.lineTo(46.8, 49.5);
      c.lineTo(49.2, 49.5);
      c.stroke();

      // Dark obsidian-plum lips
      c.fillStyle = '#25111c';
      c.beginPath();
      c.moveTo(43.2, 54.0);
      c.quadraticCurveTo(46.2, 52.4, 48, 53.2);
      c.quadraticCurveTo(49.8, 52.4, 52.8, 54.0);
      c.quadraticCurveTo(48, 56.6, 43.2, 54.0);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(218, 178, 186, 0.35)';
      c.fillRect(46.8, 54.2, 2.4, 0.8);

      // Front parted sleek hair framing face
      c.fillStyle = '#141726';
      c.beginPath();
      c.moveTo(31, 60);
      c.quadraticCurveTo(32, 22, 48, 20);
      c.quadraticCurveTo(64, 22, 65, 60);
      c.lineTo(60, 40);
      c.quadraticCurveTo(59, 28, 48, 29);
      c.quadraticCurveTo(37, 28, 36, 40);
      c.closePath();
      c.fill();

      // Hair cool sheen
      c.strokeStyle = 'rgba(128, 144, 198, 0.45)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(36, 31);
      c.quadraticCurveTo(41, 23, 47, 23);
      c.moveTo(60, 31);
      c.quadraticCurveTo(55, 23, 49, 23);
      c.stroke();

      // Sharp central pointed antique-gold crown diadem
      const crownGrad = c.createLinearGradient(42, 10, 54, 27);
      crownGrad.addColorStop(0, '#784e17');
      crownGrad.addColorStop(0.5, '#fcf0be');
      crownGrad.addColorStop(1, '#9e6f26');
      c.fillStyle = crownGrad;
      c.beginPath();
      c.moveTo(48, 10.5);
      c.lineTo(54.5, 24.5);
      c.lineTo(48, 27.5);
      c.lineTo(41.5, 24.5);
      c.closePath();
      c.fill();
      c.strokeStyle = '#5c390f';
      c.lineWidth = 1.0;
      c.stroke();

      // Foreground hint of dark staff prongs + glowing crimson aura on lower-left edge
      c.fillStyle = '#27272a';
      c.strokeStyle = '#a1a1aa';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(4, 96);
      c.lineTo(8, 66);
      c.lineTo(2, 54);
      c.lineTo(9, 60);
      c.lineTo(14, 52);
      c.lineTo(12, 68);
      c.lineTo(8, 96);
      c.closePath();
      c.fill();
      c.stroke();

      c.shadowColor = '#ef4444';
      c.shadowBlur = 12;
      c.fillStyle = '#f43f5e';
      c.beginPath();
      c.moveTo(8, 44);
      c.lineTo(13, 52);
      c.lineTo(8, 59);
      c.lineTo(3, 51);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;

      // Foreground golden casting spark & tiny glass shard on far-right edge
      c.shadowColor = '#f59e0b';
      c.shadowBlur = 10;
      drawStarburst(c, 84, 46, 8.5, 1.8, '#fae09b', '#ffffff');
      c.shadowBlur = 0;

      c.fillStyle = 'rgba(247, 224, 160, 0.7)';
      c.strokeStyle = '#fffbeb';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(74, 56);
      c.lineTo(81, 53);
      c.lineTo(78, 61);
      c.closePath();
      c.fill();
      c.stroke();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w / 2;
      const cy = h / 2;
      const u = Math.min(w, h) / 56;

      if (slot === 'P') {
        c.fillStyle = '#26060d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f43f5e';
        c.lineWidth = 2.6 * u;
        c.beginPath();
        c.arc(cx - 5.5 * u, cy, 10 * u, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#f5d08a';
        c.beginPath();
        c.arc(cx + 5.5 * u, cy, 10 * u, 0, Math.PI * 2);
        c.stroke();
        drawStarburst(c, cx, cy, 7 * u, 2 * u, '#fbbf24', '#fff7ed');
      } else if (slot === 'Q') {
        c.fillStyle = '#2e0711';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f43f5e';
        c.lineWidth = 3 * u;
        c.beginPath();
        c.arc(cx, cy, 13 * u, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#f5d08a';
        c.beginPath();
        c.moveTo(cx, cy - 17 * u);
        c.lineTo(cx + 8 * u, cy);
        c.lineTo(cx, cy + 17 * u);
        c.lineTo(cx - 8 * u, cy);
        c.closePath();
        c.fill();
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(cx, cy, 5 * u, 0, Math.PI * 2);
        c.fill();
      } else if (slot === 'W') {
        c.fillStyle = '#24080e';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#f5d08a';
        c.lineWidth = 2.8 * u;
        c.setLineDash([4 * u, 3 * u]);
        c.beginPath();
        c.moveTo(cx - 15 * u, cy + 14 * u);
        c.lineTo(cx + 11 * u, cy - 10 * u);
        c.stroke();
        c.setLineDash([]);
        c.strokeStyle = '#ef4444';
        c.lineWidth = 2.6 * u;
        c.beginPath();
        c.arc(cx - 13 * u, cy + 12 * u, 6 * u, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#fb7185';
        c.beginPath();
        c.arc(cx + 12 * u, cy - 12 * u, 8 * u, 0, Math.PI * 2);
        c.fill();
      } else if (slot === 'E') {
        c.fillStyle = '#1f060c';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fb7185';
        c.lineWidth = 3.5 * u;
        c.setLineDash([5 * u, 3 * u]);
        c.beginPath();
        c.moveTo(cx - 18 * u, cy + 18 * u);
        c.lineTo(cx + 15 * u, cy - 15 * u);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(cx, cy, 6.5 * u, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#f5d08a';
        c.lineWidth = 2 * u;
        c.stroke();
      } else if (slot === 'R') {
        c.fillStyle = '#33110d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 3.5 * u;
        c.beginPath();
        c.arc(cx, cy, 16 * u, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#f43f5e';
        c.lineWidth = 2.4 * u;
        c.beginPath();
        c.moveTo(cx - 10 * u, cy - 5 * u);
        c.lineTo(cx, cy - 14 * u);
        c.lineTo(cx + 10 * u, cy - 5 * u);
        c.lineTo(cx, cy + 14 * u);
        c.closePath();
        c.stroke();
        c.fillStyle = '#fde68a';
        c.beginPath();
        c.arc(cx, cy - 2 * u, 4.5 * u, 0, Math.PI * 2);
        c.fill();
      }
    },
    draw(c, ch, api) {
      drawLeBlanc(c, ch, false, api);
    },
    championRings: [
      {
        order: 210,
        draw(c, ch, opp, api) {
          if (ch.lbQMark && ch.lbQMark.timer > 0) {
            const t = performance.now() * 0.008;
            c.save();
            c.translate(0, -56 - ch.airborneZ);
            c.rotate(Math.sin(t) * 0.16);
            c.strokeStyle = ch.lbQMark.isMimic ? '#fbbf24' : '#f43f5e';
            c.fillStyle = ch.lbQMark.isMimic ? 'rgba(251, 191, 36, 0.36)' : 'rgba(225, 29, 72, 0.36)';
            c.shadowColor = ch.lbQMark.isMimic ? '#f59e0b' : '#ef4444';
            c.shadowBlur = 10;
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(0, -10);
            c.lineTo(8, 0);
            c.lineTo(0, 10);
            c.lineTo(-8, 0);
            c.closePath();
            c.fill();
            c.stroke();
            c.shadowBlur = 0;
            c.restore();
          }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.lbQMark && m.lbQMark.timer > 0) {
        ctx.save();
        ctx.translate(m.x, m.y - 34);
        ctx.strokeStyle = m.lbQMark.isMimic ? '#fbbf24' : '#f43f5e';
        ctx.fillStyle = m.lbQMark.isMimic ? 'rgba(251, 191, 36, 0.36)' : 'rgba(225, 29, 72, 0.36)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    },
    groundFx: [
      {
        order: 70,
        draw(ctx, api) {
          for (const ch of (api.getAllChampions ? api.getAllChampions() : [api.state.fighters.blue, api.state.fighters.red])) {
            if (!ch || !ch.alive || ch.id !== 'leblanc') continue;
            for (const padObj of [{ pad: ch.lbWPad, col: '#f43f5e', label: 'W' }, { pad: ch.lbRPad, col: '#fbbf24', label: 'R' }]) {
              if (!padObj.pad) continue;
              const pd = padObj.pad;
              const frac = clamp(pd.life / pd.maxLife, 0, 1);
              ctx.save();
              ctx.translate(pd.x, pd.y);
              ctx.fillStyle = padObj.label === 'R' ? 'rgba(251, 191, 36, 0.20)' : 'rgba(225, 29, 72, 0.20)';
              ctx.beginPath();
              ctx.ellipse(0, 2, 24, 12, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = padObj.col;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.ellipse(0, 2, 24, 12, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
              ctx.stroke();
              ctx.fillStyle = padObj.col;
              ctx.globalAlpha = 0.78;
              ctx.beginPath();
              ctx.moveTo(-6, -4);
              ctx.lineTo(-9, -18);
              ctx.lineTo(0, -24);
              ctx.lineTo(9, -18);
              ctx.lineTo(6, -4);
              ctx.closePath();
              ctx.fill();
              ctx.globalAlpha = 1;
              ctx.font = 'bold 9.5px "Segoe UI", sans-serif';
              ctx.textAlign = 'center';
              ctx.fillStyle = padObj.label === 'R' ? '#231005' : '#fff';
              ctx.fillText(padObj.label, 0, -9);
              ctx.restore();
            }
          }

          for (const tc of api.state.lbChains) {
            if (!tc.owner.alive || !tc.target.alive) continue;
            const pct = clamp(1 - tc.timer / tc.maxTimer, 0, 1);
            ctx.save();
            ctx.strokeStyle = tc.isMimic ? '#fbbf24' : '#f43f5e';
            ctx.shadowColor = tc.isMimic ? '#f59e0b' : '#dc2626';
            ctx.shadowBlur = 10 + pct * 8;
            ctx.lineWidth = 2.5 + pct * 2.5;
            ctx.setLineDash([8, 4]);
            ctx.beginPath();
            ctx.moveTo(tc.owner.x, tc.owner.y - 16);
            ctx.lineTo(tc.target.x, tc.target.y - 14);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.strokeStyle = `rgba(255, 241, 200, ${0.42 + pct * 0.5})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(tc.target.x, tc.target.y - 14, tc.target.r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.restore();
          }
        }
      }
    ],
    collectRenderItems(renderList, ctx, api) {
      for (const cl of api.state.lbClones) {
        if (!cl.alive) continue;
        renderList.push({ y: cl.y, draw: () => drawLeBlanc(ctx, cl, true, api) });
      }
    },
    projectiles: {
      lbAuto(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(2.5, 0, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      },
      lbQ(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isMimic ? '#f59e0b' : '#ef4444';
        ctx.shadowBlur = 14;
        ctx.fillStyle = p.isMimic ? '#fbbf24' : '#e11d48';
        ctx.beginPath();
        ctx.arc(0, 0, p.isMimic ? 10 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.isMimic ? '#fef3c7' : '#f5d08a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fff5f5';
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      },
      lbE(ctx, p, api) {
        ctx.rotate(p.spin);
        ctx.shadowColor = p.isMimic ? '#f59e0b' : '#dc2626';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = p.isMimic ? '#fde68a' : '#fb7185';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();
        ctx.fillStyle = p.isMimic ? '#fbbf24' : '#e11d48';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(2, -5.5);
        ctx.lineTo(5, 0);
        ctx.lineTo(2, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      lbWSlam(ctx, s, a, api) {
        ctx.strokeStyle = s.isMimic ? `rgba(251, 191, 36, ${a})` : `rgba(244, 63, 94, ${a})`;
        ctx.fillStyle = s.isMimic ? `rgba(217, 119, 6, ${0.22 * a})` : `rgba(185, 28, 28, ${0.24 * a})`;
        ctx.shadowColor = s.isMimic ? '#f59e0b' : '#ef4444';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 7 * a;
        const rad = (s.radius || 112) * (1.06 - a * 0.24);
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, rad, rad * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Shattered glass crack accents
        ctx.strokeStyle = `rgba(254, 240, 188, ${a * 0.7})`;
        ctx.lineWidth = 1.6 * a;
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3 + 0.3;
          ctx.beginPath();
          ctx.moveTo(s.x + Math.cos(ang) * rad * 0.38, s.y + Math.sin(ang) * rad * 0.24);
          ctx.lineTo(s.x + Math.cos(ang) * rad * 0.92, s.y + Math.sin(ang) * rad * 0.56);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      },
      lbQPop(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 63, 94, ${a})`;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 6 * a;
        const rad = 16 + (1 - a) * 34;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(251, 211, 128, ${a})`;
        ctx.lineWidth = 3 * a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    minimap: [
      {
        stage: 'post',
        draw(mc, mw, mh, W, H, is1v1, api) {
          for (const cl of api.state.lbClones) {
            if (!cl.alive) continue;
            const mx = (cl.x / W) * mw, my = (cl.y / H) * mh;
            mc.fillStyle = cl.team === 'blue' ? '#0ea5e9' : '#dc2626';
            mc.strokeStyle = '#ffffff';
            mc.lineWidth = is1v1 ? 1.8 : 1.6;
            mc.beginPath();
            mc.arc(mx, my, is1v1 ? 5.5 : 5.2, 0, Math.PI * 2);
            mc.fill();
            mc.stroke();
          }
        }
      }
    ],
    getOverheadStatus(ch, opp, api) {
      return ch.lbStealthTimer > 0 ? { priority: 150, text: `TÀNG HÌNH (${ch.lbStealthTimer.toFixed(1)}s)`, color: '#fb7185' } : null;
    },
    sfx: {
      lbMirror() { this.tone('sine', 780, 1360, 0.24, 0.18); this.whoosh(1800, 620, 0.22, 0.22, 2.6); },
      lbQ() { this.tone('sine', 620, 1280, 0.16, 0.16); this.whoosh(2200, 920, 0.15, 0.18, 2.8); },
      lbQPop() { this.tone('triangle', 1420, 540, 0.20, 0.24); this.tone('sine', 880, 1640, 0.16, 0.18); this.whoosh(2800, 420, 0.22, 0.24, 2.0); },
      lbW() { this.whoosh(2400, 520, 0.18, 0.26, 2.5); this.tone('sine', 420, 1180, 0.16, 0.18); },
      lbWBack() { this.tone('sine', 1360, 680, 0.14, 0.20); this.whoosh(1900, 740, 0.14, 0.22, 3.0); },
      lbE() { this.whoosh(2100, 460, 0.20, 0.20, 2.4); this.tone('triangle', 920, 380, 0.16, 0.15); },
      lbERoot() { this.tone('sawtooth', 580, 220, 0.24, 0.22); this.tone('sine', 1240, 620, 0.20, 0.18); },
      lbR() { this.tone('sine', 520, 1480, 0.28, 0.20); this.whoosh(1100, 2600, 0.28, 0.24, 2.4); }
    }
  });
})();