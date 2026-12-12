/* SajuAnalysis v0.4 — direct stems/branches only, not an inference of elemental strength. */
(function(root){
'use strict';
const STEMS=Object.freeze({'甲':'목','乙':'목','丙':'화','丁':'화','戊':'토','己':'토','庚':'금','辛':'금','壬':'수','癸':'수'});
const BRANCHES=Object.freeze({'寅':'목','卯':'목','巳':'화','午':'화','辰':'토','戌':'토','丑':'토','未':'토','申':'금','酉':'금','亥':'수','子':'수'});
const ORDER=['목','화','토','금','수'];
const PILLAR_KEYS=['year','month','day','hour'];
function analyze(pillars){
  const counts=Object.fromEntries(ORDER.map(k=>[k,0]));
  const accepted={year:null,month:null,day:null,hour:null};
  const missing=[],invalid=[];
  for(const k of PILLAR_KEYS){
    const p=pillars && pillars[k];
    if(p===null||p===undefined||p===''){missing.push(k);continue;}
    if(typeof p!=='string'||[...p].length!==2||!STEMS[[...p][0]]||!BRANCHES[[...p][1]]){
      invalid.push(k);continue;
    }
    const [stem,branch]=[...p];
    accepted[k]=p;
    counts[STEMS[stem]]++;
    counts[BRANCHES[branch]]++;
  }
  const counted=Object.values(counts).reduce((a,b)=>a+b,0);
  const complete=missing.length===0&&invalid.length===0&&counted===8;
  return {status:invalid.length?'invalid':complete?'complete':counted?'partial':'unavailable',
    counts, counted, expected:8, complete, missing, invalid, pillars:accepted,
    method:'visible-stems-branches-v1',
    note:'천간·지지의 겉오행만 단순 집계한 결과입니다. 지장간, 월령, 오행의 강약이나 용신을 판단하지 않습니다.'};
}
function interpretationDraft(calc,analysis){
  if(!calc||!['ok','partial'].includes(calc.status)||!analysis||analysis.status==='invalid'||analysis.status==='unavailable')return null;
  // This object is a typed request draft only: no network requests or user identifiers.
  return {schemaVersion:1,kind:'saju-summary',ruleVersion:calc.ruleVersion||null,
    pillars:{...analysis.pillars},visibleElements:{...analysis.counts},
    completeness:analysis.complete?'complete':'partial',
    limitations:[...(calc.warnings||[]).filter(x=>typeof x==='string').slice(0,8),analysis.note],
    sections:['summary','personality','wealth','career','relationships'],
    advisory:'전통 명리학 소재의 참고·오락용 해석. 운명·건강·재산의 확정적 예언 금지.'};
}
root.SajuAnalysis=Object.freeze({analyze,interpretationDraft,version:'0.4.0'});
})(typeof window!=='undefined'?window:globalThis);
