# 作業表：コアイメージ学習の深化（2026-12-17）

設計：docs/design-core-2026-12-17.md ／ 計画：docs/plan-core-2026-12-17.md
この表は作り手の確認用（データには入れない）。個人の情報は書かない。

## 0. 落とし穴の一覧（空欄の問題を作るたびに照らす）

| # | 落とし穴 | 避け方 |
|---|---|---|
| P1 | take/have a look・make/have a decision など、動詞が2つ入る形 | その形の空欄は作らない。目的語や後ろの語で1つに決まる形だけ |
| P2 | in/at the meeting・at/in the airport（点でも枠でも言える場所） | 場所の at の空欄は、in を選択肢に入れないか、in が入らない形（wait for me at the entrance など）だけ |
| P3 | on/in the train・on/in the plane | 乗り物の空欄に in を入れない。in の空欄に on を入れるときは car・taxi だけ |
| P4 | on/at the weekend（英米差） | weekend の空欄は作らない |
| P5 | for/during（for the summer も言える） | during の空欄に for を入れない。for の空欄は「長さ」（two hours）で during が入らない形 |
| P6 | by/until（動作が1回か続くか） | 動詞で決まる文だけ。両方入りうる be back などは避ける |
| P7 | make/do | 決まった組み合わせ（make a reservation／do the dishes）だけ |
| P8 | say/tell/speak/talk | 扱わない（今回の語に無い） |
| P9 | 「〜時に」の at と by・before・around | 時刻の at の空欄に by・before・around・until を入れない |
| P10 | 句動詞の部品のゆれ（fill in/out・write down/up・look over/through） | 2つ入る部品を同じ選択肢に入れない |
| P11 | 接続詞の位置（since・until・before・after・as） | 後ろが「主語＋動詞」のとき、誤りは前置詞だけのもの（during・from・within・among など）にする |
| P12 | 冠詞・名詞の形で決まるもの（by car／in the car・on foot） | 冠詞の有無で決まる形は、誤りにもう一方を入れない |
| P13 | 動詞の空欄：時制・人称で2つ入る | 正解は原形だけ（to ___／will ___／Please ___／can ___）。誤りも原形 |
| P14 | 動詞の空欄：give/take/have/make ＋ 名詞（give a talk／have a talk） | 名詞に2つの動詞が付くものは作らない |

## 1. C3：既存229問に和訳・手がかり・場面（j・e・x）

- 実数は229問（前置詞176・動詞53）。設計書の「220」は README の古い数。
- e は「その文の中の手がかり」。uses[k][2]（核とのつながり）と同じ文にしない（テストで確かめる）。
- x の内訳は単位ごとのテストで確かめる（t が4割以上）。

### 見本20問（ユーザー確認②用。iPhone で解いたあとの画面に出る）
c:at:0／c:at:4／c:on:6／c:in:1／c:in:4／c:by:0／c:by:3／c:until:1／c:for:0／c:since:2／c:within:0／c:to:2／c:from:1／c:of:6／c:over:5／c:under:4／c:take:3／c:get:3／c:make:3／c:save:1

## 2. C4：図鑑の点検・vs・比べ図

### 説明（uses[k][2]）の総点検
全211の使い方（前置詞160・動詞51）を1つずつ読み、「核からそのまま言えるか」を判定。書き直しは次の6つ（使い方の順番・英語の形・意味は変えていない）。

| 語:番号 | 前 | 後 |
|---|---|---|
| by:2 by train | 手段のそばを通って目的へ | そばを通って行く（go by the post office＝郵便局のそばを通る）。電車という道すじのそばを通って目的地へ着く＝電車を経由して |
| by:3 written by | その人のそばから生まれた | 出来上がったもののすぐそばに、それをした人がいる（その人の手もとで生まれた） |
| by:4 rise by 5 percent | 変化を、その幅のところで区切る | 前の値と今の値をそばに並べて比べると、その幅だけの差がある |
| over:5 over the phone | 電話線の上を越えて届く | 離れた相手まで、声が電話の回線の上を越えて渡っていく（over the radio・over the Internet も同じ） |
| along:2 bring along | 一緒に沿って進む | 自分が進んでいく道に沿って、物や人も一緒に連れていく |
| down:3 walk down the street | 道の先へ進む（上り下りは関係ない） | 今いる所から道の先へ「下っていく」ように遠ざかる（坂でなくてよい。中心や話し手から離れていく向きを down と見る） |

### 迷い（ユーザー確認③で決めてほしいもの）
- **down:3**：「中心から離れる向き＝down」は一般的な説明だが、「下へ」の核からは一段遠い。もっと分かりやすい言い方があれば差し替えたい。
- **over:4 over coffee**（コーヒーの上に顔を寄せ合って）：核（上を覆う）から言えるので残したが、イメージが伝わるか見てほしい。
- **under:1 under construction**（工事という作業の下にある）：残した。「作業に上から覆われている最中」と言い換える案もある。
- **in の core・by の core** など、核の言い方（core）は変えていない（図・全使い方に響くため。設計 5-3）。

### vs を足した語（すべての語に1組以上）
- 前置詞：toward↔to、of↔from、throughout↔through・during、across↔through・along、along↔across、around↔about、out↔off・into、up↔down、down↔up、among↔between、beyond↔over、behind↔after、before↔by・after
- 動詞：take↔bring・give、get↔have、make↔have、have↔get・make、give↔take、come↔go、go↔come・run、bring↔take、put↔keep、keep↔hold・save・put、hold↔keep、run↔go、save↔keep
- vs の相手が CORE に無いのは during↔while だけ（tests/core.test.mjs の VS_OUTSIDE に理由）。

### 比べ図（DGX）：合計8組
既存 in↔within・by↔until に、for↔during、for↔since、between↔among、over↔above、come↔go、take↔bring を足した（on↔in の乗り物は、今の部品では違いが描きにくいので見送り）。

