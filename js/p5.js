"use strict";
// Part 5 の判定（画面に触らない純粋な関数）
// 段階タイマー：初めての問題（first）は時間を問わない（正確さが先）。2回目からは20秒以内で正解なら正解
const P5_LIMIT=20;
// 上限時間セット：10問を全体で200秒（1問ごとの20秒は使わない）
const P5_SET_N=10, P5_SET_SEC=200;
function p5Ok({sel,a,sec,timeout,first}){
  if(sel!==a)return false;
  if(first)return true;
  return !timeout&&sec<=P5_LIMIT;
}
