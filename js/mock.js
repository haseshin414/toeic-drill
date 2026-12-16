"use strict";
// 週1ミニ模試（約10分）：画面に触らない部分。結果は Part 別の正答率だけを残す（推定スコアは出さない）

const MOCK_MIX={s:5,p2:5,l:3,p5:10,r7:5};
const MOCK_SOUND=["s","p2","l"]; // 音が要る種類（音オフなら除く）
const MOCK_MAX=26;               // 残す回数（約半年分）
const MOCK_EVERY=7;              // 何日ごとか
const MOCK_PART={s:"耳の基礎",p2:"Part 2",l:"Part 3・4",p5:"Part 5",r7:"段取り"};

const kindOf=id=>String(id).split(":")[0];
const partOf=id=>MOCK_PART[kindOf(id)]||"";

// pools は種類ごとの ID（呼ぶ側で並べ済み）。mix の数だけ先頭から取る
function mockPlan(pools,mix,mute){
  const out=[];
  for(const k of Object.keys(mix)){
    if(mute&&MOCK_SOUND.includes(k))continue;
    out.push(...(pools[k]||[]).slice(0,mix[k]));
  }
  return out;
}

function mockResult(answers,at){
  const parts={};
  for(const x of answers){
    const p=partOf(x.id); if(!p)continue;
    if(!parts[p])parts[p]=[0,0];
    parts[p][0]+=x.ok?1:0; parts[p][1]++;
  }
  return {at,parts};
}

// 日付キー（YYYY-MM-DD）どうしの日数の差
const dayNum=k=>{const [y,m,d]=k.split("-").map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5);};
function mockDue(mocks,todayKey){
  if(!Array.isArray(mocks)||!mocks.length)return true;
  return dayNum(todayKey)-dayNum(mocks[mocks.length-1].at)>=MOCK_EVERY;
}

// 正答率8割未満の Part の種類（ID の頭）。今日の5分の弱点で先に出す
function mockWeakKinds(last){
  if(!last||!last.parts)return [];
  return Object.keys(MOCK_PART).filter(k=>{const v=last.parts[MOCK_PART[k]];return v&&v[1]>0&&v[0]/v[1]<0.8;});
}

const mockAdd=(list,r)=>[...(Array.isArray(list)?list:[]),r].slice(-MOCK_MAX);

// 記録の書き出し・読み込みの検査（js/backup.js のあとに読む）
if(typeof BACKUP_CHECKS==="object"){
  BACKUP_CHECKS.mock=v=>Array.isArray(v)&&v.length<=MOCK_MAX&&v.every(m=>m!==null&&typeof m==="object"
    &&typeof m.at==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(m.at)&&m.parts!==null&&typeof m.parts==="object"&&!Array.isArray(m.parts)
    &&Object.values(m.parts).every(p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=0&&p[0]<=p[1]));
}