## 3. C5a：at・on・in・by・until・for・during・since・within（新しい問題 46）

よく出る使い方（3問にしたもの）：at:1 時刻・at:2 値段・on:1 日付・on:5 乗り物・in:1 月年・in:2 〜後に・by:1 期限・by:2 手段・until:0 継続の終わり・for:1 期間の長さ・during:0 出来事の間
場面のかたよりを直すため、既存の x を付け替えた：at:6→d、by:1→t、by:3→b、by:4→d、by:5→d、by:7→t、until:0→d、until:4→b、since:3→t（x は今回付けた作り手用の印で、問題文は変えていない）
within に vs（beyond）を足した（限度の空欄で vs のつながりを作るため）。

### 空欄の問題：誤りが入らない理由
| 問題 | 誤り → 入らない理由 | 落とし穴 |
|---|---|---|
| boarding ___ 6:45 A.M.（at） | on＝日付・曜日用／in＝月・年・〜後（時刻の点には使わない）／to＝from とセットでないと終わりの時点にならない | P9（by・before・around を入れない） |
| boils ___ 100 degrees（at） | on・in＝温度の目盛りの点には使わない／for＝長さ・目的で意味が通らない | — |
| sat next to the CEO ___ the awards dinner（at） | on＝日付・テーマ（on the dinner は話題の意味になりうるため、speech ではなく sat にした）／into＝動きで座る動作と合わない／of＝CEO of the dinner は意味をなさない | P2（in を入れない） |
| meets ___ the first Monday（on） | in＝月・年の枠／at＝時刻の点／to＝到達点で意味をなさない | P4（weekend は使わない） |
| a free talk ___ local history（on） | at・by・to＝talk のテーマを表さない（about は選択肢に入れない） | — |
| sleep ___ the train（on） | at＝乗っている意味にならない／onto＝動き（乗り込む）で sleep と合わない／of＝つながりで意味をなさない | P3（in を入れない） |
| is ___ fire（on） | in・at・of fire は言わない（on fire＝燃えている状態） | — |
| key is ___ the envelope（in） | into＝動きで is のあとに来ない／during・since＝時間の語で場所に使えない | — |
| full ___ July（in） | on＝日付・曜日／at＝時刻／since＝現在完了と組む（is と合わない） | — |
| the man ___ the gray suit（in） | on・at・to＝服を着ている意味にならない（by・with は「そば」「持っている」と読めるので外した） | — |
| a rise ___ the number（in） | on・at・to＝増えた分野を表さない（of は「the rise of 〜」と読める余地があるので外した） | — |
| made ___ phone or online（by） | with＝手に持つ道具（with a phone なら冠詞が要る）／in・at phone とは言わない | P12 |
| cleaned ___ our staff（by） | with＝一緒に／from・of＝受け身の行為者を表さない | — |
| not ___ the next day that（until） | It was not until … that の形。by・since・during はこの形を作らない | P6 |
| known her ___ about ten years（for） | since＝始まりの時点が要る（ten years は長さ）／during＝名前が要る／at＝点 | P5 |
| come to this shop ___ fresh bread（for） | to＝すでに to this shop があり、パンは行き先でない／at・since＝目的を表さない | — |
| reserved ___ elderly passengers（for） | at・during・since＝受け取る人を表さない（to は「〜に限る」と読める余地があるので外した） | — |
| sells this poster ___ ten dollars（for） | by・with・to＝代金との交換を表さない（at は at a price で成り立つので外した） | — |
| ___ or against（for） | to・by・at＝against と対になる「賛成」を表さない（with は「味方」と読めるので外した） | — |
| take notes ___ the workshop（during） | while＝後ろに主語＋動詞が要る／since＝現在完了と組む／as＝後ろが名詞だけでは「〜として」になり意味が通らない | P5（for を入れない） |
| remain seated ___ the flight（during） | 同上 | P5 |
| busy ___ the new station opened（since） | during・from・within＝前置詞で、後ろの「主語＋動詞」を取れない | P11 |
| ___ the elevator is out of order（since） | During・From・Within＝前置詞で、後ろの「主語＋動詞」を取れない | P11 |
| keep your bag ___ the weight limit（within） | beyond＝制限を越えた側で「収めてください」と食い違う／among・since＝意味をなさない | — |

### 見本10問（ユーザー確認④用）
c:at:7（Terminal 2）・c:at:9（6:45 A.M.）・c:on:9（the first Monday）・c:on:13（sleep on the train）・c:in:9（room key）・c:in:12（in five minutes）・c:by:10（phone or online）・c:until:5（not until）・c:for:9（ten years）・c:since:6（elevator）

## 4. C6：基本動詞（中学）13語（新しい問題 63）

よく出る使い方（3問）：take:0 乗る・take:1 かかる・get:0 手に入れる・get:1 なる・get:2 着く・make:0 予約・決定・give:1 発表・come:0 来る・go:0 行く・bring:0 持ってくる・put:0 置く・have:3 〜しなければならない・hold:1 開く
vs を足した：make↔get（make 人 原形／get 人 to 原形）、come↔bring（目的語の有無）、bring↔come、put↔take（put on／take off）。
既存の x を付け替えた：get:4→t（使い方1の場面をばらすため）。
空欄を作らない使い方：save:4（温存する）— keep も入るため（tests/core.test.mjs の NO_BLANK）。

