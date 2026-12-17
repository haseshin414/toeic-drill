"use strict";
// TOEICすき間ドリル：画面と学習の仕組み。データは data.js。

// ---------- 保存 ----------
const KEY="toeic-drill-v1";
// 古い記録に無い項目は初期値で補う（今までの記録は消さない）
function fillDefaults(s){
  s=Object.assign({srs:{},days:{},p5t:[],hist:{}},s);
  if(!s.hist)s.hist={};
  s.opt=Object.assign({mute:false},s.opt&&typeof s.opt==="object"?s.opt:{});
  if(!(s.ear&&BACKUP_CHECKS.ear(s.ear)))s.ear={next:0,round:1,last:"",r2:0}; // 耳の基礎の進み具合
  if(!(s.mock&&BACKUP_CHECKS.mock(s.mock)))s.mock=[]; // 週1ミニ模試の結果（Part 別の [正解, 問題数]。最大26回）
  return s;
}
let S=fillDefaults({});
try{const raw=localStorage.getItem(KEY);if(raw)S=fillDefaults(JSON.parse(raw));}catch(e){}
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
// 和訳（j）は p5/ja/*.js から。100問そろったジャンルだけ
P5BANK.forEach(g=>{const ja=P5JA[g.t]&&P5JA[g.t].length===g.items.length?P5JA[g.t]:null;
  g.items.forEach((it,n)=>{P5MAP["p5:"+g.t+":"+n]={q:it[0],c:it[1],e:it[2],t:g.t,j:ja?ja[n]:""};});});
// コアイメージ：グループ別ファイル（core/*.js）から組み立てる。ID は「c:語:その語の何問目」
const CORE={}, CQMAP={}, CGROUPS=CBANK.map(g=>g.g);
CBANK.forEach(g=>{
  Object.entries(g.words).forEach(([w,d])=>{CORE[w]=Object.assign({k:g.k,g:g.g},d);});
  const cnt={};
  g.qs.forEach(q=>{const n=cnt[q.w]||0; cnt[q.w]=n+1; CQMAP["c:"+q.w+":"+n]=Object.assign({g:g.g},q);});
});
// 耳の基礎：段階ごとのファイル（sound/*.js）から。ID は「s:組:番号」（進み方の決まりは js/ear.js）
const SDAYS=earDays(SBANK), SQMAP={};
SDAYS.forEach(d=>earQuestions(d).forEach((q,n)=>{SQMAP[q.id]=Object.assign({day:d,n},q);}));
// 読む前の段取りドリル：r7/*.js から。ID は「r7:種類:番号」。データでは選択肢の先頭が正解
const R7MAP={};
R7BANK.forEach(b=>b.items.forEach((it,n)=>{R7MAP["r7:"+b.t+":"+n]=Object.assign({t:b.t},it);}));
// Part 3・4：lp34/*.js から。1つの設問が1つの ID（「l:種類:セット番号:設問番号」）。練習は1セット（3問）ずつ
const L34MAP={};
L34BANK.forEach(b=>b.sets.forEach((set,si)=>set.qs.forEach((q,qi)=>{L34MAP["l:"+b.t+":"+si+":"+qi]={t:b.t,si,qi,set,q};})));
const VID=Object.keys(VMAP), P5ID=Object.keys(P5MAP), P2ID=P2.map((_,i)=>"p2:"+i), CID=Object.keys(CQMAP), SID=Object.keys(SQMAP), R7ID=Object.keys(R7MAP), LID=Object.keys(L34MAP), P2HID=P2HEAD.map((_,i)=>"p2h:"+i);
const ALL=[...VID,...P5ID,...P2ID,...CID,...SID,...R7ID,...LID,...P2HID];
const kind=id=>id.slice(0,id.indexOf(":"));
const num=id=>+id.slice(id.indexOf(":")+1);
// あとから足した種類の問題を見分ける文（ID の基準 tests/fixtures/ids.json に使う）
function idText(id){
  const k=kind(id);
  if(k==="s")return SQMAP[id].target;
  if(k==="r7")return R7MAP[id].q;
  if(k==="l")return L34MAP[id].q.q;
  if(k==="p2h")return P2HEAD[num(id)][0];
  return null;
}

