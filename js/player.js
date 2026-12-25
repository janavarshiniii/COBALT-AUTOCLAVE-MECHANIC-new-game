class Player {
  constructor(level) {
    this.x = level.spawn.x;
    this.y = level.spawn.y;
    this.w = 34;
    this.h = 54;
    this.vx = 0;
    this.vy = 0;
    this.speed = 260;
    this.jumpPower = 610;
    this.onGround = false;
    this.facing = 1;
    this.coyote = 0;
  }

  update(dt, keys, platforms) {
    const left = keys.ArrowLeft || keys.KeyA;
    const right = keys.ArrowRight || keys.KeyD;
    const jump = keys.ArrowUp || keys.KeyW || keys.Space;

    if (left) {
      this.vx = -this.speed;
      this.facing = -1;
    } else if (right) {
      this.vx = this.speed;
      this.facing = 1;
    } else {
      this.vx *= Math.pow(0.001, dt);
    }

    if (this.onGround) this.coyote = 0.11;
    else this.coyote -= dt;

    if (jump && this.coyote > 0) {
      this.vy = -this.jumpPower;
      this.onGround = false;
      this.coyote = 0;
    }

    this.vy += 1550 * dt;
    this.vy = Math.min(this.vy, 850);
    this.x += this.vx * dt;
    this.resolvePlatforms(platforms, "x");
    this.y += this.vy * dt;
    this.onGround = false;
    this.resolvePlatforms(platforms, "y");

    this.x = Math.max(0, Math.min(1280 - this.w, this.x));
  }

  resolvePlatforms(platforms, axis) {
    for (const p of platforms) {
      if (this.x < p[0] + p[2] && this.x + this.w > p[0] &&
          this.y < p[1] + p[3] && this.y + this.h > p[1]) {
        if (axis === "x") {
          if (this.vx > 0) this.x = p[0] - this.w;
          if (this.vx < 0) this.x = p[0] + p[2];
          this.vx = 0;
        } else {
          if (this.vy > 0) {
            this.y = p[1] - this.h;
            this.vy = 0;
            this.onGround = true;
          } else if (this.vy < 0) {
            this.y = p[1] + p[3];
            this.vy = 0;
          }
        }
      }
    }
  }
}