### 空欄の問題：誤りが入らない理由（動詞は原形だけ。P13）
| 問題 | 誤り → 入らない理由 | 落とし穴 |
|---|---|---|
| ___ the No. 5 bus（take） | bring・give・put＋the bus では「乗る」にならない（get は入るので選択肢に入れない） | — |
| The test will ___ about thirty minutes（take） | bring・put・come は「時間がかかる」を表さない（last は選択肢に無い） | — |
| ___ over the hotel（take） | give over・save over・hold over＋the hotel は成り立たない（go over＝目を通す・run over は入りうるので外した） | — |
| ___ a short break（take） | give・put・keep a break とは言わない（have a break は入るので have を外した） | P1・P14 |
| ___ my e-mail yesterday（get） | have my e-mail は「受け取る」の意味にならない／make・keep は意味をなさない | P1 |
| to ___ dark（get） | have・make・put＋形容詞だけでは成り立たない（go dark は英で言うので go を外した） | — |
| try not to ___ lost（get） | have・go・make lost とは言わない | — |
| ___ to the client's office（get） | have・make・put to the office は成り立たない（go・come は入るので外した） | — |
| ___ a technician to check（get） | have・make は to の無い原形を取る／keep＋人＋to は無い | — |
| ___ a decision（make） | have・keep・hold a decision とは言わない（take a decision は英で言うので take を外した） | P1 |
| ___ a simple cake out of these ingredients（make） | have・bring・give a cake out of 〜は成り立たない（take・keep は「取り出す・除く」と読めるので外した） | P7 |
| ___ your trip much easier（make） | have・get・give＋物＋比較級の形容詞は成り立たない（keep は外した） | — |
| ___ your guests wait（make） | get は to、keep は -ing が要る／take は意味をなさない（have・let は入るので外した） | — |
| I ___ a dentist appointment（have） | get・keep は理由の文にならない／make は「予約を取る動作」で「行けない理由」と合わない | P1 |
| doesn't ___ a camera（have） | get・make・take a camera は「備えている」にならない | — |
| ___ your shoes repaired（have） | make＋物＋過去分詞は使わない／take・give は成り立たない（get・keep は入りうるので外した） | — |
| All staff ___ to wear（have） | make・keep・take to wear は成り立たない（get to は「させてもらえる」と読めるので外した） | — |
| ___ me your phone number（give） | take・keep・hold＋人＋物の形を取らない | — |
| ___ a short talk（give） | take・keep・bring a talk は「話をする」にならない（have・hold は外した） | P14 |
| Don't ___ up（give） | take up・put up・bring up は目的語が要る | — |
| ___ to our party（come） | 話し手側のパーティーへは come。go は中心から離れる向きで「うちのパーティー」と合わない／bring・take は目的語が要る | （確認役に特に見てもらう） |
| cars ___ with a GPS device（come） | bring・keep・hold with は目的語が無く成り立たない（go with は「似合う」と読めるので外した） | — |
| ___ up with a theme（come） | go up with・bring up with・take up with＋物は「思いつく」にならない（put up with＝がまんする、keep up with は外した） | — |
| ___ into effect（come） | get・bring・keep into effect は目的語なしでは成り立たない（go into effect は米で言うので go を外した） | — |
| ___ shopping（go） | come shopping は「〜しよう」の文で不自然／take・bring は目的語が要る | — |
| ___ wrong（go） | come・get・keep wrong は成り立たない | — |
| ___ over the safety rules（go） | come over・keep over・put over＋規則は「確認する」にならない（run over は入るので外した） | — |
| ___ ahead and start（go） | come・keep・put ahead は成り立たない | — |
| ___ your swimsuit when you come（bring） | come は目的語を取れない／give・hold は意味をなさない（take は話し手の家へ「持っていく」で中心の向きと合わないが、まぎれるので外した） | — |
| ___ a coworker to the dinner（bring） | come は目的語を取れない／give・hold は意味をなさない（take は入りうるので外した） | — |
| ___ in more customers（bring） | come・go in は目的語を取れない／keep in は意味が合わない（take in・get in は外した） | — |
| ___ the book back on the shelf（put） | keep・take・give back on the shelf は成り立たない | — |
| ___ off the picnic（put） | take・keep・give off は「延期」にならない | — |
| ___ together a list（put） | keep・take・hold together a list は成り立たない（get・bring together は外した） | P10 |
| ___ on a coat（put） | take・give・get on a coat は成り立たない（keep on は外した） | — |
| ___ this photo forever（keep） | put・give・go＋this photo forever は成り立たない（hold・save は外した） | — |
| ___ the meeting room clean（keep） | put・save・give＋物＋形容詞は成り立たない（hold は外した） | — |
| ___ walking（keep） | put・hold・save＋-ing は成り立たない（go walking は外した） | — |
| ___ up with all my e-mails（keep） | hold up with・save up with・give up with は成り立たない（put up with は外した） | — |
| ___ the handrail（hold） | keep・put・save the handrail は意味をなさない | — |
| ___ a farewell party（hold） | keep・take・save a party は「開く」にならない（have・give・throw は外した） | P14 |
| ___ on a moment（hold） | keep on は -ing が要る／give on・put on は目的語が要る | — |
| can ___ up to 12 people（hold） | keep・save・put up to 12 people は成り立たない（take・carry は外した） | — |
| will ___ in the city marathon（run） | go・keep・save in the marathon は成り立たない | — |
| ___ his own restaurant（run） | go・come＋目的語は取れない／save は意味をなさない（have・keep・open は外した） | — |
| don't ___ the dishwasher（run） | go は目的語を取れない／keep・hold は意味をなさない | — |
| ___ out of coffee（run） | go・get・put out of coffee は「切らす」にならない（keep out of は外した） | — |
| ___ your work（save） | keep・hold・put your work every ten minutes は意味をなさない | — |
| ___ 20 percent（save） | keep・hold・put 20 percent by booking early は意味をなさない | — |
| ___ your life（save） | keep・hold・put your life は「助ける」にならない | — |
| ___ you a lot of time（save） | keep・hold・put＋人＋時間の形を取らない | — |

### 見本10問（ユーザー確認⑤用）
c:take:9（take a short break）・c:get:9（get to the client's office）・c:get:11（get a technician to）・c:make:8（make your guests wait）・c:have:6（have your shoes repaired）・c:come:4（come to our party）・c:come:8（come into effect）・c:bring:3（bring your swimsuit）・c:keep:7（keep up with）・c:save:8（save you time）

