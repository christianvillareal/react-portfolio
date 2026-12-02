/*
 * Renders scripts/og-image.html to public/og-image.jpg (1200x630) with headless
 * Chrome or Edge. Run from the project root:  node scripts/make-og-image.js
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
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const browser = BROWSERS.find((p) => fs.existsSync(p));
if (!browser) {
  console.error('No Chrome/Edge found. Set CHROME_PATH to your browser executable.');
  process.exit(1);
}

const source = path.join(__dirname, 'og-image.html');
const png = path.join(os.tmpdir(), `og-image-${Date.now()}.png`);
const out = path.join(__dirname, '..', 'public', 'og-image.jpg');

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  '--virtual-time-budget=6000',
  `--screenshot=${png}`,
  pathToFileURL(source).href,
], { stdio: 'inherit' });

// Chrome writes PNG; convert to JPEG (smaller, what the meta tags point to)
function toJpeg() {
  try {
    // eslint-disable-next-line global-require
    const sharp = require('sharp');
    return sharp(png).jpeg({ quality: 86 }).toFile(out).then(() => true);
  } catch { /* not installed */ }

  if (process.platform === 'win32') {
    const ps = [
      'Add-Type -AssemblyName System.Drawing',
      `$img = [System.Drawing.Image]::FromFile('${png}')`,
      "$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }",
      '$p = New-Object System.Drawing.Imaging.EncoderParameters 1',
      '$p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 86L',
      `$img.Save('${out}', $enc, $p)`,
      '$img.Dispose()',
    ].join('; ');
    execFileSync('powershell', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
    return Promise.resolve(true);
  }
  return Promise.resolve(false);
}

toJpeg().then((ok) => {
  if (ok) {
    console.log(`Wrote ${out}`);
  } else {
    const pngOut = out.replace(/\.jpg$/, '.png');
    fs.copyFileSync(png, pngOut);
    console.log(`Wrote ${pngOut} (install "sharp" to get a .jpg instead)`);
  }
  fs.unlinkSync(png);
});
