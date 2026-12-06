/**
 * M3 Expressive shape library.
 *
 * Every shape is sampled at the same 72 angles, so clip-path can interpolate
 * between any two of them without a jump. The polygons are installed as CSS
 * custom properties once at boot; CSS keeps circle() fallbacks for no-JS.
 */

const SHAPES = {
  circle: () => 1,
  cookie12: (a) => 0.92 + 0.08 * Math.cos(12 * a),
  sunny: (a) => 0.86 + 0.14 * Math.cos(8 * a),
  burst: (a) => 0.88 + 0.12 * Math.cos(10 * a),
  cookie9: (a) => 0.9 + 0.1 * Math.cos(9 * a),
  cookie4: (a) => 0.86 + 0.14 * Math.cos(4 * a),
  pentagon: (a) => 0.93 + 0.07 * Math.cos(5 * a),
  clover: (a) => 0.7 + 0.3 * Math.abs(Math.cos(2 * a)),
  oval: (a) =>
    0.72 /
    Math.hypot(0.72 * Math.cos(a + Math.PI / 4), Math.sin(a + Math.PI / 4)),
  pill: (a) =>
    (Math.abs(Math.cos(a - Math.PI / 4)) ** 4 +
      (Math.abs(Math.sin(a - Math.PI / 4)) / 0.62) ** 4) **
    -0.25,
};

export function installShapes(root = document.documentElement) {
  for (const [name, radius] of Object.entries(SHAPES)) {
    const points = [];
    for (let index = 0; index < 72; index += 1) {
      const angle = -Math.PI / 2 + (index / 72) * Math.PI * 2;
      const r = 50 * radius(angle);
      points.push(
        `${(50 + r * Math.cos(angle)).toFixed(2)}% ${(
          50 +
          r * Math.sin(angle)
        ).toFixed(2)}%`,
      );
    }
    root.style.setProperty(`--px-s-${name}`, `polygon(${points.join(', ')})`);
  }
}