### 確認役の結果（C5a・C6）
- 方法：新しい問題109問（C5a 46・C6 63）を、答えを伏せたファイル（選択肢はアルファベット順、意味の問題は全部の使い方を並べる）にして、別の AI に「答え・2つ入るか・どれも入らないか・文が不自然か」を判定させた。
- 結果：109問すべて、確認役の答えが正解と一致。指摘は1問だけ。
  - c:save:9「Don't use all your vacation days now; [save] some for winter.」→ 使い方1「節約する・貯める」とも読める（AMBIG）。**文を差し替えた**：「We [saved] two seats for you in the front row.」（席を取っておく＝使い方4）。
- 参考の指摘（直さない）：c:until:6（wait until the rain stops）は使い方0「継続の終わり」の意味も含むが、後ろが「主語＋動詞」なので使い方2が明らか／c:make:8（make your guests wait）は keep … waiting の方がよく使うが、wait（原形）なので keep は入らない。

## 5. C5b：to・from・toward・with・of・about・into・out・off・up・down（新しい問題 54）

よく出る使い方：このグループは使い方の数が多いので、各使い方2問（既存1＋新1）を基本にした（3問は今回は作らず、確認②④のあとで足す）。
vs を足した：toward↔for（気持ちの向き／賛成）。既存の x を付け替えた：to:5→d。
空欄を作らない使い方：toward:2（go to／into／toward the cost が全部言える）・of:3（made of／made from がどちらも言える）・down:3（down／up the street が同じ意味）。理由は tests/core.test.mjs の NO_BLANK。

### 空欄の問題：誤りが入らない理由
| 問題 | 誤り → 入らない理由 |
|---|---|
| goes ___ Kyoto Station（to） | for＝向かう方向（goes for とは言わない）／at・on＝到着の動きを表さない（toward・from は入るので外した） |
| prefer tea ___ coffee（to） | for・from・at は比べる相手を表さない（over は入るので外した） |
| ___ everyone's surprise（to） | For・At・With は「〜したことに」を作らない |
| closed ___ December 30 to January 3（from） | since＝to と組まない・現在完了と組む／at・by は始まりを表さない |
| suffer ___ allergies（from） | of・to は suffer と組まない／since は意味が合わない（with は入るので外した） |
| walked ___ the river but never reached it（toward） | to＝着いたことになり but never reached it と矛盾／at・onto は意味が合わない |
| attitudes ___ budget airlines（toward） | for・at・along は attitude と組まない（to は英で言うので外した） |
| an apartment ___ two bedrooms（with） | by・to・at は特徴を表さない（of は外した） |
| agree ___ your idea（with） | by・at・from は agree と組まない（to・on は入るので外した） |
| leave the room ___ the lights on（with） | by・at・to は「〜したまま」を作らない |
| the name ___ your company（of） | from・off・to は「〜の名前」にならない |
| think ___ my new haircut（of） | from・for・to は think と組まない（about は入るので外した） |
| the small town ___ Hakone（of） | from・to・for は「〜という」を表さない（in・at は外した） |
| is ___ to start（about） | around・for・on to start は成り立たない |
| worry ___ the bill（about） | around・on・at は worry と組まない（for は外した） |
| What ___ Friday?（about） | around・at・on は What 〜? の提案にならない |
| look ___ your complaint（into） | out・off・onto は「調べる」にならない（at は入るので外した） |
| ran ___ Mr. Kato（into） | in・out・off＋人は「出会う」にならない |
| lean ___ of the window（out） | off・into・on of は成り立たない |
| find ___ when …（out） | off・up・down は find と組まない |
| give ___ name tags（out） | off・up・down は「配る」にならない（away は入るので外した） |
| is ___ of order（out） | off・in・up of order は成り立たない |
| get ___ the bus（off） | out は of が要る／down・away the bus は成り立たない |
| taking next Monday ___（off） | out・away・down は「休み」にならない |
| was put ___ because of rain（off） | out・up・down は「延期」にならない |
| climbed ___ to the top（up） | down は to the top と矛盾／off・out は意味が合わない |
| used ___ all the filters（up） | down・out・off は use と組まない |
| come ___ with a theme（up） | down with は「病気にかかる」で意味が合わない／off・into with は成り立たない（out with は外した） |
| set ___ a meeting（up） | down・off・out a meeting は「設定する」にならない |
| Go ___ to the basement（down） | up は basement と矛盾／off・out は意味が合わない |
| turn ___ the music; the baby is sleeping（down） | up は理由と矛盾／out・into は意味が合わない（off は入るので外した） |
| turned ___ the offer（down） | up・off・out the offer は「断る」にならない |

### 見本10問（ユーザー確認④用）
c:to:9（prefer tea to coffee）・c:from:7（December 30 to January 3）・c:toward:4（walked toward the river）・c:with:9（agree with）・c:of:8（the name of your company）・c:about:7（be about to）・c:into:6（look into）・c:out:8（give out）・c:off:8（taking Monday off）・c:down:6（turn down the music）

### 確認役の結果（C5b）
- 新しい問題56問（前のメモの「54」は数え違い）を答えなしで別の AI に解かせた → 56問すべて正解と一致。指摘0。
- 確認役が「迷ったが OK」としたもの：c:toward（never reached it で to が消える）・attitudes to（英では言うが選択肢に無い）・lean out of・turn down（the baby is sleeping で up が消える）・Go down this street（坂の意味には読まない）。

## 6. C5c：over・under・above・below・through・throughout・across・along・around（新しい問題 39）

