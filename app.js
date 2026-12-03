// ---------- データ（すべてオリジナル） ----------
// [英語, 意味, Part1でよく出る語なら1]
const VOCAB=[
["lean","寄りかかる・立てかける",1],["stack","積み重ねる",1],["pile","山・積み重ね",1],["arrange","並べる・手配する",1],
["hang","つるす・掛ける",1],["pour","注ぐ",1],["sweep","掃く",1],["wipe","拭く",1],["fold","折りたたむ",1],
["load","積み込む",1],["unload","荷を降ろす",1],["board","乗り込む",1],["examine","調べる・診察する",1],
["browse","（店で）見て回る",1],["reach for","〜に手を伸ばす",1],["ladder","はしご",1],["shelf","棚",1],
["drawer","引き出し",1],["railing","手すり",1],["staircase","階段",1],["sidewalk","歩道",1],["pier","桟橋",1],
["vehicle","乗り物・車両",1],["merchandise","商品",1],["potted plant","鉢植え",1],["awning","日よけ",1],
["wheelbarrow","手押し一輪車",1],["crate","木箱",1],["podium","演台",1],
["invoice","請求書"],["receipt","領収書"],["refund","返金"],["estimate","見積もり"],["budget","予算"],
["expense","経費"],["revenue","収益"],["profit","利益"],["quarter","四半期"],["shipment","発送・発送品"],
["inventory","在庫"],["supplier","供給業者"],["client","顧客"],["contract","契約"],["proposal","提案"],
["deadline","締め切り"],["agenda","議題"],["attendance","出席"],["venue","会場"],["reservation","予約"],
["itinerary","旅程"],["accommodation","宿泊施設"],["reimburse","払い戻す"],["renovate","改装する"],
["relocate","移転する"],["postpone","延期する"],["confirm","確認する"],["submit","提出する"],["approve","承認する"],
["announce","発表する"],["attach","添付する"],["require","必要とする"],["inquire","問い合わせる"],
["inquiry","問い合わせ"],["assist","手伝う"],["recruit","採用する"],["applicant","応募者"],["candidate","候補者"],
["résumé","履歴書"],["position","職・地位"],["promote","昇進させる・宣伝する"],["retire","退職する"],
["colleague","同僚"],["supervisor","上司"],["personnel","人員・人事部"],["headquarters","本社"],["branch","支店"],
["department","部署"],["facility","施設"],["equipment","機器・設備"],["maintenance","保守・点検"],["repair","修理"],
["install","設置する"],["warranty","保証"],["defective","欠陥のある"],["replace","交換する"],
["available","利用できる・手が空いている"],["eligible","資格がある"],["mandatory","義務の"],
["complimentary","無料の"],["affordable","手頃な価格の"],["convenient","便利な"],["efficient","効率的な"],
["reliable","信頼できる"],["temporary","一時的な"],["upcoming","今度の"],["previous","以前の"],["annual","年1回の"],
["sufficient","十分な"],["substantial","相当な・かなりの"],["promptly","迅速に"],["approximately","約"],
["currently","現在"],["frequently","頻繁に"],["regarding","〜に関して"],["due to","〜のせいで"],
["in advance","前もって"],["on behalf of","〜を代表して"],["be responsible for","〜に責任がある"],
["comply with","〜に従う"],["look forward to","〜を楽しみにする"],["fill out","記入する"],["set up","準備する・設置する"],
["turn in","提出する"],["out of stock","在庫切れ"],["commute","通勤する"],["expand","拡大する"],
["launch","開始する・発売する"],["merger","合併"],["negotiate","交渉する"],["survey","調査"],["complaint","苦情"],
["subscription","定期購読"],["brochure","パンフレット"],["catering","料理の出張サービス"],["directory","案内板・名簿"],
["property","不動産・物件"],["tenant","入居者"],["lease","賃貸借契約"],["landlord","家主"],["fare","運賃"],
["delay","遅れ"],["transfer","異動する・乗り換える"]
];

