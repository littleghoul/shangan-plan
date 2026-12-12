import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFileSync,existsSync} from 'node:fs';

await build({entryPoints:['src/utils/raidRules.ts','src/utils/storage.ts','src/data/voiceManifest.ts'],
  outdir:'.tmp-test-out', bundle:true, format:'esm', platform:'node',target:'node22'});
const {createDeck, loadBanks, waveInfo, raidRewards, usableQuestion} = await import('../.tmp-test-out/utils/raidRules.js');
const {normalizeProfile} = await import('../.tmp-test-out/utils/storage.js');
const {resolveOperatorVoiceUrl:voice} = await import('../.tmp-test-out/data/voiceManifest.js');
let fail;
global.fetch = async url => {
  if (fail && url.includes(fail)) throw Error('Unreachable');
  return new Response(readFileSync('public/'+url));
};
const run = () => loadBanks(new AbortController().signal);
const {banks,questions:qs} = await run();
assert.equal(banks.length,8);
assert.equal(qs.length,1830);
assert.equal(new Set(qs.map(q => q.id)).size,qs.length);
assert(!usableQuestion({...qs[0],answer:'AC'}));
assert(!usableQuestion({...qs[0],answer:'D',D:''}));
fail='preschool_edu';
const partial=await run();
assert.equal(partial.failed.length,1);
assert.equal(partial.banks.length,7);
fail='index.json';
await assert.rejects(run);
const profile=normalizeProfile({wrongIds: [qs[0].id,qs[1].id,qs[2].id],
  todayAnswered:23,claimedQuestsDate:'2020-01-01',bankStats:{
    logic_filling:{answered:5,correct:5},common_sense:{answered:10,correct:2},tech_sense:{answered:1,correct:0}
  }});
assert.equal(profile.todayAnswered,0);
const deck=createDeck(qs,'focus',profile);
assert.equal(deck.length,5);
assert.equal(new Set(deck).size,5);
assert(deck.slice(0,2).every(q=>profile.wrongIds.includes(q.id)));
assert(deck.slice(2).every(q=>q.bankId==='common_sense'));
assert.equal(createDeck(qs,'wrong',profile).length,3);
assert.equal(createDeck(qs,'logic_filling',profile).length,272);
assert.deepEqual(waveInfo(0,1,5),{size:1,position:1,checkpoint:true,boss:false,last:true});
assert.deepEqual(waveInfo(4,6,5),{size:5,position:5,checkpoint:true,boss:true,last:false});
assert.deepEqual(waveInfo(5,6,5),{size:1,position:1,checkpoint:true,boss:false,last:true});
assert.deepEqual(raidRewards(0,false,0,80,20),{bonusCoins:0,xpGained:0});
assert.deepEqual(raidRewards(4,true,100,80,20),{bonusCoins:180,xpGained:93});
for(const cue of ['select','skill','combo','miss','upgrade','extract_ok']){
  const normal=voice('op-01',cue);
  const night=voice('op-01',cue,'skin_yanyu_nightflight');
  if (cue==='extract_ok') assert.equal(normal,null);
  else assert(normal.includes('/liyou/') && existsSync('public/'+normal));
  assert(night.includes('/nightflight/')===['select','skill','extract_ok'].includes(cue));
  assert(existsSync('public/'+night));
  assert(!voice('op-02',cue,'skin_yanyu_nightflight')?.includes('/liyou/'));
}
console.log('PASS: 1830 questions, partial/failed loading, daily reset, training, checkpoints, rewards and voice routes');
