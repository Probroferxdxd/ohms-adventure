import { GAME } from "../config.js";
import { overlaps } from "./Physics.js";
import { Camera } from "./Camera.js";
import { Player } from "../entities/Player.js";
import { Collectible } from "../entities/Collectible.js";
import { Enemy } from "../entities/Enemy.js";
import { Platform } from "../entities/Platform.js";
import { ElectricalPanel } from "../entities/ElectricalPanel.js";
import { Checkpoint } from "../entities/Checkpoint.js";
import { Door } from "../entities/Door.js";
import { ParticleSystem } from "../systems/ParticleSystem.js";
import { LEVELS } from "../levels/levels.js";
import { ChallengeDialog } from "../ui/ChallengeDialog.js";
export class Game {
  constructor(
    canvas,
    input,
    challengeManager,
    score,
    levelManager,
    assets,
    ui,
    inventory,
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = input;
    this.challenges = challengeManager;
    this.score = score;
    this.levels = levelManager;
    this.assets = assets;
    this.ui = ui;
    this.inventory = inventory;
    this.menuAudio = document.querySelector("#introAudio");
    this.levelAudio = document.querySelector("#levelAudio");
    this.devMode = false;
    this.devDeleteMode = false;
    this.devSelected = "solid";
    this.devSize = "64";
    this.devItems = [];
    this.devBindings = false;
    this.bindDeveloperEditor();
    this.camera = new Camera();
    this.particles = new ParticleSystem();
    this.state = "menu";
    this.levelIndex = 0;
    this.totalTime = 0;
    this.levelTime = 0;
    this.last = 0;
    this.accumulator = 0;
    this.raf = 0;
    this.runId = 0;
    this.toastTimer = 0;
    this.levelSolved = new Set();
    this.hud = {};
    this.bindHud();
    this.resize = () => {};
    this.loop = this.loop.bind(this);
    this.challengeDialog = new ChallengeDialog(ui, inventory, {
      energy: () => this.score.energy,
      lives: () => this.score.lives,
      check: (d, v) => this.challenges.check(d, v),
      onCorrect: (d, session) => this.resolveChallenge(d, session),
      onIncorrect: () => this.score.hit(performance.now() / 1000),
      onAssistance: (entry) => this.recordAssistance(entry),
      onClose: () => {
        if (this.state === "paused") this.resume();
      },
    });
  }
  bindHud() {
    for (const id of [
      "levelTag",
      "levelName",
      "levelConcept",
      "livesValue",
      "energyValue",
      "scoreValue",
      "objectiveText",
      "progressText",
      "progressBar",
      "timerValue",
      "gameToast",
      "worldPrompt",
    ])
      this.hud[id] = document.getElementById(id);
  }
  bindDeveloperEditor() {
    if (this.devBindings) return;
    this.devBindings = true;
    this.devToolbar = document.querySelector("#devToolbar");
    this.devStatus = document.querySelector("#devStatus");
    this.devObjectSelect = document.querySelector("#devObject");
    this.devSizeSelect = document.querySelector("#devSize");
    this.canvas.addEventListener("pointerdown", (event) => {
      if (!this.devMode || this.state !== "playing") return;
      const rect = this.canvas.getBoundingClientRect();
      const x = Math.round((this.camera.x + (event.clientX - rect.left) * (this.canvas.width / rect.width)) / 8) * 8;
      const y = Math.round((this.camera.y + (event.clientY - rect.top) * (this.canvas.height / rect.height)) / 8) * 8;
      if (this.devDeleteMode) this.deleteDeveloperItem(x, y);
      else this.placeDeveloperItem(x, y);
    });
    this.devObjectSelect?.addEventListener("change", () => { this.devSelected = this.devObjectSelect.value; });
    this.devSizeSelect?.addEventListener("change", () => { this.devSize = this.devSizeSelect.value; });
    document.querySelector("#devDelete")?.addEventListener("click", (event) => {
      this.devDeleteMode = !this.devDeleteMode;
      event.currentTarget.textContent = `BORRAR: ${this.devDeleteMode ? "SÍ" : "NO"}`;
    });
    document.querySelector("#devExport")?.addEventListener("click", () => this.exportDeveloperLevel());
    document.querySelector("#devClose")?.addEventListener("click", () => this.setDeveloperMode(false));
    document.querySelector("#devModeButton")?.addEventListener("click", () => {
      if (this.devMode && this.state !== "menu") this.showMenu();
      this.setDeveloperMode(!this.devMode);
    });
  }
  setDeveloperMode(enabled) {
    this.devMode = enabled;
    document.querySelector("#devModeButton")?.setAttribute("aria-pressed", String(enabled));
    if (!enabled) {
      this.devToolbar?.classList.add("hidden");
      if (this.state === "playing") this.showMenu();
      return;
    }
    this.devToolbar?.classList.remove("hidden");
    if (this.state === "menu") this.start(this.levelIndex, false);
    if (this.devStatus) this.devStatus.textContent = "Clic en el escenario para colocar. Los cambios se guardan en este navegador.";
  }
  developerStorageKey() { return `ohm-dev-level-${this.levelIndex}`; }
  loadDeveloperItems() {
    try { return JSON.parse(localStorage.getItem(this.developerStorageKey()) || "[]"); }
    catch { return []; }
  }
  saveDeveloperItems() {
    try { localStorage.setItem(this.developerStorageKey(), JSON.stringify(this.devItems)); }
    catch { if (this.devStatus) this.devStatus.textContent = "No se pudieron guardar los cambios."; }
  }
  applyDeveloperItems() {
    for (const item of this.devItems) {
      if (item.type === "solid" || item.type === "hazard" || item.type === "gate")
        this.platforms.push(new Platform({ x: item.x, y: item.y, w: item.w, h: item.h, kind: item.type, id: item.id || "" }));
      else if (item.type === "enemy") this.enemies.push(new Enemy(item.x, item.y));
      else if (item.type === "collectible") this.collectibles.push(new Collectible(item.x, item.y, item.id));
      else if (item.type === "panel") this.panel = new ElectricalPanel({ x: item.x, y: item.y, w: 60, h: 52 }, this.isChallengeSolved(this.level.challenge));
      else if (item.type === "checkpoint") this.checkpoints.push(new Checkpoint({ x: item.x, y: item.y }, this.checkpoints.length));
      else if (item.type === "exit") { this.door = new Door(item.x, item.y); this.level.exitX = item.x; this.level.exitY = item.y; }
      else if (item.type === "spawn") {
        this.level.start = { x: item.x, y: item.y };
        this.player.x = item.x;
        this.player.y = item.y;
        this.spawn = { x: item.x, y: item.y };
      }
    }
  }
  placeDeveloperItem(x, y) {
    const type = this.devSelected;
    const dimensions = this.devSize === "64x128" ? [64, 128] : this.devSize === "128" ? [128, 64] : this.devSize === "192" ? [192, 64] : [64, 64];
    const w = ["enemy", "collectible", "panel", "checkpoint", "exit", "spawn"].includes(type) ? 64 : dimensions[0];
    const h = ["enemy", "collectible", "panel", "checkpoint", "exit", "spawn"].includes(type) ? 64 : dimensions[1];
    if (type === "collectible") { x += w / 2; y += h / 2; }
    const item = { type, x: Math.max(0, Math.min(this.worldWidth - w, x)), y: Math.max(0, Math.min(this.worldHeight - h, y)), w, h, id: `dev-${Date.now()}` };
    this.devItems.push(item);
    this.saveDeveloperItems();
    this.reloadDeveloperLevel();
  }
  deleteDeveloperItem(x, y) {
    const index = this.devItems.findLastIndex((item) => x >= item.x && x <= item.x + (item.w || 64) && y >= item.y && y <= item.y + (item.h || 64));
    if (index < 0) { if (this.devStatus) this.devStatus.textContent = "Solo se borran objetos añadidos con el editor."; return; }
    this.devItems.splice(index, 1);
    this.saveDeveloperItems();
    this.reloadDeveloperLevel();
  }
  reloadDeveloperLevel() {
    const x = this.player?.x ?? this.level.start.x, y = this.player?.y ?? this.level.start.y;
    this.loadLevel();
    this.player.x = x; this.player.y = y;
    this.camera.follow(this.player, this.worldWidth, this.worldHeight);
    if (this.devStatus) this.devStatus.textContent = `${this.devItems.length} objetos del editor guardados en este nivel.`;
  }
  async exportDeveloperLevel() {
    const addedPlatforms = this.devItems
      .filter((item) => ["solid", "hazard", "gate"].includes(item.type))
      .map(({ type, x, y, w, h, id }) => ({ x, y, w, h, kind: type, id, solid: type === "solid" || type === "gate" }));
    const addedPanel = this.devItems.findLast((item) => item.type === "panel");
    const addedSpawn = this.devItems.findLast((item) => item.type === "spawn");
    const addedExit = this.devItems.findLast((item) => item.type === "exit");
    const data = {
      ...this.level,
      platforms: [...this.level.platforms, ...addedPlatforms],
      collectibles: [...this.level.collectibles, ...this.devItems.filter((item) => item.type === "collectible").map(({ x, y }) => ({ x, y }))],
      enemySpawns: [...(this.level.enemySpawns || []), ...this.devItems.filter((item) => item.type === "enemy").map(({ x, y }) => ({ x, y }))],
      checkpoints: [...this.level.checkpoints, ...this.devItems.filter((item) => item.type === "checkpoint").map(({ x, y }) => ({ x, y, active: false }))],
      panel: addedPanel ? { x: addedPanel.x, y: addedPanel.y, w: 60, h: 52 } : this.level.panel,
      start: addedSpawn ? { x: addedSpawn.x, y: addedSpawn.y } : this.level.start,
      exitX: addedExit?.x ?? this.level.exitX,
      exitY: addedExit?.y ?? this.level.exitY ?? 520,
    };
    const text = JSON.stringify(data, null, 2);
    try { await navigator.clipboard.writeText(text); if (this.devStatus) this.devStatus.textContent = "Nivel copiado al portapapeles en formato JSON."; }
    catch {
      window.prompt("Copia el JSON del nivel:", text);
      if (this.devStatus) this.devStatus.textContent = "Se abrió el JSON para copiarlo manualmente.";
    }
  }
  start(index = 0, newGame = true) {
    const previousLevel = this.levelIndex;
    if (this.state !== "menu" && previousLevel !== index)
      this.resetLevelProgress(previousLevel);
    this.stopLoop();
    this.stopMenuAudio();
    this.playLevelAudio();
    this.levelIndex = index;
    if (newGame) {
      this.score.reset();
      this.totalTime = 0;
      this.challenges.attempts = 0;
      this.challenges.correct = 0;
    }
    this.loadLevel(true);
    this.state = "playing";
    this.hideScreens();
    this.last = performance.now();
    this.runId++;
    this.raf = requestAnimationFrame(this.loop);
  }
  resume() {
    if (this.state !== "paused") return;
    this.state = "playing";
    this.last = performance.now();
    this.runId++;
    this.raf = requestAnimationFrame(this.loop);
  }
  pause() {
    if (this.state !== "playing") return;
    this.state = "paused";
    this.stopLoop();
  }
  stopLoop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  hideScreens() {
    document.querySelector("#startScreen").classList.add("hidden");
    document.querySelector("#gameScreen").classList.remove("hidden");
    requestAnimationFrame(() => {
      const width = Math.min(
        this.canvas.parentElement.getBoundingClientRect().width,
        GAME.width,
      );
      if (width > 0) {
        this.canvas.style.width = width + "px";
        this.canvas.style.height = width / (GAME.width / GAME.height) + "px";
      }
    });
  }
  showMenu() {
    this.resetLevelProgress(this.levelIndex);
    this.stopLoop();
    this.state = "menu";
    this.playMenuAudio();
    document.querySelector("#gameScreen").classList.add("hidden");
    document.querySelector("#startScreen").classList.remove("hidden");
  }
  playMenuAudio() {
    if (!this.menuAudio) return;
    this.stopLevelAudio();
    this.menuAudio
      .play()
      .then(() => this.updateMusicButton(!this.menuAudio.paused))
      .catch(() => this.updateMusicButton(false));
  }
  stopMenuAudio() {
    if (!this.menuAudio) return;
    this.menuAudio.pause();
    this.menuAudio.currentTime = 0;
    this.updateMusicButton(false);
  }
  playLevelAudio() {
    if (!this.levelAudio) return;
    this.levelAudio
      .play()
      .then(() => this.updateMusicButton(!this.levelAudio.paused))
      .catch(() => this.updateMusicButton(false));
  }
  stopLevelAudio() {
    if (!this.levelAudio) return;
    this.levelAudio.pause();
    this.levelAudio.currentTime = 0;
  }
  updateMusicButton(playing) {
    const button = document.querySelector("#menuMusicButton");
    if (!button) return;
    button.setAttribute("aria-pressed", String(playing));
    button.innerHTML = playing
      ? '<i class="fa-solid fa-volume-high" aria-hidden="true"></i> SILENCIAR MUSICA'
      : '<i class="fa-solid fa-volume-high" aria-hidden="true"></i> ACTIVAR MUSICA';
  }
  loadLevel(resetSolved = false) {
    const sourceLevel = LEVELS[this.levelIndex];
    this.level = {
      ...sourceLevel,
      start: { ...sourceLevel.start },
      platforms: sourceLevel.platforms.map((item) => ({ ...item })),
      collectibles: sourceLevel.collectibles.map((item) => ({ ...item })),
      checkpoints: sourceLevel.checkpoints.map((item) => ({ ...item })),
      panel: { ...sourceLevel.panel },
    };
    this.worldWidth = this.level.width;
    this.worldHeight = this.level.height;
    this.platforms = this.level.platforms.map((p) => new Platform({ ...p }));
    this.devItems = this.loadDeveloperItems();
    this.player = new Player(this.level.start.x, this.level.start.y);
    this.collectibles = this.level.collectibles.map((c, i) => {
      const item = new Collectible(c.x, c.y, `L${this.levelIndex}-bolt-${i}`);
      item.collected = this.inventory.collected.has(item.id);
      return item;
    });
    this.enemies = [];
    if (this.levelIndex === 0 || this.levelIndex === 3 || this.levelIndex === 4)
      this.enemies.push(new Enemy(this.level.width * 0.57, 580));
    for (const enemy of this.level.enemySpawns || [])
      this.enemies.push(new Enemy(enemy.x, enemy.y));
    this.checkpoints = this.level.checkpoints.map(
      (c, i) => new Checkpoint(c, i),
    );
    this.spawn = { x: this.level.start.x, y: this.level.start.y };
    this.checkpointSpawn = null;
    this.panel = new ElectricalPanel(
      this.level.panel,
      this.isChallengeSolved(this.level.challenge),
    );
    this.door = new Door(this.level.exitX, this.level.exitY ?? 520);
    this.applyDeveloperItems();
    this.mechanismActive =
      this.levelIndex < 4
        ? this.isChallengeSolved(this.level.challenge)
        : this.isChallengeSolved("mixed-r") &&
          this.isChallengeSolved("mixed-i") &&
          this.isChallengeSolved("mixed-p");
    this.levelTime = 0;
    this.accumulator = 0;
    this.updateHud();
  }
  resetLevelProgress(index) {
    const ids =
      index === 4
        ? ["mixed-r", "mixed-i", "mixed-p"]
        : [LEVELS[index]?.challenge].filter(Boolean);
    for (const id of ids) this.score.solved.delete(id);
    this.levelSolved.clear();
    try {
      const saved = JSON.parse(localStorage.getItem("ohm-solved") || "[]");
      localStorage.setItem(
        "ohm-solved",
        JSON.stringify(saved.filter((id) => !ids.includes(id))),
      );
    } catch {
      localStorage.removeItem("ohm-solved");
    }
  }
  isChallengeSolved(id) {
    return this.score.solved.has(id);
  }
  persistSolved(id) {
    this.score.solved.add(id);
  }
  resetMapOnDeath() {
    const checkpoint = this.checkpointSpawn;
    this.loadLevel();
    if (checkpoint) {
      this.spawn = { x: checkpoint.x, y: checkpoint.y };
      this.player.x = this.spawn.x;
      this.player.y = this.spawn.y;
      this.checkpoints[checkpoint.index].active = true;
    } else {
      this.player.x = this.spawn.x;
      this.player.y = this.spawn.y;
    }
    this.player.invulnerable = 1.7;
    this.updateHud();
  }
  loop(now) {
    if (this.state !== "playing") return;
    const elapsed = Math.min(0.05, (now - this.last) / 1000 || 0);
    this.last = now;
    this.levelTime += elapsed;
    this.totalTime += elapsed;
    this.accumulator += elapsed;
    let steps = 0;
    while (this.accumulator >= GAME.fixedStep && steps < 8) {
      this.update(GAME.fixedStep, now / 1000);
      this.accumulator -= GAME.fixedStep;
      steps++;
    }
    this.render(now / 1000);
    this.updateHud();
    if (this.state === "playing") this.raf = requestAnimationFrame(this.loop);
  }
  update(dt, now) {
    for (const platform of this.platforms) {
      if (platform.kind === "gate") {
        if (this.levelIndex === 4) {
          const phase = {
            guardian1: "mixed-r",
            guardian2: "mixed-i",
            guardian3: "mixed-p",
          }[platform.id];
          platform.solid = !this.isChallengeSolved(phase);
        } else platform.solid = !this.mechanismActive;
      }
    }
    this.player.update(dt, this.input, this.platforms, now);
    this.player.x = Math.max(
      0,
      Math.min(this.worldWidth - this.player.hitbox.w, this.player.x),
    );
    this.particles.update(dt);
    this.panel.update(dt);
    for (const c of this.collectibles) c.update(dt);
    for (const e of this.enemies) e.update(dt);
    this.camera.follow(this.player, this.worldWidth, this.worldHeight);
    for (const item of this.collectibles) {
      if (
        !item.collected &&
        !this.inventory.collected.has(item.id) &&
        overlaps(this.player.hitbox, {
          x: item.x - 10,
          y: item.y - 12,
          w: 20,
          h: 24,
        })
      ) {
        item.collected = true;
        if (this.inventory.markCollected(item.id)) {
          this.score.collect();
          this.notify("+1 Energy Bolt · +5 puntos", "#ffd764");
        }
        this.particles.burst(item.x, item.y, "#ffd764", 10);
      }
    }
    for (const cp of this.checkpoints)
      if (
        overlaps(this.player.hitbox, { x: cp.x, y: cp.y, w: cp.w, h: cp.h }) &&
        !cp.active
      ) {
        for (const other of this.checkpoints) other.active = false;
        cp.active = true;
        this.spawn = { x: cp.x, y: cp.y - 42 };
        this.checkpointSpawn = { ...this.spawn, index: cp.index };
        this.notify("PUNTO DE CONTROL ACTIVADO", "#76e9a4");
      }
    for (const p of this.platforms)
      if (p.kind === "hazard" && overlaps(this.player.hitbox, p)) {
        this.damage(now);
        break;
      }
    for (const e of this.enemies)
      if (overlaps(this.player.hitbox, e)) {
        if (
          this.player.vy > 100 &&
          this.player.y + this.player.hitbox.h - e.y < 20
        ) {
          e.base = -1000;
          this.player.vy = -340;
          this.score.add(150);
          this.particles.burst(e.x + 16, e.y, "#ff667c", 10);
        } else this.damage(now);
      }
    if (this.player.y > this.worldHeight + 100) this.damage(now, true);
    if (overlaps(this.player.hitbox, this.panel) && !this.panel.activated)
      this.hud.worldPrompt.classList.remove("hidden");
    else this.hud.worldPrompt.classList.add("hidden");
    if (this.input.consume("e")) {
      if (overlaps(this.player.hitbox, this.panel))
        this.openChallenge(this.currentChallenge());
      else if (overlaps(this.player.hitbox, this.door)) {
        if (this.levelIndex < 4 && this.mechanismActive) this.completeLevel();
        else if (this.levelIndex === 4 && this.mechanismActive) this.victory();
      }
    }
    if (this.input.consume("escape")) this.openPause();
    if (this.input.consume("r")) this.restartLevel();
    this.input.endFrame();
    if (this.toastTimer > 0) this.toastTimer -= dt;
    if (this.score.lives <= 0) this.gameOver();
    if (
      this.levelIndex === 4 &&
      this.isChallengeSolved("mixed-p") &&
      this.isChallengeSolved("mixed-i") &&
      this.isChallengeSolved("mixed-r")
    )
      this.mechanismActive = true;
  }
  currentChallenge() {
    if (this.levelIndex !== 4) return this.challenges.get(this.level.challenge);
    for (const id of ["mixed-r", "mixed-i", "mixed-p"])
      if (!this.isChallengeSolved(id)) return this.challenges.get(id);
    return this.challenges.get("mixed-p");
  }
  damage(now, fall = false) {
    if (this.player.invulnerable > 0 || !this.score.hit(now)) return;
    this.resetMapOnDeath();
    if (this.score.lives > 0)
      this.notify(
        "Â¡Cuidado! Reapareces en el Ãºltimo punto seguro.",
        "#ff8a98",
      );
  }
  restartLevel() {
    this.score.lives = Math.max(1, this.score.lives);
    this.loadLevel();
    this.state = "playing";
    this.last = performance.now();
    this.runId++;
    this.raf = requestAnimationFrame(this.loop);
  }
  notify(message, color) {
    this.hud.gameToast.textContent = message;
    this.hud.gameToast.style.color = color;
    this.hud.gameToast.classList.remove("hidden");
    this.toastTimer = 2.1;
  }
  updateHud() {
    if (!this.level || !this.hud.levelName) return;
    this.hud.levelTag.textContent = `NIVEL ${String(this.levelIndex + 1).padStart(2, "0")}`;
    this.hud.levelName.textContent = this.level.name;
    this.hud.levelConcept.textContent = this.level.concept;
    this.hud.livesValue.innerHTML =
      Array.from(
        { length: Math.max(0, this.score.lives) },
        () => '<i class="fa-solid fa-heart" aria-hidden="true"></i>',
      ).join(" ") || "0";
    this.hud.energyValue.textContent = String(this.score.energy).padStart(
      2,
      "0",
    );
    this.hud.scoreValue.textContent = String(this.score.score).padStart(4, "0");
    this.hud.objectiveText.textContent =
      this.levelIndex === 4
        ? this.mechanismActive
          ? "Alcanza el polo negativo."
          : "Resuelve la siguiente fase del guardián."
        : this.isChallengeSolved(this.level.challenge)
          ? "Avanza hasta la salida del nivel."
          : this.level.objective;
    const progress = Math.min(
      100,
      Math.floor((this.player.x / this.level.exitX) * 100),
    );
    this.hud.progressText.textContent = `${progress}%`;
    this.hud.progressBar.style.width = `${progress}%`;
    const sec = Math.floor(this.totalTime),
      mm = String(Math.floor(sec / 60)).padStart(2, "0"),
      ss = String(sec % 60).padStart(2, "0");
    this.hud.timerValue.textContent = `${mm}:${ss}`;
    this.hud.gameToast.classList.toggle("hidden", this.toastTimer <= 0);
  }
  render(time) {
    const c = this.ctx;
    c.clearRect(0, 0, GAME.width, GAME.height);
    this.drawBackground(c, time);
    c.save();
    c.translate(-this.camera.x, -this.camera.y);
    for (const p of this.platforms)
      p.draw(c, time, p.kind === "gate" ? !p.solid : this.mechanismActive);
    this.drawCircuit(c, time);
    this.panel.draw(c, time);
    this.door.draw(c, this.mechanismActive, time);
    for (const cp of this.checkpoints) cp.draw(c, time);
    for (const item of this.collectibles) item.draw(c);
    for (const e of this.enemies) e.draw(c);
    this.player.draw(c, this.assets, time);
    this.particles.draw(c);
    c.restore();
    if (this.toastTimer > 0) {
    }
  }
  drawBackground(c, time) {
    const g = c.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, "#0c1428");
    g.addColorStop(1, "#080d19");
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 720);
    const colors = {
        blue: "#2867ac",
        green: "#2c9b77",
        purple: "#7855b6",
        amber: "#b1782e",
        boss: "#8645c5",
      },
      color = colors[this.level.theme] || "#2867ac";
    c.save();
    c.globalAlpha = 0.26;
    c.strokeStyle = color;
    c.lineWidth = 2.5;
    const offset = (-this.camera.x * 0.25) % 180;
    for (let x = offset - 180; x < 1400; x += 180) {
      c.beginPath();
      c.moveTo(x, 90);
      c.lineTo(x + 60, 90);
      c.lineTo(x + 60, 180);
      c.lineTo(x + 150, 180);
      c.lineTo(x + 150, 260);
      c.stroke();
      c.beginPath();
      c.arc(x + 150, 260, 4, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 0.17;
    for (let x = 0; x < 1280; x += 40)
      for (let y = 0; y < 720; y += 40) {
        if ((x + y) % 120 === 0) {
          c.fillStyle = "#7e98c4";
          c.fillRect(x, y, 2, 2);
        }
      }
    c.restore();
    for (let i = 0; i < 20; i++) {
      const x =
        (i * 137 - this.camera.x * 0.1 + this.levelTime * 8) %
        (this.worldWidth || 1280);
      const sx = x - this.camera.x;
      if (sx > -10 && sx < 1290) {
        c.globalAlpha = 0.35 + Math.sin(time * 2 + i) * 0.25;
        c.fillStyle = i % 3 ? "#62d8ef" : "#ffd764";
        c.fillRect(sx, ((i * 71 + Math.sin(time + i) * 12) % 570) + 20, 2, 2);
      }
    }
    c.globalAlpha = 1;
  }
  drawCircuit(c, time) {
    c.save();
    c.strokeStyle = this.mechanismActive ? "#8affbd" : "#6f9ed8";
    c.lineWidth = 4;
    c.shadowBlur = this.mechanismActive ? 16 : 9;
    c.shadowColor = this.mechanismActive ? "#70f0a5" : "#6ca6f2";
    const points = [
      [0, 610],
      [this.level.challengeX + 90, 610],
      [this.level.mechanismX, 610],
      [this.level.exitX, 610],
    ];
    for (let i = 0; i < points.length - 1; i++) {
      const [x, y] = points[i],
        [nx, ny] = points[i + 1];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(nx, y);
      c.stroke();
    }
    if (this.levelIndex === 1) {
      const rxs = [450, 1050, 1650];
      for (const x of rxs) {
        c.fillStyle = "#263a58";
        c.fillRect(x, 587, 76, 36);
        c.strokeStyle = "#73d4e4";
        c.strokeRect(x, 587, 76, 36);
        c.strokeStyle = "#ffd764";
        for (let k = 0; k < 3; k++) c.fillRect(x + 15 + k * 16, 587, 4, 36);
      }
    }
    if (this.levelIndex === 2) {
      c.strokeStyle = this.mechanismActive ? "#72f0a6" : "#42577a";
      c.beginPath();
      c.moveTo(460, 760);
      c.lineTo(570, 390);
      c.lineTo(2380, 760);
      c.stroke();
      c.beginPath();
      c.moveTo(500, 760);
      c.lineTo(2600, 390);
      c.lineTo(2660, 760);
      c.stroke();
    }
    if (this.levelIndex === 4) {
      const gx = this.level.mechanismX;
      for (let i = 0; i < 3; i++) {
        const active = this.isChallengeSolved(
          ["mixed-r", "mixed-i", "mixed-p"][i],
        );
        c.fillStyle = active ? "#6be89d" : "#852d9b";
        c.shadowColor = active ? "#6be89d" : "#d856f6";
        c.shadowBlur = 12;
        c.fillRect(gx + i * 58, 440, 42, 44);
        c.fillStyle = "#f3dcff";
        c.font = "14px monospace";
        c.fillText(String(3 - i), gx + 17 + i * 58, 467);
      }
      if (this.mechanismActive) {
        c.fillStyle = "#c379ff";
        c.shadowColor = "#bd70ff";
        c.shadowBlur = 26;
        c.fillRect(this.level.exitX + 5, 550, 35, 70);
      }
    }
    c.restore();
  }
  openPause() {
    this.pause();
    this.ui.open(
      `<p class="dialog-kicker">PAUSA</p><h2 id="dialogTitle">El viaje espera.</h2><p class="dialog-lead">TÃ³mate un momento. Volt estÃ¡ a salvo.</p><div class="dialog-actions"><button id="continueButton" class="button button-primary button-small">CONTINUAR</button><button id="restartButton" class="button button-outline button-small">REINICIAR NIVEL</button><button id="controlsButton" class="button button-outline button-small">CONSULTAR CONTROLES</button><button id="menuButton" class="button button-outline button-small">MENÃ PRINCIPAL</button></div>`,
      () => {
        if (this.state === "paused") this.resume();
      },
    );
    document.querySelector("#continueButton").onclick = () => this.ui.close();
    document.querySelector("#restartButton").onclick = () => {
      this.ui.close();
      this.restartLevel();
    };
    document.querySelector("#controlsButton").onclick = () => {
      this.ui.open(
        `<p class="dialog-kicker">CONTROLES</p><h2 id="dialogTitle">Comandos de Volt</h2><div class="concept-list"><div><b>A / â Â· D / â</b><p>Moverse por el circuito.</p></div><div><b>W / â / ESPACIO</b><p>Saltar. El salto admite un pequeÃ±o margen de tiempo para responder mejor.</p></div><div><b>E</b><p>Usar un panel elÃ©ctrico cercano.</p></div><div><b>ESC Â· R</b><p>Pausar el juego Â· reiniciar el nivel.</p></div></div><button id="backPause" class="button button-outline button-small">VOLVER</button>`,
        () => this.openPause(),
      );
      document.querySelector("#backPause").onclick = () => this.ui.close();
    };
    document.querySelector("#menuButton").onclick = () => {
      this.ui.close();
      this.showMenu();
    };
  }
  completeLevel() {
    this.pause();
    this.levels.markCompleted(this.levelIndex);
    const next = this.levelIndex + 1,
      bonus = this.score.lostLives ? 0 : 250;
    this.score.add(bonus);
    this.levels.saveRecord(this.levelIndex, this.score.score);
    this.levels.unlock(next);
    const isLast = next >= LEVELS.length;
    this.ui.open(
      `<p class="dialog-kicker">${isLast ? "Â¡CIRCUITO COMPLETADO!" : "NIVEL COMPLETADO"}</p><h2 id="dialogTitle">${isLast ? "La corriente llegÃ³ a su destino." : "Â¡Buen trabajo, Volt!"}</h2><p class="dialog-lead">${this.level.name} Â· ${this.level.concept}</p><div class="end-stats"><div><small>PUNTUACIÃN</small><b>${this.score.score}</b></div><div><small>DESAFÃOS CORRECTOS</small><b>${this.challenges.correct}</b></div><div><small>TIEMPO DE PARTIDA</small><b>${Math.floor(this.totalTime / 60)}:${String(Math.floor(this.totalTime % 60)).padStart(2, "0")}</b></div><div><small>VIDAS RESTANTES</small><b>${this.score.lives} â¥</b></div></div><div class="solution-box">${!this.score.lostLives ? "Bono de recorrido sin perder vidas: +250 puntos. " : ""}Concepto aprendido: ${this.level.concept}. ${isLast ? "Volt representa el sentido convencional de la corriente, del polo positivo al negativo. En metales, los electrones se desplazan en sentido contrario." : ""}</div><div class="dialog-actions"><button id="nextLevel" class="button button-primary button-small">${isLast ? "VER VICTORIA" : "SIGUIENTE NIVEL"} â</button><button id="menuButton" class="button button-outline button-small">MENÃ</button></div>`,
      () => {
        if (this.state === "paused") this.resume();
      },
    );
    document.querySelector("#nextLevel").onclick = () => {
      this.ui.close();
      if (isLast) this.victory();
      else this.start(next, false);
    };
    document.querySelector("#menuButton").onclick = () => {
      this.ui.close();
      this.showMenu();
    };
  }
  victory() {
    this.pause();
    this.levels.markCompleted(this.levelIndex);
    this.state = "victory";
    this.levels.saveRecord(this.levelIndex, this.score.score);
    this.ui.open(
      `<p class="dialog-kicker">RUTA COMPLETADA Â· 5/5 NIVELES</p><h2 id="dialogTitle">Â¡Circuito completado!</h2><p class="dialog-lead">La corriente convencional viajÃ³ desde el polo positivo hasta el polo negativo.</p><div class="formula">(+) ââ 12 V ââ Î© ââ (â) Â· CIRCUITO CERRADO</div><div class="end-stats"><div><small>PUNTUACIÃN FINAL</small><b>${this.score.score}</b></div><div><small>ENERGÃA RECOGIDA</small><b>${this.score.energy} â¡</b></div><div><small>DESAFÃOS CORRECTOS</small><b>${this.challenges.correct}</b></div><div><small>TIEMPO TOTAL</small><b>${Math.floor(this.totalTime / 60)}:${String(Math.floor(this.totalTime % 60)).padStart(2, "0")}</b></div></div><p class="dialog-lead">Aprendiste sobre la ley de Ohm, resistencias en serie y paralelo, potencia y circuitos mixtos. Volt representa el sentido convencional de la corriente; en un metal, los electrones se mueven en sentido contrario.</p><div class="dialog-actions"><button id="againButton" class="button button-primary button-small">JUGAR DE NUEVO</button><button id="menuButton" class="button button-outline button-small">MENÃ PRINCIPAL</button></div>`,
      () => {},
    );
    document.querySelector("#againButton").onclick = () => {
      this.ui.close();
      this.start(0);
    };
    document.querySelector("#menuButton").onclick = () => {
      this.ui.close();
      this.showMenu();
    };
  }
  gameOver() {
    if (this.state === "gameover") return;
    this.pause();
    this.state = "gameover";
    this.ui.open(
      `<p class="dialog-kicker">SIN ENERGÃA</p><h2 id="dialogTitle">Volt necesita una recarga.</h2><p class="dialog-lead">Tu progreso en los desafÃ­os ya resueltos se conserva. Intenta otra vez desde el Ãºltimo punto de control.</p><div class="dialog-actions"><button id="retryButton" class="button button-primary button-small">REINTENTAR NIVEL</button><button id="menuButton" class="button button-outline button-small">MENÃ PRINCIPAL</button></div>`,
      () => {},
    );
    document.querySelector("#retryButton").onclick = () => {
      this.ui.close();
      this.score.lives = 3;
      this.loadLevel();
      this.startRunning();
    };
    document.querySelector("#menuButton").onclick = () => {
      this.ui.close();
      this.showMenu();
    };
  }
  startRunning() {
    this.state = "playing";
    this.last = performance.now();
    this.runId++;
    this.raf = requestAnimationFrame(this.loop);
  }
  openChallenge(challenge) {
    this.pause();
    this.challengeDialog.open(challenge, {
      level: String(this.levelIndex + 1).padStart(2, "0"),
    });
  }
  recordAssistance(entry) {
    try {
      const records = JSON.parse(
        localStorage.getItem("ohm-challenge-records") || "[]",
      );
      records.push({
        type: "assistance",
        challengeId: entry.challenge.id,
        key: entry.key,
        participant: entry.participant,
        at: new Date().toISOString(),
      });
      localStorage.setItem("ohm-challenge-records", JSON.stringify(records));
    } catch {}
    this.updateHud();
  }
  resolveChallenge(data, session = {}) {
    if (this.isChallengeSolved(data.id)) return;
    this.score.solve(data.id);
    this.persistSolved(data.id);
    this.mechanismActive =
      this.levelIndex < 4
        ? true
        : this.isChallengeSolved("mixed-r") &&
          this.isChallengeSolved("mixed-i") &&
          this.isChallengeSolved("mixed-p");
    if (data.id === "mixed-r") this.level.challenge = "mixed-i";
    else if (data.id === "mixed-i") this.level.challenge = "mixed-p";
    this.panel.activated =
      this.levelIndex === 4
        ? !(
            this.isChallengeSolved("mixed-r") &&
            this.isChallengeSolved("mixed-i") &&
            this.isChallengeSolved("mixed-p")
          )
        : true;
    this.updateHud();
    this.notify(
      this.levelIndex === 4
        ? `ESCUDO ${this.isChallengeSolved("mixed-r") + this.isChallengeSolved("mixed-i") + this.isChallengeSolved("mixed-p")}/3 DESACTIVADO`
        : "MECANISMO ACTIVADO",
      "#70f0a5",
    );
    this.particles.burst(this.level.mechanismX, 550, "#70f0a5", 24);
    if (this.levelIndex === 4 && this.mechanismActive) {
      this.door.x = this.level.exitX;
      this.notify("¡GUARDIÁN DERROTADO! ALCANZA EL POLO NEGATIVO.", "#cc8aff");
    }
    try {
      const records = JSON.parse(
        localStorage.getItem("ohm-challenge-records") || "[]",
      );
      records.push({
        type: "challenge",
        challengeId: data.id,
        correct: true,
        answer: session.answer,
        identifiedData: session.data,
        procedure: session.work,
        interpretation: session.interpretation,
        justification: session.justification,
        assistance: session.assists,
        at: new Date().toISOString(),
      });
      localStorage.setItem("ohm-challenge-records", JSON.stringify(records));
    } catch {}
  }
}
