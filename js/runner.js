// COBALT AUTOCLAVE MECHANIC — 3-Lane 2D Endless Runner (Subway Surfers Style)
const ZONES = [
  { id: 1, name: 'LEVEL 1 • ENTRY SHAFT', accent: '#38bdf8', glow: '#f59e0b', baseSpeed: 0.27, goalCoins: 30, exitName: 'Entry Shaft Exit' },
  { id: 2, name: 'LEVEL 2 • CRYSTAL TUNNEL', accent: '#60a5fa', glow: '#38bdf8', baseSpeed: 0.31, goalCoins: 50, exitName: 'Crystal Tunnel Exit' },
  { id: 3, name: 'LEVEL 3 • ORE PROCESSING', accent: '#f59e0b', glow: '#38bdf8', baseSpeed: 0.35, goalCoins: 70, exitName: 'Ore Processing Exit' },
  { id: 4, name: 'LEVEL 4 • AUTOCLAVE BAY', accent: '#fb923c', glow: '#f59e0b', baseSpeed: 0.39, goalCoins: 90, exitName: 'Autoclave Bay Exit' },
  { id: 5, name: 'LEVEL 5 • DEEP CORE', accent: '#38bdf8', glow: '#10b981', baseSpeed: 0.43, goalCoins: 120, exitName: 'Deep Core Exit' }
];

const COLLECTIBLE_TYPES = [
  { kind: 'cyan_crystal', label: 'Cyan Crystal', points: 10, color: '#00f0ff', shape: 'diamond', hint: 'CYAN CRYSTAL AHEAD – COLLECT!' },
  { kind: 'purple_crystal', label: 'Purple Energy', points: 20, color: '#a855f7', shape: 'hex', hint: 'BONUS ENERGY – DON\'T MISS!' },
  { kind: 'green_block', label: 'Green Bonus Block', points: 30, color: '#84cc16', shape: 'square', hint: 'BONUS ENERGY – DON\'T MISS!' },
  { kind: 'gold_coin', label: 'Golden Coin', points: 50, color: '#fbbf24', shape: 'circle', hint: 'GOLDEN COIN AHEAD – GRAB IT!' }
];

const OBSTACLE_TYPES = [
  { type: 'laser', req: 'jump', color: '#ff3b5c', label: 'LASER', hint: 'RED HAZARD AHEAD – JUMP NOW!' },
  { type: 'machine', req: 'lane', color: '#fb923c', label: 'MACHINE', hint: 'MOVING MACHINE – SWITCH LANE!' },
  { type: 'container', req: 'lane', color: '#475569', label: 'CONTAINER', hint: 'CONTAINER AHEAD – AVOID!' },
  { type: 'electric', req: 'slide', color: '#e879f9', label: 'ELECTRIC', hint: 'ELECTRIC BARRIER – SLIDE NOW!' }
];

class CobaltRunner {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.W = this.canvas.width;
    this.H = this.canvas.height;

    this.state = 'menu'; // menu, playing, paused, gameover
    this.isRunning = false; // Player stands still until FORWARD is pressed!
    this.zoneIdx = 0;

    // Player state
    this.lane = 1; // 0=LEFT, 1=MIDDLE, 2=RIGHT
    this.visualLane = 1;
    this.jumpY = 0;
    this.jumpVy = 0;
    this.isJumping = false;
    this.slideTimer = 0;
    this.lives = 3;
    this.invulnTimer = 0;
    this.runCycle = 0;

    // Stats
    this.distance = 0;
    this.score = 0;
    this.coins = 0;
    this.speed = ZONES[0].baseSpeed;
    this.bestScore = Number(localStorage.getItem('cobalt_runner_best') || 0);

    // Entities
    this.obstacles = [];
    this.coinItems = [];
    this.particles = [];
    this.spawnTimer = 0;
    this.coinTimer = 0;
    this.roadScroll = 0;
    this.time = 0;
    this.lastTs = 0;
    this.shake = 0;