// Part 5：q は「___」が空欄
const P5=[
{q:"The new software will help employees complete their tasks more ___.",c:["efficient","efficiency","efficiently","more efficient"],a:2,t:"品詞",e:"動詞 complete を修飾するので副詞。more の後ろでも形は副詞のまま。"},
{q:"Ms. Tanaka was ___ for organizing the annual sales conference.",c:["responsible","responsibly","responsibility","responsibilities"],a:0,t:"品詞",e:"be responsible for 〜（〜に責任がある）。be動詞の後ろは形容詞。"},
{q:"All applicants must submit their forms ___ Friday.",c:["by","until","since","during"],a:0,t:"前置詞",e:"「〜までに」の期限は by。until は「〜までずっと」の継続。"},
{q:"___ the heavy rain, the outdoor event was held as scheduled.",c:["Although","Despite","Because","However"],a:1,t:"前置詞と接続詞",e:"後ろが名詞（the heavy rain）だけなので前置詞 Despite。Although は後ろに S+V が来る。"},
{q:"___ the weather was bad, the event was held as scheduled.",c:["Despite","Although","Due to","Nevertheless"],a:1,t:"前置詞と接続詞",e:"後ろが S+V（the weather was）なので接続詞 Although。"},
{q:"The report ___ by the accounting team last week.",c:["reviewed","was reviewed","has reviewed","reviewing"],a:1,t:"態・時制",e:"レポートは「確認される」側で受動態。last week があるので過去形。"},
{q:"Mr. Lee has worked at the company ___ 2019.",c:["for","since","from","at"],a:1,t:"前置詞",e:"現在完了＋起点（2019年から）は since。for は期間（for five years）。"},
{q:"Please contact ___ if you have any questions about the schedule.",c:["I","my","me","mine"],a:2,t:"代名詞",e:"動詞 contact の目的語なので目的格 me。"},
{q:"The staff members finished the project by ___.",c:["they","their","them","themselves"],a:3,t:"代名詞",e:"by oneself で「自分たちだけで」。"},
{q:"The company's profits increased ___ last year.",c:["significant","significantly","significance","signify"],a:1,t:"品詞",e:"動詞 increased を修飾するので副詞。"},
{q:"We received many ___ from customers about the new product.",c:["inquire","inquiries","inquiring","inquired"],a:1,t:"品詞",e:"many の後ろは可算名詞の複数形。"},
{q:"The museum will be closed ___ renovations.",c:["because","due to","since","so that"],a:1,t:"前置詞と接続詞",e:"後ろが名詞（renovations）なので前置詞 due to。because は接続詞。"},
{q:"Employees ___ to attend the safety training next Monday.",c:["require","are required","requiring","have required"],a:1,t:"態・時制",e:"be required to do で「〜するよう求められる」。社員は求められる側。"},
{q:"The hotel offers ___ breakfast to all guests.",c:["complimentary","complimenting","compliment","complimentarily"],a:0,t:"品詞",e:"名詞 breakfast を修飾するので形容詞。complimentary＝無料の。"},
{q:"For more details, please refer to the ___ brochure.",c:["enclose","enclosed","enclosing","enclosure"],a:1,t:"分詞",e:"パンフレットは「同封された」側なので過去分詞 enclosed。"},
{q:"The meeting has been ___ until next Thursday.",c:["postponed","postponing","postpone","postponement"],a:0,t:"態・時制",e:"has been ＋過去分詞で現在完了の受動態。会議は延期される側。"},
{q:"___ you have finished the survey, please return it to the front desk.",c:["Once","During","Despite","Because of"],a:0,t:"前置詞と接続詞",e:"後ろが S+V なので接続詞。Once＝〜したらすぐ。ほかの3つは前置詞。"},
{q:"The price of the tickets ___ tax.",c:["include","includes","including","inclusion"],a:1,t:"主語と動詞の一致",e:"主語は The price（単数）。of the tickets に惑わされない。"},
{q:"Neither the manager ___ her assistant was available.",c:["or","and","nor","but"],a:2,t:"相関接続詞",e:"neither A nor B で「AもBも〜ない」。"},
{q:"The conference room is large ___ to hold 100 people.",c:["too","so","enough","very"],a:2,t:"語法",e:"形容詞＋enough to do で「〜するのに十分…」。enough は形容詞の後ろに置く。"},
{q:"Customers can return items ___ 30 days of purchase.",c:["within","between","among","along"],a:0,t:"前置詞",e:"within 30 days で「30日以内に」。"},
{q:"The store is open ___ 9 A.M. to 6 P.M.",c:["from","at","by","since"],a:0,t:"前置詞",e:"from A to B で「AからBまで」。"},
{q:"Mr. Brown, ___ joined the company last month, will lead the project.",c:["who","which","whose","whom"],a:0,t:"関係詞",e:"人が先行詞で、後ろに主語が欠けている（___ joined）ので主格 who。"},
{q:"The ___ of the new policy will take place in April.",c:["implement","implementation","implemented","implements"],a:1,t:"品詞",e:"the ___ of の形は名詞。implementation＝実施。"},
{q:"Please read the instructions ___ before using the machine.",c:["careful","carefully","care","caring"],a:1,t:"品詞",e:"動詞 read を修飾するので副詞。"},
{q:"The sales team ___ its target for three consecutive months.",c:["has exceeded","exceeding","to exceed","exceed"],a:0,t:"態・時制",e:"文に動詞がないので述語が必要。主語 team は単数扱いなので exceed は不可。"},
{q:"Our company is looking for a ___ person to manage the new office.",c:["rely","reliable","reliably","reliance"],a:1,t:"品詞",e:"名詞 person を修飾するので形容詞。"},
{q:"The shipment arrived two days ___ than expected.",c:["early","earliest","earlier","earliness"],a:2,t:"比較",e:"than があるので比較級。"},
{q:"Visitors must sign in at the reception desk ___ entering the building.",c:["before","because","although","so"],a:0,t:"前置詞と接続詞",e:"before は前置詞としても使えるので、後ろに動名詞 entering が置ける。"},
{q:"The manager will ___ the proposal and make a decision next week.",c:["review","reviews","reviewed","reviewing"],a:0,t:"動詞の形",e:"助動詞 will の後ろは動詞の原形。"},
{q:"Each of the participants ___ a certificate.",c:["receive","receives","receiving","have received"],a:1,t:"主語と動詞の一致",e:"Each of 〜 は単数扱い。"},
{q:"The workshop was ___ informative that many people asked for another session.",c:["such","so","too","very"],a:1,t:"語法",e:"so ＋形容詞＋that で「とても〜なので…」。such の後ろは名詞句。"}
];