// 弱点の集計に使う分類
function cat(id){
  const k=kind(id);
  if(k==="v")return "単語・"+(VMAP[id][2]?"Part 1の語":"ビジネスの語");
  if(k==="p5")return "Part 5・"+P5MAP[id].t;
  if(k==="p2")return "Part 2・"+P2[num(id)].g;
  if(k==="s")return "耳・"+SQMAP[id].day.g;
  if(k==="r7")return "段取り・"+R7MAP[id].t;
  if(k==="l")return "Part 3・4・"+L34MAP[id].q.g;
  if(k==="p2h")return "Part 2 型当て・"+P2HEAD[num(id)][1];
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
// 音オフのときは、音が要る問題（Part 2・型当て・Part 3・4・耳の基礎）を弱点ドリルにも出さない
function weakIds(){
  const names=weakCats().slice(0,3).map(x=>x.name);
  return ALL.filter(id=>!(S.opt.mute&&NEEDS_SOUND.includes(kind(id)))&&(names.includes(cat(id))||(S.srs[id]&&S.srs[id].b===0)));
}

const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
// 弱点の問題をシャッフルし、最後のミニ模試で8割未満だった Part の種類を先に並べる
function weakOrder(){
  const wk=mockWeakKinds(S.mock[S.mock.length-1]);
  const l=shuffle(weakIds());
  return wk.length?[...l.filter(id=>wk.includes(kind(id))),...l.filter(id=>!wk.includes(kind(id)))]:l;
}
const dueCount=ids=>{const now=Date.now();return ids.filter(id=>S.srs[id]&&S.srs[id].d<=now).length};
const newCount=ids=>ids.filter(id=>!S.srs[id]).length;
function pick(ids,n){
  const now=Date.now();
  const due=ids.filter(id=>S.srs[id]&&S.srs[id].d<=now).sort((a,b)=>S.srs[a].d-S.srs[b].d);
  const fresh=shuffle(ids.filter(id=>!S.srs[id]));
  const rest=ids.filter(id=>S.srs[id]&&S.srs[id].d>now).sort((a,b)=>S.srs[a].d-S.srs[b].d);
  return shuffle([...due,...fresh,...rest].slice(0,n));
}

// ---------- 今日の5分（組み立ての決まりは js/today.js） ----------
// 未学習を種類ごとに交互に並べる（単語は VOCAB 順、コアは前置詞から、Part 5 はシャッフル、Part 2 は番号順）
const FRESH_ORDER=["v","c","p5","p2","r7","l","p2h"];
// Part 3・4 は1セット（3問）単位：組み立てのときはセットの先頭の ID を「代表」にし、あとで3問に広げる（1回に1セットまで）
const setOf=id=>id.split(":").slice(0,3).join(":");
const setIds=id=>LID.filter(x=>setOf(x)===setOf(id));
const repOf=id=>kind(id)==="l"?setOf(id)+":0":id;
// コアの未学習：学ぶ段の順（CORE_STEPS）に並べ、今「×」の使い方の別の文を先に（決まりは js/today.js）
function coreFresh(fresh){
  const word={}, use={};
  CID.forEach(id=>{word[id]=CQMAP[id].w; use[id]=useOf(CQMAP[id]);});
  const misses=CID.filter(id=>S.srs[id]&&S.srs[id].b===0).sort((a,b)=>S.srs[a].d-S.srs[b].d);
  return coreFreshOrder({fresh,word,use,steps:CORE_STEPS,misses});
}
function todayIds(lazy,n){
  const now=Date.now();
  n=n||TODAY_MIX.n;
  // 耳の基礎の問題は、その日の流れ（耳の基礎の3分）で初めて出す。ここに入るのは、確認済みの日の解いたことがある問題（復習・弱点）だけ
  const cand=ALL.filter(id=>!(S.opt.mute&&NEEDS_SOUND.includes(kind(id)))&&(kind(id)!=="s"||(SQMAP[id].day.ok===1&&S.srs[id])));
  const byD=(a,b)=>S.srs[a].d-S.srs[b].d;
  if(lazy){
    const easy=cand.filter(id=>(kind(id)==="v"||kind(id)==="c")&&S.srs[id]&&S.srs[id].b>=2).sort(byD);
    const fallback=cand.filter(id=>kind(id)==="v"&&!S.srs[id]);
    return planLazy({easy,fallback,n:TODAY_MIX.lazyN});
  }
  const dedupe=l=>[...new Set(l.map(repOf))];
  const due=dedupe(cand.filter(id=>S.srs[id]&&S.srs[id].d<=now).sort(byD));
  const cs=new Set(cand);
  const weak=dedupe(weakOrder().filter(id=>cs.has(id)));
  // 未学習：Part 3・4 は「セットのどの設問も解いていない」セットの代表だけ
  const isFresh=id=>kind(id)==="l"?L34MAP[id].qi===0&&setIds(id).every(x=>!S.srs[x]):!S.srs[id];
  const lists=FRESH_ORDER.map(k=>{const l=cand.filter(id=>kind(id)===k&&isFresh(id));return k==="p5"?shuffle(l):k==="c"?coreFresh(l):l;});
  const fresh=[];
  for(let i=0;lists.some(l=>i<l.length);i++)lists.forEach(l=>{if(i<l.length)fresh.push(l[i]);});
  const plan=planToday({due,weak,fresh,n,minFresh:TODAY_MIX.minFresh,weakShare:TODAY_MIX.weakShare});
  // 代表を3問に広げる（1回に1セットまで）。増えた分は、うしろから Part 3・4 以外を減らして n 問に保つ
  const res=[]; let used=false;
  plan.forEach(id=>{if(kind(id)!=="l")res.push(id); else if(!used){used=true;res.push(...setIds(id));}});
  for(let i=res.length-1;res.length>n&&i>=0;i--)if(kind(res[i])!=="l")res.splice(i,1);
  return res;
}

// ---------- 音声（iPhone内蔵の読み上げ） ----------
const canSpeak="speechSynthesis" in window;
function voice(){const vs=canSpeak?speechSynthesis.getVoices():[];return vs.find(v=>v.lang==="en-US"&&/Samantha|Google US|Aria|Jenny/.test(v.name))||vs.find(v=>v.lang==="en-US")||vs.find(v=>/^en/.test(v.lang))}
function say(parts,rate){
  if(!canSpeak||S.opt.mute)return;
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
 look: ME(44,56)+ARW("M64,56 L178,56","d-dash")+CIR(196,56,12,"d-acc")+T(196,90,"向けた先")+T(120,112,"目を向ける"),
 turn: ARW("M40,90 L120,90")+ARW("M120,90 Q160,90 160,30")+CIR(120,90,5,"d-acc")+T(190,104,"向きを変える"),
 set:  LIN(40,92,200,92,"d-line")+REC(60,62,24,24,"d-soft")+REC(108,62,24,24,"d-acc")+REC(156,62,24,24,"d-soft")+ARW("M120,14 L120,54")+T(120,112,"決まった位置にきちんと置く"),
 pick: [[50,70],[80,82],[110,72],[150,84],[180,70]].map(p=>CIR(p[0],p[1],7,"d-me")).join("")+CIR(110,30,8,"d-acc")+ARW("M110,64 L110,42")+T(120,112,"たくさんの中からつまみ取る"),
 call: ME(44,56)+ARW("M66,48 Q120,20 174,48","d-dash")+ARW("M66,64 Q120,92 174,64","d-dash")+CIR(196,56,14,"d-acc")+T(196,92,"相手")+T(120,112,"声を届ける"),
 leave:REC(30,36,70,44,"d-box")+REC(52,64,18,16,"d-acc")+T(64,100,"残す")+ME(120,58)+ARW("M140,58 L214,58")+T(178,100,"離れる"),
 do:   REC(40,40,50,34,"d-soft")+T(65,62,"作業")+ARW("M98,57 L150,57")+REC(160,40,50,34,"d-acc")+T(185,62,"済み")+T(120,108,"決まった作業をこなす"),
 work: CIR(80,56,24,"d-zone")+CIR(80,56,8,"d-acc")+ARW("M110,56 L176,56")+REC(184,42,28,28,"d-acc")+T(120,108,"力を使って役目を果たす"),
 fill: `<path d="M90,24 L90,92 L150,92 L150,24" class="d-box"/>`+REC(92,40,56,50,"d-acc")+ARW("M120,6 L120,30","d-thin")+T(196,60,"いっぱいに"),
 carry:ME(60,52)+REC(78,30,26,26,"d-acc")+ARW("M110,80 L210,80")+T(160,104,"支えたまま運ぶ"),
 pay:  ME(44,52)+ME(196,52,"相手")+CIR(120,40,10,"d-acc")+ARW("M66,46 L172,46")+ARW("M172,70 L66,70","d-dash")+T(120,94,"お金を渡す（つり合う）"),
 show: ME(196,56,"相手")+REC(96,36,40,40,"d-acc")+ARW("M40,56 L88,56")+ARW("M144,56 L172,56","d-dash")+T(110,104,"相手に見えるように出す"),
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
 after:TL()+LIN(100,50,100,90,"d-hl")+T(100,40,"基準")+CIR(170,70,7,"d-acc")+T(170,98,"あと"),
 back: CIR(50,62,14,"d-acc")+T(50,98,"元の所")+ARW("M66,52 Q130,14 196,52","d-dash")+ARW("M196,72 Q130,104 70,72")+T(172,112,"戻る"),
 away: ME(46,58,"ここ")+ARW("M70,58 L196,58")+CIR(212,58,6,"d-acc")+T(140,98,"離れて遠くへ")
};
// 時間の使い分けの図（まぎらわしい語どうしを並べて見せる）
const X_IN=["in ten minutes ＝ 10分後",TL()+CIR(40,70,5,"d-me")+T(34,104,"今")+REC(40,54,140,32,"d-soft")+T(110,46,"10分という枠")+ARW("M180,18 L180,58")+CIR(180,70,7,"d-acc")+T(186,104,"ここ＝10分後")];
const X_WITHIN=["within ten minutes ＝ 10分以内",TL()+CIR(40,70,5,"d-me")+T(34,104,"今")+REC(40,54,140,32,"d-soft")+T(110,46,"10分という枠")+CIR(80,70,5,"d-acc")+CIR(120,70,5,"d-acc")+CIR(160,70,5,"d-acc")+T(120,104,"枠の中ならいつでも")];
const X_BY=["by Friday ＝ 金曜までに（1回終わればいい）",TL()+LIN(170,46,170,92,"d-hl")+T(170,38,"金曜（締め切り）")+CIR(100,70,7,"d-acc")+T(96,98,"この前のどこかで1回")];
const X_UNTIL=["until Friday ＝ 金曜までずっと（続く）",TL()+REC(30,62,140,16,"d-acc")+LIN(170,46,170,92,"d-hl")+T(170,38,"金曜")+T(100,100,"そこまでずっと続く")];
// 長さ（for）・出来事の名前（during）・始まりの時点（since）
const X_FOR=["for two hours ＝ 長さ（どれだけ続くか）",TL()+REC(40,58,140,24,"d-soft")+LIN(40,48,40,92,"d-hl")+LIN(180,48,180,92,"d-hl")+T(110,40,"2時間という長さ")+T(110,108,"後ろは長さ（two hours）")];
const X_DURING=["during the meeting ＝ 出来事・期間の名前",TL()+REC(60,50,120,40,"d-acc")+T(120,40,"会議という出来事")+CIR(100,70,5,"d-me")+T(120,108,"後ろは名前（the meeting）")];
const X_SINCE=["since 2020 ＝ 始まりの時点から今まで",TL()+CIR(50,70,7,"d-acc")+T(50,96,"2020")+ARW("M60,70 L188,70")+LIN(198,50,198,90,"d-line")+T(198,104,"今")+T(120,36,"後ろは始まりの時点（2020）")];
// 2つ（between）・たくさん（among）
const X_BETWEEN=["between ＝ はっきり分かれた2つの間",REC(36,40,36,36,"d-box")+REC(168,40,36,36,"d-box")+CIR(120,58,9,"d-acc")+T(54,96,"A")+T(186,96,"B")+T(120,114,"between A and B")];
const X_AMONG=["among ＝ 3つ以上のかたまりの中",CIR(120,58,8,"d-acc")+[[84,34],[156,34],[72,68],[168,70],[120,22],[98,92],[142,92]].map(p=>CIR(p[0],p[1],7,"d-me")).join("")+T(120,116,"among the members")];
// 真上を越える・覆う（over）と、基準より上（above）
const X_OVER=["over ＝ 真上を覆う・越える",REC(96,70,48,26,"d-acc")+ARW("M40,96 Q120,-6 200,96")+T(120,114,"上を弧を描いて越える・覆う")];
const X_ABOVE=["above ＝ 基準の線より上（覆わない）",LIN(30,82,210,82,"d-line")+T(206,98,"基準")+REC(104,26,32,26,"d-acc")+ARW("M120,78 L120,58","d-thin")+T(120,114,"線より上にあるだけ（離れてよい）")];
// 話の中心へ近づく（come・bring）と、中心から離れる（go・take）
const X_COME=["come ＝ 話の中心へ近づく",ARW("M30,55 L158,55")+CIR(186,55,16,"d-acc")+T(186,92,"話の中心")+T(94,36,"こちらへ来る")];
const X_GO=["go ＝ 話の中心から離れる",CIR(54,55,16,"d-acc")+T(54,92,"話の中心")+ARW("M78,55 L210,55")+T(146,36,"向こうへ行く")];
const X_BRING=["bring ＝ 中心へ持ってくる",REC(70,32,20,20,"d-acc")+ARW("M30,62 L158,62")+CIR(186,62,16,"d-me")+T(186,98,"中心（こちら）")+T(94,100,"物と一緒に近づく")];
const X_TAKE=["take ＝ 中心から持っていく",CIR(54,62,16,"d-me")+T(54,98,"中心（ここ）")+REC(130,32,20,20,"d-acc")+ARW("M78,62 L210,62")+T(150,100,"物と一緒に離れる")];
const DGX={in:[X_IN,X_WITHIN],within:[X_WITHIN,X_IN],by:[X_BY,X_UNTIL],until:[X_UNTIL,X_BY],
  for:[X_FOR,X_DURING,X_SINCE],during:[X_DURING,X_FOR],since:[X_SINCE,X_FOR],
  between:[X_BETWEEN,X_AMONG],among:[X_AMONG,X_BETWEEN],over:[X_OVER,X_ABOVE],above:[X_ABOVE,X_OVER],
  come:[X_COME,X_GO],go:[X_GO,X_COME],bring:[X_BRING,X_TAKE],take:[X_TAKE,X_BRING]};
function diagram(inner){
  return `<svg viewBox="0 0 240 120" class="dg" role="img" aria-label="コアイメージの図"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="d-af"/></marker></defs>${inner||""}</svg>`;
}

// ---------- 画面の部品 ----------
const app=document.getElementById("app");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
let timerId=null;
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
let earTimer=null;
function stopAll(){if(SPY){SPY.disconnect();SPY=null;}stopTimer();if(earTimer){clearTimeout(earTimer);earTimer=null;}stopSeq();stopClip();if(canSpeak)try{speechSynthesis.cancel()}catch(e){}}
// 再生の部品（js/sound.js）に、音オフかどうかと、鳴らせなかったときの知らせ方を渡す
soundMuted=()=>!!S.opt.mute;
let toastTimer=null;
function toast(msg){
  const old=document.getElementById("toast"); if(old)old.remove();
  const el=document.createElement("div"); el.id="toast"; el.className="toast"; el.setAttribute("role","status");
  el.textContent=msg; document.body.appendChild(el);
  if(toastTimer)clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{el.remove();},5000);
}
onSoundError=toast;
document.addEventListener("click",unlockAudio,{once:true});
function setWidths(){document.querySelectorAll("[data-w]").forEach(el=>{el.style.width=el.dataset.w+"%";});}
const LABEL={v:"単語",p5:"Part 5",p2:"Part 2",c:"コアイメージ",s:"耳の基礎",r7:"段取り",l:"Part 3・4",p2h:"Part 2 型当て"};
const MODE_NAME={v:"単語",p5:"Part 5 スピード",p2:"Part 2 応答",c:"コアイメージ",w:"弱点ドリル",p5x:"上限時間セット",r7:"段取りドリル",l:"Part 3・4",p2h:"Part 2 型当て",t:"今日の5分",lazy:"今日は面倒",t2:"もう5分",mock:"週1ミニ模試"};
// いろいろな種類が混ざるモード（ヘッダーに種類を出す）
const MIXED={w:1,t:1,lazy:1,t2:1,mock:1};
// 音が出せる状態か（端末が読み上げに対応し、音オフでない）
const soundOn=()=>canSpeak&&!S.opt.mute;

