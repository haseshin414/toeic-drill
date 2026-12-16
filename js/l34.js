"use strict";
// Part 3・4：書き取りのチップと音の組み立て（画面に触らない純粋な関数）。データは lp34/*.js（L34BANK）
// 聞き取れなかった行を、語のチップを並べて選ぶ（キーボードで打たない）。記録はしない

// 語に分けて並べ替える。句読点は前の語に付けたまま。rand は 0〜1 を返す関数（テストで固定できる）
function chipsFor(line,rand){
  const w=line.trim().split(/\s+/).filter(Boolean);
  for(let i=w.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[w[i],w[j]]=[w[j],w[i]];}
  return w;
}
const chipNorm=s=>s.toLowerCase().replace(/[^a-z0-9'’-]/g,"").replace(/’/g,"'");
// 選んだ順が本文と同じか（大文字小文字・句読点の違いは無視）
function chipsOk(picked,line){
  const want=line.trim().split(/\s+/).filter(Boolean).map(chipNorm);
  return picked.length===want.length&&picked.every((p,i)=>chipNorm(p)===want[i]);
}
// 1セットの音：行ごとに、話し手の声で。キーは「l:種類:セット番号:行番号:声」
function l34Clips(t,si,set,rate){
  return set.lines.map((l,i)=>{const voice=set.sp[l[0]];return {key:"l:"+t+":"+si+":"+i+":"+voice,text:l[1],voice,rate};});
}
