import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PNG } from "pngjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const iconsDir = path.join(__dirname, "..", "src-tauri", "icons");

function createPng(size) {
  const png = new PNG({ width: size, height: size });
  const gray = 0x80;
  const alpha = 0xff;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (size * y + x) << 2;
      png.data[i] = gray;
      png.data[i + 1] = gray;
      png.data[i + 2] = gray;
      png.data[i + 3] = alpha;
    }
  }
  return png;
}

const sizes = [32, 128];
for (const size of sizes) {
  const buffer = PNG.sync.write(createPng(size));
  fs.writeFileSync(path.join(iconsDir, `${size}x${size}.png`), buffer);
}
fs.writeFileSync(
  path.join(iconsDir, "128x128@2x.png"),
  PNG.sync.write(createPng(128))
);
console.log("PNG icons generated.");
console.log("Note: icon.icns and icon.ico must be created separately (e.g. with npm run tauri icon).");