// ---------- ボトムナビ（演習以外の画面の下。演習中は誤タップで途切れないよう出さない） ----------
// 行き先は「何度も見に行く場所」だけ。今いる場所は aria-current="page" と色で示す（現在地のハイライト）
const NAV_ICON={
  home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
  zukan:'<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',
  ear:'<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.5"/><path d="M10 9.5a2 2 0 0 1 4 0"/>',
  my:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'
};
const NAV=[["home","ホーム"],["zukan","コア図鑑"],["ear","耳の一覧"],["my","マイ音声"]];
const navHtml=cur=>`<nav class="bnav" aria-label="主な移動">${NAV.map(([k,l])=>`<button class="bn${k===cur?" on":""}" id="nav-${k}"${k===cur?' aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${NAV_ICON[k]}</svg><span>${l}</span></button>`).join("")}</nav>`;
function navBind(){
  const go={home:()=>home(),zukan:()=>coremenu(true),ear:()=>earList(),my:()=>myAudioScreen()};
  NAV.forEach(([k])=>{const b=$("nav-"+k);if(b)b.onclick=go[k];});
}

// ---------- 長い一覧の手がかり：トップへ戻る・段階へ飛ぶ（スムーズスクロール）・今見えている段階（スクロールスパイ） ----------
// 動きを減らす設定（または判定できない環境）では、なめらかにせず瞬時に移る
const motion=()=>typeof matchMedia==="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches?"smooth":"auto";
function jumpTo(id){const el=$(id);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:motion(),block:"start"});}
const totopHtml=()=>`<button class="totop" id="totop" hidden aria-label="いちばん上へ"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button>`;
function totopBind(){const b=$("totop");if(b)b.onclick=()=>window.scrollTo({top:0,behavior:motion()});}
// 画面の高さより下へ行ったら出す。見張りは1つだけ（画面を描き直しても足さない）
window.addEventListener("scroll",()=>{const b=$("totop");if(b)b.hidden=window.scrollY<window.innerHeight;},{passive:true});
let SPY=null;
// 見えている段階のチップを光らせる（IntersectionObserver がある端末だけ）
function spyStages(n){
  if(typeof IntersectionObserver!=="function")return;
  const mark=i=>{for(let k=0;k<n;k++){const c=$("sj-"+k);if(!c)continue;if(k===i)c.classList.add("on");else c.classList.remove("on");c.setAttribute("aria-current",k===i?"true":"false");}};
  const seen=new Set();
  SPY=new IntersectionObserver(es=>{es.forEach(e=>{const i=+e.target.id.slice(3);if(e.isIntersecting)seen.add(i);else seen.delete(i);});if(seen.size)mark(Math.min(...seen));},{rootMargin:"-96px 0px -55% 0px"});
  for(let k=0;k<n;k++){const p=$("st-"+k);if(p)SPY.observe(p);}
  mark(0);
}

// ---------- ホーム ----------
// モードの一覧は見出しでまとめて畳む（サブメニューの開閉）。初めは全部閉じ、今日の5分がいちばん目立つようにする
// 開け閉めはアプリを開いている間だけ覚える（記録 S には入れない）
const HOME_GROUPS=[{id:"g-base",name:"基礎",sub:"単語・コアイメージ"},{id:"g-part",name:"Part 別",sub:"Part 5・2・3・4・段取り"},
  {id:"g-look",name:"見る・聞く",sub:"コアの図鑑・耳の一覧・マイ音声"},{id:"g-tool",name:"道具",sub:"記録の書き出し・音のテスト"}];
const OPEN_GROUPS=new Set();
// lists：復習の数を数える問題の ID の配列（null なら数を出さない）
function group(i,lists,inner){
  const g=HOME_GROUPS[i], d=lists?lists.reduce((n,l)=>n+dueCount(l),0):0;
  return `<details class="grp" id="${g.id}"${OPEN_GROUPS.has(g.id)?" open":""}><summary><b>${esc(g.name)}</b><span>${esc(g.sub)}</span>${d?`<em>復習 ${d}</em>`:""}</summary>${inner}</details>`;
}
function groupBind(){
  HOME_GROUPS.forEach(g=>{const el=$(g.id);if(el)el.ontoggle=()=>{if(el.open)OPEN_GROUPS.add(g.id);else OPEN_GROUPS.delete(g.id);};});
}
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
  <button class="btn today" id="today">今日の5分<small>${earPlan()?`耳の基礎（約3分）＋${TODAY_MIX.withEar}問`:`${TODAY_MIX.n}問・約5分`}。選ばずにすぐ始まる</small></button>
  <div class="row">
    <button class="btn ghost small" id="lazy">今日は面倒（3問）</button>
    <button class="btn ghost small" id="mute" aria-pressed="${S.opt.mute?"true":"false"}">${S.opt.mute?"音：オフ（音が要る問題は出ません）":"音：オン"}</button>
  </div>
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
  ${mockDue(S.mock,today())?`<button class="btn ghost" id="m-mock">週1ミニ模試（10分）<small>${soundOn()?"耳・Part 2・Part 3・4・Part 5・段取り":"音オフ：Part 5・段取りだけ"}。Part 別の正答率を見る</small></button>`:""}
  <h2 class="grph">練習を選ぶ</h2>
  ${group(0,[VID,CID],`<div class="modes">
    <button class="mode" id="m-v"><b>単語</b><span>例文付き。思い出してから答えを見て、3段階で自己評価</span><em>${chip(VID)}</em></button>
    <button class="mode" id="m-c"><b>コアイメージ</b><span>前置詞 → 基本動詞の順に、図の「核の意味」から使い方を見分ける問題</span><em>${chip(CID)}</em></button>
  </div>`)}
  ${group(1,[P5ID,P2ID,P2HID,LID,R7ID],`<div class="modes">
    <button class="mode" id="m-5"><b>Part 5 スピード</b><span>10ジャンル×100問。1問20秒以内。平均 ${avg} 秒（直近30問）</span><em>${chip(P5ID)}</em></button>
    <button class="mode" id="m-2"><b>Part 2 応答</b><span>音声を聞いて、自然な応答を3択から選ぶ</span><em>${chip(P2ID)}</em></button>
    <button class="mode" id="m-2h"><b>Part 2 型当て</b><span>${S.opt.mute?"音オフのため使えません（上で音をオンに）":"問いかけの最初の数語だけを聞いて、型（疑問詞・依頼・平叙文…）を当てる"}</span><em>${chip(P2HID)}</em></button>
    <button class="mode" id="m-l"><b>Part 3・4 短いセット</b><span>${S.opt.mute?"音オフのため使えません（上で音をオンに）":"設問を先に読む → 0.8倍で聞く → 3問。答えたあとに本文・和訳・言い換え"}</span><em>${chip(LID)}</em></button>
    <button class="mode" id="m-r"><b>読む前の段取り</b><span>Part 7 の前に：設問先読み・2つの文書の照合・言い換え。1問10〜30秒</span><em>${chip(R7ID)}</em></button>
  </div>`)}
  ${group(2,null,`<div class="modes">
    <button class="mode" id="m-z"><b>コアの図鑑</b><span>コアイメージの問題と同じグループ・同じ語。語ごとに図・使い方・その使い方の問題文</span></button>
    <button class="mode" id="m-s"><b>耳の基礎の一覧</b><span>聞き分ける音の組（${SDAYS.length}日分）。組をタップすると女性・男性の声で聞ける</span></button>
    <button class="mode" id="m-my"><b>マイ音声</b><span>手元の音声ファイルを取り込んで聞く（0.8倍・A-B くり返し）。この端末の中だけに置き、どこにも送らない</span></button>
  </div>`)}
  ${group(3,null,`<div class="modes">
    <button class="btn ghost" id="m-b">記録の書き出し・読み込み</button>
    <div class="row"><button class="btn ghost small" id="snd-test">音のテスト</button><span class="note offline" id="offline">オフライン用の音声：確認中…</span></div>
  </div>`)}
  <p class="note">1回10問です。間違えた問題は10分後に、正解した問題は1→3→7→14→30日後に、もう一度出ます。記録はこの端末のブラウザの中だけに保存されます。${canSpeak?"":"<br>この環境では音声読み上げが使えません。"}</p>${navHtml("home")}`;
  setWidths(); groupBind(); navBind();
  $("today").onclick=()=>run("t"); $("lazy").onclick=()=>run("lazy"); $("m-s").onclick=()=>earList(); $("m-my").onclick=()=>myAudioScreen();
  $("mute").onclick=()=>{S.opt.mute=!S.opt.mute;save();home();};
  $("m-v").onclick=()=>run("v"); $("m-c").onclick=()=>coremenu(false); $("m-z").onclick=()=>coremenu(true);
  $("m-5").onclick=()=>p5menu(); $("m-2").onclick=()=>run("p2"); $("m-r").onclick=()=>run("r7"); $("m-l").onclick=()=>run("l"); $("m-2h").onclick=()=>run("p2h"); $("m-b").onclick=()=>backupScreen();
  $("snd-test").onclick=()=>playClip("test:tone",{text:"This is a sound test."});
  showOffline();
  if($("m-w"))$("m-w").onclick=()=>run("w");
  if($("m-mock"))$("m-mock").onclick=()=>run("mock");
}

// オフライン用の音声の保存状況。ネットにつながっていれば、足りない分を先に保存する
function showOffline(){
  const files=audioWanted();
  const put=r=>{const el=$("offline");if(el)el.textContent=`オフライン用の音声：保存済み ${r.have} / ${r.total}`;};
  (navigator.onLine?prefetchAudio(files):offlineStatus(files)).then(put,()=>{});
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
  <button class="btn ghost" id="p5x">上限時間セット（10問・200秒）<small class="sub2">1問ごとの時間は数えず、全体で200秒。時間が来たら残りは捨てる練習</small></button>
  <div class="panel">
    <div class="tag">ジャンルを選ぶ（右の数字は直近20問の正答率）</div>
    <div class="genres">${rows}</div>
  </div>
  <p class="note">どのジャンルも、復習の時期が来た問題 → まだ解いていない問題 の順に出ます。選択肢の並びは毎回変わります。</p>${navHtml("home")}`;
  setWidths(); navBind();
  $("quit").onclick=home;
  $("all").onclick=()=>run("p5"); $("p5x").onclick=()=>run("p5x");
  document.querySelectorAll(".genre").forEach(b=>b.onclick=()=>run("p5",P5GENRES[+b.dataset.g]));
}

