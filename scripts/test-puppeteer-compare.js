const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  // Clear chat if any
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(el => el.textContent === 'Clear Chat');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  
  console.log("=== NATIVE RUN ===");
  await page.type('input', 'What is the top customer tier?');
  await page.keyboard.press('Enter');
  await new Promise(r => setTimeout(r, 10000));
  
  console.log("=== CACHE RUN ===");
  await page.type('input', 'What is the top customer tier?');
  await page.keyboard.press('Enter');
  await new Promise(r => setTimeout(r, 6000));
  
  await browser.close();
})();
