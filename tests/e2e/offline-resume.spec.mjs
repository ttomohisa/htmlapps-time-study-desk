import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {openApp,selectFixtureVideo,seekVideo} from '../helpers/app.mjs';

// A narrow viewport exercises the touch UI, not the device's file picker.
for(const variant of ['readable','self-extract']){
  test('three cycles survive an offline restart and a mismatched video: '+variant,async({browser})=>{
    test.setTimeout(60000);
    const issues=[];
    async function offlinePage(){
      const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,acceptDownloads:true,locale:'ja-JP'});
      page.on('pageerror',error=>issues.push(error.message));
      page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url());});
      // Blocking requests keeps file: navigations working in WebKit.
      await page.route(/^https?:/,route=>route.abort());
      await page.routeWebSocket(/.*/,socket=>{issues.push(socket.url());return socket.close();});
      await openApp(page,variant);
      return page;
    }
    const first=await offlinePage();
    const tap=selector=>first.locator(selector).tap();
    await selectFixtureVideo(first);
    await expect(first.locator('#mediaStatus')).toHaveAttribute('data-state','ready');
    for(let i=0;i<3;i++){
      if(i){
        await tap('.mobile-tabs [data-page="measure"]');
        await seekVideo(first,i);
      }
      await tap('#startCycleButton');
      await seekVideo(first,i+.4);
      await tap('#markBoundaryButton');
      await seekVideo(first,i+.8);
      await tap(i?'#markBoundaryButton':'#finishCycleButton');
      await expect(first.locator('#cycleState')).toHaveText('完了');
    }
    await tap('.mobile-tabs [data-page="results"]');
    await expect(first.locator('#resultIncludedCount')).toHaveText('3');
    const pending=first.waitForEvent('download');
    await tap('#saveAnalysisButton');
    const bytes=await readFile(await (await pending).path());
    const saved=JSON.parse(bytes);
    expect(saved.cycles).toHaveLength(3);
    expect(saved.cycles.map(c=>c.spans.length)).toEqual([2,2,2]);
    expect(bytes.toString()).not.toMatch(/blob:|"video"|"currentTime"/);
    await first.close();

    const reopened=await offlinePage();
    await reopened.locator('#analysisInput').setInputFiles({name:'reopen.tsd.json',mimeType:'application/json',buffer:bytes});
    await expect(reopened.locator('#resultIncludedCount')).toHaveText('3');
    const reconnect=reopened.locator('#reconnectVideoInput');
    await reconnect.setInputFiles(resolve('tests/fixtures/media/portrait.mp4'));
    await expect(reopened.locator('#sourceMatchError')).toBeVisible();
    await expect(reopened.locator('video')).toHaveCount(0);
    await reconnect.setInputFiles(resolve('tests/fixtures/media/landscape.mp4'));
    await reopened.locator('#appConfirmOk').tap();
    await expect(reopened.locator('#reconnectOriginalButton')).toBeHidden();
    await reopened.locator('.mobile-tabs [data-page="review"]').tap();
    await expect(reopened.locator('video')).toHaveJSProperty('paused',true);
    await reopened.locator('.mobile-tabs [data-page="results"]').tap();
    const savedAgain=reopened.waitForEvent('download');
    await reopened.locator('#saveAnalysisButton').tap();
    const actual=JSON.parse(await readFile(await (await savedAgain).path(),'utf8'));
    for(const key of ['phases','procedures','cycles'])expect(actual[key]).toEqual(saved[key]);
    await reopened.close();
    expect(issues).toEqual([]);
  });
}
