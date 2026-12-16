"use strict";
// 耳の基礎：進み方（画面に触らない純粋な関数）。データは sound/*.js（SBANK）
// 1周目：確認済み（ok:1）の日を順に。尽きたら2周目：苦手な日（3回以上・正答率8割未満）だけを順に、声を入れ替えて
const EAR_RATE={s:0.6, m:0.8, n:1.0}; // 読み上げで代わりに鳴らすときの速さ（ゆっくり・少し速く・自然）
const EAR_SPEEDS=["s","m","n"];

function earDays(sbank){
  const out=[];
  sbank.forEach(st=>st.days.forEach(d=>out.push(Object.assign({st:st.st},d))));
  return out;
}
function earQuestions(day){
  return Array.from({length:10},(_,n)=>({id:"s:"+day.g+":"+n, target:day.pairs[n>>1][n&1], choices:[day.pairs[n>>1][0],day.pairs[n>>1][1]]}));
}
function earVoice(n,round){
  const f=n%2===0;
  return (round===2?!f:f)?"f":"m";
}
const earWeak=(day,hist)=>{const h=hist["耳・"+day.g]||[];return h.length>=3&&h.reduce((a,b)=>a+b,0)/h.length<0.8};
// 今日の耳の基礎。null＝今日はもうやった／出す日が無い
function earToday(ear,days,hist,todayKey){
  if(ear.last===todayKey)return null;
  const ok=days.filter(d=>d.ok===1);
  if(ear.next<ok.length)return {mode:"new", day:ok[ear.next]};
  const weak=ok.filter(d=>earWeak(d,hist));
  if(!weak.length)return null;
  return {mode:"review", day:weak[ear.r2%weak.length]};
}
// 終えたあとの状態（新しいオブジェクト）。mode は earToday の結果の mode
function earFinish(ear,todayKey,mode){
  if(mode==="review")return {next:ear.next, round:2, last:todayKey, r2:ear.r2+1};
  return {next:ear.next+1, round:ear.round, last:todayKey, r2:ear.r2};
}
function earClipKey(text,voice,speed){return "s:"+text+":"+voice+":"+speed}
// 1日分の音のキー（組の語を女性・男性で、音声変化の日は3つの速さで。単語は女性・自然の速さ）
function earClips(day){
  const keys=[], sp=day.link?EAR_SPEEDS:["n"];
  day.pairs.forEach(p=>p.forEach(t=>["f","m"].forEach(v=>sp.forEach(s=>keys.push(earClipKey(t,v,s))))));
  day.words.forEach(w=>keys.push(earClipKey(w[0],"f","n")));
  return keys;
}
// 先読みするファイル：今日＋(k-1)日分のうち、audio にあるもの
function earFilesAhead(days,ear,audio,k=3){
  const ok=days.filter(d=>d.ok===1).slice(ear.next,ear.next+k);
  const out=new Set();
  ok.forEach(d=>earClips(d).forEach(key=>{if(audio[key])out.add(audio[key]);}));
  return [...out];
}

// 記録の書き出し・読み込みの検査に、耳の基礎の進み具合を足す（js/backup.js のあとに読む）
if(typeof BACKUP_CHECKS==="object"){
  BACKUP_CHECKS.ear=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)
    &&Number.isInteger(v.next)&&v.next>=0&&Number.isInteger(v.r2)&&v.r2>=0
    &&(v.round===1||v.round===2)&&typeof v.last==="string";
}
