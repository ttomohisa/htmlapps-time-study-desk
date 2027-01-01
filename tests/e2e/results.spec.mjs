import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {openApp} from '../helpers/app.mjs';
import {makeFixture,repeatedPhaseProject} from '../helpers/fixtures.mjs';

async function loadFixture(page,id,{replace=false}={}){
  await page.locator('#analysisInput').setInputFiles({name:`${id}.tsd.json`,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(makeFixture(id)))});
  if(replace){await expect(page.locator('#appConfirmDialog')).toBeVisible();await page.locator('#appConfirmOk').click();}
  await expect(page.locator('#resultsWorkspace')).toBeVisible();
}
async function openFixture(page,id='F1'){await openApp(page);await loadFixture(page,id);}

test('results_use_same_summary_as_core_fixture and show transparent denominators',async({page})=>{
  await openFixture(page,'F1');
  await expect(page.locator('#resultRecordedCount')).toHaveText('3');
  await expect(page.locator('#resultIncludedCount')).toHaveText('3');
  await expect(page.locator('#resultOverallMean')).toContainText('39.0');
  await expect(page.locator('#resultOverallMedian')).toContainText('34.0');
  const phase3=page.locator('.phase-stat-card[data-phase-id="phase-3"]');
  await expect(phase3.locator('[data-stat="mean"]')).toContainText('10.0');
  await expect(phase3.locator('[data-stat="n"]')).toContainText('n=3');
  await expect(page.locator('#phaseAverageChart .phase-bar')).toHaveCount(4);
  await expect(page.locator('#timeTableRows > [data-cycle-id]')).toHaveCount(3);
});

