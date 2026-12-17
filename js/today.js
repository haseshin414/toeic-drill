"use strict";
// 今日の5分：1回分の問題の組み立て（画面に触らない純粋な関数）。割合はここだけで変える
// withEar：耳の基礎（約3分）をやった日の、そのあとの問題数
const TODAY_MIX={n:12, more:12, lazyN:3, minFresh:1, weakShare:0.25, withEar:5};
// 音が要る問題の種類（音オフのときは出さない）。s＝耳の基礎、l＝Part 3・4、p2h＝Part 2 型当て
const NEEDS_SOUND=["p2","s","l","p2h"];

// due（時期が来た復習）・weak（弱点）・fresh（未学習）は、呼ぶ側で並べ済み。ここでは並べ替えない
// 出力は「復習 → 弱点 → 新しい」の順。足りなければ due → weak → fresh の残りで埋める
function planToday({due,weak,fresh,n,minFresh,weakShare}){
  const out=[], seen=new Set();
  const add=id=>{if(out.length<n&&!seen.has(id)){seen.add(id);out.push(id);return true}return false};
  const dueSet=new Set(due);
  const weakOnly=weak.filter(id=>!dueSet.has(id));
  const f=Math.min(minFresh,fresh.length);
  const w=Math.min(Math.round(n*weakShare),weakOnly.length);
  const d=Math.min(due.length,n-f-w);
  const take=(list,k)=>{let c=0;for(const id of list){if(c>=k)break;if(add(id))c++;}};
  take(due,d); take(weakOnly,w); take(fresh,f);
  [due,weakOnly,fresh].forEach(list=>list.forEach(add));
  return out;
}

// コアの未学習の並べ方。fresh はコアの未学習の ID（元の順）。word・use は ID → 語・使い方の番号
// 1) 学ぶ段の順（steps の何番目の段の語か。どの段にも無い語は最後）。同じ段の中は元の順のまま
// 2) misses（今「×」の問題。復習の時期が早い順）と同じ語・同じ使い方の、まだ解いていない別の文を先頭に回す
function coreFreshOrder({fresh,word,use,steps,misses}){
  const stepOf={}; steps.forEach((s,i)=>s.forEach(w=>{stepOf[w]=i;}));
  const st=id=>word[id] in stepOf?stepOf[word[id]]:steps.length;
  const sorted=fresh.map((id,i)=>[id,i]).sort((x,y)=>st(x[0])-st(y[0])||x[1]-y[1]).map(x=>x[0]);
  const first=[], seen=new Set();
  misses.forEach(m=>sorted.forEach(id=>{if(!seen.has(id)&&word[id]===word[m]&&use[id]===use[m]){seen.add(id);first.push(id);}}));
  return [...first,...sorted.filter(id=>!seen.has(id))];
}

// 今日は面倒：易しい復習（easy）を先に n 個。足りなければ fallback で埋める
function planLazy({easy,fallback,n}){
  const out=[], seen=new Set();
  [...easy,...fallback].forEach(id=>{if(out.length<n&&!seen.has(id)){seen.add(id);out.push(id);}});
  return out;
}
