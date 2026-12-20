// Run on the static build with the same preview environment as desktop-ui.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const base = process.env.DESKTOP_TEST_URL;
async function check(run) {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:800}});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400 && r.url().startsWith(base))errors.push(r.url())});
    await page.route('**/*',r=>r.request().url().startsWith(base) || r.request().url().startsWith('blob:') ? r.continue() : r.abort());
    page.setDefaultTimeout(base.startsWith('https')?25000:6000);
    const frame = name=>page.locator('[data-window="'+name+'"]');
    const ready = async name=>{
      await frame(name).locator('.program-body > *:visible').first().waitFor();
      assert.equal(await frame(name).locator('.program-error').count(),0);
    };
    const visit = async (skin,app='')=>{
      await page.goto(new URL('?skin='+skin+(app?'&app='+app:''),base).href);
      await page.locator('[data-taskbar-window][aria-pressed]').waitFor({state:'attached'});
      if(app)await ready(app);
    };
    const launch = async id=>{
      await page.locator('.program-shortcut[data-launch="'+id+'"]').click();
      await ready(id);
    };
    await run({page,frame,visit,launch,ready});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}

test('Vista programs open on the desktop and share one working player', {skip:!base},()=>check(async({page,frame,visit,launch,ready})=>{
  await visit('vista');
  const original=page.url();
  const music=frame('player');
  assert.equal(await page.locator('.program-shortcut:visible').count(),5);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('.mp3'))),false);
  await launch('player');
  assert.equal(page.url(),original);
  const covers=await music.locator('.records .record-sleeve').evaluateAll(nodes=>nodes.map(item=>[item.offsetLeft,item.offsetTop,item.offsetWidth]));
  assert.equal(covers.length,8);
  assert.equal(covers[0][2],96);
  assert.equal(covers[0][1],covers[3][1]);
  assert.equal(covers[0][0],covers[4][0]);
  await music.locator('[data-track="0"]').click();
  await page.waitForFunction(()=>document.querySelector('.seek').valueAsNumber>0);
  await music.locator('[data-action=play]').click();
  await music.locator('[data-action=play][aria-label=播放]').waitFor();
  await music.locator('[data-action=next]').click();
  await music.locator('[data-page="0"]').click();
  assert.equal(await music.locator('.now-copy h3').textContent(),'潮汐来信');
  await music.locator('[data-minimize]').click();
  await launch('media-center');
  const mc=frame('media-center');
  assert.match(await mc.locator('[data-now]').innerText(),/潮汐来信/);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await mc.locator('[data-song="3"]').click();
  await page.locator('[data-task=player]').click();
  assert.equal(await music.locator('.now-copy h3').textContent(),'风筝线');
  await music.locator('[data-action=stop]').click();
  await music.locator('[data-page="1"]').click();
  await music.locator('[type=search]').fill('霓虹');
  assert.equal(await music.locator('[data-track]').count(),1);
  await music.locator('[data-close]').click();
  await mc.locator('[data-center-home]').click();
  await mc.locator('[data-row="0"]').click();
  await mc.locator('[data-tile="0"]').click();
  await mc.locator('[data-image="16"]').click();
  await ready('photos');
  const photos=frame('photos');
  await photos.locator('.photo-stage img').waitFor();
  assert.match(await photos.locator('output').innerText(),/晨雾/);
  await photos.locator('[data-op=next]').click();
  assert.match(await photos.locator('output').innerText(),/日落/);
  await photos.locator('.photo-stage button').click();
  assert.equal(await photos.locator('[data-picture]').count(),15);
  assert.equal(page.url(),original);
}));

test('Messenger and the two fictional profiles keep messages in the page', {skip:!base},()=>check(async({page,visit,launch,ready,frame})=>{
  await visit('xp');
  await launch('msn');
  const msn=frame('msn');
  assert.equal((await msn.boundingBox()).width,307);
  await msn.locator('input[type=search]').fill('小满');
  assert.equal(await msn.locator('[data-person]:visible').count(),1);
  await msn.locator('[data-person="0"]').click();
  await ready('msn-chat');
  const chat=frame('msn-chat');
  await chat.locator('textarea').fill('晚上听歌 <b> :)');
  await chat.locator('textarea').press('Enter');
  assert.equal(await chat.locator('.im-typed').textContent(),'晚上听歌 <b> :)');
  assert.equal(await chat.locator('.im-typed b').count(),0);
  await chat.locator('[data-faces]').click();
  await chat.locator('[data-emoji="2"]').click();
  await chat.locator('[type=submit]').click();
  await chat.locator('.im-typed .emoticon').waitFor();
  await chat.locator('[data-nudge]').click();
  await chat.locator('.im-thread').getByText('你发送了一个窗口抖动。').waitFor();
  await chat.locator('[data-argument=spaces]').click();
  await ready('myspace');
  const site=frame('myspace');
  await site.locator('.spaces-theme').waitFor();
  await site.locator('nav [data-space=myspace]').click();
  assert.equal(await site.locator('.spaces-theme').count(),0);
  await site.locator('form input').fill('来踩踩');
  await site.locator('form input').press('Enter');
  assert.equal(await site.locator('.space-comments p').first().textContent(),'时光访客　来踩踩');
  await site.locator('nav [data-anchor=photos]').click();
  await site.locator('[data-picture="3"]').click();
  await site.locator('.space-photo img').waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('museum-desktop-skin')),null);
  await visit('win2000');
  await page.locator('[data-start-toggle]').click();
  await page.locator('[data-branch=programs]').click();
  await page.locator('#menu98-programs [data-launch=msn]').click();
  await ready('msn');
  assert.equal((await msn.boundingBox()).width,307);
}));

test('shortcuts and media tiles stay visible at small desktop and phone sizes', {skip:!base},()=>check(async({page,visit,frame})=>{
  for (const skin of ['vista','xp']){
    await visit(skin);
    for(const [width,height] of [[1024,768],[800,600],[667,375],[390,844],[320,568]]){
      await page.setViewportSize({width,height});
      const hidden=await page.locator('.program-shortcut:visible').evaluateAll(items=>items.filter(item=>{
        const b=item.getBoundingClientRect();
        return !item.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
      }).map(b=>b.dataset.launch));
      assert.deepEqual(hidden,[],skin+' '+width);
    }
  }
  await visit('vista','media-center');
  const mc=frame('media-center');
  for(const width of [320,390,667,1024]){
    await page.setViewportSize({width,height:740});
    const body=await mc.locator('.program-body').boundingBox();
    const end=await mc.locator('[data-tile="2"]').boundingBox();
    assert.ok(end.x+end.width<=body.x+body.width+1);
  }
}));
