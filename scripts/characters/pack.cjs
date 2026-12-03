// Turns plush.py's PNG renders into the site's WebPs in public/workers/.
// Usage: node scripts/characters/pack.cjs <render-dir>
// Portraits share one square crop (the union of their bounds) so every figure keeps the same scale;
// the hero group is trimmed to its own bounds.
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const SRC = process.argv[2];
const OUT = path.resolve(__dirname, "../../public/workers");
const PORTRAITS = ["mafe", "jhon-fredy", "hernando", "yuli", "manuela", "jairo", "tuyo"];

async function bounds(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [info.width, info.height, 0, 0];
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 10) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
  return { x0, y0, x1, y1, w: info.width, h: info.height };
}

const webp = (img, file) => img.webp({ quality: 86, alphaQuality: 100, effort: 6 }).toFile(file);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const bs = await Promise.all(PORTRAITS.map((n) => bounds(path.join(SRC, `${n}.png`))));
  const u = bs.reduce((a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), w: b.w, h: b.h }));
  const side = Math.min(u.w, u.h, Math.max(u.x1 - u.x0, u.y1 - u.y0) + 24);
  const cx = (u.x0 + u.x1) / 2, cy = (u.y0 + u.y1) / 2;
  const crop = {
    left: Math.max(0, Math.min(u.w - side, Math.round(cx - side / 2))),
    top: Math.max(0, Math.min(u.h - side, Math.round(cy - side / 2))),
    width: side,
    height: side,
  };
  for (const n of PORTRAITS) {
    await webp(sharp(path.join(SRC, `${n}.png`)).extract(crop).resize(480, 480, { kernel: "lanczos3" }), path.join(OUT, `${n}.webp`));
  }
  const h = await bounds(path.join(SRC, "hero.png"));
  const pad = 16;
  const box = { left: Math.max(0, h.x0 - pad), top: Math.max(0, h.y0 - pad) };
  box.width = Math.min(h.w - box.left, h.x1 - h.x0 + 2 * pad);
  box.height = Math.min(h.h - box.top, h.y1 - h.y0 + 2 * pad);
  const hero = sharp(path.join(SRC, "hero.png")).extract(box).resize({ width: 1200, kernel: "lanczos3" });
  await webp(hero, path.join(OUT, "hero.webp"));
  const meta = await sharp(path.join(OUT, "hero.webp")).metadata();
  console.log("portrait crop", crop, "hero", meta.width, "x", meta.height);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
