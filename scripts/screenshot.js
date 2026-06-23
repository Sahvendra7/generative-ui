const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // Capture console logs
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  // Click the "Show revenue by product" button to trigger a query
  await page.click('button:has-text("Show revenue by product")').catch(e => {
     // fallback if the text selector doesn't work perfectly
     return page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const btn = buttons.find(b => b.innerText.includes('Show revenue by product'));
        if (btn) btn.click();
     });
  });
  
  console.log("Clicked button, waiting for chart...");
  
  // Wait up to 10 seconds for a chart to appear or network idle
  await new Promise(r => setTimeout(r, 8000));
  
  await page.screenshot({ path: 'site-screenshot-after.png' });
  console.log("Screenshot saved to site-screenshot-after.png");
  await browser.close();
})();
