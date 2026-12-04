export const ITEMS = {
  energy_bolt: {
    id: "energy_bolt",
    name: "Energy Bolt",
    category: "currency",
    rarity: "Común",
    color: "#ffd764",
    description: "Moneda ficticia del juego para comprar asistencia.",
    function: "+1 energía y +5 puntos.",
  },
  formula_chip: {
    id: "formula_chip",
    name: "Formula Chip",
    category: "skill",
    rarity: "Poco común",
    color: "#55e6ed",
    description:
      "Revela la relación científica apropiada sin dar el resultado.",
    function: "Revela la fórmula del desafío.",
  },
  evidence_chip: {
    id: "evidence_chip",
    name: "Evidence Chip",
    category: "skill",
    rarity: "Poco común",
    color: "#ff9c62",
    description:
      "Muestra información científica para apoyar tu propio razonamiento.",
    function: "Consulta evidencia relevante sin revelar la respuesta.",
  },
};

export const ASSISTANCE = {
  data: { label: "Identificar datos", cost: 3 },
  formula: { label: "Revelar fórmula", cost: 5 },
  eliminate: { label: "Descartar alternativa", cost: 4 },
  hint: { label: "Pista de razonamiento", cost: 6 },
  evidence: { label: "Consultar evidencia", cost: 8 },
};
