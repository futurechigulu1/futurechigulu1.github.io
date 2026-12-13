// Draws the illustrative hexagon "risk map" in the hero.
// The values are invented from a fixed seed, so the map looks the same on every visit.

(function () {
  const svg = document.getElementById("hexmap");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  if (!svg) return;

  const NS = "http://www.w3.org/2000/svg";
  const colours = ["#e3ebe4", "#bfd6c9", "#7fb0a4", "#3f8378", "#b5343c"];
  const r = 17;                       // hexagon radius
  const w = Math.sqrt(3) * r;         // hexagon width
  const h = 1.5 * r;                  // row spacing
  const cols = 12, rows = 13;

  // Small seeded random generator, so the layout is stable
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Rough country-like outline: keep cells inside a lumpy ellipse
  const cx = 200, cy = 180;
  const inside = (x, y) => {
    const dx = (x - cx) / 175, dy = (y - cy) / 165;
    const wobble = 0.12 * Math.sin(Math.atan2(dy, dx) * 3 + 1);
    return dx * dx + dy * dy < 1 + wobble;
  };

  // Two "hotspot" centres; risk falls off with distance from them
  const hotspots = [[250, 130], [140, 250]];

  const hexPoints = (x, y) => {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 30);
      pts.push((x + (r - 1.2) * Math.cos(a)).toFixed(1) + "," + (y + (r - 1.2) * Math.sin(a)).toFixed(1));
    }
    return pts.join(" ");
  };

  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = 22 + col * w + (row % 2 ? w / 2 : 0);
      const y = 20 + row * h;
      if (!inside(x, y)) continue;

      const d = Math.min(...hotspots.map(([hx, hy]) => Math.hypot(x - hx, y - hy)));
      let risk = Math.max(0, 1 - d / 150) + (rand() - 0.5) * 0.35;
      let level = Math.min(4, Math.max(0, Math.floor(risk * 5)));

      const poly = document.createElementNS(NS, "polygon");
      poly.setAttribute("points", hexPoints(x, y));
      poly.setAttribute("fill", colours[level]);
      poly.setAttribute("class", "hex pre");
      svg.appendChild(poly);
      cells.push({ el: poly, d });
    }
  }

  // One orchestrated entrance: cells appear outward from the hotspots
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  cells.forEach(({ el, d }) => {
    if (reduce) { el.classList.remove("pre"); return; }
    setTimeout(() => el.classList.remove("pre"), 150 + d * 5);
  });
})();