// Part 2：q を読み上げ → (A)(B)(C) を読み上げ
const P2=[
{q:"Where is the nearest post office?",c:["It's next to the bank.","At three o'clock.","Yes, I posted it."],a:0,e:"Where は場所。(C) は post の音のひっかけ。疑問詞の質問に Yes/No は答えにならない。"},
{q:"When does the meeting start?",c:["In the conference room.","At ten thirty.","Mr. Kim will lead it."],a:1,e:"When は時。(A) は Where への答え。"},
{q:"Who's in charge of the new project?",c:["Ms. Patel is.","It's free of charge.","Next month."],a:0,e:"Who は人。(B) は charge の繰り返しのひっかけ。"},
{q:"Why was the train delayed?",c:["Because of the snow.","By train.","Twenty minutes ago."],a:0,e:"Why は理由。(B) は train の繰り返し。"},
{q:"How did you get to the conference?",c:["I took a taxi.","It was very informative.","About two hours."],a:0,e:"How did you get to 〜 は手段。(B) は How was 〜 への答え。"},
{q:"Would you like some coffee?",c:["Yes, I like the café.","No, thanks. I just had some.","It's on the table."],a:1,e:"勧誘には受けるか断るか。(A) は like と coffee/café の音のひっかけ。"},
{q:"Could you send me the report?",c:["Sure, I'll email it right away.","Yes, it was a good trip.","On the second floor."],a:0,e:"依頼には引き受けるか断るか。"},
{q:"Didn't you go to the training session?",c:["No, I had a client meeting.","The train leaves at five.","It's a new session."],a:0,e:"否定疑問文は普通の疑問文と同じに考える。(B) は train の音のひっかけ。"},
{q:"Which printer should I use?",c:["The one by the window.","Yes, it's printed.","Twenty copies."],a:0,e:"Which には the one 〜 で答えることが多い。"},
{q:"The copy machine isn't working.",c:["I'll call the repair service.","Five copies, please.","He's working late."],a:0,e:"平叙文には対応を答える。(B)(C) は copy と working の繰り返し。"},
{q:"Let's have lunch at the new Italian restaurant.",c:["That sounds great.","It opened at noon.","Yes, I've been to Italy."],a:0,e:"提案には賛成か反対か。(C) は Italian と Italy の音のひっかけ。"},
{q:"How much does the ticket cost?",c:["Twenty-five dollars.","Two tickets.","It's very costly."],a:0,e:"How much は値段。How many と聞き分ける。"},
{q:"Is the report due today or tomorrow?",c:["Yes, it is.","Tomorrow morning.","I reported it."],a:1,e:"A or B の選択疑問文には Yes/No で答えない。"},
{q:"Have you met the new manager yet?",c:["Not yet, but I will this afternoon.","We met our sales goal.","The office is new."],a:0,e:"(B) は met の繰り返し、(C) は new の繰り返し。"},
{q:"Why don't we take a break?",c:["Because it's broken.","Good idea. I'm tired.","I took it yesterday."],a:1,e:"Why don't we 〜? は「〜しませんか」という提案。理由を聞いていない。"},
{q:"Who should I give this package to?",c:["Leave it at the front desk.","It's a big package.","Yes, I gave it."],a:0,e:"人名ではなく「受付に置いて」と答える間接的な応答。Part 2 で多い形。"},
{q:"When will the new store open?",c:["Downtown.","It hasn't been decided yet.","The door is open."],a:1,e:"「まだ決まっていない」「わからない」系は正解になりやすい。"},
{q:"Where can I find the sales figures?",c:["They're in the shared folder.","Sales are up.","By Friday."],a:0,e:"Where は場所。(B) は sales の繰り返し。"},
{q:"Can you help me move these boxes?",c:["Sure, where do you want them?","We moved last year.","In the box."],a:0,e:"依頼に引き受けて質問を返す形。(B)(C) は単語の繰り返し。"},
{q:"How long will the meeting last?",c:["About an hour.","Last week.","In room three."],a:0,e:"How long は長さ。(B) は last の別の意味のひっかけ。"},
{q:"Do you know where Ms. Chen is?",c:["She's out for lunch.","It's not mine.","At the meeting yesterday."],a:0,e:"Do you know where 〜? の本当の質問は「どこにいるか」。"},
{q:"What time does the store close tonight?",c:["It's close to the station.","At nine.","Tonight's show."],a:1,e:"(A) は close（近い）の別の意味のひっかけ。"},
{q:"Should we order more paper?",c:["We still have plenty.","In order.","The newspaper."],a:0,e:"「まだ十分ある」で、注文は不要と間接的に答えている。"},
{q:"Whose jacket is this?",c:["I think it's Mr. Ono's.","It's a nice jacket.","Yes, it's this."],a:0,e:"Whose は持ち主。"},
{q:"Why don't you ask Kevin for help?",c:["He's on vacation this week.","He asked me.","At the front desk."],a:0,e:"提案に「彼は休暇中」と間接的に断っている。"}
];

