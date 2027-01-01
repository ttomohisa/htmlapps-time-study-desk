import { test, expect } from '@playwright/test';
import { openApp, selectFixtureVideo } from '../helpers/app.mjs';
for (const width of [320, 360, 390, 430, 768, 1360]) {
  test(`no horizontal overflow, portrait contained, help reachable: ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 740});
    await openApp(page); await selectFixtureVideo(page, 'portrait.mp4');
    await expect(page.locator('#playButton')).toBeEnabled();
    for (const language of ['ja', 'en']) {
      if (language === 'en') await page.locator('#languageButton').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const button = await page.locator('#playButton').boundingBox(); expect(button.height).toBeGreaterThanOrEqual(48);
      await page.locator('#helpButton').click();
      await page.locator('#helpDialog .dialog-note').scrollIntoViewIfNeeded();
      await expect(page.locator('#helpDialog .dialog-note')).toBeInViewport();
      await page.keyboard.press('Escape'); await expect(page.locator('#helpButton')).toBeFocused();
    }
  });
}
test('short landscape viewport keeps help scrollable and player controls usable', async ({page}) => {
  await page.setViewportSize({width: 640, height: 360}); await openApp(page); await selectFixtureVideo(page);
  await expect(page.locator('#playButton')).toBeEnabled();
  await page.locator('#playButton').scrollIntoViewIfNeeded(); await expect(page.locator('#playButton')).toBeInViewport();
  await page.locator('#helpButton').click(); await page.locator('#helpDialog .dialog-note').scrollIntoViewIfNeeded();
  await expect(page.locator('#helpDialog .dialog-note')).toBeInViewport();
  await page.locator('#closeHelpButton').click(); await expect(page.locator('#helpButton')).toBeFocused();
});

for (const [width,height] of [[320,568],[390,844]]) {
  test(`fine adjustment and audio work during measurement at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height});
    await openApp(page);
    await selectFixtureVideo(page,'portrait.mp4');
    await page.locator('#startCycleButton').click();
    const summary=page.locator('#adjustments summary');
    await expect(summary).toBeVisible();
    await summary.click();
    await page.locator('#seekTime').fill('2.5');
    await page.locator('#seekTimeButton').click();
    await expect(page.locator('#position')).toHaveText('00:02.5');
    await page.locator('[data-seek="-0.1"]').click();
    await expect(page.locator('#position')).toHaveText('00:02.4');
    await page.locator('#muteButton').click();
    await expect(page.locator('video')).toHaveJSProperty('muted',true);
    await page.locator('#volume').press('ArrowLeft');
    await expect(page.locator('#volume')).toHaveValue('0.95');
    await expect.poll(()=>page.locator('video').evaluate(video=>video.volume)).toBeCloseTo(0.95,6);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await summary.click();
    await page.locator('#markBoundaryButton').click();
    await expect(page.locator('#currentStep')).toHaveText('工程2');
  });
}

for(const [width,height] of [[320,568],[360,568],[390,568],[430,568],[320,621],[360,640]]){
  test(`mobile_primary_flow_never_hides_controls at ${width}×${height}`,async({page})=>{
    await page.setViewportSize({width,height});
    await openApp(page);
    await selectFixtureVideo(page,'portrait.mp4');
    await page.locator('#startCycleButton').click();
    for(const language of ['ja','en']){
      if(language==='en')await page.locator('#languageButton').click();
      await page.evaluate(()=>window.scrollTo(0,0));
      const tabs=await page.locator('.mobile-tabs').boundingBox();
      for(const id of ['markBoundaryButton','finishCycleButton']){
        const button=await page.locator('#'+id).boundingBox();
        expect(button.y).toBeGreaterThanOrEqual(0);
        expect(button.height).toBeGreaterThanOrEqual(48);
        expect(button.y+button.height,`${id} at ${width}×${height} (${language})`).toBeLessThanOrEqual(tabs.y);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      for(const name of ['review','results','measure']){
        await page.locator(`.mobile-tabs [data-page="${name}"]`).click();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      }
    }
  });
}
