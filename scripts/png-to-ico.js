// Creates a proper ICO file with embedded PNG (no color loss)
const fs = require('fs');
const path = require('path');

const pngPath = path.join(__dirname, '..', 'assets', 'icon.png');
const icoPath = path.join(__dirname, '..', 'assets', 'cat-icon.ico');

const pngData = fs.readFileSync(pngPath);

// ICO header: reserved(2) + type(2=ICO) + count(2)
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);  // reserved
header.writeUInt16LE(1, 2);  // type: ICO
header.writeUInt16LE(1, 4);  // 1 image

// Directory entry: w, h, colors, reserved, planes, bpp, size, offset
const dir = Buffer.alloc(16);
dir.writeUInt8(0, 0);           // width (0 = 256px)
dir.writeUInt8(0, 1);           // height (0 = 256px)
dir.writeUInt8(0, 2);           // color palette
dir.writeUInt8(0, 3);           // reserved
dir.writeUInt16LE(1, 4);        // planes
dir.writeUInt16LE(32, 6);       // bpp
dir.writeUInt32LE(pngData.length, 8);  // image size
dir.writeUInt32LE(22, 12);      // offset (6 + 16 = 22)

const icoData = Buffer.concat([header, dir, pngData]);
fs.writeFileSync(icoPath, icoData);

// Also copy to icon.ico for build
fs.copyFileSync(icoPath, path.join(__dirname, '..', 'assets', 'icon.ico'));

console.log('ICO created:', icoPath, '(' + icoData.length + ' bytes)');