// ---------- 保存 ----------
const KEY="toeic-drill-v1";
let S={srs:{},days:{},p5t:[]};
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(S,JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const GOAL=30, DAY=864e5, INT=[0,1,3,7,14,30];
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function keyOf(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function streak(){let n=0;const d=new Date();if(!S.days[keyOf(d)])d.setDate(d.getDate()-1);while(S.days[keyOf(d)]){n++;d.setDate(d.getDate()-1);}return n}
function grade(id,ok){
  const st=S.srs[id]||{b:0,d:0};
  st.b=ok?Math.min(st.b+1,5):0;
  st.d=Date.now()+(st.b===0?10*60e3:INT[st.b]*DAY);
  S.srs[id]=st; const t=today(); S.days[t]=(S.days[t]||0)+1; save();
}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
function dueCount(ids){const now=Date.now();return ids.filter(id=>S.srs[id]&&S.srs[id].d<=now).length}
function newCount(ids){return ids.filter(id=>!S.srs[id]).length}
function pick(ids,n){
  const now=Date.now();
  const due=ids.filter(id=>S.srs[id]&&S.srs[id].d<=now).sort((a,b)=>S.srs[a].d-S.srs[b].d);
  const fresh=shuffle(ids.filter(id=>!S.srs[id]));
  const rest=ids.filter(id=>S.srs[id]&&S.srs[id].d>now).sort((a,b)=>S.srs[a].d-S.srs[b].d);
  return shuffle([...due,...fresh,...rest].slice(0,n));
}
const VID=VOCAB.map(v=>"v:"+v[0]), P5ID=P5.map((_,i)=>"p5:"+i), P2ID=P2.map((_,i)=>"p2:"+i);

// ---------- 音声 ----------
const canSpeak="speechSynthesis" in window;
function voice(){const vs=canSpeak?speechSynthesis.getVoices():[];return vs.find(v=>v.lang==="en-US"&&/Samantha|Google US|Aria|Jenny/.test(v.name))||vs.find(v=>v.lang==="en-US")||vs.find(v=>/^en/.test(v.lang))}
function say(parts,rate){
  if(!canSpeak)return; try{speechSynthesis.cancel();
  const v=voice();[].concat(parts).forEach(p=>{const u=new SpeechSynthesisUtterance(p);u.lang="en-US";if(v)u.voice=v;u.rate=rate||0.95;speechSynthesis.speak(u);});}catch(e){}
}
if(canSpeak){try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{};}catch(e){}}
const ICON_PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';

// ---------- 画面 ----------
const app=document.getElementById("app");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let timerId=null;
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}

