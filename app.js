"use strict";
// TOEICすき間ドリル：画面と学習の仕組み。データは data.js。

// ---------- 保存 ----------
const KEY="toeic-drill-v1";
let S={srs:{},days:{},p5t:[],hist:{}};
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(S,JSON.parse(raw));}catch(e){}
if(!S.hist)S.hist={};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}

const GOAL=30, DAY=864e5, INT=[0,1,3,7,14,30];
const pad=n=>String(n).padStart(2,"0");
const keyOf=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>keyOf(new Date());
function streak(){let n=0;const d=new Date();if(!S.days[keyOf(d)])d.setDate(d.getDate()-1);while(S.days[keyOf(d)]){n++;d.setDate(d.getDate()-1);}return n}

// ---------- 問題のID ----------
const VMAP={}; VOCAB.forEach(v=>VMAP["v:"+v[0]]=v);
// Part 5：ジャンル別ファイル（p5/*.js）から組み立てる。データでは選択肢の先頭が正解（表示のときに並べ替える）
// ID は「p5:ジャンル:番号」。問題をファイルの末尾に足していけば、今までの記録はずれない
const P5GENRES=P5BANK.map(g=>g.t);
const P5MAP={};
P5BANK.forEach(g=>g.items.forEach((it,n)=>{P5MAP["p5:"+g.t+":"+n]={q:it[0],c:it[1],e:it[2],t:g.t};}));
// コアイメージ：グループ別ファイル（core/*.js）から組み立てる。ID は「c:語:その語の何問目」
const CORE={}, CQMAP={}, CGROUPS=CBANK.map(g=>g.g);
CBANK.forEach(g=>{
  Object.entries(g.words).forEach(([w,d])=>{CORE[w]=Object.assign({k:g.k,g:g.g},d);});
  const cnt={};
  g.qs.forEach(q=>{const n=cnt[q.w]||0; cnt[q.w]=n+1; CQMAP["c:"+q.w+":"+n]=Object.assign({g:g.g},q);});
});
const VID=Object.keys(VMAP), P5ID=Object.keys(P5MAP), P2ID=P2.map((_,i)=>"p2:"+i), CID=Object.keys(CQMAP);
const ALL=[...VID,...P5ID,...P2ID,...CID];
const kind=id=>id.slice(0,id.indexOf(":"));
const num=id=>+id.slice(id.indexOf(":")+1);

// 弱点の集計に使う分類
function cat(id){
  const k=kind(id);
  if(k==="v")return "単語・"+(VMAP[id][2]?"Part 1の語":"ビジネスの語");
  if(k==="p5")return "Part 5・"+P5MAP[id].t;
  if(k==="p2")return "Part 2・"+P2[num(id)].g;
  return "コア・"+CQMAP[id].w;
}
// もう存在しない問題・分類の記録を片づける（問題の作り直しで古いIDが残るため）
(function cleanup(){
  const ids=new Set(ALL), cats=new Set(ALL.map(cat));
  Object.keys(S.srs).forEach(id=>{if(!ids.has(id))delete S.srs[id];});
  Object.keys(S.hist).forEach(c=>{if(!cats.has(c))delete S.hist[c];});
  save();
})();

// ---------- 復習の間隔と記録 ----------
// q：0＝だめ／不正解、1＝あいまい、2＝覚えた／正解
function grade(id,q){
  const st=S.srs[id]||{b:0,d:0};
  if(q===2)st.b=Math.min(st.b+1,5); else if(q===1)st.b=Math.max(1,st.b-1); else st.b=0;
  st.d=Date.now()+(st.b===0?10*60e3:INT[st.b]*DAY);
  S.srs[id]=st;
  const t=today(); S.days[t]=(S.days[t]||0)+1;
  const c=cat(id); const h=S.hist[c]||[]; h.push(q===2?1:0); S.hist[c]=h.slice(-20);
  save();
}
// 直近20回の正答率が8割未満の分類（3回以上解いたものだけ）
function weakCats(){
  return Object.entries(S.hist).filter(([,h])=>h.length>=3)
    .map(([name,h])=>({name,n:h.length,acc:h.reduce((a,b)=>a+b,0)/h.length}))
    .filter(x=>x.acc<0.8).sort((a,b)=>a.acc-b.acc||b.n-a.n);
}
function weakIds(){
  const names=weakCats().slice(0,3).map(x=>x.name);
  return ALL.filter(id=>names.includes(cat(id))||(S.srs[id]&&S.srs[id].b===0));
}

const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
const dueCount=ids=>{const now=Date.now();return ids.filter(id=>S.srs[id]&&S.srs[id].d<=now).length};
const newCount=ids=>ids.filter(id=>!S.srs[id]).length;
function pick(ids,n){
  const now=Date.now();
  const due=ids.filter(id=>S.srs[id]&&S.srs[id].d<=now).sort((a,b)=>S.srs[a].d-S.srs[b].d);
  const fresh=shuffle(ids.filter(id=>!S.srs[id]));
  const rest=ids.filter(id=>S.srs[id]&&S.srs[id].d>now).sort((a,b)=>S.srs[a].d-S.srs[b].d);
  return shuffle([...due,...fresh,...rest].slice(0,n));
}

