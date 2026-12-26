// Main Game Controller for COBALT AUTOCLAVE MECHANIC
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new Renderer(this.canvas);
    this.levels = createLevels();
    this.currentLevelIdx = 0;
    this.level = null;
    this.player = null;
    this.cameraX = 0;
    this.keys = {};
    this.state = 'start'; // start, playing, paused, puzzle, complete, gameover, victory
    this.levelTime = 0;
    this.lastTime = 0;
    this.nearbyMachine = null;

    // Puzzle state
    this.activePuzzleMachine = null;
    this.puzzleCursor = 0;
    this.puzzleDir = 1;

    this.loadProgress();
    this.bindUI();
    this.bindInput();
    this.populateLevelSelect();
    this.updateContinueButton();
    requestAnimationFrame((t) => this.loop(t));
  }

  loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem('cobalt_deep_core_save') || '{}');
      this.unlockedLevel = typeof saved.unlockedLevel === 'number' ? saved.unlockedLevel : 0;
      this.completedLevels = new Set(Array.isArray(saved.completedLevels) ? saved.completedLevels : []);
    } catch {
      this.unlockedLevel = 0;
      this.completedLevels = new Set();
    }
  }

  saveProgress() {
    try {
      localStorage.setItem(
        'cobalt_deep_core_save',
        JSON.stringify({
          unlockedLevel: this.unlockedLevel,
          completedLevels: Array.from(this.completedLevels)
        })
      );
    } catch {}
  }

  updateContinueButton() {
    const btn = document.getElementById('btn-continue-game');
    if (!btn) return;
    if (this.unlockedLevel > 0 || this.completedLevels.size > 0) {
      btn.classList.remove('hidden');
    } else {
      btn.classList.add('hidden');
    }
  }

  bindUI() {
    this.hudTopLeft = document.getElementById('hud-top-left');
    this.hudTopRight = document.getElementById('hud-top-right');
    this.hudControls = document.getElementById('hud-controls');
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptText = document.getElementById('prompt-action-text');
    this.promptSub = document.getElementById('prompt-sub-text');
    this.toastEl = document.getElementById('toast-banner');
    this.timerEl = document.getElementById('hud-timer');
    this.inventoryEl = document.getElementById('hud-inventory');
    this.livesEl = document.getElementById('hud-lives');
    this.wrapperEl = document.getElementById('game-wrapper');

    this.puzzleOverlay = document.getElementById('puzzle-overlay');
    this.puzzleCursorEl = document.getElementById('puzzle-cursor');
    this.puzzleStatusEl = document.getElementById('puzzle-status');

    this.screenStart = document.getElementById('screen-start');
    this.screenLevels = document.getElementById('screen-levels');
    this.screenHowto = document.getElementById('screen-howto');
    this.screenSettings = document.getElementById('screen-settings');
    this.screenPause = document.getElementById('screen-pause');
    this.screenComplete = document.getElementById('screen-complete');
    this.screenGameover = document.getElementById('screen-gameover');
    this.screenVictory = document.getElementById('screen-victory');
    this.homeCanvas = document.getElementById('homeBgCanvas');
    this.homeCtx = this.homeCanvas ? this.homeCanvas.getContext('2d') : null;

    document.getElementById('btn-start-game').addEventListener('click', () => {
      window.soundManager.init();
      this.startGame(0);
    });

    document.getElementById('btn-continue-game').addEventListener('click', () => {
      window.soundManager.init();
      this.startGame(Math.min(this.unlockedLevel, this.levels.length - 1));
    });

    document.getElementById('nav-home').addEventListener('click', () => this.returnToMenu());
    document.getElementById('nav-howto').addEventListener('click', () => {
      if (this.state === 'playing') this.state = 'paused';
      this.hideAllScreens();
      this.screenHowto.classList.remove('hidden');
    });
    document.getElementById('nav-levels').addEventListener('click', () => {
      if (this.state === 'playing') this.state = 'paused';
      this.populateLevelSelect();
      this.hideAllScreens();
      this.screenLevels.classList.remove('hidden');
    });

    document.getElementById('btn-open-levels').addEventListener('click', () => {
      this.populateLevelSelect();
      this.screenStart.classList.add('hidden');
      this.screenLevels.classList.remove('hidden');
    });

    document.getElementById('btn-levels-back').addEventListener('click', () => {
      this.screenLevels.classList.add('hidden');
      this.screenStart.classList.remove('hidden');
    });

    document.getElementById('btn-open-howto').addEventListener('click', () => {
      this.screenStart.classList.add('hidden');
      this.screenHowto.classList.remove('hidden');
    });

    document.getElementById('btn-howto-back').addEventListener('click', () => {
      this.screenHowto.classList.add('hidden');
      this.screenStart.classList.remove('hidden');
    });

    document.getElementById('btn-open-settings').addEventListener('click', () => {
      this.screenStart.classList.add('hidden');
      this.screenSettings.classList.remove('hidden');
    });

    document.getElementById('btn-settings-back').addEventListener('click', () => {
      this.screenSettings.classList.add('hidden');
      this.screenStart.classList.remove('hidden');
    });

    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      const wrapper = document.getElementById('game-wrapper');
      if (!document.fullscreenElement) {
        wrapper.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });

    document.getElementById('btn-exit-game').addEventListener('click', () => {
      this.showToast('Safe to close this browser tab.');
    });

    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.startGame(this.currentLevelIdx));
    document.getElementById('btn-pause-menu').addEventListener('click', () => this.returnToMenu());

    document.getElementById('btn-next-level').addEventListener('click', () => {
      this.startGame(this.currentLevelIdx + 1);
    });
    document.getElementById('btn-complete-menu').addEventListener('click', () => this.returnToMenu());

    document.getElementById('btn-retry-level').addEventListener('click', () => {
      this.startGame(this.currentLevelIdx);
    });
    document.getElementById('btn-gameover-menu').addEventListener('click', () => this.returnToMenu());

    document.getElementById('btn-play-again').addEventListener('click', () => this.startGame(0));
    document.getElementById('btn-victory-menu').addEventListener('click', () => this.returnToMenu());

    document.getElementById('btn-restart').addEventListener('click', () => {
      if (this.state === 'playing') this.startGame(this.currentLevelIdx);
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      if (this.state === 'playing' || this.state === 'paused') this.togglePause();
    });

    document.getElementById('btn-flashlight').addEventListener('click', (e) => {
      if (this.player) {
        const on = this.player.toggleFlashlight();
        e.target.classList.toggle('active', on);
      }
    });

    document.getElementById('btn-mute').addEventListener('click', (e) => {
      window.soundManager.init();
      const muted = window.soundManager.toggleMute();
      e.target.textContent = muted ? '🔇' : '🔊';
    });

    const sfxSlider = document.getElementById('slider-sound');
    const musicSlider = document.getElementById('slider-music');
    if (sfxSlider) {
      sfxSlider.value = Math.round(window.soundManager.sfxVolume * 100);
      sfxSlider.addEventListener('input', (e) => {
        window.soundManager.init();
        window.soundManager.setSfxVolume(Number(e.target.value) / 100);
      });
    }
    if (musicSlider) {
      musicSlider.value = Math.round(window.soundManager.musicVolume * 100);
      musicSlider.addEventListener('input', (e) => {
        window.soundManager.init();
        window.soundManager.setMusicVolume(Number(e.target.value) / 100);
      });
    }
    const muteBtn = document.getElementById('btn-mute');
    if (muteBtn) muteBtn.textContent = window.soundManager.muted ? '🔇' : '🔊';
  }

  populateLevelSelect() {
    const grid = document.getElementById('level-select-grid');
    grid.innerHTML = '';
    const icons = ['⛏️', '❄️', '🧪', '🔥', '⚡'];
    this.levels.forEach((lvl, idx) => {
      const unlocked = idx <= this.unlockedLevel;
      const completed = this.completedLevels.has(idx);
      const btn = document.createElement('button');
      btn.className = `level-card-btn${unlocked ? '' : ' locked'}${completed ? ' completed' : ''}`;
      btn.disabled = !unlocked;
      const statusBadge = completed
        ? '<span class="badge-emerald">✓ CLEARED</span>'
        : unlocked
          ? '<span class="badge-cyan">DEPLOY</span>'
          : '<span class="badge-locked">🔒 LOCKED</span>';
      btn.innerHTML = `
        <div class="level-card-info">
          <strong>${icons[idx] || '🏭'} ${lvl.badge}: ${lvl.title}</strong>
          <span>Difficulty: ${lvl.difficulty} — ${lvl.story}</span>
        </div>
        ${statusBadge}
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          window.soundManager.init();
          this.startGame(idx);
        });
      }
      grid.appendChild(btn);
    });
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.state === 'puzzle') {
          this.cancelPuzzle();
          return;
        }
        if (this.state === 'playing' || this.state === 'paused') {
          this.togglePause();
          return;
        }
      }

      if (this.state === 'puzzle') {
        if (e.code === 'KeyE') {
          this.evaluatePuzzle();
        }
        return;
      }

      if (this.state !== 'playing') return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.player.triggerJump();
      }
      if (e.code === 'KeyE') {
        this.tryInteract();
      }
      if (e.code === 'KeyF') {
        const on = this.player.toggleFlashlight();
        document.getElementById('btn-flashlight').classList.toggle('active', on);
      }
      if (e.code === 'KeyR') {
        this.startGame(this.currentLevelIdx);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (this.state === 'playing' && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) {
        this.player.releaseJump();
      }
    });
  }

  returnToMenu() {
    this.state = 'start';
    this.hideAllScreens();
    this.hudTopLeft.classList.add('hidden');
    this.hudTopRight.classList.add('hidden');
    this.hudControls.classList.add('hidden');
    this.promptEl.classList.add('hidden');
    this.puzzleOverlay.classList.add('hidden');
    this.screenStart.classList.remove('hidden');
    this.updateContinueButton();
  }

  hideAllScreens() {
    this.screenStart.classList.add('hidden');
    this.screenLevels.classList.add('hidden');
    this.screenHowto.classList.add('hidden');
    if (this.screenSettings) this.screenSettings.classList.add('hidden');
    this.screenPause.classList.add('hidden');
    this.screenComplete.classList.add('hidden');
    this.screenGameover.classList.add('hidden');
    this.screenVictory.classList.add('hidden');
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.screenPause.classList.remove('hidden');
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.screenPause.classList.add('hidden');
    }
  }

  startGame(levelIdx) {
    this.levels = createLevels();
    this.currentLevelIdx = levelIdx;
    this.level = this.levels[levelIdx];
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.cameraX = 0;
    this.levelTime = 0;
    this.timeRemaining = this.level.timeLimit || null;
    this.state = 'playing';
    this.wrapperEl.classList.remove('level-enter');
    void this.wrapperEl.offsetWidth;
    this.wrapperEl.classList.add('level-enter');
    setTimeout(() => this.wrapperEl.classList.remove('level-enter'), 900);

    const navLvl = document.getElementById('nav-current-level');
    if (navLvl) navLvl.textContent = `${this.level.badge} • ${this.level.title}`;

    // Switch background music mood by level difficulty
    if (window.soundManager) {
      const mode = levelIdx === 4 ? 'final' : levelIdx >= 2 ? 'intense' : 'normal';
      window.soundManager.setTrackMode(mode);
    }

    if (this.timeRemaining !== null) {
      this.timerEl.classList.remove('hidden');
    } else {
      this.timerEl.classList.add('hidden');
    }
    this.showToast(`${this.level.badge}: ${this.level.title} (${this.level.difficulty})`);

    this.hideAllScreens();
    this.puzzleOverlay.classList.add('hidden');
    this.hudTopLeft.classList.remove('hidden');
    this.hudTopRight.classList.remove('hidden');
    this.hudControls.classList.remove('hidden');
    document.getElementById('btn-flashlight').classList.add('active');

    this.updateHUD();
  }

  showToast(msg) {
    if (!this.toastEl) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 2800);
  }

  tryInteract() {
    if (!this.nearbyMachine) return;
    const m = this.nearbyMachine;
    this.player.triggerInteractAnim();

    if (m.type === 'lift') {
      if (m.activated) {
        this.completeLevel();
      }
      return;
    }

    if (m.requiresItem && !this.player.inventory.has(m.requiresItem)) {
      window.soundManager.playPuzzleFail();
      this.showToast(`Locked! ${m.hint}`);
      return;
    }

    if (m.orderGroup && !m.activated) {
      const group = this.level.machines.filter((x) => x.orderGroup === m.orderGroup);
      const nextExpected = group.filter((x) => x.activated).length + 1;
      if (m.orderIndex !== nextExpected) {
        window.soundManager.playPuzzleFail();
        group.forEach((x) => (x.activated = false));
        this.showToast(`Wrong order! Resetting valves — start with Valve 1.`);
        this.updateHUD();
        return;
      }
    }

    if (!m.activated) {
      if (m.puzzle === 'timing') {
        this.startPuzzle(m);
      } else {
        this.activateMachine(m);
      }
    }
  }

  startPuzzle(machine) {
    this.state = 'puzzle';
    this.activePuzzleMachine = machine;
    this.puzzleCursor = 0;
    this.puzzleDir = 1;
    document.getElementById('puzzle-title').textContent = machine.label.toUpperCase();
    this.puzzleStatusEl.textContent = 'CALIBRATING...';
    this.puzzleStatusEl.style.color = '#00e5ff';
    this.puzzleOverlay.classList.remove('hidden');
  }

  evaluatePuzzle() {
    if (this.puzzleCursor >= 36 && this.puzzleCursor <= 64) {
      this.puzzleStatusEl.textContent = 'CALIBRATION LOCKED!';
      this.puzzleStatusEl.style.color = '#10b981';
      const m = this.activePuzzleMachine;
      this.puzzleOverlay.classList.add('hidden');
      this.activePuzzleMachine = null;
      this.state = 'playing';
      this.activateMachine(m);
    } else {
      window.soundManager.playPuzzleFail();
      this.puzzleStatusEl.textContent = 'MISALIGNED — TRY AGAIN!';
      this.puzzleStatusEl.style.color = '#ef4444';
    }
  }

  cancelPuzzle() {
    this.puzzleOverlay.classList.add('hidden');
    this.activePuzzleMachine = null;
    this.state = 'playing';
  }

  activateMachine(m) {
    m.activated = true;
    window.soundManager.playInteract();
    this.renderer.triggerShake(0.2, 3.5);
    this.renderer.spawnSparks(m.x + m.w / 2, m.y + m.h / 2, 16, '#10b981');
    if (m.type === 'autoclave') {
      this.renderer.spawnSteam(m.x + m.w / 2, m.y, 10);
      window.soundManager.playSteam();
    }

    if (m.opensBarrier) {
      const barrier = this.level.barriers.find((b) => b.id === m.opensBarrier);
      if (barrier) {
        barrier.open = true;
        window.soundManager.playDoorUnlock();
        this.renderer.spawnSparks(barrier.x + barrier.w / 2, barrier.y + barrier.h / 2, 14, '#00e5ff');
      }
    }

    this.checkLiftUnlock();
    this.updateHUD();
  }

  checkLiftUnlock() {
    const allMachinesDone = this.level.machines
      .filter((m) => m.type !== 'lift')
      .every((m) => m.activated);
    const allOresDone = this.level.ores.every((o) => o.collected);

    const lift = this.level.machines.find((m) => m.type === 'lift');
    if (lift) {
      lift.activated = allMachinesDone && allOresDone;
    }
  }

  updateHUD() {
    document.getElementById('hud-level-badge').textContent = this.level.badge;
    document.getElementById('hud-mission-title').textContent = this.level.title;
    document.getElementById('hud-storyline').textContent = this.level.story;

    // Update Inventory Badges
    this.inventoryEl.innerHTML = '';
    if (this.player.inventory.size > 0) {
      this.inventoryEl.classList.remove('hidden');
      this.player.inventory.forEach((itemId) => {
        const keyObj = (this.level.keys || []).find((k) => k.id === itemId);
        const span = document.createElement('span');
        span.className = 'inv-badge';
        span.textContent = keyObj ? keyObj.name : itemId;
        this.inventoryEl.appendChild(span);
      });
    } else {
      this.inventoryEl.classList.add('hidden');
    }

    const nonLiftMachines = this.level.machines.filter((m) => m.type !== 'lift');
    const doneMachines = nonLiftMachines.filter((m) => m.activated).length;
    const totalOres = this.level.ores.length;
    const doneOres = this.level.ores.filter((o) => o.collected).length;

    const totalTasks = nonLiftMachines.length + totalOres;
    const doneTasks = doneMachines + doneOres;
    const pct = totalTasks === 0 ? 100 : Math.round((doneTasks / totalTasks) * 100);

    document.getElementById('hud-progress-text').textContent = `${pct}%`;
    document.getElementById('hud-progress-fill').style.width = `${pct}%`;

    const listEl = document.getElementById('hud-objectives');
    listEl.innerHTML = '';

    const oreLi = document.createElement('li');
    if (doneOres === totalOres) oreLi.classList.add('done');
    oreLi.innerHTML = `<span class="obj-dot"></span> Collect Cobalt Ore (${doneOres}/${totalOres})`;
    listEl.appendChild(oreLi);

    for (const m of nonLiftMachines) {
      const li = document.createElement('li');
      if (m.activated) li.classList.add('done');
      li.innerHTML = `<span class="obj-dot"></span> ${m.label}`;
      listEl.appendChild(li);
    }

    const lift = this.level.machines.find((m) => m.type === 'lift');
    if (lift) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="obj-dot"></span> ${lift.activated ? 'Enter Extraction Lift' : 'Unlock Extraction Lift'}`;
      listEl.appendChild(li);
    }

    const intFill = document.getElementById('hud-integrity-fill');
    intFill.style.width = `${this.player.integrity}%`;
    if (this.player.lives <= 1) {
      intFill.style.background = 'linear-gradient(90deg, #dc2626, #ef4444)';
    } else if (this.player.lives === 2) {
      intFill.style.background = 'linear-gradient(90deg, #d97706, #f59e0b)';
    } else {
      intFill.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
    }

    // Update 3-Life Heart Icons
    if (this.livesEl) {
      const hearts = this.livesEl.querySelectorAll('.heart');
      hearts.forEach((h, i) => {
        if (i < this.player.lives) {
          h.classList.add('full');
          h.classList.remove('empty');
        } else {
          h.classList.remove('full');
          h.classList.add('empty');
        }
      });
    }
  }

  triggerDamageFlash() {
    this.renderer.triggerShake(0.28, 5);
    if (!this.wrapperEl) return;
    this.wrapperEl.classList.remove('damage-flash');
    void this.wrapperEl.offsetWidth;
    this.wrapperEl.classList.add('damage-flash');
  }

  completeLevel() {
    window.soundManager.playLevelComplete();
    this.promptEl.classList.add('hidden');
    this.completedLevels.add(this.currentLevelIdx);
    if (this.currentLevelIdx + 1 > this.unlockedLevel) {
      this.unlockedLevel = Math.min(this.levels.length - 1, this.currentLevelIdx + 1);
    }
    this.saveProgress();
    this.updateContinueButton();

    if (this.currentLevelIdx >= this.levels.length - 1) {
      this.state = 'victory';
      this.screenVictory.classList.remove('hidden');
      return;
    }

    this.state = 'complete';
    const mins = String(Math.floor(this.levelTime / 60)).padStart(2, '0');
    const secs = String(Math.floor(this.levelTime % 60)).padStart(2, '0');
    const nonLift = this.level.machines.filter((m) => m.type !== 'lift');

    document.getElementById('complete-title').textContent = `${this.level.badge} CLEARED`;
    document.getElementById('complete-summary').textContent = this.level.summary;
    document.getElementById('complete-time').textContent = `${mins}:${secs}`;
    document.getElementById('complete-integrity').textContent = `${Math.round(this.player.integrity)}%`;
    document.getElementById('complete-systems').textContent = `${nonLift.length}/${nonLift.length}`;

    this.screenComplete.classList.remove('hidden');
  }

  triggerGameOver() {
    this.state = 'gameover';
    window.soundManager.playGameOver();
    this.promptEl.classList.add('hidden');
    const nonLift = this.level.machines.filter((m) => m.type !== 'lift');
    const doneMachines = nonLift.filter((m) => m.activated).length;
    const doneOres = this.level.ores.filter((o) => o.collected).length;
    const totalTasks = nonLift.length + this.level.ores.length;
    const doneTasks = doneMachines + doneOres;
    const doneCheckpoints = (this.level.checkpoints || []).filter((c) => c.active).length;
    const score = doneOres * 150 + doneMachines * 300 + doneCheckpoints * 100;

    document.getElementById('gameover-objectives').textContent = `${doneTasks}/${totalTasks}`;
    document.getElementById('gameover-score').textContent = `${score}`;
    document.getElementById('gameover-sector').textContent = `0${this.level.id}`;
    this.screenGameover.classList.remove('hidden');
  }

  renderHomeScene() {
    const ctx = this.homeCtx;
    const t = this.renderer.time;
    const W = this.homeCanvas.width;
    const H = this.homeCanvas.height;

    // Deep-violet neon cavern background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#08051d');
    bg.addColorStop(0.55, '#17103d');
    bg.addColorStop(1, '#07182d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Distant rotating turbine / industrial fan
    ctx.save();
    ctx.translate(930, 250);
    ctx.fillStyle = '#0f2036';
    ctx.beginPath();
    ctx.arc(0, 0, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(t * 0.45);
    ctx.fillStyle = '#1e3a5f';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.roundRect(-12, 16, 24, 92, 6);
      ctx.fill();
    }
    ctx.restore();

    // Flowing pipes across background
    ctx.fillStyle = '#162840';
    ctx.fillRect(0, 130, W, 22);
    ctx.fillRect(0, 560, W, 26);
    const flow = (t * 80) % 100;
    ctx.fillStyle = 'rgba(57, 234, 255, 0.38)';
    for (let x = -100; x < W + 100; x += 100) {
      ctx.fillRect(x + flow, 137, 48, 8);
    }

    // Deep-layer structural ribs and illuminated processing rigs
    ctx.fillStyle = '#101c2d';
    ctx.fillRect(640, 180, 18, 440);
    ctx.fillRect(1188, 150, 18, 470);
    ctx.fillStyle = '#314258';
    ctx.fillRect(632, 174, 34, 12);
    ctx.fillRect(1180, 144, 34, 12);

    ctx.save();
    ctx.translate(820, 440);
    const tankPulse = 0.55 + 0.45 * Math.sin(t * 2.2);
    ctx.fillStyle = '#18283a';
    ctx.beginPath();
    ctx.roundRect(0, 0, 88, 180, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(101, 239, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = `rgba(0,229,255,${0.12 + tankPulse * 0.14})`;
    ctx.fillRect(14, 44, 60, 122);
    ctx.fillStyle = '#65efff';
    ctx.fillRect(14, 150 - tankPulse * 38, 60, 3);
    ctx.restore();

    ctx.save();
    ctx.translate(1125, 390);
    ctx.fillStyle = '#26384d';
    ctx.beginPath();
    ctx.roundRect(0, 0, 74, 230, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(157,124,255,0.16)';
    ctx.fillRect(10, 32, 54, 166);
    ctx.strokeStyle = '#9d7cff';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 32, 54, 166);
    ctx.restore();

    // Blinking red industrial warning lights
    const warnOn = Math.sin(t * 4.5) > 0;
    [680, 1180].forEach((lx) => {
      ctx.fillStyle = warnOn ? (lx === 680 ? '#ff4fd8' : '#dfff37') : 'rgba(127, 29, 29, 0.5)';
      ctx.shadowBlur = warnOn ? 18 : 0;
      ctx.shadowColor = ctx.fillStyle;
      ctx.beginPath();
      ctx.arc(lx, 126, 5, 0, Math.PI * 2);
      ctx.fill();
      if (warnOn) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
        ctx.beginPath();
        ctx.arc(lx, 126, 26, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Slowly rising steam wisps from background pipes
    for (let i = 0; i < 4; i++) {
      const sy = 555 - ((t * 28 + i * 45) % 180);
      const sx = 760 + i * 110 + Math.sin(t + i) * 12;
      const sa = Math.max(0, 0.22 - (555 - sy) / 850);
      ctx.fillStyle = `rgba(203, 213, 225, ${sa})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 18 + (555 - sy) * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing multicolor Cobalt Crystal Cluster on right
    const glow = 0.65 + 0.35 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(157, 124, 255, ${0.2 * glow})`;
    ctx.beginPath();
    ctx.arc(1080, 510, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#39eaff';
    ctx.shadowBlur = 26;
    ctx.shadowColor = '#39eaff';
    ctx.beginPath();
    ctx.moveTo(1060, 580);
    ctx.lineTo(1095, 420);
    ctx.lineTo(1135, 580);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = '#ff4fd8';
    ctx.fillStyle = '#ff4fd8';
    ctx.beginPath();
    ctx.moveTo(1010, 580);
    ctx.lineTo(1045, 470);
    ctx.lineTo(1075, 580);
    ctx.closePath();
    ctx.fill();

    // Foreground metallic floor
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 620, W, 100);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 620, W, 5);

    // Mining Engineer silhouette/hero on right foreground
    const hero = new Player(900, 564);
    hero.facing = -1;
    hero.idleCycle = t * 2.5;
    hero.draw(ctx);

    // Floating dust motes
    for (const d of this.renderer.dust) {
      ctx.fillStyle = `rgba(0, 229, 255, ${d.alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(d.x % W, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  loop(timestamp) {
    const dt = Math.min(0.033, (timestamp - this.lastTime) / 1000 || 0.016);
    this.lastTime = timestamp;

    if (this.state !== 'paused') {
      this.renderer.update(dt);
    }

    if (this.state === 'start' && this.homeCtx) {
      this.renderHomeScene();
    }

    if (this.state === 'puzzle') {
      this.puzzleCursor += this.puzzleDir * dt * 115;
      if (this.puzzleCursor >= 98) {
        this.puzzleCursor = 98;
        this.puzzleDir = -1;
      } else if (this.puzzleCursor <= 0) {
        this.puzzleCursor = 0;
        this.puzzleDir = 1;
      }
      this.puzzleCursorEl.style.left = `${this.puzzleCursor}%`;
    }

    if (this.state === 'playing') {
      this.levelTime += dt;

      if (this.timeRemaining !== null) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        const mins = String(Math.floor(this.timeRemaining / 60)).padStart(2, '0');
        const secs = String(Math.floor(this.timeRemaining % 60)).padStart(2, '0');
        this.timerEl.textContent = `${mins}:${secs}`;
        if (this.timeRemaining <= 0) {
          this.triggerGameOver();
          return;
        }
      }

      // Update Moving Platforms
      if (this.level.movingPlatforms) {
        for (const mp of this.level.movingPlatforms) {
          const prevX = mp.x;
          const prevY = mp.y;
          const t = (Math.sin(this.levelTime * (mp.speed / 100)) + 1) / 2;
          mp.x = mp.startX + (mp.endX - mp.startX) * t;
          mp.y = mp.startY + (mp.endY - mp.startY) * t;
          mp.dx = mp.x - prevX;
          mp.dy = mp.y - prevY;
        }
      }

      // Update Timed Barriers & Hazards
      for (const b of this.level.barriers) {
        if (b.timed) {
          const phase = (this.levelTime % b.cycle) / b.cycle;
          b.open = phase >= b.activeRatio;
        }
      }
      // Check Checkpoints
      if (this.level.checkpoints) {
        for (const cp of this.level.checkpoints) {
          if (!cp.active && Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < 55) {
            cp.active = true;
            this.player.respawnX = cp.x;
            this.player.respawnY = cp.y - 10;
            this.player.integrity = Math.min(100, this.player.integrity + 20);
            window.soundManager.playCollect();
            this.showToast('Checkpoint Reached! Suit Integrity +20%');
            this.updateHUD();
          }
        }
      }

      // Check Keys & Access Cards
      if (this.level.keys) {
        for (const k of this.level.keys) {
          if (!k.collected) {
            const dx = this.player.x + this.player.w / 2 - (k.x + 12);
            const dy = this.player.y + this.player.h / 2 - (k.y + 12);
            if (Math.hypot(dx, dy) < 36) {
              k.collected = true;
              this.player.inventory.add(k.id);
              window.soundManager.playCollect();
              this.showToast(`Acquired: ${k.name}`);
              this.updateHUD();
            }
          }
        }
      }

      for (const h of this.level.hazards) {
        if (h.timed && h.off) continue;
        if (h.timed) {
          const phase = (this.levelTime % h.cycle) / h.cycle;
          h.off = phase >= h.activeRatio;
        }
      }

      const prevLives = this.player.lives;
      this.player.update(dt, this.keys, this.level);
      if (this.player.lives < prevLives) {
        this.triggerDamageFlash();
        this.updateHUD();
        if (this.player.lives <= 0) {
          this.triggerGameOver();
          return;
        }
      }

      const targetCamX = Math.max(
        0,
        Math.min(this.level.width - this.canvas.width, this.player.x - this.canvas.width * 0.38)
      );
      this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8);

      let oreChanged = false;
      for (const ore of this.level.ores) {
        if (!ore.collected) {
          const dx = this.player.x + this.player.w / 2 - (ore.x + 12);
          const dy = this.player.y + this.player.h / 2 - (ore.y + 12);
          if (Math.hypot(dx, dy) < 34) {
            ore.collected = true;
            oreChanged = true;
            window.soundManager.playCollect();
            this.renderer.triggerShake(0.16, 2.5);
            this.renderer.spawnSparks(ore.x + 12, ore.y + 12, 18, '#dfff37');
            this.wrapperEl?.classList.remove('collect-flash');
            if (this.wrapperEl) {
              void this.wrapperEl.offsetWidth;
              this.wrapperEl.classList.add('collect-flash');
            }
          }
        }
      }
      if (oreChanged) {
        this.checkLiftUnlock();
        this.updateHUD();
      }

      // Check Checkpoints
      if (this.level.checkpoints) {
        for (const cp of this.level.checkpoints) {
          if (!cp.active && Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < 55) {
            cp.active = true;
            this.player.respawnX = cp.x;
            this.player.respawnY = cp.y - 10;
            this.player.integrity = Math.min(100, this.player.integrity + 20);
            window.soundManager.playCollect();
            this.showToast('Checkpoint Reached! Suit Integrity +20%');
            this.updateHUD();
          }
        }
      }

      // Check Keys & Access Cards
      if (this.level.keys) {
        for (const k of this.level.keys) {
          if (!k.collected) {
            const dx = this.player.x + this.player.w / 2 - (k.x + 12);
            const dy = this.player.y + this.player.h / 2 - (k.y + 12);
            if (Math.hypot(dx, dy) < 36) {
              k.collected = true;
              this.player.inventory.add(k.id);
              window.soundManager.playCollect();
              this.showToast(`Acquired: ${k.name}`);
              this.updateHUD();
            }
          }
        }
      }

      for (const h of this.level.hazards) {
        if (h.timed && h.off) continue;
        if (
          this.player.x < h.x + h.w &&
          this.player.x + this.player.w > h.x &&
          this.player.y < h.y + h.h &&
          this.player.y + this.player.h > h.y
        ) {
          if (this.player.damage(34)) {
            this.triggerDamageFlash();
            this.updateHUD();
            if (this.player.lives <= 0) {
              this.triggerGameOver();
            }
          }
        }
      }

      this.nearbyMachine = null;
      for (const m of this.level.machines) {
        const px = this.player.x + this.player.w / 2;
        const py = this.player.y + this.player.h / 2;
        const mx = m.x + m.w / 2;
        const my = m.y + m.h / 2;
        if (Math.hypot(px - mx, py - my) < 75) {
          if (m.type === 'lift' && !m.activated) continue;
          if (m.type !== 'lift' && m.activated) continue;
          this.nearbyMachine = m;
          break;
        }
      }

      if (this.nearbyMachine) {
        this.promptText.textContent = this.nearbyMachine.label;
        this.promptSub.textContent = this.nearbyMachine.hint || '';
        this.promptEl.classList.remove('hidden');
      } else {
        this.promptEl.classList.add('hidden');
      }

      this.renderer.render(this.level, this.player, this.cameraX);
    } else if (this.level && this.player) {
      this.renderer.render(this.level, this.player, this.cameraX);
    }

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
