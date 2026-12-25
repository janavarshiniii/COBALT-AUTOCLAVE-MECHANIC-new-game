// Main Game Controller for COBALT: THE DEEP CORE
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

    this.bindUI();
    this.bindInput();
    this.populateLevelSelect();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindUI() {
    this.hudTopLeft = document.getElementById('hud-top-left');
    this.hudTopRight = document.getElementById('hud-top-right');
    this.hudControls = document.getElementById('hud-controls');
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptText = document.getElementById('prompt-action-text');
    this.promptSub = document.getElementById('prompt-sub-text');

    this.puzzleOverlay = document.getElementById('puzzle-overlay');
    this.puzzleCursorEl = document.getElementById('puzzle-cursor');
    this.puzzleStatusEl = document.getElementById('puzzle-status');

    this.screenStart = document.getElementById('screen-start');
    this.screenLevels = document.getElementById('screen-levels');
    this.screenHowto = document.getElementById('screen-howto');
    this.screenPause = document.getElementById('screen-pause');
    this.screenComplete = document.getElementById('screen-complete');
    this.screenGameover = document.getElementById('screen-gameover');
    this.screenVictory = document.getElementById('screen-victory');

    document.getElementById('btn-start-game').addEventListener('click', () => {
      window.soundManager.init();
      this.startGame(0);
    });

    document.getElementById('btn-open-levels').addEventListener('click', () => {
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
      const muted = window.soundManager.toggleMute();
      e.target.textContent = muted ? '🔇' : '🔊';
    });
  }

  populateLevelSelect() {
    const grid = document.getElementById('level-select-grid');
    grid.innerHTML = '';
    this.levels.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.className = 'level-card-btn';
      btn.innerHTML = `
        <div class="level-card-info">
          <strong>${lvl.badge}: ${lvl.title}</strong>
          <span>${lvl.story}</span>
        </div>
        <span class="badge-cyan">DEPLOY</span>
      `;
      btn.addEventListener('click', () => {
        window.soundManager.init();
        this.startGame(idx);
      });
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
  }

  hideAllScreens() {
    this.screenStart.classList.add('hidden');
    this.screenLevels.classList.add('hidden');
    this.screenHowto.classList.add('hidden');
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
    this.state = 'playing';

    this.hideAllScreens();
    this.puzzleOverlay.classList.add('hidden');
    this.hudTopLeft.classList.remove('hidden');
    this.hudTopRight.classList.remove('hidden');
    this.hudControls.classList.remove('hidden');
    document.getElementById('btn-flashlight').classList.add('active');

    this.updateHUD();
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

    if (m.opensBarrier) {
      const barrier = this.level.barriers.find((b) => b.id === m.opensBarrier);
      if (barrier) barrier.open = true;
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
    if (this.player.integrity < 35) {
      intFill.style.background = 'linear-gradient(90deg, #dc2626, #ef4444)';
    } else if (this.player.integrity < 65) {
      intFill.style.background = 'linear-gradient(90deg, #d97706, #f59e0b)';
    } else {
      intFill.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
    }
  }

  completeLevel() {
    window.soundManager.playLevelComplete();
    this.promptEl.classList.add('hidden');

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
    this.promptEl.classList.add('hidden');
    this.screenGameover.classList.remove('hidden');
  }

  loop(timestamp) {
    const dt = Math.min(0.033, (timestamp - this.lastTime) / 1000 || 0.016);
    this.lastTime = timestamp;

    if (this.state !== 'paused') {
      this.renderer.update(dt);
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
      this.player.update(dt, this.keys, this.level);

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
          }
        }
      }
      if (oreChanged) {
        this.checkLiftUnlock();
        this.updateHUD();
      }

      for (const h of this.level.hazards) {
        if (
          this.player.x < h.x + h.w &&
          this.player.x + this.player.w > h.x &&
          this.player.y < h.y + h.h &&
          this.player.y + this.player.h > h.y
        ) {
          if (this.player.damage(34)) {
            this.updateHUD();
            if (this.player.integrity <= 0) {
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