// ---------- コアイメージのグループ選び ----------
// 学ぶ順番：前置詞 → 基本動詞（中学）→ 高校レベル → ビジネス。まだ無いグループは「これから」と出す
const CORE_PLAN=["前置詞","基本動詞（中学）","動詞（高校・共通テスト）","動詞（高校・地方国立）","動詞（高校・旧帝大）","ビジネスの動詞（TOEIC）"];
// 今日の5分で新しいコアの問題に出会う順（語の段）。前置詞を全部終えてからではなく、前置詞の段の間に動詞の段を挟む
// （ユーザーの決定。設計書 U-4）。語を足したら、どれかの段に入れる（テストが確かめる）
const CORE_STEPS=[
 ["at","on","in","by","until","for","during","since","within"],                     // 時間と場所の基本
 ["take","get","make","have","give","come","go","bring","put","keep","hold","run","save"], // 基本動詞（中学）
 ["to","from","toward","with","of","about","into","out","off","up","down"],         // 向き・つながり・句動詞の部品
 ["look","turn","set","pick"],                                                    // 基本動詞の続き（句動詞の土台）1
 ["over","under","above","below","through","throughout","across","along","around"], // 位置・通り道
 ["call","leave","do","work"],                                                    // 基本動詞の続き 2
 ["between","among","against","beyond","behind","before","after","back","away"],   // 残りの前置詞と部品
 ["fill","carry","pay","show"]                                                    // 基本動詞の続き 3
];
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
  <p class="note">${z?"図鑑の使い方の一つひとつに、コアイメージの問題が対応しています。問題で間違えたら、図鑑のその使い方を見直せます。":"問題は2種類です。「この文の語は、どの使い方？」（核の意味から使い方を見分ける）と、「空欄に入る語は？」（まぎらわしい語と区別する）。どの問題も、図鑑の使い方のどれか一つに対応しています。"}</p>${navHtml(z?"zukan":"home")}`;
  setWidths(); navBind();
  $("quit").onclick=home;
  document.querySelectorAll("button.genre").forEach(b=>b.onclick=()=>z?coregroup(b.dataset.g):run("c",b.dataset.g));
}

// ---------- セッション ----------
// afterEar：耳の基礎のあとに続けるとき（耳の基礎をもう一度出さない。今日の5分は問題数を減らす）
function run(mode,genre,afterEar){
  if((mode==="t"||mode==="lazy")&&!afterEar){const p=earPlan();if(p)return earStart(p,mode);}
  if(mode==="p5x")return show({mode,ids:pick(P5ID,P5_SET_N),i:0,ok:0,miss:[],set:{end:Date.now()+P5_SET_SEC*1000}});
  if(mode==="l"){
    if(S.opt.mute){toast("音オフのため Part 3・4 は使えません。ホームで音をオンにしてください");return home();}
    // まだ解いていないセットを順に。全部解いたら、復習の時期がいちばん早いセット
    const sets=[...new Set(LID.map(setOf))];
    const k=sets.find(k=>LID.filter(x=>setOf(x)===k).every(x=>!S.srs[x]))||sets.slice().sort((a,b)=>Math.min(...setIds(a+":0").map(x=>S.srs[x]?S.srs[x].d:0))-Math.min(...setIds(b+":0").map(x=>S.srs[x]?S.srs[x].d:0)))[0];
    return show({mode,ids:setIds(k+":0"),i:0,ok:0,miss:[]});
  }
  if(mode==="mock"){
    // 耳の基礎は確認済みの日の問題だけ。Part 3・4 は1セット（3問続き）
    const sets=[...new Set(LID.map(setOf))];
    const pools={s:shuffle(SID.filter(id=>SQMAP[id].day.ok===1)),p2:shuffle(P2ID),l:sets.length?setIds(sets[Math.floor(Math.random()*sets.length)]+":0"):[],
      p5:shuffle(P5ID),r7:shuffle(R7ID)};
    const ids=mockPlan(pools,MOCK_MIX,!soundOn());
    if(!ids.length)return home();
    return show({mode,ids,i:0,ok:0,miss:[],answers:[]});
  }
  if(mode==="p2h"&&S.opt.mute){toast("音オフのため型当ては使えません。ホームで音をオンにしてください");return home();}
  let src={v:VID,p5:P5ID,p2:P2ID,c:CID,r7:R7ID,p2h:P2HID}[mode];
  if(mode==="p5"&&genre)src=P5ID.filter(id=>P5MAP[id].t===genre);
  if(mode==="c"&&genre)src=genre.startsWith("語:")?CID.filter(id=>CQMAP[id].w===genre.slice(2)):CID.filter(id=>CQMAP[id].g===genre);
  const ids=mode==="t"?todayIds(false,afterEar?TODAY_MIX.withEar:TODAY_MIX.n):mode==="t2"?todayIds(false,TODAY_MIX.more):mode==="lazy"?todayIds(true)
    :mode==="w"?pick(weakIds(),10):pick(src,10);
  if(!ids.length)return home();
  show({mode,genre,ids,i:0,ok:0,miss:[]});
}
// 今のセッション（テストと画面の組み立てで使う）
let cur=null;
function header(sess,id){
  const sub=MIXED[sess.mode]?" · "+LABEL[kind(id)]:(sess.genre?" · "+esc(sess.genre):"");
  return `<div class="top"><span class="tag">${MODE_NAME[sess.mode]}${sub} · ${sess.i+1} / ${sess.ids.length}</span><button class="btn ghost small" id="quit">やめる</button></div>`;
}
function show(sess){
  stopAll(); cur=sess;
  if(sess.i>=sess.ids.length)return summary(sess);
  const id=sess.ids[sess.i], k=kind(id);
  if(k==="v")vocabQ(sess,id); else if(k==="p5")p5Q(sess,id); else if(k==="p2")p2Q(sess,id); else if(k==="s")sQ(sess,id); else if(k==="r7")r7Q(sess,id); else if(k==="l")l34Q(sess,id); else if(k==="p2h")p2hQ(sess,id); else coreQ(sess,id);
  $("quit").onclick=home;
  window.scrollTo(0,0);
}
const next=sess=>{sess.i++;show(sess)};
// 選択問題の答え合わせのあと：記録して、結果と「次へ」を出す
function finish(sess,id,ok,missText,html){
  grade(id,ok?2:0); sess.graded=(sess.graded||0)+1; if(ok)sess.ok++; else sess.miss.push(missText);
  if(sess.answers)sess.answers.push({id,ok:ok?1:0});
  const box=$("after");
  box.innerHTML=html+`<button class="btn" id="next">${sess.i+1<sess.ids.length?"次へ":"結果を見る"}</button>`;
  const nx=$("next"); nx.focus({preventScroll:true}); nx.onclick=()=>next(sess);
}
function markChoices(sel,correct){
  document.querySelectorAll(".ch").forEach((b,k)=>{b.disabled=true;
    if(k===correct)b.classList.add("ok"); else if(k===sel)b.classList.add("ng"); else b.classList.add("dim");});
  const sk=$("skip"); if(sk)sk.remove();
}
const speakBtn=(id,label)=>soundOn()?`<button class="btn ghost small sp" id="${id}"><span class="ico">${ICON_PLAY}</span> ${label}</button>`:"";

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

// Part 5：段階タイマー（判定は js/p5.js）。初めての問題は時間を数えない。2回目からは1問20秒
// 上限時間セット（sess.set）では、1問ごとの20秒は使わず、全体の残り秒を出す
let P5CUR=null; // 今の問題（テストで使う）
const setLeft=sess=>Math.max(0,Math.ceil((sess.set.end-Date.now())/1000));
function p5Q(sess,id){
  const src=P5MAP[id];
  // データでは先頭が正解。毎回並べ替えて、正解の位置を覚えてしまわないようにする
  const order=shuffle([0,1,2,3]);
  const p={q:src.q,t:src.t,e:src.e,c:order.map(k=>src.c[k]),a:order.indexOf(0)};
  const first=!S.srs[id], set=!!sess.set, timed=!first&&!set;
  const sent=esc(p.q).replace("___",'<span class="blank"></span>');
  const clock=set?`残り ${setLeft(sess)} 秒`:"0秒（初めての問題：時間は数えません）";
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    ${timed?`<div class="timer" id="tm"><i></i></div>`:`<div class="elapsed" id="elapsed">${clock}</div>`}
    <div class="q en">${sent}</div>
    <div class="choices">${p.c.map((o,k)=>`<button class="ch en" data-k="${k}"><span class="k">(${"ABCD"[k]})</span><span>${esc(o)}</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  const t0=Date.now();
  let finished=false;
  const done=(sel,timeout)=>{
    if(finished)return; finished=true; if(!set)stopTimer();
    const sec=Math.round((Date.now()-t0)/100)/10;
    const ok=p5Ok({sel,a:p.a,sec,timeout,first:first||set});
    const ans=`(${"ABCD"[p.a]}) ${p.c[p.a]}`;
    if(sel>=0){S.p5t.push(Math.min(sec,60)); if(S.p5t.length>200)S.p5t=S.p5t.slice(-200);}
    markChoices(sel,p.a);
    const head=ok?(first&&!set?`正解 · ${sec}秒（初めての問題なので時間は数えません）`:`正解 · ${sec}秒`)
      :timeout?`時間切れ（${P5_LIMIT}秒）`:sel<0?"わからない":sel===p.a?`正解だけど ${sec}秒（${P5_LIMIT}秒超え）`:`不正解 · ${sec}秒`;
    finish(sess,id,ok,`<b>${esc(ans)}</b>　${esc(p.t)}：${esc(p.e)}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${head}</div>
       <div><span class="tag">${esc(p.t)}</span></div><div>正解は <b class="en">${esc(ans)}</b>。${esc(p.e)}</div>${p5Extra(id)}</div>`);
    p5Bind();
  };
  P5CUR={a:p.a,done};
  if(timed){
    const tm=$("tm"), bar=tm.firstElementChild;
    timerId=setInterval(()=>{const r=Math.max(0,1-(Date.now()-t0)/(P5_LIMIT*1000));bar.style.width=(r*100)+"%";if(r<0.25)tm.classList.add("late");if(r<=0)done(-1,true);},100);
  }else if(set){
    timerId=setInterval(()=>{const el=$("elapsed"),l=setLeft(sess);if(el)el.textContent=`残り ${l} 秒`;if(l<=0)endSet(sess);},250);
  }else{
    timerId=setInterval(()=>{const el=$("elapsed");if(!finished&&el)el.textContent=`${Math.floor((Date.now()-t0)/1000)}秒（初めての問題：時間は数えません）`;},500);
  }
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k,false));
  $("skip").onclick=()=>done(-1,false);
}
// Part 3・4：設問を先に見る →「音声を流す」（0.8倍・話し手ごとの声）→ 3問に答える →
// 答えたあとだけ、本文・和訳・根拠の行・言い換え →「1.0倍で聞き直す」→ 行を選んでチップを並べて書き取る（記録しない）
let L34CUR=null;
const l34Items=(L,rate)=>l34Clips(L.t,L.si,L.set,rate).map(c=>({key:c.key,text:c.text,voice:c.voice,rate:c.rate}));
// 話し手を言い分けられる声が端末にあるか（MP3 がそろっていれば問わない）
function l34VoiceShort(L){
  const clips=l34Clips(L.t,L.si,L.set,1);
  if(clips.every(c=>typeof AUDIO==="object"&&AUDIO[c.key]))return false;
  if(!canSpeak)return false;
  const vs=speechSynthesis.getVoices?speechSynthesis.getVoices():[];
  const speakers=[...new Set(L.set.lines.map(l=>l[0]))];
  const names=speakers.map(sp=>{const v=speechVoice(vs,L.set.sp[sp]);return v?v.name:"";});
  return new Set(names).size<speakers.length;
}
function l34Q(sess,id){
  const L=L34MAP[id];
  const ids=[]; for(let i=sess.i;i<sess.ids.length&&kind(sess.ids[i])==="l"&&setOf(sess.ids[i])===setOf(id);i++)ids.push(sess.ids[i]);
  L34CUR={sess,ids,L,set:L.set,qs:ids.map(x=>L34MAP[x]),order:ids.map(()=>shuffle([0,1,2,3])),answers:ids.map(()=>-1),played:false,graded:false,dict:null,chips:null};
  l34View();
}
function l34Head(){
  const C=L34CUR, s=C.sess;
  return `<div class="top"><span class="tag">${MODE_NAME[s.mode]}${MIXED[s.mode]?" · Part 3・4":""} · ${s.i+1}〜${s.i+C.ids.length} / ${s.ids.length}</span><button class="btn ghost small" id="quit">やめる</button></div>`;
}
function l34View(){
  const C=L34CUR, L=C.L, part=L.t==="会話"?"Part 3（会話）":"Part 4（説明文）";
  const qsHtml=C.qs.map((x,qi)=>`<div class="l34q"><div class="en"><b>${qi+1}.</b> ${esc(x.q.q)}</div>${C.played?`<div class="choices">${C.order[qi].map((o,k)=>`<button class="ch en${C.answers[qi]===o?" sel":""}" id="q${qi}c${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(x.q.c[o])}</span></button>`).join("")}</div>`:""}</div>`).join("");
  app.innerHTML=l34Head()+`
  <div class="panel">
    <div class="tag">${esc(part)}</div>
    <p class="note plain">${C.played?"聞きながら、または聞いたあとで3問に答える":"設問を先に読んでから、音声を流す（0.8倍）"}</p>
    ${l34VoiceShort(L)?`<p class="note plain warnnote">この端末には英語の声が少ないため、話し手の声が同じになることがあります。</p>`:""}
    <button class="big-play" id="l-play">${ICON_PLAY}<span>${C.played?"もう一度流す（0.8倍）":"音声を流す（0.8倍）"}</span></button>
    ${qsHtml}
  </div>`;
  $("quit").onclick=home;
  $("l-play").onclick=()=>{const first=!C.played;C.played=true;if(first)l34View();return playSeq(l34Items(L,0.8));};
  if(C.played)C.qs.forEach((x,qi)=>C.order[qi].forEach((o,k)=>{$(`q${qi}c${k}`).onclick=()=>{C.answers[qi]=o;if(C.answers.every(a=>a>=0))l34Reveal();else l34View();};}));
}
// 3問に答えたら：記録して、本文・和訳・根拠・言い換えを出す
function l34Reveal(){
  const C=L34CUR, s=C.sess;
  if(!C.graded){
    C.graded=true;
    C.ids.forEach((id,qi)=>{const ok=C.answers[qi]===0;grade(id,ok?2:0);s.graded=(s.graded||0)+1;if(s.answers)s.answers.push({id,ok:ok?1:0});if(ok)s.ok++;else s.miss.push(`<b>${esc(C.qs[qi].q.q)}</b> → ${esc(C.qs[qi].q.c[0])}`);});
  }
  l34Result();
}
function l34Result(){
  stopTimer();
  const C=L34CUR, L=C.L, set=C.set, spots=new Set(C.qs.map(x=>x.q.spot));
  const res=C.qs.map((x,qi)=>{const ok=C.answers[qi]===0;
    return `<div class="result ${ok?"ok":"ng"}"><div class="h">${qi+1}. ${ok?"正解":"不正解"}（正解：<span class="en">${esc(x.q.c[0])}</span>）</div>
      <div><span class="tag">${esc(x.q.g)}</span></div><div>${esc(x.q.e)}</div>
      <div class="para"><b>言い換え</b>：${esc(x.q.para)}</div><div class="note plain">根拠：本文の ${x.q.spot+1} 行目</div></div>`;}).join("");
  const lines=set.lines.map((l,i)=>`<div class="line${spots.has(i)?" spot":""}"><div class="en"><b>${esc(l[0])}</b>：${esc(l[1])}</div><small>${esc(set.ja[i])}</small>
    <button class="btn ghost small" id="dict${i}">並べて書き取る</button></div>`).join("");
  let dict="";
  if(C.dict!==null){
    const line=set.lines[C.dict][1], done=C.picked.length===C.chips.length, ok=done&&chipsOk(C.picked.map(i=>C.chips[i]),line);
    dict=`<div class="card dict"><div class="tag">${C.dict+1} 行目を並べる（記録はしません）</div>
      <div class="picked en">${C.picked.map(i=>esc(C.chips[i])).join(" ")||"（下の語を順に押す）"}</div>
      <div class="chips">${C.chips.map((w,i)=>C.picked.includes(i)?"":`<button class="chipbtn en" id="cp${i}">${esc(w)}</button>`).join("")}</div>
      ${done?(ok?`<p class="plain okmsg">正しい順です。</p>`:`<p class="plain ngmsg">順番が違います。正しくは：<span class="en">${esc(line)}</span></p>`):""}
      <div class="row"><button class="btn ghost small" id="dict-play">この行を聞く</button><button class="btn ghost small" id="dict-reset">やり直す</button></div></div>`;
  }
  const s=C.sess, last=s.i+C.ids.length>=s.ids.length;
  app.innerHTML=l34Head()+`
  <div class="panel">
    ${res}
    <button class="btn ghost" id="l-again">1.0倍で聞き直す</button>
    ${dict}
    <div class="tag">本文と和訳（色のついた行が根拠）</div>
    <div class="lines">${lines}</div>
    <button class="btn" id="l-next">${last?"結果を見る":"次へ"}</button>
  </div>`;
  $("quit").onclick=home;
  $("l-again").onclick=()=>playSeq(l34Items(L,1));
  set.lines.forEach((l,i)=>{$("dict"+i).onclick=()=>{C.dict=i;C.chips=chipsFor(l[1],Math.random);C.picked=[];l34Result();};});
  if(C.dict!==null){
    C.chips.forEach((w,i)=>{const b=$("cp"+i);if(b)b.onclick=()=>{C.picked.push(i);l34Result();};});
    $("dict-reset").onclick=()=>{C.picked=[];l34Result();};
    $("dict-play").onclick=()=>{const it=l34Items(L,1)[C.dict];playClip(it.key,it);};
  }
  $("l-next").onclick=()=>{s.i+=C.ids.length;L34CUR=null;show(s);};
}
// 先読み：まだ解いていない次の3セットの音声（ファイルがあるもの）
wantedHooks.push(A=>{
  const sets=[...new Set(LID.map(setOf))].filter(k=>LID.filter(x=>setOf(x)===k).every(x=>!S.srs[x])).slice(0,3);
  return sets.flatMap(k=>{const L=L34MAP[k+":0"];return l34Clips(L.t,L.si,L.set,1).map(c=>A[c.key]).filter(Boolean);});
});
// tools/audio-list.mjs が使う：作るべき音声（耳の基礎以外）
function audioClips(){
  const out=[];
  [...new Set(LID.map(setOf))].forEach(k=>{const L=L34MAP[k+":0"];l34Clips(L.t,L.si,L.set,1).forEach(c=>out.push({dir:"l",key:c.key,text:c.text,voice:c.voice,speed:"n"}));});
  // Part 2：足した分（p2:30〜）だけ。問いは男性・応答は女性
  P2.forEach((p,n)=>{if(n<30)return;out.push({dir:"p2",key:`p2:${n}:q`,text:p.q,voice:"m"});out.push({dir:"p2",key:`p2:${n}:c`,text:"A. "+p.c[0]+" B. "+p.c[1]+" C. "+p.c[2],voice:"f"});});
  P2HEAD.forEach((h,n)=>out.push({dir:"p2h",key:`p2h:${n}:f`,text:h[0],voice:"f"}));
  return out;
}

