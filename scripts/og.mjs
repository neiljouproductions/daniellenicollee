import sharp from 'sharp';
await sharp('public/media/noir-04.webp').resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toFile('public/og-image.jpg');
console.log('og ok');
