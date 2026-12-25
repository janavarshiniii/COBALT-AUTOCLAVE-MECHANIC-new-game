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
    this.paused = false;
    this.unlocked = Number(localStorage.getItem("cobalt-unlocked") || 1);
    this.completedLevels = JSON.parse(localStorage.getItem("cobalt-completed") || "[]");
    this.carryingCell = false;
    this.pressure = 46;
    this.pipeRouteStep = 0;
    this.chamberPressures = [48, 48, 48, 48];
    this.repairStep = 0;
    this.energyStep = 0;
    this.checkpoint = null;
    this.inventory = [];
    this.footstepTimer = 0;
    this.checkpoint = null;
    this.inventory = [];
    this.footstepTimer = 0;
    this.tremorPhase = 0;
    this.tremorActive = false;
    this.tremorTimer = 8;
    this.energyStep = 0;
    this.settings = {
      audio: localStorage.getItem("cobalt-audio") !== "false",
      shake: localStorage.getItem("cobalt-shake") !== "false"
    };
    this.bindUI();
    this.buildLevelCards();
  }

  bindUI() {
    document.getElementById("btn-start-game").addEventListener("click", () => {
      this.audio.ensure();
      this.showLevelSelect();
    });
    document.getElementById("btn-level-back").addEventListener("click", () => this.showHome());
    document.getElementById("btn-how-to").addEventListener("click", () => this.openModal("screen-how"));
    document.getElementById("btn-pause-how").addEventListener("click", () => this.openModal("screen-how"));
    document.getElementById("btn-settings").addEventListener("click", () => this.openModal("screen-settings"));
    document.querySelectorAll("[data-close]").forEach((button) => {
      button.addEventListener("click", () => document.getElementById(button.dataset.close).classList.add("hidden"));
    });
    document.getElementById("btn-pipe-close").addEventListener("click", () => this.closePipePuzzle());
    document.querySelectorAll(".pipe-node").forEach((button) => {
      button.addEventListener("click", () => this.routePipe(button.dataset.pipe, button));
    });
    document.getElementById("btn-repair-close").addEventListener("click", () => this.closeRepairPuzzle());
    document.querySelectorAll(".repair-node").forEach((button) => {
      button.addEventListener("click", () => this.repairConnection(button.dataset.repair, button));
    });
    document.getElementById("btn-energy-close").addEventListener("click", () => this.closeEnergyPuzzle());
    document.querySelectorAll(".energy-node").forEach((button) => {
      button.addEventListener("click", () => this.activateEnergyNode(button.dataset.energy, button));
    });
    document.getElementById("btn-pause").addEventListener("click", () => this.pause());
    document.getElementById("btn-resume").addEventListener("click", () => this.resume());
    document.getElementById("btn-restart-level").addEventListener("click", () => {
      document.getElementById("pause-menu").classList.add("hidden");
      this.startLevel(this.levelIndex);
    });
    document.getElementById("btn-checkpoint").addEventListener("click", () => {
      document.getElementById("pause-menu").classList.add("hidden");
      this.restartCheckpoint();
    });
    document.getElementById("btn-home").addEventListener("click", () => {
      this.running = false;
      this.runId += 1;
      document.getElementById("pause-menu").classList.add("hidden");
      this.hideGameHUD();
      this.showHome();
    });
    document.getElementById("btn-next-level").addEventListener("click", () => {
      document.getElementById("screen-complete").classList.add("hidden");
      this.startLevel(this.levelIndex + 1);
    });
    document.getElementById("btn-retry-level").addEventListener("click", () => {
      document.getElementById("screen-gameover").classList.add("hidden");
      this.restartCheckpoint();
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
    document.getElementById("setting-audio").addEventListener("change", (event) => {
      this.settings.audio = event.target.checked;
      this.audio.muted = !event.target.checked;
      localStorage.setItem("cobalt-audio", String(event.target.checked));
    });
    document.getElementById("setting-shake").addEventListener("change", (event) => {
      this.settings.shake = event.target.checked;
      localStorage.setItem("cobalt-shake", String(event.target.checked));
    });
    document.getElementById("setting-audio").checked = this.settings.audio;
    document.getElementById("setting-shake").checked = this.settings.shake;

    window.addEventListener("keydown", (event) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) event.preventDefault();
      if (event.code === "Escape") {
        if (!document.getElementById("pause-menu").classList.contains("hidden")) this.resume();
        else if (this.running) this.pause();
        return;
      }
      this.keys[event.code] = true;
      if (event.code === "KeyE" && this.running && this.nearInteractable) this.interact(this.nearInteractable);
      if (event.code === "KeyR" && this.running) this.startLevel(this.levelIndex);
    });
    window.addEventListener("keyup", (event) => {
      this.keys[event.code] = false;
    });
  }

  openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  showHome() {
    this.running = false;
    this.runId += 1;
    document.getElementByById("home-screen").classList.remove("hidden");
    document.getElementById("level-select-screen").classList.add("hidden");
    document.querySelectorAll(".hud-panel, #hud-controls, #interaction-prompt").forEach((element) =>
      element.classList.add("hidden"));
  }

  hideGameHUD() {
    document.querySelectorAll(".hud-panel, #hud-controls, #interaction-prompt").forEach((element) =>
      element.classList.add("hidden"));
  }

  showLevelSelect() {
    this.buildLevelCards();
    document.getElementById("home-screen").classList.add("hidden");
    document.getElementById("level-select-screen").classList.remove("hidden");
  }

  buildLevelCards() {
    const grid = document.getElementById("level-grid");
    const cards = [
      ["POWER CONDUIT", "Restore primary mine power and activate the relay.", "EASY", "#29d9f3", "#10283a"],
      ["PRESSURE CONTROL", "Route steam, repair leaks, and activate three chambers.", "MEDIUM", "#f29a3f", "#382819"],
      ["MAGNETIC ORE ZONE", "Stabilize cobalt magnets and restore the autoclave.", "CHALLENGING", "#8b5cf6", "#24213a"],
      ["COLLAPSED PLANT", "Repair machinery, balance pressure, and reopen the plant.", "CHALLENGING", "#ffb44a", "#30271e"],
      ["DEEP CORE CHAMBER", "Restore the core through power, steam, pressure, and magnetic systems.", "FINAL", "#ff4d8d", "#3a1c25"]
    ];
    const completedCount = this.completedLevels.length;
    document.getElementById("total-progress").textContent =
      `${Math.round((completedCount / LEVELS.length) * 100)}%`;

    grid.innerHTML = cards.map((card, index) => {
      const locked = index + 1 > this.unlocked;
      const completed = this.completedLevels.includes(index);
      const difficulty = index < 2 ? 2 : index < 4 ? 3 : 4;
      return `<button class="level-card ${locked ? "locked" : ""}" data-level="${index}"
        style="--card-accent:${card[3]};--card-dark:${card[4]}">
        <div class="level-art"><span class="level-index">0${index + 1}</span></div>
        <h3>${card[0]}</h3>
        <p class="mission">${card[1]}</p>
        <div class="level-meta">
          <span class="difficulty">${card[2]}</span>
          <div class="difficulty-bars">${[1,2,3,4].map((n) =>
            `<i class="${n <= difficulty ? "on" : ""}"></i>`).join("")}</div>
        </div>
        <span class="status-tag">${locked ? "LOCKED" : completed ? "COMPLETE" : "AVAILABLE"}</span>
      </button>`;
    }).join("");

    grid.querySelectorAll(".level-card").forEach((card) => {
      card.addEventListener("click", () => {
        const index = Number(card.dataset.level);
        if (index + 1 <= this.unlocked) {
          this.audio.ensure();
          this.startLevel(index);
        }
      });
    });
  }

  pause() {
    if (!this.running) return;
    this.paused = true;
    this.running = false;
    document.getElementById("pause-menu").classList.remove("hidden");
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.running = true;
    document.getElementById("pause-menu").classList.add("hidden");
    this.lastTime = performance.now();
    const runId = this.runId;
    requestAnimationFrame((time) => this.loop(time, runId));
  }

  closePipePuzzle() {
    document.getElementById("screen-pipe-puzzle").classList.add("hidden");
    if (!this.running) {
      this.running = true;
      this.lastTime = performance.now();
      const runId = this.runId;
      requestAnimationFrame((time) => this.loop(time, runId));
    }
  }

  routePipe(name, button) {
    if (!["pressure-facility", "deep-core"].includes(this.level.id)) return;
    const sequence = ["left", "center", "right"];
    const feedback = document.getElementById("pipe-feedback");
    if (name === sequence[this.pipeRouteStep]) {
      button.classList.add("routed");
      this.pipeRouteStep += 1;
      if (this.pipeRouteStep === sequence.length) {
        feedback.textContent = "NETWORK COMPLETE — steam routing is stable.";
        feedback.className = "pipe-feedback success";
        const objective = this.level.objectives.find((entry) => entry.id === "pipe-route");
        if (objective) objective.count = objective.target;
        const consoleItem = this.level.interactables.find((entry) => entry.id === "pipe-route");
        if (consoleItem) consoleItem.active = true;
        this.audio.success();
        this.saveCheckpoint();
        window.setTimeout(() => this.closePipePuzzle(), 600);
      } else {
        feedback.textContent = `Node ${this.pipeRouteStep + 1} ready. Route ${sequence[this.pipeRouteStep].toUpperCase()} next.`;
      }
    } else {
      feedback.textContent = `Incorrect route. Start at LEFT and then proceed CENTER → RIGHT.`;
      feedback.className = "pipe-feedback warning";
      this.pipeRouteStep = 0;
      document.querySelectorAll(".pipe-node").forEach((node) => node.classList.remove("routed"));
      this.audio.damage();
    }
  }

  repairConnection(name, button) {
    if (this.level.id !== "magnetic-ore") return;
    const sequence = ["cyan", "violet", "emerald"];
    const feedback = document.getElementById("repair-feedback");
    if (name === sequence[this.repairStep]) {
      button.classList.add("repaired");
      this.repairStep += 1;
      if (this.repairStep === sequence.length) {
        feedback.textContent = "ALL THREE CONNECTIONS RESTORED.";
        feedback.className = "pipe-feedback success";
        const objective = this.level.objectives.find((entry) => entry.id === "repair-puzzle");
        if (objective) objective.count = objective.target;
        const consoleItem = this.level.interactables.find((entry) => entry.id === "repair-puzzle");
        if (consoleItem) consoleItem.active = true;
        this.audio.success();
        this.saveCheckpoint();
        window.setTimeout(() => this.closeRepairPuzzle(), 700);
      } else {
        feedback.textContent = `Connection ${this.repairStep + 1} ready: C${this.repairStep + 1}.`;
      }
    } else {
      feedback.textContent = "Incorrect connection. Reset and start C1 → C2 → C3.";
      feedback.className = "pipe-feedback warning";
      this.repairStep = 0;
      document.querySelectorAll(".repair-node").forEach((node) => node.classList.remove("repaired"));
      document.querySelectorAll(".energy-node").forEach((node) => node.classList.remove("activated"));
      this.audio.damage();
    }
  }

  closeRepairPuzzle() {
    document.getElementById("screen-repair-puzzle").classList.add("hidden");
    if (!this.running) {
      this.running = true;
      this.lastTime = performance.now();
      const runId = this.runId;
      requestAnimationFrame((time) => this.loop(time, runId));
    }
  }

  activateEnergyNode(name, button) {
    if (this.level.id !== "deep-core") return;
    const sequence = ["a", "b", "c", "d"];
    const feedback = document.getElementById("energy-feedback");
    if (name === sequence[this.energyStep]) {
      button.classList.add("activated");
      this.energyStep += 1;
      if (this.energyStep === sequence.length) {
        feedback.textContent = "ALL FOUR ENERGY NODES SYNCHRONIZED.";
        feedback.className = "pipe-feedback success";
        const objective = this.level.objectives.find((entry) => entry.id === "energy-puzzle");
        if (objective) objective.count = objective.target;
        const consoleItem = this.level.interactables.find((entry) => entry.id === "energy-puzzle");
        if (consoleItem) consoleItem.active = true;
        this.audio.success();
        this.saveCheckpoint();
        window.setTimeout(() => this.closeEnergyPuzzle(), 700);
      } else {
        feedback.textContent = `Node ${sequence[this.energyStep].toUpperCase()} is ready.`;
      }
    } else {
      feedback.textContent = "Incorrect sequence. Restart with Node A.";
      feedback.className = "pipe-feedback warning";
      this.energyStep = 0;
      document.querySelectorAll(".energy-node").forEach((node) => node.classList.remove("activated"));
      this.audio.damage();
    }
  }

  closeEnergyPuzzle() {
    document.getElementById("screen-energy-puzzle").classList.add("hidden");
    if (!this.running) {
      this.running = true;
      this.lastTime = performance.now();
      const runId = this.runId;
      requestAnimationFrame((time) => this.loop(time, runId));
    }
  }

  cloneLevel(level) {
    return JSON.parse(JSON.stringify(level));
  }

  startLevel(index) {
    if (index >= LEVELS.length) {
      document.getElementById("screen-complete").classList.add("hidden");
      document.getElementById("hud-controls").classList.add("hidden");
      document.getElementById("interaction-prompt").classList.add("hidden");
      this.hideGameHUD();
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
    this.paused = false;
    this.nearInteractable = null;
    this.carryingCell = false;
    this.pressure = 46;
    this.pipeRouteStep = 0;
    this.chamberPressures = [48, 48, 48, 48];
    this.repairStep = 0;
    document.querySelectorAll(".pipe-node").forEach((node) => node.classList.remove("routed"));
    document.querySelectorAll(".repair-node").forEach((node) => node.classList.remove("repaired"));
    document.getElementById("pipe-feedback").textContent = "Route node 1 first.";
    document.getElementById("pipe-feedback").className = "pipe-feedback";
    document.getElementById("repair-feedback").textContent = "Press the three connections in order: C1 → C2 → C3.";
    document.getElementById("repair-feedback").className = "pipe-feedback";
    document.getElementById("tremor-warning").classList.add("hidden");
    document.getElementById("home-screen").classList.add("hidden");
    document.getElementById("level-select-screen").classList.add("hidden");
    document.getElementById("screen-start").classList.add("hidden");
    document.getElementById("screen-complete").classList.add("hidden");
    document.getElementById("screen-gameover").classList.add("hidden");
    document.getElementById("hud-top-left").classList.remove("hidden");
    document.getElementById("hud-top-right").classList.remove("hidden");
    document.getElementById("pressure-hud").classList.remove("hidden");
    document.getElementById("machine-hud").classList.remove("hidden");
    document.getElementById("sector-map").classList.remove("hidden");
    document.getElementById("inventory-hud").classList.remove("hidden");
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
    this.footstepTimer -= dt;
    if (this.player.onGround && Math.abs(this.player.vx) > 20 && this.footstepTimer <= 0) {
      this.audio.footstep();
      this.footstepTimer = 0.32;
    }
    this.checkCollectibles();
    this.checkHazards();
    this.checkMagneticObstacles();
    this.updateTremors(dt);
    this.updateConveyor(dt);
    this.checkInteractable();
    this.updateLevelPressure(dt);
    this.updatePressureFacility(dt);
    this.updateMagneticPressure(dt);
    this.updateCollapsedPressure(dt);
    this.updateDeepCorePressure(dt);
    this.checkCompletion();
    this.renderer.render(this.level, this.player, this.levelTime, this.carryingCell);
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
        const itemType = item.type || (item.id?.includes("component") ? "repair-kit" :
          item.id?.includes("power") ? "power-cell" :
          item.id?.includes("kit") ? "repair-kit" : "stabilizer");
        if (!this.inventory.includes(itemType)) this.inventory.push(itemType);
        if (this.level.id === "magnetic-ore" || this.level.id === "collapsed-plant") {
          const objective = this.level.objectives.find((entry) => entry.id === "components");
          if (objective) objective.count = Math.min(objective.target, objective.count + 1);
        } else if (this.level.id === "abandoned-mine" && item.id === "power-cell") {
          this.carryingCell = true;
          const objective = this.level.objectives.find((entry) => entry.id === "power-cell");
          if (objective) objective.count = objective.target;
        } else {
          const objective = this.level.objectives.find((entry) => entry.id === "collect-3");
          if (objective) objective.count = Math.min(objective.target, objective.count + 1);
        }
        this.audio.interact();
        this.saveCheckpoint();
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

  checkMagneticObstacles() {
    if (!["magnetic-ore", "deep-core"].includes(this.level.id) || this.damageCooldown > 0) return;
    for (const obstacle of this.level.movingObstacles) {
      obstacle.x = obstacle.baseX + Math.sin(this.levelTime * obstacle.speed) * obstacle.range;
      if (this.player.x + this.player.w > obstacle.x - obstacle.w / 2 &&
          this.player.x < obstacle.x + obstacle.w / 2 &&
          this.player.y + this.player.h > obstacle.y - obstacle.h / 2 &&
          this.player.y < obstacle.y + obstacle.h / 2) {
        this.integrity -= 12;
        this.damageCooldown = 1.25;
        this.player.vy = -300;
        this.audio.damage();
        if (this.integrity <= 0) this.gameOver();
        break;
      }
    }
  }

  objectiveDone(id) {
    const objective = this.level.objectives.find((entry) => entry.id === id);
    return objective ? objective.count >= objective.target : false;
  }

  updateLevelPressure(dt) {
    if (this.level.id !== "abandoned-mine") return;
    if (this.objectiveDone("generator") && !this.objectiveDone("valve-a")) {
      this.pressure += dt * 3;
    } else if (this.objectiveDone("valve-a") && !this.objectiveDone("valve-b")) {
      this.pressure += dt * 8;
    } else if (this.objectiveDone("valve-b")) {
      this.pressure -= dt * 4;
    }
    this.pressure = Math.max(20, Math.min(96, this.pressure));
  }

  updatePressureFacility(dt) {
    if (this.level.id !== "pressure-facility") return;
    for (let i = 0; i < 3; i++) {
      const switchDone = this.objectiveDone(["switch-a", "switch-b", "switch-c"][i]);
      const repairDone = this.objectiveDone(["repair-a", "repair-b", "repair-c"][i]);
      const trayDone = this.objectiveDone(["tray-a", "tray-b", "tray-c"][i]);
      if (switchDone && !repairDone) this.chamberPressures[i] += dt * (8 + i * 2);
      else if (repairDone && !trayDone) this.chamberPressures[i] -= dt * 2;
      else if (trayDone) this.chamberPressures[i] = 58;
      this.chamberPressures[i] = Math.max(20, Math.min(96, this.chamberPressures[i]));
    }
  }

  updateMagneticPressure(dt) {
    if (this.level.id !== "magnetic-ore") return;
    if (this.objectiveDone("magnet") && !this.objectiveDone("autoclave")) this.pressure += dt * 4;
    else if (this.objectiveDone("autoclave") && !this.objectiveDone("tray-b")) this.pressure -= dt * 2;
    else if (this.objectiveDone("tray-b")) this.pressure = 58;
    this.pressure = Math.max(20, Math.min(96, this.pressure));
  }

  updateCollapsedPressure(dt) {
    if (this.level.id !== "collapsed-plant") return;
    const switchIds = ["switch-a", "switch-b", "switch-c", "switch-d"];
    for (let i = 0; i < 3; i++) {
      const switchActive = switchIds.some((id) => this.objectiveDone(id));
      if (switchActive && !this.objectiveDone("tray-a")) this.chamberPressures[i] += dt * (3 + i);
      else if (this.objectiveDone("tray-a")) this.chamberPressures[i] -= dt * 1.5;
      if (this.objectiveDone("tray-b")) this.chamberPressures[i] = 58;
      this.chamberPressures[i] = Math.max(20, Math.min(96, this.chamberPressures[i]));
    }
  }

  updateDeepCorePressure(dt) {
    if (this.level.id !== "deep-core") return;
    const stages = ["generator", "energy-puzzle", "pipe-route", "magnetic"];
    for (let i = 0; i < 4; i++) {
      if (this.objectiveDone(stages[i]) && !this.objectiveDone("chambers")) {
        this.chamberPressures[i] += dt * (4 + i * 1.5);
      } else if (this.objectiveDone("chambers") && !this.objectiveDone("sterilization")) {
        this.chamberPressures[i] -= dt * 2.5;
      } else if (this.objectiveDone("sterilization")) {
        this.chamberPressures[i] = 58;
      }
      this.chamberPressures[i] = Math.max(20, Math.min(96, this.chamberPressures[i]));
    }
  }

  updateTremors(dt) {
    if (this.level.id !== "collapsed-plant") return;
    this.tremorTimer -= dt;
    const warning = document.getElementById("tremor-warning");
    if (!this.tremorActive && this.tremorTimer <= 3) {
      this.tremorActive = true;
      warning.classList.remove("hidden");
      this.audio.warning();
    }
    if (this.tremorActive) {
      document.getElementById("tremor-countdown").textContent =
        this.tremorTimer > 0 ? "MOVE TO COVER" : "TREMOR ACTIVE";
      if (this.tremorTimer <= 0) {
        warning.classList.add("hidden");
        this.integrity -= 4;
        this.tremorActive = false;
        this.tremorTimer = 12;
        this.player.vx += this.player.facing * -70;
      }
    }
  }

  updateConveyor(dt) {
    if (this.level.id !== "collapsed-plant" || !this.level.conveyor) return;
    if (!this.objectiveDone("conveyor")) return;
    const belt = this.level.conveyor;
    if (this.player.onGround &&
        this.player.x + this.player.w > belt.x &&
        this.player.x < belt.x + belt.w &&
        this.player.y + this.player.h >= belt.y &&
        this.player.y + this.player.h <= belt.y + 12) {
      this.player.x += belt.speed * dt;
    }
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

    if (this.level.id === "deep-core") {
      if (item.id === "energy-puzzle") {
        document.getElementById("screen-energy-puzzle").classList.remove("hidden");
        this.running = false;
        return;
      }
      if (item.id === "pipe-route") {
        document.getElementById("screen-pipe-puzzle").classList.remove("hidden");
        this.running = false;
        return;
      }
      if (item.id === "chambers" || item.id === "sterilization") {
        const outOfBalance = this.chamberPressures.some((value) => value < 42 || value > 72);
        if (outOfBalance) {
          this.integrity -= 12;
          this.audio.damage();
          return;
        }
        this.chamberPressures = [58, 58, 58, 58];
      }
    }

    if (this.level.id === "collapsed-plant" && item.id.startsWith("tray-")) {
      const outOfBalance = this.chamberPressures.some((value) => value < 42 || value > 72);
      if (outOfBalance) {
        this.integrity -= 10;
        this.audio.damage();
        return;
      }
      this.chamberPressures = [58, 58, 58];
    }

    if (this.level.id === "magnetic-ore") {
      if (item.id === "repair-puzzle") {
        document.getElementById("screen-repair-puzzle").classList.remove("hidden");
        this.running = false;
        return;
      }
      if (item.id.startsWith("tray-")) {
        if (this.pressure < 42 || this.pressure > 68) {
          this.integrity -= 8;
          this.audio.damage();
          return;
        }
        this.pressure = 58;
      }
    }

    if (["pressure-facility", "collapsed-plant", "deep-core"].includes(this.level.id)) {
      if (item.id === "pipe-route") {
        document.getElementById("screen-pipe-puzzle").classList.remove("hidden");
        this.running = false;
        return;
      }
      if (item.id.startsWith("tray-")) {
        const index = item.id.endsWith("a") ? 0 : item.id.endsWith("b") ? 1 : 2;
        if (this.chamberPressures[index] < 42 || this.chamberPressures[index] > 72) {
          this.integrity -= 10;
          this.audio.damage();
          return;
        }
        this.chamberPressures[index] = 58;
      }
    }

    if (this.level.id === "abandoned-mine") {
      if (item.id === "generator") {
        if (!this.carryingCell) return;
        this.carryingCell = false;
        this.pressure = 50;
      }
      if (item.id === "valve-a") this.pressure = Math.max(this.pressure, 58);
      if (item.id === "valve-b") {
        if (!this.objectiveDone("valve-a")) return;
        this.pressure = 62;
      }
      if (item.id === "tray") {
        if (this.pressure < 40 || this.pressure > 70) {
          this.integrity -= 8;
          this.audio.damage();
          return;
        }
        this.pressure = 56;
      }
    }

    item.active = true;
    const objective = this.level.objectives.find((entry) => entry.id === item.id);
    if (objective) objective.count = objective.target;
    this.audio.success();
    this.audio.machine();
    this.nearInteractable = null;
    this.saveCheckpoint();
  }

  saveCheckpoint() {
    if (!this.level || !this.player) return;
    this.checkpoint = {
      x: this.player.x,
      y: this.player.y,
      objectives: this.level.objectives.map((objective) => ({ id: objective.id, count: objective.count })),
      interactables: this.level.interactables.map((item) => ({ id: item.id, active: item.active })),
      collectibles: this.level.collectibles.map((item) => ({ id: item.id, collected: item.collected })),
      pressure: this.pressure,
      chamberPressures: [...this.chamberPressures],
      inventory: [...this.inventory],
      carryingCell: this.carryingCell
    };
  }

  restartCheckpoint() {
    if (!this.checkpoint) {
      this.startLevel(this.levelIndex);
      return;
    }
    this.player.x = this.checkpoint.x;
    this.player.y = this.checkpoint.y;
    this.pressure = this.checkpoint.pressure;
    this.chamberPressures = [...this.checkpoint.chamberPressures];
    this.inventory = [...this.checkpoint.inventory];
    this.carryingCell = this.checkpoint.carryingCell;
    for (const saved of this.checkpoint.objectives) {
      const objective = this.level.objectives.find((entry) => entry.id === saved.id);
      if (objective) objective.count = saved.count;
    }
    for (const saved of this.checkpoint.interactables) {
      const item = this.level.interactables.find((entry) => entry.id === saved.id);
      if (item) item.active = saved.active;
    }
    for (const saved of this.checkpoint.collectibles) {
      const item = this.level.collectibles.find((entry) => entry.id === saved.id);
      if (item) item.collected = saved.collected;
    }
    this.paused = false;
    this.running = true;
    this.lastTime = performance.now();
    const runId = this.runId;
    requestAnimationFrame((time) => this.loop(time, runId));
  }

  checkCompletion() {
    if (this.completed) return;
    if (this.level.objectives.every((objective) => objective.count >= objective.target)) {
      this.completed = true;
      this.running = false;
      this.audio.complete();
      window.setTimeout(() => this.showComplete(), 500);
    }
  }

  showComplete() {
    const minutes = Math.floor(this.levelTime / 60).toString().padStart(2, "0");
    const seconds = Math.floor(this.levelTime % 60).toString().padStart(2, "0");
    if (!this.completedLevels.includes(this.levelIndex)) {
      this.completedLevels.push(this.levelIndex);
      localStorage.setItem("cobalt-completed", JSON.stringify(this.completedLevels));
    }
    if (this.levelIndex + 2 > this.unlocked) {
      this.unlocked = Math.min(LEVELS.length, this.levelIndex + 2);
      localStorage.setItem("cobalt-unlocked", String(this.unlocked));
    }
    document.getElementById("complete-title").textContent = `${this.level.sector} CLEARED`;
    document.getElementById("complete-summary").textContent =
      `${this.level.name} stabilized. ${this.level.subtitle}.`;
    document.getElementById("complete-time").textContent = `${minutes}:${seconds}`;
    document.getElementById("complete-integrity").textContent = `${Math.max(0, Math.round(this.integrity))}%`;
    const collected = this.level.collectibles.filter((item) => item.collected).length;
    const score = Math.max(100, Math.round((this.integrity * 10) + (this.level.collectibles.length ? collected * 250 : 500) - this.levelTime * 2));
    document.getElementById("complete-score").textContent = score;
    document.getElementById("complete-collected").textContent =
      `${collected} / ${this.level.collectibles.length}`;
    document.getElementById("unlock-label").textContent =
      this.levelIndex === LEVELS.length - 1 ? "FINAL SECTOR" : "NEXT SECTOR";
    document.getElementById("complete-unlocked").textContent =
      this.levelIndex === LEVELS.length - 1 ? "COMPLETE" : "UNLOCKED";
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
    const current = this.level.objectives.find((objective) => objective.count < objective.target);
    document.getElementById("hud-current-objective").textContent =
      current ? (current.target > 1 ? `${current.label} (${current.count}/${current.target})` : current.label) : "Mission complete";

    let pressure = 34 + progress * 0.66;
    if (this.level.id === "abandoned-mine") pressure = this.pressure;
    if (["pressure-facility", "collapsed-plant", "deep-core"].includes(this.level.id)) {
      pressure = Math.round(this.chamberPressures.reduce((sum, value) => sum + value, 0) / 3);
    }
    if (this.level.id === "magnetic-ore") pressure = this.pressure;
    if (this.level.id === "collapsed-plant") {
      pressure = Math.round(this.chamberPressures.reduce((sum, value) => sum + value, 0) / 3);
    }
    if (this.level.id === "deep-core") {
      pressure = Math.round(this.chamberPressures.reduce((sum, value) => sum + value, 0) / 4);
    }
    document.getElementById("pressure-value").textContent = `${Math.round(pressure)}%`;
    document.getElementById("pressure-fill").style.width = `${pressure}%`;
    const pressureState = document.getElementById("pressure-state");
    if (pressure < 40) {
      pressureState.textContent = "LOW";
      pressureState.style.color = "var(--cyan)";
    } else if (pressure > 72) {
      pressureState.textContent = "HIGH";
      pressureState.style.color = "var(--red)";
    } else {
      pressureState.textContent = "SAFE";
      pressureState.style.color = "var(--emerald)";
    }
    const chamberGroup = document.getElementById("chamber-pressures");
    if (this.level.id === "pressure-facility") {
      chamberGroup.classList.remove("hidden");
      this.chamberPressures.forEach((value, index) => {
        document.getElementById(`chamber-pressure-${index + 1}`).style.width = `${value}%`;
      });
    } else {
      chamberGroup.classList.add("hidden");
    }

    const activeMachines = this.level.interactables.filter((item) => item.active).length;
    const machineStatus = document.getElementById("machine-status");
    machineStatus.textContent = activeMachines === this.level.interactables.length ? "ONLINE" : "STANDBY";
    machineStatus.style.color = activeMachines === this.level.interactables.length ? "var(--emerald)" : "var(--cyan)";
    document.querySelectorAll("#machine-lights i").forEach((light, index) =>
      light.classList.toggle("active", index < activeMachines));

    const mapPosition = Math.max(0, Math.min(94, (this.player.x / 1280) * 94));
    document.getElementById("map-player").style.left = `${mapPosition}%`;
    const list = document.getElementById("hud-objectives");
    list.innerHTML = this.level.objectives.map((objective) => {
      const done = objective.count >= objective.target;
      const text = objective.target > 1 && objective.id === "collect-3"
        ? `${objective.label} (${objective.count}/${objective.target})`
        : objective.label;
      return `<li class="${done ? "done" : ""}"><span class="obj-dot"></span>${text}</li>`;
    }).join("");
    document.getElementById("hud-integrity-fill").style.width = `${Math.max(0, this.integrity)}%`;
    document.getElementById("health-text").textContent = `${Math.max(0, Math.round(this.integrity))}%`;
    const inventory = document.getElementById("inventory-items");
    const labels = { "power-cell": "POWER CELL", "repair-kit": "REPAIR KIT", "stabilizer": "STABILIZER" };
    inventory.innerHTML = this.inventory.length
      ? this.inventory.map((item) => `<span title="${labels[item]}">${item === "power-cell" ? "⚡" : item === "repair-kit" ? "▣" : "◇"}</span>`).join("")
      : `<small>EMPTY</small>`;
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.game = new Game();
});
