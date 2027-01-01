import {test,expect} from '@playwright/test';
import {openApp} from '../helpers/app.mjs';

test('v1.0.5 shows useful local-save help rather than release-candidate instructions in both languages',async({page})=>{
  await openApp(page);
  await expect(page.locator('header #versionBadge, header .version-badge')).toHaveCount(0);
  await expect(page.locator('[data-bk-footer] .footer-meta > span:first-child')).toHaveText('v1.0.5');
  await expect(page.locator('[data-bk-about] #buildVersion')).toHaveText('1.0.5');
  await expect(page.locator('[data-i18n="nextStage"]')).toContainText('分析データの保管');
  await expect(page.locator('[data-i18n="helpPhoneBody"]')).toContainText('位置の微調整・音量');
  await page.locator('#languageButton').click();
  await expect(page.locator('[data-i18n="nextStage"]')).toContainText('Keep a copy');
  await expect(page.locator('[data-i18n="helpPhoneBody"]')).toContainText('Fine adjustment & audio');
  await expect(page.locator('#screenStatus')).toHaveText(await page.locator('[data-i18n="tabMeasure"]').first().textContent());
  await expect(page.locator('[data-i18n="nextStage"]')).not.toContainText('release-candidate');
});

test('playback pause and work interruption remain distinct bilingual labels',async({page})=>{
  await openApp(page);
  await expect(page.locator('#playLabel')).toHaveText('再生');
  await expect(page.locator('#beginInterruptionButton')).toHaveText('中断を記録');
  await page.locator('#languageButton').click();
  await expect(page.locator('#playLabel')).toHaveText('Play');
  await expect(page.locator('#beginInterruptionButton')).toHaveText('Mark interruption');
});
