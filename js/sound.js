"use strict";
// 音の再生の部品。画面は音を「キー」で頼む。audio/manifest.js にファイルがあればそれを、
// なければブラウザの読み上げで代わりに鳴らす。鳴らせなければ理由を知らせて、止まらずに先へ進む
const AUDIO_CACHE="audio-1"; // sw.js と同じ値
const VOICE_F=/Samantha|Ava|Allison|Susan|Zoe|Karen|Moira|Tessa|Aria|Jenny/;
const VOICE_M=/Aaron|Fred|Nathan|Evan|Tom|Alex|Daniel|Guy/;
const SOUND_FAIL="音が出ませんでした。音量・消音スイッチ・イヤホンを確かめてください";
// app.js が差し替える：鳴らせなかったときの知らせ方と、音オフかどうか
let onSoundError=()=>{};
let soundMuted=()=>false;

function clipPlan(key,o){
  if(o.mute)return {how:"none",why:"音オフ"};
  if(o.audio&&o.audio[key])return {how:"file",src:o.audio[key]};
  if(o.text&&o.canSpeak)return {how:"speech",text:o.text};
  return {how:"none",why:"この端末では音を出せません"};
}

// en-US → ほかの英語 の順に、女性（f）／男性（m）の名前に合う声。無ければ反対の声、それも無ければ最初の英語の声
function speechVoice(voices,gender){
  const us=voices.filter(v=>v.lang==="en-US"), en=voices.filter(v=>/^en[-_]/i.test(v.lang)&&v.lang!=="en-US");
  const list=[...us,...en];
  // f2・m2 は2人目の女性・男性：合う声の2つ目（無ければ1つ目）
  const m=gender&&gender[0]==="m", nth=gender&&gender.length>1?1:0;
  const want=m?VOICE_M:VOICE_F, other=m?VOICE_F:VOICE_M;
  const hits=list.filter(v=>want.test(v.name));
  return hits[nth]||hits[0]||list.find(v=>other.test(v.name))||list[0];
}

const canSpeakNow=()=>typeof speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined";
// 読み上げる。onend は読み終わり（または失敗）で呼ぶ
function speakText(text,voice,rate,onend){
  if(!canSpeakNow()||!text)return false;
  try{
    const u=new SpeechSynthesisUtterance(text); u.lang="en-US";
    const v=speechVoice(speechSynthesis.getVoices?speechSynthesis.getVoices():[],voice||"f"); if(v)u.voice=v;
    u.rate=rate||1;
    if(onend){u.onend=onend;u.onerror=onend;}
    speechSynthesis.speak(u); return true;
  }catch(e){return false}
}

// 使い回しの <audio> 1つ（iPhone では、最初のタップで一度鳴らしたものだけが、あとで自由に鳴らせる）
let clipEl=null, clipUrl=null;
function clipAudio(){if(!clipEl)clipEl=new Audio();return clipEl}
function stopClip(){
  if(clipEl)try{clipEl.pause();}catch(e){}
  if(clipUrl){try{URL.revokeObjectURL(clipUrl);}catch(e){} clipUrl=null;}
  if(canSpeakNow())try{speechSynthesis.cancel();}catch(e){}
}

// o.wait が true なら、鳴り終わってから解決する（続けて鳴らすとき用）
// o.rate はファイルと読み上げの両方の速さ。o.speechRate は読み上げのときだけの速さ（ゆっくり版の MP3 は別のファイルなので等速で鳴らす）
async function playClip(key,o={}){
  stopClip();
  const p=clipPlan(key,{text:o.text,mute:soundMuted(),audio:typeof AUDIO==="object"?AUDIO:{},canSpeak:canSpeakNow()});
  if(p.how==="none"){if(p.why!=="音オフ")onSoundError(p.why==="この端末では音を出せません"&&!o.text?SOUND_FAIL:p.why);return "none";}
  if(p.how==="file"){
    try{
      const res=await fetch(p.src); if(!res.ok)throw new Error("fetch");
      const blob=await res.blob();
      const a=clipAudio(); clipUrl=URL.createObjectURL(blob); a.src=clipUrl;
      a.playbackRate=o.rate||1; a.preservesPitch=true;
      const ended=o.wait?new Promise(r=>{a.onended=r;a.onerror=r;}):null;
      await a.play();
      if(ended)await ended;
      return "file";
    }catch(e){
      if(!o.text){onSoundError(SOUND_FAIL);return "none";}
    }
  }
  let done;
  const ended=new Promise(r=>{done=r;});
  if(speakText(o.text,o.voice,o.speechRate||o.rate,o.wait?done:null)){if(o.wait)await ended;return "speech";}
  onSoundError(SOUND_FAIL);
  return "none";
}

