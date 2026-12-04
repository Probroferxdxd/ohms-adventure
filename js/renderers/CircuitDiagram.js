const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

export function renderCircuitDiagram(
  challenge,
  energized = false,
  incorrect = false,
) {
  const ink = energized ? "#4ADE80" : incorrect ? "#FB5374" : "#22D3EE";
  const resistors = challenge.values.filter((v) => /R[₁₂₃1-3]?\s*=/.test(v));
  const voltage = challenge.values.find((v) => /^V\s*=/.test(v))?.split('=').slice(1).join('=').trim() || '12 V';
  const topology =
    challenge.id === "parallel"
      ? "parallel"
      : challenge.id.startsWith("mixed-")
        ? "mixed"
        : challenge.id === "ohm"
          ? "simple"
          : "series";
  const tags = resistors;
  const component = (x, y, label, value) =>
    `<g><rect x="${x}" y="${y - 14}" width="92" height="28" rx="4" fill="#101E30" stroke="${ink}"/><text x="${x + 46}" y="${y - 1}" text-anchor="middle" fill="#E9F4FF" font-size="11">${esc(label)}</text><text x="${x + 46}" y="${y + 10}" text-anchor="middle" fill="#94A9BF" font-size="9">${esc(value)}</text></g>`;
  let paths = "";
  if (topology === "parallel") {
    paths = `<path d="M35 35H345M35 175H345M35 35V175M345 35V175M80 35V70M80 70V140M80 140V175M300 35V70M300 70V140M300 140V175"/><path d="M80 70H105M197 70H300M80 140H105M197 140H300"/>${component(105, 70, "R1", tags[0] || "6 Ω")}${component(105, 140, "R2", tags[1] || "3 Ω")}`;
  } else if (topology === "mixed") {
    paths = `<path d="M30 100H55M147 100H170M170 100V48H200M170 100V152H200M292 48H320V100M292 152H320V100H345M30 100V165H345V100"/>${component(55, 100, "R1", tags[0] || "2 Ω")}${component(200, 48, "R2", tags[1] || "6 Ω")}${component(200, 152, "R3", tags[2] || "3 Ω")}<path d="M30 100H55M147 100H170M170 48H200M170 152H200M292 48H320V100M292 152H320V100H345"/>`;
  } else if (challenge.id === "power") {
    paths = `<path d="M35 55H105M197 55H300V145H35V55M35 92V108M27 96V104"/>${component(105, 55, "CARGA", `${voltage} · ideal`)}<path class="current-flow" d="M215 45H270" marker-end="url(#current-arrow)"/>`;
  } else {
    const count = Math.min(3, Math.max(1, tags.length));
    paths = `<path d="M35 55H${count === 1 ? 295 : 80}V145H35M${count === 1 ? 295 : 80}V55"/>`;
    const points =
      count === 1 ? [150] : count === 2 ? [145, 245] : [115, 195, 275];
    for (let i = 0; i < count; i++)
      paths += `${component(points[i] - 46, 55, `R${i + 1}`, tags[i] || "")}<path d="M${points[i] + 46} 55H${i < count - 1 ? points[i + 1] - 46 : 295}"/>`;
  }
  return `<svg class="circuit-svg ${energized ? "is-energized" : ""}" viewBox="0 0 380 210" role="img" aria-label="Diagrama de circuito ${topology}"><defs><marker id="current-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${ink}"/></marker></defs><g class="circuit-wires" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}<path d="M35 55H20V145H35"/><path d="M20 87V113M12 93V107"/><path class="current-flow" d="M55 45H120" marker-end="url(#current-arrow)"/></g><text x="8" y="82" fill="#FACC15" font-size="10">+</text><text x="8" y="128" fill="#94A9BF" font-size="10">−</text><text x="180" y="198" text-anchor="middle" fill="#94A9BF" font-size="10">Incógnita: ${esc(challenge.unknown || "?")}</text></svg>`;
}




