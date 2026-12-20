// Exercise the real built site with Chromium. Run with a static preview and
// playwright-core available on NODE_PATH. See docs/desktop-ui.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const base = process.env.DESKTOP_TEST_URL;
const systems = {
  vista: 'Windows Vista', xp: 'Windows XP', win2000: 'Windows 2000',
  win98: 'Windows 98', osx: 'Mac OS X',
};

test('computer properties, desktop menus and article windows', { skip: !base }, async () => {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ locale:'zh-CN', viewport:{width:1280, height:800} });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    const desktop = page.locator('#desktop-shell');
    const properties = page.locator('[data-window="system"]');
    const computer = page.locator('.desktop-shortcut[data-open="computer"]');
    const menu = page.locator('[data-context-menu]');
    const click = selector => page.locator(selector).click();
    const escape = () => page.keyboard.press('Escape');
    let loads = 0;
    page.on('load', () => loads++);
    await page.goto(base);
    await page.waitForSelector('[data-task="center"][aria-pressed="true"]');

    for (const [skin, system] of Object.entries(systems)) {
      if (skin !== 'vista') {
        await click('.desktop-shortcut[data-open="appearance"]');
        await click('[data-skin-choice="' + skin + '"]');
        await click('[data-back]');
      }
      assert.equal(await desktop.getAttribute('data-desktop-skin'), skin);
      if (skin === 'osx') {
        await click('.mac-menubar summary[aria-label="苹果菜单"]');
        await click('.mac-menubar [data-system="general"]');
      } else {
        await computer.click();
        await page.locator('[data-view="computer"]').waitFor();
        await computer.click({button:'right'});
        await menu.getByText('属性(R)', {exact:true}).click();
      }
      await properties.locator('[data-system-body]').getByText(system,{exact:false}).first().waitFor();
      assert.equal(await desktop.getAttribute('data-active-window'), 'system');
      if (['xp','win98','win2000'].includes(skin)) {
        const tabs = await properties.locator('[role="tab"]').evaluateAll(list => list.map(tab => tab.dataset.sheet));
        assert.equal(tabs.length, {xp:7,win98:4,win2000:5}[skin]);
        for (const id of tabs) {
          await properties.locator('[role="tab"][data-sheet="' + id + '"]').click();
          assert.equal(await properties.getAttribute('data-page'), id);
          assert.ok((await properties.getByRole('tabpanel').innerText()).trim());
        }
      }
      await escape();
      assert.equal(await properties.isVisible(),false);
      if (skin !== 'osx') {
        await computer.focus();
        await page.keyboard.press('Alt+Enter');
        await properties.waitFor();
        await properties.locator('[data-close]').click();
        await click('[data-back]');
      }
      await page.locator('.reading-rows li a').first().click();
      await page.waitForSelector('.reader .prose');
      await page.locator('[data-browser-viewport]').evaluate(view => view.scrollTop = 103);
      const url = page.url();
      if (skin === 'osx') {
        assert.equal(await page.locator('[data-dock="Safari"]:visible').count(), 1);
        await click('.mac-menubar summary[aria-label="苹果菜单"]');
        await click('.mac-menubar [data-system="general"]');
      } else {
        await click('[data-start-toggle]');
        await page.locator('[data-start-menu] [data-system="general"]:visible').first().click();
      }
      await properties.waitFor();
      await escape();
      assert.equal(await desktop.getAttribute('data-active-window'),'browser');
      assert.equal(page.url(),url);
      assert.equal(await page.locator('[data-browser-viewport]').evaluate(view => view.scrollTop),103);
      await click('[data-browser-window] [data-close]');
      await page.waitForURL(base);
    }
    assert.equal(loads,1);
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
});