よく出る使い方（3問）：over:1 期間全体・over:2 〜を超えて・through:1 経由・手段・around:1 おおよそ。ほかは2問（既存1＋新1）。
vs を足した：around↔along（ぐるっと一周／線に沿って一方向。around の空欄で vs のつながりを作るため。about は「約」で around と同じく入るので選択肢に入れられない）。
場面：深化した語全体の t が4割を切ったので、t の無い使い方の4問を TOEIC の場面にした（over:4 ロビーでお茶・through:3 パンフレット・under:3 ツアーガイド・across:2 祭り）。

### 空欄の問題：誤りが入らない理由
| 問題 | 誤り → 入らない理由 | 落とし穴 |
|---|---|---|
| climbed ___ the wall into the garden（over） | above＝位置だけで「越える」動きを表さない／among・below は意味が合わない | — |
| read ten books ___ the past month（over） | above・at・onto は期間を表さない（in・during は入るので外した） | P5 |
| employs ___ 2,000 people（over） | beyond・across・along は数を越える意味にならない（about・around は入るので外した） | — |
| place a cover ___ the machine（over） | beyond＝向こう側で覆わない／along・among は意味が合わない（above は「離れて上」とも読めるので外した） | — |
| relax ___ a cup of tea（over） | above・under・beyond＋お茶は「〜しながら」にならない（with は外した） | — |
| answer your questions ___ the phone（over） | above・under・along the phone は成り立たない（on・by は入りうるので外した） | — |
| take ___ the hotel kitchen（over） | take above・below・through は成り立たない（take on・take up は入るので外した） | P10 |
| work ___ the direction of Ms. Ito（under） | below・above・along the direction は言わない | — |
| ___ the new rules, all visitors must sign in（under） | Below・Above・Across the rules は「規則に基づいて」にならない | — |
| on the third floor, ___ the bank on the second（above） | below＝3階は2階より上なので矛盾／among・between は1つの物に使わない（over は入りうるので外した） | — |
| 800 meters ___ sea level（above） | over・across・along sea level は高さを表さない（below は文としては成り立つので外した） | — |
| As mentioned ___,（above） | over・across・through は「上記」にならない（below は前置き方向として言えるので外した） | — |
| one floor ___ the office; take the stairs down（below） | above は take the stairs down と矛盾／among・across は意味が合わない（under は外した） | — |
| please see ___.（below） | under・among・along は目的語が無いと成り立たない（above は入るので外した） | — |
| submit … only ___ the online system（through） | across・along・among は「通じて」にならない（on・via は外した） | — |
| Monday ___ Thursday（through） | across・along・among は曜日の範囲を作らない（to は入るので外した） | — |
| look ___ the brochure（through） | look across・along・under は「目を通す」にならない（over・at は入るので外した） | P10 |
| got the job ___ hard work（through） | across・along・among は原因を表さない（by・with は外した） | — |
| walk ___ the street to the other side（across） | along は to the other side と矛盾／through・among は面を横切るに合わない（over は外した） | — |
| came ___ a useful report（across） | come along・through・into＋物は「見つける」にならない（upon は外した） | — |
| get ___ well with your roommate（along） | get across・through・around well with は成り立たない（on は英で言うので外した） | — |
| bring ___ a friend（along） | bring across・through・among a friend は成り立たない（around は外した） | — |
| take ___ two hours（around） | along・across・through two hours は成り立たない（about・over は入るので外した） | — |
| just ___ the corner from the station（around） | along・across・through the corner は成り立たない（round・on・at は外した） | — |

### 見本10問（ユーザー確認④用）
c:over:9（read ten books over the past month）・c:over:11（employs over 2,000）・c:over:13（relax over tea）・c:under:8（under the direction）・c:above:5（the third floor）・c:above:7（As mentioned above）・c:through:8（submit through）・c:through:9（Monday through Thursday）・c:across:4（walk across the street）・c:around:6（take around two hours）

### 確認役の結果（C5c）
- 新しい問題39問を答えなしで別の AI に解かせた → 39問すべて正解と一致。指摘0（above:1 の sales target は「高さの基準」ではなく「基準より上」と判断、across:0 は to the other side で along が消える、と確認役も同じ理由を挙げた）。

## 7. C5d：between・among・against・beyond・behind・before・after（新しい問題 23）

よく出る使い方：各使い方2問（既存1＋新1）。behind:1 遅れて は3問。
場面：同じ使い方が t だけにならないよう、between:1・against:1 の新しい問題を日常（d）にした。深化した語全体の t は 183/456（4割をわずかに超える）。

### 空欄の問題：誤りが入らない理由
| 問題 | 誤り → 入らない理由 | 落とし穴 |
|---|---|---|
| The friendship ___ the two neighbors（between） | among＝3つ以上（the two と合わない）／along・across は関係を表さない | — |
| spotted her client ___ the crowd（among） | between＝はっきり分かれた2つが要る（crowd は1つのかたまり）／along・onto は意味が合わない（in は外した） | — |
| ___ the best in the city（among） | between・along・beyond the best は「〜の一つ」にならない | — |
| protect yourself ___ the flu（against） | for・off・among は「〜から守る」にならない（from は入るので外した） | — |
| just ___ the bridge, on the left（beyond） | within・among・onto the bridge は「越えた先」にならない（over・past は入るので外した） | — |
| extended ___ the end of the month（beyond） | within・among・along は「越えて延びる」にならない（until・to・through・past は外した） | — |
| a little ___ with my homework（behind） | after・off・among with は成り立たない | — |
| left my umbrella ___ on the train（behind） | after・among・along は「置き忘れる」にならない | — |
| at 11:50, just ___ noon（before） | after は 11:50 と矛盾／among・along は時刻に使わない（by は入らない形：just by noon とは言わない） | P9 |
| exam was on Monday, so I studied hard the day ___（before） | after は so（だから勉強した）と合わない／within・among は「その前日」にならない | — |
| ___ two weeks of repairs, the museum reopened（after） | Behind・Since・Among は「〜たって」にならない（In・Within は外した） | P11 |
| look ___ your pets（after） | look before・among・onto＋ペットは「世話をする」にならない | — |
| named ___ her grandmother（after） | before・behind・among は「〜にちなんで」にならない（for は米で言うので外した） | — |