function home(){
  stopTimer(); if(canSpeak)try{speechSynthesis.cancel()}catch(e){}
  const t=S.days[today()]||0, pct=Math.min(100,Math.round(t/GOAL*100));
  const avg=S.p5t.length?(S.p5t.slice(-30).reduce((a,b)=>a+b,0)/Math.min(30,S.p5t.length)).toFixed(1):"—";
  const chip=(ids)=>{const d=dueCount(ids),n=newCount(ids);return d?`復習 ${d}`:(n?`未学習 ${n}`:"自由練習")};
  app.innerHTML=`
  <div><h1>TOEICすき間ドリル</h1><p class="sub">Part 5を速くして、Part 7に時間を残す</p></div>
  <div class="panel">
    <div class="stats">
      <div class="stat"><div class="n">${t}<small class="unit"> / ${GOAL}</small></div><div class="l">今日の問題数</div></div>
      <div class="stat"><div class="n">${streak()}<small class="unit"> 日</small></div><div class="l">連続学習</div></div>
    </div>
    <div class="bar" aria-label="今日の目標の達成度"><i id="goalbar"></i></div>
  </div>
  <div class="modes">
    <button class="mode" id="m-v"><b>単語</b><span>4択・音声付き。Part 1の物や動作の語も含む</span><em>${chip(VID)}</em></button>
    <button class="mode" id="m-5"><b>Part 5 スピード</b><span>1問20秒以内。平均 ${avg} 秒（直近30問）</span><em>${chip(P5ID)}</em></button>
    <button class="mode" id="m-2"><b>Part 2 応答</b><span>音声を聞いて、自然な応答を3択から選ぶ</span><em>${chip(P2ID)}</em></button>
  </div>
  <p class="note">1回10問です。間違えた問題は10分後に、正解した問題は1→3→7→14→30日後に、もう一度出ます。記録はこの端末のこのブラウザに保存されます。${canSpeak?"":"<br>この環境では音声読み上げが使えません。"}</p>`;
  document.getElementById("goalbar").style.width=pct+"%";
  document.getElementById("m-v").onclick=()=>run("v");
  document.getElementById("m-5").onclick=()=>run("p5");
  document.getElementById("m-2").onclick=()=>run("p2");
}

