// Netlify Functions: operator-controlled Gemini interpretation (disabled by default).
// Never embed GEMINI_API_KEY in public files. Configure ONLY a Free Tier project.
const STEMS='甲乙丙丁戊己庚辛壬癸', BRANCHES='子丑寅卯辰巳午未申酉戌亥';
const NAMES=['year','month','day','hour'];
const ELEMENTS=['목','화','토','금','수'];
const EXPLAIN='전통 명리학을 소재로 한 참고·오락용 해석이며 미래 사실을 보장하지 않습니다.';
const clocks=new Map();let globalCount=0, globalDay='';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
function validPillar(s){
 if(typeof s!=='string'||[...s].length!==2)return false;
 const [a,b]=[...s],i=STEMS.indexOf(a),j=BRANCHES.indexOf(b);
 return i>=0&&j>=0&&i%2===j%2;
}
function inputCheck(body){
 if(!body||typeof body!=='object'||Array.isArray(body))return null;
 if(!body.pillars||typeof body.pillars!=='object')return null;
 const pillars={};for(const k of NAMES){if(!validPillar(body.pillars[k]))return null;pillars[k]=body.pillars[k];}
 // Only accept counts derived from the supplied eight characters, not arbitrary text.
 const smap={甲:'목',乙:'목',丙:'화',丁:'화',戊:'토',己:'토',庚:'금',辛:'금',壬:'수',癸:'수'};
 const bmap={寅:'목',卯:'목',巳:'화',午:'화',辰:'토',戌:'토',丑:'토',未:'토',申:'금',酉:'금',亥:'수',子:'수'};
 const counts=Object.fromEntries(ELEMENTS.map(k=>[k,0]));
 for(const p of Object.values(pillars)){const [a,b]=[...p];counts[smap[a]]++;counts[bmap[b]]++;}
 return {pillars,counts};
}
function limits(request){
 // A best-effort single-instance brake; NOT a durable or globally atomic quota.
 const day=new Date().toISOString().slice(0,10);
 if(globalDay!==day){globalDay=day;globalCount=0;clocks.clear();}
 const forwarded=request.headers.get('x-nf-client-connection-ip')||request.headers.get('x-forwarded-for')?.split(',')[0]||'unknown';
 const key=/^[\d.:a-f]{3,64}$/i.test(forwarded)?forwarded:'unknown';
 const used=clocks.get(key)||0;
 if(used>=3||globalCount>=35)return false;
 clocks.set(key,used+1);globalCount++;
 return true;
}
export default async function handler(request){
 if(request.method!=='POST')return json({error:'METHOD_NOT_ALLOWED'},405);
 // Explicit operator opt-in: never silently use paid API billing.
 if(process.env.SAJU_AI_ENABLED!=='true'||process.env.SAJU_AI_FREE_TIER_CONFIRMED!=='true')return json({error:'NOT_CONFIGURED',message:'AI 기능을 준비하고 있습니다.'},503);
 const key=process.env.GEMINI_API_KEY;
 if(!key)return json({error:'NOT_CONFIGURED',message:'AI 기능을 준비하고 있습니다.'},503);
 const length=Number(request.headers.get('content-length')||0);
 if(length>2048)return json({error:'TOO_LARGE'},413);
 let body;try{const raw=await request.text();if(raw.length>2048)return json({error:'TOO_LARGE'},413);body=JSON.parse(raw);}catch{return json({error:'INVALID_JSON'},400);}
 const data=inputCheck(body);if(!data)return json({error:'INVALID_INPUT',message:'사주 계산 결과를 확인해 주세요.'},400);
 if(!limits(request))return json({error:'LIMIT_REACHED',message:'무료 AI 요청 가능 횟수에 도달했습니다.'},429);
 // Operator must verify this exact model is available on their API Free Tier before enabling.
 const model='gemini-3.8-flash';
 const prompt=[
  '당신은 한국 전통 명리학 내용을 친절하고 신중하게 설명하는 한국어 작가입니다.',
  '아래 사주 원국과 겉오행 집계는 프로그램 제공값입니다. 년·월·일·시 기둥을 바꾸거나 누락된 개인 정보를 추측하지 마세요.',
  '필수 기본 규칙: 金生水, 水生木, 木生火, 火生土, 土生金; 木剋土, 土剋水, 水剋火, 火剋金, 金剋木.',
  '癸水 기준 庚=正印, 戊=正官, 火=財星, 木=食傷. 酉는 金이며 申 지장간에 火는 없습니다.',
  '겉오행 개수만으로 신강·신약·용신 확정 불가. 출생지역·시간 보정이 미상인 잠정 계산이라는 한계를 밝혀 주세요.',
  '정해진 다섯 JSON 키(summary,personality,career,wealth,relationships) 각각 1~2문장, 65~95자 내외로 쓰세요. 다섯 항목 합계 400~500자를 목표로 하며 전체 600자를 넘기지 마세요.',
  '중학생도 이해할 쉬운 한국어 존댓말로 작성하세요. 한자와 전문 용어는 꼭 필요할 때만 사용하고 바로 뜻을 설명하세요. 재물·건강·인생사·직업을 예언하지 말고 취업/투자/의료 결정을 권하지 마세요.',
  '휴대폰에서 1~2화면에 읽도록 짧고 쉽게 작성하세요. 각 항목에 제목을 반복하지 말고, 서론·긴 목록·과장된 칭찬·반복 문구는 빼세요. 부적절한 단정 대신 ~로 해석하기도 합니다 식의 표현을 사용하세요.',
  '사주팔자: '+JSON.stringify(data.pillars),
  '천간·지지 겉오행 집계: '+JSON.stringify(data.counts),
  EXPLAIN
 ].join('\n');
 let remote;
 try{
  remote=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
   method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:0.35,maxOutputTokens:1100,responseMimeType:'application/json'}}),
   signal:AbortSignal.timeout(25000)
  });
 }catch{return json({error:'UPSTREAM_UNAVAILABLE',message:'AI 연결에 실패했습니다.'},503);}
 if(!remote.ok){
  if(remote.status===429||remote.status===403)return json({error:'FREE_TIER_UNAVAILABLE',message:'무료 API 한도 또는 사용 권한을 확인해 주세요.'},503);
  return json({error:'UPSTREAM_UNAVAILABLE',message:'AI 풀이를 생성하지 못했습니다.'},503);
 }
 let dataOut;try{
  const res=await remote.json();
  const raw=res.candidates?.[0]?.content?.parts?.filter(p=>typeof p.text==='string').map(p=>p.text).join('')||'';
  dataOut=JSON.parse(raw);
 }catch{return json({error:'INVALID_RESPONSE',message:'AI 답변 형식을 확인할 수 없습니다.'},503);}
 const result={};for(const f of ['summary','personality','career','wealth','relationships']){
  if(typeof dataOut?.[f]!=='string'||dataOut[f].trim().length<20||dataOut[f].length>1200)return json({error:'INVALID_RESPONSE',message:'AI 답변이 불완전합니다.'},503);
  result[f]=dataOut[f].trim();
 }
 return json({model,disclaimer:EXPLAIN,interpretation:result});
}
