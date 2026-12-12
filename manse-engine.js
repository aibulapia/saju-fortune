/* SajuManse v0.3 — local calculation, experimental verified ranges; no external requests.
 * Lunar table: KoreanLunarCalendar (usingsky/korean_lunar_calendar_py), 1961–2050.
 * KoreanLunarCalendar copyright (c) 2016 Jinil Lee (usingsky), MIT license.
 * Solar terms: Swiss Ephemeris 2.10.03 apparent Sun longitude, 12 monthly 'jeol' terms,
 * computed in UTC and rounded to nearest minute; near boundaries intentionally withheld.
 * Known policy gaps: historical time/DST, true solar-time correction, ja-si day boundary.
 * Hour pillars are shown ONLY where all assumed Korean correction scenarios
 * (-75 to +20 min relative to legal time) agree; this is a conservative
 * engineering safety window, NOT a selected birth-location/solar-time doctrine.
 */
(function (root) {
'use strict';
const START=1961, END=2050, DAY=86400000, MIN=60000;
const STEM='甲乙丙丁戊己庚辛壬癸', BRANCH='子丑寅卯辰巳午未申酉戌亥';
const LUNAR_HEX='82c60ab582c404b683004aaec2c60a5782c4052782fe372682c60d95c30076b582c4056a82c609ad830054ddc2c404ae82c40a4e83004d4d82c40d25c3008d5982c40b5482c60d6a8301695ac2c6095b82c4049b83004a9b82c40a4bc300ab2782c406a582c406d483026b75c2c402b682c6095b830054b782c40497c2c4064b82fe374a82c60ea5830086d9c2c605ad82c402b68300596e82c4092ec2c40c9683004e9582c40d4a82c60da5c300275582c4056c83027abb82c4025dc2c4092d83005cab82c40a9582c40b4ac3013b4a82c60b558300955d82c404bac2c60a5b8300555782c4052b82c40a95c3004b9582c406aa82c60ad5830026b5c2c404b683006a6e82c60a5782c40527c2fe56a682c60d9382c405aa83003b6ac2c6096d8300b4af82c404ae82c40a4dc3016d0d82c40d2582c40d5283005dd4c2c60b6a82c6096d8300255b82c4049bc3007a5782c40a4b82c40b2583015b25c2c406d482c60ada830138b6';
const TERM_BASE36=[
  '052v11ua1ywn2wh63uml4t9y5s776r3c7pnt8npf9l6aai6205cn12451z6h2wqy3uw94tjj5sgr6rcy7pxf8nz29lfzaift05me12dw1zg52x0j3v5s4tt25sqe6rmp7q7c8o909lpwaipp05wa12nt1zq42xai3vfr4u305t086rwg7qgz8oim9lzfaiz5051q11ta1yvp2wg73uli4t8q5s5x6r257pmo8nob9l57ai4y05bi12321z5f2wpw3uv64tie5sfj6rbp7pw88nxx9levaieq05lc12cv1zf62wzl3v4t4ts05sp56rlb7q5u8o7h9lodaio505uq12m71zoi2x8x3ve84u1j5syu6rv37qfn8oha9ly5aixw050h11rz1yub2wer3uk24t7b5s4j6r0q7pl78nmt9l3nai3f05a2121m1z3y2woe3utm4tgs5sdz6ra67puq8nwe9ldaaid1',
  '05jl12b11zdb2wxo3v2w4tq55snf6rjs7q4i8o6a9ln9ain005ti12kw1zn42x7h3vcp4tzy5sx76rtg7qe38ofu9lwraiwj04z111qg1ysp2wd23uia4t5j5s2r6qz17pjn8nlf9l2gai2a058w120c1z2j2wmt3ury4tf45scb6r8l7pt98nv39lc6aic505it12ab1zci2wwp3v1r4tou5slz6ri97q2x8o4q9llrailm05s912jr1zm02x6a3vbe4tyj5svr6rs27qcs8oem9lvnaivh04y311pl1yrw2wca3uhg4t4k5s1o6qxu7pig8nk89l1aai17057v11zf1z1q2wm33ur94teb5sbd6r7i7ps28ntv9layaiaw05hk12901zb82wvi3v0n4tnt5sl16rhb7q208o3u9lkxaiku05rh12ix1zl42x5f3vak4txs5sv06rr97qbt8odj9luiaiud',
  '04x111oj1yqt2wb53ugb4t3h5s0o6qwx7phj8nja9l08ai03056r11y91z0j2wkt3upw4td05sa76r6i7pr88nt29la4aia005gn12841zab2wuk3uzn4tmq5sjv6rg67q0w8o2r9ljsaijm05q512hj1zjp2x3y3v934tw95sth6rpu7qam8ocj9ltmaitg04vz11nc1ypg2w9q3uev4t205rz76qvg7pg58ni19kz5ahz4055s11x81yzc2wji3uoj4tbk5s8p6r4y7ppn8nrj9l8pai8p05fd126s1z8u2wsw3uxu4tkv5si36reh7pzc8o1c9liiaiig05p312gj1zin2x2r3v7q4tur5srx6ro87q908oaw9ls1airy04um11m31yoa2w8i3udi4t0h5rxj6qts7pei8ngf9kxmahxl054911vq1yxv2wi13umz4t9y5s706r3a7po18nq29l7bai7e',
  '05e4125k1z7o2wrt3uwr4tjq5sgt6rd17pxr8nzp9lgwaigw05nl12f01zh42x193v694tta5sqg6rmr7q7i8o9f9lqlaiqk04t911kp1ymv2w713uc24sz35rw86qsi7pd88nf49kwaahwa053011uj1ywq2wgw3ulu4t8t5s5v6r247pmv8not9l60ai5z05cm12411z642wq83uv64ti65sfd6rbs7pwp8nyr9lg0aify05mj12dw1zfy2x023v524ts55spc6rlp7q6i8o8j9lpraipq04sc11jq1yls2w5w3uav4sxx5rv16qrc7pc58ne59kvfahvh052611tl1yvl2wfl3ukf4t7d5s4i6r0w7pls8nnw9l58ai5e05c5123l1z5m2wpl3uud4th95sed6raq7pvm8nxo9leyaiez05lp12d41zf72wz83v424tqz5so26rkf7q5b8o7e9looaiop',
  '04rd11it1ykx2w503u9x4swu5rtv6qq47pay8nd19kudahuh051711so1yus2weu3ujp4t6l5s3k6qzr7pkj8nml9l3yai4205as12251z452wo53usz4tfw5sd06r9c7pu88nwd9ldpaidt05kj12bw1zdw2wxv3v2q4tpq5smv6rj87q418o619lnbaind04q311hj1yjl2w3m3u8h4sve5rsh6qor7p9l8nbl9ksuahsx04zn11r31yt52wd33uhv4t4p5s1r6qy57pj38nl99l2nai2r059g120u1z2u2wmt3urk4tef5sbi6r7v7pst8nuz9lccaice05j112ac1zcb2wwa3v134to05sl36rhg7q2e8o4l9llzaim204oq11g21yi02w1y3u6r4stn5rqp6qn17p7y8na49krkahrs04yl11q01yry2wbu3ugk4t3d5s0e6qwp7phl8njq9l16ai1e',
  '058711zl1z1i2wlc3upz4tcr5s9u6r697pra8ntj9lazaib505hw129a1zb92wv63uzw4tmq5sjt6rg77q158o3c9lkqaikv04nm11f11yh32w123u5u4ssn5rpn6qlw7p6s8n8y9kqeahql04xc11or1yqq2wan3ufb4t235rz36qve7pgd8nio9l07ai0g057911ym1z0k2wkf3up54tby5s906r5d7pqc8nsj9l9zaia505gw128a1za82wu43uyu4tlp5sir6rf57q038o299ljoaijt04mk11dy1yfx2vzt3u4j4srd5rof6qks7p5r8n7y9kpeahpl04wd11ns1yps2w9p3ued4t155ry66quj7pfi8nhr9kz8ahze056311xe1yza2wj33unr4tai5s7l6r417pp58nri9l90ai9605fu12731z8x2wsq3uxf4tka5she6rdu7pyw8o179liqaiiy',
  '04ln11cz1yeu2vyn3u3b4sq45rn56qji7p4h8n6r9kobahol04ve11mr1yok2w883ucq4sze5rwe6qst7pdw8nga9kxxahya055511wj1yyc2wi13umj4t965s676r2n7pnr8nq49l7oai7x05ep12631z7z2wrq3uwa4tiy5sfw6rc97pxb8nzo9lh8aihh04k911bm1ydj2vxd3u1x4sol5rlh6qhs7p2s8n559kmsahn504tz11le1ynb2w743ubp4syc5rv96qrj7pch8net9kwgahwt053m11uy1yws2wgi3ul14t7q5s4p6r137pm48noh9l63ai6e05d7124j1z6d2wq33uuo4thg5sei6rax7pvy8ny99lfraig104iu11a91yc62vvy3u0k4sna5rka6qgo7p1o8n3y9klhahlq04sj11jw1ylr2w5h3u9y4swl5rtj6qpz7pb58ndl9kv9ahvk',
  '052b11tm1yvf2wf43ujn4t6c5s3d6qzv7pl28nnj9l56ai5f05c4123d1z542wou3ute4tg45sd56r9l7puq8nx69leuaif504hw11961yaw2vuk3tz24slp5rip6qf47p088n2q9kkhahkx04rt11j51ykw2w4i3u8x4svj5rsi6qox7pa28ncj9kuaahup051k11sw1yum2we63uij4t535s216qyi7pjr8nma9l40ai4e05b7122k1z4c2wny3usd4tez5sby6r8d7ptj8nw19ldraie404gy118c1ya62vtw3tyd4skz5rhv6qe77oza8n1q9kjgahjv04qr11i41yjv2w3h3u7v4sue5rr96qnl7p8q8nba9kt3ahtk050h11rt1ytj2wd43uhi4t435s126qxi7pio8nl59l2vai3905a4121g1z372wmu3ur94tdw5sav6r7a7pse8nuu9lchaicu',
  '04fo11711y8u2vsh3twu4sje5rga6qcp7oxu8n0b9ki1ahig04pb11gp1yii2w253u6j4st25rpz6qmf7p7l8na59krwahs904z111qb1ys02wbk3ufy4t2i5rzg6qvx7ph68njs9l1kai1x058p11zw1z1k2wl33uph4tc45s946r5l7pqt8ntd9lb6aibl04ef115o1y7d2vqx3tvc4shx5rew6qbc7owh8mz19kguahhc04o811fj1yh62w0l3u4t4sr85ro46qkl7p5v8n8i9kqeahqx04xu11p61yqt2wa93ueh4t0x5rxv6que7pfq8nie9l07ai0n057h11yt1z0i2wk13uod4tau5s7r6r477ppg8ns39l9xaiad04d7114h1y672vpq3tu14sgg5rd96q9m7ouu8mxh9kfeahfz04mw11e81yfx2vzf3u3q4sq75rn26qjh7p4p8n7c9kpaahpu'
].join('');
const lunarYears=Array.from({length:END-START+1},(_,i)=>parseInt(LUNAR_HEX.slice(i*8,i*8+8),16));
const termMinute=(y,m)=>{
  if(y<START||y>END||m<1||m>12)return null;
  const k=((y-START)*12+(m-1))*4;
  return Date.UTC(y,0,1)+parseInt(TERM_BASE36.slice(k,k+4),36)*MIN;
};
function lunarMonthLength(y,m,leap){
  const data=lunarYears[y-START];
  if(data===undefined)return null;
  const leapAt=(data>>>12)&15;
  if(leap && leapAt!==m)return null;
  const bit=leap?((data>>>16)&1):((data>>>(12-m))&1);
  return bit?30:29;
}
function validGregorian(y,m,d){
  const utc=Date.UTC(y,m-1,d);
  const x=new Date(utc);
  return x.getUTCFullYear()===y&&x.getUTCMonth()===m-1&&x.getUTCDate()===d;
}
function solarFromLunar(y,m,d,leap){
 if(y<START||y>END||m<1||m>12||!Number.isInteger(d))return null;
 const max=lunarMonthLength(y,m,leap);
 if(!max||d<1||d>max)return null;
 // Lunar 1961-01-01 = Gregorian 1961-02-15. Sum exact month lengths.
 let days=0;
 for(let yr=START;yr<=y;yr++){
   const last=yr===y?m-1:12;
   const leapMonth=(lunarYears[yr-START]>>>12)&15;
   for(let month=1;month<=last;month++){
     days+=lunarMonthLength(yr,month,false);
     if(leapMonth===month)days+=lunarMonthLength(yr,month,true);
   }
 }
 if(leap)days+=lunarMonthLength(y,m,false);
 const actual=new Date(Date.UTC(1961,1,15)+(days+d-1)*DAY);
 return {year:actual.getUTCFullYear(),month:actual.getUTCMonth()+1,day:actual.getUTCDate()};
}
function index60(n){return ((n%60)+60)%60;}
function ganji(n){const i=index60(n);return STEM[i%10]+BRANCH[i%12];}
// Conservative hour-pillar intersection without choosing an unsettled doctrine.
// Applied to Korean births outside excluded DST years; the wide correction
// interval covers the nominal Korean-longitude mean-solar offset and an extra
// allowance for equation of time. It does NOT resolve unrecorded birthplace.
function conservativeHour(dayIndex, hour, minute){
 const base=hour*60+minute;
 const possible=[base-75,base+20];
 // Never assert a day stem if a possible correction crosses a civil day.
 if(possible[0]<0||possible[1]>=1440||hour===23)return null;
 const branchOf=t=>Math.floor(((t+60)%1440)/120);
 const first=branchOf(possible[0]),last=branchOf(possible[1]);
 if(first!==last)return null;
 const dayStem=index60(dayIndex)%10;
 const hourStem=((dayStem%5)*2+first)%10;
 return STEM[hourStem]+BRANCH[first];
}
function parseDate(s){
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');
 if(!m)return null;
 const [y,mo,d]=m.slice(1).map(Number);
 return {year:y,month:mo,day:d};
}
function getProfileResult(profile){
 const failed=message=>({status:'error',message,pillars:{hour:null,day:null,month:null,year:null}});
 if(!profile||!['solar','lunar','leap'].includes(profile.calendar))return failed('양력·음력 선택값을 확인해 주세요.');
 const d=parseDate(profile.date);
 if(!d)return failed('생년월일을 다시 확인해 주세요.');
 let solar;
 if(profile.calendar==='solar'){
   if(!validGregorian(d.year,d.month,d.day))return failed('존재하지 않는 양력 날짜입니다.');
   solar=d;
 }else{
   solar=solarFromLunar(d.year,d.month,d.day,profile.calendar==='leap');
   if(!solar)return failed('음력 날짜 또는 윤달을 확인해 주세요.');
 }
 const {year:y,month:m,day:dd}=solar;
 if(y<1962||y>END||(y===1987||y===1988))return failed('이 출생연도의 역사적 표준시·서머타임 검증이 아직 완료되지 않았습니다.');
 const nowParts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(x=>['year','month','day'].includes(x.type)).map(x=>[x.type,+x.value]));
 if(Date.UTC(y,m-1,dd)>Date.UTC(nowParts.year,nowParts.month-1,nowParts.day))return failed('미래 날짜는 입력할 수 없습니다.');
 const known=profile.known==='yes';
 const t=known?/^(\d{2}):(\d{2})$/.exec(profile.time||''):null;
 if(known&&(!t||+t[1]>23||+t[2]>59))return failed('출생시간을 다시 입력해 주세요.');
 const h=known?Number(t[1]):12, minute=known?Number(t[2]):0;
 const utc=Date.UTC(y,m-1,dd,h-9,minute);
 const dayUTC=Date.UTC(y,m-1,dd);
 // Resolved solar term (절) for this month, or previous month if not reached.
 const currentTerm=termMinute(y,m);
 const previousTerm=m===1?termMinute(y-1,12):termMinute(y,m-1);
 if(currentTerm===null||previousTerm===null)return failed('이 날짜의 절입 기준 자료가 없습니다.');
 // Policy is not settled for solar-time correction, historical legal time and
 // missing birth time. Do not present a pillar near a solar-term boundary.
 const guard=known?3*60*MIN:27*60*60*1000;
 const near=(Math.abs(utc-currentTerm)<=guard)||(Math.abs(utc-previousTerm)<=guard);
 const before=utc<currentTerm;
 const effectiveMonth=before?(m===1?12:m-1):m;
 const effectiveYear=before&&m===2?y-1:(m===1?y-1:y);
 const yIndex=index60(effectiveYear-1984);
 const monthSeq=(effectiveMonth+10)%12; // Feb=0, Mar=1,... Jan=11
 const monthStem=(2*(yIndex%5)+2+monthSeq)%10;
 const monthBranch=(monthSeq+2)%12;
 const dayNo=Math.round((dayUTC-Date.UTC(2000,0,1))/DAY);
 const dayIndex=index60(54+dayNo);
 const dayGanji=ganji(dayIndex); // 2000-01-01 戊午
 const ambiguousDay=known&&h===23;
 const warnings=[];
 if(near)warnings.push('절입 시각과 가까워 년주·월주는 추가 검증 후 표시됩니다.');
 if(ambiguousDay)warnings.push('23시 출생의 일주 변경 관법이 확정되지 않아 일주를 표시하지 않습니다.');
 if(!known)warnings.push('출생시간 미상: 자시 경계의 일주와 시주는 확정할 수 없습니다.');
 const hourGanji=known&&!ambiguousDay?conservativeHour(dayIndex,h,minute):null;
 if(known&&hourGanji)warnings.push('시주는 한국 출생시각 보정 후보가 모두 일치하는 구간에서만 잠정 표시합니다. 출생지역·관법 확정 전 검증값입니다.');
 else if(known)warnings.push('시각 보정 관법·자시 경계가 미확정이므로 해당 시주는 표시하지 않습니다.');
 return {status:near||ambiguousDay||(known&&!hourGanji)?'partial':'ok',
   solar:`${y}-${String(m).padStart(2,'0')}-${String(dd).padStart(2,'0')}`,
   pillars:{year:near?null:ganji(yIndex),month:near?null:STEM[monthStem]+BRANCH[monthBranch],day:ambiguousDay?null:dayGanji,hour:hourGanji},
   warnings,ruleVersion:'preview-0.3',dataRange:'1962–2050 (1987–1988 보류)'};
}
root.SajuManse=Object.freeze({calculate:getProfileResult,lunarToSolar:solarFromLunar,terms:termMinute,version:'0.3.0'});
})(typeof window!=='undefined'?window:globalThis);