class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  render(level, player, time) {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, 720);
    gradient.addColorStop(0, level.sky);
    gradient.addColorStop(1, "#050912");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

    this.drawMine(ctx, level, time);
    for (const platform of level.platforms) this.drawPlatform(ctx, platform, level);
    for (const hazard of level.hazards) this.drawHazard(ctx, hazard, time);
    for (const item of level.collectibles) if (!item.collected) this.drawCollectible(ctx, item, time, level.accent);
    for (const item of level.interactables) this.drawInteractable(ctx, item, time, level.accent);
    this.drawPlayer(ctx, player, time);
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

  drawPlayer(ctx, player, time) {
    ctx.save();
    ctx.translate(player.x + player.w / 2, player.y);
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
    ctx.fillRect(-13, 44, 9, 10);
    ctx.fillRect(4, 44, 9, 10);
    ctx.restore();
  }
}