function run(mode){
  const ids=mode==="v"?pick(VID,10):mode==="p5"?pick(P5ID,10):pick(P2ID,10);
  const sess={mode,ids,i:0,ok:0,miss:[]};
  show(sess);
}

function header(sess,label){
  return `<div class="top"><span class="tag">${label} · ${sess.i+1} / ${sess.ids.length}</span><button class="btn ghost small" id="quit">やめる</button></div>`;
}
function bindQuit(){document.getElementById("quit").onclick=home}

function show(sess){
  stopTimer();
  if(sess.i>=sess.ids.length)return summary(sess);
  if(sess.mode==="v")vocabQ(sess); else if(sess.mode==="p5")p5Q(sess); else p2Q(sess);
  window.scrollTo(0,0);
}

function after(sess,ok,id,missText,resultHtml){
  grade(id,ok); if(ok)sess.ok++; else sess.miss.push(missText);
  const box=document.getElementById("after");
  box.innerHTML=resultHtml+`<button class="btn" id="next">${sess.i+1<sess.ids.length?"次へ":"結果を見る"}</button>`;
  const nx=document.getElementById("next"); nx.focus({preventScroll:true});
  nx.onclick=()=>{sess.i++;show(sess)};
}

function markChoices(sel,correct){
  document.querySelectorAll(".ch").forEach((b,k)=>{b.disabled=true;
    if(k===correct)b.classList.add("ok"); else if(k===sel)b.classList.add("ng"); else b.classList.add("dim");});
  const sk=document.getElementById("skip"); if(sk)sk.remove();
}

// 単語
function vocabQ(sess){
  const id=sess.ids[sess.i], v=VOCAB.find(x=>"v:"+x[0]===id.slice(0));
  const enToJa=Math.random()<0.7;
  const others=shuffle(VOCAB.filter(x=>x!==v)).slice(0,3);
  const opts=shuffle([v,...others]); const correct=opts.indexOf(v);
  app.innerHTML=header(sess,"単語")+`
  <div class="panel">
    <div class="q ${enToJa?"word":"ja"}">${esc(enToJa?v[0]:v[1])}</div>
    ${enToJa&&canSpeak?`<button class="btn ghost small sp" id="sp"><span class="ico">${ICON_PLAY}</span> 発音</button>`:""}
    <div class="choices">${opts.map((o,k)=>`<button class="ch${enToJa?"":" en"}" data-k="${k}"><span>${esc(enToJa?o[1]:o[0])}</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  bindQuit();
  const sp=document.getElementById("sp"); if(sp)sp.onclick=()=>say(v[0],0.9);
  const done=(sel)=>{
    const ok=sel===correct; markChoices(sel,correct); say(v[0],0.9);
    after(sess,ok,id,`<b>${esc(v[0])}</b>　${esc(v[1])}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない（復習に回します）":"不正解"}</div>
       <div><b class="en">${esc(v[0])}</b>　${esc(v[1])}${v[2]?'　<span class="tag">Part 1</span>':""}</div></div>`);
  };
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k));
  document.getElementById("skip").onclick=()=>done(-1);
}

