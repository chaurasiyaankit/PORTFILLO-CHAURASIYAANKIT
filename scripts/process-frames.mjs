/**
 * Process portrait frames:
 * 1. Crop to upper ~55% (passport/bust style)
 * 2. Convert to greyscale (B&W)
 * 3. Remove background via flood-fill from edges
 * 4. Save as transparent PNGs with feathered edges
 */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const INPUT_DIR  = 'public/frames';
const OUTPUT_DIR = 'public/frames-clean';
const THRESHOLD  = 48;

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

async function processImage(inputPath, outputPath) {
  const meta = await sharp(inputPath).metadata();
  const cropHeight = Math.round(meta.height * 0.55);

  // Step 1: Crop + get RGB raw (3 channels) for flood-fill color matching
  const { data: rgbData, info: rgbInfo } = await sharp(inputPath)
    .extract({ left: 0, top: 0, width: meta.width, height: cropHeight })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width  = rgbInfo.width;
  const height = rgbInfo.height;

  // Step 2: Also get greyscale version as raw (1 channel)
  const { data: greyData } = await sharp(inputPath)
    .extract({ left: 0, top: 0, width: meta.width, height: cropHeight })
    .greyscale()
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Step 3: Build RGBA output — greyscale value in R/G/B, full alpha
  const outBuf = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const g = greyData[i]; // single greyscale byte
    outBuf[i * 4 + 0] = g; // R
    outBuf[i * 4 + 1] = g; // G
    outBuf[i * 4 + 2] = g; // B
    outBuf[i * 4 + 3] = 255; // A
  }

  // Step 4: Flood-fill from edges using the ORIGINAL color data
  const visited = new Uint8Array(width * height);

  function colorDist(x1, y1, x2, y2) {
    const i1 = (y1 * width + x1) * 3;
    const i2 = (y2 * width + x2) * 3;
    const dr = rgbData[i1] - rgbData[i2];
    const dg = rgbData[i1 + 1] - rgbData[i2 + 1];
    const db = rgbData[i1 + 2] - rgbData[i2 + 2];
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  function floodFill(sx, sy) {
    const queue = [];
    let head = 0;
    queue.push(sx, sy);

    while (head < queue.length) {
      const cx = queue[head++];
      const cy = queue[head++];

      if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;
      const key = cy * width + cx;
      if (visited[key]) continue;
      visited[key] = 1;

      // Compare to the seed pixel's color
      const si = (sy === 0 || sy === height - 1 || sx === 0 || sx === width - 1) ? (cy * width + cx) : -1;
      if (colorDist(cx, cy, sx, sy) < THRESHOLD) {
        outBuf[(cy * width + cx) * 4 + 3] = 0; // transparent
        queue.push(cx + 1, cy, cx - 1, cy, cx, cy + 1, cx, cy - 1);
      }
    }
  }

  // Seed from every edge pixel
  for (let x = 0; x < width; x++) {
    floodFill(x, 0);
    floodFill(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    floodFill(0, y);
    floodFill(width - 1, y);
  }

  // Step 5: Feather edges
  const alphaSnap = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    alphaSnap[i] = outBuf[i * 4 + 3];
  }
  const R = 2;
  for (let y = R; y < height - R; y++) {
    for (let x = R; x < width - R; x++) {
      if (alphaSnap[y * width + x] === 0) continue;
      let nearEdge = false;
      for (let dy = -R; dy <= R && !nearEdge; dy++) {
        for (let dx = -R; dx <= R && !nearEdge; dx++) {
          if (alphaSnap[(y + dy) * width + (x + dx)] === 0) nearEdge = true;
        }
      }
      if (nearEdge) {
        outBuf[(y * width + x) * 4 + 3] = Math.round(outBuf[(y * width + x) * 4 + 3] * 0.6);
      }
    }
  }

  // Step 6: Save
  await sharp(outBuf, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(outputPath);
}

const files = fs.readdirSync(INPUT_DIR).filter(f => f.endsWith('.jpg')).sort();
console.log(`Processing ${files.length} frames...`);

for (const file of files) {
  const inp = path.join(INPUT_DIR, file);
  const out = path.join(OUTPUT_DIR, file.replace('.jpg', '.png'));
  await processImage(inp, out);
  console.log(`  ✓ ${file}`);
}

console.log(`\nDone! ${files.length} B&W transparent frames → ${OUTPUT_DIR}/`);
