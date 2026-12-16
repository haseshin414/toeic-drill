"use strict";
// 耳の基礎 B：音声変化・前半（5日）。link:1 ＝「聞く」でゆっくり・少し速く・自然の3段階を出す日。pairs は語句
// 形は sound/01-consonant.js と同じ。すべてオリジナル。ok:1 はユーザーが iPhone で聞き分けを確かめた日だけ
SBANK.push({st:"B", name:"音声変化（前半）", days:[
 {g:"つながる音", link:1, ok:0,
  tip:"子音で終わる語の次が母音で始まると、1語のようにつながる（check it out＝チェキラウ）",
  pairs:[["check it out","check out"],["pick it up","pick up"],["turn it on","turn on"],["take it off","take off"],["fill it in","fill in"]],
  words:[["sign up","登録する"],["set up","準備する・設置する"],["hold on","少し待つ"]]},
 {g:"同じ子音が続く", link:1, ok:0,
  tip:"同じ子音が語の境目で続くと、1回分を少し長く言うだけになる（bus stop＝バストップ）",
  pairs:[["bus stop","bus top"],["big game","big aim"],["one night","one eye"],["red door","red oar"],["some more","some ore"]],
  words:[["next stop","次の停車駅"],["take care","気をつける"],["front desk","受付"]]},
 {g:"消える音", link:1, ok:0,
  tip:"語の終わりの t・d・k・p は、次が子音だと口の形だけで音が消える。前後から判断する",
  pairs:[["looked back","look back"],["asked them","ask them"],["stopped by","stop by"],["helped me","help me"],["dropped by","drop by"]],
  words:[["checked in","チェックインした"],["picked up","受け取った"],["finished","終えた"]]},
 {g:"T の弱まり", link:1, ok:0,
  tip:"母音にはさまれた t は、日本語のラ行に近い軽い音になる（water＝ワラ）",
  pairs:[["get it","get in"],["put it","put in"],["water","waiter"],["meeting","meaning"],["setting","selling"]],
  words:[["matter","問題・事柄"],["a lot of","たくさんの"],["computer","コンピュータ"]]},
 {g:"can と can't", link:1, ok:0,
  tip:"can は弱く短く（クン）言い、動詞が強い。can't は強く、母音を長めに言う",
  pairs:[["I can go","I can't go"],["You can park here","You can't park here"],["We can meet","We can't meet"],["She can come","She can't come"],["They can help","They can't help"]],
  words:[["cannot","できない"],["available","都合がつく"],["unable","できない"]]}
]});
