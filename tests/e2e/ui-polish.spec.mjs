import { test, expect } from '@playwright/test';
import { openApp, selectFixtureVideo } from '../helpers/app.mjs';

test('desktop intro follows Browser Kitty hierarchy and uses fully local processing copy', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await openApp(page);
  await expect(page.locator('#heroTitle')).toHaveText('作業動画を工程ごとに区切って時間を比較');
  await expect(page.locator('.page-intro > div:first-child > p')).toContainText('動画を見ながら工程の区切りを記録');
  await expect(page.locator('.local-badge')).toContainText('完全ローカル処理');
  const size = parseFloat(await page.locator('#heroTitle').evaluate(el => getComputedStyle(el).fontSize));
  expect(size).toBeLessThanOrEqual(28);
});

test('help icon has an explicit dot and saved-analysis action is readable but secondary', async ({ page }) => {
  await openApp(page);
  const help = page.locator('header #helpButton');
  await expect(help).toHaveAttribute('aria-controls', 'helpDialog');
  await expect(help).toHaveAccessibleName(/使い方|Help/);
  const dot = help.locator('svg path[d="M12 17h.01"]');
  await expect(dot).toHaveCount(1);
  expect(await dot.evaluate(path => {
    const style = getComputedStyle(path);
    return style.stroke !== 'none' && style.strokeLinecap === 'round' && parseFloat(style.strokeWidth) > 0;
  })).toBe(true);
  await help.click();
  await expect(page.locator('#helpDialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(help).toBeFocused();
  const open = page.locator('#openAnalysisInlineButton');
  await expect(open).toBeEnabled();
  const style = await open.evaluate(el => {
    const s=getComputedStyle(el); return {background:s.backgroundColor,color:s.color,opacity:s.opacity,border:s.borderColor};
  });
  expect(style.opacity).toBe('1');
  expect(style.background).toBe('rgba(0, 0, 0, 0)');
  expect(style.color).not.toBe('rgb(242, 247, 244)');
});

test('desktop workspace keeps measurement focused while using the full workbench width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openApp(page); await selectFixtureVideo(page);
  // The empty drop zone is narrower until metadata for the selected video is ready.
  await expect(page.locator('#mediaStatus')).toHaveAttribute('data-state', 'ready');
  await expect(page.locator('#measurePanel')).toBeVisible();
  const panel = await page.locator('.player-panel').boundingBox();
  const player = await page.locator('#playerRegion').boundingBox();
  const measure = await page.locator('#measurePanel').boundingBox();
  expect(panel.width).toBeGreaterThanOrEqual(1180);
  expect(player.width).toBeGreaterThan(700);
  expect(measure.width).toBeGreaterThan(300);
  await expect(page.locator('#recordCard')).toBeHidden();
  await page.locator('#startCycleButton').click();await page.locator('#seekBar').evaluate(input=>{input.value='.6';input.dispatchEvent(new Event('change',{bubbles:true}));});
  await page.waitForFunction(()=>document.querySelector('#mediaStatus').dataset.state==='ready');await page.locator('#markBoundaryButton').click();
  await expect(page.locator('#recordCard')).toBeHidden();
});


test('measurement page defers management and export cards until their dedicated screens', async ({page})=>{
  await openApp(page);await selectFixtureVideo(page);await page.locator('#startCycleButton').click();
  await expect(page.locator('#cyclesCard')).toBeHidden();await expect(page.locator('#analysisCard')).toBeHidden();await expect(page.locator('#sourceCard')).toBeHidden();
  await page.locator('.workspace-switch [data-page="results"]').click();await expect(page.locator('#analysisCard')).toBeVisible();await expect(page.locator('#sourceCard')).toBeVisible();
});


test('desktop review keeps record details in a dedicated inspector beside the editor', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openApp(page); await selectFixtureVideo(page);
  const { measureFirstCycle } = await import('../helpers/app.mjs');
  await measureFirstCycle(page);
  await page.locator('.workspace-switch [data-page="review"]').click();
  await expect(page.locator('#cyclesCard')).toBeHidden();
  await expect(page.locator('#recordCard')).toBeVisible();
  const player=await page.locator('.player-panel').boundingBox();
  const record=await page.locator('#recordCard').boundingBox();
  expect(record.x).toBeGreaterThan(player.x+player.width);
  expect(record.width).toBeGreaterThanOrEqual(350);
  expect(record.width).toBeLessThanOrEqual(430);
  expect(await page.locator('.side-column').evaluate(el=>getComputedStyle(el).overflowY)).toBe('auto');
});

