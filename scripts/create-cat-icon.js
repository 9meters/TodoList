// Generates a 32x32 orange cat face .ico file
const fs = require('fs');
const path = require('path');

const SIZE = 32;

function inCircle(x, y, cx, cy, r) {
  return (x - cx) ** 2 + (y - cy) ** 2 <= r ** 2;
}

function inTriangle(x, y, x1, y1, x2, y2, x3, y3) {
  const d1 = (x - x2) * (y1 - y2) - (x1 - x2) * (y - y2);
  const d2 = (x - x3) * (y2 - y3) - (x2 - x3) * (y - y3);
  const d3 = (x - x1) * (y3 - y1) - (x3 - x1) * (y - y1);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

// Colors (BGRA format for ICO)
const ORANGE = [0x00, 0x80, 0xA0, 0xFF];     // #F0A050 → B=0x50, G=0xA0, R=0xF0
const DARK_ORANGE = [0x00, 0x50, 0x80, 0xFF]; // #E08030
const EAR_INNER = [0x20, 0x60, 0x90, 0xFF];   // #F0A070 slightly darker pinkish
const EYE_COLOR = [0x20, 0x20, 0x20, 0xFF];   // #222222
const EYE_HIGHLIGHT = [0xFF, 0xFF, 0xFF, 0xFF]; // white
const NOSE_COLOR = [0x70, 0x60, 0xA0, 0xFF];  // #F08090 pink
const MOUTH_COLOR = [0x30, 0x30, 0x30, 0xFF]; // #333333
const WHISKER_COLOR = [0x60, 0x60, 0x60, 0x60]; // semi-transparent gray
const TRANSPARENT = [0x00, 0x00, 0x00, 0x00];

function getFacePixel(x, y) {
  // Face circle centered at (16, 17), radius 10
  const faceCircle = inCircle(x, y, 16, 17, 10);
  const faceInner = inCircle(x, y, 16, 17, 8); // for chin definition

  // Left ear
  const leftEar = inTriangle(x, y, 7, 8, 9, 0, 13, 8);
  const leftInnerEar = inTriangle(x, y, 9, 7, 10, 2, 12, 7);

  // Right ear
  const rightEar = inTriangle(x, y, 19, 0, 25, 8, 23, 8);
  const rightInnerEar = inTriangle(x, y, 20, 2, 22, 7, 23, 7);

  // Eyes
  const leftEye = inCircle(x, y, 11, 15, 2.2);
  const rightEye = inCircle(x, y, 21, 15, 2.2);
  const leftHighlight = inCircle(x, y, 10, 14, 0.8);
  const rightHighlight = inCircle(x, y, 20, 14, 0.8);

  // Nose
  const nose = inTriangle(x, y, 15, 18, 17, 18, 16, 20);

  // Mouth (two arcs from nose downward)
  const mouthLeft = (x === 14 && y === 21) || (x === 15 && y === 21);
  const mouthRight = (x === 17 && y === 21) || (x === 16 && y === 21);
  const mouthMid = x === 16 && y === 20;

  // Whiskers (horizontal lines from cheeks)
  const whiskerL1 = y === 16 && x >= 3 && x <= 8;
  const whiskerL2 = y === 18 && x >= 3 && x <= 8;
  const whiskerL3 = y === 20 && x >= 4 && x <= 7;
  const whiskerR1 = y === 16 && x >= 24 && x <= 29;
  const whiskerR2 = y === 18 && x >= 24 && x <= 29;

  // Face outline (slightly darker)
  const faceOutline = faceCircle && !inCircle(x, y, 16, 17, 9.5);

  if (leftInnerEar) return EAR_INNER;
  if (rightInnerEar) return EAR_INNER;
  if (leftEar) return ORANGE;
  if (rightEar) return ORANGE;
  if (faceOutline) return ORANGE;
  if (faceCircle) return ORANGE;
  if (leftHighlight) return EYE_HIGHLIGHT;
  if (rightHighlight) return EYE_HIGHLIGHT;
  if (leftEye) return EYE_COLOR;
  if (rightEye) return EYE_COLOR;
  if (nose) return NOSE_COLOR;
  if (mouthMid || mouthLeft || mouthRight) return MOUTH_COLOR;
  if (whiskerL1 || whiskerL2 || whiskerL3 || whiskerR1 || whiskerR2) return WHISKER_COLOR;

  return TRANSPARENT;
}

function generateICO() {
  // BMP pixel data: BGRA, bottom-up (ICO format uses bottom-up DIB)
  const pixelData = Buffer.alloc(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [b, g, r, a] = getFacePixel(x, SIZE - 1 - y); // bottom-up
      const offset = (y * SIZE + x) * 4;
      pixelData[offset] = b;
      pixelData[offset + 1] = g;
      pixelData[offset + 2] = r;
      pixelData[offset + 3] = a;
    }
  }

  // AND mask (1bpp, 4 bytes per row padded to 32bit boundary)
  const andMask = Buffer.alloc(SIZE * (SIZE / 8)); // 32*4 = 128 bytes
  // All zeros = fully opaque where alpha > 0, but for ICO with 32bpp, AND mask is ignored for alpha

  // BITMAPINFOHEADER (40 bytes)
  const bih = Buffer.alloc(40);
  bih.writeUInt32LE(40, 0);       // biSize
  bih.writeInt32LE(SIZE, 4);      // biWidth
  bih.writeInt32LE(SIZE * 2, 8);  // biHeight (doubled for ICO: XOR + AND)
  bih.writeUInt16LE(1, 12);       // biPlanes
  bih.writeUInt16LE(32, 14);      // biBitCount
  bih.writeUInt32LE(0, 16);       // biCompression (BI_RGB)
  bih.writeUInt32LE(SIZE * SIZE * 4, 20); // biSizeImage
  // rest is zeros (no resolution info needed)

  const imageData = Buffer.concat([bih, pixelData, andMask]);
  const imageSize = imageData.length; // 40 + 4096 + 128 = 4264

  // ICO header (6 bytes)
  const icoHeader = Buffer.alloc(6);
  icoHeader.writeUInt16LE(0, 0);    // reserved
  icoHeader.writeUInt16LE(1, 2);    // type: ICO
  icoHeader.writeUInt16LE(1, 4);    // count: 1 image

  // ICO directory entry (16 bytes)
  const dirEntry = Buffer.alloc(16);
  dirEntry.writeUInt8(SIZE, 0);     // width (0 for 256)
  dirEntry.writeUInt8(SIZE, 1);     // height (0 for 256)
  dirEntry.writeUInt8(0, 2);        // color palette
  dirEntry.writeUInt8(0, 3);        // reserved
  dirEntry.writeUInt16LE(1, 4);     // planes
  dirEntry.writeUInt16LE(32, 6);    // bpp
  dirEntry.writeUInt32LE(imageSize, 8);  // image size
  dirEntry.writeUInt32LE(22, 12);   // offset (6 + 16 = 22)

  return Buffer.concat([icoHeader, dirEntry, imageData]);
}

const icoData = generateICO();
const outPath = path.join(__dirname, '..', 'assets', 'cat-icon.ico');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, icoData);
console.log('Icon created at', outPath);
