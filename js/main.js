import { GAME, PLAYER_SPRITE } from "./config.js";
import { Input } from "./core/Input.js";
import { AssetManager } from "./core/AssetManager.js";
import { Game } from "./core/Game.js";
import { ChallengeManager } from "./systems/ChallengeManager.js";
import { ScoreManager } from "./systems/ScoreManager.js";
import { InventoryManager } from "./systems/InventoryManager.js";
import { LevelManager } from "./systems/LevelManager.js";
import { UIManager } from "./systems/UIManager.js";
import { CHALLENGES } from "./data/challenges.js";
import { LEVELS } from "./levels/levels.js";
import { openAcademic, openLibrary, openResults } from "./systems/AcademicManager.js";
const canvas = document.querySelector("#gameCanvas"),
  ctx = canvas.getContext("2d"),
  ui = new UIManager(),
  input = new Input(),
  assets = new AssetManager(),
  challenges = new ChallengeManager(CHALLENGES),
  inventory = new InventoryManager(),
  score = new ScoreManager(inventory),
  levels = new LevelManager(),
  game = new Game(canvas, input, challenges, score, levels, assets, ui, inventory);
async function prepareAssets() {
  if (PLAYER_SPRITE.enabled) {
    const image = await assets.loadImage("volt", PLAYER_SPRITE.src);
    if (!image)
      console.info(
        "No se pudo cargar el sprite de Volt; se usará el bloque Canvas de respaldo.",
      );
  }
}
prepareAssets();
game.playMenuAudio();
document.querySelector("#menuMusicButton")?.addEventListener("click", () => {
  const activeAudio = game.state === "playing" || game.state === "paused"
    ? game.levelAudio
    : game.menuAudio;
  if (activeAudio?.paused) {
    if (activeAudio === game.levelAudio) game.playLevelAudio();
    else game.playMenuAudio();
  } else if (activeAudio === game.levelAudio) {
    game.stopLevelAudio();
    game.updateMusicButton(false);
  } else {
    game.stopMenuAudio();
  }
});
function showLevels() {
  const options = LEVELS.map(
    (level, i) =>
      `<button class="level-option" data-level="${i}" ${levels.isUnlocked(i) ? "" : "disabled"}><span><b>${String(i + 1).padStart(2, "0")} · ${level.name}</b><small>${level.concept}</small></span><em>${levels.hasPassed(i) ? "SUPERADO" : levels.isUnlocked(i) ? "JUGAR" : '<i class="fa-solid fa-lock" aria-hidden="true"></i>'}</em></button>`,
  ).join("");
  ui.open(
    `<p class="dialog-kicker">RUTA DEL CIRCUITO</p><h2 id="dialogTitle">Selecciona un nivel</h2><p class="dialog-lead">Completa los desafíos para desbloquear el siguiente sector.</p><div class="level-list">${options}</div>`,
    () => {},
  );
  document.querySelectorAll("[data-level]").forEach((button) =>
    button.addEventListener("click", () => {
      const index = Number(button.dataset.level);
      if (levels.isUnlocked(index)) {
        ui.close();
        game.start(index);
      }
    }),
  );
}
function showHow() {
  ui.open(
    `<p class="dialog-kicker">GUÍA DE INICIO</p><h2 id="dialogTitle">Cómo jugar</h2><p class="dialog-lead">Volt es una carga positiva que representa el sentido convencional de la corriente eléctrica: del polo positivo al negativo. En los metales, los electrones se mueven en sentido contrario.</p><div class="concept-list"><div><b>Muévete por el escenario</b><p>Usa A/D o las flechas. Salta con W, flecha arriba o espacio. Los bordes y las plataformas requieren saltos precisos.</p></div><div><b>Activa los circuitos</b><p>Acércate a un panel eléctrico y pulsa E. Resuelve su cálculo para transformar el escenario.</p></div><div><b>Cuida tus vidas</b><p>Evita trampas y enemigos. Los puntos de control guardan tu lugar de reaparición. Las respuestas incorrectas te permiten seguir intentando sin perder vidas.</p></div><div><b>Recoge energía</b><p>Los rayos aumentan tu puntuación. Cada ocho rayos consigues una vida extra.</p></div></div><button id="startFromGuide" class="button button-primary button-small">ENTENDIDO</button>`,
    () => {},
  );
  document.querySelector("#startFromGuide").onclick = () => {
    ui.close();
    game.start(0);
  };
}
function showConcepts() {
  ui.open(
    `<p class="dialog-kicker">CUADERNO DE VOLT</p><h2 id="dialogTitle">Conceptos eléctricos</h2><div class="concept-list"><div><b>Ley de Ohm</b><p>Relaciona voltaje, corriente y resistencia: V = I × R.</p></div><div><b>Resistencias en serie</b><p>La resistencia equivalente es la suma: Rₜ = R₁ + R₂ + …</p></div><div><b>Resistencias en paralelo</b><p>Se suman los inversos: 1/Rₜ = 1/R₁ + 1/R₂ + …</p></div><div><b>Potencia eléctrica</b><p>P = V × I. La energía transferida en un tiempo t es E = P × t.</p></div><div><b>Sentido de la corriente</b><p>La corriente convencional se define como el flujo de cargas positivas. En un cable metálico, los electrones se desplazan hacia el polo positivo.</p></div></div>`,
    () => {},
  );
}
document
  .querySelector("#playButton")
  .addEventListener("click", () => game.start(0));
document.querySelector("#levelsButton").addEventListener("click", showLevels);
document
  .querySelector("#pauseButton")
  .addEventListener("click", () => game.openPause());
document.querySelector("#howButton").addEventListener("click", showHow);
document
  .querySelector("#conceptButton")
  .addEventListener("click", showConcepts);
document.querySelector("#libraryButton")?.addEventListener("click", () => openLibrary(ui));
document.querySelector("#resultsButton")?.addEventListener("click", () => openResults(ui));
const labButton = document.createElement("button");
labButton.className = "button button-outline button-small";
labButton.textContent = "LABORATORIO ACADÉMICO";
labButton.addEventListener("click", () => {
  const wasPlaying = game.state === "playing";
  if (wasPlaying) game.pause();
  openAcademic(ui);
  if (wasPlaying) ui.onClose = () => { if (game.state === "paused") game.resume(); };
});
document.querySelector(".hero-actions")?.append(labButton);
function fitCanvas() {
  const box = canvas.parentElement.getBoundingClientRect();
  if (box.width <= 0) return;
  const width = Math.min(box.width, GAME.width);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${width / (GAME.width / GAME.height)}px`;
}
window.addEventListener("resize", fitCanvas);
fitCanvas();
document.addEventListener("visibilitychange", () => {
  if (document.hidden && game.state === "playing") game.openPause();
});
window.addEventListener("error", (event) =>
  console.error("Ohm Adventure:", event.message),
);
