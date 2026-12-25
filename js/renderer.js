class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  render(level, player, time, carryingCell = false) {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, 720);
    gradient.addColorStop(0, level.sky);
    gradient.addColorStop(1, "#050912");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

    this.drawMine(ctx, level, time);
    if (level.id === "abandoned-mine") this.drawAbandonedMine(ctx, level, time);
    if (level.id === "pressure-facility") this.drawPressureFacility(ctx, level, time);
    if (level.id === "magnetic-ore") this.drawMagneticCavern(ctx, level, time);
    if (level.id === "collapsed-plant") this.drawCollapsedPlant(ctx, level, time);
    if (level.id === "deep-core") this.drawDeepCore(ctx, level, time);
    for (const platform of level.platforms) this.drawPlatform(ctx, platform, level);
    for (const hazard of level.hazards) this.drawHazard(ctx, hazard, time);
    for (const item of level.collectibles) if (!item.collected) this.drawCollectible(ctx, item, time, level.accent);
    for (const item of level.interactables) this.drawInteractable(ctx, item, time, level.accent);
    this.drawPlayer(ctx, player, time, carryingCell);
  }

  drawAbandonedMine(ctx, level, time) {
    ctx.save();

    // Rock face framing the abandoned facility
    ctx.fillStyle = "#07101b";
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(85, 150);
    ctx.lineTo(140, 210);
    ctx.lineTo(140, 660);
    ctx.lineTo(0, 660);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1280, 150);
    ctx.lineTo(1195, 150);
    ctx.lineTo(1140, 210);
    ctx.lineTo(1140, 660);
    ctx.lineTo(1280, 660);
    ctx.closePath();
    ctx.fill();

    // Conveyor and mining tunnel equipment
    ctx.fillStyle = "#1a2a39";
    ctx.fillRect(0, 590, 1280, 16);
    ctx.fillStyle = "#52687a";
    for (let x = 20; x < 1280; x += 64) {
      ctx.beginPath();
      ctx.arc(x, 598, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#26394a";
    ctx.fillRect(0, 606, 1280, 54);
    ctx.fillStyle = "rgba(0,229,255,.12)";
    ctx.fillRect(0, 604, 1280, 3);

    // Twin autoclave chambers
    this.drawAutoclave(ctx, 755, 322, "#f29a3f", time, "AUTOCLAVE 02");
    this.drawAutoclave(ctx, 935, 322, "#29d9f3", time, "AUTOCLAVE 01");

    // Industrial pipe network
    ctx.strokeStyle = "#5a6d7d";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(170, 300);
    ctx.lineTo(170, 390);
    ctx.lineTo(430, 390);
    ctx.lineTo(430, 250);
    ctx.lineTo(1080, 250);
    ctx.lineTo(1080, 410);
    ctx.stroke();
    ctx.strokeStyle = "#1e3141";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(170, 300);
    ctx.lineTo(170, 390);
    ctx.lineTo(430, 390);
    ctx.lineTo(430, 250);
    ctx.lineTo(1080, 250);
    ctx.lineTo(1080, 410);
    ctx.stroke();

    // Hanging work lights
    for (const x of [310, 700, 1120]) {
      ctx.strokeStyle = "#1a2a38";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 145);
      ctx.lineTo(x, 205);
      ctx.stroke();
      const glow = ctx.createRadialGradient(x, 210, 2, x, 210, 65);
      glow.addColorStop(0, "rgba(255,205,120,.55)");
      glow.addColorStop(1, "rgba(255,205,120,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 65, 145, 130, 130);
      ctx.fillStyle = "#d7a85d";
      ctx.beginPath();
      ctx.ellipse(x, 210, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawMagneticCavern(ctx, level, time) {
    ctx.save();
    ctx.fillStyle = "#090d18";
    ctx.beginPath();
    ctx.moveTo(0, 130);
    ctx.lineTo(110, 180);
    ctx.lineTo(180, 135);
    ctx.lineTo(300, 190);
    ctx.lineTo(430, 150);
    ctx.lineTo(560, 180);
    ctx.lineTo(720, 135);
    ctx.lineTo(880, 180);
    ctx.lineTo(1030, 145);
    ctx.lineTo(1280, 180);
    ctx.lineTo(1280, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Cobalt crystal formations
    for (const [x, y, s] of [[90, 350, 1], [330, 250, 1.2], [580, 340, .9], [860, 260, 1.1], [1160, 330, 1.3]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = "#263da0";
      ctx.strokeStyle = "#7d8cff";
      ctx.shadowColor = "#6f7cff";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, -45); ctx.lineTo(28, -5); ctx.lineTo(18, 42);
      ctx.lineTo(-16, 42); ctx.lineTo(-28, -5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Magnetic control machine
    ctx.fillStyle = "#263044";
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(430, 360, 120, 78, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#8b5cf6";
    ctx.globalAlpha = 0.35 + Math.sin(time * 3) * 0.12;
    ctx.beginPath();
    ctx.arc(490, 399, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Autoclave in the cavern
    this.drawAutoclave(ctx, 1080, 300, "#8b5cf6", time, "MAGNETIC AUTOCLAVE");

    // Predictable horizontal magnetic ore obstacles
    for (const obstacle of level.movingObstacles) {
      obstacle.x = obstacle.baseX + Math.sin(time * obstacle.speed) * obstacle.range;
      ctx.save();
      ctx.translate(obstacle.x, obstacle.y);
      ctx.fillStyle = "#2e2a57";
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#8b5cf6";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(-20, -8); ctx.lineTo(-8, -22); ctx.lineTo(15, -14);
      ctx.lineTo(22, 8); ctx.lineTo(6, 21); ctx.lineTo(-18, 14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  drawDeepCore(ctx, level, time) {
    ctx.save();
    ctx.fillStyle = "#090711";
    ctx.fillRect(0, 145, 1280, 515);

    // Massive cobalt-alloy central autoclave
    const cx = 640;
    const cy = 292;
    ctx.fillStyle = "#2b2639";
    ctx.strokeStyle = "#80647f";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 176, 210, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#13101f";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 138, 172, 0, 0, Math.PI * 2);
    ctx.fill();

    const coreGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 145);
    coreGlow.addColorStop(0, "rgba(255,255,255,.95)");
    coreGlow.addColorStop(.12, "rgba(255,77,141,.9)");
    coreGlow.addColorStop(.55, "rgba(166,72,255,.42)");
    coreGlow.addColorStop(1, "rgba(166,72,255,0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 145 + Math.sin(time * 3) * 6, 0, Math.PI * 2);
    ctx.fill();

    // Rotating energy rings
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.28);
    ctx.strokeStyle = "#ff87b4";
    ctx.lineWidth = 5;
    ctx.setLineDash([24, 12]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 168, 72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-time * 0.7);
    ctx.strokeStyle = "#64e0ff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 125, 125, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#dfeaf1";
    ctx.font = "bold 12px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText("COBALT-ALLOY AUTOCLAVE", cx, cy + 205);

    // Four chamber banks
    for (const [x, y, accent] of [[350, 250, "#29d9f3"], [930, 250, "#36d399"], [350, 430, "#ffb44a"], [930, 430, "#a78bfa"]]) {
      ctx.fillStyle = "#26303a";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x - 58, y - 72, 116, 144, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.25 + Math.sin(time * 2 + x) * 0.08;
      ctx.fillRect(x - 42, y - 48, 84, 96);
      ctx.globalAlpha = 1;
    }

    // Animated industrial pipes
    ctx.strokeStyle = "#716678";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(80, 390); ctx.lineTo(350, 390); ctx.lineTo(350, 250);
    ctx.moveTo(1200, 390); ctx.lineTo(930, 390); ctx.lineTo(930, 250);
    ctx.moveTo(350, 430); ctx.lineTo(930, 430);
    ctx.stroke();
    ctx.restore();
  }

  drawCollapsedPlant(ctx, level, time) {
    ctx.save();
    ctx.fillStyle = "#17181d";
    ctx.fillRect(0, 145, 1280, 460);

    // Damaged steel framework
    ctx.strokeStyle = "#5d6269";
    ctx.lineWidth = 12;
    for (const x of [90, 350, 620, 900, 1160]) {
      ctx.beginPath();
      ctx.moveTo(x, 145);
      ctx.lineTo(x + (x % 2 ? 18 : -18), 650);
      ctx.stroke();
    }
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(70, 260); ctx.lineTo(430, 220); ctx.lineTo(430, 260);
    ctx.moveTo(850, 210); ctx.lineTo(1220, 250); ctx.lineTo(1220, 290);
    ctx.stroke();

    // Interconnected autoclave network
    this.drawAutoclave(ctx, 560, 280, "#ffb44a", time, "CHAMBER A");
    this.drawAutoclave(ctx, 760, 280, "#ef6262", time, "CHAMBER B");
    this.drawAutoclave(ctx, 960, 280, "#36d399", time, "CHAMBER C");

    // Moving conveyor belt
    const belt = level.conveyor;
    ctx.fillStyle = "#242a31";
    ctx.fillRect(belt.x, belt.y, belt.w, belt.h);
    ctx.fillStyle = "#6d747c";
    ctx.fillRect(belt.x, belt.y, belt.w, 5);
    ctx.fillStyle = "#aab1b7";
    for (let x = belt.x - (time * belt.speed % 44); x < belt.x + belt.w; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, belt.y + 8);
      ctx.lineTo(x + 22, belt.y + 8);
      ctx.lineTo(x + 16, belt.y + 16);
      ctx.lineTo(x - 6, belt.y + 16);
      ctx.closePath();
      ctx.fill();
    }

    // Broken pipe and warning lights
    ctx.strokeStyle = "#77736b";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(230, 390); ctx.lineTo(230, 330); ctx.lineTo(430, 330);
    ctx.moveTo(800, 330); ctx.lineTo(800, 390); ctx.lineTo(1120, 390);
    ctx.stroke();
    ctx.fillStyle = "#ef6262";
    for (const x of [230, 800, 1120]) {
      ctx.globalAlpha = 0.6 + Math.sin(time * 5 + x) * 0.35;
      ctx.beginPath(); ctx.arc(x, 390, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawPressureFacility(ctx, level, time) {
    ctx.save();
    ctx.fillStyle = "#090b14";
    ctx.fillRect(0, 130, 1280, 35);
    ctx.fillStyle = "#26303a";
    ctx.fillRect(0, 165, 1280, 12);

    // Three oversized processing chambers
    this.drawAutoclave(ctx, 250, 260, "#f29a3f", time, "CHAMBER 01");
    this.drawAutoclave(ctx, 640, 240, "#29d9f3", time, "CHAMBER 02");
    this.drawAutoclave(ctx, 1030, 260, "#36d399", time, "CHAMBER 03");

    // Main orange steam manifolds
    ctx.strokeStyle = "#5d5360";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(80, 210);
    ctx.lineTo(250, 210);
    ctx.lineTo(250, 260);
    ctx.moveTo(250, 210);
    ctx.lineTo(640, 210);
    ctx.lineTo(640, 240);
    ctx.moveTo(640, 210);
    ctx.lineTo(1030, 210);
    ctx.lineTo(1030, 260);
    ctx.stroke();
    ctx.strokeStyle = "#f29a3f";
    ctx.lineWidth = 5;
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = -time * 18;
    ctx.stroke();
    ctx.setLineDash([]);

    // Control bridges and side machinery
    ctx.fillStyle = "#303d49";
    ctx.fillRect(110, 470, 220, 18);
    ctx.fillRect(500, 470, 280, 18);
    ctx.fillRect(870, 470, 240, 18);
    ctx.fillStyle = "#1b2835";
    ctx.fillRect(110, 488, 220, 52);
    ctx.fillRect(500, 488, 280, 52);
    ctx.fillRect(870, 488, 240, 52);

    // Visible leak points
    for (const x of [390, 740, 980]) {
      ctx.fillStyle = "rgba(220,238,255,.5)";
      for (let i = 0; i < 3; i++) {
        const puff = (time * 28 + i * 18) % 45;
        ctx.beginPath();
        ctx.arc(x + i * 8, 625 - puff, 5 + puff * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  drawAutoclave(ctx, x, y, accent, time, label) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#263846";
    ctx.strokeStyle = "#6e8292";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-62, 0, 124, 210, 38);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#152432";
    ctx.beginPath();
    ctx.roundRect(-48, 32, 96, 142, 26);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.28 + Math.sin(time * 2) * 0.08;
    ctx.fillRect(-40, 40, 80, 126);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#09111d";
    ctx.fillRect(-30, 64, 60, 12);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 18, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#cad6df";
    ctx.font = "bold 10px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(label, 0, 188);
    ctx.restore();
  }

  drawMine(ctx, level, time) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = level.accent;
    ctx.lineWidth = 2;
    for (let x = 40; x < 1280; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 35, 150);
      ctx.lineTo(x - 35, 660);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "rgba(0,0,0,0.16)";
    for (let i = 0; i < 15; i++) {
      const x = (i * 97 + 35) % 1280;
      const y = 170 + ((i * 63) % 420);
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(255,255,255,0.035)";
    ctx.fillRect(0, 132, 1280, 5);

    ctx.save();
    ctx.fillStyle = "rgba(220,210,180,0.22)";
    for (let i = 0; i < 26; i++) {
      const x = (i * 193 + time * (4 + i % 3)) % 1280;
      const y = 170 + ((i * 83 + Math.sin(time + i) * 12) % 470);
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + (i % 3) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPlatform(ctx, p, level) {
    const [x, y, w, h] = p;
    const gradient = ctx.createLinearGradient(0, y, 0, y + h);
    gradient.addColorStop(0, "#53667a");
    gradient.addColorStop(0.16, level.ground);
    gradient.addColorStop(1, "#151d28");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(180,210,230,0.16)";
    ctx.fillRect(x, y, w, 3);
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }

  drawHazard(ctx, hazard, time) {
    const colors = {
      steam: ["#94a3b8", "#dbeafe"],
      lava: ["#dc2626", "#fb923c"],
      water: ["#0369a1", "#38bdf8"]
    };
    const palette = colors[hazard.kind] || colors.steam;
    ctx.save();
    ctx.fillStyle = palette[0];
    ctx.fillRect(hazard.x, hazard.y, hazard.w, hazard.h);
    ctx.fillStyle = palette[1];
    for (let x = hazard.x; x < hazard.x + hazard.w; x += 18) {
      const rise = Math.sin(time * 5 + x * 0.05) * 5;
      ctx.beginPath();
      ctx.arc(x + 8, hazard.y - 8 - rise, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCollectible(ctx, item, time, accent) {
    ctx.save();
    ctx.translate(item.x, item.y + Math.sin(time * 3) * 6);
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(14, -7);
    ctx.lineTo(10, 14);
    ctx.lineTo(-10, 14);
    ctx.lineTo(-14, -7);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#eefcff";
    ctx.fillRect(-4, -8, 8, 14);
    ctx.restore();
  }

  drawInteractable(ctx, item, time, accent) {
    ctx.save();
    ctx.translate(item.x, item.y);
    if (!item.active) {
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.35 + Math.sin(time * 4) * 0.18;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(item.w / 2, item.h / 2, 28 + Math.sin(time * 3) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = item.active ? "#10b981" : "#27384a";
    ctx.strokeStyle = item.active ? "#34d399" : accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(0, 0, item.w, item.h, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.active ? "#052e24" : "#09111d";
    ctx.beginPath();
    ctx.arc(item.w - 12, 11, 5 + Math.sin(time * 4) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPlayer(ctx, player, time, carryingCell = false) {
    ctx.save();
    const idleBob = Math.abs(player.vx) < 20 ? Math.sin(time * 2) * 1.2 : 0;
    ctx.translate(player.x + player.w / 2, player.y + idleBob);
    ctx.scale(player.facing, 1);
    ctx.shadowColor = "rgba(0,229,255,0.3)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#d7e0e8";
    ctx.beginPath();
    ctx.roundRect(-17, 8, 34, 40, 8);
    ctx.fill();
    ctx.fillStyle = "#182738";
    ctx.fillRect(-14, 18, 28, 20);
    ctx.fillStyle = "#00b4d8";
    ctx.beginPath();
    ctx.arc(0, 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#09111d";
    ctx.beginPath();
    ctx.roundRect(-9, -5, 18, 10, 4);
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    const walk = Math.abs(player.vx) > 20 && player.onGround ? Math.sin(time * 10) * 4 : 0;
    ctx.fillRect(-13 + walk, 44, 9, 10);
    ctx.fillRect(4 - walk, 44, 9, 10);
    if (carryingCell) {
      ctx.save();
      ctx.fillStyle = "#29d9f3";
      ctx.shadowColor = "#29d9f3";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.roundRect(14, 30, 14, 20, 3);
      ctx.fill();
      ctx.fillStyle = "#eafcff";
      ctx.fillRect(18, 34, 6, 8);
      ctx.restore();
    }
    ctx.restore();
  }
}

