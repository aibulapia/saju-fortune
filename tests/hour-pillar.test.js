'use strict';
const assert=require('node:assert/strict');require('../manse-engine.js');
const calc=(date,time='12:00',known='yes')=>globalThis.SajuManse.calculate({calendar:'solar',date,time,known});
assert.deepEqual(calc('1970-02-22','16:38').pillars,{year:'庚戌',month:'戊寅',day:'癸酉',hour:'庚申'});
assert.equal(calc('1970-02-22','16:10').pillars.hour,null);
assert.equal(calc('1970-02-22','16:55').pillars.hour,null);
assert.equal(calc('1970-02-22','23:30').pillars.hour,null);
assert.equal(calc('1970-02-22','23:30').pillars.day,null);
assert.equal(calc('1970-02-22','00:30').pillars.hour,null);
assert.equal(calc('1970-02-22','02:30').pillars.hour,'癸丑');
assert.equal(calc('1970-02-22','16:38','no').pillars.hour,null);
assert.equal(calc('1988-06-05','16:38').status,'error');
for(let hr=0;hr<24;hr++)for(let min=0;min<60;min++){
 const r=calc('1970-02-22',String(hr).padStart(2,'0')+':'+String(min).padStart(2,'0'));
 if(r.pillars.hour){ assert.equal(r.pillars.hour.length,2);assert.ok(!r.warnings.some(w=>w.includes('표시하지 않습니다')));}
}
console.log('PASS: hour pillar, policy ambiguity, 1,440 per-minute cases');