// Generates SVG placeholders for the OG image and every project cover listed in
// /content/projects, so content passes asset checks before real images arrive.
// A project's cover is only generated if the file doesn't exist yet — real
// images dropped in place are never overwritten.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(process.argv[2] ?? ".");
const svg = (w, h, label, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="${Math.round(h / 12)}" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`;
const bgByCategory = { printing: "#b3202a", "event-production": "#2b2b2b", online: "#6b6b6b" };
const items = [["public/images/og-default.svg", 1200, 630, "First Sense", "#111"]];
const dir = path.join(root, "content/projects");
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const p = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  if (!p.cover.src.endsWith(".svg")) continue;
  items.push([`public${p.cover.src}`, p.cover.width, p.cover.height, p.slug.toUpperCase(), bgByCategory[p.category] ?? "#444"]);
}
let n = 0;
for (const [rel, w, h, label, bg] of items) {
  const abs = path.join(root, rel);
  if (fs.existsSync(abs) && !rel.endsWith("og-default.svg")) continue;
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, svg(w, h, label, bg));
  n++;
}
console.log(`wrote ${n} placeholders`);
