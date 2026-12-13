/* Six-digit birth date UI. Preserve YYYY-MM-DD in localStorage and calculation engine. */
(function(root){
'use strict';
function koreaToday(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const obj=Object.fromEntries(parts.filter(x=>['year','month','day'].includes(x.type)).map(x=>[x.type,Number(x.value)]));
 return {year:obj.year,month:obj.month,day:obj.day};
}
const iso=(y,m,d)=>String(y).padStart(4,'0')+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
function parseSix(value,today=koreaToday()){
 if(!/^\d{6}$/.test(value||''))return {ok:false,message:'생년월일 숫자 6자리를 입력해 주세요. (예: 700222)'};
 const yy=Number(value.slice(0,2)),m=Number(value.slice(2,4)),d=Number(value.slice(4,6));
 if(m<1||m>12||d<1||d>31)return {ok:false,message:'월 또는 일을 확인해 주세요.'};
 let year=Math.floor(today.year/100)*100+yy;
 const todayKey=iso(today.year,today.month,today.day);
 if(iso(year,m,d)>todayKey)year-=100;
 // Most recent 100-year window; keep the birth-date input deterministic by local KST date.
 const oldestKey=iso(today.year-100,today.month,today.day);
 if(iso(year,m,d)<oldestKey)return {ok:false,message:'최근 100년 이내 출생일을 입력해 주세요.'};
 return {ok:true,date:iso(year,m,d)};
}
function sixFromIso(date,today=koreaToday()){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return '';
 const six=date.slice(2,4)+date.slice(5,7)+date.slice(8,10);
 const parsed=parseSix(six,today);
 // Do not reinterpret old saved data when same YY now maps to another century.
 return parsed.ok&&parsed.date===date?six:'';
}
root.SajuBirthDate=Object.freeze({parseSix,sixFromIso,koreaToday});
})(typeof window!=='undefined'?window:globalThis);
