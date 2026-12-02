/*
 * Renders scripts/app-icon.html with headless Chrome/Edge and writes:
 *   public/logo512.png, public/logo192.png, public/apple-touch-icon.png (180),
 *   public/favicon.png (32) and public/favicon.ico
 * Windows only for the resizing step (uses .NET System.Drawing via PowerShell).
 * Run from the project root:  node scripts/make-app-icons.js
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const browser = BROWSERS.find((p) => fs.existsSync(p));
if (!browser || process.platform !== 'win32') {
  console.error('Needs Windows with Chrome or Edge (set CHROME_PATH if it is installed elsewhere).');
  process.exit(1);
}

const pub = path.join(__dirname, '..', 'public');
const master = path.join(os.tmpdir(), `app-icon-${Date.now()}.png`);

execFileSync(browser, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=512,512', '--virtual-time-budget=3000', `--screenshot=${master}`,
  pathToFileURL(path.join(__dirname, 'app-icon.html')).href,
], { stdio: 'ignore' });

const sizes = { 'logo512.png': 512, 'logo192.png': 192, 'apple-touch-icon.png': 180, 'favicon.png': 32 };
const ps = [
  'Add-Type -AssemblyName System.Drawing',
  `$src = [System.Drawing.Image]::FromFile('${master}')`,
  ...Object.entries(sizes).map(([name, s]) => [
    `$bmp = New-Object System.Drawing.Bitmap ${s}, ${s}`,
    '$g = [System.Drawing.Graphics]::FromImage($bmp)',
    '$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic',
    '$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality',
    `$g.DrawImage($src, 0, 0, ${s}, ${s})`,
    `$bmp.Save('${path.join(pub, name)}', [System.Drawing.Imaging.ImageFormat]::Png)`,
    '$g.Dispose(); $bmp.Dispose()',
  ].join('; ')),
  '$src.Dispose()',
].join('; ');
execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
fs.unlinkSync(master);

// favicon.ico holding the 32px PNG (supported by every current browser)
const png = fs.readFileSync(path.join(pub, 'favicon.png'));
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18); // image offset
fs.writeFileSync(path.join(pub, 'favicon.ico'), Buffer.concat([header, png]));

console.log(`Wrote ${Object.keys(sizes).join(', ')} and favicon.ico to public/`);