### 確認役の結果（C5d）
- 新しい問題23問を答えなしで別の AI に解かせた → 23問すべて正解と一致。指摘0。
- 参考（直さない）：beyond the bridge は past／over the bridge の方がよく言うが、選択肢の中では beyond だけが入る。spot … among the crowd は in the crowd の方がよく言うが、選択肢の中では among だけ。

### 見本10問（ユーザー確認④用）
c:between:5（the two neighbors）・c:among:4（among the crowd）・c:against:5（protect yourself against）・c:beyond:3（beyond the bridge）・c:behind:5（behind with homework）・c:behind:6（left behind）・c:before:3（11:50, just before noon）・c:before:5（the day before）・c:after:5（After two weeks）・c:after:7（named after）

## 8. C7a：back・away（新しい語2つ・新しい問題 17）

- 前置詞グループ（core/01-prep.js）の words の末尾に back・away、qs の末尾に問題。図（DG）も足した。段（CORE_STEPS）には C2 で入れ済み。
- back：核「元の所へ戻る（後ろへ）」。使い方4（戻って／返して／後ろへ／さかのぼって）。vs：away。
- away：核「今いる所から離れて（遠くへ・見えない所へ）」。使い方4（離れて・去って／距離・時間が離れて／しまって・片付けて／手放して）。vs：back・off。
- よく出る使い方：back:0 戻って（3問）。ほかは2問。

### 空欄の問題：誤りが入らない理由
| 問題 | 誤り → 入らない理由 |
|---|---|
| bring the key ___ to the front desk（back） | away は to the front desk と矛盾／among・onto は意味が合わない（along は入るので外した） |
| he will call you ___ this afternoon（back） | call you away・off・among は「折り返す」にならない |
| lean ___ in your chair（back） | away・off・among は in your chair と組まない |
| goes ___ to the 1800s（back） | away・off・among は「さかのぼる」にならない |
| the train pulled ___（away） | back は「列車が出ていく」にならない／among・onto は目的語が要る（out は入るので外した） |
| 200 kilometers ___ from Tokyo（away） | back・off・among は距離を表さない（off from は古く不自然） |
| cleared ___ our plates（away） | back・among・onto は「片付ける」にならない（off は外した） |
| giving ___ free coffee（away） | back・off・among は「配る」にならない（out は外した） |

### 確認役の結果（C7a）
- 17問を答えなしで別の AI に解かせた → 17問すべて正解と一致。指摘0。

### 見本10問（ユーザー確認⑥用）
c:back:2・c:back:3・c:back:4・c:back:6・c:back:8・c:away:1・c:away:2・c:away:5・c:away:6・c:away:7

## 9. C7b1：look・turn・set・pick（新しい語4つ・新しい問題 37）

- core/02-verb-jhs.js の words の末尾に4語、qs の末尾に問題。図（DG）も足した。
- look：核「目を向ける」。使い方5（見る／〜に見える／探す／調べる／楽しみに待つ）。vs：get（look tired／get tired）・turn。
- turn：核「向きを変える」。使い方5（曲がる／スイッチ／〜になる／断る／提出する）。vs：get・go・put。
- set：核「決まった位置にきちんと置く」。使い方4（決める／合わせる／準備する・立ち上げる／食卓を整える）。vs：put。
- pick：核「たくさんの中から指でつまみ取る」。使い方4（選ぶ／拾い上げる／迎えに行く／摘む）。vs：take・get。
- よく出る使い方：look:2 探す（3問）。ほかは2問。
- 空欄を作らない使い方：pick:3 摘む（take・get も同じ文に入るので、意味の問題を2つにした。tests/core.test.mjs の NO_BLANK）。

### 空欄の問題：誤りが入らない理由（動詞は原形だけ。P13）
| 問題 | 誤り → 入らない理由 |
|---|---|
| ___ at the map on the wall（look） | turn・take・hold at the map は成り立たない（see は外した） |
| This jacket would ___ great on you（look） | get・turn・keep great on you は「似合う」にならない |
| help me ___ for my passport（look） | turn・keep・hold for は「探す」にならない |
| ___ into the problem（look） | turn into＝〜になる（意味が通らない）／hold・save into は成り立たない（get・run into は入りうるので外した） |
| We ___ forward to seeing you（look） | turn・keep・put forward to -ing は成り立たない（put forward は目的語が要る） |
| ___ left at the end of the hallway（turn） | get・put・hold left は成り立たない（go・keep left は入るので外した） |
| ___ off your phone（turn） | put off＝延期で電話に合わない／hold・save off は成り立たない（switch・get off は外した） |
| will ___ 50 next year（turn） | get・go・keep 50 は「50周年になる」にならない |
| ___ down the invitation（turn） | get・keep・hold down the invitation は「断る」にならない（put down は「下に置く」と読めるので外した） |
| ___ in your room key（turn） | go・keep・hold in は「返す・提出する」にならない（hand・put in は外した） |
| ___ a goal（set） | put・hold・save a goal は「決める」にならない（make は外した） |
| ___ your watch to local time（set） | put・turn・hold your watch to local time は「合わせる」にならない |
| ___ up a time to talk（set） | put・get・keep up a time は成り立たない |
| ___ the table for six guests（set） | put the table は「整える」にならない／go・come は目的語を取れない（keep・hold は「取っておく」と読めるので外した） |
| ___ between the blue shirt and the red one（pick） | take・hold・save between は成り立たない（choose は外した） |
| ___ up the phone when it rings（pick） | take up の受話器は古い言い方／put・keep up the phone は成り立たない（hold up は「持ち上げる」と読めるので外した） |
| will ___ you up at the airport（pick） | take・bring・give you up は「迎えに行く」にならない（get・keep・put you up は別の意味で入りうるので外した） |

