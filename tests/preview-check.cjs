const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1208-852-0_26.1208.852.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const base=process.env.TEST_URL||'http://127.0.0.1:4174/';const root=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const results=[];const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{await page.goto(base);await page.locator('#mobile-preview-toggle').click();
await page.waitForSelector('#mobile-preview[open]');const frame=page.frameLocator('#mobile-preview-frame');await frame.locator('#hero-title').waitFor();
assert.equal(await frame.locator('html').evaluate(()=>innerWidth),390);assert.equal(await page.evaluate(()=>innerWidth),1440);
assert.equal(await frame.locator('#mobile-preview-toggle').isVisible(),false);assert.equal(await frame.locator('#menu-toggle').isVisible(),true);
await frame.locator('#menu-toggle').click();assert.equal(await frame.locator('#nav-menu').isVisible(),true);await frame.locator('#menu-toggle').click();
await page.screenshot({path:path.join(root,'screenshots/mobile-preview.png')});
await page.locator('#close-mobile-preview').click();assert.equal(await page.locator('#mobile-preview').isVisible(),false);assert.equal(await page.locator('#mobile-preview-frame').getAttribute('src'),null);assert.equal(await page.locator('#mobile-preview-toggle').evaluate(e=>document.activeElement===e),true);
results.push('390px iframe with unchanged desktop viewport; mobile menu; close button; focus restoration');
await page.locator('#mobile-preview-toggle').click();await page.locator('#close-mobile-preview').press('Escape');assert.equal(await page.locator('#mobile-preview').isVisible(),false);results.push('Escape in outer dialog closes preview');
await page.locator('#mobile-preview-toggle').click();await frame.locator('#hero-title').waitFor();await frame.locator('#theme-toggle').focus();await frame.locator('#theme-toggle').press('Escape');await page.waitForFunction(()=>!document.querySelector('#mobile-preview').open);results.push('Escape inside iframe closes preview via same-origin message');
for(const width of [768,1024,1440]){await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
await page.setViewportSize({width:390,height:844});assert.equal(await page.locator('#mobile-preview-toggle').isVisible(),false);results.push('No overflow at tablet/desktop widths; preview button hidden on mobile');assert.deepEqual(errors,[]);
console.log('PASS',results.join('\nPASS '));
}catch(e){console.error(e);results.push({failure:e.stack});process.exitCode=1;}finally{fs.writeFileSync(path.join(root,'tests',process.env.TEST_URL?'preview-deployed-results.json':'preview-results.json'),JSON.stringify({date:new Date().toISOString(),base,results},null,2));await browser.close();}})();
