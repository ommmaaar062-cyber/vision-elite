import assert from 'node:assert';
import { KINGDOMS, kingdomState, loadKingdoms, kingdomLocked } from '../src/kingdoms.js';

assert.deepEqual(KINGDOMS.map(k=>k.id), ['shahinaz','banafsaj','ilyas','shaheen','panda','saleh','khawla','yaqin','omar','rawnaq'], 'v4 order: panda after shaheen, khawla/yaqin before omar, rawnaq last');
assert.equal(KINGDOMS[3].total, 50); assert.equal(KINGDOMS[3].level, 4); assert.deepEqual(KINGDOMS.map(k=>k.level), [1,2,3,4,5,6,7,8,9,10]); assert.ok(['panda','khawla','yaqin'].every(id=>KINGDOMS.find(k=>k.id===id).total===50));
assert.ok(KINGDOMS.every(k=>k.rule.includes('سؤال واحد')), 'every kingdom stage = 1 question');
assert.equal(KINGDOMS[0].difficulty.includes('سهل'), true);
assert.equal(KINGDOMS.at(-1).difficulty, 'أسطوري ديكتاتوري');
const lv=(n,best=1)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{best}]));
// fresh: only shahinaz open
let r=kingdomState({});
assert.equal(r[0].unlocked,true); assert.equal(r[1].unlocked,false); assert.equal(r.at(-1).unlocked,false);
assert.equal(r[0].current,true);
// complete shahinaz 100 -> banafsaj opens, ilyas still locked
r=kingdomState({shahinaz:{unlocked:100,levels:lv(100)}});
assert.equal(r[0].complete,true); assert.equal(r[1].unlocked,true); assert.equal(r[2].unlocked,false);
// partial does not open next
r=kingdomState({shahinaz:{unlocked:50,levels:lv(49)}});
assert.equal(r[1].unlocked,false);
// grandfather: existing rawnaq progress stays unlocked even if earlier incomplete
r=kingdomState({rawnaq:{stage:3,bestStage:3}});
assert.equal(r.at(-1).unlocked,true);
// saved ever-unlocked survives rawnaq reset to zero
const store={d:{'ve-rawnaq-v1':JSON.stringify({stage:0,bestStage:0}),'ve-kingdoms-v1':JSON.stringify({unlocked:['shahinaz','rawnaq']})},
 getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v}};