// 読む前の段取りドリル：先読み・照合・言い換え。375px でスクロールせずに1問が見える長さ（data.test で確かめる）
const R7ASK={"先読み":"この設問を見たら、何を・どこで探す？","照合":"2つの文書を合わせて答える","言い換え":"文書のこの文と同じ意味は？"};
let R7CUR=null;
function r7Q(sess,id){
  const src=R7MAP[id];
  const order=shuffle(src.c.map((_,k)=>k));
  const c=order.map(k=>src.c[k]), a=order.indexOf(0);
  const docs=(src.docs||[]).map(d=>`<div class="doc"><div class="tag">${esc(d[0])}</div>${d.slice(1).map(l=>`<div class="en">${esc(l)}</div>`).join("")}</div>`).join("");
  const enChoices=src.t!=="先読み";
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <div class="note plain">${esc(R7ASK[src.t])}</div>
    ${docs?`<div class="docs">${docs}</div>`:""}
    <div class="q en r7q">${esc(src.q)}</div>
    <div class="choices">${c.map((o,k)=>`<button class="ch${enChoices?" en":""}" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o)}</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  let finished=false;
  const done=sel=>{
    if(finished)return; finished=true;
    const ok=sel===a; markChoices(sel,a);
    const spot=src.spot?`<div class="spot"><div class="tag">根拠の場所</div><ul class="plainlist">${src.spot.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></div>`:"";
    finish(sess,id,ok,`<b>${esc(src.q)}</b> → ${esc(src.c[0])}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない":"不正解"}</div>
       <div><span class="tag">${esc(src.t)}</span></div><div>正解は <b>${esc(src.c[0])}</b>。${esc(src.e)}</div>${spot}<div class="note plain">和訳：${esc(src.j)}</div></div>`);
  };
  R7CUR={a,done};
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k));
  $("skip").onclick=()=>done(-1);
}

// Part 5 の結果の下に足すもの：和訳（あるジャンルだけ）と、決まりカード（p5/rules.js。押すと開く・もう一度押すと閉じる）
function p5Extra(id){
  const p=P5MAP[id], r=P5RULES[p.t];
  const ja=p.j?`<div class="note plain">和訳：${esc(p.j)}</div>`:"";
  if(!r)return ja;
  return ja+`<button class="btn ghost small" id="rule" aria-expanded="false">決まりを見る（${esc(p.t)}）</button>
    <div class="card rulecard" id="rulecard" hidden>
      <div class="corecore">${esc(r.core)}</div>
      <ul class="plainlist">${r.points.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
      ${r.ex.map(e=>`<div><span class="en">${esc(e[0])}</span><br><small>${esc(e[1])}</small></div>`).join("")}
    </div>`;
}
function p5Bind(){
  const b=$("rule"), c=$("rulecard"); if(!b||!c)return;
  c.hidden=true;
  b.onclick=()=>{const card=$("rulecard");card.hidden=!card.hidden;b.setAttribute("aria-expanded",String(!card.hidden));};
}
// 上限時間セット：時間が来たら、まだ答えていない問題は「捨てた」として記録しない（grade を呼ばない）
function endSet(sess){
  stopAll();
  sess.dropped=sess.ids.length-(sess.graded||0);
  summary(sess);
}

// Part 2：音声を聞いて3択。音はキーで頼む（問い＝男性 p2:番号:q、応答＝女性 p2:番号:c）。MP3 が無ければ読み上げで、声を変える
let P2CUR=null;
function p2Q(sess,id){
  const n=num(id), p=P2[n];
  const play=()=>playSeq([{key:`p2:${n}:q`,text:p.q,voice:"m",speechRate:0.95},{key:`p2:${n}:c`,text:"A. "+p.c[0]+" B. "+p.c[1]+" C. "+p.c[2],voice:"f",speechRate:0.95}]);
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <button class="big-play" id="play">${ICON_PLAY}<span>${soundOn()?"音声を再生":canSpeak?"音オフなので文字で表示":"音声が使えないので文字で表示"}</span></button>
    <div id="script" class="transcript"${soundOn()?" hidden":""}><div><b>Q.</b> ${esc(p.q)}</div>${p.c.map((c,k)=>`<div>(${"ABC"[k]}) ${esc(c)}</div>`).join("")}</div>
    <div class="choices">${p.c.map((_,k)=>`<button class="ch en center" data-k="${k}"><span class="k">(${"ABC"[k]})</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  $("play").onclick=play;
  let finished=false;
  const done=sel=>{
    if(finished)return; finished=true;
    const ok=sel===p.a; markChoices(sel,p.a);
    $("script").hidden=false;
    $("play").querySelector("span").textContent="もう一度聞く";
    finish(sess,id,ok,`<b>${esc(p.q)}</b> → ${esc(p.c[p.a])}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない":"不正解"}（正解は ${"ABC"[p.a]}）</div>
       <div><span class="tag">${esc(p.g)}</span></div><div>${esc(p.e)}</div>${p.j?`<div class="note plain">和訳：${esc(p.j)}</div>`:""}</div>`);
  };
  P2CUR={done};
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k));
  $("skip").onclick=()=>done(-1);
}
// Part 2 型当て：問いかけの最初の数語だけを聞いて、型を当てる（キー p2h:番号:f）
function p2hQ(sess,id){
  const n=num(id), h=P2HEAD[n];
  const play=()=>playClip(`p2h:${n}:f`,{text:h[0],voice:"f",speechRate:0.9});
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <div class="note plain">最初の数語だけを聞いて、問いかけの型を当てる</div>
    <button class="big-play" id="play">${ICON_PLAY}<span>もう一度聞く</span></button>
    <div class="types">${P2TYPES.map((t,k)=>`<button class="ch center" id="t${k}" data-k="${k}"><span>${esc(t)}</span></button>`).join("")}</div>
    <div id="after" class="after"></div>
  </div>`;
  $("play").onclick=play;
  let finished=false;
  const a=P2TYPES.indexOf(h[1]);
  P2TYPES.forEach((t,k)=>{$("t"+k).onclick=()=>{
    if(finished)return; finished=true;
    const ok=k===a; markChoices(k,a);
    finish(sess,id,ok,`<b>${esc(h[0])}…</b> → ${esc(h[1])}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":"不正解"}（${esc(h[1])}）</div><div class="en">${esc(h[0])} …</div><div>${esc(P2TIP[h[1]]||"")}</div></div>`);
  };});
  play();
}
// 型ごとの、最初の数語の見分け方
const P2TIP={"疑問詞":"Where・When・Who・How・Why などで始まる。Yes/No では答えられない",
 "Yes/No疑問":"Do・Is・Have・Are などで始まる。Yes/No のほか、間接的な答えも多い",
 "依頼・提案":"Could you・Would you mind・Why don't we・Let's など。Why で始まっても提案のことがある",
 "平叙文":"主語と動詞で始まる、ふつうの文。困りごとや知らせへの応じ方を選ぶ",
 "選択疑問":"途中に or がある。どちらか・どちらでも・どちらでもない、で答える",
 "否定・付加疑問":"Didn't・Isn't・Haven't で始まる、または最後に isn't it? などが付く"};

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
  // 例文の下に和訳を小さく出す（j がある問題だけ）
  const exs=k=>{const l=qs.filter(id=>useOf(CQMAP[id])===k);return l.length?`<ul class="exs">${l.map(id=>`<li>${mark(id)}<span><span class="en">${exampleHtml(CQMAP[id])}</span>${CQMAP[id].j?`<small class="ja">${esc(CQMAP[id].j)}</small>`:""}</span></li>`).join("")}</ul>`:""};
  // その使い方の問題がすべて○（正解して復習待ち）なら ✓
  const allOk=k=>{const l=qs.filter(id=>useOf(CQMAP[id])===k);return l.length>0&&l.every(id=>S.srs[id]&&S.srs[id].b>0)};
  const row=(u,k)=>{const ck=ex&&allOk(k), cl=[k===hi?"hi":"",ck?"usedone":""].filter(Boolean).join(" ");
    return `<li${cl?` class="${cl}"`:""}><b class="en">${ck?'<i class="ck" aria-label="この使い方の問題はすべて正解">✓</i>':""}${esc(u[0])}</b><span>${esc(u[1])}</span><small>→ ${esc(u[2])}</small>${ex?exs(k):""}</li>`};
  return `<div class="card">
    <div class="corehead"><b class="en big">${esc(w)}</b><span class="corecore">${esc(c.core)}</span></div>
    ${diagram(DG[w])}
    <ul class="uses">${c.uses.map(row).join("")}</ul>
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
let CCUR=null; // 今のコアの問題（テストで使う）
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
    // 上から：正解 → 手がかり（e）→ 和訳（j）→ まぎらわしい語との違い（このあとに図鑑のカード）
    const msg=(blank
      ?`正解は <b class="en">${esc(ans)}</b>。この ${esc(q.w)} は「${esc(c.uses[q.u][1])}」。コアの「${esc(c.core)}」から：${esc(c.uses[q.u][2])}。`
      :`正解は「${esc(c.uses[q.a][1])}」。この ${esc(q.w)} は、コアの「${esc(c.core)}」から：${esc(c.uses[q.a][2])}。`)
      +(q.e?`<p class="clue"><b>手がかり</b> ${esc(q.e)}</p>`:"")
      +(q.j?`<p class="ja"><b>和訳：</b>${esc(q.j)}</p>`:"")
      +(blank&&sel>=0&&!ok?vsNote(opts[sel],ans):"");
    finish(sess,id,ok,`<b>${esc(q.w)}</b>（${esc(c.core)}）　${esc(full)}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない":"不正解"}</div><div>${msg}</div></div>
       ${coreCard(q.w,useOf(q))}<p class="note plain">図鑑の ${esc(q.w)} の「${esc(c.uses[useOf(q)][1])}」に、この問題が載っています。</p>`);
  };
  CCUR={a:correct,opts,done};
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
  <p class="note">語の横の数字は、コアイメージの問題の直近の正答率です（8割未満は赤）。このグループは全${ids.length}問です。</p>${navHtml("zukan")}`;
  navBind();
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
  <div class="row2">${i>0?`<button class="btn ghost small" id="prev">← ${esc(words[i-1])}</button>`:""}${i<words.length-1?`<button class="btn ghost small" id="nextw">${esc(words[i+1])} →</button>`:""}</div>${totopHtml()}${navHtml("zukan")}`;
  navBind(); totopBind();
  $("back").onclick=()=>coregroup(g);
  if($("sp"))$("sp").onclick=()=>say(CORE[w].uses.map(u=>u[0]),0.9);
  $("drill").onclick=()=>run("c","語:"+w);
  if($("prev"))$("prev").onclick=()=>coreword(words[i-1]);
  if($("nextw"))$("nextw").onclick=()=>coreword(words[i+1]);
  window.scrollTo(0,0);
}

// ---------- 耳の基礎（進み方の決まりは js/ear.js、データは sound/*.js） ----------
// 聞く → まねる（任意）→ 聞き分け10問 → 単語3つ。今日は面倒の日は、聞く → まねる だけ
const EAR_STAGE={A:"子音の対比",B:"音声変化（前半）",C:"母音の対比",D:"音声変化（後半）"};
let EAR=null; // 今の耳の基礎の流れ
function earPlan(){return soundOn()?earToday(S.ear,SDAYS,S.hist,today()):null}
// 音のキーで頼む（MP3 があれば MP3、無ければ読み上げ。ゆっくり版は読み上げの速さだけ落とす）
const earItem=(text,voice,speed)=>({key:earClipKey(text,voice,speed||"n"),text,voice,speechRate:EAR_RATE[speed||"n"]});
const earSay=list=>playSeq(list.map(x=>earItem(...x)));
// 組の2語を、女性 → 男性の声で
const pairSeq=(p,speed)=>[[p[0],"f",speed],[p[1],"f",speed],[p[0],"m",speed],[p[1],"m",speed]];
function earHead(stage){
  return `<div class="top"><span class="tag">耳の基礎 · ${esc(EAR.day.g)} · ${esc(stage)}</span><button class="btn ghost small" id="quit">やめる</button></div>`;
}
function earBind(){$("quit").onclick=()=>{EAR=null;home();};window.scrollTo(0,0);}
function earStart(plan,mode){
  EAR={plan,mode,day:plan.day,round:plan.mode==="review"?2:1,qs:shuffle(earQuestions(plan.day)),i:0,ok:0,miss:[],last:""};
  earListen();
}
function earListen(){
  stopAll();
  const d=EAR.day;
  app.innerHTML=earHead("聞く")+`
  <div class="panel">
    <div class="tag">${esc(EAR_STAGE[d.st]||"")}${EAR.round===2?"・2周目（声を入れ替え）":""}</div>
    <p class="tip">${esc(d.tip)}</p>
    <button class="big-play" id="e-play">${ICON_PLAY}<span>2つを続けて聞く（女性 → 男性）</span></button>
    ${d.link?`<div class="speeds"><button class="btn ghost small" id="e-s">ゆっくり</button><button class="btn ghost small" id="e-m">少し速く</button><button class="btn ghost small" id="e-n">自然</button></div>`:""}
    <div class="pairs">${d.pairs.map((p,k)=>`<button class="chipbtn en" id="lp${k}">${esc(p[0])} ／ ${esc(p[1])}</button>`).join("")}</div>
    <button class="btn" id="e-next">次へ（まねる）</button>
  </div>`;
  earBind();
  const p0=d.pairs[0];
  $("e-play").onclick=()=>earSay(pairSeq(p0,"n"));
  if(d.link)["s","m","n"].forEach(s=>{$("e-"+s).onclick=()=>earSay([[p0[0],"f",s],[p0[1],"f",s]]);});
  d.pairs.forEach((p,k)=>{$("lp"+k).onclick=()=>earSay(pairSeq(p,"n"));});
  $("e-next").onclick=earMimic;
  earSay(pairSeq(p0,d.link?"s":"n"));
}
// まねる：任意。15秒で自動で次へ。音オフのときは出さない
function earMimic(){
  stopAll();
  if(S.opt.mute)return earAfterMimic();
  const p0=EAR.day.pairs[0];
  app.innerHTML=earHead("まねる")+`
  <div class="panel">
    <p class="plain">小さく声に出して、まねてみる（任意）。声を出せないときは、とばしてかまいません。15秒で次へ進みます。</p>
    <div class="q en center">${esc(p0[0])} ／ ${esc(p0[1])}</div>
    <button class="btn ghost" id="e-again">もう一度聞く</button>
    <button class="btn" id="e-skip">とばす</button>
  </div>`;
  earBind();
  $("e-again").onclick=()=>earSay(pairSeq(p0,"n"));
  $("e-skip").onclick=earAfterMimic;
  earTimer=setTimeout(earAfterMimic,15000);
  earSay([[p0[0],"f","n"],[p0[1],"f","n"]]);
}
function earAfterMimic(){
  if(earTimer){clearTimeout(earTimer);earTimer=null;}
  if(!EAR)return;
  // 今日は面倒：耳の基礎はここまで（終わりにはしない）→ 易しい復習3問
  if(EAR.mode==="lazy"){EAR=null;return run("lazy",undefined,true);}
  earQuiz();
}
// 聞き分け10問：1つを聞いて、2つの大きなボタンから選ぶ。答えたらすぐ次へ
function earQuiz(){
  stopAll();
  if(EAR.i>=EAR.qs.length)return earQuizEnd();
  const q=EAR.qs[EAR.i], n=SQMAP[q.id].n, v=earVoice(n,EAR.round);
  app.innerHTML=earHead(`聞き分け ${EAR.i+1} / ${EAR.qs.length}`)+`
  <div class="panel">
    <p class="note plain" id="e-last">${esc(EAR.last||"聞こえたほうを選ぶ")}</p>
    <button class="big-play" id="e-play">${ICON_PLAY}<span>もう一度聞く</span></button>
    <div class="pick2">${q.choices.map((c,k)=>`<button class="ch en big2" id="e${k}">${esc(c)}</button>`).join("")}</div>
  </div>`;
  earBind();
  const say1=()=>earSay([[q.target,v,"n"]]);
  $("e-play").onclick=say1;
  q.choices.forEach((c,k)=>{$("e"+k).onclick=()=>{
    const ok=c===q.target;
    grade(q.id,ok?2:0);
    if(ok)EAR.ok++; else if(!EAR.miss.includes(n>>1))EAR.miss.push(n>>1);
    EAR.last=ok?`前の問題：正解（${q.target}）`:`前の問題：不正解（聞こえたのは ${q.target}）`;
    EAR.i++; earQuiz();
  };});
  say1();
}
function earQuizEnd(){
  stopAll();
  const d=EAR.day;
  app.innerHTML=earHead("聞き分けの結果")+`
  <div class="panel">
    <div class="stat"><div class="n">${EAR.ok} / ${EAR.qs.length}</div><div class="l">聞き分けの正解数</div></div>
    ${EAR.miss.length?`<div class="tag">間違えた組を並べて聞き直す</div><div class="pairs">${EAR.miss.map(k=>`<button class="chipbtn en" id="mp${k}">${esc(d.pairs[k][0])} ／ ${esc(d.pairs[k][1])}</button>`).join("")}</div>`:`<p class="plain">全問正解です。</p>`}
    <button class="btn" id="e-next">次へ（単語3つ）</button>
  </div>`;
  earBind();
  EAR.miss.forEach(k=>{$("mp"+k).onclick=()=>earSay(pairSeq(d.pairs[k],"n"));});
  $("e-next").onclick=earWords;
}
function earWords(){
  stopAll();
  const d=EAR.day;
  app.innerHTML=earHead("単語3つ")+`
  <div class="panel">
    <div class="tag">この音を含む、TOEIC によく出る語</div>
    <ul class="list">${d.words.map((w,k)=>`<li class="wrow"><button class="btn ghost small" id="w${k}"><span class="ico">${ICON_PLAY}</span></button><b class="en">${esc(w[0])}</b><span>${esc(w[1])}</span></li>`).join("")}</ul>
    <button class="btn" id="e-done">${EAR.mode==="t"?`耳の基礎を終える（続けて${TODAY_MIX.withEar}問）`:"耳の基礎を終える"}</button>
  </div>`;
  earBind();
  d.words.forEach((w,k)=>{$("w"+k).onclick=()=>earSay([[w[0],"f","n"]]);});
  $("e-done").onclick=()=>{
    S.ear=earFinish(S.ear,today(),EAR.plan.mode); save();
    const mode=EAR.mode; EAR=null;
    run(mode,undefined,true);
  };
}
// 今日の5分の中の1問（確認済みの日の、復習の時期が来た聞き分け）
function sQ(sess,id){
  const q=SQMAP[id], v=earVoice(q.n,S.ear.round);
  app.innerHTML=header(sess,id)+`
  <div class="panel">
    <div class="note plain">聞き分け（${esc(q.day.g)}）：聞こえたほうを選ぶ</div>
    <button class="big-play" id="play">${ICON_PLAY}<span>もう一度聞く</span></button>
    <div class="choices">${q.choices.map((c,k)=>`<button class="ch en center" data-k="${k}"><span>${esc(c)}</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  const say1=()=>earSay([[q.target,v,"n"]]);
  $("play").onclick=say1;
  const a=q.choices.indexOf(q.target);
  const done=sel=>{
    const ok=sel===a; markChoices(sel,a);
    finish(sess,id,ok,`<b>${esc(q.choices[0])} ／ ${esc(q.choices[1])}</b>　耳・${esc(q.day.g)}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない":"不正解"}（聞こえたのは ${esc(q.target)}）</div><div>${esc(q.day.tip)}</div></div>`);
  };
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k));
  $("skip").onclick=()=>done(-1);
  say1();
}
// 一覧：全部の日（未確認の日も）。組をタップすると女性・男性の声で
function earList(){
  stopAll();
  let di=-1;
  const bar=`<nav class="stagebar" aria-label="段階へ移動">${SBANK.map((st,si)=>`<button class="chipbtn stj" id="sj-${si}"><b class="en">${esc(st.st)}</b><small>${esc(st.name)}</small></button>`).join("")}</nav>`;
  const groups=SBANK.map((st,si)=>`<div class="panel stage" id="st-${si}"><div class="tag">${esc(st.st)}　${esc(st.name)}</div>${st.days.map(d=>{di++;const i=di;
    return `<div class="eday"><div class="ehead"><b>${i+1}. ${esc(d.g)}</b>${d.ok?"":'<span class="unconf">未確認</span>'}${d.link?'<span class="tag">音のつながり</span>':""}</div>
    <p class="note plain">${esc(d.tip)}</p>
    <div class="pairs">${d.pairs.map((p,k)=>`<button class="chipbtn en" id="p${i}-${k}">${esc(p[0])} ／ ${esc(p[1])}</button>`).join("")}</div>
    <div class="note plain">単語：${d.words.map(w=>`<span class="en">${esc(w[0])}</span>（${esc(w[1])}）`).join("、")}</div></div>`;}).join("")}</div>`).join("");
  app.innerHTML=`
  <div class="top"><span class="tag">耳の基礎の一覧</span><button class="btn ghost small" id="quit">ホーム</button></div>
  <p class="note">「未確認」の日は、まだ iPhone で聞いて言い分けを確かめていない日です。一覧では聞けますが、今日の5分には出ません。${S.opt.mute?"<br>今は音オフなので鳴りません。":""}</p>
  ${bar}
  ${groups}${totopHtml()}${navHtml("ear")}`;
  navBind(); totopBind();
  SBANK.forEach((_,si)=>{$("sj-"+si).onclick=()=>jumpTo("st-"+si);});
  spyStages(SBANK.length);
  $("quit").onclick=home;
  SDAYS.forEach((d,i)=>d.pairs.forEach((p,k)=>{$("p"+i+"-"+k).onclick=()=>earSay(pairSeq(p,"n"));}));
  window.scrollTo(0,0);
}

