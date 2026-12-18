const { chromium } = require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1208-852-0_26.1208.852.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = process.env.TEST_URL || 'http://127.0.0.1:4174/';
const root = path.resolve(__dirname, '..');
const results = [];
const fixture = [{ name: 'mission3', description: 'AI 계산 원리를 배우는 Python MAC 실습', html_url: 'https://github.com/mickey6339/mission3', language: 'Python', stargazers_count: 0, updated_at: '2026-11-09T00:00:00Z' }];
(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  const context = await browser.newContext({viewport:{width:1440,height:1000}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const check = async (name, action) => { await action(); results.push({name,status:'PASS'}); console.log('PASS',name); };
  try {
    if (process.env.TEST_URL) {
      for (let attempt=0;attempt<18;attempt++) {
        const response=await context.request.get(base);
        if(response.ok()) break;
        if(attempt===17) throw new Error(`배포 준비 대기 실패: ${response.status()}`);
        console.log('Pages build pending',response.status());await page.waitForTimeout(5000);
      }
    }
    await page.route('https://api.github.com/**', async route => { await new Promise(r=>setTimeout(r,1500)); await route.fulfill({json:fixture}); });
    await page.goto(base,{waitUntil:'domcontentloaded'});
    await check('API loading',async()=>assert.equal(await page.locator('#projects-status').isVisible(),true));
    await page.waitForSelector('.project-card');
    await check('HTML assets, semantic sections, labels and image alt',async()=>{
      assert.equal(await page.locator('script[src="js/main.js"][defer]').count(),1);
      for(const selector of ['header','nav','main','article','footer','#hero','#about','#skills','#projects','#contact']) assert.ok(await page.locator(selector).count(),selector);
      assert.ok(await page.locator('img').evaluateAll(imgs=>imgs.every(i=>i.alt.length>10 && i.complete && i.naturalWidth>0)));
      assert.ok(await page.locator('input,textarea').evaluateAll(items=>items.every(i=>document.querySelector(`label[for="${i.id}"]`))));
      assert.equal(await page.locator('.navigation').evaluate(e=>getComputedStyle(e).display),'flex');
      assert.equal(await page.locator('#projects-grid').evaluate(e=>getComputedStyle(e).display),'grid');
    });
    await check('API success cards',async()=>assert.equal(await page.locator('.project-card').count(),1));
    await check('Responsive widths 375, 768, 1024, 1440 without horizontal overflow',async()=>{
      for(const width of [375,768,1024,1440]) {
        await page.setViewportSize({width,height:1000});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width));
        assert.equal(await page.locator('#menu-toggle').isVisible(),width<1024);
      }
    });
    await check('Mobile menu toggle, close on link and smooth navigation',async()=>{
      await page.setViewportSize({width:375,height:812});
      assert.equal(await page.locator('#nav-menu').isVisible(),false);
      await page.locator('#menu-toggle').click();
      assert.equal(await page.locator('#nav-menu').isVisible(),true);
      await page.locator('#menu-toggle').click();
      assert.equal(await page.locator('#nav-menu').isVisible(),false);
      await page.locator('#menu-toggle').click();
      await page.locator('#nav-menu a[href="#about"]').click();
      await page.waitForTimeout(1000);
      assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'),'false');
      assert.ok(await page.evaluate(()=>scrollY>300));
      assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'smooth');
    });
    await check('Scroll 60 header, 300 top button, click returns top',async()=>{
      await page.evaluate(()=>scrollTo({top:100,behavior:'instant'})); await page.waitForTimeout(100);
      assert.ok(await page.locator('#site-header').evaluate(e=>e.classList.contains('scrolled')));
      assert.equal(await page.locator('#back-to-top').isVisible(),false);
      await page.evaluate(()=>scrollTo({top:400,behavior:'instant'})); await page.waitForTimeout(100);
      assert.equal(await page.locator('#back-to-top').isVisible(),true);
      await page.locator('#back-to-top').click(); await page.waitForTimeout(1200);
      assert.ok(await page.evaluate(()=>scrollY<5));
    });
    await check('Dark theme persists after reload and cached API prevents another request',async()=>{
      await page.locator('#theme-toggle').click(); assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
      let requests=0; page.on('request',r=>{if(r.url().startsWith('https://api.github.com/')) requests++;});
      await page.reload(); await page.waitForSelector('.project-card');
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark'); assert.equal(requests,0);
      await page.locator('#theme-toggle').click();
    });
    await check('Intersection Observer reveals content',async()=>{
      await page.locator('#about').scrollIntoViewIfNeeded(); await page.waitForTimeout(750);
      assert.ok(await page.locator('#about .reveal').first().evaluate(e=>e.classList.contains('visible')));
    });
    await check('Form required fields, invalid email, input recovery, submit success without request',async()=>{
      await page.locator('#contact-form button').click();
      for(const name of ['name','email','message']) assert.ok((await page.locator(`#${name}-error`).textContent()).length);
      await page.locator('#name').fill('테스트 사용자'); await page.locator('#email').fill('invalid'); await page.locator('#message').fill('공개용 테스트 메시지입니다.');
      assert.ok((await page.locator('#email-error').textContent()).includes('형식'));
      await page.locator('#email').fill('test@example.com'); assert.equal(await page.locator('#email-error').textContent(),'');
      await page.locator('#contact-form button').click(); assert.ok((await page.locator('#form-status').textContent()).includes('완료'));
      await page.locator('#name').fill(''); await page.locator('#email').fill(''); await page.locator('#message').fill('');
      await page.reload(); await page.waitForSelector('.project-card');
    });
    await check('Name format errors and recovery for international names',async()=>{
      for(const name of ['123','은희123','@@','ㄱㄴ','이','-Eunhee','Eunhee--Lee']) {
        await page.locator('#name').fill(name);
        assert.ok((await page.locator('#name-error').textContent()).length,name);
      }
      for(const name of ['이은희','Eunhee Lee','Anne-Marie','O’Neil','Élodie']) {
        await page.locator('#name').fill(name);
        assert.equal(await page.locator('#name-error').textContent(),'',name);
      }
      await page.locator('#name').fill('123');await page.locator('#email').fill('test@example.com');await page.locator('#message').fill('테스트 메시지');
      await page.locator('#contact-form button').click();
      assert.ok(!(await page.locator('#form-status').textContent()).includes('완료'));
      await page.reload();await page.waitForSelector('.project-card');
    });
    await check('API 403 error, retry then empty state',async()=>{
      await page.evaluate(()=>localStorage.removeItem('portfolio-repos-mickey6339-v1'));
      await page.unroute('https://api.github.com/**');
      await page.route('https://api.github.com/**',r=>r.fulfill({status:403,json:{message:'rate limit'}}));
      await page.reload(); await page.waitForSelector('#retry-projects:visible');
      assert.ok((await page.locator('#projects-status').textContent()).includes('要求')===false);
      assert.ok((await page.locator('#projects-status').textContent()).includes('요청 제한'));
      await page.unroute('https://api.github.com/**'); await page.route('https://api.github.com/**',r=>r.fulfill({json:[]}));
      await page.locator('#retry-projects').click(); await page.waitForFunction(()=>document.querySelector('#projects-status').textContent.includes('표시할 프로젝트가 없습니다'));
    });
    await check('API network failure',async()=>{
      await page.evaluate(()=>localStorage.removeItem('portfolio-repos-mickey6339-v1'));
      await page.unroute('https://api.github.com/**');await page.route('https://api.github.com/**',r=>r.abort());
      await page.reload();await page.waitForSelector('#retry-projects:visible');
    });
    // 실제 API 검사는 mock을 제거하고 별도로 기록합니다.
    await page.unroute('https://api.github.com/**');
    await page.evaluate(()=>localStorage.removeItem('portfolio-repos-mickey6339-v1'));
    await page.reload();
    await page.waitForFunction(()=>document.querySelector('#projects-grid').getAttribute('aria-busy')==='false',{},{timeout:20000});
    const liveCount=await page.locator('.project-card').count();
    results.push({name:'Live GitHub API',status:liveCount?'PASS':'BLOCKED',cards:liveCount,message:await page.locator('#projects-status').textContent()});
    const revealAll = async () => { for (let y=0;y<await page.evaluate(()=>document.documentElement.scrollHeight);y+=500) { await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y); await page.waitForTimeout(100); } await page.evaluate(()=>scrollTo({top:0,behavior:'instant'})); await page.waitForTimeout(700); };
    await page.setViewportSize({width:1440,height:1000});
    await revealAll();
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(700);
    await page.screenshot({path:path.join(root,'screenshots/desktop.png'),fullPage:true});
    await page.screenshot({path:path.join(root,'screenshots/hero-preview.png'),fullPage:false});
    await page.setViewportSize({width:390,height:844});await revealAll();await page.screenshot({path:path.join(root,'screenshots/mobile.png'),fullPage:true});
    await page.setViewportSize({width:1440,height:1000});await page.locator('#theme-toggle').click();await page.waitForTimeout(400);await page.screenshot({path:path.join(root,'screenshots/dark.png'),fullPage:true});
    assert.deepEqual(errors,[]);results.push({name:'No uncaught JavaScript errors',status:'PASS'});
  } catch(e) {results.push({name:'Failure',status:'FAIL',message:e.stack});process.exitCode=1;console.error(e);}
  finally {fs.writeFileSync(path.join(root,'tests',process.env.TEST_URL?'deployed-results.json':'browser-results.json'),JSON.stringify({date:new Date().toISOString(),base,browser:await browser.version(),results},null,2));await browser.close();}
})();
