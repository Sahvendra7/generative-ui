const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));
  
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  console.log("Typing question...");
  await page.type('input', 'What is the revenue by region?');
  await page.keyboard.press('Enter');
  
  console.log("Waiting 10s...");
  await new Promise(r => setTimeout(r, 10000));
  
  await page.screenshot({ path: 'site-screenshot-exact.png' });
  console.log("Screenshot saved.");
  await browser.close();
})();