// ---------- 音声（iPhone内蔵の読み上げ） ----------
const canSpeak="speechSynthesis" in window;
function voice(){const vs=canSpeak?speechSynthesis.getVoices():[];return vs.find(v=>v.lang==="en-US"&&/Samantha|Google US|Aria|Jenny/.test(v.name))||vs.find(v=>v.lang==="en-US")||vs.find(v=>/^en/.test(v.lang))}
function say(parts,rate){
  if(!canSpeak)return;
  try{speechSynthesis.cancel();const v=voice();
    [].concat(parts).forEach(p=>{const u=new SpeechSynthesisUtterance(p);u.lang="en-US";if(v)u.voice=v;u.rate=rate||0.95;speechSynthesis.speak(u);});}catch(e){}
}
if(canSpeak){try{speechSynthesis.getVoices();}catch(e){}}
const ICON_PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';

// ---------- コアイメージの図（自作の簡単な図） ----------
const T=(x,y,s,c)=>`<text x="${x}" y="${y}" class="d-t${c?" "+c:""}">${s}</text>`;
const ARW=(d,c)=>`<path d="${d}" class="d-a${c?" "+c:""}" marker-end="url(#ah)"/>`;
const CIR=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const REC=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="${c}"/>`;
const LIN=(x1,y1,x2,y2,c)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const ME=(x,y,s)=>CIR(x,y,15,"d-me")+T(x,y+32,s||"自分");
const TL=()=>LIN(20,70,220,70,"d-line");
const DG={
 take: ME(50,52)+REC(170,38,28,28,"d-acc")+ARW("M168,48 Q120,8 72,44")+T(184,90,"物・時間・仕事"),
 get:  CIR(55,52,16,"d-me")+T(55,92,"持っていない")+ARW("M78,52 L158,52")+CIR(185,52,16,"d-acc")+T(185,92,"持っている／なる"),
 make: CIR(35,40,5,"d-acc")+CIR(52,62,5,"d-acc")+CIR(32,70,5,"d-acc")+CIR(58,40,5,"d-acc")+T(45,98,"材料")+ARW("M78,55 L140,55")+REC(152,32,52,44,"d-acc")+T(178,98,"形になる"),
 have: CIR(120,55,46,"d-zone")+REC(106,42,28,26,"d-acc")+T(120,116,"自分の領域の中にある"),
 give: ME(40,52)+ME(200,52,"相手")+REC(108,30,24,24,"d-acc")+ARW("M62,60 L176,60"),
 come: ARW("M30,55 L160,55")+CIR(185,55,16,"d-acc")+T(185,92,"話の中心"),
 go:   CIR(50,55,16,"d-acc")+T(50,92,"中心")+ARW("M74,55 L210,55"),
 bring:REC(80,28,22,22,"d-acc")+ARW("M30,58 L160,58")+CIR(185,58,16,"d-acc")+T(185,95,"中心（こちら）"),
 put:  LIN(40,96,200,96,"d-line")+REC(108,18,24,24,"d-acc")+ARW("M120,46 L120,88")+CIR(120,96,4,"d-acc")+T(170,88,"ここに"),
 keep: ARW("M24,96 L214,96","d-thin")+T(205,114,"時間")+REC(34,46,170,30,"d-soft")+T(119,66,"同じ状態のまま"),
 hold: REC(105,40,30,30,"d-acc")+`<path d="M96,32 Q78,55 96,78" class="d-hand"/><path d="M144,32 Q162,55 144,78" class="d-hand"/>`+T(120,104,"しっかりつかむ（一時的に）"),
 run:  ARW("M85,38 A45,24 0 1 1 78,70","")+CIR(120,54,6,"d-acc")+T(120,108,"止まらず動き続ける"),
 save: CIR(73,55,30,"d-zone")+REC(58,40,30,30,"d-acc")+ARW("M108,55 L200,55","d-dash")+LIN(150,34,150,76,"d-hl")+T(190,32,"lose（失う）")+T(120,108,"失われる方へ行かせない"),
 on:   LIN(30,82,210,82,"d-line")+REC(100,52,40,30,"d-acc")+LIN(100,82,140,82,"d-hl")+T(120,106,"面に接している"),
 in:   REC(60,16,120,76,"d-box")+REC(106,46,28,26,"d-acc")+T(120,110,"枠（範囲）の中"),
 at:   LIN(24,72,216,72,"d-line")+ARW("M120,20 L120,58")+CIR(120,72,7,"d-acc")+T(120,98,"一点"),
 over: REC(100,64,40,30,"d-acc")+ARW("M40,96 Q120,-10 200,96")+T(120,114,"上を越える・覆う"),
 through: LIN(80,36,160,36,"d-line")+LIN(80,78,160,78,"d-line")+ARW("M24,57 L214,57")+T(120,104,"中を通り抜ける"),
 by:   REC(78,40,32,32,"d-box")+REC(116,40,32,32,"d-acc")+T(113,100,"すぐそば"),
 for:  ARW("M30,55 L162,55","d-dash")+CIR(186,55,15,"d-me")+T(110,96,"向かう先（届いたかは問わない）"),
 to:   ARW("M30,55 L166,55")+CIR(186,55,15,"d-acc")+T(120,96,"到達点（届く）"),
 from: CIR(48,55,13,"d-acc")+T(48,92,"起点")+ARW("M68,55 L212,55"),
 with: CIR(96,55,17,"d-acc")+CIR(146,55,17,"d-acc")+LIN(113,55,129,55,"d-hl")+T(121,98,"一緒に・伴って"),
 until:TL()+REC(30,62,140,16,"d-acc")+LIN(170,40,170,92,"d-hl")+T(170,32,"その時点")+T(100,108,"そこまでずっと続く"),
 during:REC(40,34,160,44,"d-soft")+T(120,60,"出来事・期間（会議・夏）")+ARW("M44,92 L196,92","d-thin")+T(120,112,"その間（ずっと／どこかで）"),
 since:TL()+CIR(50,70,7,"d-acc")+T(50,96,"起点")+ARW("M60,70 L188,70")+LIN(198,50,198,90,"d-line")+T(198,104,"今")+T(120,36,"起点から今までずっと"),
 within:REC(40,22,160,64,"d-box")+CIR(80,56,6,"d-acc")+CIR(120,46,6,"d-acc")+CIR(160,64,6,"d-acc")+T(120,108,"枠の内側（はみ出さない）"),
 toward:ARW("M30,55 L150,55")+CIR(196,55,15,"d-me")+T(196,90,"目標")+T(100,112,"その方向へ（着くかは問わない）"),
 of:   REC(60,26,120,52,"d-soft")+REC(60,26,34,52,"d-acc")+T(77,94,"一部")+T(120,112,"全体とつながった一部"),
 about:CIR(120,55,8,"d-acc")+[[150,55],[141,76],[120,85],[99,76],[90,55],[99,34],[120,25],[141,34]].map(p=>CIR(p[0],p[1],4,"d-me")).join("")+T(120,112,"中心の周り"),
 under:LIN(60,36,180,36,"d-line")+LIN(70,36,70,94,"d-line")+LIN(170,36,170,94,"d-line")+REC(104,62,32,32,"d-acc")+T(120,112,"上から覆われた下"),
 above:LIN(30,82,210,82,"d-line")+T(196,98,"基準")+REC(104,28,32,26,"d-acc")+T(120,114,"基準より上（離れて）"),
 below:LIN(30,38,210,38,"d-line")+T(196,30,"基準")+REC(104,62,32,26,"d-acc")+T(120,112,"基準より下"),
 throughout:REC(24,30,192,50,"d-soft")+ARW("M30,55 L208,55")+T(120,104,"端から端まで全部"),
 across:REC(20,36,200,40,"d-soft")+ARW("M100,104 L100,14")+T(170,60,"面を横切る"),
 along:LIN(20,72,220,72,"d-line")+ARW("M30,58 L204,58")+T(120,98,"線に沿って"),
 around:CIR(120,55,12,"d-acc")+ARW("M120,18 A37,37 0 1 1 83,55")+T(120,114,"周りをぐるっと"),
 into: REC(120,22,96,70,"d-box")+ARW("M20,57 L160,57")+T(168,110,"外から中へ"),
 out:  REC(24,22,96,70,"d-box")+ARW("M70,57 L214,57")+T(72,110,"中から外へ"),
 off:  LIN(30,82,140,82,"d-line")+REC(60,54,30,28,"d-soft")+REC(160,24,30,28,"d-acc")+ARW("M96,64 L154,44")+T(120,108,"くっついていたものが離れる"),
 up:   LIN(40,100,200,100,"d-line")+ARW("M100,96 L100,20")+T(166,52,"上へ・いっぱいまで"),
 down: LIN(40,100,200,100,"d-line")+ARW("M100,16 L100,90")+T(160,52,"下へ"),
 between:REC(36,40,36,36,"d-box")+REC(168,40,36,36,"d-box")+CIR(120,58,9,"d-acc")+T(120,104,"2つの間"),
 among:CIR(120,58,8,"d-acc")+[[80,36],[160,36],[72,70],[168,72],[120,24],[96,90],[146,90]].map(p=>CIR(p[0],p[1],7,"d-me")).join("")+T(120,116,"たくさんの中"),
 against:LIN(176,16,176,98,"d-line")+REC(140,42,30,30,"d-acc")+ARW("M60,57 L132,57")+T(110,112,"向かい合って押す"),
 beyond:`<path d="M70,92 Q120,24 170,92" class="d-box"/>`+CIR(34,82,10,"d-me")+CIR(206,82,8,"d-acc")+ARW("M46,72 Q120,-12 196,72","d-dash")+T(120,112,"越えたさらに向こう"),
 behind:REC(150,40,30,30,"d-acc")+REC(110,24,56,64,"d-soft")+ME(44,50)+T(180,104,"陰（後ろ）"),
 before:TL()+LIN(150,50,150,90,"d-hl")+T(150,40,"基準")+CIR(90,70,7,"d-acc")+T(90,98,"手前（前）"),
 after:TL()+LIN(100,50,100,90,"d-hl")+T(100,40,"基準")+CIR(170,70,7,"d-acc")+T(170,98,"あと")
};
// 時間の使い分けの図（まぎらわしい語どうしを並べて見せる）
const X_IN=["in ten minutes ＝ 10分後",TL()+CIR(40,70,5,"d-me")+T(34,104,"今")+REC(40,54,140,32,"d-soft")+T(110,46,"10分という枠")+ARW("M180,18 L180,58")+CIR(180,70,7,"d-acc")+T(186,104,"ここ＝10分後")];
const X_WITHIN=["within ten minutes ＝ 10分以内",TL()+CIR(40,70,5,"d-me")+T(34,104,"今")+REC(40,54,140,32,"d-soft")+T(110,46,"10分という枠")+CIR(80,70,5,"d-acc")+CIR(120,70,5,"d-acc")+CIR(160,70,5,"d-acc")+T(120,104,"枠の中ならいつでも")];
const X_BY=["by Friday ＝ 金曜までに（1回終わればいい）",TL()+LIN(170,46,170,92,"d-hl")+T(170,38,"金曜（締め切り）")+CIR(100,70,7,"d-acc")+T(96,98,"この前のどこかで1回")];
const X_UNTIL=["until Friday ＝ 金曜までずっと（続く）",TL()+REC(30,62,140,16,"d-acc")+LIN(170,46,170,92,"d-hl")+T(170,38,"金曜")+T(100,100,"そこまでずっと続く")];
const DGX={in:[X_IN,X_WITHIN],within:[X_WITHIN,X_IN],by:[X_BY,X_UNTIL],until:[X_UNTIL,X_BY]};
function diagram(inner){
  return `<svg viewBox="0 0 240 120" class="dg" role="img" aria-label="コアイメージの図"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="d-af"/></marker></defs>${inner||""}</svg>`;
}

// ---------- 画面の部品 ----------
const app=document.getElementById("app");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
let timerId=null;
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function stopAll(){stopTimer();if(canSpeak)try{speechSynthesis.cancel()}catch(e){}}
function setWidths(){document.querySelectorAll("[data-w]").forEach(el=>{el.style.width=el.dataset.w+"%";});}
const LABEL={v:"単語",p5:"Part 5",p2:"Part 2",c:"コアイメージ"};
const MODE_NAME={v:"単語",p5:"Part 5 スピード",p2:"Part 2 応答",c:"コアイメージ",w:"弱点ドリル"};

// ---------- ホーム ----------
function home(){
  stopAll();
  const t=S.days[today()]||0, pct=Math.min(100,Math.round(t/GOAL*100));
  const n5=Math.min(30,S.p5t.length);
  const avg=n5?(S.p5t.slice(-30).reduce((a,b)=>a+b,0)/n5).toFixed(1):"—";
  const chip=ids=>{const d=dueCount(ids),n=newCount(ids);return d?`復習 ${d}`:(n?`未学習 ${n}`:"自由練習")};
  const weak=weakCats().slice(0,4);
  const weakHtml=weak.length
    ?`<ul class="weak">${weak.map(w=>`<li><span>${esc(w.name)}</span><span class="pc">${Math.round(w.acc*100)}%</span><div class="bar ng"><i data-w="${Math.round(w.acc*100)}"></i></div></li>`).join("")}</ul>
      <button class="btn" id="m-w">弱点ドリル（10問）</button>`
    :`<p class="note plain">まだ弱点は見つかっていません。各モードを解くと、正答率が8割未満の分類がここに出ます（3問以上解いた分類が対象）。</p>`;
  app.innerHTML=`
  <div><h1>TOEICすき間ドリル</h1><p class="sub">Part 5を速くして、Part 7に時間を残す</p></div>
  <div class="panel">
    <div class="stats">
      <div class="stat"><div class="n">${t}<small class="unit"> / ${GOAL}</small></div><div class="l">今日の問題数</div></div>
      <div class="stat"><div class="n">${streak()}<small class="unit"> 日</small></div><div class="l">連続学習</div></div>
    </div>
    <div class="bar" aria-label="今日の目標の達成度"><i data-w="${pct}"></i></div>
  </div>
  <div class="panel">
    <div class="tag">弱点</div>
    ${weakHtml}
  </div>
  <div class="modes">
    <button class="mode" id="m-v"><b>単語</b><span>例文付き。思い出してから答えを見て、3段階で自己評価</span><em>${chip(VID)}</em></button>
    <button class="mode" id="m-c"><b>コアイメージ</b><span>前置詞 → 基本動詞の順に、図の「核の意味」から使い方を見分ける問題</span><em>${chip(CID)}</em></button>
    <button class="mode" id="m-5"><b>Part 5 スピード</b><span>10ジャンル×100問。1問20秒以内。平均 ${avg} 秒（直近30問）</span><em>${chip(P5ID)}</em></button>
    <button class="mode" id="m-2"><b>Part 2 応答</b><span>音声を聞いて、自然な応答を3択から選ぶ</span><em>${chip(P2ID)}</em></button>
    <button class="mode" id="m-z"><b>コアの図鑑</b><span>コアイメージの問題と同じグループ・同じ語。語ごとに図・使い方・その使い方の問題文</span></button>
  </div>
  <p class="note">1回10問です。間違えた問題は10分後に、正解した問題は1→3→7→14→30日後に、もう一度出ます。記録はこの端末のブラウザの中だけに保存されます。${canSpeak?"":"<br>この環境では音声読み上げが使えません。"}</p>`;
  setWidths();
  $("m-v").onclick=()=>run("v"); $("m-c").onclick=()=>coremenu(false); $("m-z").onclick=()=>coremenu(true);
  $("m-5").onclick=()=>p5menu(); $("m-2").onclick=()=>run("p2");
  if($("m-w"))$("m-w").onclick=()=>run("w");
}

// ---------- Part 5 のジャンル選び ----------
function p5menu(){
  stopAll();
  const rows=P5GENRES.map((g,i)=>{
    const ids=P5ID.filter(id=>P5MAP[id].t===g);
    const h=S.hist["Part 5・"+g]||[];
    const acc=h.length?Math.round(h.reduce((a,b)=>a+b,0)/h.length*100):null;
    const done=ids.filter(id=>S.srs[id]).length;
    const d=dueCount(ids);
    return `<button class="genre" data-g="${i}">
      <b>${esc(g)}</b>
      <span class="gacc${acc===null?" none":acc<80?" low":""}">${acc===null?"—":acc+"%"}</span>
      <small>${done} / ${ids.length} 問に挑戦${d?`・復習 ${d}`:""}</small>
      <div class="bar"><i data-w="${Math.round(done/ids.length*100)}"></i></div>
    </button>`;
  }).join("");
  app.innerHTML=`
  <div class="top"><span class="tag">Part 5 スピード</span><button class="btn ghost small" id="quit">ホーム</button></div>
  <button class="btn" id="all">全ジャンルから10問</button>
  <div class="panel">
    <div class="tag">ジャンルを選ぶ（右の数字は直近20問の正答率）</div>
    <div class="genres">${rows}</div>
  </div>
  <p class="note">どのジャンルも、復習の時期が来た問題 → まだ解いていない問題 の順に出ます。選択肢の並びは毎回変わります。</p>`;
  setWidths();
  $("quit").onclick=home;
  $("all").onclick=()=>run("p5");
  document.querySelectorAll(".genre").forEach(b=>b.onclick=()=>run("p5",P5GENRES[+b.dataset.g]));
}

// ---------- コアイメージのグループ選び ----------
// 学ぶ順番：前置詞 → 基本動詞（中学）→ 高校レベル → ビジネス。まだ無いグループは「これから」と出す
const CORE_PLAN=["前置詞","基本動詞（中学）","動詞（高校・共通テスト）","動詞（高校・地方国立）","動詞（高校・旧帝大）","ビジネスの動詞（TOEIC）"];
// z＝true なら図鑑として開く（同じグループ・同じ並び）
function coremenu(z){
  stopAll();
  const rows=CORE_PLAN.map((g,i)=>{
    if(!CGROUPS.includes(g))return `<div class="genre off"><b>${i+1}. ${esc(g)}</b><span class="gacc none">これから</span></div>`;
    const ids=CID.filter(id=>CQMAP[id].g===g);
    const words=Object.keys(CORE).filter(w=>CORE[w].g===g);
    const h=[].concat(...words.map(w=>S.hist["コア・"+w]||[]));
    const acc=h.length?Math.round(h.reduce((a,b)=>a+b,0)/h.length*100):null;
    const done=ids.filter(id=>S.srs[id]).length, d=dueCount(ids);
    return `<button class="genre" data-g="${esc(g)}">
      <b>${i+1}. ${esc(g)}</b>
      <span class="gacc${acc===null?" none":acc<80?" low":""}">${acc===null?"—":acc+"%"}</span>
      <small>${words.length}語・${done} / ${ids.length} 問に挑戦${d?`・復習 ${d}`:""}</small>
      <div class="bar"><i data-w="${Math.round(done/ids.length*100)}"></i></div>
    </button>`;
  }).join("");
  app.innerHTML=`
  <div class="top"><span class="tag">${z?"コアの図鑑":"コアイメージ"}</span><button class="btn ghost small" id="quit">ホーム</button></div>
  <div class="panel">
    <div class="tag">${z?"グループを選ぶと、コアイメージの問題と同じ語が同じ順に並びます":"上から順に進める。選ぶと10問（右の数字は正答率）"}</div>
    <div class="genres">${rows}</div>
  </div>
  <p class="note">${z?"図鑑の使い方の一つひとつに、コアイメージの問題が対応しています。問題で間違えたら、図鑑のその使い方を見直せます。":"問題は2種類です。「この文の語は、どの使い方？」（核の意味から使い方を見分ける）と、「空欄に入る語は？」（まぎらわしい語と区別する）。どの問題も、図鑑の使い方のどれか一つに対応しています。"}</p>`;
  setWidths();
  $("quit").onclick=home;
  document.querySelectorAll("button.genre").forEach(b=>b.onclick=()=>z?coregroup(b.dataset.g):run("c",b.dataset.g));
}

// ---------- セッション ----------
function run(mode,genre){
  let src={v:VID,p5:P5ID,p2:P2ID,c:CID}[mode];
  if(mode==="p5"&&genre)src=P5ID.filter(id=>P5MAP[id].t===genre);
  if(mode==="c"&&genre)src=genre.startsWith("語:")?CID.filter(id=>CQMAP[id].w===genre.slice(2)):CID.filter(id=>CQMAP[id].g===genre);
  const ids=mode==="w"?pick(weakIds(),10):pick(src,10);
  if(!ids.length)return home();
  show({mode,genre,ids,i:0,ok:0,miss:[]});
}
function header(sess,id){
  const sub=sess.mode==="w"?" · "+LABEL[kind(id)]:(sess.genre?" · "+esc(sess.genre):"");
  return `<div class="top"><span class="tag">${MODE_NAME[sess.mode]}${sub} · ${sess.i+1} / ${sess.ids.length}</span><button class="btn ghost small" id="quit">やめる</button></div>`;
}
function show(sess){
  stopAll();
  if(sess.i>=sess.ids.length)return summary(sess);
  const id=sess.ids[sess.i], k=kind(id);
  if(k==="v")vocabQ(sess,id); else if(k==="p5")p5Q(sess,id); else if(k==="p2")p2Q(sess,id); else coreQ(sess,id);
  $("quit").onclick=home;
  window.scrollTo(0,0);
}
const next=sess=>{sess.i++;show(sess)};
// 選択問題の答え合わせのあと：記録して、結果と「次へ」を出す
function finish(sess,id,ok,missText,html){
  grade(id,ok?2:0); if(ok)sess.ok++; else sess.miss.push(missText);
  const box=$("after");
  box.innerHTML=html+`<button class="btn" id="next">${sess.i+1<sess.ids.length?"次へ":"結果を見る"}</button>`;
  const nx=$("next"); nx.focus({preventScroll:true}); nx.onclick=()=>next(sess);
}
function markChoices(sel,correct){
  document.querySelectorAll(".ch").forEach((b,k)=>{b.disabled=true;
    if(k===correct)b.classList.add("ok"); else if(k===sel)b.classList.add("ng"); else b.classList.add("dim");});
  const sk=$("skip"); if(sk)sk.remove();
}
const speakBtn=(id,label)=>canSpeak?`<button class="btn ghost small sp" id="${id}"><span class="ico">${ICON_PLAY}</span> ${label}</button>`:"";

// 単語：思い出す → 答えを見る → 3段階で自己評価
function vocabQ(sess,id){
  const v=VMAP[id], enToJa=Math.random()<0.7;
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <div class="q ${enToJa?"word":"ja"}">${esc(enToJa?v[0]:v[1])}</div>
    ${enToJa?speakBtn("sp","発音"):""}
    <p class="note center">${enToJa?"意味を思い浮かべてから":"英語を思い浮かべてから"}、答えを見る</p>
    <button class="btn" id="reveal">答えを見る</button>
    <div id="after" class="after"></div>
  </div>`;
  if($("sp"))$("sp").onclick=()=>say(v[0],0.9);
  $("reveal").onclick=()=>{
    $("reveal").remove(); say([v[0],v[3]],0.9);
    $("after").innerHTML=`
      <div class="card">
        <div><b class="en big">${esc(v[0])}</b>${v[2]?' <span class="tag">Part 1</span>':""}</div>
        <div class="mean">${esc(v[1])}</div>
        <div class="ex en">${esc(v[3])}</div>
        <div class="note plain">${esc(v[4])}</div>
      </div>
      ${speakBtn("sp2","例文をもう一度")}
      <div class="rate">
        <button class="btn r0" id="r0">だめ<small>10分後</small></button>
        <button class="btn r1" id="r1">あいまい<small>明日</small></button>
        <button class="btn r2" id="r2">覚えた<small>間隔をのばす</small></button>
      </div>`;
    if($("sp2"))$("sp2").onclick=()=>say([v[0],v[3]],0.9);
    const rate=q=>{grade(id,q);if(q===2)sess.ok++;else sess.miss.push(`<b>${esc(v[0])}</b>　${esc(v[1])}`);next(sess);};
    $("r0").onclick=()=>rate(0); $("r1").onclick=()=>rate(1); $("r2").onclick=()=>rate(2);
  };
}

