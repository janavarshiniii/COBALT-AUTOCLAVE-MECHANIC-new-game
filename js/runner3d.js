// COBALT AUTOCLAVE MECHANIC — True 3D (Three.js) Three-Lane Endless Runner
const ZONES = [
  { id: 1, name: 'LEVEL 1 • COBALT MINE', accent: 0x38bdf8, baseSpeed: 10.5, goalCoins: 30, exitName: 'Cobalt Mine Exit' },
  { id: 2, name: 'LEVEL 2 • CRYSTAL TUNNEL', accent: 0x60a5fa, baseSpeed: 12.0, goalCoins: 50, exitName: 'Crystal Tunnel Exit' },
  { id: 3, name: 'LEVEL 3 • INDUSTRIAL PROCESSING ZONE', accent: 0xf59e0b, baseSpeed: 13.5, goalCoins: 70, exitName: 'Processing Zone Exit' },
  { id: 4, name: 'LEVEL 4 • DEEP ENERGY FACTORY', accent: 0xfb923c, baseSpeed: 15.0, goalCoins: 90, exitName: 'Energy Factory Exit' },
  { id: 5, name: 'LEVEL 5 • UNDERGROUND CORE', accent: 0x10b981, baseSpeed: 16.5, goalCoins: 120, exitName: 'Underground Core Exit' }
];

const POWERUP_TYPES = [
  { id: 'magnet', label: 'COIN MAGNET', color: 0x38bdf8, duration: 8 },
  { id: 'superjump', label: 'SUPER JUMP', color: 0xa855f7, duration: 8 },
  { id: 'speed', label: 'SPEED BOOST', color: 0xf59e0b, duration: 6 },
  { id: 'shield', label: 'PROTECTIVE SHIELD', color: 0x10b981, duration: 10 },
  { id: 'double', label: 'DOUBLE COINS (2x)', color: 0xfbbf24, duration: 8 }
];

const LANE_X = [-3.0, 0, 3.0];

class CobaltRunner3D {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.state = 'menu';
    this.isRunning = false;
    this.zoneIdx = 0;

    // Player state
    this.lane = 1;
    this.visualX = 0;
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

    // 3D collections
    this.obstacles = [];
    this.collectibles = [];
    this.powerups = [];
    this.activePowerup = null; // { id, label, timer }
    this.powerupTimer = 6.5;
    this.arches = [];
    this.exitGateMesh = null;
    this.spawnTimer = 1.2;
    this.coinTimer = 0.8;
    this.lastTs = 0;

