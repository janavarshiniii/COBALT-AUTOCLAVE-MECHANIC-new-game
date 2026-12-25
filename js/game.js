class Game {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.renderer = new Renderer(this.canvas);
    this.audio = new GameAudio();
    this.keys = {};
    this.levelIndex = 0;
    this.running = false;
    this.completed = false;
    this.integrity = 100;
    this.lastTime = 0;
    this.levelTime = 0;
    this.damageCooldown = 0;
    this.nearInteractable = null;
    this.runId = 0;
    this.bindUI();
  }

  bindUI() {
    document.getElementById("btn-start-game").addEventListener("click", () => {
      this.audio.ensure();
      this.startLevel(0);
    });
    document.getElementById("btn-next-level").addEventListener("click", () => {
      document.getElementById("screen-complete").classList.add("hidden");
      this.startLevel(this.levelIndex + 1);
    });
    document.getElementById("btn-retry-level").addEventListener("click", () => {
      document.getElementById("screen-gameover").classList.add("hidden");
      this.startLevel(this.levelIndex);
    });
    document.getElementById("btn-restart").addEventListener("click", () => this.startLevel(this.levelIndex));
    document.getElementById("btn-play-again").addEventListener("click", () => {
      document.getElementById("screen-victory").classList.add("hidden");
      this.startLevel(0);
    });
    document.getElementById("btn-mute").addEventListener("click", (event) => {
      const muted = this.audio.toggle();
      event.currentTarget.textContent = muted ? "🔇" : "🔊";
    });

    window.addEventListener("keydown", (event) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) event.preventDefault();
      this.keys[event.code] = true;
      if (event.code === "KeyE" && this.running && this.nearInteractable) this.interact(this.nearInteractable);
      if (event.code === "KeyR" && this.running) this.startLevel(this.levelIndex);
    });
    window.addEventListener("keyup", (event) => {
      this.keys[event.code] = false;
    });
  }

  cloneLevel(level) {
    return JSON.parse(JSON.stringify(level));
  }

  startLevel(index) {
    if (index >= LEVELS.length) {
      document.getElementById("screen-complete").classList.add("hidden");
      document.getElementById("hud-controls").classList.add("hidden");
      document.getElementById("interaction-prompt").classList.add("hidden");
      document.getElementById("screen-victory").classList.remove("hidden");
      return;
    }
    this.runId += 1;
    const runId = this.runId;
    this.levelIndex = index;
    this.level = this.cloneLevel(LEVELS[index]);
    this.player = new Player(this.level);
    this.integrity = 100;
    this.levelTime = 0;
    this.damageCooldown = 0;
    this.completed = false;
    this.running = true;
    this.nearInteractable = null;
    document.getElementById("screen-start").classList.add("hidden");
    document.getElementById("screen-complete").classList.add("hidden");
    document.getElementById("screen-gameover").classList.add("hidden");
    document.getElementById("hud-top-left").classList.remove("hidden");
    document.getElementById("hud-top-right").classList.remove("hidden");
    document.getElementById("hud-controls").classList.remove("hidden");
    this.updateHUD();
    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.loop(time, runId));
  }

  loop(time, runId) {
    if (!this.running || runId !== this.runId) return;
    const dt = Math.min((time - this.lastTime) / 1000, 0.033);
    this.lastTime = time;
    this.levelTime += dt;
    this.damageCooldown -= dt;
    this.player.update(dt, this.keys, this.level.platforms);
    this.checkCollectibles();
    this.checkHazards();
    this.checkInteractable();
    this.checkCompletion();
    this.renderer.render(this.level, this.player, this.levelTime);
    this.updateHUD();
    requestAnimationFrame((nextTime) => this.loop(nextTime, runId));
  }

  checkCollectibles() {
    for (const item of this.level.collectibles) {
      if (item.collected) continue;
      const dx = this.player.x + this.player.w / 2 - item.x;
      const dy = this.player.y + this.player.h / 2 - item.y;
      if (Math.sqrt(dx * dx + dy * dy) < 38) {
        item.collected = true;
        const objective = this.level.objectives.find((entry) => entry.id === "collect-3");
        if (objective) objective.count = Math.min(objective.target, objective.count + 1);
        this.audio.interact();
      }
    }
  }

  checkHazards() {
    if (this.damageCooldown > 0) return;
    for (const hazard of this.level.hazards) {
      if (this.player.x + this.player.w > hazard.x && this.player.x < hazard.x + hazard.w &&
          this.player.y + this.player.h > hazard.y - 8 && this.player.y < hazard.y + hazard.h) {
        this.integrity -= 22;
        this.damageCooldown = 1.15;
        this.audio.damage();
        this.player.vy = -360;
        this.player.vx = this.player.x < hazard.x ? -220 : 220;
        if (this.integrity <= 0) this.gameOver();
        break;
      }
    }
  }

  objectiveDone(id) {
    const objective = this.level.objectives.find((entry) => entry.id === id);
    return objective ? objective.count >= objective.target : false;
  }

  checkInteractable() {
    this.nearInteractable = null;
    if (this.completed) return;
    for (const item of this.level.interactables) {
      if (item.active) continue;
      const px = this.player.x + this.player.w / 2;
      const py = this.player.y + this.player.h / 2;
      const ix = item.x + item.w / 2;
      const iy = item.y + item.h / 2;
      if (Math.abs(px - ix) < 72 && Math.abs(py - iy) < 68) {
        if (!item.requires || this.objectiveDone(item.requires)) this.nearInteractable = item;
        break;
      }
    }
    const prompt = document.getElementById("interaction-prompt");
    if (this.nearInteractable) {
      document.getElementById("prompt-action-text").textContent = this.nearInteractable.label;
      prompt.classList.remove("hidden");
    } else {
      prompt.classList.add("hidden");
    }
  }

  interact(item) {
    if (item.requires && !this.objectiveDone(item.requires)) return;
    item.active = true;
    const objective = this.level.objectives.find((entry) => entry.id === item.id);
    if (objective) objective.count = objective.target;
    this.audio.success();
    this.nearInteractable = null;
  }

  checkCompletion() {
    if (this.completed) return;
    if (this.level.objectives.every((objective) => objective.count >= objective.target)) {
      this.completed = true;
      this.running = false;
      window.setTimeout(() => this.showComplete(), 500);
    }
  }

  showComplete() {
    const minutes = Math.floor(this.levelTime / 60).toString().padStart(2, "0");
    const seconds = Math.floor(this.levelTime % 60).toString().padStart(2, "0");
    document.getElementById("complete-title").textContent = `${this.level.sector} CLEARED`;
    document.getElementById("complete-summary").textContent =
      `${this.level.name} stabilized. ${this.level.subtitle}.`;
    document.getElementById("complete-time").textContent = `${minutes}:${seconds}`;
    document.getElementById("complete-integrity").textContent = `${Math.max(0, Math.round(this.integrity))}%`;
    document.getElementById("complete-systems").textContent =
      `${this.level.objectives.length}/${this.level.objectives.length}`;
    const nextButton = document.getElementById("btn-next-level");
    nextButton.textContent = this.levelIndex === LEVELS.length - 1
      ? "COMPLETE FINAL EXTRACTION"
      : "DESCEND TO NEXT SECTOR";
    document.getElementById("screen-complete").classList.remove("hidden");
  }

  gameOver() {
    this.running = false;
    document.getElementById("hud-controls").classList.add("hidden");
    document.getElementById("interaction-prompt").classList.add("hidden");
    document.getElementById("screen-gameover").classList.remove("hidden");
  }

  updateHUD() {
    if (!this.level) return;
    document.getElementById("hud-level-badge").textContent = this.level.sector;
    document.getElementById("hud-mission-title").textContent = this.level.name;
    const completedCount = this.level.objectives.filter((objective) =>
      objective.count >= objective.target).length;
    const progress = Math.round((completedCount / this.level.objectives.length) * 100);
    document.getElementById("hud-progress-text").textContent = `${progress}%`;
    document.getElementById("hud-progress-fill").style.width = `${progress}%`;
    const list = document.getElementById("hud-objectives");
    list.innerHTML = this.level.objectives.map((objective) => {
      const done = objective.count >= objective.target;
      const text = objective.target > 1 && objective.id === "collect-3"
        ? `${objective.label} (${objective.count}/${objective.target})`
        : objective.label;
      return `<li class="${done ? "done" : ""}"><span class="obj-dot"></span>${text}</li>`;
    }).join("");
    document.getElementById("hud-integrity-fill").style.width = `${Math.max(0, this.integrity)}%`;
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.game = new Game();
});
