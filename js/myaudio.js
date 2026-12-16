"use strict";
// マイ音声：自分の手元の音声ファイルを取り込み、この端末の中（IndexedDB）だけに置いて再生する。
// どこにも送らない（通信の関数を使わない）。記録（S）や書き出しには何も入れない。問題の入力もできない。

const MY_AUDIO_MAX=150e6; // 1つのファイルの上限（150MB）

// A-B くり返し：A < B で、再生位置 t が B に届いたら A に戻す（戻す先を返す）。それ以外は null
function abNext(t,a,b){
  if(typeof a!=="number"||typeof b!=="number"||!(a<b))return null;
  return t>=b?a:null;
}

function fmtBytes(n){
  if(n>=1e6){const v=Math.round(n/1e5)/10;return v+" MB";}
  return Math.round(n/1024)+" KB";
}

// 空きが「大きさの1.1倍」以上あれば ok。見積もりが取れなければ ok（取り込んで失敗したら同じ文を出す）
function roomFor(size,est){
  if(!est||typeof est.quota!=="number")return {ok:true};
  const left=Math.max(0,est.quota-(est.usage||0));
  return left>=size*1.1?{ok:true}:{ok:false,left};
}
const roomNote=left=>"保存場所が足りません（あと"+fmtBytes(left)+"）";

// ---- IndexedDB（Node では試せない。実機で確かめる） ----
const MY_DB="toeic-my-audio", MY_STORE="clips";
let myDbP=null;
function myDb(){
  if(!myDbP)myDbP=new Promise((ok,ng)=>{
    const r=indexedDB.open(MY_DB,1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(MY_STORE))r.result.createObjectStore(MY_STORE,{keyPath:"id"});};
    r.onsuccess=()=>ok(r.result);
    r.onerror=()=>{myDbP=null;ng(r.error);};
  });
  return myDbP;
}
function myTx(mode,fn){
  return myDb().then(db=>new Promise((ok,ng)=>{
    const tx=db.transaction(MY_STORE,mode); const st=tx.objectStore(MY_STORE);
    let out; const r=fn(st); if(r)r.onsuccess=()=>{out=r.result;};
    tx.oncomplete=()=>ok(out); tx.onerror=()=>ng(tx.error); tx.onabort=()=>ng(tx.error);
  }));
}
// 取り込む。足りないときは Error(「保存場所が足りません…」) を投げる
async function myAudioAdd(file){
  if(file.size>MY_AUDIO_MAX)throw new Error("ファイルが大きすぎます（"+fmtBytes(MY_AUDIO_MAX)+"まで）");
  let est=null;
  try{if(navigator.storage&&navigator.storage.estimate)est=await navigator.storage.estimate();}catch(e){}
  const room=roomFor(file.size,est);
  if(!room.ok)throw new Error(roomNote(room.left));
  try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();}catch(e){}
  const id="m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const rec={id,name:String(file.name||"音声"),type:String(file.type||""),size:file.size,added:new Date().toISOString(),blob:file};
  try{await myTx("readwrite",st=>st.put(rec));}
  catch(e){
    if(e&&e.name==="QuotaExceededError")throw new Error(roomNote(est?Math.max(0,est.quota-est.usage):0));
    throw e;
  }
  return id;
}
async function myAudioList(){
  const all=await myTx("readonly",st=>st.getAll())||[];
  return all.map(r=>({id:r.id,name:r.name,size:r.size,added:r.added})).sort((x,y)=>x.added<y.added?1:-1);
}
async function myAudioGet(id){const r=await myTx("readonly",st=>st.get(id));return r?r.blob:null;}
async function myAudioRemove(id){await myTx("readwrite",st=>st.delete(id));}
