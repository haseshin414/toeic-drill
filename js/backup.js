"use strict";
// 記録の書き出し・読み込み（画面に触らない）。読み込みは形を確かめてから使う（おかしなファイルで記録を壊さない）
const BACKUP_APP="toeic-drill", BACKUP_V=1, BACKUP_MAX=2000000;
const isObj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const isInt=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&(hi===undefined||v<=hi);
// キーごとの検査。あとの単位で ear・mock を足す。ここに無いキーは読み込まない
const BACKUP_CHECKS={
  srs:v=>isObj(v)&&Object.values(v).every(s=>isObj(s)&&isInt(s.b,0,5)&&typeof s.d==="number"&&Number.isFinite(s.d)),
  days:v=>isObj(v)&&Object.entries(v).every(([k,n])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&isInt(n,0)),
  hist:v=>isObj(v)&&Object.values(v).every(h=>Array.isArray(h)&&h.length<=20&&h.every(x=>x===0||x===1)),
  p5t:v=>Array.isArray(v)&&v.every(x=>typeof x==="number"&&Number.isFinite(x)),
  opt:v=>isObj(v),
};
const BACKUP_NEED=["srs","days","hist","p5t"];

function exportBackup(state,at){
  return JSON.stringify({app:BACKUP_APP,v:BACKUP_V,at,data:state});
}

function parseBackup(text){
  if(typeof text!=="string"||text.length>BACKUP_MAX)return {ok:false,why:"ファイルが大きすぎます"};
  let j;
  try{j=JSON.parse(text);}catch(e){return {ok:false,why:"JSON として読めません"};}
  if(!isObj(j)||j.app!==BACKUP_APP)return {ok:false,why:"このアプリの記録ではありません"};
  if(j.v!==BACKUP_V)return {ok:false,why:"記録の版が違います"};
  const d=j.data, bad={ok:false,why:"記録の形がおかしいです"};
  if(!isObj(d)||!BACKUP_NEED.every(k=>k in d))return bad;
  const out={};
  for(const k of Object.keys(BACKUP_CHECKS)){
    if(!(k in d))continue;
    if(!BACKUP_CHECKS[k](d[k]))return bad;
    out[k]=d[k];
  }
  return {ok:true,data:out};
}
