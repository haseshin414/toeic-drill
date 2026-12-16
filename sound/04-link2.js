"use strict";
// 耳の基礎 D：音声変化・後半（5日）。link:1 ＝ゆっくり・少し速く・自然の3段階。形は sound/01-consonant.js と同じ
// すべてオリジナル。ok:1 はユーザーが iPhone で聞き分けを確かめた日だけ
SBANK.push({st:"D", name:"音声変化（後半）", days:[
 {g:"弱く読む小さい語", link:1, ok:0,
  tip:"to・for・and・of・or は弱く短く言われる。前後の強い語から意味を決める",
  pairs:[["salt and pepper","salt or pepper"],["coffee and tea","coffee or tea"],["a gift to Ken","a gift for Ken"],["the list of names","the list and names"],["a call for you","a call from you"]],
  words:[["in front of","〜の前に"],["as well as","〜も"],["according to","〜によると"]]},
 {g:"短くなる形", link:1, ok:0,
  tip:"I'll・we've・he's は弱く1拍で言われる。小さい音でも、時や意味が変わる",
  pairs:[["I'll go","I go"],["We've finished","We finished"],["You'll need","You need"],["He's left","He left"],["They'd agree","They agree"]],
  words:[["I'd like to","〜したい"],["we'll","私たちは〜する"],["it's been","ずっと〜だ"]]},
 {g:"H が消える", link:1, ok:0,
  tip:"him・her・he の h は、文の中ではよく消えて前の語とつながる（tell him＝テリム）",
  pairs:[["tell him","tell them"],["ask her","ask them"],["call him","call them"],["did he","did we"],["help her","help them"]],
  words:[["give him a call","彼に電話する"],["let her know","彼女に知らせる"],["has he","彼は〜したか"]]},
 {g:"want to・going to", link:1, ok:0,
  tip:"want to はワナ、going to はガナのように短くつながる。今か過去かを聞き落とさない",
  pairs:[["I want to","I wanted to"],["I want to go","I won't go"],["We're going to","We were going to"],["We have to","We had to"],["I need to","I needed to"]],
  words:[["be going to","〜する予定だ"],["have to","〜しなければならない"],["would like to","〜したい"]]},
 {g:"言い回しの通し", link:1, ok:0,
  tip:"文全体を自然な速さで聞く。聞き取れた語から場面を思い浮かべ、残りを補う",
  pairs:[["It's been delayed.","It's been delivered."],["Let me check the schedule.","Let me change the schedule."],["I'll be out of the office.","I'll be in the office."],["The store opens at nine.","The store closes at nine."],["I'll pick it up.","I'll pick you up."]],
  words:[["out of the office","不在で"],["pick up","受け取る・迎えに行く"],["get back to","あとで連絡する"]]}
]});
