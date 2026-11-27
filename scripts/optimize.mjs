// Optimize curated media into public/media. Usage: node scripts/optimize.mjs
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const ROOT = 'C:/Work/Neil Jou Productions/Daniella Sanchez';
const PHOTOS = `${ROOT}/Brand Assets/Photoshoots`;
const OUT = path.resolve('public/media');
fs.mkdirSync(OUT, { recursive: true });

const exts = new Set(['.jpg', '.jpeg', '.png', '.webp']);
function walk(d) {
  let r = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) r = r.concat(walk(p));
    else if (exts.has(path.extname(e.name).toLowerCase()) && !/ copy\./i.test(e.name)) r.push(p);
  }
  return r;
}
const sets = {
  bw: { dir: `${PHOTOS}/Photoshoot - Danielle Nicole - Mens BW`, pick: { 1: 'noir-01', 3: 'noir-02', 6: 'noir-03', 13: 'noir-04', 7: 'noir-05', 9: 'noir-06' } },
  galv: { dir: `${PHOTOS}/Photoshoot - Danielle - Galveston`, pick: { 0: 'galveston-01', 3: 'galveston-02', 8: 'galveston-03', 12: 'galveston-04', 17: 'galveston-05', 19: 'galveston-06', 5: 'galveston-07' } },
  dns: { dir: `${PHOTOS}/DNS Room`, pick: { 0: 'dns-01', 1: 'dns-02', 5: 'dns-03', 6: 'dns-04', 8: 'dns-05', 9: 'dns-06', 13: 'dns-07', 16: 'dns-08', 19: 'dns-09' } },
  pratik: { dir: `${PHOTOS}/Pratik`, pick: { 2: 'leather-01', 5: 'leather-02', 8: 'leather-03', 12: 'leather-04', 3: 'leather-05' } },
  james: { dir: `${PHOTOS}/James Kendrick`, pick: { 0: 'window-01', 12: 'window-02', 7: 'window-03' } },
};
const singles = {
  'dj-01': `${ROOT}/Business Card/01_Assets/Danielle DJ - Artist Shoot - Neil Jou Agency-4.JPG`,
  'dj-02': `${ROOT}/Business Card/01_Assets/Danielle DJ - Artist Shoot - Neil Jou Agency-4 BW.jpg`,
};
const jobs = [];
for (const s of Object.values(sets)) {
  const files = walk(s.dir).sort();
  for (const [i, slug] of Object.entries(s.pick)) jobs.push([slug, files[+i]]);
}
for (const [slug, f] of Object.entries(singles)) jobs.push([slug, f]);

const manifest = {};
for (const [slug, file] of jobs) {
  const img = sharp(file, { limitInputPixels: false }).rotate();
  const meta = await sharp(file, { limitInputPixels: false }).rotate().toBuffer().then((b) => sharp(b).metadata());
  const landscape = meta.width > meta.height;
  const big = landscape ? { width: 2000 } : { height: 2000 };
  await img.clone().resize({ ...big, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${OUT}/${slug}.webp`);
  await img.clone().resize(landscape ? { width: 900 } : { height: 1100 }).webp({ quality: 72 }).toFile(`${OUT}/${slug}-sm.webp`);
  const m = await sharp(`${OUT}/${slug}.webp`).metadata();
  manifest[slug] = { w: m.width, h: m.height, src: file };
  console.log(slug, m.width, m.height);
}
fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync('src/data/media-manifest.json', JSON.stringify(manifest, null, 2));