### 確認役の結果（C7b1）
- 37問を答えなしで別の AI に解かせた → 37問すべて正解と一致。指摘0。

### 見本10問（ユーザー確認⑥用）
c:look:3（This jacket would look great）・c:look:5（help me look for）・c:look:8（look into the problem）・c:turn:1（turn left）・c:turn:5（turn 50）・c:turn:9（turn in your room key）・c:set:1（set a goal）・c:set:5（set up a time）・c:pick:1（pick between）・c:pick:5（pick you up at the airport）

## 10. C7b2：call・leave・do・work（新しい語4つ・新しい問題 34）

- call：核「声を出して相手に届ける」。使い方4（電話する／〜と呼ぶ／中止する／求める）。vs：put（call off＝取りやめ／put off＝延期）。
- leave：核「その場を離れて、あとに残す」。使い方4（出る／残す／〜のままにしておく／任せる）。vs：go・keep。
- do：核「決まった作業・行動をこなす」。使い方4（家事・作業／取引／うまくいく／〜してあげる）。vs：make（P7：決まった組み合わせだけ空欄にした）。
- work：核「力を使って動き、役目を果たす」。使い方4（働く／機械が動く／うまくいく・効く／練る・解決する）。vs：run・do。
- よく出る使い方：call:0 電話する・leave:0 出る（3問）。ほかは2問。

### 空欄の問題：誤りが入らない理由
| 問題 | 誤り → 入らない理由 |
|---|---|
| please ___ our help desk（call） | put・hold・keep our help desk は「電話する」にならない（contact は外した） |
| We ___ this meeting room the Blue Room（call） | put・take・hold＋物＋名前の形を取らない（make・name は外した） |
| The trip won't happen at all; we had to ___ it off（call） | put off＝延期で won't happen at all と合わない／take・keep it off は「取りやめる」にならない |
| should ___ for help（call） | put・take・keep for help は成り立たない（come・send・ask は外した） |
| ___ the office（leave） | go・come は to が要る／keep the office は「出る」にならない |
| ___ your bags at the front desk（leave） | go・come・run は目的語を取れない（put・keep は入りうるので外した） |
| ___ the lights on when you go out（leave） | go・come・run＋物＋on は成り立たない（keep は入るので外した） |
| ___ the details to our travel agent（leave） | go・come は目的語を取れない／keep the details to 〜は「任せる」にならない |
| ___ the cleaning every morning（do） | make・give・hold the cleaning は成り立たない（P7） |
| ___ business with tourists（do） | make・give・hold business with は成り立たない（have は外した） |
| ___ well on your exam（do） | make・give・hold well は成り立たない（go・get は外した） |
| ___ me a favor（do） | make・take・hold me a favor は成り立たない（give は外した） |
| ___ part-time at this café（work） | run・do・go part-time は「働く」にならない |
| The ticket machine doesn't ___（work） | do・make・hold は目的語が無いと成り立たない（run・go は入りうるので外した） |
| this medicine will ___ quickly（work） | do・run・hold quickly は「効く」にならない（go は外した） |
| ___ out a new route（work） | do・keep・save out a route は成り立たない（make・put・give・figure out は外した） |

### 確認役の結果（C7b2）
- 34問を答えなしで別の AI に解かせた → 34問すべて答えは一致。指摘1。
  - c:call:6「The club had to ___ off the trip, and it was never rescheduled.」→ put off（延期したまま日が決まらなかった）でも読める（AMBIG）。**文を差し替えた**：「Because of the storm, they had to ___ off the trip completely.」→ 最終確認でも「completely だけでは延期が消えにくい」と指摘されたので、さらに「The trip won't happen at all; we had to ___ it off.」に差し替えた（won't happen at all で延期が消える）。どちらも別の確認役に答えなしで解かせ、call だけと確認。この ID は今回新しく作ったもの（commit 済みの基準に無い）なので、作業中の基準 ids.json のその1行だけ書き換えた。

### 見本10問（ユーザー確認⑥用）
c:call:1（call our help desk）・c:call:6（call it off）・c:call:8（call for help）・c:leave:1（leave the office）・c:leave:4（leave your bags）・c:leave:6（leave the lights on）・c:do:1（do the cleaning）・c:do:7（do me a favor）・c:work:3（The ticket machine doesn't work）・c:work:7（work out a new route）

## 11. C7b3：fill・carry・pay・show（新しい語4つ・新しい問題 29）

- fill：核「空いている所をいっぱいにする」。使い方4（満たす／記入する／空いた職・席を埋める／代わりを務める）。vs：put。
- carry：核「支えたまま運ぶ」。使い方3（運ぶ・持ち歩く／店が扱う／実行する）。vs：bring・hold。
- pay：核「お金を相手に渡して、つり合わせる」。使い方3（払う／注意を向ける／報われる・返し終える）。vs：give・save。
- show：核「相手に見えるように出す」。使い方4（見せる／案内する／示す／現れる）。vs：look・come。
- よく出る使い方：fill:1 記入する（3問）。ほかは2問。
- 空欄を作らない使い方：carry:0 運ぶ（bring・take・hold も同じ文に入りやすいので、意味の問題を2つにした。NO_BLANK）。
- 場面：この回は t を多めにした（13/29）。全体の t は 231/573（4割をわずかに超える）。

