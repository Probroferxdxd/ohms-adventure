export const ACADEMIC_CARDS = [
  {
    text: "Una medición con multímetro registra 2,0 A en un circuito de 6 Ω conectado a 12 V.",
    kind: "evidence",
    why: "Incluye magnitudes medibles y condiciones concretas; puede verificarse con instrumentos.",
  },
  {
    text: "En una simulación ideal, al duplicar V con R fija, I también se duplica.",
    kind: "evidence",
    why: "Es un resultado reproducible del modelo de Ohm, aunque no es medición experimental.",
  },
  {
    text: "La corriente convencional circula del polo positivo al negativo por el circuito externo.",
    kind: "evidence",
    why: "Es una convención física aceptada y verificable mediante modelos de circuitos.",
  },
  {
    text: "La electricidad es la invención más maravillosa de la humanidad.",
    kind: "opinion",
    why: "Expresa una valoración personal sin ser verdadera o falsa mediante una medición.",
  },
  {
    text: "Prefiero las lámparas LED porque su luz me parece agradable.",
    kind: "opinion",
    why: "Describe una preferencia personal.",
  },
  {
    text: "Ahorrar energía es importante para mi comunidad.",
    kind: "opinion",
    why: "Es una valoración; se puede argumentar, pero no es en sí un dato medido.",
  },
  {
    text: "Una resistencia mayor siempre hace que circule más corriente.",
    kind: "unsupported",
    why: "Contradice I = V/R cuando el voltaje se mantiene constante.",
  },
  {
    text: "Un cable más grueso produce energía gratis.",
    kind: "unsupported",
    why: "No hay evidencia y contradice la conservación de la energía.",
  },
  {
    text: "La corriente se consume por completo al pasar por una bombilla.",
    kind: "unsupported",
    why: "En un circuito en serie la corriente es la misma a través de los elementos; la energía se transfiere.",
  },
];
export const ACADEMIC_TYPES = [
  "calculation",
  "simulation",
  "component-selection",
  "social-impact",
  "argumentation",
  "evidence-classification",
];
