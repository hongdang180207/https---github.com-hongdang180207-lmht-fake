window.GameMaps = window.GameMaps || {};

(function () {
  'use strict';

  // Classic 1v1 Ionian Rainy Mountain Shrine arena painter (from 1.html)
  window.GameMaps.paintIonia1v1 = function (g, cfg) {
    const W = cfg.width;
    const H = cfg.height;
    const BLUE_SPAWN = cfg.blueSpawn;
    const RED_SPAWN = cfg.redSpawn;
    const PUDDLES = cfg.puddles;

    const bgGrad = g.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#2a3d2e');
    bgGrad.addColorStop(0.5, '#30432f');
    bgGrad.addColorStop(1, '#233223');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, W, H);

    const skyGrad = g.createLinearGradient(0, 0, 0, 260);
    skyGrad.addColorStop(0, '#364552');
    skyGrad.addColorStop(1, '#586975');
    g.fillStyle = skyGrad;
    g.fillRect(0, 0, 440, 230);

    g.fillStyle = '#3f505c';
    g.beginPath();
    g.moveTo(0, 220); g.lineTo(80, 110); g.lineTo(190, 175); g.lineTo(315, 95); g.lineTo(445, 200); g.lineTo(445, 240); g.lineTo(0, 240);
    g.fill();

    g.save();
    g.beginPath();
    g.moveTo(-40, 660);
    g.bezierCurveTo(180, 420, 260, 290, 560, 285);
    g.bezierCurveTo(790, 280, 960, 150, 1320, 110);
    g.lineTo(1320, 460);
    g.bezierCurveTo(1060, 510, 920, 660, 620, 675);
    g.bezierCurveTo(360, 690, 180, 740, -40, 740);
    g.closePath();
    const dirtGrad = g.createRadialGradient(640, 430, 60, 640, 430, 680);
    dirtGrad.addColorStop(0, '#7c6548');
    dirtGrad.addColorStop(0.55, '#665139');
    dirtGrad.addColorStop(1, '#4b3b29');
    g.fillStyle = dirtGrad;
    g.fill();

    let seed = 4219;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 240; i++) {
      const px = rand() * W, py = 180 + rand() * (H - 180);
      const r = 10 + rand() * 34;
      g.fillStyle = rand() > 0.5 ? 'rgba(48,36,23,0.14)' : 'rgba(150,124,90,0.10)';
      g.beginPath(); g.ellipse(px, py, r, r * 0.48, rand() * Math.PI, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 120; i++) {
      const px = 90 + rand() * (W - 180), py = 230 + rand() * (H - 280);
      g.fillStyle = rand() > 0.4 ? 'rgba(65,68,70,0.48)' : 'rgba(130,115,95,0.4)';
      g.beginPath(); g.ellipse(px, py, 2 + rand() * 5, 1.5 + rand() * 2.5, rand(), 0, Math.PI * 2); g.fill();
    }
    g.restore();

    function drawSpawnPad(pos, colA, colB) {
      g.save();
      g.translate(pos.x, pos.y);
      const rg = g.createRadialGradient(0, 0, 8, 0, 0, 58);
      rg.addColorStop(0, colA);
      rg.addColorStop(0.7, colB);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.beginPath(); g.ellipse(0, 0, 58, 34, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = colA; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 0, 42, 24, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    drawSpawnPad(BLUE_SPAWN, 'rgba(56, 189, 248, 0.32)', 'rgba(14, 116, 144, 0.14)');
    drawSpawnPad(RED_SPAWN, 'rgba(248, 113, 113, 0.32)', 'rgba(153, 27, 27, 0.14)');

    for (const p of PUDDLES) {
      g.save();
      g.translate(p.x, p.y); g.rotate(p.rot);
      const pg = g.createRadialGradient(0, -4, 4, 0, 0, p.rx);
      pg.addColorStop(0, 'rgba(148, 178, 198, 0.72)');
      pg.addColorStop(0.65, 'rgba(104, 134, 152, 0.58)');
      pg.addColorStop(1, 'rgba(72, 92, 104, 0.05)');
      g.fillStyle = pg;
      g.beginPath(); g.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(42, 33, 24, 0.35)';
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }

    function drawCliffBlock(x, y, w, h, topColor = '#4a6835') {
      g.fillStyle = 'rgba(15, 18, 14, 0.42)';
      g.beginPath(); g.ellipse(x + w * 0.5, y + h + 6, w * 0.55, 18, 0, 0, Math.PI * 2); g.fill();
      const rg = g.createLinearGradient(x, y, x, y + h);
      rg.addColorStop(0, '#6b757d');
      rg.addColorStop(0.5, '#4b555d');
      rg.addColorStop(1, '#31383e');
      g.fillStyle = rg;
      g.beginPath();
      g.moveTo(x + 8, y); g.lineTo(x + w - 10, y + 4);
      g.lineTo(x + w, y + h); g.lineTo(x, y + h - 4);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(20,25,30,0.55)'; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + w * 0.32, y + 6); g.lineTo(x + w * 0.28, y + h - 6);
      g.moveTo(x + w * 0.68, y + 8); g.lineTo(x + w * 0.74, y + h - 4);
      g.stroke();
      g.fillStyle = topColor;
      g.beginPath();
      g.ellipse(x + w * 0.5, y + 4, w * 0.54, 16, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#5e7e40';
      g.beginPath();
      g.ellipse(x + w * 0.46, y + 1, w * 0.38, 10, 0, 0, Math.PI * 2);
      g.fill();
    }
    drawCliffBlock(340, 140, 155, 108, '#4f6d37');
    drawCliffBlock(465, 148, 180, 118, '#55753b');
    drawCliffBlock(610, 130, 150, 112, '#4a6835');
    drawCliffBlock(740, 92, 165, 102, '#425d2f');
    drawCliffBlock(1090, 90, 200, 135, '#3b542a');

    g.save();
    const hillG = g.createRadialGradient(185, 195, 25, 185, 210, 195);
    hillG.addColorStop(0, '#5d7c3f');
    hillG.addColorStop(0.65, '#3e572b');
    hillG.addColorStop(1, '#2a3c20');
    g.fillStyle = hillG;
    g.beginPath(); g.ellipse(175, 215, 195, 125, -0.15, 0, Math.PI * 2); g.fill();

    drawCliffBlock(40, 228, 110, 88, '#456130');
    drawCliffBlock(255, 208, 72, 62, '#4a6633');

    for (let s = 0; s < 8; s++) {
      const sx = 246 - s * 11;
      const sy = 285 - s * 18;
      const sw = 68 - s * 1.4;
      g.fillStyle = '#5a6266';
      g.fillRect(sx - sw / 2, sy, sw, 14);
      g.fillStyle = '#8b9396';
      g.fillRect(sx - sw / 2 + 2, sy + 1, sw - 4, 7);
      g.strokeStyle = '#33393d'; g.lineWidth = 1.2;
      g.strokeRect(sx - sw / 2, sy, sw, 14);
    }

    g.save();
    g.translate(168, 118);
    g.rotate(-0.18);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(-50, 32, 102, 14);
    g.fillStyle = '#2d3238';
    g.fillRect(-52, 24, 18, 16);
    g.fillRect(34, 24, 18, 16);
    g.fillStyle = '#b93225';
    g.fillRect(-48, -62, 12, 88);
    g.fillRect(36, -62, 12, 88);
    g.fillStyle = '#a6281c';
    g.fillRect(-62, -46, 124, 10);
    g.fillStyle = '#24292e';
    g.fillRect(-5, -62, 10, 20);
    g.fillStyle = '#c43a2b';
    g.beginPath();
    g.moveTo(-78, -66); g.quadraticCurveTo(0, -56, 78, -66);
    g.lineTo(74, -54); g.quadraticCurveTo(0, -47, -74, -54);
    g.closePath(); g.fill();
    g.fillStyle = '#23282e';
    g.beginPath();
    g.moveTo(-82, -73); g.quadraticCurveTo(0, -61, 82, -73);
    g.lineTo(78, -65); g.quadraticCurveTo(0, -55, -78, -65);
    g.closePath(); g.fill();
    g.restore();
    g.restore();

    g.save();
    g.strokeStyle = '#3c261c'; g.lineCap = 'round';
    g.lineWidth = 22;
    g.beginPath(); g.moveTo(575, 152); g.quadraticCurveTo(590, 108, 548, 68); g.stroke();
    g.lineWidth = 14;
    g.beginPath(); g.moveTo(570, 118); g.quadraticCurveTo(510, 95, 455, 72); g.stroke();
    g.beginPath(); g.moveTo(578, 112); g.quadraticCurveTo(632, 82, 678, 55); g.stroke();
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(568, 148); g.lineTo(542, 162); g.moveTo(582, 148); g.lineTo(612, 160); g.stroke();

    const clusters = [
      [420, 62, 68, '#d97897'], [488, 42, 74, '#e68aa8'], [565, 36, 78, '#f09db7'],
      [642, 46, 72, '#e281a0'], [382, 86, 46, '#cc6888'], [515, 72, 58, '#f5b2c7'],
      [602, 72, 52, '#f3a6be'], [452, 22, 55, '#f9c6d6'], [678, 72, 42, '#d1708e']
    ];
    for (const [cx, cy, r, col] of clusters) {
      g.fillStyle = col;
      g.beginPath(); g.ellipse(cx, cy, r, r * 0.62, -0.1, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255, 226, 236, 0.45)';
      g.beginPath(); g.ellipse(cx - r * 0.16, cy - r * 0.14, r * 0.55, r * 0.34, 0, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 65; i++) {
      const px = 340 + rand() * 440;
      const py = 140 + rand() * 210;
      g.fillStyle = rand() > 0.4 ? '#f6b1c7' : '#e48ba8';
      g.beginPath(); g.ellipse(px, py, 3.2, 1.8, rand() * Math.PI, 0, Math.PI * 2); g.fill();
    }
    g.restore();

    // Separate deterministic PRNG for added Ionian bushes & ferns so dirt texture and petals stay unchanged.
    let bushSeed = 9371;
    const bushRand = () => { bushSeed = (bushSeed * 16807) % 2147483647; return (bushSeed - 1) / 2147483646; };

    function drawIonianBush(x, y, rx, ry, rot = 0, hasPetals = false) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);

      // Soft ground shadow
      g.fillStyle = 'rgba(10, 18, 12, 0.36)';
      g.beginPath();
      g.ellipse(2, 4.5, rx * 1.06, ry * 0.96, 0, 0, Math.PI * 2);
      g.fill();

      const lobeCount = 5 + Math.floor(bushRand() * 3);
      const lobes = [];
      for (let i = 0; i < lobeCount; i++) {
        const a = (i / lobeCount) * Math.PI * 2 + (bushRand() - 0.5) * 0.45;
        const rr = 0.28 + bushRand() * 0.34;
        lobes.push({
          ox: Math.cos(a) * rx * rr,
          oy: Math.sin(a) * ry * rr,
          lrx: rx * (0.42 + bushRand() * 0.18),
          lry: ry * (0.44 + bushRand() * 0.18),
          lrot: (bushRand() - 0.5) * 0.65
        });
      }

      // Deep shaded foliage base
      g.fillStyle = '#1e3d1e';
      for (const lb of lobes) {
        g.beginPath();
        g.ellipse(lb.ox, lb.oy + 2.2, lb.lrx * 1.06, lb.lry * 1.04, lb.lrot, 0, Math.PI * 2);
        g.fill();
      }
      g.beginPath();
      g.ellipse(0, 1.0, rx * 0.88, ry * 0.82, 0, 0, Math.PI * 2);
      g.fill();

      // Mid-tone leaf bed
      g.fillStyle = '#2f5a29';
      for (const lb of lobes) {
        g.beginPath();
        g.ellipse(lb.ox * 0.84 - 1, lb.oy * 0.84 - 1.2, lb.lrx * 0.86, lb.lry * 0.84, lb.lrot, 0, Math.PI * 2);
        g.fill();
      }

      // Layered sunlit canopy tones
      g.fillStyle = '#497a36';
      for (let i = 0; i < lobes.length; i += 2) {
        const lb = lobes[i];
        g.beginPath();
        g.ellipse(lb.ox * 0.52 - 1.4, lb.oy * 0.52 - 2.0, lb.lrx * 0.62, lb.lry * 0.58, lb.lrot, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#6a9b48';
      g.beginPath();
      g.ellipse(-rx * 0.18, -ry * 0.24, rx * 0.42, ry * 0.36, -0.15, 0, Math.PI * 2);
      g.fill();

      // Curved tapered grass blades
      const bladeCount = 12 + Math.floor(bushRand() * 7);
      const bladeCols = ['#254a22', '#447533', '#7aab52'];
      for (let i = 0; i < bladeCount; i++) {
        const bx = (bushRand() - 0.5) * rx * 1.45;
        const by = (bushRand() - 0.5) * ry * 1.1;
        const bh = 9 + bushRand() * 11;
        const lean = (bushRand() - 0.5) * 10;
        const hw = i % 3 === 2 ? 1.1 : 1.7;
        g.fillStyle = bladeCols[i % 3];
        g.beginPath();
        g.moveTo(bx - hw, by + 2);
        g.quadraticCurveTo(bx + lean * 0.38 - hw * 0.3, by - bh * 0.55, bx + lean, by - bh);
        g.quadraticCurveTo(bx + lean * 0.38 + hw * 0.3, by - bh * 0.55, bx + hw, by + 2);
        g.closePath();
        g.fill();
      }

      // Optional fallen sakura petals or dainty wildflowers
      if (hasPetals) {
        const petalCount = 3 + Math.floor(bushRand() * 4);
        for (let i = 0; i < petalCount; i++) {
          const px = (bushRand() - 0.5) * rx * 1.25;
          const py = (bushRand() - 0.5) * ry * 0.9 - 1.5;
          g.fillStyle = bushRand() > 0.35 ? '#f5b2c7' : '#fce7f3';
          g.beginPath();
          g.ellipse(px, py, 2.8, 1.7, bushRand() * Math.PI, 0, Math.PI * 2);
          g.fill();
        }
      } else if (bushRand() > 0.45) {
        const flowerCount = 2 + Math.floor(bushRand() * 3);
        for (let i = 0; i < flowerCount; i++) {
          const fx = (bushRand() - 0.5) * rx * 1.1;
          const fy = (bushRand() - 0.5) * ry * 0.8 - 1.5;
          g.fillStyle = bushRand() > 0.5 ? '#fef08a' : '#e2e8f0';
          g.beginPath();
          g.arc(fx, fy, 1.8, 0, Math.PI * 2);
          g.fill();
        }
      }

      g.restore();
    }

    function drawIonianFern(x, y, scale = 1, rot = 0) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(scale, scale);

      g.fillStyle = 'rgba(10, 18, 12, 0.28)';
      g.beginPath();
      g.ellipse(1.5, 3, 20, 13, 0, 0, Math.PI * 2);
      g.fill();

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + (bushRand() - 0.5) * 0.25;
        const len = 18 + bushRand() * 8;
        const curve = (bushRand() - 0.5) * 6;
        g.save();
        g.rotate(a);
        g.fillStyle = i % 2 === 0 ? '#315c2c' : '#437338';
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(len * 0.45, curve - 4.8, len, curve);
        g.quadraticCurveTo(len * 0.45, curve + 4.8, 0, 0);
        g.closePath();
        g.fill();
        g.strokeStyle = '#79ad55';
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(1, 0);
        g.quadraticCurveTo(len * 0.45, curve * 0.85, len * 0.9, curve);
        g.stroke();
        g.restore();
      }
      g.restore();
    }

    function drawGrassTuft(x, y, scale = 1) {
      g.save();
      g.translate(x, y); g.scale(scale, scale);
      g.fillStyle = 'rgba(10, 18, 12, 0.28)';
      g.beginPath(); g.ellipse(1, 2, 16, 6, 0, 0, Math.PI * 2); g.fill();
      const blades = [[-16,-24],[-8,-32],[0,-36],[9,-30],[17,-22],[-11,-18],[12,-17]];
      for (let i = 0; i < blades.length; i++) {
        const [bx, by] = blades[i];
        g.strokeStyle = i % 2 === 0 ? '#2b4a22' : '#3f612d'; g.lineWidth = 3.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(bx * 0.2, 0); g.quadraticCurveTo(bx * 0.65, by * 0.5, bx, by); g.stroke();
        g.strokeStyle = i === 2 ? '#85b357' : '#628a42'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(bx * 0.2, -2); g.quadraticCurveTo(bx * 0.65, by * 0.5, bx * 0.92, by * 0.94); g.stroke();
      }
      g.restore();
    }

    // Lush Ionian bushes framing upper cliffs, shrine hill, left bank, bottom edge & right bank
    const ionianBushes = [
      // Upper cliffs & beneath sakura tree (with fallen petals)
      [355, 232, 34, 21, -0.10, true], [418, 250, 30, 19, 0.08, true], [488, 258, 36, 22, -0.05, true],
      [562, 260, 32, 20, 0.06, true], [642, 244, 34, 20, -0.08, true], [712, 224, 32, 20, 0.05, true],
      [790, 192, 36, 22, -0.12, false], [868, 178, 32, 19, 0.08, false], [932, 154, 30, 19, -0.06, false],
      [1018, 118, 34, 21, 0.04, false], [1110, 188, 38, 22, -0.09, false], [1196, 172, 34, 20, 0.12, false],
      // Flanking shrine hill & staircase
      [38, 308, 34, 22, 0.12, false], [108, 326, 36, 22, -0.08, false], [296, 274, 28, 18, 0.14, true],
      // Left grassy bank (clear of Blue Spawn 185,580 & Blue Turret 275,525)
      [34, 412, 36, 22, 0.08, false], [78, 442, 32, 20, -0.12, false], [32, 502, 38, 23, 0.05, false],
      [42, 608, 36, 22, -0.06, false], [92, 668, 34, 21, 0.10, false],
      // Bottom grassy border edge (y = 655..708)
      [212, 686, 38, 22, -0.05, false], [336, 688, 42, 23, 0.06, false], [478, 692, 40, 22, -0.04, false],
      [624, 686, 44, 24, 0.05, false], [768, 684, 40, 22, -0.08, false], [906, 676, 38, 22, 0.07, false],
      [1036, 658, 38, 23, -0.06, false],
      // Right grassy bank (clear of Red Turret 1015,295, Red Spawn 1115,315 & Wooden Bench ~855,506)
      [1238, 424, 34, 22, -0.10, false], [1192, 496, 38, 24, 0.06, false], [1236, 566, 36, 23, -0.08, false],
      [1132, 608, 40, 24, 0.10, false], [1186, 664, 42, 25, -0.05, false]
    ];
    for (const [bx, by, brx, bry, brot, hasPetals] of ionianBushes) {
      drawIonianBush(bx, by, brx, bry, brot, hasPetals);
    }

    // Woodland ferns nestled along cliff bases, staircase sides & hill corners
    const ionianFerns = [
      [322, 244, 0.95, 0.2], [448, 266, 1.05, -0.3], [526, 264, 0.90, 0.5], [602, 258, 1.00, 0.1],
      [682, 236, 0.92, -0.4], [752, 206, 1.02, 0.3], [834, 186, 0.88, -0.2], [1072, 206, 1.08, 0.4],
      [124, 336, 1.10, 0.2], [186, 314, 0.92, -0.2], [282, 294, 0.85, 0.3], [62, 368, 1.02, -0.3],
      [26, 456, 1.05, 0.2], [58, 646, 1.12, -0.1], [274, 694, 1.00, 0.4], [552, 698, 1.10, -0.2],
      [838, 686, 1.05, 0.2], [978, 664, 1.00, -0.3], [1166, 542, 1.12, 0.2], [1246, 622, 1.08, -0.2]
    ];
    for (const [fx, fy, fs, fr] of ionianFerns) {
      drawIonianFern(fx, fy, fs, fr);
    }

    // Fuller grass tufts around edges, cliffs, hill & outer banks
    const tufts = [
      [85,465,1.25],[138,495,1.15],[188,515,0.95],[48,545,1.3],[985,112,1.25],
      [1045,98,1.15],[1185,545,1.25],[1125,585,1.1],[1218,485,1.15],[345,255,0.85],[735,230,0.9],
      // Upper cliff tops & sakura ridge
      [392,152,0.85],[452,156,0.92],[538,144,0.82],[662,134,0.88],[782,102,0.90],[848,104,0.86],
      [918,128,1.02],[958,136,1.10],[1058,96,0.94],[1148,102,1.05],[1232,126,1.12],
      // Shrine hill & staircase edges
      [78,228,0.95],[148,256,0.88],[214,296,0.92],[318,226,0.86],[68,298,1.08],
      // Left bank & road shoulders
      [24,368,1.15],[116,374,1.05],[152,412,0.92],[104,418,1.08],[64,492,1.20],[18,568,1.28],
      [62,562,1.05],[108,634,1.12],[168,676,1.18],
      // Bottom grassy edge
      [268,678,1.08],[398,682,1.15],[436,698,1.02],[518,684,1.10],[588,696,1.16],[692,684,1.18],
      [732,698,1.04],[818,686,1.12],[872,696,1.05],[948,668,1.18],[1004,678,1.10],[1078,642,1.16],
      // Right grassy bank
      [1156,438,1.02],[1214,452,1.14],[1164,562,1.18],[1252,516,1.22],[1092,626,1.12],[1158,642,1.16],[1232,682,1.26]
    ];
    for (const [tx, ty, ts] of tufts) drawGrassTuft(tx, ty, ts);

    const vig = g.createRadialGradient(W * 0.5, H * 0.48, 340, W * 0.5, H * 0.5, 820);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(5,10,18,0.42)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
  };
})();
