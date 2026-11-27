import sharp from 'sharp';
const mono = await sharp('public/brand/dn-monogram-white.png').resize({ height: 380 }).toBuffer();
async function icon(size, out) {
  const inner = await sharp('public/brand/dn-monogram-white.png').resize({ height: Math.round(size * 0.66) }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#231F20' } }).composite([{ input: inner, gravity: 'center' }]).png().toFile(out);
}
await icon(512, 'public/icon-512.png');
await icon(192, 'public/icon-192.png');
await icon(180, 'public/apple-touch-icon.png');
await icon(48, 'public/favicon.png');
await icon(32, 'public/favicon-32.png');
console.log('icons ok');
