/** Plan de niveau schématique généré à partir d'une graine (remplacé par le PDF/image du plan en production). */
export function FloorPlan({ seed }: { seed: number }) {
  const cols = 3 + (seed % 2);
  const rooms = Array.from({ length: cols * 2 }, (_, i) => i);
  const w = 600 / cols;
  return (
    <svg viewBox="0 0 640 420" className="size-full" aria-hidden>
      <rect x="0" y="0" width="640" height="420" fill="#F8FBFF" />
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#DCEBFF" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="640" height="420" fill="url(#grid)" />
      <rect x="20" y="20" width="600" height="380" fill="#fff" stroke="#1B2A41" strokeWidth="5" />
      {rooms.map((i) => {
        const x = 20 + (i % cols) * w;
        const y = i < cols ? 20 : 230;
        return (
          <g key={i}>
            <rect x={x} y={y} width={w} height={i < cols ? 210 : 170} fill="none" stroke="#1B2A41" strokeWidth="2" />
            <text x={x + w / 2} y={y + (i < cols ? 105 : 85)} textAnchor="middle" fontSize="13" fill="#94A3B8" fontFamily="Inter, sans-serif">
              {["Séjour", "Cuisine", "Chambre 1", "Chambre 2", "SDB", "Local tech.", "Hall", "Bureau"][(i + seed) % 8]}
            </text>
            <path d={`M${x + w / 2 - 14} ${i < cols ? y + 210 : y} a 14 14 0 0 1 28 0`} fill="none" stroke="#5AA9FF" strokeWidth="1.5" />
          </g>
        );
      })}
      <text x="600" y="412" textAnchor="end" fontSize="10" fill="#66768C" fontFamily="Inter, sans-serif">Plan RDC — indice B</text>
    </svg>
  );
}