// Part 5
const LIMIT=20;
function p5Q(sess){
  const id=sess.ids[sess.i], p=P5[+id.split(":")[1]];
  const sent=esc(p.q).replace("___",'<span class="blank"></span>');
  app.innerHTML=header(sess,"Part 5")+`
  <div class="panel">
    <div class="timer" id="tm"><i></i></div>
    <div class="q en">${sent}</div>
    <div class="choices">${p.c.map((o,k)=>`<button class="ch en" data-k="${k}"><span class="k">(${"ABCD"[k]})</span><span>${esc(o)}</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  bindQuit();
  const t0=Date.now(), tm=document.getElementById("tm"), bar=tm.firstElementChild;
  let finished=false;
  const done=(sel,timeout)=>{
    if(finished)return; finished=true; stopTimer();
    const sec=Math.round((Date.now()-t0)/100)/10;
    const ok=sel===p.a&&!timeout&&sec<=LIMIT;
    const rightAns=`(${"ABCD"[p.a]}) ${p.c[p.a]}`;
    if(sel>=0)S.p5t.push(Math.min(sec,60)); if(S.p5t.length>200)S.p5t=S.p5t.slice(-200);
    markChoices(sel,p.a);
    let head=ok?`正解 · ${sec}秒`:timeout?"時間切れ（20秒）":sel<0?"わからない":sel===p.a?`正解だけど ${sec}秒（20秒超え）`:`不正解 · ${sec}秒`;
    after(sess,ok,id,`<b>${esc(rightAns)}</b>　${esc(p.t)}：${esc(p.e)}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${head}</div>
       <div><span class="tag">${esc(p.t)}</span></div><div>正解は <b class="en">${esc(rightAns)}</b>。${esc(p.e)}</div></div>`);
  };
  timerId=setInterval(()=>{const r=Math.max(0,1-(Date.now()-t0)/(LIMIT*1000));bar.style.width=(r*100)+"%";if(r<0.25)tm.classList.add("late");if(r<=0)done(-1,true);},100);
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k,false));
  document.getElementById("skip").onclick=()=>done(-1,false);
}

// Part 2
function p2Q(sess){
  const id=sess.ids[sess.i], p=P2[+id.split(":")[1]];
  const play=()=>say([p.q,"A. "+p.c[0],"B. "+p.c[1],"C. "+p.c[2]],0.95);
  app.innerHTML=header(sess,"Part 2")+`
  <div class="panel">
    <button class="big-play" id="play">${ICON_PLAY}<span>${canSpeak?"音声を再生":"音声が使えないので文字で表示"}</span></button>
    <div id="script" class="transcript" ${canSpeak?"hidden":""}><div><b>Q.</b> ${esc(p.q)}</div>${p.c.map((c,k)=>`<div>(${"ABC"[k]}) ${esc(c)}</div>`).join("")}</div>
    <div class="choices">${p.c.map((_,k)=>`<button class="ch en center" data-k="${k}"><span class="k">(${"ABC"[k]})</span></button>`).join("")}</div>
    <button class="skip" id="skip">わからない</button>
    <div id="after" class="after"></div>
  </div>`;
  bindQuit();
  document.getElementById("play").onclick=play;
  const done=(sel)=>{
    const ok=sel===p.a; markChoices(sel,p.a);
    document.getElementById("script").hidden=false;
    document.getElementById("play").querySelector("span").textContent="もう一度聞く";
    after(sess,ok,id,`<b>${esc(p.q)}</b> → ${esc(p.c[p.a])}`,
      `<div class="result ${ok?"ok":"ng"}"><div class="h">${ok?"正解":sel<0?"わからない":"不正解"}（正解は ${"ABC"[p.a]}）</div><div>${esc(p.e)}</div></div>`);
  };
  document.querySelectorAll(".ch").forEach(b=>b.onclick=()=>done(+b.dataset.k));
  document.getElementById("skip").onclick=()=>done(-1);
}

function summary(sess){
  stopTimer();
  const label={v:"単語",p5:"Part 5",p2:"Part 2"}[sess.mode];
  app.innerHTML=`
  <div class="top"><span class="tag">${label} · 結果</span></div>
  <div class="panel">
    <div class="stat"><div class="n">${sess.ok} / ${sess.ids.length}</div><div class="l">正解数</div></div>
    ${sess.miss.length?`<div><div class="tag mb">復習に回した問題</div><ul class="list">${sess.miss.map(m=>`<li>${m}</li>`).join("")}</ul></div>`:`<p class="plain">全問正解です。</p>`}
    <div class="row"><button class="btn" id="again">もう10問</button><button class="btn ghost" id="home">ホーム</button></div>
  </div>`;
  document.getElementById("again").onclick=()=>run(sess.mode);
  document.getElementById("home").onclick=home;
}

home();

if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});}
