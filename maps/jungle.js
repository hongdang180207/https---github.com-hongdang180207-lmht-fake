window.GameJungle = (() => {
  'use strict';

  const scale = 7.5;

  // 60 verified tactical stealth bushes shared by maps/top.js (rendering) and src/main.js (stealth).
  // Format: [id, mapX, mapY, rx, ry, rot, isRadiant]
  const rawBushes = [
    // Top lane edge bushes (Radiant & Dire)
    ['b_top_w1', 70, 620, 16, 26, 0.04, true],
    ['b_top_w2', 72, 870, 16, 24, 0.02, true],
    ['b_top_n1', 285, 74, 24, 15, -0.05, false],
    ['b_top_n2', 595, 74, 26, 15, 0.03, false],
    ['b_top_n3', 885, 74, 24, 15, 0.02, false],
    // Bot lane edge bushes (Radiant & Dire)
    ['b_bot_s1', 395, 1208, 26, 15, 0.02, true],
    ['b_bot_s2', 685, 1208, 26, 15, -0.02, true],
    ['b_bot_s3', 985, 1204, 24, 15, -0.06, true],
    ['b_bot_e1', 1208, 690, 16, 26, 0.03, false],
    ['b_bot_e2', 1208, 400, 16, 24, -0.02, false],
    // Mid river flanking bushes (2 long LoL Season 14 across-the-river Mid bushes)
    ['b_mid_n1', 578, 558, 29, 9.5, -0.69, true],
    ['b_mid_s1', 710, 693, 28, 9.5, -0.90, true],
    ['b_mid_w1', 504, 718, 20, 12, -0.78, true],
    ['b_mid_e1', 776, 560, 20, 12, -0.78, false],
    // River & Boss Pit approach bushes
    ['b_riv_w1', 322, 434, 22, 13, 0.12, true],
    ['b_rosh_w', 412, 466, 20, 13, 0.55, true],
    ['b_rosh_e', 552, 442, 20, 13, -0.58, false],
    ['b_riv_mid_nw', 514, 480, 15, 10, 0.78, true],
    ['b_riv_mid_se', 784, 740, 15, 10, 0.48, true],
    ['b_drag_w', 796, 808, 22, 13, 0.35, true],
    ['b_drag_e', 958, 766, 20, 13, 0.22, false],
    ['b_riv_e1', 892, 718, 20, 13, 0.38, false],
    // Jungle tactical choke bushes
    ['b_jg_r1', 228, 748, 19, 13, 0.35, true],
    ['b_jg_r2', 462, 886, 21, 13, -0.45, true],
    ['b_jg_r3', 548, 1004, 20, 13, 0.28, true],
    ['b_jg_r4', 854, 922, 20, 13, -0.25, true],
    ['b_jg_d1', 448, 315, 20, 13, -0.22, false],
    ['b_jg_d2', 748, 282, 20, 13, 0.32, false],
    ['b_jg_d3', 882, 336, 20, 13, -0.35, false],
    ['b_jg_d4', 904, 570, 19, 13, 0.48, false],
    // Top lane NW corner alcove & inner lane bushes
    ['b_top_nw1', 70, 260, 16, 25, 0.08, false],
    ['b_top_nw2', 92, 162, 16, 24, 0.46, false],
    ['b_top_nw3', 176, 82, 24, 15, -0.34, false],
    ['b_top_tri_nw', 178, 254, 20, 13, 0.32, false],
    ['b_top_in_w', 148, 535, 16, 22, 0.04, true],
    ['b_top_in_n', 468, 140, 22, 14, -0.05, false],
    // Bot lane SE corner alcove & inner lane bushes
    ['b_bot_se1', 1098, 1196, 24, 15, -0.34, true],
    ['b_bot_se2', 1192, 1118, 16, 24, 0.48, true],
    ['b_bot_se3', 1208, 982, 16, 25, 0.06, true],
    ['b_bot_tri_se', 1098, 1022, 20, 13, 0.36, true],
    ['b_bot_in_e', 1132, 742, 16, 22, -0.04, false],
    ['b_bot_in_s', 812, 1138, 22, 14, 0.05, true],
    // Mid lane outer flanks (between T1 & T2)
    ['b_mid_w2', 422, 788, 21, 12, -0.78, true],
    ['b_mid_s2', 562, 790, 20, 12, -0.78, true],
    ['b_mid_e2', 858, 492, 21, 12, -0.78, false],
    ['b_mid_n2', 718, 490, 20, 12, -0.78, false],
    // Riverbanks & waterfall / SE mouth
    ['b_riv_nw1', 212, 342, 22, 12, 0.14, false],
    ['b_riv_nw2', 254, 434, 21, 12, 0.18, true],
    ['b_riv_se1', 1024, 774, 21, 12, 0.26, false],
    ['b_riv_se2', 1038, 868, 21, 12, 0.22, true],
    // Jungle buff & deep jungle ambush bushes
    ['b_jg_r_blue', 378, 594, 19, 12, 0.52, true],
    ['b_jg_r_red', 672, 1096, 20, 13, -0.32, true],
    ['b_jg_r_deep', 884, 1112, 21, 13, 0.12, true],
    ['b_jg_d_red', 556, 326, 19, 12, -0.42, false],
    ['b_jg_d_blue', 854, 658, 19, 12, -0.48, false],
    ['b_jg_d_deep', 362, 168, 21, 13, -0.14, false],
    // Base gate approach bushes
    ['b_base_r_top', 158, 954, 21, 13, 0.42, true],
    ['b_base_r_bot', 318, 1116, 21, 13, 0.48, true],
    ['b_base_d_top', 960, 162, 21, 13, 0.48, false],
    ['b_base_d_bot', 1122, 322, 21, 13, 0.42, false]
  ];

  const bushes = rawBushes.map(([id, x, y, rx, ry, rot, rad]) => ({
    id,
    mapX: x,
    mapY: y,
    rx,
    ry,
    rot,
    rad,
    x: x * scale,
    y: y * scale,
    wx: x * scale,
    wy: y * scale,
    wrx: rx * scale,
    wry: ry * scale
  }));

  // Backward-compatible alias for earlier code.
  const brushPatches = bushes.map(b => ({
    id: b.id,
    x: b.wx,
    y: b.wy,
    rx: b.wrx,
    ry: b.wry,
    rot: b.rot,
    rad: b.rad
  }));

  // 12 verified neutral camps (5 Radiant + 5 Dire + Roshan Pit + Dragon Pit).
  const camps = [
    { id: 'rad_kobold', name: 'Bãi Kobold', tier: 'small', mapX: 608, mapY: 1028, r: 25, openAngle: -1.07, rad: true, types: ['kobold_foreman', 'kobold_soldier', 'kobold', 'kobold'], respawn: 65 },
    { id: 'rad_wolf', name: 'Bãi Sói Rừng', tier: 'medium', mapX: 288, mapY: 754, r: 26, openAngle: 1.12, rad: true, types: ['alpha_wolf', 'giant_wolf', 'giant_wolf'], respawn: 75 },
    { id: 'rad_centaur', name: 'Bãi Nhân Mã', tier: 'large', mapX: 738, mapY: 864, r: 27, openAngle: -2.82, rad: true, types: ['centaur_conqueror', 'centaur_courser'], respawn: 85 },
    { id: 'rad_satyr', name: 'Bãi Satyr', tier: 'large', mapX: 962, mapY: 978, r: 27, openAngle: -0.92, rad: true, types: ['satyr_tormenter', 'satyr_mindstealer', 'satyr_banisher'], respawn: 85 },
    { id: 'rad_ancient', name: 'Bãi Golem Đá Cổ', tier: 'ancient', mapX: 310, mapY: 596, r: 29, openAngle: -0.46, rad: true, types: ['granite_golem', 'rock_golem', 'rock_golem'], respawn: 105 },

    { id: 'dir_harpy', name: 'Bãi Harpy', tier: 'small', mapX: 578, mapY: 256, r: 25, openAngle: 1.74, rad: false, types: ['harpy_stormcrafter', 'harpy_scout', 'harpy_scout'], respawn: 65 },
    { id: 'dir_mud', name: 'Bãi Golem Bùn', tier: 'medium', mapX: 716, mapY: 324, r: 26, openAngle: 1.22, rad: false, types: ['mud_golem', 'mud_golem'], respawn: 75 },
    { id: 'dir_hellbear', name: 'Bãi Gấu Địa Ngục', tier: 'large', mapX: 994, mapY: 542, r: 27, openAngle: 3.02, rad: false, types: ['hellbear_smasher', 'hellbear'], respawn: 85 },
    { id: 'dir_satyr', name: 'Bãi Satyr', tier: 'large', mapX: 1038, mapY: 692, r: 27, openAngle: 2.03, rad: false, types: ['satyr_tormenter', 'satyr_mindstealer', 'satyr_banisher'], respawn: 85 },
    { id: 'dir_ancient', name: 'Bãi Golem Đá Cổ', tier: 'ancient', mapX: 344, mapY: 314, r: 29, openAngle: -1.54, rad: false, types: ['granite_golem', 'rock_golem', 'rock_golem'], respawn: 105 },

    // LoL-style Blue & Red Buff camps (1 Blue + 1 Red on each side of the map)
    { id: 'rad_blue_buff', name: 'Bùa Xanh (Xanh)', tier: 'buff', buffType: 'blue', mapX: 408, mapY: 536, r: 28, openAngle: 1.55, rad: true, types: ['blue_sentinel'], respawn: 120 },
    { id: 'rad_red_buff', name: 'Bùa Đỏ (Xanh)', tier: 'buff', buffType: 'red', mapX: 728, mapY: 1072, r: 28, openAngle: 2.82, rad: true, types: ['red_brambleback'], respawn: 120 },
    { id: 'dir_red_buff', name: 'Bùa Đỏ (Đỏ)', tier: 'buff', buffType: 'red', mapX: 496, mapY: 300, r: 28, openAngle: -1.40, rad: false, types: ['red_brambleback'], respawn: 120 },
    { id: 'dir_blue_buff', name: 'Bùa Xanh (Đỏ)', tier: 'buff', buffType: 'blue', mapX: 844, mapY: 572, r: 28, openAngle: -2.57, rad: false, types: ['blue_sentinel'], respawn: 120 },

    { id: 'roshan_pit', name: 'Hang Roshan', tier: 'boss', mapX: 470, mapY: 404, r: 44, openAngle: Math.PI * 0.62, rad: false, types: ['roshan'], respawn: 240, boss: true, pitType: 'roshan' },
    { id: 'dragon_pit', name: 'Hang Rồng', tier: 'boss', mapX: 886, mapY: 832, r: 44, openAngle: -Math.PI * 0.44, rad: true, types: ['ancient_black_dragon', 'ancient_black_drake'], respawn: 180, boss: true, pitType: 'dragon' }
  ].map(c => ({
    ...c,
    x: c.mapX * scale,
    y: c.mapY * scale
  }));

  function getBrushAt(worldX, worldY) {
    for (let i = 0; i < bushes.length; i++) {
      const b = bushes[i];
      const dx = worldX - b.wx;
      const dy = worldY - b.wy;
      const co = Math.cos(b.rot);
      const si = Math.sin(b.rot);
      const lx = dx * co + dy * si;
      const ly = -dx * si + dy * co;
      if ((lx * lx) / (b.wrx * b.wrx) + (ly * ly) / (b.wry * b.wry) <= 1.0) {
        return b;
      }
    }
    return null;
  }

  function inBrush(worldX, worldY) {
    return !!getBrushAt(worldX, worldY);
  }

  function drawBushOverlay(ctx, ch, timeSec) {
    if (!ch || !ch.brushHidden) return;
    const t = timeSec || 0;
    const b = getBrushAt(ch.x, ch.y);
    const isRad = b ? b.rad : true;
    ctx.save();
    ctx.translate(ch.x, ch.y + 8);
    const sway = Math.sin(t * 2.8 + ch.x * 0.03) * 2.2;
    const backCol = isRad ? 'rgba(38, 102, 38, 0.72)' : 'rgba(48, 74, 54, 0.74)';
    const tipCol = isRad ? 'rgba(132, 204, 22, 0.76)' : 'rgba(134, 168, 128, 0.74)';
    for (let i = -3; i <= 3; i++) {
      const bx = i * 6.8;
      const h = 16 + ((Math.abs(i) * 7) % 10);
      const tx = bx + sway + i * 2.1;
      const hw = i % 2 === 0 ? 2.2 : 2.9;
      ctx.fillStyle = i % 2 === 0 ? tipCol : backCol;
      ctx.beginPath();
      ctx.moveTo(bx - hw, 4);
      ctx.quadraticCurveTo(bx + sway * 0.45 + i * 0.9 - hw * 0.35, -h * 0.55, tx, -h);
      ctx.quadraticCurveTo(bx + sway * 0.45 + i * 0.9 + hw * 0.35, -h * 0.55, bx + hw, 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(ctx, respawnMap, matchTime) {
    if (!respawnMap) return;
    const now = matchTime || 0;
    for (let i = 0; i < camps.length; i++) {
      const camp = camps[i];
      const respawnAt = respawnMap[camp.id];
      if (!respawnAt || respawnAt <= now) continue;
      const rem = respawnAt - now;
      const pct = Math.max(0, Math.min(1, 1 - rem / camp.respawn));
      const r = camp.boss ? 34 : 22;

      ctx.save();
      ctx.translate(camp.x, camp.y);
      ctx.fillStyle = 'rgba(8, 14, 18, 0.52)';
      ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = camp.pitType === 'dragon'
        ? '#fb923c'
        : (camp.pitType === 'roshan'
          ? '#fde047'
          : (camp.buffType === 'blue' ? '#38bdf8' : (camp.buffType === 'red' ? '#ef4444' : '#86efac')));
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = camp.boss ? '800 13px "Segoe UI", sans-serif' : '700 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.ceil(rem)}s`, 0, 1);
      ctx.restore();
    }
  }

  return { scale, bushes, brushPatches, camps, getBrushAt, inBrush, drawBushOverlay, draw };
})();
