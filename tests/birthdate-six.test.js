'use strict';
const assert=require('node:assert/strict');
require('../saju-birthdate.js');
require('../manse-engine.js');
const {parseSix,sixFromIso}=globalThis.SajuBirthDate;
const date={year:2026,month:12,day:13};
const cases={
 '700222':'1970-02-22',
 '990101':'1999-01-01',
 '000101':'2000-01-01',
 '250315':'2025-03-15',
 '500101':'1950-01-01',
 '260101':'2026-01-01',
 '261214':'1926-12-14'
};
for(const [six,iso] of Object.entries(cases)){
 assert.equal(parseSix(six,date).date,iso);
 assert.equal(sixFromIso(iso,date),six);
}
for(const bad of ['','70022','abc222','7002222','701300','700200','700232'])assert.equal(parseSix(bad,date).ok,false);
assert.equal(sixFromIso('1920-01-01',date),'');
assert.equal(sixFromIso('2027-01-01',date),'');
assert.equal(sixFromIso('1970-02-22',date),'700222');
assert.equal(parseSix('700222',{year:2031,month:1,day:1}).date,'1970-02-22');
assert.equal(parseSix('000101',{year:2101,month:1,day:1}).date,'2100-01-01');
const profile={version:1,gender:'male',calendar:'solar',known:'yes',date:parseSix('700222',date).date,time:'16:38'};
const result=globalThis.SajuManse.calculate(profile);
assert.deepEqual(result.pillars,{year:'庚戌',month:'戊寅',day:'癸酉',hour:'庚申'});
assert.equal(globalThis.SajuManse.calculate({...profile,date:'1970-02-30'}).status,'error');
assert.equal(globalThis.SajuManse.calculate({...profile,calendar:'lunar',date:'1970-13-01'}).status,'error');
console.log('PASS: six-digit mapping, 100-year bounds, invalid inputs, legacy ISO restore, engine integration');
