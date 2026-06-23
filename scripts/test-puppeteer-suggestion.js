const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  console.log("Clicking suggestion...");
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const suggestion = buttons.find(b => b.textContent.includes('Show monthly trend'));
    if (suggestion) suggestion.click();
  });
  console.log("Waiting 10s...");
  await new Promise(r => setTimeout(r, 10000));
  await page.screenshot({ path: 'site-screenshot-suggestion.png' });
  console.log("Screenshot saved.");
  await browser.close();
})();