// ---------- 記録の書き出し・読み込み（検査は js/backup.js） ----------
const backupText=()=>exportBackup(S,new Date().toISOString());
// 通れば、今の記録を「-before-import」に残してから置き換える。通らなければ何も変えない
function importText(text){
  const r=parseBackup(text);
  if(!r.ok)return {ok:false,why:r.why};
  try{const prev=localStorage.getItem(KEY);localStorage.setItem(KEY+"-before-import",prev!==null?prev:JSON.stringify(S));}catch(e){}
  S=fillDefaults(r.data);
  save();
  return {ok:true};
}
// ---------- マイ音声（手元の音声をこの端末の中だけに置いて聞く。記録には何も足さない） ----------
let MY_LIST=[], MY_AB={a:null,b:null}, MY_EL=null;
async function myAudioScreen(msg){
  stopAll(); MY_EL=null; MY_AB={a:null,b:null};
  try{MY_LIST=await myAudioList();}catch(e){MY_LIST=[];msg=msg||"保存場所を開けませんでした（プライベートブラウズでは使えません）";}
  app.innerHTML=`
  <div class="top"><span class="tag">マイ音声</span><button class="btn ghost small" id="quit">ホーム</button></div>
  <div class="panel">
    <p class="plain">手元の音声ファイルを取り込み、この端末の中だけに置いて聞きます。どこにも送りません。記録の書き出しにも入りません。1つ ${esc(fmtBytes(MY_AUDIO_MAX))} まで。</p>
    <label class="btn filebtn">音声を取り込む<input type="file" id="my-file" accept="audio/*"></label>
    ${msg?`<p class="note warnnote">${esc(msg)}</p>`:""}
  </div>
  ${MY_LIST.length?`<ul class="mylist">${MY_LIST.map((m,i)=>`<li><span class="myname">${esc(m.name)}</span><span class="note">${esc(fmtBytes(m.size))}</span>
    <span class="row"><button class="btn small" id="my-play-${i}">聞く</button><button class="btn ghost small" id="my-del-${i}">消す</button></span></li>`).join("")}</ul>`
    :`<p class="note plain">まだ取り込んだ音声はありません。</p>`}${navHtml("my")}`;
  navBind();
  $("quit").onclick=()=>home();
  const f=$("my-file");
  if(f)f.onchange=async()=>{
    const file=f.files&&f.files[0]; if(!file)return;
    try{await myAudioAdd(file);myAudioScreen("取り込みました");}
    catch(e){myAudioScreen(e&&e.message?e.message:"取り込めませんでした");}
  };
  MY_LIST.forEach((m,i)=>{
    $("my-play-"+i).onclick=()=>myPlayer(m);
    $("my-del-"+i).onclick=async()=>{
      if(!confirm("「"+m.name+"」を消します。よいですか？"))return;
      try{await myAudioRemove(m.id);}catch(e){}
      myAudioScreen("消しました");
    };
  });
}
async function myPlayer(m){
  stopAll(); MY_AB={a:null,b:null}; MY_EL=null;
  let blob=null; try{blob=await myAudioGet(m.id);}catch(e){}
  if(!blob)return myAudioScreen("音声を読み出せませんでした");
  let rate=1;
  const abText=()=>`A：${MY_AB.a===null?"—":MY_AB.a.toFixed(1)+"秒"}　B：${MY_AB.b===null?"—":MY_AB.b.toFixed(1)+"秒"}`;
  app.innerHTML=`
  <div class="top"><span class="tag">マイ音声</span><button class="btn ghost small" id="quit">一覧へ</button></div>
  <div class="panel">
    <p class="myname">${esc(m.name)}</p>
    <button class="btn" id="my-go">再生</button>
    <div class="row"><button class="btn ghost small" id="my-stop">止める</button><button class="btn ghost small" id="my-back">5秒戻る</button></div>
    <div class="speeds"><button class="btn ghost small" id="my-r08" aria-pressed="false">0.8倍</button><button class="btn ghost small" id="my-r10" aria-pressed="true">1.0倍</button></div>
  </div>
  <div class="panel">
    <div class="tag">A-B くり返し</div>
    <p class="plain">聞きながら、くり返したい所の始まりで A、終わりで B を押すと、その間をくり返します。</p>
    <div class="row"><button class="btn small" id="my-a">ここを A</button><button class="btn small" id="my-b">ここを B</button><button class="btn ghost small" id="my-ab-clear">解除</button></div>
    <p class="note" id="my-ab">${esc(abText())}</p>
  </div>${navHtml("my")}`;
  navBind();
  const showAb=()=>{const e=$("my-ab");if(e)e.textContent=abText();};
  const setRate=r=>{rate=r;if(MY_EL)MY_EL.playbackRate=r;
    if($("my-r08"))$("my-r08").setAttribute("aria-pressed",r===0.8?"true":"false");
    if($("my-r10"))$("my-r10").setAttribute("aria-pressed",r===1?"true":"false");};
  $("quit").onclick=()=>myAudioScreen();
  $("my-go").onclick=async()=>{
    if(MY_EL&&MY_EL.paused&&MY_EL.src){try{await MY_EL.play();}catch(e){}return;}
    MY_EL=await playBlob(blob,rate);
    MY_EL.ontimeupdate=()=>{const to=abNext(MY_EL.currentTime,MY_AB.a,MY_AB.b);if(to!==null)MY_EL.currentTime=to;};
  };
  $("my-stop").onclick=()=>{if(MY_EL)try{MY_EL.pause();}catch(e){}};
  $("my-back").onclick=()=>{if(MY_EL)MY_EL.currentTime=Math.max(0,MY_EL.currentTime-5);};
  $("my-r08").onclick=()=>setRate(0.8); $("my-r10").onclick=()=>setRate(1);
  $("my-a").onclick=()=>{if(MY_EL){MY_AB.a=MY_EL.currentTime;if(MY_AB.b!==null&&MY_AB.b<=MY_AB.a)MY_AB.b=null;showAb();}};
  $("my-b").onclick=()=>{if(MY_EL&&MY_AB.a!==null&&MY_EL.currentTime>MY_AB.a){MY_AB.b=MY_EL.currentTime;MY_EL.currentTime=MY_AB.a;showAb();}};
  $("my-ab-clear").onclick=()=>{MY_AB={a:null,b:null};showAb();};
}

