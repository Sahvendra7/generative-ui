const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  // Clear chat
  await page.click('button:has-text("Clear Chat")').catch(e => {});
  await new Promise(r => setTimeout(r, 1000));
  
  // Ask a NEW question
  await page.type('input', 'What is the top product?');
  await page.keyboard.press('Enter');
  
  console.log("Sent message, waiting for chart...");
  await new Promise(r => setTimeout(r, 10000));
  
  await page.screenshot({ path: 'site-screenshot-fresh.png' });
  console.log("Screenshot saved to site-screenshot-fresh.png");
  await browser.close();
})();
