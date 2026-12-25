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
    this.state = 'start'; // start, playing, complete, gameover, victory
    this.levelTime = 0;
    this.lastTime = 0;
    this.nearbyMachine = null;

    this.bindUI();
    this.bindInput();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindUI() {
    this.hudTopLeft = document.getElementById('hud-top-left');
    this.hudTopRight = document.getElementById('hud-top-right');
    this.hudControls = document.getElementById('hud-controls');
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptText = document.getElementById('prompt-action-text');

    this.screenStart = document.getElementById('screen-start');
    this.screenComplete = document.getElementById('screen-complete');
    this.screenGameover = document.getElementById('screen-gameover');
    this.screenVictory = document.getElementById('screen-victory');

    document.getElementById('btn-start-game').addEventListener('click', () => {
      window.soundManager.init();
      this.startGame(0);
    });

    document.getElementById('btn-next-level').addEventListener('click', () => {
      this.startGame(this.currentLevelIdx + 1);
    });

    document.getElementById('btn-retry-level').addEventListener('click', () => {
      this.startGame(this.currentLevelIdx);
    });

    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.startGame(0);
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      if (this.state === 'playing') this.startGame(this.currentLevelIdx);
    });

    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const muted = window.soundManager.toggleMute();
      e.target.textContent = muted ? '🔇' : '🔊';
    });
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (this.state !== 'playing') return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.player.triggerJump();
      }
      if (e.code === 'KeyE') {
        this.tryInteract();
      }
      if (e.code === 'KeyR') {
        this.startGame(this.currentLevelIdx);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  startGame(levelIdx) {
    this.levels = createLevels();
    this.currentLevelIdx = levelIdx;
    this.level = this.levels[levelIdx];
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.cameraX = 0;
    this.levelTime = 0;
    this.state = 'playing';

    this.screenStart.classList.add('hidden');
    this.screenComplete.classList.add('hidden');
    this.screenGameover.classList.add('hidden');
    this.screenVictory.classList.add('hidden');

    this.hudTopLeft.classList.remove('hidden');
    this.hudTopRight.classList.remove('hidden');
    this.hudControls.classList.remove('hidden');

    this.updateHUD();
  }

  tryInteract() {
    if (!this.nearbyMachine) return;
    const m = this.nearbyMachine;

    if (m.type === 'lift') {
      if (m.activated) {
        this.completeLevel();
      }
      return;
    }

    if (!m.activated) {
      m.activated = true;
      window.soundManager.playInteract();

      if (m.opensBarrier) {
        const barrier = this.level.barriers.find((b) => b.id === m.opensBarrier);
        if (barrier) barrier.open = true;
      }

      this.checkLiftUnlock();
      this.updateHUD();
    }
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

    // Ore objective
    const oreLi = document.createElement('li');
    if (doneOres === totalOres) oreLi.classList.add('done');
    oreLi.innerHTML = `<span class="obj-dot"></span> Collect Cobalt Ore (${doneOres}/${totalOres})`;
    listEl.appendChild(oreLi);

    // Machine objectives
    for (const m of nonLiftMachines) {
      const li = document.createElement('li');
      if (m.activated) li.classList.add('done');
      li.innerHTML = `<span class="obj-dot"></span> ${m.label}`;
      listEl.appendChild(li);
    }

    // Lift objective
    const lift = this.level.machines.find((m) => m.type === 'lift');
    if (lift) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="obj-dot"></span> ${lift.activated ? 'Enter Extraction Lift' : 'Unlock Extraction Lift'}`;
      listEl.appendChild(li);
    }

    // Integrity bar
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

    this.renderer.update(dt);

    if (this.state === 'playing') {
      this.levelTime += dt;
      this.player.update(dt, this.keys, this.level);

      // Camera smooth follow
      const targetCamX = Math.max(
        0,
        Math.min(this.level.width - this.canvas.width, this.player.x - this.canvas.width * 0.38)
      );
      this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8);

      // Check Cobalt Ore collection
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

      // Check Hazards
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

      // Check nearby interactive machine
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
