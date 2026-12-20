(function () {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Hàm vẽ từng chiếc đuôi hồ ly phồng cong mềm mại
  function drawFoxTail(c, ax, ay, angle, len, wid, sway, fillCol, edgeCol) {
    c.save();
    c.translate(ax, ay);
    c.rotate(angle + sway);
    c.fillStyle = fillCol;
    c.strokeStyle = edgeCol;
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(len * 0.24, -wid * 1.18, len * 0.72, -wid * 0.95, len, sway * 16);
    c.bezierCurveTo(len * 0.72, wid * 0.78, len * 0.25, wid * 1.02, 0, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  // Hàm vẽ trái tim (dùng cho E - Hôn Gió & trạng thái Mê Hoặc)
  function drawHeartPath(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y + r * 0.78);
    c.bezierCurveTo(x - r * 1.35, y + r * 0.05, x - r * 1.15, y - r * 1.05, x, y - r * 0.30);
    c.bezierCurveTo(x + r * 1.15, y - r * 1.05, x + r * 1.35, y + r * 0.05, x, y + r * 0.78);
    c.closePath();
  }

  // Hàm vẽ quả cầu ma thuật xanh xoáy (có thể chuyển ánh xanh ngọc khi sẵn sàng Nội tại)
  function drawSpiritOrb(c, x, y, r, t, empowered) {
    c.save();
    c.translate(x, y);

    const glowCol = empowered ? '#34d399' : '#3b82f6';
    const midCol = empowered ? '#10b981' : '#2563eb';
    const lightCol = empowered ? '#a7f3d0' : '#93c5fd';
    const deepCol = empowered ? '#064e3b' : '#1e3a8a';

    // Dải linh lực xoáy bên ngoài
    c.strokeStyle = empowered ? 'rgba(110, 231, 183, 0.72)' : 'rgba(96, 165, 250, 0.75)';
    c.lineWidth = Math.max(1.2, r * 0.16);
    c.beginPath();
    c.arc(0, 0, r * 1.28, t * 0.005, t * 0.005 + Math.PI * 1.3);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r * 1.12, -t * 0.006, -t * 0.006 + Math.PI * 0.95);
    c.stroke();

    // Quả cầu lõi phát sáng
    c.shadowColor = glowCol;
    c.shadowBlur = r * 1.6;
    const og = c.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.1, 0, 0, r);
    og.addColorStop(0, '#f8fafc');
    og.addColorStop(0.32, lightCol);
    og.addColorStop(0.72, midCol);
    og.addColorStop(1, deepCol);
    c.fillStyle = og;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;

    // Vệt xoáy bên trong quả cầu
    c.strokeStyle = 'rgba(248, 250, 252, 0.78)';
    c.lineWidth = Math.max(0.9, r * 0.11);
    c.beginPath();
    c.arc(0, 0, r * 0.56, t * 0.007, t * 0.007 + Math.PI * 1.15);
    c.stroke();

    c.restore();
  }

  window.registerChampion({
    id: 'ahri',
    label: 'Ahri',
    info: { role: 'Pháp Sư / Sát Thủ', res: 'NĂNG LƯỢNG', hp: 920, ad: 55, arm: 24, as: 0.88, spells: ['flash', 'ignite'] },
    growth: { hpG: 84, adG: 3.0, asG: 0.022, armG: 3.2, mrG: 1.5 },
    cooldowns: { Q: 7, W: 8.5, E: 12, R: 32 },
    // Stored charges still observe the one-second recast lockout.
    canRecast(ch, slot) {
      return slot === 'R'
        && (ch.ahriRUntil || 0) > 0
        && (ch.ahriRCharges || 0) > 0
        && (ch.ahriRRecastCd || 0) <= 0;
    },
    castAbility(ch, slot, tx, ty, api) {
      if (!['Q','W','E','R'].includes(slot)) return null;
      if (ch.ahriDash) return false;
      const rUntil = Number.isFinite(ch.ahriRUntil) ? ch.ahriRUntil : 0;
      const rActive = rUntil > 0;
      const rCharges = Number.isFinite(ch.ahriRCharges) ? ch.ahriRCharges : 0;
      const rRecastCd = Number.isFinite(ch.ahriRRecastCd) ? ch.ahriRRecastCd : 0;
      const recastR = slot === 'R' && rActive && rCharges > 0;
      if (slot === 'R') {
        if (recastR && rRecastCd > 0) return false;
        if (rActive && rCharges <= 0 && (ch.cds.R || 0) > 0) return false;
      }
      const cost = { Q: 55, W: 35, E: 60, R: recastR ? 0 : 90 }[slot];
      if (ch.mana < cost) { api.addFloatText(ch.x, ch.y - 20, 'Không đủ Năng Lượng!', '#60a5fa', 12); return false; }
      const dx = tx - ch.x, dy = ty - ch.y;
      const angle = (Number.isFinite(dx) && Number.isFinite(dy) && (dx * dx + dy * dy > 1e-6))
        ? Math.atan2(dy, dx)
        : (Number.isFinite(ch.facing) ? ch.facing : 0);
      const enemies = api.getEnemyUnits(ch.team, true).filter(u => u.alive && u.untargetableTimer <= 0);
      const stats = api.getEffectiveStats(ch);
      ch.mana -= cost;
      if (slot !== 'R') ch.cds[slot] = ch.maxCds[slot];
      if (slot === 'Q' || slot === 'E') {
        ch.ahriShots = ch.ahriShots || [];
        ch.ahriShots.push({ kind: slot, x: ch.x, y: ch.y - 12, vx: Math.cos(angle) * 760, vy: Math.sin(angle) * 760, left: slot === 'Q' ? 430 : 560, returning: false, hits: { out: [], back: [] }, angle });
        if(slot==='Q')api.SFX.ahriQ();else api.SFX.ahriE();
      } else if (slot === 'W') {
        ch.ahriWTimer = 2.0;
        const targets = enemies.filter(u => api.dist(ch.x,ch.y,u.x,u.y) <= 330).sort((a,b) => api.dist(ch.x,ch.y,a.x,a.y)-api.dist(ch.x,ch.y,b.x,b.y));
        if (targets.length) {
          ch.ahriShots = ch.ahriShots || [];
          for (let i=0;i<3;i++) { const target=targets[i]||targets[0]; ch.ahriShots.push({ kind:'W', target, x:ch.x, y:ch.y-12, vx:0, vy:0, left:430, hits:{out:[],back:[]} }); }
        }
        ch.ghostTimer = Math.max(ch.ghostTimer || 0, 1.5);
        api.SFX.ahriW();
      } else if (slot === 'R') {
        if (recastR) {
          ch.ahriRCharges = rCharges - 1;
          ch.ahriRRecastCd = 1.0;
        } else {
          ch.cds.R = ch.maxCds.R;
          ch.ahriRCharges = 2;
          // Keep the recast window alive after the last dash: a takedown during
          // Spirit Rush can grant one extra dash.
          ch.ahriRUntil = 15;
          ch.ahriRRecastCd = 1.0;
        }
        const dashRange = 500;
        const worldW = Number.isFinite(api.worldWidth) ? api.worldWidth : 1280;
        const worldH = Number.isFinite(api.worldHeight) ? api.worldHeight : 720;
        const sx = ch.x, sy = ch.y;
        const ex = api.clamp(ch.x + Math.cos(angle) * dashRange, 35, worldW - 35);
        const ey = api.clamp(ch.y + Math.sin(angle) * dashRange, 35, worldH - 35);
        ch.moveTarget = null;
        ch.attackTarget = null;
        ch.attackMove = false;
        ch.standAttack = false;
        ch.ahriDash = { sx, sy, ex, ey, t: 0, dur: 0.20, statsAd: stats.ad };
        ch.untargetableTimer = Math.max(ch.untargetableTimer || 0, 0.12);
        api.spawnParticles(sx, sy - 10, 10, '#60a5fa', 120, 0.3, 3);
        api.SFX.ahriR();
      }
      ch.facing=angle;
      return true;
    },
    onTakedown(ch, api, victim) {
      const essenceConsumed = victim && victim.ahriEssenceDamager === ch
        && api.state.matchTime - victim.ahriEssenceDamageTime <= 3;
      const rUntil = Number.isFinite(ch.ahriRUntil) ? ch.ahriRUntil : 0;
      if (!essenceConsumed || rUntil <= 0) return;
      const prevCharges = Number.isFinite(ch.ahriRCharges) ? Math.max(0, ch.ahriRCharges) : 0;
      const hadNoCharge = prevCharges <= 0;
      ch.ahriRCharges = Math.min(3, prevCharges + 1);
      ch.ahriRUntil = 15;
      if (hadNoCharge && ch.ahriRCharges > 0) ch.ahriRRecastCd = Math.max(ch.ahriRRecastCd || 0, 1.0);
      api.addFloatText(ch.x, ch.y - 28, '+1 LƯỚT R!', '#93c5fd', 13);
    },
    updateChampion(ch, dt, api) {
      if (ch.ahriWTimer > 0) ch.ahriWTimer = Math.max(0, ch.ahriWTimer - dt);
      if (ch.ahriRRecastCd > 0) ch.ahriRRecastCd = Math.max(0, ch.ahriRRecastCd - dt);
      if (ch.ahriRUntil > 0) {
        ch.ahriRUntil = Math.max(0, ch.ahriRUntil - dt);
        if (!ch.ahriRUntil) { ch.ahriRCharges = 0; ch.ahriRRecastCd = 0; }
      }
      if (ch.ahriDash) {
        const d = ch.ahriDash;
        d.t = Math.min(d.dur, d.t + dt);
        const t = d.t / d.dur;
        ch.x = d.sx + (d.ex - d.sx) * t;
        ch.y = d.sy + (d.ey - d.sy) * t;
        api.resolveArenaCollisions(ch, true);
        if (Math.random() < 0.8) api.spawnParticles(ch.x, ch.y - 10, 1, '#93c5fd', 45, 0.22, 2.6);
        if (t >= 1) {
          ch.ahriDash = null;
          api.state.slashFx.push({ type: 'ahriDash', x: d.sx, y: d.sy, ex: ch.x, ey: ch.y, life: 0.26, maxLife: 0.26 });
          const targets = api.getEnemyUnits(ch.team, true)
            .filter(e => e.alive && e.untargetableTimer <= 0 && !api.isUnitStealthed(e) && api.dist(e.x, e.y, ch.x, ch.y) <= 600)
            .sort((a, b) => (Number(!!b.isChamp) - Number(!!a.isChamp)) || api.dist(a.x, a.y, ch.x, ch.y) - api.dist(b.x, b.y, ch.x, ch.y))
            .slice(0, 3);
          for (const u of targets) {
            api.dealDamage(ch, u, 45 + d.statsAd * 0.45, 'magic', false, false);
            api.state.slashFx.push({ type: 'ahriHit', x: u.x, y: u.y - 10, life: 0.26, maxLife: 0.26 });
            api.spawnParticles(u.x, u.y - 10, 5, '#93c5fd', 95, 0.24, 2.8);
          }
          api.spawnParticles(ch.x, ch.y - 10, 14, '#93c5fd', 135, 0.32, 3.2);
        }
      }
      if (!ch.ahriShots) return;
      for(let i=ch.ahriShots.length-1;i>=0;i--){
        const p=ch.ahriShots[i], ox=p.x, oy=p.y;
        if(p.kind==='W'&&(!p.target||!p.target.alive)){ch.ahriShots.splice(i,1);continue;}
        if(p.kind==='W'){const a=Math.atan2(p.target.y-p.y,p.target.x-p.x);p.vx=Math.cos(a)*850;p.vy=Math.sin(a)*850;}
        if(p.returning){const a=Math.atan2(ch.y-p.y,ch.x-p.x);p.vx=Math.cos(a)*820;p.vy=Math.sin(a)*820;}
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.left-=Math.hypot(p.x-ox,p.y-oy);
        const candidates=p.kind==='W'?[p.target]:api.getEnemyUnits(ch.team,true);
        for(const u of candidates){
          const phase=p.returning?'back':'out', hitList=p.hits[phase];
          if(!u.alive||u.untargetableTimer>0||hitList.includes(u))continue;
          if(api.pointToSegDist(u.x,u.y,ox,oy,p.x,p.y)>u.r+12)continue;
          hitList.push(u);const raw=p.kind==='W'?30+api.getEffectiveStats(ch).ad*.3:44+api.getEffectiveStats(ch).ad*.4;
          api.dealDamage(ch,u,raw,p.kind==='Q'&&p.returning?'true':'magic',false,false);
          if(p.kind==='E'&&u.isChamp){u.tauntTimer=Math.max(u.tauntTimer||0,1.35);u.tauntTarget=ch;}
          if(p.kind==='E'||p.kind==='W')p.left=0;
        }
        if(p.kind==='Q'&&!p.returning&&p.left<=0){p.returning=true;p.left=900;}
        if(p.left<=0||(p.returning&&api.dist(p.x,p.y,ch.x,ch.y)<24))ch.ahriShots.splice(i,1);
      }
    },
    collectRenderItems(items, ctx, api) {
      for(const ch of (api.getAllChampions?api.getAllChampions():[api.state.fighters.blue,api.state.fighters.red])){
        if(!ch||ch.id!=='ahri'||!ch.ahriShots)continue;
        for(const p of ch.ahriShots)items.push({y:p.y,draw(){ctx.save();ctx.shadowColor=p.kind==='Q'?'#60a5fa':'#f472b6';ctx.shadowBlur=16;ctx.fillStyle=p.kind==='Q'?'#60a5fa':'#fb7185';ctx.beginPath();ctx.arc(p.x,p.y,10,0,Math.PI*2);ctx.fill();ctx.restore();}});
      }
    },
    skills: {
      P: { name: 'Hút Hồn (Nội tại)', meta: 'Tích 9 Linh Hồn / hạ gục tướng để hồi máu', desc: 'Đánh trúng mục tiêu bằng kỹ năng tích cộng dồn Hút Hồn (tối đa 9). Khi đầy 9 điểm hoặc hạ gục tướng địch, Ahri hấp thụ linh hồn và hồi lại một lượng máu (tăng theo cấp & SMPT).' },
      Q: { name: 'Quả Cầu Ma Thuật (Q)', meta: 'Hồi: 7.0s | 55 NL | Đi ST phép, về ST chuẩn', desc: 'Phóng Quả Cầu Ma Thuật xuyên thẳng về phía trước gây sát thương phép, sau đó thu ngược về tay gây sát thương chuẩn lên mọi kẻ địch trên đường về và tăng nhẹ tốc chạy thoáng qua.' },
      W: { name: 'Lửa Hồ Ly (W)', meta: 'Hồi: 8.5s | 35 NL | 3 ngọn lửa tự khóa mục tiêu & +tốc chạy', desc: 'Nhận +40% tốc độ di chuyển giảm dần trong 2s và triệu hồi 3 ngọn Lửa Hồ Ly quay quanh người, tự động bay vào gây sát thương phép lên kẻ địch gần nhất (ưu tiên tướng bị Hôn Gió).' },
      E: { name: 'Hôn Gió (E)', meta: 'Hồi: 12s | 60 NL | Mê Hoặc 1.35s & tăng sát thương', desc: 'Phóng một nụ hôn hồng theo hướng chuột gây sát thương phép và Mê Hoặc kẻ địch đầu tiên trúng phải trong 1.35s, buộc chúng tiến chậm về phía Ahri và không thể tấn công.' },
      R: { name: 'Phi Hồ (R)', meta: 'Hồi: 32s | 90 NL | 3 lần lướt trong 15s', desc: 'Lướt theo hướng con trỏ tối đa 500 đơn vị. Có thể tái kích hoạt sau 1 giây, tối đa 3 lần trong 15 giây; mỗi lần lướt bắn linh lực vào tối đa 3 kẻ địch gần nhất, ưu tiên tướng. Hạ gục tướng khi R đang hoạt động cộng thêm 1 lần lướt (tối đa 3).' }
    },
    portraitBg: '#192229',
    drawPortrait(c) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 96, 96);
      c.clip();

      // Nền rừng đêm Ionia mờ sương ánh xanh xám
      const bg = c.createLinearGradient(0, 0, 96, 96);
      bg.addColorStop(0, '#13181e');
      bg.addColorStop(0.5, '#2b3e47');
      bg.addColorStop(1, '#12151c');
      c.fillStyle = bg;
      c.fillRect(0, 0, 96, 96);

      // Thân cây mờ phía sau
      c.strokeStyle = 'rgba(20, 30, 36, 0.58)';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(22, 0);
      c.quadraticCurveTo(32, 26, 12, 48);
      c.stroke();

      // Chín chiếc đuôi trắng bồng bềnh xòe rộng sau lưng
      const tailBack = [
        { a: -2.42, l: 64, w: 18, col: '#64748b' },
        { a: -1.92, l: 66, w: 19, col: '#94a3b8' },
        { a: -1.18, l: 58, w: 16, col: '#cbd5e1' },
        { a: 0.35, l: 56, w: 16, col: '#94a3b8' },
        { a: -0.35, l: 60, w: 17, col: '#cbd5e1' }
      ];
      for (const td of tailBack) {
        drawFoxTail(c, 50, 52, td.a, td.l, td.w, 0, td.col, 'rgba(226, 232, 240, 0.35)');
      }
      // Đuôi chính trắng muốt sát phía trái đón ánh xanh của quả cầu
      drawFoxTail(c, 42, 60, -2.75, 48, 17, 0, '#e2e8f0', '#93c5fd');
      drawFoxTail(c, 46, 70, 2.72, 44, 15, 0, '#cbd5e1', '#60a5fa');
      drawFoxTail(c, 56, 76, 0.65, 44, 16, 0, '#e2e8f0', '#cbd5e1');

      // Ánh sáng xanh từ quả cầu hắt lên đuôi và gương mặt
      const orbLight = c.createRadialGradient(25, 58, 4, 28, 56, 48);
      orbLight.addColorStop(0, 'rgba(147, 197, 253, 0.72)');
      orbLight.addColorStop(0.45, 'rgba(59, 130, 246, 0.28)');
      orbLight.addColorStop(1, 'rgba(15, 23, 42, 0)');
      c.fillStyle = orbLight;
      c.fillRect(0, 0, 96, 96);

      // Tóc đen dài xõa sau vai
      c.fillStyle = '#120f17';
      c.beginPath();
      c.moveTo(41, 24);
      c.quadraticCurveTo(34, 48, 42, 66);
      c.lineTo(69, 64);
      c.quadraticCurveTo(72, 42, 64, 24);
      c.closePath();
      c.fill();

      // Tay sau giơ cao với tay áo đỏ thêu vàng & cổ tay loe trắng viền đỏ
      c.fillStyle = '#991b1b';
      c.beginPath();
      c.moveTo(69, 49);
      c.lineTo(83, 35);
      c.lineTo(90, 44);
      c.lineTo(74, 58);
      c.closePath();
      c.fill();
      c.strokeStyle = '#eab308';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(74, 50);
      c.quadraticCurveTo(80, 44, 83, 48);
      c.stroke();
      // Ống tay trắng loe viền đỏ
      c.fillStyle = '#e2e8f0';
      c.strokeStyle = '#991b1b';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(78, 36);
      c.lineTo(86, 26);
      c.lineTo(95, 36);
      c.lineTo(86, 44);
      c.closePath();
      c.fill();
      c.stroke();
      // Bàn tay giơ nhẹ & vòng hạt tím
      c.strokeStyle = '#581c87';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(87, 30, 3.2, 0.3, 2.8);
      c.stroke();
      c.fillStyle = '#f2cbb8';
      c.beginPath();
      c.ellipse(89, 24, 3.2, 5.2, 0.2, 0, Math.PI * 2);
      c.fill();

      // Cổ áo bẻ nhọn trắng viền đỏ trễ vai đặc trưng
      c.fillStyle = '#f1f5f9';
      c.strokeStyle = '#991b1b';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(43, 56);
      c.lineTo(35, 41);
      c.lineTo(50, 52);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(64, 54);
      c.lineTo(76, 33);
      c.lineTo(72, 56);
      c.closePath();
      c.fill();
      c.stroke();

      // Cổ, vai trần và xương quai xanh
      c.fillStyle = '#f2cbb8';
      c.beginPath();
      c.moveTo(48, 43);
      c.lineTo(60, 43);
      c.lineTo(69, 57);
      c.lineTo(42, 60);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(180, 118, 108, 0.42)';
      c.beginPath();
      c.ellipse(54, 47, 6.5, 3, 0, 0, Math.PI * 2);
      c.fill();

      // Thân áo đỏ đô + đai ngực trắng + thắt lưng tím mận viền vàng
      const bodice = c.createLinearGradient(42, 56, 70, 88);
      bodice.addColorStop(0, '#dc2626');
      bodice.addColorStop(0.55, '#991b1b');
      bodice.addColorStop(1, '#581c45');
      c.fillStyle = bodice;
      c.beginPath();
      c.moveTo(42, 59);
      c.quadraticCurveTo(56, 54, 70, 57);
      c.lineTo(68, 96);
      c.lineTo(42, 96);
      c.closePath();
      c.fill();
      // Viền trắng ngang ngực
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(43, 60);
      c.quadraticCurveTo(56, 56, 69, 59);
      c.stroke();
      // Đai eo tím thêu chỉ vàng
      c.fillStyle = '#4c1d3d';
      c.beginPath();
      c.moveTo(44, 74);
      c.quadraticCurveTo(56, 78, 68, 74);
      c.lineTo(67, 88);
      c.quadraticCurveTo(56, 92, 44, 88);
      c.closePath();
      c.fill();
      c.strokeStyle = '#eab308';
      c.lineWidth = 1.4;
      c.stroke();
      // Viền váy trắng bện dây đỏ góc dưới
      c.fillStyle = '#f8fafc';
      c.beginPath();
      c.moveTo(43, 87);
      c.lineTo(74, 86);
      c.lineTo(78, 96);
      c.lineTo(42, 96);
      c.closePath();
      c.fill();
      c.strokeStyle = '#b91c1c';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(43, 88);
      c.lineTo(75, 87);
      c.stroke();

      // Tay trước vươn đỡ quả cầu xanh
      c.fillStyle = '#b91c1c';
      c.beginPath();
      c.moveTo(44, 61);
      c.lineTo(29, 73);
      c.lineTo(35, 82);
      c.lineTo(50, 72);
      c.closePath();
      c.fill();
      c.fillStyle = '#e2e8f0';
      c.strokeStyle = '#991b1b';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(27, 74);
      c.lineTo(39, 69);
      c.lineTo(37, 88);
      c.lineTo(23, 84);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#f2cbb8';
      c.beginPath();
      c.ellipse(27, 72, 6, 3.3, -0.35, 0, Math.PI * 2);
      c.fill();

      // Tai cáo đen cao nhọn đặc trưng
      const drawEar = (bx1, by1, tx, ty, bx2, by2) => {
        c.fillStyle = '#18141c';
        c.beginPath();
        c.moveTo(bx1, by1);
        c.lineTo(tx, ty);
        c.lineTo(bx2, by2);
        c.closePath();
        c.fill();
        c.fillStyle = '#475569';
        c.beginPath();
        c.moveTo((bx1 + tx) * 0.5 + 1.5, (by1 + ty) * 0.5 + 2.5);
        c.lineTo(tx + (bx1 < bx2 ? 0.5 : -0.5), ty + 4.5);
        c.lineTo((bx2 + tx) * 0.5 - 1.2, (by2 + ty) * 0.5 + 2.8);
        c.closePath();
        c.fill();
      };
      drawEar(40, 26, 40, 5, 51, 21);
      drawEar(55, 21, 61, 4, 65, 26);

      // Khuôn mặt V-line thanh tú
      c.fillStyle = '#f5d0bf';
      c.beginPath();
      c.moveTo(43, 25);
      c.quadraticCurveTo(42, 38, 49, 44.5);
      c.quadraticCurveTo(54, 47.5, 59.5, 42.5);
      c.quadraticCurveTo(64, 36, 63, 25);
      c.quadraticCurveTo(53, 18, 43, 25);
      c.closePath();
      c.fill();

      // Mái tóc đen ôm gọn hai bên má với ánh xanh nhẹ bên trái
      c.fillStyle = '#14111a';
      c.beginPath();
      c.moveTo(41, 30);
      c.quadraticCurveTo(41, 18, 53, 17);
      c.quadraticCurveTo(65, 18, 66, 32);
      c.lineTo(63, 39);
      c.lineTo(61, 26);
      c.lineTo(54, 29);
      c.lineTo(48, 25);
      c.lineTo(44, 38);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(147, 197, 253, 0.55)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(41.5, 29);
      c.quadraticCurveTo(42, 20, 49, 18.5);
      c.stroke();

      // Đôi mắt cáo vàng hổ phách + eyeliner sắc sảo
      c.fillStyle = '#f59e0b';
      c.shadowColor = '#fbbf24';
      c.shadowBlur = 4;
      c.beginPath();
      c.ellipse(47.8, 32.5, 2.7, 1.5, 0.16, 0, Math.PI * 2);
      c.ellipse(57.2, 32.8, 2.6, 1.5, -0.16, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = '#fef08a';
      c.fillRect(47.2, 31.8, 1.1, 1.1);
      c.fillRect(56.6, 32.0, 1.1, 1.1);
      c.strokeStyle = '#111827';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(44.2, 31.6);
      c.quadraticCurveTo(47.8, 30.2, 50.6, 32.4);
      c.moveTo(60.6, 31.6);
      c.quadraticCurveTo(57.2, 30.4, 54.4, 32.6);
      c.stroke();

      // 3 vệt râu hồ ly trên hai gò má & đôi môi đỏ thắm
      c.strokeStyle = 'rgba(107, 33, 42, 0.85)';
      c.lineWidth = 0.9;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(45.2, 35.6 + i * 2);
        c.lineTo(48.8, 36.2 + i * 1.9);
        c.moveTo(59.6, 35.8 + i * 2);
        c.lineTo(56.0, 36.4 + i * 1.9);
        c.stroke();
      }
      c.fillStyle = '#be123c';
      c.beginPath();
      c.ellipse(52.4, 41.2, 2.5, 1.25, 0.05, 0, Math.PI * 2);
      c.fill();

      // Quả Cầu Ma Thuật xanh thẳm xoáy năng lượng ở góc trái dưới
      drawSpiritOrb(c, 24, 56, 13.5, 900, false);

      // Lá rừng đỏ sẫm tiền cảnh bo viền các góc như splash art
      const drawLeaf = (lx, ly, rx, ry, rot, col) => {
        c.save();
        c.translate(lx, ly);
        c.rotate(rot);
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      };
      drawLeaf(9, 8, 12, 4.5, 0.48, '#3b0916');
      drawLeaf(22, 4, 9, 3.2, 0.25, '#590e21');
      drawLeaf(88, 10, 11, 4, -0.52, '#3b0916');
      drawLeaf(8, 88, 13, 5, -0.35, '#2b0711');
      drawLeaf(88, 88, 10, 3.8, 0.42, '#4a0c1c');

      c.restore();
    },
    drawSkillIcon(slot, c, w, h, opts) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const s = Math.min(w, h) / 56;
      c.save();
      if (slot === 'P') {
        const bg = c.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0a2e2c');
        bg.addColorStop(1, '#10243d');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        drawSpiritOrb(c, 0, 2, 13, 400, true);
      } else if (slot === 'Q') {
        c.fillStyle = '#0e1d38';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = 'rgba(147, 197, 253, 0.72)';
        c.lineWidth = 3.2;
        c.beginPath();
        c.arc(-2, 0, 18, 0.65, 2.5);
        c.stroke();
        c.strokeStyle = 'rgba(59, 130, 246, 0.8)';
        c.beginPath();
        c.moveTo(-20, 6);
        c.quadraticCurveTo(-4, -2, 8, -4);
        c.stroke();
        drawSpiritOrb(c, 6, -1, 10.5, 1100, false);
      } else if (slot === 'W') {
        c.fillStyle = '#0d2238';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        for (let i = 0; i < 3; i++) {
          const ang = -Math.PI * 0.5 + i * (Math.PI * 2 / 3);
          const ox = Math.cos(ang) * 12;
          const oy = Math.sin(ang) * 11;
          c.shadowColor = '#3b82f6';
          c.shadowBlur = 9;
          c.fillStyle = '#60a5fa';
          c.beginPath();
          c.moveTo(ox, oy - 9);
          c.quadraticCurveTo(ox + 7, oy + 1, ox, oy + 8);
          c.quadraticCurveTo(ox - 7, oy + 1, ox, oy - 9);
          c.fill();
          c.fillStyle = '#f8fafc';
          c.beginPath();
          c.arc(ox, oy + 2, 2.8, 0, Math.PI * 2);
          c.fill();
          c.shadowBlur = 0;
        }
      } else if (slot === 'E') {
        const bg = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.6);
        bg.addColorStop(0, '#5a1a42');
        bg.addColorStop(1, '#200f28');
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.strokeStyle = 'rgba(244, 114, 182, 0.55)';
        c.lineWidth = 2;
        drawHeartPath(c, 0, 1, 19);
        c.stroke();
        c.shadowColor = '#ec4899';
        c.shadowBlur = 12;
        c.fillStyle = '#f472b6';
        drawHeartPath(c, 0, 1, 13);
        c.fill();
        c.fillStyle = '#fdf2f8';
        c.beginPath();
        c.ellipse(-4.2, -3.6, 3.2, 1.7, -0.5, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else if (slot === 'R') {
        c.fillStyle = '#0e1930';
        c.fillRect(0, 0, w, h);
        c.translate(cx, cy);
        c.scale(s, s);
        c.shadowColor = '#3b82f6';
        c.shadowBlur = 10;
        for (let k = -1; k <= 1; k++) {
          c.strokeStyle = k === 0 ? '#93c5fd' : '#3b82f6';
          c.lineWidth = k === 0 ? 4.2 : 2.8;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-18, 12 + k * 5);
          c.quadraticCurveTo(0, -10 + k * 4, 18, -8 + k * 5);
          c.stroke();
        }
        c.fillStyle = '#e0f2fe';
        c.beginPath();
        c.moveTo(21, -8);
        c.lineTo(10, -15);
        c.lineTo(12, -2);
        c.closePath();
        c.fill();
        c.shadowBlur = 0;
      }
      c.restore();
    },
    draw(c, ch, api) {
      c.save(); c.translate(ch.x, ch.y);
      api.drawCommonGroundRings(c, ch);
      const sc = api.getChampScale(ch);
      const shScale = clamp(1 - ch.airborneZ / 120, 0.45, 1) * sc;
      c.fillStyle = 'rgba(0,0,0,0.40)';
      c.beginPath();
      c.ellipse(0, 6, 20 * shScale, 10 * shScale, 0, 0, Math.PI * 2);
      c.fill();

      c.translate(0, -ch.airborneZ);
      const flip = Math.cos(ch.facing) < 0 ? -1 : 1;
      const bob = Math.sin(ch.walkCycle) * 2.2;
      c.scale(flip * sc, sc);

      const t = performance.now();
      const stride = Math.sin(ch.walkCycle) * 5.8;
      const isHurt = ch.hurtFlash > 0;
      const wave = Math.sin(t * 0.006) * 2.5;

      // 1. Chín chiếc đuôi hồ ly trắng bồng bềnh xòe phía sau (-x)
      const tailShade = isHurt ? '#ffffff' : '#cbd5e1';
      const tailBright = isHurt ? '#ffffff' : '#f8fafc';
      const tailEdge = isHurt ? '#ffffff' : '#93c5fd';
      const backTails = [
        { a: 2.58, l: 29, w: 7.5, p: 0.0, col: tailShade },
        { a: 2.86, l: 33, w: 8.5, p: 0.9, col: tailShade },
        { a: 3.16, l: 36, w: 9.0, p: 1.7, col: tailShade },
        { a: 3.48, l: 35, w: 8.8, p: 2.5, col: tailShade },
        { a: 3.84, l: 33, w: 8.2, p: 3.2, col: tailShade }
      ];
      for (const td of backTails) {
        drawFoxTail(c, -4, -14 + bob, td.a, td.l, td.w, Math.sin(t * 0.0045 + td.p) * 0.09, td.col, 'rgba(148, 163, 184, 0.5)');
      }
      const frontTails = [
        { a: 2.72, l: 27, w: 7.8, p: 0.4 },
        { a: 3.04, l: 32, w: 8.8, p: 1.4 },
        { a: 3.36, l: 34, w: 8.8, p: 2.2 },
        { a: 3.68, l: 30, w: 7.8, p: 3.0 }
      ];
      for (const td of frontTails) {
        drawFoxTail(c, -3, -15 + bob, td.a, td.l, td.w, Math.sin(t * 0.005 + td.p) * 0.11, tailBright, tailEdge);
      }

      // 2. Tóc đen dài xõa sau vai & tay sau vung nhẹ
      c.fillStyle = isHurt ? '#ffffff' : '#14111a';
      c.beginPath();
      c.moveTo(-4, -40 + bob);
      c.quadraticCurveTo(-15, -30 + wave * 0.4, -12, -16 + bob);
      c.lineTo(-2, -18 + bob);
      c.closePath();
      c.fill();

      // Tay sau mặc tay áo đỏ & ống tay trắng loe viền đỏ
      c.save();
      c.translate(-8, -28 + bob);
      c.rotate(0.65 - stride * 0.04);
      c.fillStyle = isHurt ? '#ffffff' : '#991b1b';
      c.fillRect(-3, -2, 6, 11);
      c.fillStyle = isHurt ? '#ffffff' : '#f1f5f9';
      c.strokeStyle = '#991b1b';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-3.5, 6);
      c.lineTo(3.5, 6);
      c.lineTo(6, 14);
      c.lineTo(-5.5, 13);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#f2cbb8';
      c.beginPath();
      c.arc(0, 14.5, 2.3, 0, Math.PI * 2);
      c.fill();
      c.restore();

      // 3. Chân thon & dây bện đỏ quấn quanh đùi
      const drawLeg = (lx, ly, tilt) => {
        c.save();
        c.translate(lx, ly);
        c.rotate(tilt);
        c.fillStyle = isHurt ? '#ffffff' : '#efc3ae';
        c.beginPath();
        c.ellipse(0, -1, 4.1, 8.8, 0, 0, Math.PI * 2);
        c.fill();
        if (!isHurt) {
          // Dây bện đỏ quấn đùi
          c.strokeStyle = '#991b1b';
          c.lineWidth = 2.2;
          c.beginPath();
          c.moveTo(-3.8, -4.5);
          c.lineTo(3.8, -3.5);
          c.moveTo(-3.6, -1.5);
          c.lineTo(3.6, -0.5);
          c.stroke();
          // Hài/dải vải đỏ ở bàn chân
          c.fillStyle = '#7f1d1d';
          c.beginPath();
          c.ellipse(0.8, 6.8, 3.8, 2.0, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      };
      drawLeg(-4.2 - stride * 0.35, -3, 0.14);
      drawLeg(4.4 + stride * 0.35, -2.5, -0.14);

      // 4. Chân váy trắng xòe viền bện đỏ & tua rua tím bay sau hông
      // Tua rua lụa tím xanh
      c.strokeStyle = isHurt ? '#ffffff' : '#6b21a8';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(-7, -14 + bob);
      c.quadraticCurveTo(-13, -9 + wave * 0.6, -16, -4 + wave * 0.8);
      c.stroke();
      c.fillStyle = isHurt ? '#ffffff' : '#38bdf8';
      c.beginPath();
      c.arc(-16, -4 + wave * 0.8, 1.6, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = isHurt ? '#ffffff' : '#f8fafc';
      c.strokeStyle = isHurt ? '#ffffff' : '#991b1b';
      c.lineWidth = 2.0;
      c.beginPath();
      c.moveTo(-7.5, -16 + bob);
      c.lineTo(7.5, -16 + bob);
      c.lineTo(11.5, -7 + bob);
      c.quadraticCurveTo(0, -4.5 + bob, -11.5, -7 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      if (!isHurt) {
        c.fillStyle = '#eab308';
        c.fillRect(-2, -16.5 + bob, 8, 2.4);
      }

      // 5. Thân trên: áo đỏ đô bó, đai eo tím thêu vàng & cổ áo bẻ nhọn trắng viền đỏ
      c.fillStyle = isHurt ? '#ffffff' : '#b91c1c';
      c.beginPath();
      c.roundRect(-8.5, -31 + bob, 17, 16, 4);
      c.fill();
      if (!isHurt) {
        // Viền trắng ngang ngực
        c.fillStyle = '#f8fafc';
        c.fillRect(-8, -30.5 + bob, 16, 2.8);
        // Đai eo tím mận + viền chỉ vàng
        c.fillStyle = '#4c1d3d';
        c.fillRect(-8.8, -20.5 + bob, 17.6, 6.0);
        c.strokeStyle = '#eab308';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-8.5, -20.5 + bob);
        c.lineTo(0, -17.5 + bob);
        c.lineTo(8.5, -20.5 + bob);
        c.stroke();
      }
      // Hai cánh cổ áo trắng viền đỏ bẻ nhọn đặc trưng hai bên vai
      c.fillStyle = isHurt ? '#ffffff' : '#f1f5f9';
      c.strokeStyle = isHurt ? '#ffffff' : '#991b1b';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-6.5, -29 + bob);
      c.lineTo(-14.5, -38 + bob);
      c.lineTo(-10, -24 + bob);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(6.5, -29 + bob);
      c.lineTo(13, -36 + bob);
      c.lineTo(8.5, -24 + bob);
      c.closePath();
      c.fill();
      c.stroke();

      // 6. Đầu, tai cáo đen cao nhọn, râu hồ ly & mắt vàng hổ phách
      // Tai cáo đen
      const drawTinyEar = (x1, y1, tx, ty, x2, y2) => {
        c.fillStyle = isHurt ? '#ffffff' : '#18141c';
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(tx, ty);
        c.lineTo(x2, y2);
        c.closePath();
        c.fill();
        if (!isHurt) {
          c.fillStyle = '#64748b';
          c.beginPath();
          c.moveTo((x1 + tx) * 0.5 + 0.8, (y1 + ty) * 0.5 + 1.5);
          c.lineTo(tx, ty + 3.2);
          c.lineTo((x2 + tx) * 0.5 - 0.8, (by(y2, ty)) + 1.5);
          c.closePath();
          c.fill();
        }
      };
      const by = (a, b) => (a + b) * 0.5;
      drawTinyEar(-5.2, -43 + bob, -6.5, -55 + bob, -0.2, -45 + bob);
      drawTinyEar(2.0, -45 + bob, 6.2, -55.5 + bob, 7.2, -43 + bob);

      // Khuôn mặt & tóc đen ôm má
      c.fillStyle = '#f5d0bf';
      c.beginPath();
      c.ellipse(1.2, -39 + bob, 6.8, 7.5, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = isHurt ? '#ffffff' : '#14111a';
      c.beginPath();
      c.arc(0.4, -41.5 + bob, 7.6, Math.PI * 0.82, Math.PI * 2.15);
      c.lineTo(6.5, -39 + bob);
      c.lineTo(3.2, -42.5 + bob);
      c.lineTo(-1.2, -40.5 + bob);
      c.lineTo(-5.2, -36 + bob);
      c.closePath();
      c.fill();

      if (!isHurt) {
        // Mắt cáo vàng hổ phách
        c.fillStyle = '#fbbf24';
        c.shadowColor = '#f59e0b';
        c.shadowBlur = 4;
        c.fillRect(0.2, -40.2 + bob, 2.2, 1.5);
        c.fillRect(4.4, -40.0 + bob, 2.2, 1.5);
        c.shadowBlur = 0;
        // Dấu râu má & môi đỏ nhỏ
        c.strokeStyle = 'rgba(107, 33, 42, 0.85)';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(0.8, -37.2 + bob); c.lineTo(2.4, -37.0 + bob);
        c.moveTo(4.6, -37.1 + bob); c.lineTo(6.4, -36.9 + bob);
        c.stroke();
        c.fillStyle = '#be123c';
        c.fillRect(2.8, -35.2 + bob, 2.2, 1.1);
      }

      // 7. Tay trước & Quả Cầu Ma Thuật xanh xoáy (vung ra khi AA)
      const swing = ch.aaAnim > 0 ? Math.sin((ch.aaAnim / 0.22) * Math.PI) * 1.15 * ch.aaSwingDir : 0;
      c.save();
      c.translate(7, -25 + bob);
      c.rotate(0.18 + swing);
      c.fillStyle = isHurt ? '#ffffff' : '#b91c1c';
      c.fillRect(-1, -2.8, 7, 5.6);
      c.fillStyle = isHurt ? '#ffffff' : '#f1f5f9';
      c.strokeStyle = isHurt ? '#ffffff' : '#991b1b';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(4, -3.5);
      c.lineTo(11, -5.5);
      c.lineTo(11, 5.5);
      c.lineTo(4, 3.5);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#f2cbb8';
      c.beginPath();
      c.arc(11.8, 0.5, 2.4, 0, Math.PI * 2);
      c.fill();

      // Quả cầu ma thuật bay phía trước tay (thu nhỏ khi đang ném Q ra ngoài nếu engine gắn ch.ahriQOut)
      const orbScale = ch.ahriQOut ? 0.36 : 1;
      const empowered = Boolean(ch.ahriPassiveReady || ch.ahriEssence >= 9);
      drawSpiritOrb(c, 19, -2.5 + Math.sin(t * 0.008) * 1.8, 6.2 * orbScale, t, empowered);
      c.restore();

      // 8. Ba ngọn Lửa Hồ Ly (W) bay quanh người khi chiêu W đang kích hoạt
      if (ch.ahriWTimer > 0 || (typeof ch.ahriWOrbs === 'number' && ch.ahriWOrbs > 0)) {
        const count = typeof ch.ahriWOrbs === 'number' ? ch.ahriWOrbs : 3;
        for (let i = 0; i < count; i++) {
          const ang = t * 0.007 + (i * Math.PI * 2) / Math.max(1, count);
          const ox = Math.cos(ang) * 28;
          const oy = -26 + bob + Math.sin(ang) * 9;
          c.shadowColor = '#3b82f6';
          c.shadowBlur = 10;
          c.fillStyle = '#60a5fa';
          c.beginPath();
          c.moveTo(ox, oy - 6.5);
          c.quadraticCurveTo(ox + 5.2, oy + 1, ox, oy + 5.5);
          c.quadraticCurveTo(ox - 5.2, oy + 1, ox, oy - 6.5);
          c.fill();
          c.fillStyle = '#f8fafc';
          c.beginPath();
          c.arc(ox, oy + 0.8, 2.0, 0, Math.PI * 2);
          c.fill();
          c.shadowBlur = 0;
        }
      }

      c.restore();
    },
    championRings: [
      {
        order: 210,
        draw(c, ch, opp, api) {
          if (ch.ahriCharmed > 0 || ch.charmTimer > 0) {
            const t = performance.now() * 0.008;
            c.save();
            c.translate(0, -48 - ch.airborneZ + Math.sin(t) * 3);
            c.shadowColor = '#ec4899';
            c.shadowBlur = 10;
            c.fillStyle = '#f472b6';
            drawHeartPath(c, 0, 0, 8.5);
            c.fill();
            c.fillStyle = '#fdf2f8';
            c.beginPath();
            c.arc(-2.8, -2.5, 2.1, 0, Math.PI * 2);
            c.fill();
            c.shadowBlur = 0;
            c.restore();
          }
        }
      },
      {
        order: 305,
        draw(c, ch, opp, api) {
          if (ch.id === 'ahri' && ch.ahriRUntil > 0) {
            const t = performance.now() * 0.009;
            const pulse = 33 + Math.sin(t * 1.4) * 2.5;
            c.strokeStyle = 'rgba(96, 165, 250, 0.82)';
            c.lineWidth = 2.4;
            c.beginPath();
            c.ellipse(0, 4, pulse, pulse * 0.50, 0, t, t + Math.PI * 1.4);
            c.stroke();
            const charges = Number.isFinite(ch.ahriRCharges) ? Math.max(0, ch.ahriRCharges) : 0;
            for (let i = 0; i < charges; i++) {
              const ox = (i - (charges - 1) * 0.5) * 11;
              c.fillStyle = '#93c5fd';
              c.shadowColor = '#3b82f6';
              c.shadowBlur = 7;
              c.beginPath();
              c.arc(ox, -58 - ch.airborneZ, 3.2, 0, Math.PI * 2);
              c.fill();
              c.shadowBlur = 0;
            }
          }
        }
      }
    ],
    drawMinionOverlayMarks(ctx, m, api) {
      if (m.ahriCharmed > 0 || m.charmTimer > 0) {
        ctx.fillStyle = '#f472b6';
        drawHeartPath(ctx, m.x, m.y - 32, 4.5);
        ctx.fill();
      }
    },
    projectiles: {
      ahriQ(ctx, p, api) {
        const t = performance.now();
        if (p.returning) {
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawSpiritOrb(ctx, 0, 0, 11.5, t * 1.6, Boolean(p.empowered));
      },
      ahriW(ctx, p, api) {
        ctx.rotate(p.angle || 0);
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 11;
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        cMoveFlame(ctx);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(2, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        function cMoveFlame(g) {
          g.moveTo(10, 0);
          g.quadraticCurveTo(0, -6.5, -11, 0);
          g.quadraticCurveTo(0, 6.5, 10, 0);
        }
      },
      ahriE(ctx, p, api) {
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#f472b6';
        drawHeartPath(ctx, 0, 0, 10);
        ctx.fill();
        ctx.strokeStyle = '#fdf2f8';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
      ahriR(ctx, p, api) {
        ctx.rotate(p.angle || 0);
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#93c5fd';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(2, 0, 4.5, 2.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      },
      ahriAA(ctx, p, api) {
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#eff6ff';
        ctx.beginPath();
        ctx.arc(-1, -1, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    },
    slashFx: {
      ahriHit(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(96, 165, 250, ${a})`;
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4.5 * a;
        const rad = 12 + (1 - a) * 28;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
      ahriCharm(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(244, 114, 182, ${a})`;
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 5 * a;
        drawHeartPath(ctx, s.x, s.y - 12, 12 + (1 - a) * 22);
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
      ahriDash(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(147, 197, 253, ${a})`;
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 10 * a;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y - 14);
        ctx.lineTo(s.ex, s.ey - 14);
        ctx.stroke();
        ctx.shadowBlur = 0;
      },
      ahriHeal(ctx, s, a, api) {
        ctx.strokeStyle = `rgba(52, 211, 153, ${a})`;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4 * a;
        const rad = 18 + (1 - a) * 24;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y - 4, rad, rad * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },
    getOverheadStatus(ch, opp, api) {
      if (ch.ahriCharmed > 0 || ch.charmTimer > 0) {
        return { priority: 420, text: 'MÊ HOẶC', color: '#f472b6' };
      }
      if (ch.id === 'ahri' && ch.ahriRUntil > 0) {
        const charges = Number.isFinite(ch.ahriRCharges) ? Math.max(0, ch.ahriRCharges) : 0;
        const text = charges > 0 ? `PHI HỒ (${charges} lần)` : `PHI HỒ (${Math.ceil(ch.ahriRUntil)}s)`;
        return { priority: 290, text, color: '#60a5fa' };
      }
      return null;
    },
    sfx: {
      ahriQ() { this.whoosh(1800, 620, 0.16, 0.20, 2.2); this.tone('sine', 780, 1240, 0.14, 0.14); },
      ahriQReturn() { this.whoosh(820, 2200, 0.16, 0.18, 2.4); this.tone('triangle', 1020, 1580, 0.12, 0.12); },
      ahriW() { this.tone('sine', 640, 1180, 0.18, 0.14); this.whoosh(1200, 2400, 0.14, 0.14, 2.6); },
      ahriE() { this.tone('sine', 520, 1040, 0.22, 0.18); this.tone('triangle', 760, 1320, 0.20, 0.14); },
      ahriCharm() { this.tone('sine', 880, 660, 0.26, 0.18); this.tone('triangle', 1320, 990, 0.22, 0.12); },
      ahriR() { this.whoosh(2200, 560, 0.20, 0.24, 2.0); this.tone('sine', 680, 1420, 0.18, 0.16); },
      ahriHeal() { this.tone('sine', 540, 960, 0.22, 0.16); this.tone('triangle', 810, 1380, 0.20, 0.12); }
    }
  });
})();
