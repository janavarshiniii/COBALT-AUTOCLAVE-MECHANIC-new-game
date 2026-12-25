// Modern 2D Illustrated Environment & Industrial Machinery Renderer
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;

    this.dust = Array.from({ length: 70 }, () => ({
      x: Math.random() * 2400,
      y: Math.random() * 720,
      r: 1 + Math.random() * 2.2,
      speedY: -6 - Math.random() * 14,
      alpha: 0.15 + Math.random() * 0.45
    }));

    this.particles = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
  }

  getTheme(level) {
    const themes = {
      entrance: { primary: '#00e5ff', secondary: '#ff4fd8', accent: '#ffb44a', deep: '#07051a', mid: '#11113a', crystal: '#39e9ff' },
      coolant: { primary: '#35ffb2', secondary: '#00a8ff', accent: '#b8ff32', deep: '#06151c', mid: '#08283d', crystal: '#54ffc9' },
      recovery: { primary: '#9d7cff', secondary: '#ff4fd8', accent: '#65efff', deep: '#12051d', mid: '#24104a', crystal: '#d197ff' },
      autoclave: { primary: '#ffb44a', secondary: '#ff4f87', accent: '#dfff37', deep: '#19070d', mid: '#3a0c20', crystal: '#ffd84d' },
      core: { primary: '#dfff37', secondary: '#9d7cff', accent: '#ff4fd8', deep: '#09091e', mid: '#251054', crystal: '#baff55' }
    };
    return themes[level.theme] || themes.entrance;
  }

  triggerShake(duration = 0.22, intensity = 4) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  spawnSparks(x, y, count = 12, color = '#00e5ff') {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 180;
      this.particles.push({
        type: 'spark',
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        r: 1.5 + Math.random() * 2,
        color
      });
    }
  }

  spawnSteam(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'steam',
        x: x + (Math.random() - 0.5) * 24,
        y,
        vx: (Math.random() - 0.5) * 24,
        vy: -35 - Math.random() * 45,
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
        r: 6 + Math.random() * 8,
        color: '#cbd5e1'
      });
    }
  }

  update(dt) {
    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    for (const d of this.dust) {
      d.y += d.speedY * dt;
      if (d.y < 0) {
        d.y = 720;
        d.x = Math.random() * 2400;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'spark') p.vy += 320 * dt;
      if (p.type === 'steam') p.r += 10 * dt;
    }
  }

  render(level, player, cameraX) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const theme = this.getTheme(level);
    this.currentTheme = theme;

    // 1. Themed deep-neon underground gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, theme.deep);
    bgGrad.addColorStop(0.48, theme.mid);
    bgGrad.addColorStop(1, '#050817');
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

    // 4. World Space Layer (1.0x) with gentle camera shake
    ctx.save();
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    }
    ctx.translate(-cameraX + shakeX, shakeY);

    this.drawLevelDecor(ctx, level);

    // Rich Theme-Specific Industrial Props
    if (level.props) {
      for (const prop of level.props) {
        this.drawProp(ctx, prop);
      }
    }

    for (const p of level.platforms) {
      this.drawPlatform(ctx, p);
    }

    if (level.movingPlatforms) {
      for (const mp of level.movingPlatforms) {
        this.drawMovingPlatform(ctx, mp);
      }
    }

    if (level.checkpoints) {
      for (const cp of level.checkpoints) {
        this.drawCheckpoint(ctx, cp);
      }
    }

    for (const c of level.conveyors) {
      this.drawConveyor(ctx, c);
    }

    for (const b of level.barriers) {
      this.drawBarrier(ctx, b);
    }

    for (const h of level.hazards) {
      this.drawHazard(ctx, h);
    }

    for (const m of level.machines) {
      this.drawMachine(ctx, m);
    }

    if (level.keys) {
      for (const k of level.keys) {
        if (!k.collected) this.drawKeyItem(ctx, k);
      }
    }

    for (const ore of level.ores) {
      if (!ore.collected) {
        this.drawCobaltOre(ctx, ore);
      }
    }

    player.draw(ctx);

    for (const d of this.dust) {
      ctx.fillStyle = `rgba(0, 229, 255, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active Steam & Spark Particles
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = p.type === 'steam' ? a * 0.28 : a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // 5. Atmospheric Vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 6, 14, 0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  drawParallaxCavern(ctx, worldWidth) {
    ctx.fillStyle = '#0b1028';
    for (let x = 0; x < worldWidth; x += 260) {
      ctx.beginPath();
      ctx.moveTo(x, 720);
      ctx.lineTo(x + 40, 140 + Math.sin(x) * 40);
      ctx.lineTo(x + 130, 80 + Math.cos(x) * 30);
      ctx.lineTo(x + 210, 180);
      ctx.lineTo(x + 260, 720);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(157, 124, 255, 0.24)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 80, 220);
      ctx.lineTo(x + 115, 310);
      ctx.lineTo(x + 95, 420);
      ctx.stroke();
    }
  }

  drawBackgroundPipes(ctx, worldWidth) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    // Transparent pipe housings
    ctx.fillStyle = '#15152f';
    ctx.fillRect(0, 110, worldWidth, 16);
    ctx.fillRect(0, 134, worldWidth, 10);

    // Animated flowing coolant / cobalt energy liquid inside pipes
    const flowOffset = (this.time * 75) % 80;
    ctx.fillStyle = `${theme.primary}55`;
    for (let x = -80; x < worldWidth + 80; x += 80) {
      ctx.fillRect(x + flowOffset, 115, 42, 6);
    }
    ctx.fillStyle = `${theme.secondary}55`;
    for (let x = -80; x < worldWidth + 80; x += 80) {
      ctx.fillRect(x - flowOffset + 80, 137, 36, 4);
    }

    ctx.fillStyle = '#7c3f16';
    for (let x = 80; x < worldWidth; x += 220) {
      ctx.fillRect(x, 106, 12, 24);
      ctx.fillRect(x + 100, 131, 10, 16);

      ctx.fillStyle = '#0e1b2d';
      ctx.fillRect(x + 40, 0, 24, 720);
      ctx.fillStyle = '#7c3f16';
    }
  }

  drawLevelDecor(ctx, level) {
    const theme = this.getTheme(level);
    // Themed overhead structures and dense industrial framing
    ctx.save();
    ctx.fillStyle = 'rgba(82, 95, 130, 0.72)';
    ctx.fillRect(0, 86, level.width, 10);
    ctx.fillStyle = '#100d29';
    ctx.fillRect(0, 96, level.width, 18);
    ctx.strokeStyle = theme.primary;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 92);
    ctx.lineTo(level.width, 92);
    ctx.stroke();
    ctx.restore();

    // Neon crystal seams and holographic facility markers
    for (let x = 100; x < level.width; x += 420) {
      const sway = Math.sin(this.time * 1.8 + x * 0.01) * 5;
      ctx.save();
      ctx.translate(x + sway, 610);
      ctx.shadowBlur = 18;
      ctx.shadowColor = theme.crystal;
      ctx.fillStyle = theme.crystal;
      for (let i = 0; i < 5; i++) {
        const cx = i * 22 - 44;
        const h = 38 + ((i * 17 + x) % 45);
        ctx.beginPath();
        ctx.moveTo(cx - 8, 0);
        ctx.lineTo(cx - 2, -h);
        ctx.lineTo(cx + 9, -h * 0.72);
        ctx.lineTo(cx + 11, 0);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = theme.secondary;
        ctx.fillRect(cx - 2, -h + 8, 3, h - 8);
        ctx.globalAlpha = 1;
        ctx.fillStyle = theme.crystal;
      }
      ctx.restore();
    }

    // Repeating structural bays make the facility feel enclosed and mechanical
    for (let x = 40; x < level.width; x += 230) {
      ctx.fillStyle = '#172438';
      ctx.fillRect(x, 108, 18, 540);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 5, 108, 28, 8);
      ctx.fillStyle = theme.secondary;
      ctx.globalAlpha = 0.18;
      ctx.fillRect(x + 4, 116, 3, 532);
      ctx.globalAlpha = 1;
    }

    for (let x = 180; x < level.width; x += 380) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 14, 0, 28, 18);
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 4 + x);
      ctx.fillStyle = `rgba(0, 229, 255, ${0.35 + pulse * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, 22, 6, 0, Math.PI * 2);
      ctx.fill();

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

  drawProp(ctx, prop) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    ctx.save();
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 8;
    if (prop.type === 'fan') {
      // Rotating Industrial Ventilation Fan
      const cx = prop.x;
      const cy = prop.y;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 3.5);
      ctx.fillStyle = theme.secondary;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.roundRect(-6, 4, 12, 30, 4);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.type === 'drill') {
      // Large Mining Drill Rig
      ctx.fillStyle = '#283546';
      ctx.fillRect(prop.x, prop.y, 70, 140);
      ctx.fillStyle = '#f58220';
      ctx.fillRect(prop.x + 8, prop.y + 12, 54, 16);
      // Drill bit
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(prop.x + 15, prop.y + 140);
      ctx.lineTo(prop.x + 55, prop.y + 140);
      ctx.lineTo(prop.x + 35, prop.y + 175);
      ctx.closePath();
      ctx.fill();
    } else if (prop.type === 'tank') {
      // Coolant Storage Tank
      const grad = ctx.createLinearGradient(prop.x, prop.y, prop.x + 80, prop.y);
      grad.addColorStop(0, '#1e293b');
      grad.addColorStop(0.5, '#475569');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(prop.x, prop.y, 80, 180, 16);
      ctx.fill();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(prop.x + 14, prop.y + 30, 52, 110);
      ctx.fillStyle = `${theme.primary}40`;
      ctx.fillRect(prop.x + 16, prop.y + 60, 48, 78);
    } else if (prop.type === 'panel') {
      // Electrical Control Panel
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(prop.x, prop.y, 44, 90);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.strokeRect(prop.x, prop.y, 44, 90);
      const blink = Math.sin(this.time * 6) > 0;
      ctx.fillStyle = blink ? theme.accent : '#064e3b';
      ctx.fillRect(prop.x + 8, prop.y + 12, 10, 10);
      ctx.fillStyle = blink ? theme.secondary : '#7c2d12';
      ctx.fillRect(prop.x + 24, prop.y + 12, 10, 10);
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = theme.primary;
      ctx.fillRect(prop.x + 7, prop.y + 46, 30, 3);
      ctx.fillStyle = theme.secondary;
      ctx.fillRect(prop.x + 7, prop.y + 54, 22 + Math.sin(this.time * 5) * 6, 3);
      ctx.restore();

      // Animated holographic control screen
      ctx.save();
      ctx.translate(prop.x + 22, prop.y - 18);
      ctx.globalAlpha = 0.62 + 0.38 * Math.sin(this.time * 3);
      ctx.fillStyle = `${theme.primary}24`;
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-18, -30, 36, 28, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = theme.secondary;
      ctx.beginPath();
      ctx.moveTo(-12, -16);
      ctx.lineTo(-5, -21);
      ctx.lineTo(2, -12);
      ctx.lineTo(12, -20);
      ctx.stroke();
      ctx.restore();
    } else if (prop.type === 'rack') {
      // Cobalt Storage Rack
      ctx.fillStyle = '#283546';
      ctx.fillRect(prop.x, prop.y, 90, 160);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(prop.x + 8, prop.y + 20, 74, 30);
      ctx.fillRect(prop.x + 8, prop.y + 70, 74, 30);
      ctx.fillRect(prop.x + 8, prop.y + 120, 74, 30);
      ctx.fillStyle = theme.crystal;
      ctx.fillRect(prop.x + 14, prop.y + 26, 20, 18);
      ctx.fillRect(prop.x + 42, prop.y + 76, 20, 18);
    } else if (prop.type === 'scanner') {
      // Sample Scanner Arch
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 10;
      ctx.strokeRect(prop.x, prop.y, 70, 140);
      ctx.fillStyle = 'rgba(0, 229, 255, 0.14)';
      ctx.fillRect(prop.x + 5, prop.y + 5, 60, 130);
    } else if (prop.type === 'core') {
      // Central Cobalt Core (Level 5)
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 4);
      ctx.fillStyle = `${theme.crystal}${Math.round(51 * pulse).toString(16).padStart(2, '0')}`;
      ctx.shadowBlur = 35;
      ctx.shadowColor = theme.crystal;
      ctx.beginPath();
      ctx.arc(prop.x + 60, prop.y + 100, 95, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#211a3f';
      ctx.fillRect(prop.x, prop.y, 120, 220);
      ctx.strokeStyle = theme.crystal;
      ctx.lineWidth = 3;
      ctx.strokeRect(prop.x, prop.y, 120, 220);

      ctx.fillStyle = theme.crystal;
      ctx.globalAlpha = 0.75 * pulse;
      ctx.beginPath();
      ctx.arc(prop.x + 60, prop.y + 100, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  drawPlatform(ctx, p) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grad.addColorStop(0, '#33415b');
    grad.addColorStop(0.18, theme.secondary);
    grad.addColorStop(0.22, '#1b2640');
    grad.addColorStop(1, '#090d1d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 3);
    ctx.fill();

    ctx.fillStyle = p.slippery ? theme.accent : theme.primary;
    ctx.shadowBlur = 14;
    ctx.shadowColor = ctx.fillStyle;
    ctx.fillRect(p.x, p.y, p.w, p.slippery ? 5 : 4);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(p.x, p.y, p.w, p.h);

    ctx.fillStyle = theme.secondary;
    for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 36) {
      ctx.beginPath();
      ctx.arc(rx, p.y + 10, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawConveyor(ctx, c) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(c.x, c.y, c.w, c.h, 6);
    ctx.fill();

    ctx.strokeStyle = theme.accent;
    ctx.shadowBlur = 10;
    ctx.shadowColor = theme.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x, c.y, c.w, c.h);

    const dir = c.speed > 0 ? 1 : -1;
    const offset = ((this.time * Math.abs(c.speed)) % 24) * dir;
    ctx.strokeStyle = theme.primary;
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
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    if (b.open) {
      ctx.fillStyle = `${theme.accent}55`;
      ctx.shadowBlur = 18;
      ctx.shadowColor = theme.accent;
      ctx.fillRect(b.x - 8, b.y, b.w + 16, 5);
      ctx.fillRect(b.x - 8, b.y + b.h - 5, b.w + 16, 5);
      ctx.shadowBlur = 0;
      return;
    }

    const pulse = 0.65 + 0.35 * Math.sin(this.time * 10);
    ctx.save();
    ctx.fillStyle = `${theme.secondary}${Math.round(70 * pulse).toString(16).padStart(2, '0')}`;
    ctx.shadowBlur = 22;
    ctx.shadowColor = theme.secondary;
    ctx.fillRect(b.x + 4, b.y, b.w - 8, b.h);
    ctx.restore();

    ctx.strokeStyle = theme.primary;
    ctx.shadowBlur = 14;
    ctx.shadowColor = theme.primary;
    ctx.lineWidth = 3;
    for (let ly = b.y + 8; ly < b.y + b.h - 4; ly += 12) {
      ctx.beginPath();
      ctx.moveTo(b.x - 4, ly);
      ctx.quadraticCurveTo(b.x + b.w / 2, ly + Math.sin(this.time * 8 + ly) * 5, b.x + b.w + 4, ly);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#334155';
    ctx.fillRect(b.x - 2, b.y, b.w + 4, 8);
    ctx.fillRect(b.x - 2, b.y + b.h - 8, b.w + 4, 8);
  }

  drawHazard(ctx, h) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    ctx.fillStyle = theme.secondary;
    ctx.fillRect(h.x, h.y + h.h - 8, h.w, 8);

    if (h.timed && h.off) {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.25)';
      ctx.fillRect(h.x + 4, h.y + h.h - 12, h.w - 8, 4);
      return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(this.time * 8);
    ctx.fillStyle = `${theme.secondary}${Math.round((0.45 + pulse * 0.5) * 255).toString(16).padStart(2, '0')}`;
    ctx.shadowBlur = 18;
    ctx.shadowColor = theme.secondary;
    ctx.fillRect(h.x + 4, h.y + 4, h.w - 8, h.h - 12);

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(h.x + 6, h.y + h.h - 8);
    ctx.lineTo(h.x + h.w / 2, h.y + 6 + Math.sin(this.time * 20) * 4);
    ctx.lineTo(h.x + h.w - 6, h.y + h.h - 8);
    ctx.stroke();
  }

  drawMachine(ctx, m) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    const active = m.activated;
    const accent = active ? theme.accent : m.type === 'autoclave' ? '#ffb44a' : m.type === 'terminal' ? '#ff4fd8' : theme.primary;

    ctx.save();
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
      ctx.fillStyle = '#09111e';
      ctx.beginPath();
      ctx.roundRect(m.x + 12, m.y + 14, m.w - 24, m.h - 32, 8);
      ctx.fill();

      const glow = 0.6 + 0.4 * Math.sin(this.time * 5);
      ctx.fillStyle = active
        ? `rgba(16, 185, 129, ${0.55 * glow})`
        : `rgba(245, 130, 32, ${0.5 * glow})`;
      ctx.beginPath();
      ctx.arc(m.x + m.w / 2, m.y + m.h / 2 - 2, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.type === 'lift') {
      ctx.fillStyle = active ? `${theme.accent}38` : '#ff4fd828';
      ctx.shadowBlur = active ? 20 : 8;
      ctx.shadowColor = active ? theme.accent : '#ff4fd8';
      ctx.fillRect(m.x + 8, m.y + 8, m.w - 16, m.h - 16);
      ctx.fillStyle = active ? theme.accent : '#ff4fd8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(active ? 'LIFT READY' : 'LOCKED', m.x + m.w / 2, m.y + m.h / 2);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(m.x + 8, m.y + 10, m.w - 16, 18);
      ctx.fillStyle = accent;
      ctx.fillRect(m.x + 11, m.y + 13, (m.w - 22) * (active ? 1 : 0.4), 12);
    }

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(m.x + m.w / 2, m.y - 6, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawMovingPlatform(ctx, mp) {
    this.drawPlatform(ctx, mp);
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    ctx.fillStyle = theme.primary;
    ctx.shadowBlur = 12;
    ctx.shadowColor = theme.primary;
    ctx.fillRect(mp.x + 8, mp.y + mp.h - 4, 18, 3);
    ctx.fillRect(mp.x + mp.w - 26, mp.y + mp.h - 4, 18, 3);
    ctx.shadowBlur = 0;
  }

  drawCheckpoint(ctx, cp) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    const color = cp.active ? '#dfff37' : theme.primary;
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.fillRect(cp.x + 10, cp.y, 8, 60);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cp.x + 14, cp.y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cp.active ? 'rgba(16, 185, 129, 0.25)' : 'rgba(0, 229, 255, 0.2)';
    ctx.beginPath();
    ctx.arc(cp.x + 14, cp.y - 4, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawKeyItem(ctx, k) {
    const bob = Math.sin(this.time * 4 + k.x) * 4;
    const cx = k.x + 12;
    const cy = k.y + 12 + bob;
    ctx.save();
    ctx.fillStyle = k.color || '#f58220';
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy - 7, 20, 14, 3);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#09111e';
    ctx.fillRect(cx - 5, cy - 2, 10, 4);
    ctx.restore();
  }

  drawCobaltOre(ctx, ore) {
    const theme = this.currentTheme || this.getTheme({ theme: 'entrance' });
    const bob = Math.sin(this.time * 4 + ore.x) * 4;
    const cx = ore.x + 12;
    const cy = ore.y + 12 + bob;

    ctx.save();
    ctx.fillStyle = `${theme.crystal}33`;
    ctx.shadowBlur = 20;
    ctx.shadowColor = theme.crystal;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();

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