test('repeated steps show one combined column, chart bar and mobile line',async({page})=>{
  await openApp(page);
  await page.locator('#analysisInput').setInputFiles({name:'repeated.tsd.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(repeatedPhaseProject()))});
  await expect(page.locator('#resultOverallMean')).toContainText('39.0');
  const cells=page.locator('#timeTableRows [data-cycle-id="cycle-1"] [data-phase-id="phase-1"]');
  await expect(cells).toHaveCount(1);
  await expect(cells).toContainText('16.0');
  await expect(page.locator('#phaseAverageChart .phase-bar')).toHaveCount(3);
  await expect(page.locator('.phase-stat-card[data-phase-id="phase-1"] [data-stat="n"]')).toHaveText('n=3');
  await page.setViewportSize({width:390,height:844});
  const lines=page.locator('#timeTableCards [data-cycle-id="cycle-1"] .cycle-result-line').filter({hasText:'工程1'});
  await expect(lines).toHaveCount(1);
  await expect(lines).toContainText('16.0');
});

for(const {fixture,cycle,label,other,english,seconds,range,breakdown} of [
  {fixture:'F1',cycle:3,label:'中断',other:'未観測',english:'Interruption',seconds:'15.0',range:'101–116',breakdown:'#selectedInterruption'},
  {fixture:'F3',cycle:4,label:'未観測',other:'中断',english:'Not observed',seconds:'5.0',range:'186–191',breakdown:'#selectedUnobserved'}
]){
  test(`phone cards show ${fixture} cycle totals and open the matching evidence`,async({page})=>{
    await openFixture(page,fixture);
    const row=page.locator(`#timeTableRows > tr[data-cycle-id="cycle-${cycle}"]`);
    await expect(row.getByRole('button',{name:`${seconds} 秒`,exact:true})).toBeVisible();
    await page.locator('#resultsCycleSelect').selectOption(`cycle-${cycle}`);
    await expect(page.locator(breakdown)).toHaveText(`${seconds} 秒`);
    await page.setViewportSize({width:390,height:844});
    await expect(row).toBeHidden();
    const card=page.locator(`#timeTableCards > article[data-cycle-id="cycle-${cycle}"]`);
    const line=name=>card.locator('.cycle-result-line').filter({has:page.getByText(name,{exact:true})});
    await expect(card).toBeVisible();
    await expect(line(label).getByRole('button')).toHaveText(`${seconds} 秒`);
    await expect(line(other).getByText('0.0 秒',{exact:true})).toBeVisible();
    await expect(line(other).getByRole('button')).toHaveCount(0);
    if(fixture==='F3')await expect(line('工程3')).toContainText('未観測 · 記録済み 4.0 秒');
    await page.locator('#languageButton').click();
    const evidence=line(english).getByRole('button');
    await expect(evidence).toHaveText(`${seconds} s`);
    await evidence.click();
    await expect(page.locator('#evidenceRange')).toHaveText(`${range} s`);
    await expect(page.locator('#playEvidenceButton')).toBeDisabled();
  });
}

test('missing, unobserved, incomplete and excluded records keep their meaning',async({page})=>{
  await openFixture(page,'F2');
  await expect(page.locator('#timeTableRows > [data-cycle-id="cycle-4"] [data-phase-id="phase-3"]')).toContainText('実施なし');
  await loadFixture(page,'F3',{replace:true});
  await expect(page.locator('#timeTableRows > [data-cycle-id="cycle-4"] [data-phase-id="phase-3"]')).toContainText('未観測');
  await expect(page.locator('#timeTableRows > [data-cycle-id="cycle-4"] [data-phase-id="phase-3"]')).toContainText('4.0');
  await loadFixture(page,'F4',{replace:true});
  await expect(page.locator('#resultIncompleteCount')).toHaveText('1');
  await expect(page.locator('#resultOverallMean')).toContainText('39.0');
  await loadFixture(page,'F5',{replace:true});
  await expect(page.locator('#resultIncludedCount')).toHaveText('2');
  await expect(page.locator('#resultExcludedCount')).toHaveText('1');
  await expect(page.locator('#resultOverallMean')).toContainText('33.5');
  await expect(page.locator('#timeTableRows > [data-cycle-id="cycle-3"]')).toContainText('条件が異なる');
});

test('switching the breakdown keeps the table and clears unrelated validation errors',async({page})=>{
  await openFixture(page,'F1');
  const row=await page.locator('#timeTableRows tr').first().elementHandle();
  await page.locator('#resultExclusionToggle').check();
  await page.locator('#applyExclusionButton').click();
  await expect(page.locator('#exclusionError')).toBeVisible();
  await page.locator('#resultsCycleSelect').selectOption('cycle-3');
  await expect(page.locator('#selectedElapsed')).toContainText('50.0');
  await expect(page.locator('#selectedRecordedPhase')).toContainText('35.0');
  await expect(page.locator('#selectedInterruption')).toContainText('15.0');
  await expect(page.locator('#exclusionError')).toBeHidden();
  await expect(page.locator('#resultExclusionToggle')).not.toBeChecked();
  expect(await row.evaluate(el=>el.isConnected)).toBe(true);
});

test('large results use ranges on both layouts but compute and export every cycle',async({page})=>{
  const p=makeFixture('F1'),sample=p.cycles[0];
  p.source.durationUs=3000e6;
  p.cycles=Array.from({length:51},(_,i)=>{
    const c=structuredClone(sample);
    c.id='cycle-'+(i+1);
    for(const boundary of c.boundaries){boundary.id+='-'+i;boundary.timeUs+=i*40e6;}
    for(const o of c.occurrences)o.id+='-'+i;
    for(const span of c.spans){span.id+='-'+i;span.occurrenceId+='-'+i;}
    return c;
  });
  await openApp(page);
  await page.locator('#analysisInput').setInputFiles({name:'many.tsd.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});
  await expect(page.locator('#resultIncludedCount')).toHaveText('51');
  const range=page.locator('#timeTableRange');
  await expect(range).toBeVisible();
  await expect(page.locator('#timeTableRows tr')).toHaveCount(25);
  await range.focus();
  await page.keyboard.press('End');
  await expect(range).toBeFocused();
  await expect(range).toHaveValue('50');
  await expect(page.locator('#timeTableRows tr')).toHaveCount(1);
  await expect(page.locator('#timeTableRows tr')).toHaveAttribute('data-cycle-id','cycle-51');
  await page.setViewportSize({width:320,height:700});
  await expect(page.locator('#timeTableCards > article[data-cycle-id="cycle-51"]')).toBeVisible();
  await page.locator('#languageButton').click();
  await expect(range).toHaveAccessibleName('Cycles shown');
  await expect(range.locator('option:checked')).toContainText('51');
  await range.selectOption({index:1});
  await expect(page.locator('#timeTableCards article').first()).toHaveAttribute('data-cycle-id','cycle-26');
  await expect(page.locator('#resultIncludedCount')).toHaveText('51');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const pending=page.waitForEvent('download');
  await page.locator('#exportTimeTableCsvButton').click();
  const lines=(await readFile(await (await pending).path(),'utf8')).trim().split('\r\n');
  expect(lines).toHaveLength(52);
  expect(lines[1]).toContain('"cycle-1"');
  expect(lines.at(-1)).toContain('"cycle-51"');
  await loadFixture(page,'F1',{replace:true});
  await expect(range).toBeHidden();
  await expect(page.locator('#timeTableCards article')).toHaveCount(3);
});

test('cycle exclusion requires a reason and updates the same summary immediately',async({page})=>{
  await openFixture(page,'F1');
  await page.locator('#resultsCycleSelect').selectOption('cycle-3');
  await page.locator('#resultExclusionToggle').check();
  await page.locator('#applyExclusionButton').click();
  await expect(page.locator('#exclusionError')).toBeVisible();
  await page.locator('#resultExclusionReason').fill('条件が異なる');
  await page.locator('#applyExclusionButton').click();
  await expect(page.locator('#resultIncludedCount')).toHaveText('2');
  await expect(page.locator('#resultOverallMean')).toContainText('33.5');
  await expect(page.locator('#timeTableRows > [data-cycle-id="cycle-3"]')).toContainText('条件が異なる');
  await page.locator('#resultExclusionToggle').uncheck();
  await page.locator('#applyExclusionButton').click();
  await expect(page.locator('#resultIncludedCount')).toHaveText('3');
});

test('zero-result and phone layouts remain readable without page overflow',async({page})=>{
  await page.setViewportSize({width:320,height:740});
  const empty=makeFixture('F1');empty.cycles=[];
  await openApp(page);await page.locator('#analysisInput').setInputFiles({name:'empty.tsd.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(empty))});
  await expect(page.locator('body')).toHaveAttribute('data-current-page','results');
  await expect(page.locator('#resultsEmpty')).toBeVisible();
  await expect(page.locator('#resultOverallMean')).toContainText('—');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