### 空欄の問題：誤りが入らない理由
| 問題 | 誤り → 入らない理由 |
|---|---|
| ___ the shelves before the store opens（fill） | put・keep・hold the shelves は「棚をいっぱいにする」にならない（stock は外した） |
| ___ out this form in black ink（fill） | put・hold・save out this form in black ink は成り立たない（give out は外した） |
| ___ every seat tonight（fill） | put・give・run every seat は成り立たない |
| ___ in for the guide（fill） | put in for＝申し込む（意味が合わない）／keep・hold in for は成り立たない |
| We don't ___ that brand（carry） | hold・run・save that brand は「扱う」にならない（keep・sell・stock は外した） |
| ___ out the repairs（carry） | hold・bring・take out the repairs は「行う」にならない（do は外した） |
| ___ for your ticket at the machine（pay） | give・take・keep for は成り立たない（save for は「ためる」と読めるので外した） |
| ___ attention in class（pay） | save・hold・keep attention は成り立たない（give は外した） |
| ___ off the car loan（pay） | give・save・take off the loan は成り立たない |
| ___ me the photos（show） | look・keep・hold me the photos は成り立たない（give・bring・send は外した） |
| ___ you to your seat（show） | look・come・go は目的語を取れない（take・bring・lead は外した） |
| will ___ where the exits are（show） | look・come・keep where 〜は「示す」にならない（tell は外した） |
| ___ up at least ten minutes early（show） | come・look・keep up は「姿を見せる」にならない（turn up は入るので外した） |

### 確認役の結果（C7b3）
- 29問を答えなしで別の AI に解かせた → 29問すべて正解と一致。指摘0。

### 見本10問（ユーザー確認⑥用）
c:fill:1（fill the shelves）・c:fill:3（fill out this form）・c:fill:6（fill every seat）・c:fill:8（fill in for）・c:carry:3（We don't carry that brand）・c:carry:5（carry out the repairs）・c:pay:1（pay for your ticket）・c:pay:5（pay off the loan）・c:show:3（show you to your seat）・c:show:7（show up early）

## 12. 最終確認（変更全体のレビュー）と仕上げ

- 別の AI（作業していない新しい目）に、変更全体（app.js・app.css・core/*.js・js/today.js・sw.js・README・tests）を見てもらった。全テストは 188/188。既存の語の core・uses の順番と形・既存の問題の ID・文・a/u・c は HEAD と比べて差0（j・e・x が足されただけ）。
- 直したもの：
  - **c:to:9・c:to:10 の使い方の番号の取り違え**（prefer tea to coffee が「気持ちの結果」、To everyone's surprise が「比べる相手」になっていた）→ 入れ替えた。図鑑の使い方ごとの問題文・✓・「別の文で確かめる」の並びが正しくなる。テスト「使い方の番号が文と合う」を足し、FAIL → PASS を確かめた。
  - **c:call:6**：上の 10 章のとおり文を差し替えた（put off でも読める余地を消した）。
- 直さなかったもの（小さい）：c:back:6「lean ___ in your chair」の away は「from が無いと不自然」と確認役も判断したので残した／CCUR（テスト用に解答の処理を置く入れ物）に「テスト用」の説明を足すのは見送った。
- 確認役は全部で、単位ごとの答えなし確認（C5a 46・C6 63・C5b 56・C5c 39・C5d 23・C7a 17・C7b1 37・C7b2 34・C7b3 29）と、差し替えた文の再確認。食い違い・指摘は C6 の1問（c:save:9）、C7b2 の1問（c:call:6）、最終確認の2件（c:to:9/10 の番号・c:call:6）。どれも直した。

## 13. 進め方の記録（作業用の進捗表から移したもの）

- 計画どおり、C1 画面 → C2 並べ方 → C3 既存229問に j・e・x → C4 図鑑の点検・vs・比べ図 → C5a → C6 → C5b → C5c → C5d → C7a → C7b（4語ずつ3回）の順に入れた。各単位で「テスト FAIL → 実装 → 全テスト PASS → ID 基準 変更0件」を確かめた。sw.js の VERSION は v9 → v21。
- 作り手の判断（違えば直す）：
  - worktree を作らず、main の作業ツリーで実装（commit・push しない指示のため）。
  - 既存の問題にも x（場面）を付けた（設計は j・e のみ。場面のかたよりをテストで測るため）。C5a・C6・C5b では場面をばらすため既存の x を付け替えた（x は今回付けた作り手用の印で、問題文は不変）。
  - 意味の問題の結果の文を「正解は「使い方」。この語は、コアの…から」に少し変えた（空欄の問題とそろえるため）。
  - 未来の新語（look…show・back・away）も先に CORE_STEPS に入れた（段の表を1か所で決めるため）。
  - on↔in（乗り物）の比べ図は見送った（今の部品で違いが描きにくく、8組の上限に達した）。
  - 「t を4割以上」は語ごとではなく、深化した語全体で数える（語ごとにすると自然な場面を曲げる必要が出るため）。最後の時点で 231/573（約4割）。これからは t を多めに足す。
  - tests の「新しい問題」の判定は ORIG（深化前の語ごとの問題数）で行う（ID の基準を更新しても新しい問題の検査が外れないように）。
  - 確認役の前に ID の基準をうっかり更新した単位（C5c）は、その39件を基準から外して確認役のあとに入れ直した。
- C5b の新しい問題は 56（途中のメモの「54」は数え違い）。

## 14. ユーザーに確認してほしいこと（まとめ）

- 確認① C1：iPhone で、解いたあとの「手がかり」「和訳」の出方と、図鑑の和訳（小さく常に出す）が長すぎないか。
- 確認② C3：見本20問の和訳・手がかりの言い方（1章）。
- 確認③ C4：書き直した説明6つと「迷い」（down:3・over:4・under:1・核の言い方）（2章）。
- 確認④ C5a〜C5d：各単位の見本10問（3・5・6・7章）。
- 確認⑤ C6：見本10問（4章）。
- 確認⑥ C7a・C7b：新しい語の図鑑ページ（図の見え方を含む。図は座標だけ確かめ、iPhone では見ていない）と見本10問（8〜11章）。
- 空欄を作らなかった使い方（save:4・toward:2・of:3・down:3・pick:3・carry:0）でよいか。
