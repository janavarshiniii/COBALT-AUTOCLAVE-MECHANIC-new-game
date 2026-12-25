// Modern 2D Illustrated Environment & Industrial Machinery Renderer
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;

    // Pre-generate ambient floating dust motes
    this.dust = Array.from({ length: 65 }, () => ({
      x: Math.random() * 2400,
      y: Math.random() * 720,
      r: 1 + Math.random() * 2.2,
      speedY: -6 - Math.random() * 14,
      alpha: 0.15 + Math.random() * 0.45
    }));
  }

  update(dt) {
    this.time += dt;
    for (const d of this.dust) {
      d.y += d.speedY * dt;
      if (d.y < 0) {
        d.y = 720;
        d.x = Math.random() * 2400;
      }
    }
  }

  render(level, player, cameraX) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // 1. Deep Navy Underground Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#040914');
    bgGrad.addColorStop(0.5, '#071224');
    bgGrad.addColorStop(1, '#0b192c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Parallax Layer 1: Distant Cavern Pillars & Cobalt Veins (0.2x)
    ctx.save();
    ctx.translate(-cameraX * 0.2, 0);
    this.drawParallaxCavern(ctx, level.width);
    ctx.restore();

    // 3. Parallax Layer 2: Background Industrial Pipes & Girders (0.45x)
    ctx.save();
    ctx.translate(-cameraX * 0.45, 0);
    this.drawBackgroundPipes(ctx, level.width);
    ctx.restore();

    // 4. World Space Layer (1.0x)
    ctx.save();
    ctx.translate(-cameraX, 0);

    // Decorative background machinery & warning lights
    this.drawLevelDecor(ctx, level);

    // Platforms
    for (const p of level.platforms) {
      this.drawPlatform(ctx, p);
    }

    // Conveyor Belts
    for (const c of level.conveyors) {
      this.drawConveyor(ctx, c);
    }

    // Barriers (Laser / Energy Gates)
    for (const b of level.barriers) {
      this.drawBarrier(ctx, b);
    }

    // Hazards (Steam vents / Plasma arcs)
    for (const h of level.hazards) {
      this.drawHazard(ctx, h);
    }

    // Interactive Machines (Relays, Autoclaves, Terminals, Exit Lift)
    for (const m of level.machines) {
      this.drawMachine(ctx, m);
    }

    // Collectible Cobalt Ore Nodes
    for (const ore of level.ores) {
      if (!ore.collected) {
        this.drawCobaltOre(ctx, ore);
      }
    }

    // Player Character
    player.draw(ctx);

    // Atmospheric Dust Motes
    for (const d of this.dust) {
      ctx.fillStyle = `rgba(0, 229, 255, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 5. Subtle Vignette for Atmospheric Depth
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 6, 14, 0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  drawParallaxCavern(ctx, worldWidth) {
    // Rock silhouettes
    ctx.fillStyle = '#091526';
    for (let x = 0; x < worldWidth; x += 260) {
      ctx.beginPath();
      ctx.moveTo(x, 720);
      ctx.lineTo(x + 40, 140 + Math.sin(x) * 40);
      ctx.lineTo(x + 130, 80 + Math.cos(x) * 30);
      ctx.lineTo(x + 210, 180);
      ctx.lineTo(x + 260, 720);
      ctx.closePath();
      ctx.fill();

      // Glowing Cobalt Vein in rock
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 80, 220);
      ctx.lineTo(x + 115, 310);
      ctx.lineTo(x + 95, 420);
      ctx.stroke();
    }
  }

  drawBackgroundPipes(ctx, worldWidth) {
    // Horizontal industrial pipelines
    ctx.fillStyle = '#112034';
    ctx.fillRect(0, 110, worldWidth, 16);
    ctx.fillRect(0, 134, worldWidth, 10);

    // Copper-orange pipe joints
    ctx.fillStyle = '#7c3f16';
    for (let x = 80; x < worldWidth; x += 220) {
      ctx.fillRect(x, 106, 12, 24);
      ctx.fillRect(x + 100, 131, 10, 16);

      // Vertical support columns
      ctx.fillStyle = '#0e1b2d';
      ctx.fillRect(x + 40, 0, 24, 720);
      ctx.fillStyle = '#7c3f16';
    }
  }

  drawLevelDecor(ctx, level) {
    // Overhead warning lights
    for (let x = 180; x < level.width; x += 380) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 14, 0, 28, 18);
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 4 + x);
      ctx.fillStyle = `rgba(0, 229, 255, ${0.35 + pulse * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, 22, 6, 0, Math.PI * 2);
      ctx.fill();

      // Light cone
      const cone = ctx.createLinearGradient(x, 22, x, 240);
      cone.addColorStop(0, `rgba(0, 229, 255, ${0.12 * pulse})`);
      cone.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(x - 8, 22);
      ctx.lineTo(x + 8, 22);
      ctx.lineTo(x + 90, 240);
      ctx.lineTo(x - 90, 240);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawPlatform(ctx, p) {
    // Metallic grey body
    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grad.addColorStop(0, '#3a4a60');
    grad.addColorStop(0.2, '#283546');
    grad.addColorStop(1, '#182230');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 3);
    ctx.fill();

    // Top metallic trim
    ctx.fillStyle = '#64748b';
    ctx.fillRect(p.x, p.y, p.w, 4);

    // Copper-orange industrial rivets / border
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(p.x, p.y, p.w, p.h);

    ctx.fillStyle = '#f58220';
    for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 36) {
      ctx.beginPath();
      ctx.arc(rx, p.y + 10, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawConveyor(ctx, c) {
    // Belt base
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(c.x, c.y, c.w, c.h, 6);
    ctx.fill();

    // Copper-orange side rails
    ctx.strokeStyle = '#f58220';
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x, c.y, c.w, c.h);

    // Animated directional chevrons
    const dir = c.speed > 0 ? 1 : -1;
    const offset = ((this.time * Math.abs(c.speed)) % 24) * dir;
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(c.x + 4, c.y + 2, c.w - 8, c.h - 4);
    ctx.clip();

    for (let x = c.x - 24; x < c.x + c.w + 24; x += 24) {
      const cx = x + offset;
      ctx.beginPath();
      ctx.moveTo(cx - 5 * dir, c.y + 5);
      ctx.lineTo(cx + 3 * dir, c.y + c.h / 2);
      ctx.lineTo(cx - 5 * dir, c.y + c.h - 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBarrier(ctx, b) {
    if (b.open) {
      // Retracted emitter caps only
      ctx.fillStyle = '#10b981';
      ctx.fillRect(b.x, b.y, b.w, 6);
      ctx.fillRect(b.x, b.y + b.h - 6, b.w, 6);
      return;
    }

    // Active Red Energy Barrier
    const pulse = 0.65 + 0.35 * Math.sin(this.time * 10);
    ctx.fillStyle = `rgba(239, 68, 68, ${0.25 * pulse})`;
    ctx.fillRect(b.x, b.y, b.w, b.h);

    ctx.strokeStyle = `rgba(239, 68, 68, ${0.85 * pulse})`;
    ctx.lineWidth = 2;
    for (let ly = b.y + 10; ly < b.y + b.h - 6; ly += 14) {
      ctx.beginPath();
      ctx.moveTo(b.x + 2, ly);
      ctx.lineTo(b.x + b.w - 2, ly);
      ctx.stroke();
    }

    // Emitter housings
    ctx.fillStyle = '#334155';
    ctx.fillRect(b.x - 2, b.y, b.w + 4, 8);
    ctx.fillRect(b.x - 2, b.y + b.h - 8, b.w + 4, 8);
  }

  drawHazard(ctx, h) {
    // Copper-orange hazard base plate
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(h.x, h.y + h.h - 8, h.w, 8);

    // Pulsing red warning light
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 8);
    ctx.fillStyle = `rgba(239, 68, 68, ${0.4 + pulse * 0.5})`;
    ctx.fillRect(h.x + 4, h.y + 4, h.w - 8, h.h - 12);

    // Plasma / Steam arc
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(h.x + 6, h.y + h.h - 8);
    ctx.lineTo(h.x + h.w / 2, h.y + 6 + Math.sin(this.time * 20) * 4);
    ctx.lineTo(h.x + h.w - 6, h.y + h.h - 8);
    ctx.stroke();
  }

  drawMachine(ctx, m) {
    const active = m.activated;
    const accent = active ? '#10b981' : m.type === 'autoclave' ? '#f58220' : '#00e5ff';

    ctx.save();
    // Machine chassis
    const grad = ctx.createLinearGradient(m.x, m.y, m.x, m.y + m.h);
    grad.addColorStop(0, '#334155');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(m.x, m.y, m.w, m.h, 6);
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (m.type === 'autoclave') {
      // Autoclave pressure chamber window
      ctx.fillStyle = '#09111e';
      ctx.beginPath();
      ctx.roundRect(m.x + 12, m.y + 14, m.w - 24, m.h - 32, 8);
      ctx.fill();

      // Glowing core inside autoclave
      const glow = 0.6 + 0.4 * Math.sin(this.time * 5);
      ctx.fillStyle = active
        ? `rgba(16, 185, 129, ${0.55 * glow})`
        : `rgba(245, 130, 32, ${0.5 * glow})`;
      ctx.beginPath();
      ctx.arc(m.x + m.w / 2, m.y + m.h / 2 - 2, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.type === 'lift') {
      // Extraction Lift
      ctx.fillStyle = active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(m.x + 8, m.y + 8, m.w - 16, m.h - 16);
      ctx.fillStyle = active ? '#10b981' : '#ef4444';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(active ? 'LIFT READY' : 'LOCKED', m.x + m.w / 2, m.y + m.h / 2);
    } else {
      // Power Relay / Control Terminal
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(m.x + 8, m.y + 10, m.w - 16, 18);
      ctx.fillStyle = accent;
      ctx.fillRect(m.x + 11, m.y + 13, (m.w - 22) * (active ? 1 : 0.4), 12);
    }

    // Status LED on top
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(m.x + m.w / 2, m.y - 6, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawCobaltOre(ctx, ore) {
    const bob = Math.sin(this.time * 4 + ore.x) * 4;
    const cx = ore.x + 12;
    const cy = ore.y + 12 + bob;

    ctx.save();
    // Outer cyan glow
    ctx.fillStyle = 'rgba(0, 229, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();

    // Crystal polygon
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 9, cy - 2);
    ctx.lineTo(cx + 6, cy + 10);
    ctx.lineTo(cx - 6, cy + 10);
    ctx.lineTo(cx - 9, cy - 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}