// Part 5：1問20秒
const LIMIT=20;
function p5Q(sess,id){
  const src=P5MAP[id];
  // データでは先頭が正解。毎回並べ替えて、正解の位置を覚えてしまわないようにする
  const order=shuffle([0,1,2,3]);
  const p={q:src.q,t:src.t,e:src.e,c:order.map(k=>src.c[k]),a:order.indexOf(0)};
  const sent=esc(p.q).replace("___",'<span class="blank"></span>');
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <div class="timer" id="tm"><i></i></div>
    <div class="q en">${sent}</div>
    <div class="choices">${p.c.map((o,k)=>`<button class="ch en" data-k="${k}"><span class="k">(${"ABCD"[k]})</span><span>${esc(o)}</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  const t0=Date.now(), tm=$("tm"), bar=tm.firstElementChild;
  let finished=false;
  const done=(sel,timeout)=>{
    if(finished)return; finished=true; stopTimer();
    const sec=Math.round((Date.now()-t0)/100)/10;
    const ok=sel===p.a&&!timeout&&sec<=LIMIT;
    const ans=`(${"ABCD"[p.a]}) ${p.c[p.a]}`;
    if(sel>=0){S.p5t.push(Math.min(sec,60)); if(S.p5t.length>200)S.p5t=S.p5t.slice(-200);}
    markChoices(sel,p.a);
    const head=ok?`正解 · ${sec}秒`:timeout?"時間切れ（20秒）":sel<0?"わからない":sel===p.a?`正解だけど ${sec}秒（20秒超え）`:`不正解 · ${sec}秒`;
    finish(sess,id,ok,`<b>${esc(ans)}</b>　${esc(p.t)}：${esc(p.e)}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${head}</div>
       <div><span class="tag">${esc(p.t)}</span></div><div>正解は <b class="en">${esc(ans)}</b>。${esc(p.e)}</div></div>`);
  };
  timerId=setInterval(()=>{const r=Math.max(0,1-(Date.now()-t0)/(LIMIT*1000));bar.style.width=(r*100)+"%";if(r<0.25)tm.classList.add("late");if(r<=0)done(-1,true);},100);
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k,false));
  $("skip").onclick=()=>done(-1,false);
}

// Part 2：音声を聞いて3択
function p2Q(sess,id){
  const p=P2[num(id)];
  const play=()=>say([p.q,"A. "+p.c[0],"B. "+p.c[1],"C. "+p.c[2]],0.95);
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <button class="big-play" id="play">${ICON_PLAY}<span>${canSpeak?"音声を再生":"音声が使えないので文字で表示"}</span></button>
    <div id="script" class="transcript"${canSpeak?" hidden":""}><div><b>Q.</b> ${esc(p.q)}</div>${p.c.map((c,k)=>`<div>(${"ABC"[k]}) ${esc(c)}</div>`).join("")}</div>
    <div class="choices">${p.c.map((_,k)=>`<button class="ch en center" data-k="${k}"><span class="k">(${"ABC"[k]})</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  $("play").onclick=play;
  const done=sel=>{
    const ok=sel===p.a; markChoices(sel,p.a);
    $("script").hidden=false;
    $("play").querySelector("span").textContent="もう一度聞く";
    finish(sess,id,ok,`<b>${esc(p.q)}</b> → ${esc(p.c[p.a])}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない":"不正解"}（正解は ${"ABC"[p.a]}）</div>
       <div><span class="tag">${esc(p.g)}</span></div><div>${esc(p.e)}</div></div>`);
  };
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k));
  $("skip").onclick=()=>done(-1);
}