r=loadKingdoms(store);
assert.equal(kingdomLocked(r,'rawnaq'),false);
assert.equal(kingdomLocked(r,'banafsaj'),true);
// shaheen: locked until ilyas complete; saleh locked until shaheen complete
r=kingdomState({shahinaz:{levels:lv(100)},banafsaj:{levels:lv(50)},ilyas:{levels:lv(49)}});
assert.equal(r[3].unlocked,false, 'shaheen locked before ilyas complete'); assert.equal(kingdomLocked(r,'shaheen'),true);
r=kingdomState({shahinaz:{levels:lv(100)},banafsaj:{levels:lv(50)},ilyas:{levels:lv(50)}});
assert.equal(r[3].unlocked,true, 'shaheen opens after ilyas complete'); assert.equal(r[3].current,true);
assert.equal(r[4].unlocked,false, 'panda locked until shaheen complete'); assert.equal(kingdomLocked(r,'panda'),true);
r=kingdomState({shahinaz:{levels:lv(100)},banafsaj:{levels:lv(50)},ilyas:{levels:lv(50)},shaheen:{levels:lv(50)}});
assert.equal(r[3].complete,true); assert.equal(r[4].unlocked,true, 'panda opens after shaheen complete'); assert.equal(r[4].current,true); assert.equal(r[5].unlocked,false, 'saleh locked until panda complete');
// grandfather: old shaheen progress stays unlocked
r=kingdomState({shaheen:{levels:lv(3)}});
assert.equal(r[3].unlocked,true, 'old shaheen progress preserved/unlocked');
// complete chain to rawnaq
const full={shahinaz:{levels:lv(100)},banafsaj:{levels:lv(50)},ilyas:{levels:lv(50)},shaheen:{levels:lv(50)},panda:{levels:lv(50)},saleh:{levels:lv(50)},khawla:{levels:lv(50)},yaqin:{levels:lv(50)},omar:{levels:lv(50)}};
// grandfather: old saleh/omar/rawnaq progress stays unlocked despite new kingdoms inserted before them
r=kingdomState({saleh:{levels:lv(3)},omar:{levels:lv(2)}});
assert.equal(r.find(x=>x.id==='saleh').unlocked,true,'old saleh progress grandfathered');
assert.equal(r.find(x=>x.id==='omar').unlocked,true,'old omar progress grandfathered');
assert.equal(r.find(x=>x.id==='panda').unlocked,false,'panda locked for new path');
r=kingdomState(full);
assert.equal(r.at(-1).unlocked,true); assert.equal(r.at(-1).current,true);
console.log('test-kingdoms OK');
// play level
import { PLAY_LEVELS, loadPlayLevel, savePlayLevel, shiftedTier } from '../src/play-level.js';
assert.deepEqual(PLAY_LEVELS.map(l=>l.name),['سهل','متوسط','صعب','أسطوري']);
const st={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v}};
assert.equal(loadPlayLevel(st).id,'medium');
savePlayLevel('legendary',st); assert.equal(loadPlayLevel(st).id,'legendary');
assert.equal(shiftedTier(2,5,PLAY_LEVELS[0]),1);
assert.equal(shiftedTier(2,5,PLAY_LEVELS[2]),3);
assert.equal(shiftedTier(2,5,PLAY_LEVELS[3]),5);
console.log('test-play-level OK');
// v3.2 ascent: bottom->top, each win = one step
import { ascentPosition, segmentSteps } from '../src/kingdoms.js';
let a = ascentPosition(kingdomState({}));
assert.equal(a.stepsDone, 0); assert.equal(a.totalSteps, 600); assert.equal(a.index, 0);
assert.ok(a.fraction >= 0 && a.fraction < 1/10);
a = ascentPosition(kingdomState({ shahinaz: { levels: lv(50) } }));
assert.equal(a.stepsDone, 50); assert.equal(a.stepsToNext, 50);
assert.ok(Math.abs(a.fraction - 0.5/10) < 1e-9, 'half of first kingdom = half segment up');
const a2 = ascentPosition(kingdomState({ shahinaz: { levels: lv(51) } }));
assert.equal(a2.stepsDone, a.stepsDone + 1, 'one more win = one more step');
assert.ok(a2.fraction > a.fraction);
a = ascentPosition(kingdomState(full));
assert.equal(a.index, 9); assert.equal(a.next, null);
assert.deepEqual(segmentSteps({ done: 25, total: 50 }), [true,true,true,true,true,false,false,false,false,false]);
assert.equal(segmentSteps({ done: 0, total: 100 }).filter(Boolean).length, 0);
console.log('test-ascent OK');
// v3.3 inner kingdom maps + question swap system
import { INNER_THEMES, innerNodePos, innerBandOf } from '../src/kingdoms.js';
assert.deepEqual(Object.keys(INNER_THEMES), ['shahinaz','banafsaj','ilyas','shaheen','panda','saleh','khawla','yaqin','omar','rawnaq']);
assert.deepEqual(Object.values(INNER_THEMES).map(t=>t.terrain), ['village','ruins','stadium','mosque','bamboo','tech','ledger','clinic','market','castle']);
assert.ok(Object.values(INNER_THEMES).every(t=>t.house && t.house.includes('بيت')), 'every stage is a themed house');
assert.equal(INNER_THEMES.panda.house,'بيت بامبو'); assert.equal(INNER_THEMES.khawla.house,'بيت دفتر'); assert.equal(INNER_THEMES.yaqin.house,'بيت شفاء');
assert.ok(Object.values(INNER_THEMES).every(t=>t.scenery && t.landmarks.length===6), 'inner maps themed by character nature');
assert.ok(INNER_THEMES.shahinaz.place.includes('قرية'));
assert.ok(INNER_THEMES.rawnaq.place.includes('قلعة'));
let p1 = innerNodePos(1, 100), p100 = innerNodePos(100, 100);
assert.ok(p1.top > p100.top, 'inner map climbs bottom -> top');
assert.equal(innerNodePos(6, 50).row, 1);
assert.equal(innerNodePos(5, 50).left, innerNodePos(6, 50).left, 'serpentine turns at row end'); assert.ok(innerNodePos(10, 50).left < innerNodePos(6, 50).left, 'second row runs back');
assert.equal(innerBandOf(1), 0); assert.equal(innerBandOf(50), 4); assert.equal(innerBandOf(100), 9);
console.log('test-inner-maps OK');
import { replacementRiddle, levelRiddles } from '../src/data/riddles.js';
const orig = levelRiddles(1);
const fresh = replacementRiddle(1, orig.map(r => r.id), 12345);
assert.ok(!orig.some(r => r.id === fresh.id), 'wrong answer swaps to a different riddle');
assert.equal(fresh.options.length, 4); assert.equal(fresh.options[fresh.correct], fresh.a);
console.log('test-question-swap OK');