    this.bindUI();
    this.bindInput();
    this.buildLevelGrid();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindUI() {
    this.screenStart = document.getElementById('screen-start');
    this.screenLevels = document.getElementById('screen-levels');
    this.screenHowto = document.getElementById('screen-howto');
    this.screenPause = document.getElementById('screen-pause');
    this.screenComplete = document.getElementById('screen-complete');
    this.screenGameover = document.getElementById('screen-gameover');
    this.hudStats = document.getElementById('hud-stats');
    this.hudActions = document.getElementById('hud-actions');
    this.missionWrap = document.getElementById('mission-bar-wrap');
    this.hintEl = document.getElementById('hint-panel');
    this.controlsEl = document.getElementById('runner-controls');
    this.fwdBtn = document.getElementById('ctrl-forward');
    this.wrapperEl = document.getElementById('game-wrapper');

    document.getElementById('btn-start-running').addEventListener('click', () => {
      window.soundManager.init();
      this.startZone(this.zoneIdx);
    });
    document.getElementById('btn-open-levels').addEventListener('click', () => this.showOverlay(this.screenLevels));
    document.getElementById('btn-open-howto').addEventListener('click', () => this.showOverlay(this.screenHowto));
    document.getElementById('btn-levels-back').addEventListener('click', () => this.goHome());
    document.getElementById('btn-howto-back').addEventListener('click', () => this.goHome());

    document.getElementById('nav-home').addEventListener('click', () => this.goHome());
    document.getElementById('nav-howto').addEventListener('click', () => {
      if (this.state === 'playing') this.state = 'paused';
      this.showOverlay(this.screenHowto);
    });
    document.getElementById('nav-levels').addEventListener('click', () => {
      if (this.state === 'playing') this.state = 'paused';
      this.showOverlay(this.screenLevels);
    });

    document.getElementById('btn-pause').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-restart').addEventListener('click', () => this.startZone(this.zoneIdx));
    document.getElementById('btn-restart-hud').addEventListener('click', () => this.startZone(this.zoneIdx));
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.startZone(this.zoneIdx));
    document.getElementById('btn-pause-home').addEventListener('click', () => this.goHome());
    document.getElementById('btn-go-home').addEventListener('click', () => this.goHome());
    document.getElementById('btn-comp-home').addEventListener('click', () => this.goHome());
    document.getElementById('btn-next-level').addEventListener('click', () => {
      const next = (this.zoneIdx + 1) % ZONES.length;
      this.startZone(next);
    });

    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const m = window.soundManager.toggleMute();
      e.target.textContent = m ? '🔇' : '🔊';
    });

    // Five On-Screen Functional Controls
    this.fwdBtn.addEventListener('click', () => {
      window.soundManager.init();
      this.startForward();
    });
    document.getElementById('ctrl-left').addEventListener('click', () => this.moveLeft());
    document.getElementById('ctrl-right').addEventListener('click', () => this.moveRight());
    document.getElementById('ctrl-jump').addEventListener('click', () => this.jump());
    document.getElementById('ctrl-slide').addEventListener('click', () => this.slide());
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.state === 'playing' || this.state === 'paused') this.togglePause();
        return;
      }
      if (this.state !== 'playing') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.moveLeft();
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.moveRight();
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        e.preventDefault();
        if (!this.isRunning) {
          this.startForward();
        } else {
          this.jump();
        }
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        this.slide();
      }
    });
  }

  buildLevelGrid() {
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    ZONES.forEach((z, idx) => {
      const btn = document.createElement('button');
      btn.className = 'level-card';
      btn.innerHTML = `<span><strong>${z.name}</strong></span><span style="color:${z.accent};font-weight:700;">PLAY</span>`;
      btn.addEventListener('click', () => {
        window.soundManager.init();
        this.startZone(idx);
      });
      grid.appendChild(btn);
    });
  }

  hideAllOverlays() {
    [this.screenStart, this.screenLevels, this.screenHowto, this.screenPause, this.screenComplete, this.screenGameover]
      .forEach((el) => el.classList.add('hidden'));
  }

  showOverlay(el) {
    this.hideAllOverlays();
    el.classList.remove('hidden');
  }

  goHome() {
    this.state = 'menu';
    this.isRunning = false;
    this.hudStats.classList.add('hidden');
    this.hudActions.classList.add('hidden');
    this.missionWrap.classList.add('hidden');
    this.hintEl.classList.add('hidden');
    this.controlsEl.classList.add('hidden');
    this.showOverlay(this.screenStart);
  }

  startZone(idx) {
    this.zoneIdx = idx;
    const z = ZONES[idx];
    document.getElementById('nav-current-level').textContent = z.name;

    this.lane = 1;
    this.visualLane = 1;
    this.jumpY = 0;
    this.jumpVy = 0;
    this.isJumping = false;
    this.slideTimer = 0;
    this.lives = 3;
    this.invulnTimer = 0;
    this.isRunning = false; // Player stands still until FORWARD is pressed!

    this.distance = 0;
    this.score = 0;
    this.coins = 0;
    this.speed = z.baseSpeed;
    this.obstacles = [];
    this.coinItems = [];
    this.particles = [];
    this.spawnTimer = 0.8;
    this.coinTimer = 0.4;

    this.exitGate = null;
    this.state = 'playing';
    this.hideAllOverlays();
    this.hudStats.classList.remove('hidden');
    this.hudActions.classList.remove('hidden');
    this.missionWrap.classList.remove('hidden');
    this.controlsEl.classList.remove('hidden');
    this.fwdBtn.classList.remove('hidden');
    this.showHint('PRESS FORWARD TO START!');
    this.updateHUD();
  }

  startForward() {
    if (this.state !== 'playing') return;
    if (!this.isRunning) {
      this.isRunning = true;
      this.fwdBtn.classList.add('hidden');
      window.soundManager.playInteract();
    }
  }

  moveLeft() {
    if (this.state !== 'playing') return;
    if (this.lane > 0) this.lane -= 1;
  }

  moveRight() {
    if (this.state !== 'playing') return;
    if (this.lane < 2) this.lane += 1;
  }

  jump() {
    if (this.state !== 'playing' || !this.isRunning || this.isJumping) return;
    this.isJumping = true;
    this.slideTimer = 0;
    this.jumpVy = 620;
    window.soundManager.playJump();
  }

  slide() {
    if (this.state !== 'playing' || !this.isRunning) return;
    if (this.isJumping) {
      this.jumpVy = -700; // fast fall
    }
    this.slideTimer = 0.65;
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.showOverlay(this.screenPause);
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.hideAllOverlays();
    }
  }

  showHint(text, color = '#ec4899') {
    if (!this.hintEl) return;
    this.hintEl.textContent = text;
    this.hintEl.style.borderColor = color;
    this.hintEl.classList.remove('hidden');
    clearTimeout(this.hintTimeout);
    this.hintTimeout = setTimeout(() => {
      this.hintEl.classList.add('hidden');
    }, 1500);
  }

  updateHUD() {
    const z = ZONES[this.zoneIdx];
    const remaining = Math.max(0, z.goalCoins - this.coins);
    const pct = Math.min(100, Math.round((this.coins / z.goalCoins) * 100));

    document.getElementById('hud-dist').textContent = `${Math.floor(this.distance)}m`;
    document.getElementById('hud-score').textContent = `${Math.floor(this.score)}`;
    document.getElementById('hud-coins').textContent = `${this.coins}/${z.goalCoins}`;
    document.getElementById('hud-remaining').textContent = `${remaining}`;

    document.getElementById('mission-text').textContent = remaining > 0 ? `GOAL: ${z.goalCoins} COINS` : `REACH ${z.exitName.toUpperCase()}!`;
    document.getElementById('mission-pct').textContent = `${pct}%`;
    document.getElementById('mission-bar-fill').style.width = `${pct}%`;

    const hearts = document.querySelectorAll('#hud-lives .heart');
    hearts.forEach((h, i) => {
      h.classList.toggle('full', i < this.lives);
      h.classList.toggle('empty', i >= this.lives);
    });
  }

  spawnObstaclePattern() {
    // Always leave at least 1 lane completely open (fairness!)
    const pattern = Math.random();
    const pick = () => OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];

    if (pattern < 0.55) {
      const lane = Math.floor(Math.random() * 3);
      const def = pick();
      this.obstacles.push({ lane, z: 1.0, ...def, hit: false });
    } else {
      const openLane = Math.floor(Math.random() * 3);
      for (let l = 0; l < 3; l++) {
        if (l !== openLane) {
          const def = pick();
          this.obstacles.push({ lane: l, z: 1.0, ...def, hit: false });
        }
      }
    }
  }

  spawnCoinTrail() {
    const startLane = Math.floor(Math.random() * 3);
    const curved = Math.random() < 0.45;
    const targetLane = curved ? (startLane + 1) % 3 : startLane;
    const count = 6;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const lane = curved ? startLane + (targetLane - startLane) * t : startLane;
      const r = Math.random();
      const def = r < 0.45 ? COLLECTIBLE_TYPES[0] : r < 0.72 ? COLLECTIBLE_TYPES[1] : r < 0.9 ? COLLECTIBLE_TYPES[2] : COLLECTIBLE_TYPES[3];
      this.coinItems.push({
        lane,
        z: 1.0 + i * 0.065,
        collected: false,
        hinted: false,
        ...def
      });
    }
  }

  spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 140;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.4 + Math.random() * 0.25,
        color
      });
    }
  }

  project(lane, z) {
    // z=0 is near player (bottom), z=1 is far vanishing point (horizon)
    const horizonY = 170;
    const playerY = 585;
    const depth = Math.pow(1 - z, 1.35);
    const y = horizonY + (playerY - horizonY) * depth;
    const roadHalfW = 48 + (420 - 48) * depth;
    const laneOffset = (lane - 1) * (roadHalfW * 0.66);
    const x = this.W / 2 + laneOffset;
    const scale = 0.2 + 0.8 * depth;
    return { x, y, scale, roadHalfW };
  }

  update(dt) {
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 12);

    // Smooth lane switching
    this.visualLane += (this.lane - this.visualLane) * Math.min(1, dt * 14);

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.slideTimer > 0) this.slideTimer -= dt;

    if (this.isJumping) {
      this.jumpY += this.jumpVy * dt;
      this.jumpVy -= 1850 * dt;
      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.isJumping = false;
        this.jumpVy = 0;
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (!this.isRunning) return;

    // Continuous forward running (slower, smoother, gradual ramp)
    this.runCycle += dt * (8 + this.speed * 10);
    this.roadScroll = (this.roadScroll + this.speed * dt * 2.0) % 1;
    this.distance += this.speed * dt * 32;
    this.score += this.speed * dt * 16;
    this.speed = Math.min(0.68, ZONES[this.zoneIdx].baseSpeed + this.distance * 0.00014);

    // Spawn obstacles with generous spacing & fair reaction time
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnObstaclePattern();
      this.spawnTimer = Math.max(1.35, 2.35 - this.speed * 0.9);
    }

    this.coinTimer -= dt;
    if (this.coinTimer <= 0) {
      this.spawnCoinTrail();
      this.coinTimer = 2.1;
    }

    // Move & collide obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.z -= this.speed * dt;
      if (o.z < -0.15) {
        this.obstacles.splice(i, 1);
        continue;
      }

      if (!o.hit && o.z >= -0.04 && o.z <= 0.06 && Math.abs(this.visualLane - o.lane) < 0.42) {
        let dodged = false;
        if (o.req === 'jump' && this.jumpY > 55) dodged = true;
        if (o.req === 'slide' && this.slideTimer > 0) dodged = true;

        if (!dodged && this.invulnTimer <= 0) {
          o.hit = true;
          this.lives -= 1;
          this.invulnTimer = 1.4;
          this.shake = 6;
          window.soundManager.playHurt();
          this.wrapperEl.classList.remove('damage-flash');
          void this.wrapperEl.offsetWidth;
          this.wrapperEl.classList.add('damage-flash');

          if (this.lives <= 0) {
            this.triggerGameOver();
          }
        }
      }
    }

    // Move & collect coins
    for (let i = this.coinItems.length - 1; i >= 0; i--) {
      const c = this.coinItems[i];
      c.z -= this.speed * dt;
      if (c.z < -0.1 || c.collected) {
        this.coinItems.splice(i, 1);
        continue;
      }
      if (c.z >= -0.04 && c.z <= 0.07 && Math.abs(this.visualLane - c.lane) < 0.5) {
        c.collected = true;
        this.coins += 1;
        this.score += c.points || 10;
        const p = this.project(c.lane, 0);
        this.spawnBurst(p.x, p.y - 40, c.color || '#00f0ff', 10);
        window.soundManager.playCollect();
      }
      if (c.z > 0.4 && c.z < 0.56 && !c.hinted && c.kind === 'gold_coin') {
        c.hinted = true;
        this.showHint(c.hint, '#fbbf24');
      }
    }

    // Spawn Exit Gate once coin goal is reached!
    const zGoal = ZONES[this.zoneIdx].goalCoins;
    if (!this.exitGate && this.coins >= zGoal) {
      this.exitGate = { z: 1.0 };
      this.showHint('EXIT GATE AHEAD!', '#84cc16');
    }

    if (this.exitGate) {
      this.exitGate.z -= this.speed * dt;
      if (this.exitGate.z <= 0.02) {
        this.triggerLevelComplete();
        return;
      }
    }

    // Smart real-time hint for nearest upcoming obstacle in player's lane
    for (const o of this.obstacles) {
      if (o.z > 0.35 && o.z < 0.58 && !o.hinted && o.lane === this.lane) {
        o.hinted = true;
        if (o.req === 'jump') this.showHint('JUMP NOW!', '#a855f7');
        else if (o.req === 'slide') this.showHint('SLIDE UNDER!', '#00f0ff');
        else this.showHint(this.lane === 0 ? 'MOVE RIGHT!' : this.lane === 2 ? 'MOVE LEFT!' : 'SWITCH LANE!', '#fb923c');
        break;
      }
    }

    this.updateHUD();
  }

  triggerLevelComplete() {
    this.state = 'complete';
    this.isRunning = false;
    window.soundManager.playLevelComplete();
    document.getElementById('complete-title').textContent = `${ZONES[this.zoneIdx].name} CLEARED!`;
    document.getElementById('comp-coins').textContent = `${this.coins}`;
    document.getElementById('comp-dist').textContent = `${Math.floor(this.distance)}m`;
    document.getElementById('comp-score').textContent = `${Math.floor(this.score)}`;
    this.showOverlay(this.screenComplete);
  }

  triggerGameOver() {
    this.state = 'gameover';
    this.isRunning = false;
    const finalScore = Math.floor(this.score);
    if (finalScore > this.bestScore) {
      this.bestScore = finalScore;
      localStorage.setItem('cobalt_runner_best', String(this.bestScore));
    }
    document.getElementById('go-dist').textContent = `${Math.floor(this.distance)}m`;
    document.getElementById('go-score').textContent = `${finalScore}`;
    document.getElementById('go-coins').textContent = `${this.coins}`;
    document.getElementById('go-best').textContent = `${this.bestScore}`;
    this.showOverlay(this.screenGameover);
  }

  render() {
    const ctx = this.ctx;
    const z = ZONES[this.zoneIdx];

    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 2, (Math.random() - 0.5) * this.shake * 2);
    }

    // Realistic underground rocky cobalt mine background
    const bg = ctx.createLinearGradient(0, 0, 0, this.H);
    bg.addColorStop(0, '#0a0f18');
    bg.addColorStop(0.35, '#171d28');
    bg.addColorStop(1, '#101622');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.W, this.H);

    // Subtle warm ceiling light glow at tunnel vanishing point
    const portal = ctx.createRadialGradient(this.W / 2, 170, 12, this.W / 2, 170, 290);
    portal.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
    portal.addColorStop(0.45, 'rgba(56, 189, 248, 0.16)');
    portal.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = portal;
    ctx.fillRect(0, 0, this.W, 430);

    // Detailed side-wall mining environment (steel arches, warm lamps, pipelines, cobalt ore)
    for (let i = 0; i < 6; i++) {
      const sz = (i / 6 + this.roadScroll * 0.16) % 1;
      const pL = this.project(0, sz);
      const pR = this.project(2, sz);
      const sc = pL.scale;
      const lx = pL.x - 165 * sc;
      const rx = pR.x + 165 * sc;
      const tankW = 48 * sc;
      const tankH = 115 * sc;

      // Steel support arch beam overhead
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = Math.max(2, 10 * sc);
      ctx.beginPath();
      ctx.moveTo(lx + tankW * 0.5, pL.y);
      ctx.lineTo(lx + tankW * 0.5, pL.y - 230 * sc);
      ctx.lineTo(rx - tankW * 0.5, pR.y - 230 * sc);
      ctx.lineTo(rx - tankW * 0.5, pR.y);
      ctx.stroke();

      // Warm yellow industrial ceiling lamp
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(this.W / 2, pL.y - 226 * sc, 5 * sc, 0, Math.PI * 2);
      ctx.fill();

      // Left industrial storage tank / pipe housing
      ctx.fillStyle = '#242c38';
      ctx.fillRect(lx - tankW / 2, pL.y - tankH, tankW, tankH);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(245, 158, 11, 0.35)';
      ctx.fillRect(lx - tankW / 3, pL.y - tankH * 0.78, tankW * 0.66, tankH * 0.65);

      // Right natural blue cobalt crystal cluster in stone
      ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#1d4ed8';
      ctx.beginPath();
      ctx.moveTo(rx - 18 * sc, pR.y);
      ctx.lineTo(rx, pR.y - 78 * sc);
      ctx.lineTo(rx + 18 * sc, pR.y);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing Exit Gate when spawned
    if (this.exitGate && this.exitGate.z <= 1 && this.exitGate.z >= -0.05) {
      const pg = this.project(1, this.exitGate.z);
      const gw = pg.roadHalfW * 2.05;
      const gh = 220 * pg.scale;
      ctx.save();
      ctx.strokeStyle = '#84cc16';
      ctx.lineWidth = 8 * pg.scale;
      ctx.strokeRect(this.W / 2 - gw / 2, pg.y - gh, gw, gh);
      ctx.fillStyle = 'rgba(132, 204, 22, 0.25)';
      ctx.fillRect(this.W / 2 - gw / 2, pg.y - gh, gw, gh);
      ctx.fillStyle = '#fff';
      ctx.font = `900 ${Math.round(24 * pg.scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('EXIT GATE', this.W / 2, pg.y - gh / 2);
      ctx.restore();
    }

    // Three-lane industrial mine pathway
    ctx.fillStyle = '#1e2530';
    ctx.beginPath();
    ctx.moveTo(this.W / 2 - 48, 170);
    ctx.lineTo(this.W / 2 + 48, 170);
    ctx.lineTo(this.W / 2 + 420, 620);
    ctx.lineTo(this.W / 2 - 420, 620);
    ctx.closePath();
    ctx.fill();

    // Steel side safety rails
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.W / 2 - 48, 170);
    ctx.lineTo(this.W / 2 - 420, 620);
    ctx.moveTo(this.W / 2 + 48, 170);
    ctx.lineTo(this.W / 2 + 420, 620);
    ctx.stroke();

    // Lane dividers (metal safety markings)
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.lineWidth = 2.5;
    [-0.33, 0.33].forEach((frac) => {
      ctx.beginPath();
      ctx.moveTo(this.W / 2 + 48 * frac, 170);
      ctx.lineTo(this.W / 2 + 420 * frac, 620);
      ctx.stroke();
    });

    // Moving cross ties for speed illusion
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const tz = (i / 10 + this.roadScroll * 0.1) % 1;
      const p = this.project(1, tz);
      ctx.beginPath();
      ctx.moveTo(this.W / 2 - p.roadHalfW, p.y);
      ctx.lineTo(this.W / 2 + p.roadHalfW, p.y);
      ctx.stroke();
    }

    // Draw Collectibles with distinct shapes & glowing outlines (far to near)
    const sortedCoins = [...this.coinItems].sort((a, b) => b.z - a.z);
    for (const c of sortedCoins) {
      if (c.z > 1 || c.z < -0.08) continue;
      const p = this.project(c.lane, c.z);
      const r = 14 * p.scale;
      const cy = p.y - 32 * p.scale + Math.sin(this.time * 6 + c.z * 12) * 5 * p.scale;
      const col = c.color || '#00f0ff';

      ctx.save();
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(p.x, cy, r * 1.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = col;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 * p.scale;

      if (c.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(p.x, cy - r);
        ctx.lineTo(p.x + r * 0.85, cy);
        ctx.lineTo(p.x, cy + r);
        ctx.lineTo(p.x - r * 0.85, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (c.shape === 'square') {
        ctx.beginPath();
        ctx.roundRect(p.x - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7, 4 * p.scale);
        ctx.fill();
        ctx.stroke();
      } else if (c.shape === 'hex') {
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const ang = (s * Math.PI) / 3;
          const hx = p.x + Math.cos(ang) * r;
          const hy = cy + Math.sin(ang) * r;
          if (s === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw Hazards with warning symbols (far to near)
    const sortedObs = [...this.obstacles].sort((a, b) => b.z - a.z);
    for (const o of sortedObs) {
      if (o.z > 1 || o.z < -0.1) continue;
      const p = this.project(o.lane, o.z);
      const w = 96 * p.scale;
      const h = (o.req === 'jump' ? 42 : o.req === 'slide' ? 50 : 92) * p.scale;
      const yTop = o.req === 'slide' ? p.y - 110 * p.scale : p.y - h;
      const flash = o.type === 'electric' && Math.floor(this.time * 12) % 2 === 0;

      ctx.fillStyle = flash ? '#f0abfc' : o.color;
      ctx.beginPath();
      ctx.roundRect(p.x - w / 2, yTop, w, h, 8 * p.scale);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2 * p.scale;
      ctx.stroke();

      if (p.scale > 0.4) {
        ctx.fillStyle = '#040914';
        ctx.font = `bold ${Math.round(13 * p.scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(`⚠ ${o.label}`, p.x, yTop + h / 2 + 4 * p.scale);
      }
    }

    // Draw Player Character
    this.drawPlayer(ctx);

    // Draw Particles
    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawPlayer(ctx) {
    const p = this.project(this.visualLane, 0);
    const px = p.x;
    const isSliding = this.slideTimer > 0;
    const py = p.y - this.jumpY;

    ctx.save();
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(px, p.y + 4, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(px, py);
    const bob = this.isRunning && !this.isJumping && !isSliding ? Math.abs(Math.sin(this.runCycle)) * -8 : 0;
    ctx.translate(0, bob);

    if (isSliding) {
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.roundRect(-26, -34, 52, 30, 10);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(0, -40, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Legs
      const leg = this.isRunning ? Math.sin(this.runCycle) * 14 : 0;
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(-14, -26 + leg * 0.4, 11, 26);
      ctx.fillRect(3, -26 - leg * 0.4, 11, 26);

      // Torso (Mining Engineer Suit)
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.roundRect(-18, -66, 36, 44, 8);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(-16, -54, 32, 8);
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(-8, -42, 16, 12);

      // Helmet
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(0, -78, 17, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.roundRect(-10, -76, 20, 8, 4);
      ctx.fill();
    }

    ctx.restore();
  }

  loop(ts) {
    const dt = Math.min(0.033, (ts - this.lastTs) / 1000 || 0.016);
    this.lastTs = ts;

    if (this.state === 'playing') {
      this.update(dt);
    }
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.cobaltRunner = new CobaltRunner();
});
