// Renders the cast to transparent WebP in public/workers/.
// Usage: node scripts/characters/render.cjs [out-dir] [only-name...]
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "../..");
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "public/workers"));
const ONLY = process.argv.slice(3);

// name -> scene params. Single portraits share one camera so every figure stands on the same baseline.
const PORTRAIT = { w: 640, h: 640, fov: 20, ty: 1.12, cy: 1.5, cz: 9 };
// one crop for every portrait (the union of the cast's bounds), so relative scale survives
const CROP = { left: 84, top: 71, width: 480, height: 480 };
const SHOTS = {
  mafe: { who: "mafe", turn: "0.22" },
  "jhon-fredy": { who: "jhon-fredy", turn: "-0.2" },
  hernando: { who: "hernando", turn: "0.15" },
  yuli: { who: "yuli", turn: "-0.18" },
  manuela: { who: "manuela", turn: "0.2" },
  jairo: { who: "jairo", turn: "-0.12" },
  tuyo: { who: "blank", turn: "0.1" },
};

const TYPES = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  page.on("console", (m) => m.type() === "error" && console.error("page:", m.text()));
  page.on("pageerror", (e) => console.error("page:", e.message));
  fs.mkdirSync(OUT, { recursive: true });

  for (const [name, shot] of Object.entries(SHOTS)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    const params = new URLSearchParams({ ...PORTRAIT, ...shot, ss: 2 });
    await page.goto(`http://localhost:${port}/scripts/characters/scene.html?${params}`);
    await page.waitForFunction(() => window.done, null, { timeout: 120000 });
    const b64 = (await page.evaluate(() => window.png)).split(",")[1];
    const { w, h } = { ...PORTRAIT, ...shot };
    const file = path.join(OUT, `${name}.webp`);
    await sharp(Buffer.from(b64, "base64")).resize(w, h, { kernel: "lanczos3" }).extract(CROP).webp({ quality: 88, alphaQuality: 100, effort: 6 }).toFile(file);
    console.log(file, fs.statSync(file).size);
  }
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
