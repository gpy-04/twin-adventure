import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const target = process.env.GAME_URL || 'http://localhost:5180/';
let browser;
let server;
try {
  if (!process.env.GAME_URL) {
    let available = false;
    try { available = (await fetch(target)).ok; } catch {}
    if (!available) {
      server = spawn(process.execPath, ['serve.mjs'], { cwd: process.cwd(), env: { ...process.env, PORT: '5180' }, stdio: 'ignore' });
      for (let attempt = 0; attempt < 50 && !available; attempt++) {
        if (server.exitCode !== null) break;
        try { available = (await fetch(target)).ok; } catch {}
        if (!available) await new Promise(resolve => setTimeout(resolve, 100));
      }
      assert.ok(available, 'local preview server should start for the story motion test');
    }
  }
  browser = await chromium.launch({ headless: true });
  for (const scenario of [
    { name: 'desktop', viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' },
    { name: 'mobile reduced-motion', viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }
  ]) {
    const context = await browser.newContext({ viewport: scenario.viewport, reducedMotion: scenario.reducedMotion, hasTouch: scenario.name.startsWith('mobile') });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    const url = new URL(target);
    url.searchParams.set('debug', '');
    url.searchParams.set('ambient-check', String(Date.now()));
    await page.goto(url.toString());
    await page.waitForFunction(() => !!window.__storyMode);
    await page.locator('[data-mode="story"]').click();
    await page.locator('[data-story-hero="boy"]').click();
    await page.locator('#story-skip').click();
    await page.waitForFunction(() => window.__storyMode.phase === 'play');

    async function sampleSky() {
      return page.evaluate(() => {
        const canvas = document.querySelector('#story-world');
        const pixels = canvas.getContext('2d').getImageData(360, 0, 900, 280).data;
        return { pixels: [...pixels], x: window.__storyMode.world.x };
      });
    }

    const before = await sampleSky();
    await page.waitForTimeout(1500);
    const after = await sampleSky();
    let changed = 0;
    for (let i = 0; i < before.pixels.length; i += 4) {
      if (Math.abs(before.pixels[i] - after.pixels[i]) + Math.abs(before.pixels[i + 1] - after.pixels[i + 1]) + Math.abs(before.pixels[i + 2] - after.pixels[i + 2]) > 18) changed++;
    }
    assert.equal(after.x, before.x, 'player must remain in place during the background check');
    assert.ok(changed > 80, scenario.name + ' city background should visibly animate while the hero is idle: ' + changed);
    console.log(scenario.name + ' city ambient motion passed while idle (' + changed + ' changed sky pixels in 1.5s)');
    await page.keyboard.press('KeyJ');
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => window.__storyMode.world.shots.at(-1).kind), 'boy');
    for (const hero of ['girl', 'rabbit']) {
      await page.locator('#story-back').click();
      await page.locator('[data-mode="story"]').click();
      await page.locator('[data-story-hero="' + hero + '"]').click();
      await page.locator('#story-skip').click();
      await page.keyboard.press('KeyJ');
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => window.__storyMode.world.shots.at(-1).kind), hero);
    }
    if (scenario.name === 'desktop') {
      await page.locator('#story-back').click();
      await page.locator('[data-mode="story"]').click();
      await page.locator('[data-story-hero="boy"]').click();
      await page.locator('#story-skip').click();
      await page.waitForFunction(() => window.__storyMode.phase === 'play');
      await page.evaluate(() => {const w=window.__storyMode.world;w.x=340;w.y=492;w.surfaceY=492;w.vx=0;w.vy=0;w.ground=true;});
      await page.keyboard.down('KeyD');
      await page.keyboard.press('Space');
      await page.waitForTimeout(800);
      await page.keyboard.up('KeyD');
      const landing = await page.evaluate(() => ({x:window.__storyMode.world.x,y:window.__storyMode.world.y,surfaceY:window.__storyMode.world.surfaceY,ground:window.__storyMode.world.ground}));
      assert.ok(landing.x >= 410 && landing.x <= 600, 'first jump should land on the first raised city platform: ' + JSON.stringify(landing));
      assert.ok(landing.surfaceY >= 400 && landing.surfaceY <= 510, 'first roof platform should be a real landing surface: ' + JSON.stringify(landing));
      assert.equal(landing.ground, true, 'hero should regain ground control after the landing');
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(300);
      await page.keyboard.up('KeyD');
      const rescue = await page.evaluate(() => ({count:window.__storyMode.world.rescue,crystals:window.__storyMode.world.crystalCount}));
      assert.equal(rescue.count, 1, 'rescue should only register after reaching the raised platform');
      assert.equal(rescue.crystals, 1, 'the platform route should expose its optional star crystal');
      console.log('desktop story platform landing, rescue, and crystal route passed');
    }
    assert.deepEqual(errors, [], scenario.name + ' story rendering should not throw');
    console.log(scenario.name + ' story-specific shots rendered for 天天、夏夏、兔宝');
    await context.close();
  }
} finally {
  await browser?.close();
  server?.kill();
}