// コアイメージ：「この文の語は、どの使い方？」（{s,a}）と「空欄に入る語は？」（{s,c}、c の先頭が正解）
// 問題がどの使い方に対応するか（どの問題も、図鑑の使い方のどれか一つに対応する）
const useOf=q=>q.c?q.u:q.a;
// 問題文を、答えを入れて、その語を太字にした形で（図鑑の例文として出す）
function exampleHtml(q){
  const ans=q.c?q.c[0]:q.s.match(/\[(.+?)\]/)[1];
  const parts=(q.c?q.s.split("___"):q.s.split(/\[.+?\]/));
  return esc(parts[0])+"<b>"+esc(ans)+"</b>"+esc(parts[1]||"");
}
// ex＝true のとき、各使い方の下に、その使い方の問題文と解いた結果（○ 正解／× 復習待ち／・ まだ）を出す
function coreCard(w,hi,ex){
  const c=CORE[w], x=DGX[w]||[];
  const qs=ex?CID.filter(id=>CQMAP[id].w===w):[];
  const mark=id=>{const s=S.srs[id];return !s?'<i class="qm">・</i>':s.b>0?'<i class="qm ok">○</i>':'<i class="qm ng">×</i>'};
  const exs=k=>{const l=qs.filter(id=>useOf(CQMAP[id])===k);return l.length?`<ul class="exs">${l.map(id=>`<li>${mark(id)}<span class="en">${exampleHtml(CQMAP[id])}</span></li>`).join("")}</ul>`:""};
  return `<div class="card">
    <div class="corehead"><b class="en big">${esc(w)}</b><span class="corecore">${esc(c.core)}</span></div>
    ${diagram(DG[w])}
    <ul class="uses">${c.uses.map((u,k)=>`<li${k===hi?' class="hi"':""}><b class="en">${esc(u[0])}</b><span>${esc(u[1])}</span><small>→ ${esc(u[2])}</small>${ex?exs(k):""}</li>`).join("")}</ul>
    ${x.map(d=>`<div class="dgx"><div class="tag">${esc(d[0])}</div>${diagram(d[1])}</div>`).join("")}
    ${c.vs?`<div class="vs"><div class="tag">まぎらわしい語</div><ul>${c.vs.map(v=>`<li><b class="en">${esc(w)} と ${esc(v[0])}</b><span>${esc(v[1])}</span></li>`).join("")}</ul></div>`:""}
  </div>`;
}
// 間違えた語と正解の語の「まぎらわしい語」の説明を探す
function vsNote(a,b){
  a=a.toLowerCase(); b=b.toLowerCase();
  const f=(x,y)=>CORE[x]&&CORE[x].vs&&CORE[x].vs.find(v=>v[0]===y);
  const v=f(a,b)||f(b,a);
  return v?`<div class="vsnote"><b class="en">${esc(a)} と ${esc(b)}</b>：${esc(v[1])}</div>`:"";
}
function coreQ(sess,id){
  const q=CQMAP[id], c=CORE[q.w], blank=!!q.c;
  let sentence, opts, correct, uses=[];
  if(blank){
    sentence=esc(q.s).replace("___",'<span class="blank"></span>');
    opts=shuffle(q.c); correct=opts.indexOf(q.c[0]);
  }else{
    sentence=esc(q.s).replace(/\[(.+?)\]/,"<mark>$1</mark>");
    // 使い方が5つ以上あるときは、正解＋ほか3つを選んで、元の順に並べる
    uses=c.uses.map((_,k)=>k);
    if(uses.length>4)uses=[q.a,...shuffle(uses.filter(k=>k!==q.a)).slice(0,3)].sort((a,b)=>a-b);
    opts=uses.map(k=>c.uses[k][1]); correct=uses.indexOf(q.a);
  }
  const ask=blank?"空欄に入る語は？":(c.k==="v"?`この文の <b>${esc(q.w)}</b> の意味は？`:`この文の <b>${esc(q.w)}</b> は、どの使い方？`);
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <div class="note plain">${ask}</div>
    <div class="q en">${sentence}</div>
    ${speakBtn("sp","文を聞く")}
    <div class="choices">${opts.map((o,k)=>`<button class="ch${blank?" en":""}" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o)}</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  const ans=blank?q.c[0]:"";
  const full=q.s.replace(/\[(.+?)\]/,"$1").replace("___",ans);
  if($("sp"))$("sp").onclick=()=>say(full,0.9);
  const done=sel=>{
    const ok=sel===correct; markChoices(sel,correct);
    const msg=blank
      ?`正解は <b class="en">${esc(ans)}</b>。この ${esc(q.w)} は「${esc(c.uses[q.u][1])}」。コアの「${esc(c.core)}」から：${esc(c.uses[q.u][2])}。`+(sel>=0&&!ok?vsNote(opts[sel],ans):"")
      :`この ${esc(q.w)} は「${esc(c.uses[q.a][1])}」。コアの「${esc(c.core)}」から：${esc(c.uses[q.a][2])}。`;
    finish(sess,id,ok,`<b>${esc(q.w)}</b>（${esc(c.core)}）　${esc(full)}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない":"不正解"}</div><div>${msg}</div></div>
       ${coreCard(q.w,useOf(q))}<p class="note plain">図鑑の ${esc(q.w)} の「${esc(c.uses[useOf(q)][1])}」に、この問題が載っています。</p>`);
  };
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k));
  $("skip").onclick=()=>done(-1);
}

// ---------- コアの図鑑：グループの語の一覧と、1語のページ ----------
// コアイメージの問題と同じグループ・同じ語順。1語のページでは、使い方ごとに対応する問題文を出す
const wordAcc=w=>{const h=S.hist["コア・"+w]||[];return h.length?Math.round(h.reduce((a,b)=>a+b,0)/h.length*100):null};
function coregroup(g){
  stopAll();
  const words=Object.keys(CORE).filter(w=>CORE[w].g===g);
  const ids=CID.filter(id=>CQMAP[id].g===g);
  const chips=words.map(w=>{const a=wordAcc(w);
    return `<button class="chipbtn en" data-word="${esc(w)}">${esc(w)}${a===null?"":`<small class="wacc${a<80?" low":""}">${a}%</small>`}</button>`;}).join("");
  app.innerHTML=`
  <div class="top"><span class="tag">コアの図鑑 · ${esc(g)}</span><button class="btn ghost small" id="back">戻る</button></div>
  <div class="panel">
    <div class="tag">コアイメージの問題と同じ語・同じ順。語を選ぶと、図・使い方と、使い方ごとの問題文が出ます</div>
    <div class="chips">${chips}</div>
  </div>
  <p class="note">語の横の数字は、コアイメージの問題の直近の正答率です（8割未満は赤）。このグループは全${ids.length}問です。</p>`;
  $("back").onclick=()=>coremenu(true);
  document.querySelectorAll(".chipbtn").forEach(b=>b.onclick=()=>coreword(b.dataset.word));
}
function coreword(w){
  stopAll();
  const g=CORE[w].g, words=Object.keys(CORE).filter(k=>CORE[k].g===g), i=words.indexOf(w);
  const n=CID.filter(id=>CQMAP[id].w===w).length;
  app.innerHTML=`
  <div class="top"><span class="tag">${esc(g)} · ${i+1} / ${words.length}</span><button class="btn ghost small" id="back">一覧へ</button></div>
  ${coreCard(w,-1,true)}
  <div class="row2">${speakBtn("sp","使い方を聞く")}<button class="btn small" id="drill">${esc(w)} の問題を解く（${n}問）</button></div>
  <div class="row2">${i>0?`<button class="btn ghost small" id="prev">← ${esc(words[i-1])}</button>`:""}${i<words.length-1?`<button class="btn ghost small" id="nextw">${esc(words[i+1])} →</button>`:""}</div>`;
  $("back").onclick=()=>coregroup(g);
  if($("sp"))$("sp").onclick=()=>say(CORE[w].uses.map(u=>u[0]),0.9);
  $("drill").onclick=()=>run("c","語:"+w);
  if($("prev"))$("prev").onclick=()=>coreword(words[i-1]);
  if($("nextw"))$("nextw").onclick=()=>coreword(words[i+1]);
  window.scrollTo(0,0);
}

// ---------- 結果 ----------
function summary(sess){
  stopAll();
  app.innerHTML=`
  <div class="top"><span class="tag">${MODE_NAME[sess.mode]} · 結果</span></div>
  <div class="panel">
    <div class="stat"><div class="n">${sess.ok} / ${sess.ids.length}</div><div class="l">${sess.mode==="v"?"「覚えた」の数":"正解数"}</div></div>
    ${sess.miss.length?`<div><div class="tag mb">復習に回した問題</div><ul class="list">${sess.miss.map(m=>`<li>${m}</li>`).join("")}</ul></div>`:`<p class="plain">全問正解です。</p>`}
    <div class="row"><button class="btn" id="again">もう10問</button><button class="btn ghost" id="home">ホーム</button></div>
  </div>`;
  $("again").onclick=()=>run(sess.mode,sess.genre);
  $("home").onclick=home;
}

home();

if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});}
