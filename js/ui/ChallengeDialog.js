import { renderCircuitDiagram } from "../renderers/CircuitDiagram.js";
import { ASSISTANCE } from "../data/items.js";

const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const aid = {
  data: "data_crystal",
  formula: "formula_chip",
  hint: "hint_chip",
  evidence: "evidence_chip",
  shield: "protection_shield",
};
const criteria = [
  "Identifica los datos y la incógnita",
  "Escribe el procedimiento",
  "Interpreta el resultado",
  "Justifica tu decisión científica",
];

export class ChallengeDialog {
  constructor(ui, inventory, callbacks = {}) {
    this.ui = ui;
    this.inventory = inventory;
    this.callbacks = callbacks;
    this.sessions = new Map();
  }
  getSession(challenge) {
    if (!this.sessions.has(challenge.id))
      this.sessions.set(challenge.id, {
        answer: "",
        data: "",
        work: "",
        interpretation: "",
        justification: "",
        assists: new Set(),
        state: "idle",
        hintIndex: 0,
        shield: false,
      });
    return this.sessions.get(challenge.id);
  }
  open(challenge, meta = {}) {
    const unknowns = {
      ohm: "V",
      series: "Rₜ",
      parallel: "Rₜ",
      power: "P",
      "mixed-r": "Rₜ",
      "mixed-i": "Iₜ",
      "mixed-p": "Pₜ",
    };
    const solveHints = {
      ohm: "Despeja V: multiplica la corriente por la resistencia.",
      series: "Suma las resistencias conectadas en serie.",
      parallel: "Suma los inversos y luego calcula el inverso de esa suma.",
      power: "Usa los valores conocidos en P = V × I.",
      "mixed-r": "Reduce primero el grupo en paralelo; luego súmalo a R₁.",
      "mixed-i": "Despeja la corriente con el voltaje de la fuente y Rₜ.",
      "mixed-p": "Usa el voltaje de la fuente y la corriente total.",
    };
    this.challenge = {
      ...challenge,
      unknown: challenge.unknown || unknowns[challenge.id] || "?",
      solveHint: challenge.solveHint || solveHints[challenge.id],
      interpretation: challenge.interpretation || challenge.solution,
    };
    this.meta = meta;
    this.session = this.getSession(challenge);
    this.render();
  }
  render() {
    const d = this.challenge,
      s = this.session,
      done = s.state === "correct" || s.state === "completed";
    const params = d.values.map((v) => `<span>${esc(v)}</span>`).join("");
    const assist = ["data", "formula", "hint", "evidence", "shield"].filter(
      (k) =>
        k !== "evidence" || d.type === "argument" || d.type === "calculation",
    );
    const cards = assist
      .map((k) => {
        const cfg = ASSISTANCE[k] || { label: "Activar escudo", cost: 10 },
          item = aid[k],
          qty = item ? this.inventory.getQuantity(item) : 0,
          enough = qty > 0 || this.inventory.canAfford(cfg.cost),
          used = s.assists.has(k) || (k === "shield" && s.shield);
        return `<button class="assist-option ${used ? "used" : ""}" data-assist="${k}" ${used || !enough || done ? "disabled" : ""}><span>${esc(cfg.label)}</span><small>${used ? "ACTIVADA" : qty ? `USAR GRATIS · ${qty} disponible(s)` : `${cfg.cost} ⚡`}</small></button>`;
      })
      .join("");
    const formulaHelp =
      d.solveHint ||
      `Despeja ${d.unknown || "la incógnita"} en ${d.formula}. Sustituye los valores con sus unidades.`;
    const hint =
      d.hints?.[Math.min(s.hintIndex, (d.hints?.length || 1) - 1)] ||
      d.hint ||
      "Revisa cómo se relacionan los valores conocidos con la incógnita.";
    this.ui.open(
      `<section class="challenge-dialog state-${s.state}">
      <header class="challenge-head"><div><p class="dialog-kicker">TERMINAL CIENTÍFICO · NIVEL ${this.meta.level || ""}</p><h2 id="dialogTitle">${esc(d.title)}</h2><p class="challenge-topic">${esc(d.concept || d.topic || "Desafío científico")}</p></div><div class="challenge-head-stats"><span>⚡ ${this.callbacks.energy?.() ?? this.inventory.energy}</span><span>♥ ${this.callbacks.lives?.() ?? "—"}</span><button id="challengeClose" class="challenge-close" aria-label="Cerrar desafío">×</button></div></header>
      <div class="challenge-layout"><section class="challenge-main"><p class="challenge-question">${esc(d.question || d.description)}</p><div class="challenge-diagram">${renderCircuitDiagram(d, done, s.state === "incorrect")}</div><div class="challenge-parameters">${params}</div><section class="reference-formula"><small>FÓRMULA DE REFERENCIA</small><strong>${esc(d.formula)}</strong>
      <aside class="challenge-side"><section class="answer-card"><label for="challengeAnswer">RESPUESTA NUMÉRICA</label><div class="answer-row"><input id="challengeAnswer" inputmode="decimal" autocomplete="off" value="${esc(s.answer)}" placeholder="0.0" ${done ? "disabled" : ""}><span class="answer-unit">${esc(d.unit)}</span></div><button id="challengeCheck" class="button button-primary button-small" ${done ? "disabled" : ""}>COMPROBAR</button><p id="challengeFeedback" class="feedback ${s.state === "incorrect" ? "bad" : s.state === "correct" || s.state === "completed" ? "good" : ""}">${s.feedback ? esc(s.feedback) : done ? "Resultado correcto. El mecanismo respondió." : "Usa los datos y la fórmula para resolverlo."}</p></section><section class="assistance-terminal"><small>TERMINAL DE ASISTENCIA</small><div class="assistance-options">${cards}</div><div id="challengeReveal" class="challenge-reveal ${s.reveal ? "" : "hidden"}">${s.reveal ? esc(s.reveal) : ""}</div></section>${done ? `<section class="challenge-solution"><b>Procedimiento y significado</b><p>${esc(d.solution)}</p><p>${esc(d.interpretation || "El resultado corresponde al modelo eléctrico ideal descrito.")}</p></section>` : ""}<button id="challengeContinue" class="button button-outline button-small">${done ? "CONTINUAR" : "CERRAR Y VOLVER"}</button></aside></div>
    </section>`,
      () => {
        this.saveFields();
        this.callbacks.onClose?.();
      },
    );
    this.bind();
  }
  saveFields() {
    if (!this.session) return;
    for (const [field, key] of [
      ["data", "data"],
      ["work", "work"],
      ["interpretation", "interpretation"],
      ["justification", "justification"],
    ]) {
      const el = document.querySelector(`[data-field="${field}"]`);
      if (el) this.session[key] = el.value;
    }
    const num = document.querySelector("#challengeAnswer");
    if (num) this.session.answer = num.value;
  }
  bind() {
    const d = this.challenge,
      s = this.session;
    for (const el of document.querySelectorAll("[data-field]"))
      el.addEventListener("input", () => {
        s[el.dataset.field] = el.value;
      });
    const input = document.querySelector("#challengeAnswer");
    input?.addEventListener("input", () => {
      s.answer = input.value;
    });
    document.querySelector("#challengeClose").onclick = () => this.ui.close();
    document.querySelector("#challengeContinue").onclick = () =>
      this.ui.close();
    const check = () => this.checkAnswer();
    document.querySelector("#challengeCheck")?.addEventListener("click", check);
    input?.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        check();
      }
    });
    document
      .querySelectorAll(".academic-fields textarea")
      .forEach((el) =>
        el.addEventListener("keydown", (e) => e.stopPropagation()),
      );
    document
      .querySelectorAll("[data-assist]")
      .forEach((button) =>
        button.addEventListener("click", () =>
          this.useAssistance(button.dataset.assist),
        ),
      );
    if (!s.state || s.state === "idle") input?.focus();
  }
  useAssistance(key) {
    const s = this.session,
      d = this.challenge,
      cfg = ASSISTANCE[key] || { cost: 10 },
      item = aid[key];
    if (s.assists.has(key) || (key === "shield" && s.shield)) return;
    const consumable = item && this.inventory.hasItem(item);
    if (consumable) {
      if (!this.inventory.useItem(item, { id: d.id })) return;
    } else if (!this.inventory.spendEnergy(cfg.cost)) return;
    if (key === "shield") {
      s.shield = true;
      s.reveal =
        "Escudo activado: absorberá un error, pero tendrás que resolver el desafío.";
    } else {
      s.assists.add(key);
      const text =
        key === "data"
          ? d.dataHint ||
            `Datos: ${d.values.join("; ")}. Incógnita: ${d.unknown || "la indicada en el enunciado"}.`
          : key === "formula"
            ? d.solveHint ||
              `Despeja ${d.unknown || "la incógnita"} en ${d.formula} y sustituye los datos; no calcules el resultado todavía.`
            : key === "hint"
              ? d.hints?.[
                  Math.min(s.hintIndex++, (d.hints?.length || 1) - 1)
                ] ||
                d.hint ||
                "Relaciona cada valor conocido con la incógnita."
              : d.evidence ||
                "Modelo ideal: esta relación describe un cálculo teórico; no es una medición experimental.";
      s.reveal = text;
    }
    s.state = "assistance";
    this.callbacks.onAssistance?.({ challenge: d, key, participant: "local" });
    this.render();
  }
  checkAnswer() {
    const s = this.session,
      d = this.challenge;
    this.saveFields();
    const raw = s.answer.trim();
    if (!raw || !Number.isFinite(Number(raw.replace(",", ".")))) {
      s.state = "idle";
      s.feedback = "Escribe una respuesta numérica válida.";
      this.render();
      return;
    }
    const result = this.callbacks.check
      ? this.callbacks.check(d, raw)
      : Math.abs(Number(raw.replace(",", ".")) - d.answer) <=
          (d.tolerance ?? 0.01)
        ? { status: "correct" }
        : { status: "incorrect" };
    if (result.status !== "correct") {
      if (s.shield) {
        s.shield = false;
        s.state = "incorrect";
        s.feedback =
          "El escudo absorbió este error. Revisa el procedimiento y vuelve a intentarlo.";
      } else {
        s.state = "incorrect";
        s.feedback =
          "El resultado no coincide. Comprueba las unidades y la relación entre los valores.";
        this.callbacks.onIncorrect?.(d);
      }
      this.render();
      return;
    }
    s.state = "correct";
    s.feedback = "Correcto. El circuito responde a tu cálculo.";
    this.callbacks.onCorrect?.(d, { ...s, assists: [...s.assists] });
    this.render();
  }
}