function backupScreen(msg){
  stopAll();
  app.innerHTML=`
  <div class="top"><span class="tag">記録の書き出し・読み込み</span><button class="btn ghost small" id="quit">ホーム</button></div>
  <div class="panel">
    <div class="tag">書き出す</div>
    <p class="plain">今の記録を1つのファイル（toeic-drill-日付.json）にします。「ファイル」に保存しておけば、機種変更のときや、記録が消えたときに戻せます。</p>
    <button class="btn" id="exp">書き出す</button>
  </div>
  <div class="panel">
    <div class="tag">読み込む</div>
    <p class="plain">書き出したファイルを選ぶと、今の記録と置き換えます（置き換える前に確認します）。形のおかしいファイルは読み込みません。</p>
    <label class="btn ghost filebtn">ファイルを選ぶ<input type="file" id="imp" accept=".json,application/json"></label>
    ${msg?`<div class="result ${msg.ok?"ok":"ng"}"><div>${esc(msg.text)}</div></div>`:""}
  </div>${navHtml("home")}`;
  navBind();
  $("quit").onclick=home;
  $("exp").onclick=()=>{
    const url=URL.createObjectURL(new Blob([backupText()],{type:"application/json"}));
    const a=document.createElement("a"); a.href=url; a.download="toeic-drill-"+today()+".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  };
  $("imp").onchange=e=>{
    const f=e.target.files&&e.target.files[0]; if(!f)return;
    if(f.size>BACKUP_MAX*4)return backupScreen({ok:false,text:"読み込めませんでした：ファイルが大きすぎます"});
    f.text().then(t=>{
      const p=parseBackup(t);
      if(!p.ok)return backupScreen({ok:false,text:"読み込めませんでした："+p.why+"（今の記録はそのままです）"});
      if(!confirm("今の記録を置き換えます。よいですか？"))return backupScreen();
      const r=importText(t);
      backupScreen(r.ok?{ok:true,text:"読み込みました。ホームの数字を確かめてください。"}:{ok:false,text:"読み込めませんでした："+r.why});
    }).catch(()=>backupScreen({ok:false,text:"ファイルを読めませんでした"}));
  };
}

// ---------- 結果 ----------
// 週1ミニ模試の結果：Part 別の正答率と、前の4回の小さな棒だけ（点数の見込みは出さない）
function mockSummary(sess){
  const r=mockResult(sess.answers||[],today());
  if(!sess.saved&&Object.keys(r.parts).length){sess.saved=true;S.mock=mockAdd(S.mock,r);save();}
  const prev=S.mock.slice(0,-1).slice(-4);
  const pc=v=>Math.round(v[0]/v[1]*100);
  const rows=Object.keys(r.parts).map(p=>{
    const v=r.parts[p];
    const bars=prev.map(m=>`<span class="mb"><i data-w="${m.parts[p]&&m.parts[p][1]?pc(m.parts[p]):0}"></i></span>`).join("");
    return `<li><span>${esc(p)}</span><span class="pc">${pc(v)}%</span><span class="note">${v[0]} / ${v[1]}</span>
      ${prev.length?`<div class="mockbars" aria-label="前の${prev.length}回の正答率">${bars}</div>`:""}</li>`;
  }).join("");
  app.innerHTML=`
  <div class="top"><span class="tag">週1ミニ模試 · 結果</span></div>
  <div class="panel">
    <ul class="weak mockparts">${rows}</ul>
    <p class="note plain">${prev.length?"細い棒は前の回（左が古い）の正答率です。":""}8割未満の Part は、今日の5分の弱点で先に出します。次は7日後です。</p>
    <div class="row"><button class="btn ghost" id="home">ホーム</button></div>
  </div>${navHtml("home")}`;
  setWidths(); navBind();
  $("home").onclick=home;
}
function summary(sess){
  stopAll();
  if(sess.mode==="mock")return mockSummary(sess);
  // 今日の5分のあとは「もう5分」まで（1回は最大10分）。もう5分・今日は面倒のあとはホームだけ
  const again=sess.mode==="t"?`<button class="btn" id="again">もう5分</button>`
    :sess.mode==="t2"||sess.mode==="lazy"?"":`<button class="btn" id="again">もう10問</button>`;
  app.innerHTML=`
  <div class="top"><span class="tag">${MODE_NAME[sess.mode]} · 結果</span></div>
  <div class="panel">
    <div class="stat"><div class="n">${sess.ok} / ${sess.ids.length}</div><div class="l">${sess.mode==="v"?"「覚えた」の数":"正解数"}</div></div>
    ${sess.miss.length?`<div><div class="tag mb">復習に回した問題</div><ul class="list">${sess.miss.map(m=>`<li>${m}</li>`).join("")}</ul></div>`:`<p class="plain">全問正解です。</p>`}
    ${sess.mode==="lazy"?`<p class="plain">今日の分は記録しました。連続 ${streak()} 日。</p>`:""}
    ${sess.dropped?`<p class="plain">時間切れで捨てた ${sess.dropped} 問（記録していません）。本番でも、迷う問題は捨てて先へ進む練習です。</p>`:""}
    <div class="row">${again}<button class="btn ghost" id="home">ホーム</button></div>
  </div>${navHtml("home")}`;
  navBind();
  if($("again"))$("again").onclick=()=>run(sess.mode==="t"?"t2":sess.mode,sess.genre);
  $("home").onclick=home;
}

home();

if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});}