test('desktop results keeps management cards in a narrow rail beside the statistics', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openApp(page); await selectFixtureVideo(page);
  const { measureFirstCycle } = await import('../helpers/app.mjs');
  await measureFirstCycle(page);
  await page.locator('.workspace-switch [data-page="results"]').click();
  const cycles=await page.locator('#cyclesCard').boundingBox();
  const analysis=await page.locator('#analysisCard').boundingBox();
  const source=await page.locator('#sourceCard').boundingBox();
  expect(cycles.width).toBeGreaterThanOrEqual(310);
  expect(cycles.width).toBeLessThanOrEqual(370);
  expect(Math.abs(cycles.width-analysis.width)).toBeLessThanOrEqual(4);
  expect(Math.abs(cycles.width-source.width)).toBeLessThanOrEqual(4);
  expect(analysis.y).toBeGreaterThan(cycles.y);
  expect(source.y).toBeGreaterThan(analysis.y);
});


test('desktop measure is a side-by-side workbench with the action dock beside the video', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openApp(page); await selectFixtureVideo(page);
  await page.waitForFunction(() => document.querySelector('#mediaStatus')?.dataset.state==='ready');
  // The player's video metadata may resize the grid after the file picker resolves.
  // Measure all boxes in a single animation frame and wait for the settled layout.
  const geometry=()=>page.evaluate(()=>{
    const player=document.querySelector('#playerRegion').getBoundingClientRect();
    const measure=document.querySelector('#measurePanel').getBoundingClientRect();
    const action=document.querySelector('#startCycleButton').getBoundingClientRect();
    return {playerWidth:player.width,measureWidth:measure.width,
      sideBySide:measure.left>=player.right-2,topGap:Math.abs(measure.top-player.top),
      actionWidth:action.width,actionHeight:action.height};
  });
  await expect.poll(async()=> (await geometry()).sideBySide,{timeout:8000}).toBe(true);
  const g=await geometry();
  expect(g.playerWidth).toBeGreaterThan(700);
  expect(g.measureWidth).toBeGreaterThan(320);
  expect(g.sideBySide).toBe(true);
  expect(g.topGap).toBeLessThanOrEqual(4);
  expect(g.actionWidth).toBeGreaterThan(300);
  expect(g.actionHeight).toBeGreaterThanOrEqual(58);
});

test('desktop review keeps the record inspector beside the video editor', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openApp(page); await selectFixtureVideo(page);
  const { measureFirstCycle } = await import('../helpers/app.mjs');
  await measureFirstCycle(page);
  await page.locator('.workspace-switch [data-page="review"]').click();
  const player=await page.locator('.player-panel').boundingBox();
  const record=await page.locator('#recordCard').boundingBox();
  expect(record.x).toBeGreaterThan(player.x+player.width);
  expect(record.width).toBeGreaterThanOrEqual(350);
  expect(record.width).toBeLessThanOrEqual(430);
  const overflow=await page.locator('.side-column').evaluate(el=>getComputedStyle(el).overflowY);
  expect(['auto','scroll']).toContain(overflow);
});

test('desktop results uses the full main area with a sticky management rail', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openApp(page); await selectFixtureVideo(page);
  const { measureFirstCycle } = await import('../helpers/app.mjs');
  await measureFirstCycle(page);
  await page.locator('.workspace-switch [data-page="results"]').click();
  await expect(page.locator('#playerRegion')).toBeHidden();
  const results=await page.locator('#resultsWorkspace').boundingBox();
  const rail=await page.locator('.side-column').boundingBox();
  expect(results.width).toBeGreaterThan(800);
  expect(rail.x).toBeGreaterThan(results.x+results.width);
  expect(rail.width).toBeGreaterThanOrEqual(310);
});