    this.initThree();
    this.bindUI();
    this.bindInput();
    this.buildLevelGrid();
    requestAnimationFrame((t) => this.loop(t));
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1019);
    this.scene.fog = new THREE.FogExp2(0x0b1019, 0.018);

    this.camera = new THREE.PerspectiveCamera(58, 1280 / 720, 0.1, 140);
    this.camera.position.set(0, 4.4, 8.2);
    this.camera.lookAt(0, 1.4, -10);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(1280, 720, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const hemi = new THREE.HemisphereLight(0x94a3b8, 0x0f172a, 0.85);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xfde68a, 1.15);
    dir.position.set(6, 14, 10);
    dir.castShadow = true;
    this.scene.add(dir);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rim.position.set(-8, 6, -12);
    this.scene.add(rim);

    // Industrial 3-lane mine floor
    const floorGeo = new THREE.PlaneGeometry(13, 180);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.78, metalness: 0.3 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -70;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Lane safety lines
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x78350f, emissiveIntensity: 0.4 });
    [-4.6, -1.5, 1.5, 4.6].forEach((lx) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 180), lineMat);
      l.position.set(lx, 0.02, -70);
      this.scene.add(l);
    });

    // Build repeating steel support arches, warm ceiling lamps, side tanks & cobalt crystals
    for (let i = 0; i < 12; i++) {
      const g = this.createMineArch(i);
      g.position.z = -i * 12;
      this.scene.add(g);
      this.arches.push(g);
    }

    // Build 3D articulated Mining Engineer
    this.player = this.createPlayerModel();
    this.scene.add(this.player.group);
  }

  createMineArch(idx) {
    const group = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });

    // Left & right steel pillars + top girder
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.5, 0.6), steelMat);
    leftPillar.position.set(-6.0, 3.75, 0);
    group.add(leftPillar);

    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.5, 0.6), steelMat);
    rightPillar.position.set(6.0, 3.75, 0);
    group.add(rightPillar);

    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.6, 0.6), steelMat);
    topBeam.position.set(0, 7.3, 0);
    group.add(topBeam);

    // Warm yellow ceiling lamp
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.16, 0.4),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    lamp.position.set(0, 6.95, 0);
    group.add(lamp);

    if (idx % 2 === 0) {
      const pt = new THREE.PointLight(0xfde68a, 1.4, 18);
      pt.position.set(0, 6.4, 0);
      group.add(pt);
    }

    // Side coolant tank (left)
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 2.8, 12),
      new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0x2563eb : 0x475569, metalness: 0.6, roughness: 0.35 })
    );
    tank.position.set(-7.3, 1.4, 0);
    group.add(tank);

    // Side cobalt crystal formation (right)
    const crys = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2 })
    );
    crys.position.set(7.2, 1.1, 0);
    crys.rotation.z = 0.2;
    group.add(crys);

    return group;
  }

  createPlayerModel() {
    const group = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6, metalness: 0.2 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf58220, roughness: 0.4, metalness: 0.3 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.55), suitMat);
    torso.position.y = 1.45;
    torso.castShadow = true;
    group.add(torso);

    // High-vis vest stripe
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.24, 0.58), orangeMat);
    vest.position.y = 1.55;
    group.add(vest);

    // Mining backpack
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.3), darkMat);
    pack.position.set(0, 1.5, 0.4);
    group.add(pack);

    // Head & Helmet
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), new THREE.MeshStandardMaterial({ color: 0xe2b89b }));
    head.position.y = 2.28;
    group.add(head);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), orangeMat);
    helmet.position.y = 2.34;
    group.add(helmet);

    const headlamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.14), visorMat);
    headlamp.position.set(0, 2.48, -0.34);
    group.add(headlamp);

    // Arms
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.24), suitMat);
    armL.position.set(-0.6, 1.45, 0);
    group.add(armL);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.24), suitMat);
    armR.position.set(0.6, 1.45, 0);
    group.add(armR);

    // Legs
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.88, 0.3), darkMat);
    legL.position.set(-0.24, 0.44, 0);
    group.add(legL);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.88, 0.3), darkMat);
    legR.position.set(0.24, 0.44, 0);
    group.add(legR);

    return { group, armL, armR, legL, legR };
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
    document.getElementById('btn-next-level').addEventListener('click', () => this.startZone((this.zoneIdx + 1) % ZONES.length));
    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const m = window.soundManager.toggleMute();
      e.target.textContent = m ? '🔇' : '🔊';
    });

    this.fwdBtn.addEventListener('click', () => { window.soundManager.init(); this.startForward(); });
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
        if (!this.isRunning) this.startForward();
        else this.jump();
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
      btn.innerHTML = `<span><strong>${z.name}</strong></span><span style="color:#38bdf8;font-weight:700;">PLAY</span>`;
      btn.addEventListener('click', () => { window.soundManager.init(); this.startZone(idx); });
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

  clearEntities() {
    this.obstacles.forEach((o) => this.scene.remove(o.mesh));
    this.collectibles.forEach((c) => this.scene.remove(c.mesh));
    this.powerups.forEach((p) => this.scene.remove(p.mesh));
    if (this.exitGateMesh) this.scene.remove(this.exitGateMesh);
    this.obstacles = [];
    this.collectibles = [];
    this.powerups = [];
    this.activePowerup = null;
    this.exitGateMesh = null;
  }

  startZone(idx) {
    this.zoneIdx = idx;
    const z = ZONES[idx];
    document.getElementById('nav-current-level').textContent = z.name;
    this.clearEntities();

    this.lane = 1;
    this.visualX = 0;
    this.jumpY = 0;
    this.jumpVy = 0;
    this.isJumping = false;
    this.slideTimer = 0;
    this.lives = 3;
    this.invulnTimer = 0;
    this.isRunning = false;
    this.distance = 0;
    this.score = 0;
    this.coins = 0;
    this.speed = z.baseSpeed;
    this.spawnTimer = 1.4;
    this.coinTimer = 0.6;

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
    if (this.state !== 'playing' || this.isRunning) return;
    this.isRunning = true;
    this.fwdBtn.classList.add('hidden');
    window.soundManager.playInteract();
  }

  moveLeft() { if (this.state === 'playing' && this.lane > 0) this.lane--; }
  moveRight() { if (this.state === 'playing' && this.lane < 2) this.lane++; }
  jump() {
    if (this.state !== 'playing' || !this.isRunning || this.isJumping) return;
    this.isJumping = true;
    this.slideTimer = 0;
    this.jumpVy = this.activePowerup && this.activePowerup.id === 'superjump' ? 20.5 : 14.5;
    window.soundManager.playJump();
  }
  slide() {
    if (this.state !== 'playing' || !this.isRunning) return;
    if (this.isJumping) this.jumpVy = -18;
    this.slideTimer = 0.65;
  }

  togglePause() {
    if (this.state === 'playing') { this.state = 'paused'; this.showOverlay(this.screenPause); }
    else if (this.state === 'paused') { this.state = 'playing'; this.hideAllOverlays(); }
  }

  showHint(text, color = '#38bdf8') {
    this.hintEl.textContent = text;
    this.hintEl.style.borderColor = color;
    this.hintEl.classList.remove('hidden');
    clearTimeout(this.hintTimeout);
    this.hintTimeout = setTimeout(() => this.hintEl.classList.add('hidden'), 1500);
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
    document.querySelectorAll('#hud-lives .heart').forEach((h, i) => {
      h.classList.toggle('full', i < this.lives);
      h.classList.toggle('empty', i >= this.lives);
    });
    const puEl = document.getElementById('powerup-indicator');
    if (puEl) {
      if (this.activePowerup) {
        puEl.classList.remove('hidden');
        puEl.textContent = `⚡ ${this.activePowerup.label}: ${Math.ceil(this.activePowerup.timer)}s`;
      } else {
        puEl.classList.add('hidden');
      }
    }
  }

  spawnObstacle() {
    const lane = Math.floor(Math.random() * 3);
    const r = Math.random();
    let mesh, req, hint;
    if (r < 0.25) {
      // Red Laser Barrier (Jump)
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.75, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xdc2626, emissiveIntensity: 0.7 })
      );
      mesh.position.set(LANE_X[lane], 0.4, -78);
      req = 'jump';
      hint = 'RED LASER – JUMP NOW!';
    } else if (r < 0.5) {
      // Magenta Electric Barrier (Slide)
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 1.0, 0.35),
        new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xa21caf, emissiveIntensity: 0.8 })
      );
      mesh.position.set(LANE_X[lane], 2.15, -78);
      req = 'slide';
      hint = 'ELECTRIC BARRIER – SLIDE!';
    } else if (r < 0.75) {
      // Orange Mining Truck / Machine
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 2.2, 3.0),
        new THREE.MeshStandardMaterial({ color: 0xfb923c, metalness: 0.5, roughness: 0.4 })
      );
      mesh.position.set(LANE_X[lane], 1.1, -78);
      req = 'lane';
      hint = 'MINING MACHINE – SWITCH LANE!';
    } else {
      // Dark Grey Industrial Container
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.3, 3.4),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.45 })
      );
      mesh.position.set(LANE_X[lane], 1.15, -78);
      req = 'lane';
      hint = 'CONTAINER – SWITCH LANE!';
    }
    mesh.castShadow = true;
    this.scene.add(mesh);
    this.obstacles.push({ lane, mesh, req, hint, hinted: false, hit: false });
  }

  spawnCollectibleTrail() {
    const lane = Math.floor(Math.random() * 3);
    const r = Math.random();
    let geo, color, pts;
    if (r < 0.4) {
      geo = new THREE.OctahedronGeometry(0.42);
      color = 0x00f0ff; pts = 10; // Cyan Cobalt Crystal
    } else if (r < 0.68) {
      geo = new THREE.DodecahedronGeometry(0.42);
      color = 0xa855f7; pts = 20; // Purple Energy Crystal
    } else if (r < 0.86) {
      geo = new THREE.BoxGeometry(0.62, 0.62, 0.62);
      color = 0x84cc16; pts = 30; // Green Bonus Block
    } else {
      geo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16);
      color = 0xfbbf24; pts = 50; // Golden Coin
    }
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.25 });
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(geo, mat);
      if (pts === 50) m.rotation.z = Math.PI / 2;
      m.position.set(LANE_X[lane], 1.0, -78 - i * 3.2);
      this.scene.add(m);
      this.collectibles.push({ lane, mesh: m, pts, collected: false });
    }
  }

  spawnPowerup() {
    const lane = Math.floor(Math.random() * 3);
    const def = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
    const mesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.36, 0.12, 48, 8),
      new THREE.MeshStandardMaterial({ color: def.color, emissive: def.color, emissiveIntensity: 0.75, metalness: 0.5, roughness: 0.2 })
    );
    mesh.position.set(LANE_X[lane], 1.25, -78);
    this.scene.add(mesh);
    this.powerups.push({ lane, mesh, def, collected: false });
  }

  update(dt) {
    // Smooth lane & jump physics
    this.visualX += (LANE_X[this.lane] - this.visualX) * Math.min(1, dt * 12);
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.slideTimer > 0) this.slideTimer -= dt;

    if (this.isJumping) {
      this.jumpY += this.jumpVy * dt;
      this.jumpVy -= 36 * dt;
      if (this.jumpY <= 0) { this.jumpY = 0; this.isJumping = false; this.jumpVy = 0; }
    }

    this.player.group.position.set(this.visualX, this.jumpY, 0);
    this.player.group.scale.y = this.slideTimer > 0 ? 0.52 : 1;
    this.player.group.visible = this.invulnTimer <= 0 || Math.floor(this.invulnTimer * 14) % 2 === 0;

    if (!this.isRunning) return;

    // Articulated running animation
    this.runCycle += dt * (this.speed * 0.9);
    const swing = Math.sin(this.runCycle) * 0.65;
    this.player.legL.rotation.x = swing;
    this.player.legR.rotation.x = -swing;
    this.player.armL.rotation.x = -swing * 0.8;
    this.player.armR.rotation.x = swing * 0.8;

    this.distance += this.speed * dt * 1.4;
    this.score += this.speed * dt * 0.8;
    const boostMult = this.activePowerup && this.activePowerup.id === 'speed' ? 1.45 : 1.0;
    this.speed = Math.min(24, (ZONES[this.zoneIdx].baseSpeed + this.distance * 0.008) * boostMult);

    if (this.activePowerup) {
      this.activePowerup.timer -= dt;
      if (this.activePowerup.timer <= 0) this.activePowerup = null;
    }

    // Power-up spawning & collection
    this.powerupTimer -= dt;
    if (this.powerupTimer <= 0) {
      this.spawnPowerup();
      this.powerupTimer = 11.5;
    }
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      pu.mesh.position.z += this.speed * dt;
      pu.mesh.rotation.y += dt * 3;
      const z = pu.mesh.position.z;
      if (z > 8 || pu.collected) { this.scene.remove(pu.mesh); this.powerups.splice(i, 1); continue; }
      if (z > -1.4 && z < 1.4 && Math.abs(this.visualX - LANE_X[pu.lane]) < 1.4) {
        pu.collected = true;
        this.activePowerup = { id: pu.def.id, label: pu.def.label, timer: pu.def.duration };
        this.showHint(`POWER-UP: ${pu.def.label}!`, '#fbbf24');
        window.soundManager.playInteract();
      }
    }

    // Move tunnel arches
    for (const a of this.arches) {
      a.position.z += this.speed * dt;
      if (a.position.z > 12) a.position.z -= 144;
    }

    // Spawn timers (generous spacing)
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnObstacle();
      this.spawnTimer = Math.max(1.35, 2.3 - this.speed * 0.04);
    }
    this.coinTimer -= dt;
    if (this.coinTimer <= 0) {
      this.spawnCollectibleTrail();
      this.coinTimer = 2.0;
    }

    // Move obstacles & collisions
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.mesh.position.z += this.speed * dt;
      const z = o.mesh.position.z;
      if (z > 8) { this.scene.remove(o.mesh); this.obstacles.splice(i, 1); continue; }
      if (!o.hinted && z > -36 && z < -20 && o.lane === this.lane) {
        o.hinted = true;
        this.showHint(o.hint, '#fb923c');
      }
      if (!o.hit && z > -1.2 && z < 1.2 && Math.abs(this.visualX - LANE_X[o.lane]) < 1.25) {
        const dodged = (o.req === 'jump' && this.jumpY > 1.0) || (o.req === 'slide' && this.slideTimer > 0);
        if (!dodged && this.invulnTimer <= 0) {
          o.hit = true;
          if (this.activePowerup && this.activePowerup.id === 'shield') {
            this.activePowerup = null;
            this.invulnTimer = 1.0;
            this.showHint('SHIELD ABSORBED HIT!', '#10b981');
            window.soundManager.playInteract();
          } else {
            this.lives--;
            this.invulnTimer = 1.5;
            window.soundManager.playHurt();
            this.wrapperEl.classList.remove('damage-flash');
            void this.wrapperEl.offsetWidth;
            this.wrapperEl.classList.add('damage-flash');
            if (this.lives <= 0) this.triggerGameOver();
          }
        }
      }
    }

    // Move & rotate 3D collectibles
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      c.mesh.position.z += this.speed * dt;
      c.mesh.rotation.y += dt * 3.2;
      const z = c.mesh.position.z;
      if (z > 8 || c.collected) { this.scene.remove(c.mesh); this.collectibles.splice(i, 1); continue; }
      if (this.activePowerup && this.activePowerup.id === 'magnet' && z > -16 && z < 2) {
        c.mesh.position.x += (this.visualX - c.mesh.position.x) * Math.min(1, dt * 14);
      }
      const inRange = (this.activePowerup && this.activePowerup.id === 'magnet')
        ? Math.abs(this.visualX - c.mesh.position.x) < 2.2
        : Math.abs(this.visualX - LANE_X[c.lane]) < 1.4;
      if (z > -1.4 && z < 1.4 && inRange) {
        c.collected = true;
        const mult = this.activePowerup && this.activePowerup.id === 'double' ? 2 : 1;
        this.coins += mult;
        this.score += c.pts * mult;
        window.soundManager.playCollect();
      }
    }

    // Spawn 3D Exit Gate at coin goal
    if (!this.exitGateMesh && this.coins >= ZONES[this.zoneIdx].goalCoins) {
      this.exitGateMesh = new THREE.Mesh(
        new THREE.BoxGeometry(10.5, 5.2, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7, transparent: true, opacity: 0.8 })
      );
      this.exitGateMesh.position.set(0, 2.6, -75);
      this.scene.add(this.exitGateMesh);
      this.showHint('EXIT GATE AHEAD!', '#84cc16');
    }
    if (this.exitGateMesh) {
      this.exitGateMesh.position.z += this.speed * dt;
      if (this.exitGateMesh.position.z >= 0) {
        this.triggerLevelComplete();
        return;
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

  loop(ts) {
    const dt = Math.min(0.033, (ts - this.lastTs) / 1000 || 0.016);
    this.lastTs = ts;
    if (this.state === 'playing') this.update(dt);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.cobaltRunner3D = new CobaltRunner3D();
});
