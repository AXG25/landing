// Turns plush.py's renders into the site's assets.
// Usage: node scripts/characters/pack.cjs <render-dir>
// - public/workers/<name>.webp: portraits sharing one square crop (the union of their bounds), so scale matches
// - public/workers/hero.webp: the group shot, trimmed to its bounds
// - src/components/landing/feet.json: where each figure meets the floor, in % of its image, for the CSS shadows
// - src/app/icon.png + apple-icon.png: the favicon, Yuli
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const SRC = process.argv[2];
const ROOT = path.resolve(__dirname, "../..");
const OUT = path.join(ROOT, "public/workers");
const PORTRAITS = ["mafe", "jhon", "fernando", "yuli", "manuela", "jairo", "tuyo"];
const HERO_FRONT = ["yuli", "jhon", "jairo"]; // the back row's floor sits behind the front row
const GROUND = "#f3f5f8"; // --ground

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
const feetOf = (name) => JSON.parse(fs.readFileSync(path.join(SRC, `${name}.feet.json`), "utf8"));
// [x, y, w] as frame fractions -> % of a crop box inside a frame of size W x H
const toBox = ([x, y, w], W, H, box) => [((x * W - box.left) / box.width) * 100, ((y * H - box.top) / box.height) * 100, ((w * W) / box.width) * 100].map((v) => +v.toFixed(1));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const feet = { hero: {} };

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
    feet[n] = toBox(feetOf(n)[n], u.w, u.h, crop);
  }

  const h = await bounds(path.join(SRC, "hero.png"));
  const pad = 16;
  const box = { left: Math.max(0, h.x0 - pad), top: Math.max(0, h.y0 - pad) };
  box.width = Math.min(h.w - box.left, h.x1 - h.x0 + 2 * pad);
  box.height = Math.min(h.h - box.top, h.y1 - h.y0 + 2 * pad);
  await webp(sharp(path.join(SRC, "hero.png")).extract(box).resize({ width: 1200, kernel: "lanczos3" }), path.join(OUT, "hero.webp"));
  const hf = feetOf("hero");
  for (const n of HERO_FRONT) feet.hero[n] = toBox(hf[n], h.w, h.h, box);
  const meta = await sharp(path.join(OUT, "hero.webp")).metadata();
  feet.heroSize = [meta.width, meta.height];
  fs.writeFileSync(path.join(ROOT, "src/components/landing/feet.json"), JSON.stringify(feet, null, 2) + "\n");

  // favicon: Yuli trimmed to her own bounds, square, a little margin
  const y = bs[PORTRAITS.indexOf("yuli")];
  const ys = Math.max(y.x1 - y.x0, y.y1 - y.y0);
  const face = sharp(path.join(SRC, "yuli.png")).extract({ left: y.x0, top: y.y0, width: y.x1 - y.x0 + 1, height: y.y1 - y.y0 + 1 });
  const square = await face
    .extend({ top: Math.round((ys - (y.y1 - y.y0)) / 2), bottom: Math.round((ys - (y.y1 - y.y0)) / 2), left: Math.round((ys - (y.x1 - y.x0)) / 2), right: Math.round((ys - (y.x1 - y.x0)) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp(square).resize(192, 192, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(ROOT, "src/app/icon.png"));
  // iOS fills transparency with black, so the touch icon sits on the page ground with room around her
  const inner = await sharp(square).resize(148, 148, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  await sharp({ create: { width: 180, height: 180, channels: 4, background: GROUND } }).composite([{ input: inner, gravity: "center" }]).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(ROOT, "src/app/apple-icon.png"));

  console.log("portrait crop", crop, "hero", meta.width, "x", meta.height, "feet", JSON.stringify(feet));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