// マイ音声の再生：同じ <audio> に Blob を入れて鳴らす（速さは 0.8／1.0 など。音の高さは変えない）。<audio> を返す
async function playBlob(blob,rate){
  stopClip();
  const a=clipAudio(); clipUrl=URL.createObjectURL(blob); a.src=clipUrl;
  a.playbackRate=rate||1; a.preservesPitch=true;
  try{await a.play();}catch(e){onSoundError(SOUND_FAIL);}
  return a;
}

// 続けて鳴らす（1つずつ鳴り終わるのを待つ）。止めたら（seq が変わったら）そこでやめる
let playSeqId=0;
async function playSeq(items){
  const my=++playSeqId;
  for(const it of items){
    if(my!==playSeqId)return;
    await playClip(it.key,Object.assign({wait:true},it));
  }
}
function stopSeq(){playSeqId++;stopClip();}

// 最初のタップで、メモリ上で作った 0.1 秒の無音を鳴らして、iPhone の自動再生の制限を解く
function silentWav(){
  const n=1600, b=new Uint8Array(44+n*2), d=new DataView(b.buffer);
  const s=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i);};
  s(0,"RIFF"); d.setUint32(4,36+n*2,true); s(8,"WAVE"); s(12,"fmt "); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true);
  d.setUint32(24,16000,true); d.setUint32(28,32000,true); d.setUint16(32,2,true); d.setUint16(34,16,true); s(36,"data"); d.setUint32(40,n*2,true);
  return new Blob([b],{type:"audio/wav"});
}
function unlockAudio(){
  try{
    const a=clipAudio(); const u=URL.createObjectURL(silentWav()); a.src=u;
    const p=a.play(); if(p&&p.then)p.then(()=>URL.revokeObjectURL(u),()=>URL.revokeObjectURL(u));
  }catch(e){}
}

// オフライン用の先読み：音声専用の保存場所に無いものだけ取りに行く
async function prefetchAudio(files){
  if(typeof caches==="undefined")return {have:0,total:files.length};
  const c=await caches.open(AUDIO_CACHE); let have=0;
  for(const f of files){
    try{
      if(await c.match(f)){have++;continue;}
      const r=await fetch(f); if(r&&r.ok){await c.put(f,r);have++;}
    }catch(e){}
  }
  return {have,total:files.length};
}
async function offlineStatus(files){
  if(typeof caches==="undefined")return {have:0,total:files.length};
  const c=await caches.open(AUDIO_CACHE); let have=0;
  for(const f of files){try{if(await c.match(f))have++;}catch(e){}}
  return {have,total:files.length};
}
// 先読みするファイル：試しの音と、耳の基礎の今日＋2日分（音声ファイルがあるものだけ）
const wantedHooks=[]; // あとの単位（Part 3・4 など）が「先読みしたいファイルを返す関数」を足す
function audioWanted(){
  const A=typeof AUDIO==="object"?AUDIO:{};
  const out=[A["test:tone"]];
  if(typeof earFilesAhead==="function"&&typeof SBANK!=="undefined"&&typeof S!=="undefined"&&S.ear)out.push(...earFilesAhead(typeof SDAYS!=="undefined"?SDAYS:earDays(SBANK),S.ear,A));
  wantedHooks.forEach(f=>{try{out.push(...f(A));}catch(e){}});
  return [...new Set(out.filter(Boolean))];
}
