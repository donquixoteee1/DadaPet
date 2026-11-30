// Render the actual desktop pet, then package the portrait as launcher icons.
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
    await page.goto('file://' + path.join(__dirname, 'icon-scene.html'));
    await page.locator('canvas').screenshot({
      path: path.join(root, 'artifacts/icon-character.png'),
      omitBackground: true,
    });
  } finally {
    await browser.close();
  }
  execFileSync('python3', [path.join(__dirname, 'build-icon.py')], { stdio: 'inherit' });
  if (process.platform === 'darwin') {
    execFileSync('iconutil', ['-c', 'icns', path.join(root, 'build/DadaPet.iconset'), '-o', path.join(root, 'mac/DadaPet.icns')], { stdio: 'inherit' });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
