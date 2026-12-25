// Mining Engineer Player Controller & Modern 2D Illustrated Character Renderer
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 34;
    this.h = 56;
    this.vx = 0;
    this.vy = 0;
    this.walkSpeed = 290;
    this.runSpeed = 410;
    this.jumpForce = -680;
    this.gravity = 1480;

    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;

    this.integrity = 100;
    this.maxLives = 3;
    this.lives = 3;
    this.invulnTimer = 0;
    this.walkCycle = 0;
    this.idleCycle = 0;
    this.onConveyor = 0;

    this.flashlightOn = true;
    this.interactingTimer = 0;
    this.isRunning = false;
    this.onSlippery = false;
    this.inventory = new Set();
    this.respawnX = x;
    this.respawnY = y;
    this.stepTimer = 0;
    this.landTimer = 0;
  }

  update(dt, keys, level) {
    this.idleCycle += dt * 3;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.interactingTimer > 0) this.interactingTimer -= dt;
    if (this.landTimer > 0) this.landTimer -= dt;

    let moveDir = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) moveDir -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) moveDir += 1;

    this.isRunning = Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
    const currentSpeed = this.isRunning ? this.runSpeed : this.walkSpeed;

    if (moveDir !== 0) {
      this.facing = moveDir;
      const targetVx = moveDir * currentSpeed;
      if (this.onSlippery) {
        this.vx += (targetVx - this.vx) * Math.min(1, dt * 3.5);
      } else {
        this.vx = targetVx;
      }
      if (this.onGround) {
        this.walkCycle += dt * (this.isRunning ? 15 : 10);
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          window.soundManager.playFootstep();
          this.stepTimer = this.isRunning ? 0.22 : 0.34;
        }
      }
    } else {
      const friction = this.onSlippery ? Math.pow(0.25, dt) : Math.pow(0.001, dt);
      this.vx *= friction;
      if (Math.abs(this.vx) < 8) this.vx = 0;
    }

    const totalVx = this.vx + this.onConveyor;

    if (this.onGround) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer -= dt;
    }

    if (this.jumpBuffer > 0) {
      this.jumpBuffer -= dt;
    }

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      window.soundManager.playJump();
    }

    this.vy += this.gravity * dt;
    if (this.vy > 900) this.vy = 900;

    this.x += totalVx * dt;
    this.resolveCollisions(level, 'x');

    if (this.x < 0) this.x = 0;
    if (this.x + this.w > level.width) this.x = level.width - this.w;

    const wasOnGround = this.onGround;
    this.onGround = false;
    this.onConveyor = 0;
    this.onSlippery = false;
    this.y += this.vy * dt;
    this.resolveCollisions(level, 'y');

    // Fall into pit -> respawn at checkpoint and lose 1 life
    if (this.y > 760) {
      this.loseLife();
      this.x = this.respawnX;
      this.y = this.respawnY;
      this.vx = 0;
      this.vy = 0;
    }

    if (!wasOnGround && this.onGround && this.vy >= 0) {
      window.soundManager.playLand();
      this.landTimer = 0.14;
    }
  }

  triggerJump() {
    this.jumpBuffer = 0.12;
  }

  releaseJump() {
    if (this.vy < -240) {
      this.vy *= 0.52;
    }
  }

  triggerInteractAnim() {
    this.interactingTimer = 0.45;
  }

  toggleFlashlight() {
    this.flashlightOn = !this.flashlightOn;
    window.soundManager.playFlashlight();
    return this.flashlightOn;
  }

  resolveCollisions(level, axis) {
    const solids = [...level.platforms];
    if (level.movingPlatforms) {
      solids.push(...level.movingPlatforms);
    }
    for (const b of level.barriers) {
      if (!b.open) solids.push(b);
    }
    for (const c of level.conveyors) {
      solids.push(c);
    }

    for (const s of solids) {
      if (
        this.x < s.x + s.w &&
        this.x + this.w > s.x &&
        this.y < s.y + s.h &&
        this.y + this.h > s.y
      ) {
        if (axis === 'x') {
          if (this.vx + this.onConveyor > 0) {
            this.x = s.x - this.w;
          } else if (this.vx + this.onConveyor < 0) {
            this.x = s.x + s.w;
          }
          this.vx = 0;
        } else {
          if (this.vy > 0) {
            this.y = s.y - this.h;
            this.vy = 0;
            this.onGround = true;
            if (s.speed !== undefined) {
              this.onConveyor = s.speed;
            }
            if (s.slippery) {
              this.onSlippery = true;
            }
            if (s.dx !== undefined) {
              this.x += s.dx;
            }
          } else if (this.vy < 0) {
            this.y = s.y + s.h;
            this.vy = 0;
          }
        }
      }
    }
  }

  loseLife() {
    if (this.invulnTimer > 0 || this.lives <= 0) return false;
    this.lives = Math.max(0, this.lives - 1);
    this.integrity = Math.round((this.lives / this.maxLives) * 100);
    this.invulnTimer = 1.6;
    window.soundManager.playHurt();
    return true;
  }

  damage(amount) {
    return this.loseLife();
  }

  draw(ctx) {
    ctx.save();
    const cx = this.x + this.w / 2;

    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    ctx.translate(cx, this.y + this.h);
    ctx.scale(this.facing, 1);

    const isMoving = Math.abs(this.vx) > 20 && this.onGround;
    const bob = isMoving
      ? Math.abs(Math.sin(this.walkCycle)) * (this.isRunning ? -4.5 : -2.5)
      : Math.sin(this.idleCycle) * 1;
    const legSwing = isMoving ? Math.sin(this.walkCycle) * (this.isRunning ? 12 : 8) : 0;
    const armSwing = isMoving ? -Math.sin(this.walkCycle) * (this.isRunning ? 10 : 7) : 0;

    if (this.onGround) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, bob);

    // Back Arm
    ctx.save();
    ctx.translate(-2, -36);
    ctx.rotate((-armSwing * Math.PI) / 180);
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#f58220';
    ctx.beginPath();
    ctx.arc(0, 18, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Back Leg
    ctx.save();
    ctx.translate(-4, -18);
    ctx.rotate((-legSwing * Math.PI) / 180);
    ctx.fillStyle = '#16283d';
    ctx.beginPath();
    ctx.roundRect(-4.5, 0, 9, 15, 3);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-5, 12, 12, 6, 2);
    ctx.fill();
    ctx.restore();

    // Front Leg
    ctx.save();
    ctx.translate(4, -18);
    ctx.rotate((legSwing * Math.PI) / 180);
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.roundRect(-4.5, 0, 9, 15, 3);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(-5, 12, 12, 6, 2);
    ctx.fill();
    ctx.restore();

    // Oxygen / Power Backpack
    const packGrad = ctx.createLinearGradient(-17, -43, -7, -18);
    packGrad.addColorStop(0, '#71839a');
    packGrad.addColorStop(0.45, '#33475d');
    packGrad.addColorStop(1, '#17283d');
    ctx.fillStyle = packGrad;
    ctx.beginPath();
    ctx.roundRect(-17, -43, 11, 27, 4);
    ctx.fill();
    ctx.strokeStyle = '#8493a8';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#39eaff';
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#39eaff';
    ctx.beginPath();
    ctx.roundRect(-14, -38, 5, 14, 2);
    ctx.fill();
    ctx.fillStyle = '#ff4fd8';
    ctx.shadowColor = '#ff4fd8';
    ctx.fillRect(-14, -21, 5, 3);

    // Torso (Mining Engineer Uniform)
    const torsoGrad = ctx.createLinearGradient(-10, -42, 10, -16);
    torsoGrad.addColorStop(0, '#2a5687');
    torsoGrad.addColorStop(1, '#162d47');
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.roundRect(-10, -42, 20, 25, 5);
    ctx.fill();

    // Subtle rim light for visibility
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // High-Vis Safety Vest Stripes & Tool Belt
    ctx.fillStyle = '#ffb44a';
    ctx.beginPath();
    ctx.moveTo(-9, -38);
    ctx.lineTo(9, -38);
    ctx.lineTo(7, -34);
    ctx.lineTo(-7, -34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f58220';
    ctx.fillRect(-8, -27, 16, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-10, -21, 20, 3); // Metallic tool belt
    ctx.fillStyle = '#dce7f2';
    ctx.beginPath();
    ctx.roundRect(-2, -20, 4, 4, 1);
    ctx.fill();
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(-3, -34, 6, 5);

    // Head
    ctx.fillStyle = '#e2b89b';
    ctx.beginPath();
    ctx.arc(1, -49, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 8;
    ctx.shadowColor = '#39eaff';

    // Visor / Safety Goggles
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.roundRect(2, -52, 8, 4.5, 2);
    ctx.fill();

    // Mining Helmet
    const helmetGrad = ctx.createLinearGradient(-10, -62, 10, -48);
    helmetGrad.addColorStop(0, '#ffb44a');
    helmetGrad.addColorStop(0.5, '#f59e0b');
    helmetGrad.addColorStop(1, '#9a3412');
    ctx.fillStyle = helmetGrad;
    ctx.beginPath();
    ctx.arc(0, -51, 10.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(-11, -52, 23, 3.5, 1.5);
    ctx.fill();
    ctx.fillStyle = '#ffdc91';
    ctx.beginPath();
    ctx.roundRect(-7, -59, 14, 3, 1);
    ctx.fill();

    // Headlamp & Volumetric Beam
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(7, -57, 5, 5, 1);
    ctx.fill();
    ctx.fillStyle = this.flashlightOn ? '#fef08a' : '#475569';
    ctx.beginPath();
    ctx.arc(12, -54.5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (this.flashlightOn) {
      const beamGrad = ctx.createLinearGradient(12, -54, 190, -54);
      beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
      beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(12, -56);
      ctx.lineTo(190, -95);
      ctx.lineTo(190, -15);
      ctx.lineTo(12, -53);
      ctx.closePath();
      ctx.fill();
    }

    // Front Arm (extends forward when interacting)
    ctx.save();
    ctx.translate(2, -36);
    if (this.interactingTimer > 0) {
      ctx.rotate((-75 * Math.PI) / 180);
    } else {
      ctx.rotate((armSwing * Math.PI) / 180);
    }
    ctx.fillStyle = '#2a5687';
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#f58220';
    ctx.beginPath();
    ctx.arc(0, 18, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
