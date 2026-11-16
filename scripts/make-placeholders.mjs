// Generates simple SVG placeholders so the sample content passes asset checks.
// Replace with real images and delete this script once content is final.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(process.argv[2] ?? ".");
const svg = (w, h, label, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="${Math.round(h / 12)}" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`;
const items = [
  ["public/images/logo.svg", 160, 48, "LOGO", "#111"],
  ["public/images/og-default.svg", 1200, 630, "Chuang Si", "#222"],
  ["public/images/projects/spring-fair-flyer/cover.svg", 1200, 900, "Flyer", "#d9534f"],
  ["public/images/projects/cafe-brand-logo/cover.svg", 1200, 900, "Logo", "#6f4e37"],
  ["public/images/projects/product-launch-event/cover.svg", 1200, 900, "Event", "#2c3e50"],
  ["public/images/projects/festive-edm/cover.svg", 1200, 900, "eDM", "#2e7d32"],
  ["public/images/projects/corporate-website/cover.svg", 1200, 900, "Website", "#1565c0"],
];
for (const [rel, w, h, label, bg] of items) {
  const abs = path.join(root, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, svg(w, h, label, bg));
}
console.log(`wrote ${items.length} placeholders`);
